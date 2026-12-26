begin;
do $$
declare buyer uuid; expected int; item jsonb; k uuid := gen_random_uuid(); oid uuid; amount bigint; h jsonb;
begin
 select buyer_id into strict buyer from public.octa_demo_orders order by created_at desc limit 1;
 select jsonb_build_array(jsonb_build_object('sku',sku,'quantity',3)),3*unit_cents
 into strict item,amount from public.octa_sku_registry where enabled and price_status='verified' order by sku limit 1;
 select order_id into strict oid from public.octa_sim_create_order(buyer,k,item,'00000000');
 if (select order_id from public.octa_sim_create_order(buyer,k,item,'00000000')) is distinct from oid then raise exception 'duplicate'; end if;
 select least(20,(select count(*) from public.octa_demo_orders where buyer_id=buyer)+(select count(*) from public.octa_sim_orders where buyer_id=buyer)) into expected;
 if has_function_privilege('anon','public.octa_my_history_with_mail()','execute') then raise exception 'anonymous access'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal2')::text,true);
 set local role authenticated;
 h:=public.octa_my_history_with_mail();
 if not exists(select from jsonb_array_elements(h) x where x->>'id'=oid::text and jsonb_array_length(x->'mail')=1 and x#>>'{mail,0,result}'='simulated') then raise exception 'mail missing or repeated'; end if;
 if has_table_privilege('authenticated','octa_stage_private.mail_log','select') then raise exception 'direct access'; end if;
 if not exists(select 1 from jsonb_array_elements(h) x where x->>'id'=oid::text and (x->>'units')::int=3 and (x->>'subtotal_cents')::bigint=amount and x->>'status'='documentation_pending') then raise exception 'missing simulation'; end if;
 if exists(select 1 from jsonb_array_elements(h) x where (x - 'mail' - 'id' - 'units' - 'status' - 'created_at' - 'subtotal_cents') <> '{}'::jsonb) then raise exception 'private data'; end if;
 if jsonb_array_length(h) is distinct from expected then raise exception 'history count'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 if public.octa_my_history_with_mail() is distinct from '[]'::jsonb then raise exception 'cross account'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal1')::text,true);
 begin
   perform public.octa_my_history_with_mail();
   raise exception 'missing MFA accepted';
 exception when insufficient_privilege then null; end;
 reset role;
 for j in 1..21 loop
   perform public.octa_sim_create_order(buyer,gen_random_uuid(),item,'00000000');
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal2')::text,true);
 set local role authenticated;
 h:=public.octa_my_history_with_mail();
 if jsonb_array_length(h) is distinct from 20 then raise exception 'limit'; end if;
 for j in 1..19 loop
   if ((h->(j-1)->>'created_at')::timestamptz,h->(j-1)->>'id') <
      ((h->j->>'created_at')::timestamptz,h->j->>'id') then raise exception 'sort'; end if;
 end loop;
end $$;
reset role;
-- Inject failures only in this rolled-back test.
create temporary sequence mail_probe;
create function pg_temp.mail_fault() returns trigger language plpgsql as $$
begin
 if new.attempts#>>'{-1,result}'='simulated' and nextval('pg_temp.mail_probe')<>2 then
   raise exception 'fixture';
 end if;
 return new;
end $$;
create trigger mail_fault before update on octa_stage_private.mail_log
 for each row execute function pg_temp.mail_fault();
do $$
declare buyer uuid; item jsonb; oid uuid; results text[];
begin
 select buyer_id into strict buyer from public.octa_demo_orders limit 1;
 select jsonb_build_array(jsonb_build_object('sku',sku,'quantity',1)) into strict item
 from public.octa_sku_registry where enabled and price_status='verified' limit 1;
 for j in 1..2 loop
  select order_id into strict oid from public.octa_sim_create_order(buyer,gen_random_uuid(),item,'00000000');
  select array_agg(x->>'result' order by n) into results from octa_stage_private.mail_log m,
    jsonb_array_elements(m.attempts) with ordinality t(x,n) where m.order_id=oid;
  if results is distinct from (case when j=1 then array['failed','simulated'] else array['failed','failed','failed'] end)
    then raise exception 'retry mismatch %',results; end if;
 end loop;
end $$;
select true as passed;
rollback;

