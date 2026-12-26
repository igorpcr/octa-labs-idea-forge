-- Staging only. First address is the default. No client-supplied owner for writes.
create table octa_stage_private.customer_settings(
 owner_id uuid primary key references auth.users(id) on delete cascade,
 version integer not null check(version>0),
 profile jsonb not null
);
alter table octa_stage_private.customer_settings enable row level security;
revoke all on octa_stage_private.customer_settings from public,anon,authenticated;
create function octa_stage_private.settings(p_account uuid,p_version integer,p_profile jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); v int; body jsonb; address jsonb; field text;
begin
 if actor is null or actor is distinct from p_account or (auth.jwt()->>'aal') is distinct from 'aal2' then
  raise insufficient_privilege;
 end if;
 if p_profile is null then
  select version,profile into v,body from octa_stage_private.customer_settings where owner_id=actor;
  return jsonb_build_object('version',coalesce(v,0),'profile',coalesce(body,'{"name":"","phone":"","addresses":[]}'::jsonb));
 end if;
 if jsonb_typeof(p_profile)<>'object' or octet_length(p_profile::text)>16000 or
    (p_profile-'name'-'phone'-'addresses')<>'{}'::jsonb or
    jsonb_typeof(p_profile->'name') is distinct from 'string' or length(p_profile->>'name')>100 or
    jsonb_typeof(p_profile->'phone') is distinct from 'string' or (p_profile->>'phone')!~ '^([0-9]{10,11})?$' or
    jsonb_typeof(p_profile->'addresses') is distinct from 'array' or jsonb_array_length(p_profile->'addresses')>5
 then raise invalid_parameter_value; end if;
 for address in select value from jsonb_array_elements(p_profile->'addresses') loop
  if jsonb_typeof(address)<>'object' or (address-array['label','cep','street','number','extra','district','city','uf'])<>'{}'::jsonb then raise invalid_parameter_value; end if;
  foreach field in array array['label','cep','street','number','extra','district','city','uf'] loop
   if jsonb_typeof(address->field) is distinct from 'string' or length(address->>field)>100 or
      (field<>'extra' and trim(address->>field)='') then raise invalid_parameter_value; end if;
  end loop;
  if address->>'cep' !~ '^[0-9]{8}$' or address->>'uf' !~ '^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$' then raise invalid_parameter_value; end if;
 end loop;
 if p_version=0 then
  insert into octa_stage_private.customer_settings values(actor,1,p_profile) on conflict do nothing returning version into v;
 else
  update octa_stage_private.customer_settings set version=version+1,profile=p_profile
   where owner_id=actor and version=p_version returning version into v;
 end if;
 if v is null then raise exception 'stale_profile' using errcode='40001'; end if;
 return jsonb_build_object('version',v,'profile',p_profile);
end $$;
create function public.octa_settings(p_account uuid,p_version integer,p_profile jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select octa_stage_private.settings(p_account,p_version,p_profile)
$$;
revoke all on function octa_stage_private.settings(uuid,integer,jsonb),public.octa_settings(uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function octa_stage_private.settings(uuid,integer,jsonb),public.octa_settings(uuid,integer,jsonb) to authenticated;

create function octa_stage_private.customer_history() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2' then raise insufficient_privilege; end if;
 return (select coalesce(jsonb_agg(h.item||jsonb_build_object('lines',coalesce((
   select jsonb_agg(jsonb_build_object('title',l.title,'quantity',l.quantity,'unit',l.unit_cents) order by l.title) from (
     select i.title_snapshot as title,i.quantity,i.unit_cents from public.octa_sim_order_items i
     join public.octa_sim_orders o on o.id=i.order_id where o.buyer_id=actor and o.id=(h.item->>'id')::uuid
     union all
     select i.sku,i.quantity,i.unit_cents from public.octa_demo_order_items i
     join public.octa_demo_orders o on o.id=i.order_id where o.buyer_id=actor and o.id=(h.item->>'id')::uuid
   ) l
 ),'[]'::jsonb)) order by h.pos),'[]'::jsonb)
 from jsonb_array_elements(octa_stage_private.history_with_mail()) with ordinality h(item,pos));
end $$;
create function public.octa_customer_history() returns jsonb language sql stable security invoker set search_path='' as $$select octa_stage_private.customer_history()$$;
revoke all on function octa_stage_private.customer_history(),public.octa_customer_history() from public,anon,authenticated;
grant execute on function octa_stage_private.customer_history(),public.octa_customer_history() to authenticated;
