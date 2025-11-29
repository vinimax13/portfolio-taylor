# Configuração do Sistema de Pagamento PIX com AbacatePay

Este guia mostra como configurar o sistema de pagamento PIX com AbacatePay para sua loja e-commerce.

## 1. Criar Conta no AbacatePay

1. Acesse [https://www.abacatepay.com/](https://www.abacatepay.com/)
2. Crie sua conta gratuita
3. Complete o processo de verificação

## 2. Obter a Chave da API

### Chave de API

1. Acesse o Dashboard do AbacatePay
2. Vá para **Configurações** > **API**
3. Copie sua **API Key**
   - A chave será algo como: `abacate_xxxxxxxxxxxxx`

### Configurar Variável de Ambiente

1. Abra o arquivo `.env` na raiz do projeto

2. Adicione sua chave da API:
   ```env
   ABACATEPAY_API_KEY=abacate_sua_chave_api_aqui
   ```

## 3. Configurar Webhooks

Os webhooks permitem que o AbacatePay notifique sua aplicação quando um pagamento PIX é confirmado.

### Desenvolvimento Local (usando ngrok ou similar)

Para testar localmente, você precisará expor seu servidor local:

1. **Instale o ngrok** (ou similar):
   ```bash
   # Windows/Mac/Linux
   # Baixe em: https://ngrok.com/download
   ```

2. **Inicie o ngrok** para expor sua porta 3000:
   ```bash
   ngrok http 3000
   ```

3. **Configure o webhook no AbacatePay**:
   - Acesse Dashboard > Webhooks
   - Clique em "Adicionar webhook"
   - URL: `https://seu-ngrok-url.ngrok.io/api/webhooks/abacatepay`
   - Eventos selecionados:
     - `pix.paid` (pagamento confirmado)
     - `pix.expired` (pagamento expirado)
     - `pix.cancelled` (pagamento cancelado)
     - `pix.refunded` (pagamento reembolsado)

### Produção (Vercel/Netlify)

1. No Dashboard do AbacatePay, vá para **Webhooks**
2. Clique em "Adicionar endpoint"
3. URL do endpoint: `https://seu-dominio.com/api/webhooks/abacatepay`
4. Selecione os eventos:
   - `pix.paid`
   - `pix.expired`
   - `pix.cancelled`
   - `pix.refunded`
5. Salve o webhook

## 4. Executar Migração do Banco de Dados

O schema foi atualizado para suportar múltiplos métodos de pagamento. Execute:

```bash
npx prisma migrate dev --name add-payment-methods
```

Isso irá:
- Adicionar campo `paymentMethod` (STRIPE ou PIX)
- Adicionar campos para dados do PIX (`pixQrCodeId`, `pixBrCode`, etc.)
- Tornar `stripeSessionId` opcional

## 5. Testar o Sistema

1. **Inicie o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```

2. **Acesse a loja** e adicione produtos ao carrinho

3. **Selecione "PIX" como método de pagamento**

4. **Preencha as informações do cliente**:
   - Nome completo
   - E-mail
   - Telefone/Celular

5. **Clique em "Pagar com PIX"**

6. **Você será redirecionado para a página com o QR Code**

7. **Para testar o pagamento**:
   - Em modo de desenvolvimento, use a API de simulação:
   ```bash
   curl -X POST "https://api.abacatepay.com/v1/pixQrCode/simulate-payment?id=SEU_PIX_ID" \
     -H "Authorization: Bearer SUA_API_KEY"
   ```
   - Ou use o app do banco em ambiente de teste

## 6. Fluxo de Pagamento PIX

### Como Funciona

1. **Usuário adiciona produtos ao carrinho**
   - Os produtos são armazenados no localStorage
   - O carrinho é gerenciado pelo `CartContext`

2. **Usuário seleciona "PIX" como método de pagamento**

3. **Usuário preenche informações** (nome, email, telefone)

4. **Usuário clica em "Pagar com PIX"**
   - O botão chama a API `/api/checkout/pix`
   - Envia os items do carrinho e dados do cliente

5. **API cria QR Code PIX**
   - `/api/checkout/pix` faz requisição para AbacatePay
   - AbacatePay retorna o QR Code (imagem e código copia-e-cola)
   - Cria Order no banco com status PENDING

6. **Usuário é redirecionado para página do PIX**
   - Exibe QR Code
   - Exibe código "copia e cola"
   - Mostra timer de expiração (1 hora)
   - Verifica automaticamente se o pagamento foi confirmado (polling a cada 5 segundos)

7. **Usuário paga via PIX no app do banco**
   - Escaneia QR Code ou cola o código
   - Confirma pagamento

8. **AbacatePay notifica via webhook**
   - Envia evento `pix.paid` para `/api/webhooks/abacatepay`
   - Webhook atualiza Order para `paymentStatus: PAID`

9. **Usuário é redirecionado para página de sucesso**
   - Quando o polling detecta o pagamento
   - Redireciona para `/success?order_id=xxx`

## 7. Estrutura de Arquivos

### APIs Criadas

- **`/api/checkout/pix/route.ts`**
  - Cria pagamento PIX via AbacatePay
  - Gera QR Code
  - Salva Order no banco de dados

- **`/api/webhooks/abacatepay/route.ts`**
  - Recebe notificações do AbacatePay
  - Atualiza status do pedido

- **`/api/orders/[orderId]/route.ts`**
  - Consulta status de um pedido
  - Usado pelo polling da página PIX

### Componentes

- **`/components/PaymentMethodSelector.tsx`**
  - Seletor de método de pagamento (PIX ou Cartão)
  - Interface visual para escolha

- **`/components/CustomerInfoForm.tsx`**
  - Formulário de informações do cliente
  - Nome, email, telefone (requeridos para PIX)

### Páginas

- **`/app/(store)/pix-payment/page.tsx`**
  - Exibe QR Code do PIX
  - Código "copia e cola"
  - Timer de expiração
  - Polling automático de status

## 8. Comparação: PIX vs Stripe

| Característica | PIX (AbacatePay) | Stripe |
|----------------|------------------|--------|
| Método | Pagamento instantâneo | Cartão de crédito/débito |
| Custo | R$ 0,80 por transação | ~3-4% + taxa fixa |
| Confirmação | Instantânea | Alguns segundos |
| Requer dados | Nome, email, telefone | Endereço completo |
| Hospedado | Checkout próprio | Checkout hospedado Stripe |
| QR Code | Sim | Não |

## 9. Variáveis de Ambiente Completas

Seu arquivo `.env` deve conter:

```env
# Database
DATABASE_URL="file:./dev.db"

# Stripe (Cartão de Crédito/Débito)
STRIPE_SECRET_KEY=sk_test_sua_chave_secreta_aqui
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_sua_chave_publica_aqui
STRIPE_WEBHOOK_SECRET=whsec_seu_webhook_secret_aqui

# AbacatePay (PIX)
ABACATEPAY_API_KEY=abacate_sua_chave_api_aqui

# App
NEXT_PUBLIC_URL=http://localhost:3000
```

## 10. Troubleshooting

### Erro: "AbacatePay API key not configured"
- Verifique se a variável `ABACATEPAY_API_KEY` está configurada no `.env`
- Certifique-se de reiniciar o servidor após adicionar a variável

### Erro: "Customer information required"
- Todos os campos (nome, email, telefone) são obrigatórios para PIX
- Verifique se o formulário está preenchido corretamente

### QR Code não aparece
- Verifique o console do browser para erros
- Confirme que a API retornou `brCodeBase64`
- Verifique se a chave da API está correta

### Webhook não recebe eventos
- Certifique-se de que a URL do webhook está acessível publicamente
- Use ngrok ou similar em desenvolvimento local
- Veja os logs do webhook no Dashboard do AbacatePay

### Pagamento não é detectado automaticamente
- Verifique se o webhook está configurado corretamente
- O polling acontece a cada 5 segundos
- Confira o console para erros de API

## 11. Segurança

⚠️ **IMPORTANTE**:

- **NUNCA** commite o arquivo `.env`
- **NUNCA** exponha `ABACATEPAY_API_KEY` no código do cliente
- **SEMPRE** valide webhooks (implemente verificação de assinatura se disponível)
- Use HTTPS em produção
- Implemente rate limiting nas APIs

## 12. Próximos Passos

### Melhorias Sugeridas

- [ ] **Notificações por Email**: Enviar QR Code por email
- [ ] **Histórico de Pedidos**: Interface para ver pedidos PIX
- [ ] **Timeout Handling**: Melhor UX quando PIX expira
- [ ] **Webhook Signature**: Validar assinatura do webhook
- [ ] **Retry Logic**: Implementar retry para chamadas de API
- [ ] **Analytics**: Rastrear taxa de conversão PIX vs Cartão

### Ir para Produção

1. **Troque para chaves de produção** do AbacatePay
2. **Configure webhook de produção** com URL real
3. **Teste extensivamente** todo o fluxo
4. **Configure monitoramento** de webhooks e pagamentos
5. **Implemente logs** adequados para debugging

## 13. Recursos Úteis

- [Documentação do AbacatePay](https://docs.abacatepay.com/)
- [API Reference](https://github.com/AbacatePay/documentation)
- [Dashboard do AbacatePay](https://dashboard.abacatepay.com/)
- [Suporte](https://abacatepay.com/suporte)

## 14. Custos

- **AbacatePay**: R$ 0,80 por transação PIX aprovada
- Sem custos mensais
- Sem taxa de setup
- Ideal para produtos com ticket médio-alto

## Suporte

Para dúvidas sobre o AbacatePay:
- Acesse o site oficial: [abacatepay.com](https://abacatepay.com)
- Documentação: [docs.abacatepay.com](https://docs.abacatepay.com)
