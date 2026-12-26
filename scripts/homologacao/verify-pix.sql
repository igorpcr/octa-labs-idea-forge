-- Staging only. Isolated from provider and checkout.
begin;
do $$
declare
  k uuid:=gen_random_uuid();
  d text:='qa-'||k;
  req text:='req-'||k;
  ts timestamptz:=now();
  phase text;
  fn regprocedure:='public.confirm_octa_pix_order(uuid,text,text,bigint,timestamptz)';
begin
  if has_function_privilege('anon',fn,'execute') or has_function_privilege('authenticated',fn,'execute')
     or not has_function_privilege('service_role',fn,'execute') then raise exception 'unexpected grants';end if;
  set local role service_role;
  insert into public.octa_pix_orders(id,status,amount_cents,currency,description,idempotency_key,deposit_id,provider_request_id)
  values(k,'pending',1000,'BRL','QA rollback',gen_random_uuid(),d,req);
  if public.confirm_octa_pix_order(k,d,req,999,ts)
    or public.confirm_octa_pix_order(k,d,req,1001,ts)
    or public.confirm_octa_pix_order(k,d||'x',req,1000,ts)
    or public.confirm_octa_pix_order(k,d,req||'x',1000,ts)
    or public.confirm_octa_pix_order(gen_random_uuid(),d,req,1000,ts)
    or public.confirm_octa_pix_order(k,d,req,1000,null)
    then raise exception 'invalid match';end if;
  foreach phase in array array['canceled','expired'] loop
    update public.octa_pix_orders set status=phase where id=k;
    if public.confirm_octa_pix_order(k,d,req,1000,ts) then raise exception 'closed order';end if;
  end loop;
  update public.octa_pix_orders set status='pending' where id=k;
  if public.confirm_octa_pix_order(k,d,req,1000,ts) is not true then raise exception 'valid order';end if;
  if public.confirm_octa_pix_order(k,d,req,1000,ts+interval '1 minute') is not false
    or not exists(select from public.octa_pix_orders where id=k and status='paid' and paid_at=ts)
    then raise exception 'duplicate';end if;
end $$;
select true as passed;
rollback;