-- Only for uwxkqxogymsrmytoklaz. Bind the sole existing staging admin to their own test buyer.
create schema octa_stage_private;
revoke all on schema octa_stage_private from public,anon,authenticated;
grant usage on schema octa_stage_private to authenticated;
do $$ begin
 if (select count(*) from public.user_roles where role='admin')<>1 then raise exception 'review staging admin'; end if;
 insert into public.octa_demo_admin_links(app_user_id,buyer_id)
 select user_id,user_id from public.user_roles where role='admin';
end $$;

create or replace function octa_stage_private.run(p_mode text,p_key uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 buyer uuid;
 draft public.octa_demo_orders%rowtype;
 fresh boolean;
 fingerprint text:=encode(sha256(convert_to('stage-v1:kit-pesquisa-bioquimica:1:10000:manual_review','UTF8')),'hex');
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2'
 or not exists(select 1 from public.user_roles where user_id=actor and role='admin')
 then raise insufficient_privilege; end if;
 if p_mode='summary' then
   perform id from public.octa_pix_orders limit 1;
   return (select jsonb_build_object('inbox',count(*),'pending',count(*) filter(where processed_at is null)) from public.blackpix_webhook_inbox);
 elsif p_mode='receipts' then
   return (select coalesce(jsonb_agg(r order by r.received_at desc),'[]'::jsonb)
     from (select id,received_at,processing_status,signature_status,error_code,http_status,duration_ms
       from public.blackpix_webhook_receipts order by received_at desc limit 50) r);
 elsif p_mode is distinct from 'demo' or p_key is null then raise invalid_parameter_value;
 end if;
 select buyer_id into buyer from public.octa_demo_admin_links where app_user_id=actor and buyer_id=actor;
 if buyer is null then raise insufficient_privilege; end if;
 insert into public.octa_demo_orders(buyer_id,idempotency_key,request_fingerprint,status,subtotal_cents,shipping_source)
 values(buyer,p_key,fingerprint,'shipping_pending',10000,'manual_review')
 on conflict (buyer_id,idempotency_key) do nothing returning * into draft;
 fresh:=found;
 if fresh then
   insert into public.octa_demo_order_items(order_id,sku,quantity,unit_cents) values(draft.id,'kit-pesquisa-bioquimica',1,10000);
 else
   select * into strict draft from public.octa_demo_orders where buyer_id=buyer and idempotency_key=p_key;
 end if;
 if draft.request_fingerprint is distinct from fingerprint
 or draft.subtotal_cents is distinct from 10000 or draft.total_cents is distinct from 10000
 or draft.status is distinct from 'shipping_pending' or draft.shipping_cents is not null
 or draft.shipping_source is distinct from 'manual_review'
 or (select count(*) from public.octa_demo_order_items where order_id=draft.id)<>1
 or not exists(select 1 from public.octa_demo_order_items where order_id=draft.id and sku='kit-pesquisa-bioquimica' and quantity=1 and unit_cents=10000)
 then raise exception 'invalid demo state'; end if;
 return jsonb_build_object('orderId',draft.id,'created',fresh,'totalCents',draft.total_cents,'shippingPending',true);
end $$;
create function public.octa_stage_admin(p_mode text,p_key uuid default null) returns jsonb
language sql security invoker set search_path='' as $$ select octa_stage_private.run(p_mode,p_key) $$;
revoke all on function octa_stage_private.run(text,uuid), public.octa_stage_admin(text,uuid) from public,anon,authenticated;
grant execute on function octa_stage_private.run(text,uuid), public.octa_stage_admin(text,uuid) to authenticated;

