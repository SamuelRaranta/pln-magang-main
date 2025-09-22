-- Fix security warning: Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT 
LANGUAGE SQL 
SECURITY DEFINER 
STABLE
SET search_path = public
AS $$
  SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$;

-- Update RLS policies to use the security definer function
DROP POLICY IF EXISTS "Admins can manage all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can manage mitra" ON public.mitra;
DROP POLICY IF EXISTS "Admins can manage events" ON public.events;
DROP POLICY IF EXISTS "Admins can manage all notifications" ON public.notifications;

-- Recreate admin policies with security definer function
CREATE POLICY "Admins can manage all profiles" ON public.profiles FOR ALL USING (public.get_current_user_role() = 'ADMIN');
CREATE POLICY "Admins can manage mitra" ON public.mitra FOR ALL USING (public.get_current_user_role() = 'ADMIN');
CREATE POLICY "Admins can manage events" ON public.events FOR ALL USING (public.get_current_user_role() = 'ADMIN');
CREATE POLICY "Admins can manage all notifications" ON public.notifications FOR ALL USING (public.get_current_user_role() = 'ADMIN');