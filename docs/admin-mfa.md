# Autenticação administrativa OCTA Labs

A implementação usa o MFA TOTP nativo do Supabase. Não há envio de códigos por e-mail
ou SMS: Google Authenticator e outros aplicativos compatíveis geram códigos temporários
localmente. O recurso TOTP é gratuito no Supabase.

## Primeiro acesso e acessos posteriores

1. Entre pela conta administrativa no ambiente de prévia.
2. Abra Minha conta ou uma rota administrativa. Sem uma sessão AAL2, o menu e os dados
   administrativos não são montados.
3. Se não houver autenticador verificado, pressione Configurar autenticador. Escaneie
   o QR Code no aplicativo ou insira manualmente a chave exibida na mesma tela.
4. Digite o código de seis dígitos atual. O SDK cria um desafio e o Supabase valida
   o código e atualiza o token. Um novo pedido ao servidor confirma o papel e o AAL2.
5. Após sair e entrar de novo, use o código atual do autenticador cadastrado.
6. Em Minha conta, após a confirmação, é possível adicionar um autenticador de reserva
   em outro dispositivo. Não há remoção de fatores ativos no aplicativo nesta etapa;
   apenas é possível cancelar uma configuração incompleta.

O primeiro cadastro do fator deve ser feito pelo administrador legítimo em sessão segura.
Guarde um autenticador de reserva em dispositivo separado. A perda de todos os fatores
exige recuperação pelo proprietário do projeto por meio de procedimento administrativo
verificado; não se deve criar desvio de MFA nem enviar códigos/chaves por chat.

## Segurança e testes

- A autorização das funções administrativas exige papel administrado pelo banco **e**
  AAL2 em claims verificadas pelo middleware do Supabase. A consulta de papel por si
  só permite descobrir se a configuração de MFA é necessária.
- O estado da interface não é usado como autorização. Troca de conta, logout,
  recuperação e rebaixamento da sessão desmontam o conteúdo.
- O serviço Supabase controla o desafio, validade e limites de tentativa. O QR e a
  chave nunca são armazenados pelo código da aplicação, enviados à análise ou logados.
- O projeto mantém o checkout público bloqueado; não há alteração de regras financeiras,
  credenciais ou registros de usuários. A função Edge administrativa em rascunho
  também exige AAL2; não foi implantada.
- Testes automatizados não substituem o primeiro pareamento real, confirmação e login
  após logout. Validar no preview com o proprietário antes de publicar.

Referência: https://supabase.com/docs/guides/auth/auth-mfa/totp
