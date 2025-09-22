-- Create notifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('INFO', 'SUCCESS', 'WARNING', 'ERROR')),
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  meta JSONB DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for notifications
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Allow admin to create notifications for users
CREATE POLICY "System can create notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (true);

-- Create function to notify admins of new user registrations
CREATE OR REPLACE FUNCTION public.notify_admins_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert notification for all admin users
  INSERT INTO public.notifications (user_id, type, message, meta)
  SELECT 
    p.id,
    'INFO',
    'New user registered: ' || NEW.email,
    jsonb_build_object('user_id', NEW.id, 'email', NEW.email)
  FROM public.profiles p 
  WHERE p.role = 'ADMIN';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to notify users of mitra changes
CREATE OR REPLACE FUNCTION public.notify_users_mitra_change()
RETURNS TRIGGER AS $$
DECLARE
  action_type TEXT;
  message_text TEXT;
BEGIN
  -- Determine action type
  IF TG_OP = 'INSERT' THEN
    action_type := 'added';
    message_text := 'New mitra added: ' || NEW.nama;
  ELSIF TG_OP = 'UPDATE' THEN
    action_type := 'updated';
    message_text := 'Mitra updated: ' || NEW.nama;
  ELSIF TG_OP = 'DELETE' THEN
    action_type := 'deleted';
    message_text := 'Mitra deleted: ' || OLD.nama;
  END IF;

  -- Insert notification for all users
  INSERT INTO public.notifications (user_id, type, message, meta)
  SELECT 
    p.id,
    'INFO',
    message_text,
    jsonb_build_object(
      'action', action_type,
      'mitra_id', COALESCE(NEW.id, OLD.id),
      'mitra_name', COALESCE(NEW.nama, OLD.nama)
    )
  FROM public.profiles p;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to notify users of event changes
CREATE OR REPLACE FUNCTION public.notify_users_event_change()
RETURNS TRIGGER AS $$
DECLARE
  action_type TEXT;
  message_text TEXT;
BEGIN
  -- Determine action type
  IF TG_OP = 'INSERT' THEN
    action_type := 'added';
    message_text := 'New event added: ' || NEW.title;
  ELSIF TG_OP = 'UPDATE' THEN
    action_type := 'updated';
    message_text := 'Event updated: ' || NEW.title;
  ELSIF TG_OP = 'DELETE' THEN
    action_type := 'deleted';
    message_text := 'Event deleted: ' || OLD.title;
  END IF;

  -- Insert notification for all users
  INSERT INTO public.notifications (user_id, type, message, meta)
  SELECT 
    p.id,
    'INFO',
    message_text,
    jsonb_build_object(
      'action', action_type,
      'event_id', COALESCE(NEW.id, OLD.id),
      'event_title', COALESCE(NEW.title, OLD.title)
    )
  FROM public.profiles p;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
CREATE TRIGGER notify_admins_on_user_registration
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admins_new_user();

CREATE TRIGGER notify_users_on_mitra_change
  AFTER INSERT OR UPDATE OR DELETE ON public.mitra
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_users_mitra_change();

CREATE TRIGGER notify_users_on_event_change
  AFTER INSERT OR UPDATE OR DELETE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_users_event_change();

-- Enable realtime for notifications
ALTER TABLE public.notifications REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;