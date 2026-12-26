begin;
do $$
declare a uuid; v int; b jsonb:='{"name":"Teste","phone":"3100000000","addresses":[{"label":"Casa","street":"Teste","number":"1","city":"Teste","district":"Teste","extra":"","cep":"00000000","uf":"MG"}]}';
begin
 select id into strict a from auth.users limit 1;
 if has_function_privilege('anon','public.octa_settings(uuid,integer,jsonb)','execute') then raise exception 'anon'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'aal','aal1')::text,true);
 begin perform public.octa_settings(a,0,b);raise exception 'no MFA';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'aal','aal2')::text,true);
 if not exists(select from jsonb_array_elements(public.octa_customer_history()) h where jsonb_array_length(h->'lines')>0) then raise exception 'lines';end if;
 v:=(public.octa_settings(a,0,null)->>'version')::int;
 perform public.octa_settings(a,v,b);
 if public.octa_settings(a,0,null)->'profile' is distinct from b then raise exception 'read'; end if;
 begin perform public.octa_settings(a,v,b);raise exception 'stale';exception when serialization_failure then null;end;
 begin perform public.octa_settings(a,v+1,b||'{"role":"admin"}');raise exception 'field';exception when invalid_parameter_value then null;end;
 begin perform public.octa_settings(a,v+1,jsonb_set(b,'{addresses,0,cep}','"bad"'));raise exception 'cep';exception when invalid_parameter_value then null;end;
 perform public.octa_settings(a,v+1,jsonb_set(b,'{addresses}','[]'));
 if public.octa_settings(a,0,null)#>'{profile,addresses}' is distinct from '[]'::jsonb then raise exception 'remove';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 if public.octa_customer_history() is distinct from '[]'::jsonb then raise exception 'cross history';end if;
 begin perform public.octa_settings(a,0,null);raise exception 'cross read';exception when insufficient_privilege then null;end;
 begin perform public.octa_settings(a,v+2,b);raise exception 'cross write';exception when insufficient_privilege then null;end;
end $$;
select true as passed;
rollback;