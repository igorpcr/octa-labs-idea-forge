-- Recorded production migration: 20261213211035_restrict_user_roles_to_self_read.
-- The hosted migration was applied and verified on 2026-12-13.
-- This is an operations reference, not an additional migration to replay automatically.
-- Keep the RLS self-read policy and authenticated SELECT; role management stays server-only.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.user_roles FROM authenticated;

DO $verify$
BEGIN
  IF NOT has_table_privilege('authenticated', 'public.user_roles', 'SELECT')
     OR has_table_privilege('authenticated', 'public.user_roles', 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
     OR has_table_privilege('anon', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
     OR NOT has_table_privilege('service_role', 'public.user_roles', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.user_roles', 'INSERT')
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.user_roles'::regclass)
  THEN
    RAISE EXCEPTION 'Unexpected user_roles privilege state';
  END IF;
END
$verify$;
