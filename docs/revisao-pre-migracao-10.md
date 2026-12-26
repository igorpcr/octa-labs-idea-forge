# OCTA Labs · revisão anterior à migração

26/12/2026 · Homologação · versão a3fd7bde1b560c2226c99b8a9b7e58d99a46415f

**Decisão 10.12 — manter a homologação.** Não houve mudança de DNS, domínio ou produção.

| Item | Evidência e limite |
|---|---|
| 10.1 Banco | Sem alertas de saúde no diagnóstico do Supabase. Um índice sem uso sinalizado. Preservado por falta de carga representativa. |
| 10.2 RLS | Ativa em 11 tabelas públicas, 5 privadas e 10 de armazenamento. Nenhuma função pública executável por anon. Há tabelas sem políticas, com acesso restrito. |
| 10.3 Autenticação | 29 testes de autenticação e acesso aprovados. Proteção de senhas vazadas desativada. |
| 10.4 Permissões | Segunda identidade temporária, leitura, operação e revogação verificadas com sessões SQL simuladas e reversão. |
| 10.5 Duplicidade | Duas requisições de mesma chave geraram uma única criação na cópia isolada do checkout. |
| 10.6 Concorrência | Com saldo unitário, duas chaves distintas produziram uma única baixa. As tabelas de teste foram removidas. Sem linha de estoque o modo simulado permite registrar itens. |
| 10.7 Provedores | Quatro funções ativas com JWT. Integrações reais de PIX, postagem e e-mail seguem sem comprovação. |
| 10.8 Recuperação | Testes de repetição, falha do provedor e confirmação duplicada passaram. |
| 10.9 Interface | Quatro páginas publicadas sem excesso de largura a 1348 px. Sem validação móvel ou medição de carga real nesta revisão. |
| 10.10 Jornada | Cadastro, carrinho, simulação, histórico e avisos testados por componentes e SQL. Sem compra completa externa. |
| 10.11 Auditoria | Abertura e resolução de chamado registram dois eventos sem texto privado. Escrita direta pelo papel authenticated bloqueada. |
| 10.12 Liberação | Pendente. Não apontar domínio nesta fase. |

## Repetição

Executar npm test, tsc --noEmit, node scripts/render-stage.mjs build e npm run smoke:node em um checkout limpo com dependências instaladas. Resultado desta revisão em cópia local com dependências existentes — 292 testes em 53 arquivos e 33 rotas HTTP 200. Em homologação executar os testes verify-*.sql em scripts/homologacao com rollback e consultar preflight-10.sql. O teste de concorrência usou cópia da função em tabelas simplificadas isoladas.

## Critérios pendentes

- Cadastrar saldos conferidos e tratar ausência de saldo como indisponibilidade no fluxo comercial. Todos os 73 SKUs ativos estavam sem cadastro de saldo.
- Validar o frete e o total final. Nenhum SKU estava marcado com frete verificado.
- Demonstrar confirmação PIX, etiqueta, rastreio e e-mail em ambiente autorizado e conferir o ciclo de ponta a ponta.
- Verificar telas móveis, desempenho em rede móvel, recuperação de backup e plano de reversão antes da troca.
