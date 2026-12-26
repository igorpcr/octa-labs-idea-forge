# Octa Labs em Node

O build padrão e o standalone usam a mesma configuração Node. A versão anterior permanece na main. O modo standalone usa Vite, TanStack Start e Nitro com o preset node-server. O Codex trabalha no GitHub. A hospedagem precisa de um processo Node persistente.

## Validar a versão

Use Node 24 e Bun 1.4.5, versões usadas na validação local.

```sh
bun install --frozen-lockfile
npm test
node_modules/.bin/tsc --noEmit
npm run build
npm run build:node
npm run smoke:node
```

Cada build substitui .output. Para publicar em Node, execute o build Node por último. Copie apenas .output para o servidor e execute `node .output/server/index.mjs`. Use PORT e HOST definidos pelo provedor, HTTPS e domínio de homologação isolado. O teste local abre a porta 34819 e verifica as respostas HTML e a ausência dos pacotes do editor. A página administrativa entrega apenas a estrutura inicial. O teste não comprova acesso administrativo.

## Configuração

- No build, defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY do destino validado. O arquivo .env usa as configurações públicas de homologação. Verifique a origem antes de usar dados reais.
- No servidor, forneça SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY correspondentes. Segredos administrativos, BlackPix, conciliação e OCTA_SUPABASE_* devem ficar no cofre do provedor. Nunca coloque segredos em VITE_* ou no Git.
- O modo Node mantém e-mail e senha. Só defina VITE_GOOGLE_ENABLED=true após configurar o Google no Supabase e autorizar os retornos HTTPS para /, /admin/blackpix e /admin/checkout-homologacao. Confira recuperação de senha, cadastro, MFA e contas vinculadas antes de migrar.
- O login usa apenas Supabase. Sem a configuração da OpenAI, o suporte oferece encaminhamento manual ao WhatsApp e a análise BlackPix por IA fica indisponível. O build padrão mantém o comportamento anterior. Revisar tarefas agendadas, eventos, CSS e referências visuais do Lovable antes da desativação.

## Conferência dos ambientes

Na inspeção de metadados, o Lovable Cloud tinha user_roles e blackpix_webhook_receipts no esquema public. A homologação indicada em .env.homologation tinha cinco tabelas públicas. As sete tinham RLS ativa. Isso não comprova equivalência das políticas ou dos dados. Confirmar separadamente o destino de OCTA_SUPABASE_URL no servidor e os identificadores de usuários. Não aplicar migrações de um ambiente ao outro sem backup, teste de restauração e comparação de esquemas, funções, permissões e identidades.

## Publicação e retorno

Antes de alterar DNS, validar em homologação os fluxos de visitante, cliente e administrador com MFA, catálogo, frete, suporte, callbacks e webhooks de teste. Manter o checkout bloqueado e evitar dois consumidores dos eventos reais. Registrar os destinos DNS e callbacks anteriores. Em falha, restaurar os destinos anteriores e interromper o novo serviço. Preservar o histórico e a publicação Lovable até a conciliação dos eventos.

## Render em homologação

No painel Render, crie um Blueprint conectado a este repositório e selecione a branch codex/transferencia-8da6794 para ler render.yaml. Confira o plano gratuito e o destino antes de aplicar. A publicação automática está desligada. A URL de teste será pública. Não direcione o domínio oficial ou webhooks financeiros para ela.

O script scripts/render-stage.mjs usa .env.homologation, fixa o projeto Supabase de testes e rejeita configurações divergentes ou credenciais de pagamento. Para reproduzir, rode o comando buildCommand do render.yaml, depois node scripts/render-stage.mjs start. A rota /sobre verifica a disponibilidade HTTP. Teste separadamente a autenticação com contas de homologação.

Para ativar IA opcionalmente, configure OPENAI_API_KEY e OCTA_OPENAI_MODEL apenas no servidor, com modelo compatível com Responses e saída estruturada. A integração envia mensagens de usuário ao provedor no suporte e somente status e descrição padronizada no diagnóstico. Use dados fictícios em homologação. Sem chave ou modelo, nenhum pedido é enviado. Verifique políticas de privacidade e limites de gastos antes de habilitar o serviço. Não informe chaves pelo chat.

## Configuração opcional do servidor

Use OCTA_DB_MIGRATION_URL para o Drizzle e OCTA_CRON_SECRET e OCTA_CRON_SECRET_PREVIOUS para autenticação de tarefas agendadas. O aplicativo não transfere sessões para editores externos. Os eventos locais podem ser observados por window.__octaEvents. Nenhum coletor é configurado por padrão.
