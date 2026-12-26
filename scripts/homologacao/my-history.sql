-- Preserve existing checkout permissions and function options.
do $repair$
declare definition text := pg_get_functiondef('public.octa_sim_create_order(uuid,uuid,jsonb,text)'::regprocedure);
begin
 if strpos(definition,$old$x->>'sku'||':'||x->>'quantity'$old$)>0 then
   execute replace(definition,$old$x->>'sku'||':'||x->>'quantity'$old$,$new$(x->>'sku')||':'||(x->>'quantity')$new$);
 elsif strpos(definition,$new$(x->>'sku')||':'||(x->>'quantity')$new$)=0 then
   raise exception 'Unexpected checkout definition';
 end if;
end $repair$;
-- Only on staging uwxkqxogymsrmytoklaz. No buyer ID from the client.
create or replace function octa_stage_private.my_demo_history() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid := auth.uid();
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2' then
   raise insufficient_privilege;
 end if;
 return (select coalesce(jsonb_agg(r order by r.created_at desc,r.id desc),'[]'::jsonb)
 from (
   select o.id,o.created_at,o.status,o.subtotal_cents,
     case when o.sim then
       (select coalesce(sum(i.quantity),0) from public.octa_sim_order_items i where i.order_id=o.id)
     else
       (select coalesce(sum(i.quantity),0) from public.octa_demo_order_items i where i.order_id=o.id)
     end as units
   from (
     select id,created_at,status::text,subtotal_cents,true as sim
       from public.octa_sim_orders where buyer_id=actor
     union all
     select id,created_at,status::text,subtotal_cents,false as sim
       from public.octa_demo_orders where buyer_id=actor
     order by created_at desc,id desc limit 20
   ) o
 ) r);
end $$;
create or replace function public.octa_my_demo_history() returns jsonb
language sql stable security invoker set search_path='' as $$ select octa_stage_private.my_demo_history() $$;
revoke all on function octa_stage_private.my_demo_history(),public.octa_my_demo_history() from public, anon, authenticated;
grant execute on function octa_stage_private.my_demo_history(),public.octa_my_demo_history() to authenticated;

