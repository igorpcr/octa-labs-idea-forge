-- Homologação apenas. Sessão simulada e dados descartados.
begin;
do $test$
declare actor uuid; k uuid:=gen_random_uuid(); a jsonb; b jsonb; oid1 uuid;
begin
 select user_id into strict actor from public.user_roles where role='admin';
 perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'aal','aal1')::text,true);
 begin
 perform public.octa_stage_admin('demo',k);
 raise exception 'aal1 accepted';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'aal','aal2')::text,true);
 a:=public.octa_stage_admin('demo',k);
 b:=public.octa_stage_admin('demo',k);
 oid1:=(a->>'orderId')::uuid;
 if oid1 is null or a is distinct from jsonb_build_object('orderId',oid1,'created',true,'totalCents',10000,'shippingPending',true)
 or b is distinct from (a || '{"created":false}'::jsonb) then raise exception 'invalid replay'; end if;
 insert into public.octa_demo_order_items(order_id,sku,quantity,unit_cents) values(oid1,'extra-test',1,1);
 begin
 perform public.octa_stage_admin('demo',k);
 raise exception 'extra accepted';
 exception when raise_exception then if sqlerrm <> 'invalid demo state' then raise; end if; end;
end $test$;
select true as passed;
rollback;
