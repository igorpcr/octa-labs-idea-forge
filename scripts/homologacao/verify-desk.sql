begin;
do $$
declare a uuid; days int; snapshot jsonb; expected int; cutoff timestamptz;
begin
 select user_id into strict a from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_dashboard(integer)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'aal','aal1')::text,true);
 begin perform public.octa_dashboard(0);raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_dashboard(0);raise exception 'non admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'aal','aal2')::text,true);
 if not exists(select from public.user_roles where role='admin' and user_id=a) then raise exception 'role unreadable'; end if;
 begin perform public.octa_dashboard(2);raise exception 'range';exception when invalid_parameter_value then null;end;
 foreach days in array array[0,7,30] loop
  set local role authenticated;
  snapshot:=public.octa_dashboard(days);
  reset role;
  cutoff:=case when days=0 then '-infinity'::timestamptz else statement_timestamp()-days*interval '24 hours' end;
  expected:=(select count(*) from public.octa_demo_orders where created_at>=cutoff)+(select count(*) from public.octa_sim_orders where created_at>=cutoff);
  if (snapshot->>'demo')::int+(snapshot->>'checkout')::int is distinct from expected or
    (snapshot->>'failed')::int+(snapshot->>'simulated')::int+(snapshot->>'withoutMail')::int is distinct from expected then raise exception 'mismatch'; end if;
 end loop;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('clientes'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('clientes'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 end loop;
 j:=public.octa_desk('clientes');
 k:=j#>>'{rows,0,id}'; n:=(j#>>'{rows,0,version}')::int;
 j:=public.octa_desk('clientes',k,'teste','Acompanhar',n);
 if j#>>'{rows,0,body}' is distinct from 'teste' then raise exception 'save'; end if;
 begin perform public.octa_desk('clientes',k,'teste','Acompanhar',n); raise exception 'conflict';exception when serialization_failure then null; end;
 begin perform public.octa_desk('clientes',k,'','admin',n+1);raise exception 'role';exception when invalid_parameter_value then null;end;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('pedidos'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('pedidos'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('pedidos');
 k:=j#>>'{rows,0,id}'; n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('pedidos',k,'teste','Em revisão',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Em revisão' and value->>'body'='teste' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('pedidos',k,'teste','Em revisão',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('pedidos','!','teste','Em revisão',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('estoque'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('estoque'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('estoque');
 k:=j#>>'{rows,0,id}'; n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('estoque',k,'12','Disponível',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Disponível' and value->>'body'='12' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('estoque',k,'12','Disponível',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('estoque',k,'-1','Disponível',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 begin perform public.octa_desk('estoque',k,'0','Disponível',n+1);raise exception 'zero';exception when invalid_parameter_value then null;end;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('precos'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('precos'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('precos');
 k:='QA'||upper(left(gen_random_uuid()::text,8)); n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('precos',k,'15','Ativo',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Ativo' and value->>'body'='15' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('precos',k,'15','Ativo',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('precos',k,'100','Ativo',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 select value->>'id', (value->>'version')::int into k,n from jsonb_array_elements(j->'rows') where value->>'id' like 'sku:%' limit 1;
 j:=public.octa_desk('precos',k,'1234','Ativo',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'body'='1234') then raise exception 'sku';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('financeiro'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('financeiro'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('financeiro');
 begin perform public.octa_desk('financeiro','test','','test',0);raise exception 'write';exception when insufficient_privilege then null;end; if jsonb_array_length(j->'rows')<2 or j::text like '%event_payload%' then raise exception 'summary';end if;select value->'info' into z from jsonb_array_elements(j->'rows') where value->>'id'='webhooks';if (z->>'Recebidos')::int<>(z->>'Pendentes')::int+(z->>'Processados')::int then raise exception 'counts';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('entregas'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('entregas'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('entregas');
 k:=j#>>'{rows,0,id}'; n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('entregas',k,'SIM123456','Em trânsito',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Em trânsito' and value->>'body'='SIM123456' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('entregas',k,'SIM123456','Em trânsito',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('entregas',k,'REAL123456','Em trânsito',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 j:=public.octa_desk('entregas',k,'SIM123456','Entregue',n+1);if j#>>'{rows,0,state}'<>'Entregue' then raise exception 'status';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('avisos'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('avisos'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('avisos');
 k:=j#>>'{rows,0,id}'; n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('avisos',k,'teste','Revisar',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Revisar' and value->>'body'='teste' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('avisos',k,'teste','Revisar',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('avisos','!','teste','Revisar',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 if j::text like '%recipient%' or j::text like '%@%' then raise exception 'private';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('suporte'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('suporte'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('suporte');
 k:=gen_random_uuid()::text; n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('suporte',k,'Consulta interna','Em atendimento',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Em atendimento' and value->>'body'='Consulta interna' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('suporte',k,'Consulta interna','Em atendimento',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('suporte',k,' ','Em atendimento',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 j:=public.octa_desk('suporte',k,'Finalizado','Resolvido',1);if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Resolvido') then raise exception 'close';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('acessos'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('acessos'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('acessos');
 begin perform public.octa_desk('acessos',u::text,'','Leitura',0);raise exception 'self';exception when insufficient_privilege then null;end;
begin perform public.octa_desk('acessos',gen_random_uuid()::text,'','Gestão',0);raise exception 'grant';exception when insufficient_privilege then null;end;
reset role;
insert into octa_stage_private.desk_notes values('acessos',u::text,'','Leitura',1) on conflict(area,ref) do update set state='Leitura';
set local role authenticated;
if public.octa_desk('clientes')->'options'<>'[]'::jsonb then raise exception 'ui';end if;
begin perform public.octa_desk('clientes',u::text,'','Acompanhar',0);raise exception 'write';exception when insufficient_privilege then null;end;
reset role;update octa_stage_private.desk_notes set state='Operação' where area='acessos' and ref=u::text;
set local role authenticated;
if public.octa_desk('acessos')->'options'<>'[]'::jsonb or public.octa_desk('clientes')->'options'='[]'::jsonb then raise exception 'op';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('auditoria'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('auditoria'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('auditoria');
 begin perform public.octa_desk('auditoria','test','','test',0);raise exception 'write';exception when insufficient_privilege then null;end; k:=gen_random_uuid()::text;
perform public.octa_desk('suporte',k,'sigilo-test','Aberto',0);
perform public.octa_desk('suporte',k,'sigilo-test','Resolvido',1);
z:=public.octa_desk('auditoria');
if jsonb_array_length(z->'rows')<>jsonb_array_length(j->'rows')+2 or z::text like '%sigilo-test%' or z#>>'{rows,0,info,Responsável}'<>u::text or z#>>'{rows,0,info,Ação}'<>'Resolvido' then raise exception 'audit';end if;
if has_table_privilege('authenticated','octa_stage_private.desk_events','DELETE') then raise exception 'acl';end if;
end $$;
select true as passed;
rollback;
begin;
do $$
declare u uuid; j jsonb; k text; x text; n int; z jsonb;
begin
 select user_id into strict u from public.user_roles where role='admin' limit 1;
 if has_function_privilege('anon','public.octa_desk(text,text,text,text,int)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal1')::text,true);
 begin perform public.octa_desk('config'); raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 begin perform public.octa_desk('config'); raise exception 'not admin';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'aal','aal2')::text,true);
 for z in select value from jsonb_array_elements(public.octa_desk('menu')) loop
  j:=public.octa_desk(z->>'key');
  if j->>'title' is distinct from z->>'title' or jsonb_typeof(j->'rows') is distinct from 'array' then raise exception 'menu';end if;
 if exists(select from jsonb_array_elements(j->'rows') i where jsonb_typeof(i->'id') is distinct from 'string' or jsonb_typeof(i->'name') is distinct from 'string' or exists(select from jsonb_each(i->'info') e where jsonb_typeof(e.value) not in ('string','number'))) then raise exception 'UI shape %',z;end if;
 end loop;
 j:=public.octa_desk('config');
 k:=j#>>'{rows,0,id}'; n:=coalesce((select (value->>'version')::int from jsonb_array_elements(j->'rows') where value->>'id'=k),0);
 j:=public.octa_desk('config',k,'5','Somente leitura',n);
 if not exists(select from jsonb_array_elements(j->'rows') where value->>'id'=k and value->>'state'='Somente leitura' and value->>'body'='5' and (value->>'version')::int=n+1) then raise exception 'save'; end if;
 begin perform public.octa_desk('config',k,'5','Somente leitura',n);raise exception 'stale';exception when serialization_failure then null; end;
 begin perform public.octa_desk('config',k,'999','Somente leitura',n+1);raise exception 'invalid';exception when invalid_parameter_value then null;end;
 z:=public.octa_desk('estoque');
if z->>'pageSize' is distinct from '5' or z->'options'<>'[]'::jsonb then raise exception 'mode';end if;
begin perform public.octa_desk('suporte','QA123','teste','Aberto',0);raise exception 'write';exception when insufficient_privilege then null;end;
perform public.octa_desk('config',k,'25','Normal',n+1);
if public.octa_desk('estoque')->>'pageSize' is distinct from '25' or public.octa_desk('estoque')->'options'='[]'::jsonb then raise exception 'restore';end if;
end $$;
select true as passed;
rollback;