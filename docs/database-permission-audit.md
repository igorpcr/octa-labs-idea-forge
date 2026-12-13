# Auditoria de permissões do Supabase — 13/12/2026

Projeto conferido com a configuração do repositório: `octa-labs-idea-forge`.
Escopo: privilégios no PostgreSQL e políticas de acesso; nenhuma alteração de dados,
credenciais, pedidos, conciliação ou funções de pagamento.

## Correção aplicada

A migração hospedada `20261213211035_restrict_user_roles_to_self_read`
removeu privilégios desnecessários do papel `authenticated` na tabela
`public.user_roles`. A leitura do próprio papel continua disponível com RLS,
e o papel privilegiado do servidor preserva seus acessos.
O SQL aplicado está registrado em [user-roles-permissions.sql](./user-roles-permissions.sql).
O projeto não versionava o histórico completo de migrações em supabase/migrations;
o arquivo é mantido como referência operacional, não como migração automática adicional.

## Verificações executadas no banco

- Oito tabelas públicas com RLS habilitado.
- Sete tabelas privadas sem políticas para clientes, sem permissões de tabela ou coluna
  para os papéis de navegador, com leitura do servidor preservada. Os sete avisos
  informativos do linter são esperados nessa arquitetura; não criar políticas públicas
  apenas para removê-los.
- Quatro assinaturas de funções de servidor sem execução para clientes e sem SECURITY DEFINER.
- Leitura de user_roles pelo cliente autenticado preservada; privilégios de escrita e
  operação desnecessários removidos. O acesso anônimo permanece negado.
- O único vínculo administrativo presente antes da correção foi preservado e continua
  vinculado a um usuário existente. Nenhum usuário foi criado ou modificado.
- Em uma simulação SQL local à sessão, a identidade existente leu o próprio papel de
  administrador e uma identidade sem vínculo não leu nenhum papel. Não houve login real.
- A consulta [database-permission-audit.sql](./database-permission-audit.sql) retornou
  13 verificações aprovadas. Ela retorna apenas nomes de objetos e indicadores booleanos,
  sem consultar registros financeiros ou expor informações dos usuários.
- Consultas de advisors de desempenho e saúde não retornaram alertas no momento da auditoria.

## Repetição da auditoria

Execute a consulta de auditoria no projeto autorizado e confira se todos os resultados
são true. Se um resultado for false, investigue a alteração antes de conceder permissões;
não execute mudanças automáticas. A auditoria valida os objetos conhecidos neste escopo,
não substitui um pentest, um teste real de sessão ou uma auditoria de novos objetos.
A proteção do Supabase contra senhas vazadas permanece desativada; a documentação informa
disponibilidade no plano Pro ou superior. Não houve alteração de plano ou custo.
Links oficiais:
- [Segurança da API](https://supabase.com/docs/guides/api/securing-your-api)
- [Aviso de RLS sem políticas](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)
- [Segurança de senhas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)
