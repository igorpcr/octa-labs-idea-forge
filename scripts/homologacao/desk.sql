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
 if a<>'config' and r is not null and exists(select from octa_stage_private.desk_notes where area='config' and ref='painel' and state='Somente leitura') then raise insufficient_privilege;end if;
 if r is not null and exists(select from octa_stage_private.desk_notes where area='acessos' and ref=actor::text and (state='Leitura' or (state='Operação' and a in ('acessos','config')))) then raise insufficient_privilege;end if;
 if a='menu' then return '[{"key":"clientes","title":"Clientes"},{"key":"pedidos","title":"Pedidos demonstrativos"},{"key":"estoque","title":"Catálogo e estoque"},{"key":"precos","title":"Preços e cupons"},{"key":"financeiro","title":"Financeiro"},{"key":"entregas","title":"Entregas"},{"key":"avisos","title":"Notificações"},{"key":"suporte","title":"Atendimento"},{"key":"acessos","title":"Permissões"},{"key":"auditoria","title":"Auditoria"},{"key":"config","title":"Configurações"}]'::jsonb;end if;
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
 when 'pedidos' then
 title:='Pedidos demonstrativos';
hint:='Triagem interna das duas origens. O histórico do checkout permanece intacto.'; options:=array['Novo','Em revisão','Concluído','Cancelado']; 
 if r is not null then
 if s is null or not(s=any(options)) or (exists(select from (select 'Demo-'||id as k,status::text as st,total_cents,shipping_cents,created_at from public.octa_demo_orders union all select 'Checkout-'||id,status::text,total_cents,shipping_cents,created_at from public.octa_sim_orders) p where p.k=r)) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select k,left(k,16) nm,jsonb_build_object('Pedido',k,'Origem e situação',st,'Total em R$',coalesce(round(total_cents/100.0,2)::text,'Pendente'),'Frete em R$',coalesce(round(shipping_cents/100.0,2)::text,'Pendente'),'Data',to_char(created_at at time zone 'America/Sao_Paulo','DD/MM/YYYY HH24:MI')) details from (select 'Demo-'||id as k,status::text as st,total_cents,shipping_cents,created_at from public.octa_demo_orders union all select 'Checkout-'||id,status::text,total_cents,shipping_cents,created_at from public.octa_sim_orders) p) t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 when 'estoque' then
 title:='Catálogo e estoque';
hint:='Simulação interna por SKU. Informe o saldo inteiro entre 0 e 999999. Campo vazio indica saldo não cadastrado.'; options:=array['Pendente','Disponível','Pausado','Esgotado']; label:='Saldo em unidades';extra:='{"required":true,"pattern":"[0-9]{1,6}"}';
 if r is not null then
 if s is null or not(s=any(options)) or (exists(select from public.octa_sku_registry where sku=r) and b~'^(0|[1-9][0-9]{0,5})$' and (s<>'Disponível' or b<>'0') and (s<>'Esgotado' or b='0')) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select sku k,coalesce(octa_sku_registry.title,sku) nm,jsonb_build_object('SKU',sku,'Cadastro',case when enabled then 'Ativo' else 'Inativo' end,'Frete',coalesce(shipping_status::text,'Pendente')) details from public.octa_sku_registry) t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 when 'precos' then
 title:='Preços e cupons';
hint:='Simulação sem efeito no checkout. Preço por SKU em centavos. Adicione cupons com 3 a 20 letras maiúsculas ou números e desconto de 1 a 99%.'; options:=array['Rascunho','Ativo','Inativo']; new_label:='Código do cupom';label:='Centavos para SKU ou percentual para cupom';extra:='{"required":true}';
 if r is not null then
 if s is null or not(s=any(options)) or ((r~'^[A-Z0-9]{3,20}$' and b~'^[1-9][0-9]?$') or (exists(select from public.octa_sku_registry where 'sku:'||sku=r) and b~'^[1-9][0-9]{0,7}$')) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select 'sku:'||sku k,'Preço · '||sku nm,jsonb_build_object('Base em centavos',coalesce(unit_cents::text,'Pendente'),'Unidade','Centavos') details from public.octa_sku_registry union all select ref,'Cupom · '||ref,jsonb_build_object('Unidade','Percentual') from octa_stage_private.desk_notes where area=a and ref not like 'sku:%') t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 when 'financeiro' then
 title:='Financeiro';
