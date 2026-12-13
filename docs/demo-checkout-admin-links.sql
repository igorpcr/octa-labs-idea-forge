-- External OCTA Supabase only. Do not apply to Lovable Cloud or expose to browsers.
-- Explicit per-admin mapping for the fictitious checkout fixture only.
create table if not exists public.octa_demo_admin_links (
  app_user_id uuid primary key,
  buyer_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.octa_demo_admin_links enable row level security;
revoke all on public.octa_demo_admin_links from public, anon, authenticated, service_role;
grant select on public.octa_demo_admin_links to service_role;
-- Insert or remove a verified admin link manually through the database administrator.
-- Never infer the link from an email submitted by a customer.
