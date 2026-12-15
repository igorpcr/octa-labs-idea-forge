-- Somente homologação uwxkqxogymsrmytoklaz. Não executar em produção.
begin;
set local role service_role;
do $$
declare oid1 uuid:=gen_random_uuid(); k uuid:=gen_random_uuid(); t uuid:=gen_random_uuid(); d text:=gen_random_uuid()::text;
begin
insert into public.octa_pix_orders(id,amount_cents,description,idempotency_key) values(oid1,100,'Simulacao interna',k);
begin
insert into public.octa_pix_orders(amount_cents,description,idempotency_key) values(100,'Duplicado',k);
raise exception 'duplicate accepted';
exception when unique_violation then null; end;
if public.claim_octa_pix_charge_lease(oid1,t,null) or not public.claim_octa_pix_charge_lease(oid1,t,90) then raise exception 'claim';end if;
if public.claim_octa_pix_charge_lease(oid1,gen_random_uuid(),90) or public.release_octa_pix_charge_lease(oid1,gen_random_uuid()) then raise exception 'lock';end if;
if not public.release_octa_pix_charge_lease(oid1,t) then raise exception 'release';end if;
update public.octa_pix_orders set deposit_id=d,provider_request_id=d where id=oid1;
if public.confirm_octa_pix_order(oid1,d,d,101,now()) then raise exception 'amount';end if;
if public.confirm_octa_pix_order(oid1,d||'wrong',d,100,now()) then raise exception 'deposit';end if;
if public.confirm_octa_pix_order(oid1,d,d||'wrong',100,now()) then raise exception 'request';end if;
if public.confirm_octa_pix_order(oid1,d,d,100,null) then raise exception 'date';end if;
if not exists(select 1 from public.octa_pix_orders where id=oid1 and status='pending' and paid_at is null) then raise exception 'unexpected settlement';end if;
if not public.confirm_octa_pix_order(oid1,d,d,100,now()) then raise exception 'confirm';end if;
if public.confirm_octa_pix_order(oid1,d,d,100,now()) then raise exception 'replay';end if;
if not exists(select 1 from public.octa_pix_orders where id=oid1 and status='paid' and paid_at=now()) then raise exception 'settlement';end if;
insert into public.blackpix_webhook_inbox(signature_digest,event_payload) values(d,'{}');
insert into public.blackpix_webhook_inbox(signature_digest,event_payload) values(d,'{}') on conflict(signature_digest) do nothing;
if (select count(*) from public.blackpix_webhook_inbox where signature_digest=d)<>1 then raise exception 'duplicate event';end if;
end $$;
select true as passed;
rollback;
