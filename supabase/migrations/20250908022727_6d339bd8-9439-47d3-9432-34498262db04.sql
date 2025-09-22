-- Add status field to profiles table for user approval workflow
ALTER TABLE public.profiles ADD COLUMN status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected'));

-- Update existing users to be approved (except new registrations)
UPDATE public.profiles SET status = 'approved' WHERE status = 'pending';

-- Modify the handle_new_user function to set status as pending for USER role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, username, full_name, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'USER'),
    CASE 
      WHEN COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'USER') = 'USER' THEN 'pending'
      ELSE 'approved'
    END
  );
  RETURN NEW;
END;
$function$;

-- Create function to approve user
CREATE OR REPLACE FUNCTION public.approve_user(user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.profiles 
  SET status = 'approved', updated_at = NOW()
  WHERE id = user_id;
END;
$function$;

-- Create function to reject user
CREATE OR REPLACE FUNCTION public.reject_user(user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.profiles 
  SET status = 'rejected', updated_at = NOW()
  WHERE id = user_id;
END;
$function$;

-- Update RLS policies to only allow approved users to access the system
CREATE POLICY "Only approved users can access system"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  status = 'approved' OR 
  get_current_user_role() = 'ADMIN' OR 
  auth.uid() = id
);

-- Allow admins to update user status
CREATE POLICY "Admins can update user status"
ON public.profiles
FOR UPDATE
TO authenticated
USING (get_current_user_role() = 'ADMIN')
WITH CHECK (get_current_user_role() = 'ADMIN');