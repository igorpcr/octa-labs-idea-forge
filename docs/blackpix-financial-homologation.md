# Homologação financeira BlackPix (checkout público continua bloqueado)
 
- As suítes usam dados fictícios e URLs reservadas, sem cobranças nem transferências.
- Validar BR Code (TLV, CRC16, moeda BRL, conta PIX e valor quando presente) controla o retorno de criação. QR dinâmico pode omitir o valor; a API autenticada deve confirmar o valor do depósito. Não dereferenciar a URL nem interpretar checksum como confirmação financeira.
- A UI de diagnóstico permite consultar um depósito existente e, quando vinculado a um pedido, inspecionar o valor, status local, resultado da avaliação do provedor e integridade do código, sem expor payload ou alterar pagamentos.
- Reconciliar após aviso autenticado e persistido; em indisponibilidade, retornar 503 para o provedor tentar novamente. O mesmo digest de assinatura representa a mesma entrega; avisos financeiros continuam pendentes na caixa de entrada enquanto o contrato de correlação por evento não for confirmado.
- A função SQL de confirmação já exige transição atômica, mesma identidade/valor e status pending. Se outro worker confirmar primeiro, verificar a linha e retornar already_paid.
- O lote ainda é limitado a cinco pedidos por callback. Antes de liberar checkout, confirmar contrato de correlação de eventos e agendamento/justiça da varredura para volumes maiores.
 
## Teste real futuro (isolado; sem venda de produtos)
1. Usar sandbox oficial se disponibilizado pelo provedor; caso contrário, obter aprovação explícita de valor para uma única cobrança de homologação administrativa.
2. Persistir UUID e valor antes da criação, reutilizando a mesma chave em caso de indisponibilidade. Conferir código retornado e renderização/decodificação QR com valor e destinatário antes de qualquer pagamento.
3. Confirmar pagamento pelo aplicativo bancário do titular (não automatizar transferência), registrar entrega real no provedor e confirmar que o pedido vinculado passou automaticamente de pending para paid por consulta autenticada.
4. Reenviar a entrega se o provedor suportar; comparar id, valor e timestamp de confirmação. Não alterar registros históricos ou inventar eventos financeiros.
5. Aprovar separadamente testes de ponta a ponta, segurança e requisitos operacionais antes de qualquer liberação pública.

A validação do código segue o Manual de Padrões para Iniciação do Pix do Banco Central: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf
