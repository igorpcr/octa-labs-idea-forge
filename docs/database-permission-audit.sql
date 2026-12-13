-- Read-only database permission audit. Returns only object names and pass/fail.
-- Run in the authorized project's SQL editor or with the Supabase MCP connector.
WITH private_tables(name) AS (
  VALUES ('blackpix_webhook_inbox'), ('blackpix_webhook_receipts'),
         ('octa_demo_admin_links'), ('octa_demo_catalog'), ('octa_demo_order_items'),
         ('octa_demo_orders'), ('octa_pix_orders')
), private_checks AS (
  SELECT 'server-only table: ' || t.name AS check_name,
         coalesce(c.relrowsecurity
           AND NOT has_table_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
           AND NOT has_table_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
           AND NOT has_any_column_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,REFERENCES')
           AND NOT has_any_column_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,REFERENCES')
           AND has_table_privilege('service_role', c.oid, 'SELECT')
           AND NOT EXISTS (SELECT 1 FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=t.name),
           false) AS passed
  FROM private_tables t
  LEFT JOIN pg_class c ON c.oid=to_regclass('public.' || t.name)
), role_check AS (
  SELECT 'user_roles: authenticated self-read only' AS check_name,
         coalesce(c.relrowsecurity
           AND has_table_privilege('authenticated', c.oid, 'SELECT')
           AND NOT has_table_privilege('authenticated', c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
           AND NOT has_any_column_privilege('authenticated', c.oid, 'INSERT,UPDATE,REFERENCES')
           AND NOT has_table_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
           AND NOT has_any_column_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,REFERENCES')
           AND has_table_privilege('service_role', c.oid, 'SELECT')
           AND has_table_privilege('service_role', c.oid, 'INSERT')
           AND has_table_privilege('service_role', c.oid, 'UPDATE')
           AND has_table_privilege('service_role', c.oid, 'DELETE')
           AND (SELECT count(*) FROM pg_policies WHERE schemaname='public' AND tablename='user_roles')=1
           AND EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_roles'
                       AND cmd='SELECT' AND roles=ARRAY['authenticated']::name[]),
           false) AS passed
  FROM (VALUES (1)) seed(dummy)
  LEFT JOIN pg_class c ON c.oid=to_regclass('public.user_roles')
), rpc_checks AS (
  SELECT 'server-only function: ' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' AS check_name,
         NOT p.prosecdef
           AND NOT has_function_privilege('anon', p.oid, 'EXECUTE')
           AND NOT has_function_privilege('authenticated', p.oid, 'EXECUTE')
           AND has_function_privilege('service_role', p.oid, 'EXECUTE') AS passed
  FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.proname IN ('confirm_octa_pix_order','octa_demo_create_order','octa_demo_lookup_order')
), rpc_count_check AS (
  SELECT 'expected server-only function overloads' AS check_name, count(*)=4 AS passed FROM rpc_checks
)
SELECT * FROM private_checks
UNION ALL SELECT * FROM role_check
UNION ALL SELECT * FROM rpc_checks
UNION ALL SELECT * FROM rpc_count_check
ORDER BY check_name;
