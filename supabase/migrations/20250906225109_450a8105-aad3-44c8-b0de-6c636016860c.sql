-- Create help messages table
CREATE TABLE public.help_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'CLOSED')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create help message replies table
CREATE TABLE public.help_message_replies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  help_message_id UUID NOT NULL REFERENCES public.help_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_admin_reply BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.help_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_message_replies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for help_messages
CREATE POLICY "Users can view their own help messages" 
ON public.help_messages 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own help messages" 
ON public.help_messages 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own help messages" 
ON public.help_messages 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all help messages" 
ON public.help_messages 
FOR SELECT 
USING (get_current_user_role() = 'ADMIN');

CREATE POLICY "Admins can update all help messages" 
ON public.help_messages 
FOR UPDATE 
USING (get_current_user_role() = 'ADMIN');

-- RLS Policies for help_message_replies
CREATE POLICY "Users can view replies to their help messages" 
ON public.help_message_replies 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.help_messages hm 
    WHERE hm.id = help_message_id AND hm.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create replies to their help messages" 
ON public.help_message_replies 
FOR INSERT 
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.help_messages hm 
    WHERE hm.id = help_message_id AND hm.user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all help message replies" 
ON public.help_message_replies 
FOR SELECT 
USING (get_current_user_role() = 'ADMIN');

CREATE POLICY "Admins can create replies to any help message" 
ON public.help_message_replies 
FOR INSERT 
WITH CHECK (get_current_user_role() = 'ADMIN');

-- Add triggers for updated_at
CREATE TRIGGER update_help_messages_updated_at
BEFORE UPDATE ON public.help_messages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for better performance
CREATE INDEX idx_help_messages_user_id ON public.help_messages(user_id);
CREATE INDEX idx_help_messages_status ON public.help_messages(status);
CREATE INDEX idx_help_message_replies_help_message_id ON public.help_message_replies(help_message_id);
CREATE INDEX idx_help_message_replies_created_at ON public.help_message_replies(created_at);

-- Enable realtime
ALTER TABLE public.help_messages REPLICA IDENTITY FULL;
ALTER TABLE public.help_message_replies REPLICA IDENTITY FULL;

ALTER PUBLICATION supabase_realtime ADD TABLE public.help_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.help_message_replies;