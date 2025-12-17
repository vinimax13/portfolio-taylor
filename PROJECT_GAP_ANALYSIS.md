# 🔍 Análise Completa de Gaps do Projeto

Este documento identifica todos os componentes, funcionalidades e implementações que estão faltando no projeto, baseado na comparação entre a documentação existente e o código atual.

---

## 📊 Resumo Executivo

- **Status Geral**: Projeto parcialmente implementado com várias funcionalidades documentadas mas não implementadas
- **Gaps Críticos**: Sistema de checkout, webhooks de pagamento, modelos de banco de dados completos
- **Prioridade Alta**: Funcionalidades de pagamento e autenticação de clientes
- **Prioridade Média**: UI/UX, relatórios, integrações externas
- **Prioridade Baixa**: Otimizações, testes, documentação adicional

---

## 🔴 CRÍTICO - Funcionalidades Core Faltantes

### 1. Sistema de Checkout ❌

**Status**: Totalmente ausente

**Documentado em**: `STRIPE_SETUP.md`, `ABACATEPAY_SETUP.md`

**Faltando**:
- ❌ `/app/api/checkout/route.ts` - Endpoint para criar sessão Stripe
- ❌ `/app/api/checkout/pix/route.ts` - Endpoint para criar pagamento PIX
- ❌ `/app/checkout/page.tsx` - Página de checkout
- ❌ `/app/checkout/success/page.tsx` - Página de sucesso
- ❌ `/app/checkout/pix-payment/page.tsx` - Página de pagamento PIX

**Impacto**: Impossível processar compras

---

### 2. Webhooks de Pagamento ❌

**Status**: Totalmente ausente

**Documentado em**: `STRIPE_SETUP.md`, `ABACATEPAY_SETUP.md`, `PAYMENT_SPLITS_README.md`

**Faltando**:
- ❌ `/app/api/webhooks/stripe/route.ts` - Webhook Stripe
- ❌ `/app/api/webhooks/abacatepay/route.ts` - Webhook AbacatePay

**Funcionalidades que devem processar**:
- ✅ Criar pedidos quando pagamento confirmado
- ✅ Atualizar status de pedidos
- ✅ Gerar invoices automaticamente
- ✅ Criar payment splits (30%/70%)
- ✅ Atualizar estoque

**Impacto**: Pagamentos não são registrados no sistema

---

### 3. Modelos de Banco de Dados Incompletos ❌

**Status**: Schema básico existe, mas faltam modelos avançados

**Documentado em**: `CUSTOMER_AUTH_AND_INVOICES.md`, `PAYMENT_SPLITS_README.md`, `IMPROVEMENTS.md`

**Faltando no Schema**:

#### 3.1. Customer e Session (Autenticação de Clientes)
```prisma
model Customer {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String
  phone         String?
  cpf           String?
  passwordHash  String
  emailVerified Boolean   @default(false)
  orders        Order[]
  sessions      Session[]
  addresses     Address[]
  invoices      Invoice[]
  returns       Return[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Session {
  id         String   @id @default(cuid())
  customerId String
  customer   Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  token      String   @unique
  expiresAt  DateTime
  createdAt  DateTime @default(now())
}
```

#### 3.2. Invoice (Notas Fiscais)
```prisma
model Invoice {
  id            String    @id @default(cuid())
  orderId       String    @unique
  order         Order     @relation(fields: [orderId], references: [id])
  invoiceNumber String?
  invoiceKey    String?
  invoiceUrl    String?
  invoiceXmlUrl String?
  issuer        String    // INTERNAL, FOCUS_NFE, WEBMANIA
  status        String    // PENDING, ISSUED, CANCELLED, FAILED
  issuedAt      DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}
```

