-- Staging only. No customer records, provider credentials or financial operations.
create function octa_stage_private.dashboard(p_days integer) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); cutoff timestamptz;
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2' or
 not exists(select from public.user_roles where user_id=actor and role='admin') then raise insufficient_privilege; end if;
 if p_days is null or p_days not in (0,7,30) then raise invalid_parameter_value; end if;
 cutoff:=case when p_days=0 then '-infinity'::timestamptz else statement_timestamp()-make_interval(hours=>24*p_days) end;
 return (with orders as (
   select id,'octa_sim_orders' as source,status::text as stage from public.octa_sim_orders where created_at>=cutoff
   union all select id,'octa_demo_orders',status::text from public.octa_demo_orders where created_at>=cutoff
 )
 select jsonb_build_object(
 'asOf',statement_timestamp(),'days',p_days,
 'accounts',(select count(*) from auth.users where deleted_at is null),
 'catalog',(select count(*) from public.octa_sku_registry where enabled),
 'checkout',count(*) filter(where o.source='octa_sim_orders'),
 'demo',count(*) filter(where o.source='octa_demo_orders'),
 'pendingDocs',count(*) filter(where stage='documentation_pending'),
 'pendingShipping',count(*) filter(where stage='shipping_pending'),
 'simulated',count(*) filter(where m.attempts#>>'{-1,result}'='simulated'),
 'failed',count(*) filter(where m.attempts#>>'{-1,result}'='failed'),
 'withoutMail',count(*) filter(where m.order_id is null))
 from orders o left join octa_stage_private.mail_log m on o.source=m.source and o.id=m.order_id);
end $$;
create function public.octa_dashboard(p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$select octa_stage_private.dashboard(p_days)$$;
revoke all on function octa_stage_private.dashboard(integer),public.octa_dashboard(integer) from public,anon,authenticated;
grant execute on function octa_stage_private.dashboard(integer),public.octa_dashboard(integer) to authenticated;
