create table octa_stage_private.desk_notes(
 area text, ref text, body text not null, state text not null, version int not null,
 primary key(area,ref));
create table octa_stage_private.desk_events(
 id bigint generated always as identity primary key, happened timestamptz not null default clock_timestamp(),
 actor uuid not null, area text not null, ref text not null, action text not null);
alter table octa_stage_private.desk_notes enable row level security;
alter table octa_stage_private.desk_events enable row level security;
revoke all on octa_stage_private.desk_events,octa_stage_private.desk_notes from public,anon,authenticated;
create function octa_stage_private.save_note(a text,r text,b text,s text,v integer) returns void language plpgsql set search_path='' as $$
declare n integer;
begin
 if b is null or length(b)>500 or s is null or r is null or length(r)>120 then raise invalid_parameter_value; end if;
 if v=0 then
 insert into octa_stage_private.desk_notes values(a,r,b,s,1) on conflict do nothing returning version into n;
 else
 update octa_stage_private.desk_notes set body=b,state=s,version=version+1 where area=a and ref=r and version=v returning version into n;
 end if;
 if n is null then raise exception 'stale' using errcode='40001';end if;
 insert into octa_stage_private.desk_events(actor,area,ref,action) values(auth.uid(),a,r,s);
end $$;
revoke all on function octa_stage_private.save_note(text,text,text,text,int) from public,anon,authenticated;
create or replace function octa_stage_private.desk(a text,r text,b text,s text,v integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); rows_ jsonb; fields jsonb; title text; hint text; options text[]; new_label text; label text; extra jsonb:='{}'; 
begin
 if actor is null or (auth.jwt()->>'aal') is distinct from 'aal2' or not exists(select from public.user_roles where user_id=actor and role='admin') then raise insufficient_privilege;end if;
 if a='menu' then return '[{"key":"clientes","title":"Clientes"}]'::jsonb;end if;
 case a
 when 'clientes' then
 title:='Clientes';
 hint:='Contas de homologação · Busca por nome, e-mail ou identificação. As notas são internas.';
 options:=array['Sem pendência','Acompanhar','Resolvido'];
 if r is not null then
 if s is null or not (s=any(options)) or not exists(select from auth.users where id::text=r and deleted_at is null) then raise invalid_parameter_value;end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',u.id,'name',coalesce(nullif(c.profile->>'name',''),'Conta '||left(u.id::text,8)),
 'info',jsonb_build_object('E-mail',coalesce(u.email,'—'),'Telefone',coalesce(nullif(c.profile->>'phone',''),'—'),'Cadastro',to_char(u.created_at at time zone 'America/Sao_Paulo','DD/MM/YYYY'),'E-mail confirmado',case when u.email_confirmed_at is null then 'Não' else 'Sim' end,'Endereços',coalesce(jsonb_array_length(c.profile->'addresses'),0),'Simulações',(select count(*) from public.octa_sim_orders o where o.buyer_id=u.id)+(select count(*) from public.octa_demo_orders o where o.buyer_id=u.id)),
 'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0)) order by u.created_at desc)
 into rows_ from auth.users u left join octa_stage_private.customer_settings c on c.owner_id=u.id left join octa_stage_private.desk_notes d on d.area=a and d.ref=u.id::text where u.deleted_at is null;
 else raise invalid_parameter_value;end case;
 return jsonb_build_object('title',title,'hint',hint,'label',coalesce(label,'Nota interna'),'options',coalesce(options,array[]::text[]),'newLabel',new_label,'rows',coalesce(rows_,'[]'::jsonb))||extra;
end $$;
revoke all on function octa_stage_private.desk(text,text,text,text,int) from public,anon,authenticated;
grant execute on function octa_stage_private.desk(text,text,text,text,int) to authenticated;
create function public.octa_desk(a text,r text default null,b text default null,s text default null,v integer default null) returns jsonb
language sql security invoker set search_path='' as $$ select octa_stage_private.desk(a,r,b,s,v) $$;
revoke all on function public.octa_desk(text,text,text,text,int) from public,anon,authenticated;
grant execute on function public.octa_desk(text,text,text,text,int) to authenticated;