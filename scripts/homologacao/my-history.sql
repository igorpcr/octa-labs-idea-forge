-- Only on staging uwxkqxogymsrmytoklaz. No buyer ID from the client.
create function octa_stage_private.my_demo_history() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid := auth.uid();
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2' then
   raise insufficient_privilege;
 end if;
 return (select coalesce(jsonb_agg(r order by r.created_at desc,r.id desc),'[]'::jsonb)
 from (select o.id,o.created_at,o.status,o.subtotal_cents,
     (select coalesce(sum(i.quantity),0) from public.octa_demo_order_items i where i.order_id=o.id) as units
   from public.octa_demo_orders o where o.buyer_id=actor
   order by o.created_at desc,o.id desc limit 20) r);
end $$;
create function public.octa_my_demo_history() returns jsonb
language sql stable security invoker set search_path='' as $$ select octa_stage_private.my_demo_history() $$;
revoke all on function octa_stage_private.my_demo_history(),public.octa_my_demo_history() from public, anon, authenticated;
grant execute on function octa_stage_private.my_demo_history(),public.octa_my_demo_history() to authenticated;

