-- Create function to manually confirm user email (admin only)
CREATE OR REPLACE FUNCTION public.admin_confirm_user_email(user_email TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    user_record RECORD;
BEGIN
    -- Check if current user is admin
    IF get_current_user_role() != 'ADMIN' THEN
        RAISE EXCEPTION 'Only admins can confirm user emails';
    END IF;
    
    -- Find user by email
    SELECT * INTO user_record FROM auth.users WHERE email = user_email;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'User not found';
    END IF;
    
    -- Update email confirmation
    UPDATE auth.users 
    SET email_confirmed_at = NOW()
    WHERE email = user_email AND email_confirmed_at IS NULL;
    
END;
$function$;