-- Homologação Octa Labs. Correção já aplicada no Supabase de testes.
-- Referência operacional. Não executar no projeto de produção.
-- A consulta do middleware usa o JWT do próprio usuário.
alter table public.user_roles enable row level security;
revoke all privileges on table public.user_roles from public, anon, authenticated;
create policy octa_read_own_role on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));
grant select on public.user_roles to authenticated;
do $$
begin
 if has_table_privilege('anon','public.user_roles','SELECT') or
 has_table_privilege('authenticated','public.user_roles','INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') or
 has_any_column_privilege('authenticated','public.user_roles','INSERT,UPDATE,REFERENCES') or
 (select count(*) from pg_policies where schemaname='public' and tablename='user_roles') <> 1
 then raise exception 'unexpected grants'; end if;
end $$;

-- Verificação separada, sem persistir nenhuma alteração.
-- O cenário exige uma única conta administrativa de teste.
begin;
do $$
declare own_id uuid; n int;
begin
select user_id into strict own_id from public.user_roles where role='admin';
perform set_config('request.jwt.claim.sub',own_id::text,true);
set local role authenticated;
select count(*) into n from public.user_roles where role='admin';
if n<>1 then raise exception 'missing own role'; end if;
perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
if exists(select 1 from public.user_roles) then raise exception 'cross-user access'; end if;
if has_table_privilege(current_user,'public.user_roles','INSERT,UPDATE,DELETE') or has_table_privilege('anon','public.user_roles','SELECT') then raise exception 'grants'; end if;
reset role;
end $$;
select true as passed;
rollback;
