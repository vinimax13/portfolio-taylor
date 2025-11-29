# Configuração do Sistema de Pagamento Stripe

Este guia mostra como configurar o sistema de pagamento com Stripe para sua loja e-commerce.

## 1. Criar Conta no Stripe

1. Acesse [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Crie sua conta gratuita
3. Complete o processo de verificação

## 2. Obter as Chaves da API

### Chaves de Teste (Development)

1. Acesse o [Dashboard do Stripe](https://dashboard.stripe.com/test/apikeys)
2. Certifique-se de estar no modo **Test**
3. Copie as seguintes chaves:
   - **Publishable key** (começa com `pk_test_`)
   - **Secret key** (começa com `sk_test_`)

### Configurar Variáveis de Ambiente

1. Copie o arquivo `.env.example` para `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Adicione suas chaves no arquivo `.env.local`:
   ```env
   STRIPE_SECRET_KEY=sk_test_sua_chave_secreta_aqui
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_sua_chave_publica_aqui
   NEXT_PUBLIC_URL=http://localhost:3000
   ```

## 3. Configurar Webhooks

Os webhooks permitem que o Stripe notifique sua aplicação sobre eventos de pagamento.

### Desenvolvimento Local (usando Stripe CLI)

1. Instale o Stripe CLI:
   - **Windows**: [Download do Stripe CLI](https://github.com/stripe/stripe-cli/releases)
   - **Mac**: `brew install stripe/stripe-cli/stripe`
   - **Linux**: Veja [documentação oficial](https://stripe.com/docs/stripe-cli)

2. Faça login no Stripe CLI:
   ```bash
   stripe login
   ```

3. Inicie o forward de webhooks:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

4. O CLI vai exibir um webhook secret (começa com `whsec_`). Copie e adicione ao `.env.local`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_seu_webhook_secret_aqui
   ```

### Produção (Vercel/Netlify)

1. No [Dashboard do Stripe](https://dashboard.stripe.com/test/webhooks), clique em "Add endpoint"
2. URL do endpoint: `https://seu-dominio.com/api/webhooks/stripe`
3. Selecione os eventos:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
4. Copie o "Signing secret" e adicione ao seu ambiente de produção

## 4. Testar o Sistema

1. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

2. Acesse a loja e adicione produtos ao carrinho

3. Clique em "Proceed to Checkout"

4. Use os [cartões de teste do Stripe](https://stripe.com/docs/testing):
   - **Sucesso**: `4242 4242 4242 4242`
   - **Falha**: `4000 0000 0000 0002`
   - **Requer autenticação**: `4000 0025 0000 3155`
   - Use qualquer data futura e qualquer CVC (3 dígitos)

## 5. Fluxo de Pagamento

### Como Funciona

1. **Usuário adiciona produtos ao carrinho**
   - Os produtos são armazenados no localStorage
   - O carrinho é gerenciado pelo `CartContext`

2. **Usuário clica em "Proceed to Checkout"**
   - O botão chama `handleCheckout()` em [cart/view.tsx](src/app/ecommerce2/cart/view.tsx)
   - Faz um POST para `/api/checkout` com os items do carrinho

3. **API cria sessão do Stripe**
   - [api/checkout/route.ts](src/app/api/checkout/route.ts) recebe os items
   - Cria uma Checkout Session no Stripe
   - Retorna a URL do checkout

4. **Usuário é redirecionado para o Stripe**
   - O Stripe exibe o formulário de pagamento seguro
   - Usuário preenche dados do cartão e endereço

5. **Pagamento processado**
   - Se sucesso: redireciona para `/success?session_id=xxx`
   - Se cancelado: redireciona para `/cart`

6. **Webhook notifica a aplicação**
   - Stripe envia evento `checkout.session.completed`
   - [api/webhooks/stripe/route.ts](src/app/api/webhooks/stripe/route.ts) processa
   - **TODO**: Salvar pedido no banco de dados
   - **TODO**: Atualizar estoque
   - **TODO**: Enviar email de confirmação

## 6. Próximos Passos

### Implementações Necessárias

- [ ] **Banco de Dados**: Salvar pedidos no webhook
- [ ] **Gestão de Estoque**: Atualizar quantidade disponível após venda
- [ ] **Email**: Enviar confirmação de pedido
- [ ] **Painel de Pedidos**: Interface para ver histórico
- [ ] **Cálculo de Frete**: Integrar com API de transportadora

### Ir para Produção

1. No Dashboard do Stripe, ative sua conta:
   - Complete a verificação da empresa
      - Adicione informações bancárias

2. Troque as chaves de teste pelas chaves de produção:
   - Use chaves que começam com `pk_live_` e `sk_live_`

3. Configure webhook de produção (veja seção 3)

4. **Importante**: Teste extensivamente antes de ir ao ar!

## 7. Recursos Úteis

- [Documentação do Stripe](https://stripe.com/docs)
- [Cartões de Teste](https://stripe.com/docs/testing)
- [Dashboard do Stripe](https://dashboard.stripe.com)
- [Status da API](https://status.stripe.com)

## 8. Troubleshooting

### Erro: "No signature provided"
- Certifique-se de que o Stripe CLI está rodando
- Verifique se o `STRIPE_WEBHOOK_SECRET` está correto

### Erro: "Invalid API Key"
- Verifique se copiou as chaves corretamente
- Certifique-se de usar chaves de teste (começam com `sk_test_` e `pk_test_`)

### Checkout não redireciona
- Verifique o console do browser para erros
- Confirme que o `NEXT_PUBLIC_URL` está correto
- Teste a rota `/api/checkout` diretamente

### Webhook não recebe eventos
- Verifique se o Stripe CLI está rodando (`stripe listen`)
- Confirme que o endpoint está acessível
- Veja os logs no Dashboard do Stripe

## 9. Segurança

⚠️ **IMPORTANTE**:

- **NUNCA** commite o arquivo `.env.local`
- **NUNCA** exponha `STRIPE_SECRET_KEY` no código do cliente
- **SEMPRE** valide webhooks usando a assinatura
- Use HTTPS em produção
- Implemente rate limiting nas APIs

## Suporte

Para dúvidas sobre o Stripe:
- [Suporte do Stripe](https://support.stripe.com)
- [Discord do Stripe](https://discord.gg/stripe)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/stripe-payments)