hint:='Diagnóstico somente leitura. Valores em centavos por moeda e situação. Pagamento registrado quando existe data de pagamento.';if r is not null then raise insufficient_privilege;end if;
select jsonb_agg(jsonb_build_object('id',k,'name',nm,'info',details) order by k desc) into rows_ from (select 'webhooks' k,'Webhooks BlackPix' nm,jsonb_build_object('Recebidos',count(*),'Pendentes',count(*) filter(where processed_at is null),'Processados',count(processed_at)) details from public.blackpix_webhook_inbox union all select 'pix','Cobranças PIX',jsonb_build_object('Total',count(*),'Com pagamento registrado',count(paid_at),'Sem identificador de depósito',count(*) filter(where deposit_id is null)) from public.octa_pix_orders union all select concat(currency,'-',status),concat(currency,' · ',status),jsonb_build_object('Cobranças',count(*),'Total',sum(amount_cents),'Pagas em centavos',coalesce(sum(amount_cents) filter(where paid_at is not null),0)) from public.octa_pix_orders group by currency,status) t;
 when 'entregas' then
 title:='Entregas';
hint:='Acompanhamento simulado. Para trânsito ou entrega, use SIM seguido de 6 a 12 dígitos. Nenhuma postagem externa.'; options:=array['Aguardando','Em trânsito','Entregue','Ocorrência']; label:='Rastreio simulado';
 if r is not null then
 if s is null or not(s=any(options)) or (exists(select from (select 'Demo-'||id as k,status::text as st,total_cents,shipping_cents,created_at from public.octa_demo_orders union all select 'Checkout-'||id,status::text,total_cents,shipping_cents,created_at from public.octa_sim_orders) p where p.k=r) and (b~'^SIM[0-9]{6,12}$' or (b='' and s in ('Aguardando','Ocorrência'))) and (s not in ('Entregue','Em trânsito') or not exists(select from octa_stage_private.desk_notes where area='pedidos' and ref=r and state='Cancelado'))) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select k,left(k,18) nm,jsonb_build_object('Pedido',k,'Situação original',st,'Triagem',coalesce(h.state,'Novo'),'Frete em centavos',coalesce(shipping_cents::text,'Pendente')) details from (select 'Demo-'||id as k,status::text as st,total_cents,shipping_cents,created_at from public.octa_demo_orders union all select 'Checkout-'||id,status::text,total_cents,shipping_cents,created_at from public.octa_sim_orders) p left join octa_stage_private.desk_notes h on h.ref=p.k and h.area='pedidos') t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 when 'avisos' then
 title:='Notificações';
hint:='Histórico e triagem interna por pedido. A revisão não dispara e-mails.'; options:=array['A conferir','Revisar','Verificado']; 
 if r is not null then
 if s is null or not(s=any(options)) or (exists(select from (select 'octa_demo_orders:'||id as k,status::text as st,total_cents,shipping_cents,created_at from public.octa_demo_orders union all select 'octa_sim_orders:'||id,status::text,total_cents,shipping_cents,created_at from public.octa_sim_orders) p where p.k=r)) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select k,coalesce(m.attempts#>>'{-1,result}','Sem registro')||' · '||left(k,24) nm,jsonb_build_object('Referência',k,'Tentativas',coalesce(jsonb_array_length(m.attempts),0),'Último resultado',coalesce(m.attempts#>>'{-1,result}','Sem registro')) details from (select 'octa_demo_orders:'||id as k,status::text as st,total_cents,shipping_cents,created_at from public.octa_demo_orders union all select 'octa_sim_orders:'||id,status::text,total_cents,shipping_cents,created_at from public.octa_sim_orders) p left join octa_stage_private.mail_log m on m.source||':'||m.order_id=p.k) t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 when 'suporte' then
 title:='Atendimento';
hint:='Chamados internos. Use um protocolo de 3 a 40 letras, números ou hífens e descreva o assunto sem dados sensíveis.'; options:=array['Aberto','Em atendimento','Aguardando retorno','Resolvido']; new_label:='Protocolo';label:='Assunto e andamento';extra:='{"required":true}';
 if r is not null then
 if s is null or not(s=any(options)) or (r~'^[A-Za-z0-9-]{3,40}$' and length(trim(b))>=3) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select ref k,'Chamado '||ref nm,jsonb_build_object('Assunto e andamento',body,'Atualizações',version,'Última alteração',to_char((select max(happened) from octa_stage_private.desk_events e where e.area=a and e.ref=h.ref) at time zone 'America/Sao_Paulo','DD/MM/YYYY HH24:MI')) details from octa_stage_private.desk_notes h where area=a) t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 when 'acessos' then
 title:='Permissões';
