
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.email = 'ishajain1045@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$function$;

-- Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Promote any existing row for that email to admin, demote others
DO $$
DECLARE
  admin_uid uuid;
BEGIN
  SELECT id INTO admin_uid FROM auth.users WHERE email = 'ishajain1045@gmail.com' LIMIT 1;
  IF admin_uid IS NOT NULL THEN
    DELETE FROM public.user_roles WHERE user_id = admin_uid;
    INSERT INTO public.user_roles (user_id, role) VALUES (admin_uid, 'admin');
  END IF;
  -- Demote any other admins
  DELETE FROM public.user_roles
  WHERE role = 'admin'
    AND user_id <> COALESCE(admin_uid, '00000000-0000-0000-0000-000000000000'::uuid);
END $$;
