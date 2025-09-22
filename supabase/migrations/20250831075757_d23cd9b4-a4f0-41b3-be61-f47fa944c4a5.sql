-- Fix the realtime publication (the table was already added)
-- Just ensure triggers are properly created

-- Drop existing triggers if they exist to avoid conflicts
DROP TRIGGER IF EXISTS notify_admins_on_user_registration ON public.profiles;
DROP TRIGGER IF EXISTS notify_users_on_mitra_change ON public.mitra;
DROP TRIGGER IF EXISTS notify_users_on_event_change ON public.events;

-- Recreate triggers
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