#### 3.3. Return (Devoluções)
```prisma
model Return {
  id           String    @id @default(cuid())
  orderId      String
  order        Order     @relation(fields: [orderId], references: [id])
  customerId   String?
  customer     Customer? @relation(fields: [customerId], references: [id])
  reason       String
  status       String    // PENDING, APPROVED, REJECTED, IN_TRANSIT, RECEIVED, COMPLETED, CANCELLED
  refundAmount Float
  refundMethod String?   // PIX, CREDIT_CARD, STORE_CREDIT
  trackingCode String?
  approvedAt   DateTime?
  rejectedAt   DateTime?
  completedAt  DateTime?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}
```

#### 3.4. PaymentSplit e Payee (Divisão de Pagamentos)
```prisma
model Payee {
  id             String        @id @default(cuid())
  name           String
  email          String
  percentage     Float
  pixKey         String?
  bankDetails    Json?
  stripeAccountId String?
  isActive       Boolean       @default(true)
  paymentSplits  PaymentSplit[]
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

model PaymentSplit {
  id            String   @id @default(cuid())
  orderId       String
  order         Order    @relation(fields: [orderId], references: [id])
  payeeId       String
  payee         Payee    @relation(fields: [payeeId], references: [id])
  amount        Float
  percentage    Float
  status        String   // PENDING, DISTRIBUTED, FAILED
  distributedAt DateTime?
  metadata      Json?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

#### 3.5. Produtos Avançados (Mencionados em IMPROVEMENTS.md)
```prisma
model Category {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  parentId    String?
  parent      Category? @relation("CategoryChildren", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryChildren")
  description String?
  image       String?
  featured    Boolean   @default(false)
  sortOrder   Int       @default(0)
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model ProductImage {
  id        String   @id @default(cuid())
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  url       String
  alt       String?
  sortOrder Int      @default(0)
  isPrimary Boolean  @default(false)
  createdAt DateTime @default(now())
}

model ProductVariant {
  id          String   @id @default(cuid())
  productId   String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  sku         String   @unique
  name        String   // Ex: "P - Azul"
  attributes  Json     // { size: "P", color: "Blue" }
  price       Float?
  stock       Int      @default(0)
  colorHex    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model StockMovement {
  id          String   @id @default(cuid())
  productId   String?
  product     Product? @relation(fields: [productId], references: [id])
  variantId   String?
  variant     ProductVariant? @relation(fields: [variantId], references: [id])
  type        String   // PURCHASE, SALE, RETURN, ADJUSTMENT, DAMAGE, LOSS, TRANSFER
  quantity    Int
  reference   String?  // Order ID, Return ID, etc.
  notes       String?
  createdBy   String?
  createdAt   DateTime @default(now())
}
```

**Atualizar Order Model**:
```prisma
model Order {
  id            String        @id @default(cuid())
  userId        String?       // Pode ser null para guest orders
  user          User?         @relation(fields: [userId], references: [id])
  customerId    String?       // Para customer auth system
  customer      Customer?     @relation(fields: [customerId], references: [id])
  status        OrderStatus   @default(PENDING)
  paymentStatus String        @default(PENDING) // PENDING, PAID, FAILED, REFUNDED
  paymentMethod String?       // STRIPE, PIX, CASH
  total         Float
  items         OrderItem[]
  address       String?
  stripeSessionId String?
  pixQrCodeId   String?
  pixBrCode     String?
  invoice       Invoice?
  returns       Return[]
  paymentSplits PaymentSplit[]
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}
```

**Impacto**: Sistema não pode armazenar dados de clientes, invoices, devoluções ou splits de pagamento

---

### 4. API Routes Faltantes ❌

**Faltando**:

#### 4.1. Customer APIs
- ❌ `/app/api/customer/orders/route.ts` - Listar pedidos do cliente
- ❌ `/app/api/customer/returns/route.ts` - Criar/consultar devoluções
- ❌ `/app/api/auth/me/route.ts` - Dados do cliente autenticado

#### 4.2. Payment Split APIs
- ❌ `/app/api/payment-splits/route.ts` - Estatísticas de splits
- ❌ `/app/api/payment-splits/[id]/route.ts` - Atualizar status de split

#### 4.3. Product APIs Avançadas
- ❌ `/app/api/products/search/route.ts` - Busca full-text
- ❌ `/app/api/categories/route.ts` - CRUD de categorias

#### 4.4. Invoice APIs
- ❌ `/app/api/invoices/[orderId]/route.ts` - Gerar/consultar invoice

#### 4.5. Return APIs (Admin)
- ❌ `/app/api/admin/returns/route.ts` - Listar devoluções
- ❌ `/app/api/admin/returns/[id]/route.ts` - Aprovar/rejeitar devoluções

---

## 🟠 ALTA PRIORIDADE - Funcionalidades Essenciais

### 5. Páginas de Autenticação de Clientes ❌

**Status**: Parcialmente implementado (rotas auth existem, mas faltam páginas específicas)

**Faltando**:
- ❌ `/app/meus-pedidos/page.tsx` - Dashboard do cliente (mencionado em docs)
- ❌ `/app/devolucao/[orderId]/page.tsx` - Solicitar devolução
- ❌ `/app/account/dashboard/page.tsx` - Removido (ver git status), precisa ser recriado
- ✅ `/app/login/page.tsx` - Existe
- ✅ `/app/register/page.tsx` - Existe
- ✅ `/app/forgot-password/page.tsx` - Existe
- ✅ `/app/reset-password/page.tsx` - Existe

---

### 6. Componentes de Pagamento ✅⚠️

**Status**: Componentes existem, mas falta integração

**Existentes**:
- ✅ `/src/components/PaymentMethodSelector.tsx` - Seletor PIX/Cartão (EXISTE)
- ✅ `/src/components/CustomerInfoForm.tsx` - Formulário de dados do cliente (EXISTE)

**Faltando**:
- ❌ `/app/components/CartContext.tsx` ou `/context/CartContext.tsx` - Context do carrinho (removido, precisa recriar)
- ❌ Integração desses componentes nas páginas de checkout

---

### 7. Sistema de Carrinho ❌

**Status**: Removido (ver git status)

**Faltando**:
- ❌ `/context/CartContext.tsx` - Removido, precisa recriar
- ❌ Integração com checkout
- ❌ Persistência no localStorage
- ❌ Adicionar/remover produtos
- ❌ Calcular totais
- ❌ Aplicar descontos

---

### 8. Middleware de Autenticação ⚠️

**Status**: Arquivo existe, mas tem problemas

**Encontrado**:
- ✅ `/src/middleware.ts` - Existe

**Problemas**:
- ⚠️ Verifica caminho `/nitro-repacks/admin` mas rotas são `/admin` (DESATUALIZADO)
- ⚠️ Usa cookie `customer_session` - pode estar incorreto
- ⚠️ Não protege rotas `/account/*` para clientes
- ⚠️ Validação de sessão pode não funcionar corretamente

---

### 9. Biblioteca de Produtos ❌

**Status**: Mencionado em `IMPROVEMENTS.md`, mas não encontrado

**Faltando**:
- ❌ `/src/lib/products.ts` - Funções de cache, busca, gestão de estoque
- Funções esperadas:
  - `getCachedProducts()`
  - `getCachedProduct(slug)`
  - `searchProducts(query)`
  - `updateProductStock()`
  - `updateVariantStock()`

---

### 10. Biblioteca de Validações ✅

**Status**: Existe, mas pode estar incompleto

**Verificar**:
- ✅ `/src/lib/validations.ts` - Existe
- ⚠️ Validar se todos os schemas mencionados em docs estão implementados
- ⚠️ Schemas para checkout, invoices, returns

---

## 🟡 MÉDIA PRIORIDADE - Funcionalidades Importantes

### 11. Geração de Invoices ❌

**Status**: Documentado, mas implementação não encontrada

**Documentado em**: `CUSTOMER_AUTH_AND_INVOICES.md`

**Faltando**:
- ❌ `/src/lib/invoiceGenerator.ts` - Gerador de invoices
- ❌ Integração com Focus NFe
- ❌ Integração com WebMania
- ❌ Geração de PDF interno
- ❌ Armazenamento de invoices

---

### 12. Email Service ⚠️

**Status**: Parcialmente implementado

**Existe**:
- ✅ `/lib/email.ts` - Existe
- ✅ Função `sendPasswordResetEmail()` implementada
- ✅ Integração com Resend

**Faltando**:
- ❌ Templates de email adicionais:
  - Confirmação de pedido
  - Notificação de invoice
  - Status de devolução
  - Boas-vindas (registro)
  - Notificação de pagamento

---

### 13. Admin UI - Payment Splits ❌

**Status**: Documentado, mas não implementado

**Documentado em**: `PAYMENT_SPLITS_README.md`

**Faltando**:
- ❌ `/app/admin/payment-splits/page.tsx` - Dashboard de splits
- ❌ Visualização de valores pendentes
- ❌ Histórico de distribuições
- ❌ Ações de marcar como distribuído

---

### 14. Admin UI - Returns Management ❌

**Status**: Não implementado

**Faltando**:
- ❌ `/app/admin/returns/page.tsx` - Listar devoluções
- ❌ `/app/admin/returns/[id]/page.tsx` - Detalhes/aprovação
- ❌ Interface para aprovar/rejeitar
- ❌ Processamento de reembolsos

---

### 15. Admin UI - Invoice Management ❌

**Status**: Não implementado

**Faltando**:
- ❌ `/app/admin/invoices/page.tsx` - Listar invoices
- ❌ Visualização de status (PENDING, ISSUED, etc)
- ❌ Re-gerar invoice
- ❌ Download de PDF

---

### 16. Scripts de Inicialização ⚠️

**Status**: Mencionado, mas verificar

**Verificar**:
- ⚠️ `/scripts/init-payees.js` - Existe (mencionado em PAYMENT_SPLITS_README.md)
- ❌ Script de migração de produtos JSON → DB
- ❌ Script de seed de dados iniciais

---

## 🟢 BAIXA PRIORIDADE - Melhorias e Otimizações

### 17. Testes ❌

**Status**: Configuração existe, mas sem testes

**Faltando**:
- ❌ Testes unitários (Jest configurado)
- ❌ Testes de integração (API routes)
- ❌ Testes E2E (Playwright/Cypress)
- ❌ Cobertura de código

**Arquivos**:
- ✅ `jest.config.ts` - Existe
- ✅ `jest.setup.ts` - Existe
- ❌ Nenhum arquivo `*.test.ts` encontrado

---

### 18. Variáveis de Ambiente ❌

**Status**: Mencionado em docs, mas arquivo não encontrado

**Faltando**:
- ❌ `.env.example` - Template completo de variáveis
- Documentar todas as variáveis:
  - Stripe keys
  - AbacatePay keys
  - Database URL
  - Email service
  - Focus NFe / WebMania
  - Redis (para rate limiting)
  - Sentry

---

### 19. Security Headers ⚠️

**Status**: Mencionado em `IMPROVEMENTS.md`, mas não encontrado em `next.config.ts`

**Verificar**:
- ⚠️ `next.config.ts` não tem security headers
- ❌ HSTS, CSP, X-Frame-Options, etc.

---

### 20. Rate Limiting ⚠️

**Status**: Biblioteca existe e está implementada, mas precisa verificação

**Existe**:
- ✅ `/src/lib/rate-limit.ts` - Implementação completa com in-memory store
- ✅ Documentação para migração para Redis/Upstash

**Faltando**:
- ⚠️ Verificar se está aplicado em todas as rotas necessárias:
  - `/api/auth/register` - Mencionado em docs
  - `/api/auth/login` - Mencionado em docs
  - Outras rotas sensíveis?
- ⚠️ Configuração de Redis/Upstash para produção (não é in-memory)

---

### 21. Webhook Verification ⚠️

**Status**: Biblioteca existe, mas pode não estar aplicada

**Verificar**:
- ✅ `/src/lib/webhook-verify.ts` - Existe
- ⚠️ Aplicado nos webhooks?
- ⚠️ Validação de assinatura HMAC

---

### 22. Otimizações de Performance ❌

**Mencionado em `IMPROVEMENTS.md`**:

**Faltando**:
- ❌ Lazy loading de componentes (`next/dynamic`)
- ❌ Substituir `<img>` por `<Image>` do Next.js
- ❌ CDN setup
- ❌ Cache de API responses

---

### 23. Monitoramento e Analytics ❌

**Faltando**:
- ❌ Sentry configurado mas não verificado
- ❌ Google Analytics implementado (arquivo existe, verificar)
- ❌ Logging estruturado
- ❌ Error tracking

---

### 24. Documentação ❌

**Faltando**:
- ❌ README.md atualizado (existe mas é template padrão)
- ❌ Arquitetura do sistema
- ❌ Guia de deployment
- ❌ API documentation (Swagger/OpenAPI)
- ❌ Contribuindo guidelines

---

## 📋 Checklist de Implementação Prioritária

### Fase 1: Core E-commerce (CRÍTICO)
- [ ] 1. Criar modelos de banco (Customer, Invoice, Return, PaymentSplit, Payee)
- [ ] 2. Executar migrações
- [ ] 3. Implementar checkout (Stripe + PIX)
- [ ] 4. Implementar webhooks (Stripe + AbacatePay)
- [ ] 5. Recriar CartContext
- [ ] 6. Implementar páginas de checkout

### Fase 2: Autenticação e Cliente (ALTA)
- [ ] 7. Completar autenticação de clientes
- [ ] 8. Criar páginas de área do cliente
- [ ] 9. Implementar sistema de devoluções
- [ ] 10. Middleware de autenticação

### Fase 3: Admin e Gestão (ALTA)
- [ ] 11. Payment splits dashboard
- [ ] 12. Returns management UI
- [ ] 13. Invoice management UI
- [ ] 14. Geração de invoices

### Fase 4: Melhorias (MÉDIA)
- [ ] 15. Email service completo
- [ ] 16. Biblioteca de produtos
- [ ] 17. Security headers
- [ ] 18. Rate limiting aplicado
- [ ] 19. Testes básicos

### Fase 5: Otimizações (BAIXA)
- [ ] 20. Performance optimizations
- [ ] 21. Documentação completa
- [ ] 22. Monitoramento
- [ ] 23. Scripts de migração

---

## 🔍 Arquivos para Investigar

Estes arquivos são mencionados mas precisam ser verificados:

1. `/src/lib/products.ts` - ❌ NÃO EXISTE (mencionado em IMPROVEMENTS.md)
2. `/src/lib/invoiceGenerator.ts` - ❌ NÃO EXISTE (mencionado em CUSTOMER_AUTH_AND_INVOICES.md)
3. `/src/components/PaymentMethodSelector.tsx` - ✅ EXISTE
4. `/src/components/CustomerInfoForm.tsx` - ✅ EXISTE
5. `.env.example` - ⚠️ Mencionado em IMPROVEMENTS.md, mas não encontrado

---

## 📊 Estatísticas

- **Total de Gaps Identificados**: 24 áreas principais
- **Crítico**: 4
- **Alta Prioridade**: 6
- **Média Prioridade**: 6
- **Baixa Prioridade**: 8

---

## 🚀 Próximos Passos Recomendados

1. **Revisar este documento** e priorizar baseado nas necessidades do negócio
2. **Criar issues/tasks** para cada item
3. **Implementar Fase 1** (Core) antes de continuar
4. **Testar** cada funcionalidade após implementação
5. **Atualizar documentação** conforme avança

---

**Última atualização**: 2025-01-27
**Gerado por**: Análise automática do código vs documentação



