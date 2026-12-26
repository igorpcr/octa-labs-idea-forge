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
 if has_function_privilege('anon','public.octa_my_demo_history()','execute') then raise exception 'anonymous access'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal2')::text,true);
 set local role authenticated;
 h:=public.octa_my_demo_history();
 if not exists(select 1 from jsonb_array_elements(h) x where x->>'id'=oid::text and (x->>'units')::int=3 and (x->>'subtotal_cents')::bigint=amount and x->>'status'='documentation_pending') then raise exception 'missing simulation'; end if;
 if exists(select 1 from jsonb_array_elements(h) x where (x - 'id' - 'units' - 'status' - 'created_at' - 'subtotal_cents') <> '{}'::jsonb) then raise exception 'private data'; end if;
 if jsonb_array_length(h) is distinct from expected then raise exception 'history count'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 if public.octa_my_demo_history() is distinct from '[]'::jsonb then raise exception 'cross account'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal1')::text,true);
 begin
   perform public.octa_my_demo_history();
   raise exception 'missing MFA accepted';
 exception when insufficient_privilege then null; end;
 reset role;
 for j in 1..21 loop
   perform public.octa_sim_create_order(buyer,gen_random_uuid(),item,'00000000');
 end loop;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal2')::text,true);
 set local role authenticated;
 h:=public.octa_my_demo_history();
 if jsonb_array_length(h) is distinct from 20 then raise exception 'limit'; end if;
 for j in 1..19 loop
   if ((h->(j-1)->>'created_at')::timestamptz,h->(j-1)->>'id') <
      ((h->j->>'created_at')::timestamptz,h->j->>'id') then raise exception 'sort'; end if;
 end loop;
end $$;
select true as passed;
rollback;

