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