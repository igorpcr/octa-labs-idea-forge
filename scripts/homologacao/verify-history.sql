begin;
do $$
declare buyer uuid; expected int;
begin
 select buyer_id into strict buyer from public.octa_demo_orders order by created_at desc limit 1;
 select least(20,count(*)) into expected from public.octa_demo_orders where buyer_id=buyer;
 if has_function_privilege('anon','public.octa_my_demo_history()','execute') then raise exception 'anonymous access'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal2')::text,true);
 set local role authenticated;
 if jsonb_array_length(public.octa_my_demo_history()) is distinct from expected then raise exception 'history count'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'aal','aal2')::text,true);
 if public.octa_my_demo_history() is distinct from '[]'::jsonb then raise exception 'cross account'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'aal','aal1')::text,true);
 begin
   perform public.octa_my_demo_history();
   raise exception 'missing MFA accepted';
 exception when insufficient_privilege then null; end;
end $$;
select true as passed;
rollback;

