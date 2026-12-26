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