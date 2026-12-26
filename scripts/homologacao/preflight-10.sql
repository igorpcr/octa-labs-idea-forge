-- Somente leitura. Os resultados do catálogo não autorizam publicação.
select count(*) as ativos,
 count(*) filter(where c.price_status='verified' and c.unit_cents>0) as precos_verificados,
 count(*) filter(where c.shipping_status='verified') as fretes_verificados,
 count(*) filter(where d.ref is null) as sem_saldo_cadastrado,
 count(*) filter(where d.state='Disponível' and d.body ~ '^[1-9][0-9]{0,5}$') as disponiveis,
 (select count(*) from public.octa_pix_orders where status='paid') as pix_pagos,
 (select count(*) from octa_stage_private.shipments) as etiquetas_vinculadas,
 (select count(*) from octa_stage_private.desk_events) as eventos,
 (select count(*) from public.user_roles where role='admin') as administradores,
 (select count(*) from public.octa_sim_orders) as simulacoes,
 (select count(*) from pg_class where relnamespace in ('public'::regnamespace,'octa_stage_private'::regnamespace,'storage'::regnamespace) and relkind='r' and not relrowsecurity) as tabelas_sem_rls,
 (select count(*) from pg_proc where pronamespace='public'::regnamespace and has_function_privilege('anon',oid,'execute')) as funcoes_anonimas,
 has_table_privilege('authenticated','octa_stage_private.desk_events','INSERT,UPDATE,DELETE,TRUNCATE') as escrita_direta_auditoria
from public.octa_sku_registry c left join octa_stage_private.desk_notes d on d.area='estoque' and d.ref=c.sku where c.enabled;