hint:='Níveis exclusivos deste painel para administradores com MFA. Operação exclui alterações de acesso e configurações. Leitura bloqueia edições. Sua própria conta está protegida.';
options:=array['Gestão','Operação','Leitura'];
if r is not null then
 if r=actor::text or not exists(select from public.user_roles where user_id::text=r and role='admin') or s is null or not(s=any(options)) then raise insufficient_privilege;end if;
 perform octa_stage_private.save_note(a,r,b,s,v);end if;
select jsonb_agg(jsonb_build_object('id',u.user_id,'name',case when u.user_id=actor then 'Minha conta' else 'Admin '||left(u.user_id::text,8) end,'info',jsonb_build_object('Identificação',u.user_id,'Segundo fator','Obrigatório'),'state',coalesce(d.state,'Gestão'),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',u.user_id=actor)) into rows_ from public.user_roles u left join octa_stage_private.desk_notes d on d.area=a and d.ref=u.user_id::text where u.role='admin';
 when 'auditoria' then
 title:='Auditoria';
hint:='Histórico de alterações deste painel desde a implantação. Horário de Brasília. As notas privadas ficam fora do histórico.';if r is not null then raise insufficient_privilege;end if;
select jsonb_agg(jsonb_build_object('id',k,'name',nm,'info',details) order by k desc) into rows_ from (select lpad(id::text,20,'0') k,to_char(happened at time zone 'America/Sao_Paulo','DD/MM/YYYY HH24:MI:SS')||' · '||area||' · '||action nm,jsonb_build_object('Responsável',e.actor,'Módulo',area,'Registro',ref,'Ação',action,'Evento',id::text) details from octa_stage_private.desk_events e) t;
 when 'config' then
 title:='Configurações';
hint:='Preferências gerais do painel administrativo. A leitura bloqueia alterações nos outros módulos. Escolha 5, 10, 15, 25 ou 50 registros por página.'; options:=array['Normal','Somente leitura']; label:='Registros por página';extra:='{"required":true}';
 if r is not null then
 if s is null or not(s=any(options)) or (r='painel' and b in ('5','10','15','25','50')) is not true then raise invalid_parameter_value; end if;
 perform octa_stage_private.save_note(a,r,b,s,v);
 end if;
 select jsonb_agg(jsonb_build_object('id',t.k,'name',t.nm,'info',t.details,'state',coalesce(d.state,options[1]),'body',coalesce(d.body,''),'version',coalesce(d.version,0),'locked',coalesce((to_jsonb(t)->>'locked')::boolean,false)) order by t.nm,t.k) into rows_
 from (select 'painel' k,'Modo de operação e paginação' nm,jsonb_build_object('Ambiente','Homologação','Registros por página',coalesce((select body from octa_stage_private.desk_notes where area=a and ref='painel'),'15'),'Fuso','America/Sao_Paulo') details) t left join octa_stage_private.desk_notes d on d.area=a and d.ref=t.k;
 else raise invalid_parameter_value;end case;
 if exists(select from octa_stage_private.desk_notes where area='acessos' and ref=actor::text and (state='Leitura' or (state='Operação' and a in ('acessos','config')))) then options:=null;new_label:=null;end if;
 if a<>'config' and exists(select from octa_stage_private.desk_notes where area='config' and ref='painel' and state='Somente leitura') then options:=null;new_label:=null;hint:='Painel em modo de leitura. '||hint;end if;
 return jsonb_build_object('pageSize',coalesce((select body::int from octa_stage_private.desk_notes where area='config' and ref='painel'),15),'title',title,'hint',hint,'label',coalesce(label,'Nota interna'),'options',coalesce(options,array[]::text[]),'newLabel',new_label,'rows',coalesce(rows_,'[]'::jsonb))||extra;
end $$;
revoke all on function octa_stage_private.desk(text,text,text,text,int) from public,anon,authenticated;
grant execute on function octa_stage_private.desk(text,text,text,text,int) to authenticated;
create function public.octa_desk(a text,r text default null,b text default null,s text default null,v integer default null) returns jsonb
language sql security invoker set search_path='' as $$ select octa_stage_private.desk(a,r,b,s,v) $$;
revoke all on function public.octa_desk(text,text,text,text,int) from public,anon,authenticated;
grant execute on function public.octa_desk(text,text,text,text,int) to authenticated;