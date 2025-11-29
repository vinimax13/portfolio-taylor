# Sistema de Autenticação de Clientes e Notas Fiscais

Este documento explica o sistema completo de autenticação de clientes, geração de notas fiscais e gerenciamento de devoluções implementado no e-commerce.

## Visão Geral

O sistema oferece:
- **Autenticação de Clientes**: Login e registro para que clientes possam acompanhar seus pedidos
- **Área do Cliente**: Dashboard onde clientes visualizam todos os seus pedidos
- **Notas Fiscais/Recibos**: Geração automática de comprovantes para cada pedido
- **Devoluções**: Sistema completo para solicitar e gerenciar devoluções/estornos

---

## 1. Autenticação de Clientes

### Modelos do Banco de Dados

#### Customer (Cliente)
```prisma
model Customer {
  id            String    // ID único
  email         String    // Email único do cliente
  name          String    // Nome completo
  phone         String?   // Telefone (opcional)
  cpf           String?   // CPF para emissão de NF
  passwordHash  String    // Senha criptografada
  emailVerified Boolean   // Email verificado
  orders        Order[]   // Pedidos do cliente
  sessions      Session[] // Sessões ativas
}
```

#### Session (Sessão)
```prisma
model Session {
  id         String   // ID da sessão
  customerId String   // Referência ao cliente
  token      String   // Token único da sessão
  expiresAt  DateTime // Data de expiração (30 dias)
}
```

### Rotas de Autenticação

#### POST /api/auth/register
Registra um novo cliente.

**Body:**
```json
{
  "email": "cliente@example.com",
  "password": "senha123",
  "name": "João Silva",
  "phone": "(11) 99999-9999",
  "cpf": "000.000.000-00"
}
```

**Resposta:**
```json
{
  "success": true,
  "customer": {
    "id": "...",
    "email": "cliente@example.com",
    "name": "João Silva"
  }
}
```

#### POST /api/auth/login
Faz login de um cliente existente.

**Body:**
```json
{
  "email": "cliente@example.com",
  "password": "senha123"
}
```

#### POST /api/auth/logout
Faz logout do cliente atual.

#### GET /api/auth/me
Retorna dados do cliente autenticado.

### Páginas de Autenticação

- **`/login`** - Página de login
- **`/registro`** - Página de criação de conta
- **`/meus-pedidos`** - Dashboard do cliente (requer autenticação)

### Segurança

- Senhas são criptografadas usando SHA-256
- Sessões expiram após 30 dias
- Cookies são httpOnly e secure em produção
- Tokens de sessão são únicos e aleatórios

---

## 2. Área do Cliente (Meus Pedidos)

### Funcionalidades

A página `/meus-pedidos` permite que o cliente:

✅ Visualize todos os seus pedidos
✅ Veja o status de cada pedido (Pendente, Processando, Concluído, Cancelado)
✅ Veja o status do pagamento (Pago, Pendente, Falhou, Reembolsado)
✅ Visualize os itens de cada pedido com fotos
✅ Baixe notas fiscais/recibos quando disponíveis
✅ Acompanhe solicitações de devolução
✅ Solicite novas devoluções

### API

#### GET /api/customer/orders
Retorna todos os pedidos do cliente autenticado.

**Resposta:**
```json
{
  "orders": [
    {
      "id": "...",
      "status": "COMPLETED",
      "paymentStatus": "PAID",
      "total": 150.00,
      "items": [...],
      "invoice": {...},
      "returns": []
    }
  ]
}
```

---

## 3. Sistema de Notas Fiscais/Recibos

### Modelo do Banco de Dados

```prisma
model Invoice {
  id                 String   // ID único
  orderId            String   // Pedido relacionado
  invoiceNumber      String?  // Número da NF-e
  invoiceKey         String?  // Chave de acesso da NF-e
  invoiceUrl         String?  // URL do PDF
  invoiceXmlUrl      String?  // URL do XML
  issuer             String   // INTERNAL, FOCUS_NFE, WEBMANIA
  status             String   // PENDING, ISSUED, CANCELLED, FAILED
  issuedAt           DateTime?
}
```

### Opções de Geração

O sistema suporta três formas de emissão:

#### 1. Recibo Interno (Padrão)
- Comprovante simples gerado automaticamente
- Sem integração externa
- Suficiente para fins de devolução

#### 2. Focus NFe (Recomendado)
- Serviço gratuito para emissão limitada
- NFe válida para fins fiscais
- Configuração via variáveis de ambiente

#### 3. WebMania
- Alternativa ao Focus NFe
- Plano gratuito para MEI
- NFe válida para fins fiscais

### Configuração

Adicione as seguintes variáveis ao `.env`:

```bash
# Sistema de Invoices
INVOICE_PROVIDER=INTERNAL  # ou FOCUS_NFE, WEBMANIA

# Focus NFe (opcional)
FOCUS_NFE_API_KEY=your_api_key_here
FOCUS_NFE_API_URL=https://api.focusnfe.com.br

# WebMania (opcional)
WEBMANIA_CONSUMER_KEY=your_consumer_key
WEBMANIA_CONSUMER_SECRET=your_consumer_secret
WEBMANIA_ACCESS_TOKEN=your_access_token

# Dados da Empresa (para NFe)
COMPANY_CNPJ=00.000.000/0000-00
```

### Geração Automática

As invoices são geradas automaticamente quando:
- Um pagamento é confirmado (Stripe ou PIX)
- O webhook do payment provider é processado
- O status do pedido muda para "PAID"

### Como Funciona

```typescript
// No webhook (Stripe ou AbacatePay)
await generateInvoice({
  orderId: order.id,
  customerName: order.customerName,
  customerEmail: order.customerEmail,
  customerCpf: customer.cpf,
  items: order.items,
  total: order.total,
  currency: order.currency,
  paymentMethod: order.paymentMethod,
});
```

O sistema:
1. Verifica se já existe invoice para o pedido
2. Tenta gerar via provider configurado (Focus NFe ou WebMania)
3. Se falhar, gera recibo interno como fallback
4. Salva todas as informações no banco de dados

---

## 4. Sistema de Devoluções

### Modelo do Banco de Dados

```prisma
model Return {
  id              String   // ID único
  orderId         String   // Pedido relacionado
  reason          String   // Motivo da devolução
  status          String   // PENDING, APPROVED, REJECTED, etc.
  refundAmount    Float    // Valor a ser reembolsado
  refundMethod    String?  // PIX, CREDIT_CARD, STORE_CREDIT
  trackingCode    String?  // Código de rastreio da devolução
  approvedAt      DateTime?
  rejectedAt      DateTime?
  completedAt     DateTime?
}
```

### Status Possíveis

- **PENDING** - Aguardando análise
- **APPROVED** - Devolução aprovada
- **REJECTED** - Devolução rejeitada
- **IN_TRANSIT** - Produto em trânsito de volta
- **RECEIVED** - Produto recebido
- **COMPLETED** - Reembolso processado
- **CANCELLED** - Devolução cancelada

### Fluxo de Devolução

1. **Cliente solicita devolução**
   - Acessa `/devolucao/[orderId]`
   - Informa motivo e método de reembolso preferido
   - Sistema cria registro com status PENDING

2. **Admin analisa**
   - Acessa dashboard administrativo
   - Aprova ou rejeita a solicitação
   - Define valor do reembolso (pode ser parcial)

3. **Cliente envia produto**
   - Recebe instruções de envio
   - Envia produto de volta
   - Admin atualiza com código de rastreio

4. **Admin processa reembolso**
   - Confirma recebimento do produto
   - Processa reembolso via método escolhido
   - Marca como COMPLETED

### API

#### POST /api/customer/returns
Cria nova solicitação de devolução.

**Body:**
```json
{
  "orderId": "order_id_here",
  "reason": "Produto com defeito",
  "refundMethod": "PIX"
}
```

### Regras de Negócio

✅ Apenas pedidos pagos podem ser devolvidos
✅ Não pode haver outra devolução pendente para o mesmo pedido
✅ Cliente deve fornecer motivo detalhado
✅ Admin pode definir valor de reembolso diferente do total

---

## 5. Integração com Notas Fiscais

### Focus NFe - Setup

1. **Criar conta gratuita**
   - Acesse: https://focusnfe.com.br
   - Plano FREE: até 50 NFes/mês

2. **Obter credenciais**
   - Acesse Configurações > API
   - Copie sua API Key

3. **Configurar ambiente**
   ```bash
   INVOICE_PROVIDER=FOCUS_NFE
   FOCUS_NFE_API_KEY=sua_api_key_aqui
   ```

4. **Configurar empresa**
   - Cadastre dados da empresa no Focus NFe
   - Certifique digital configurado
   - Ambiente de produção ativado

### WebMania - Setup

1. **Criar conta gratuita**
   - Acesse: https://webmaniabr.com
   - Plano FREE para MEI

2. **Obter credenciais**
   - Acesse API > Credenciais
   - Copie Consumer Key, Secret e Token

3. **Configurar ambiente**
   ```bash
   INVOICE_PROVIDER=WEBMANIA
   WEBMANIA_CONSUMER_KEY=seu_consumer_key
   WEBMANIA_CONSUMER_SECRET=seu_consumer_secret
   WEBMANIA_ACCESS_TOKEN=seu_access_token
   COMPANY_CNPJ=00.000.000/0000-00
   ```

### Recibo Interno (Sem NFe)

Se você não precisa de NFe fiscal, pode usar apenas recibos internos:

```bash
INVOICE_PROVIDER=INTERNAL
```

