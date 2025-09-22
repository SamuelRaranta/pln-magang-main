-- Fix security vulnerability: Restrict profile viewing to own profile only
-- Drop the overly permissive policy that allows all users to view all profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a new restrictive policy that only allows users to view their own profile
-- Admins can still view all profiles via the existing "Admins can manage all profiles" policy
CREATE POLICY "Users can view own profile only" ON public.profiles
  FOR SELECT 
  USING (auth.uid() = id);