
-- Insert admin role for existing admin user
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE email = 'ishajain1045@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Create the trigger so future signups get roles automatically
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
