-- Only for staging uwxkqxogymsrmytoklaz. No HTTP, addresses, tokens or retroactive sends.
create table octa_stage_private.mail_log (
  source text not null check (source in ('octa_sim_orders','octa_demo_orders')),
  order_id uuid not null,
  event text not null default 'simulation_created_v1' check(event='simulation_created_v1'),
  attempts jsonb not null default '[]',
  primary key(source,order_id,event)
);
alter table octa_stage_private.mail_log enable row level security;
revoke all on octa_stage_private.mail_log from public,anon,authenticated;

-- Local sink only. A network provider must run outside the order transaction.
create function octa_stage_private.simulate_mail(p_source text,p_id uuid)
returns void language plpgsql set search_path='' as $$
begin
 update octa_stage_private.mail_log set attempts=attempts ||
   jsonb_build_array(jsonb_build_object('at',clock_timestamp(),'result','simulated'))
 where source=p_source and order_id=p_id;
 if not found then raise exception 'missing event'; end if;
end $$;
revoke all on function octa_stage_private.simulate_mail(text,uuid) from public,anon,authenticated;

create function octa_stage_private.record_mail() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into octa_stage_private.mail_log(source,order_id)
 values(tg_table_name,new.id) on conflict do nothing;
 if not found then return new; end if;
 for attempt in 1..3 loop
   begin
     perform octa_stage_private.simulate_mail(tg_table_name,new.id);
     exit;
   exception when others then
     update octa_stage_private.mail_log set attempts=attempts ||
       jsonb_build_array(jsonb_build_object('at',clock_timestamp(),'result','failed'))
     where source=tg_table_name and order_id=new.id;
   end;
 end loop;
 return new;
end $$;
revoke all on function octa_stage_private.record_mail() from public,anon,authenticated;
create trigger octa_sim_mail after insert on public.octa_sim_orders
 for each row execute function octa_stage_private.record_mail();
create trigger octa_demo_mail after insert on public.octa_demo_orders
 for each row execute function octa_stage_private.record_mail();

create function octa_stage_private.history_with_mail() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2' then raise insufficient_privilege; end if;
 return (select coalesce(jsonb_agg(case when m.attempts is null then h.item else
    h.item || jsonb_build_object('mail',m.attempts) end order by h.pos),'[]'::jsonb)
 from jsonb_array_elements(octa_stage_private.my_demo_history()) with ordinality h(item,pos)
 left join octa_stage_private.mail_log m on m.order_id=(h.item->>'id')::uuid and
 ((m.source='octa_sim_orders' and exists(select from public.octa_sim_orders o where o.id=m.order_id and o.buyer_id=actor))
 or (m.source='octa_demo_orders' and exists(select from public.octa_demo_orders o where o.id=m.order_id and o.buyer_id=actor))));
end $$;
create function public.octa_my_history_with_mail() returns jsonb
language sql stable security invoker set search_path='' as $$ select octa_stage_private.history_with_mail() $$;
revoke all on function octa_stage_private.history_with_mail(),public.octa_my_history_with_mail() from public,anon,authenticated;
grant execute on function octa_stage_private.history_with_mail(),public.octa_my_history_with_mail() to authenticated;