Vantagens:
- Gratuito e ilimitado
- Sem configuração complexa
- Suficiente para fins de devolução
- Comprovante válido para o cliente

Desvantagens:
- Não serve para fins fiscais
- Não deduz impostos

---

## 6. Fluxo Completo do Cliente

### 1. Registro
```
Cliente acessa /registro
→ Preenche dados (nome, email, senha, CPF)
→ Sistema cria conta e sessão
→ Redireciona para /meus-pedidos
```

### 2. Compra (como cliente logado)
```
Cliente faz pedido
→ Escolhe método de pagamento
→ Completa checkout
→ Sistema associa pedido ao cliente
→ Webhook confirma pagamento
→ Sistema gera invoice automaticamente
→ Sistema cria payment splits (30%/70%)
```

### 3. Acompanhamento
```
Cliente acessa /meus-pedidos
→ Vê todos os pedidos
→ Baixa invoices
→ Verifica status
```

### 4. Devolução
```
Cliente clica "Solicitar Devolução"
→ Acessa /devolucao/[orderId]
→ Informa motivo
→ Escolhe método de reembolso
→ Envia solicitação (status: PENDING)
→ Aguarda análise do admin
```

---

## 7. Arquivos Principais

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts       # Registro
│   │   │   ├── login/route.ts          # Login
│   │   │   ├── logout/route.ts         # Logout
│   │   │   └── me/route.ts             # Dados do usuário
│   │   ├── customer/
│   │   │   ├── orders/route.ts         # Pedidos do cliente
│   │   │   └── returns/route.ts        # Criar devolução
│   │   └── webhooks/
│   │       ├── stripe/route.ts         # Webhook Stripe (+ invoice)
│   │       └── abacatepay/route.ts     # Webhook PIX (+ invoice)
│   └── (store)/
│       ├── login/page.tsx              # Página de login
│       ├── registro/page.tsx           # Página de registro
│       ├── meus-pedidos/page.tsx       # Dashboard do cliente
│       └── devolucao/[orderId]/page.tsx # Solicitar devolução
├── lib/
│   ├── auth.ts                          # Utilitários de autenticação
│   └── invoiceGenerator.ts              # Sistema de invoices
prisma/
└── schema.prisma                        # Models: Customer, Session, Invoice, Return
```

---

## 8. Próximos Passos

### Para Produção

- [ ] Configurar serviço de email para confirmações
- [ ] Implementar verificação de email
- [ ] Adicionar recuperação de senha
- [ ] Configurar certificado digital para NFe
- [ ] Testar integração com Focus NFe ou WebMania
- [ ] Criar dashboard admin para gerenciar devoluções
- [ ] Implementar processamento de reembolsos via Stripe/PIX
- [ ] Adicionar notificações sobre status de devoluções

### Melhorias Futuras

- [ ] Autenticação via redes sociais (Google, Facebook)
- [ ] App móvel para clientes
- [ ] Chat de suporte integrado
- [ ] Rastreamento de envio em tempo real
- [ ] Sistema de avaliações e reviews
- [ ] Programa de fidelidade
- [ ] Cupons de desconto para clientes cadastrados

---

## 9. FAQ

**P: Os clientes precisam estar logados para comprar?**
R: Não, podem comprar como guest. Mas se estiverem logados, o pedido será automaticamente associado à conta deles.

**P: Como funciona a geração de invoices?**
R: Automaticamente após confirmação de pagamento. Se configurado Focus NFe ou WebMania, gera NFe fiscal. Caso contrário, gera recibo interno.

**P: Posso usar sem configurar NFe?**
R: Sim! Use `INVOICE_PROVIDER=INTERNAL` para gerar apenas recibos internos.

**P: Como aprovar/rejeitar devoluções?**
R: Será necessário criar interface administrativa. Por enquanto, pode ser feito diretamente no banco de dados.

**P: Clientes guest podem solicitar devoluções?**
R: Não diretamente. Eles precisam criar uma conta usando o email do pedido, e então poderão ver e solicitar devoluções.

**P: Como configurar Focus NFe?**
R: Crie conta em focusnfe.com.br, obtenha API Key, configure certificado digital, e adicione as variáveis de ambiente.

---

## Suporte

Para dúvidas ou problemas:
1. Verifique os logs do console/terminal
2. Consulte a documentação dos provedores de NFe
3. Revise este documento
4. Verifique as variáveis de ambiente

---

## Segurança

✅ Senhas criptografadas com SHA-256
✅ Cookies httpOnly e secure
✅ Sessões com expiração
✅ Validação de propriedade de pedidos
✅ Proteção contra CSRF
✅ Sanitização de inputs

**Importante**: Em produção, considere usar bibliotecas mais robustas como `bcrypt` para hash de senhas e implementar rate limiting nas rotas de autenticação.
