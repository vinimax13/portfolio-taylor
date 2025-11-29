# Sistema de Divisão de Pagamentos

Este documento explica como funciona o sistema de divisão automática de pagamentos implementado neste e-commerce.

## Visão Geral

Todas as vendas realizadas através do sistema são automaticamente divididas entre dois beneficiários:
- **Beneficiário 1**: Recebe 30% do valor de cada venda
- **Beneficiário 2**: Recebe 70% do valor de cada venda

## Arquitetura

### 1. Banco de Dados

Foram criadas duas novas tabelas:

#### Tabela `Payee` (Beneficiários)
Armazena informações sobre quem recebe os pagamentos:
- `id`: Identificador único
- `name`: Nome do beneficiário
- `email`: Email do beneficiário
- `percentage`: Porcentagem que recebe (30.0 ou 70.0)
- `pixKey`: Chave PIX para transferências (opcional)
- `bankDetails`: Detalhes bancários em formato JSON (opcional)
- `stripeAccountId`: ID da conta Stripe Connect (para transferências automáticas)
- `isActive`: Se o beneficiário está ativo

#### Tabela `PaymentSplit` (Divisões de Pagamento)
Registra cada divisão de pagamento por pedido:
- `orderId`: Referência ao pedido
- `payeeId`: Referência ao beneficiário
- `amount`: Valor a ser recebido
- `percentage`: Porcentagem aplicada
- `status`: Status da divisão (PENDING, DISTRIBUTED, FAILED)
- `distributedAt`: Data/hora da distribuição
- `metadata`: Dados adicionais em formato JSON

### 2. Webhook do Stripe

O webhook foi modificado (`src/app/api/webhooks/stripe/route.ts`) para:

1. Quando uma compra é confirmada (`checkout.session.completed`):
   - Criar o pedido no banco de dados
   - Buscar os beneficiários ativos
   - Calcular automaticamente as divisões (30% e 70%)
   - Criar registros de `PaymentSplit` para cada beneficiário
   - Logar as divisões criadas

### 3. API de Estatísticas

Endpoint: `GET /api/payment-splits`

Retorna estatísticas detalhadas sobre as divisões:
```json
{
  "payees": [
    {
      "id": "payee_30_percent",
      "name": "Beneficiário 1 (30%)",
      "email": "beneficiario1@example.com",
      "percentage": 30.0,
      "totalEarnings": 450.00,
      "pendingEarnings": 450.00,
      "distributedEarnings": 0,
      "totalOrders": 5,
      "paidOrders": 5,
      "recentSplits": [...]
    }
  ],
  "overall": {
    "totalPayees": 2,
    "totalSplits": 10,
    "totalAmount": 1500.00,
    "pendingAmount": 1500.00,
    "distributedAmount": 0
  }
}
```

### 4. Interface Administrativa

Rota: `/ecommerce2/admin/payment-splits`

Dashboard completo mostrando:
- **KPIs gerais**: Total de vendas, valores pendentes, distribuídos, número de beneficiários
- **Detalhes por beneficiário**:
  - Informações pessoais e porcentagem
  - Total acumulado, valores pendentes e distribuídos
  - Número de pedidos
  - Chave PIX (se cadastrada)
  - Histórico das últimas divisões com detalhes de cada pedido

## Configuração Inicial

### 1. Inicializar Beneficiários

Execute o script de inicialização:

```bash
node scripts/init-payees.js
```

Este script:
- Cria/atualiza os dois beneficiários no banco de dados
- Define automaticamente as porcentagens (30% e 70%)
- Valida que a soma das porcentagens é 100%

### 2. Configurar Chaves PIX e Dados Bancários

Para atualizar as informações de pagamento dos beneficiários:

```javascript
// Edite o arquivo scripts/init-payees.js e adicione:
pixKey: "seuemail@example.com", // ou telefone, CPF, CNPJ, chave aleatória
bankDetails: JSON.stringify({
  banco: "001",
  agencia: "1234",
  conta: "12345-6",
  tipo: "corrente"
})
```

Depois execute novamente:
```bash
node scripts/init-payees.js
```

## Fluxo de Pagamento

1. **Cliente realiza compra**
   - Vai para o checkout do Stripe
   - Completa o pagamento

2. **Webhook recebe confirmação**
   - Stripe envia evento `checkout.session.completed`
   - Sistema cria o pedido
   - Sistema calcula automaticamente as divisões

3. **Divisões são criadas**
   - Para cada beneficiário ativo:
     - Calcula o valor (total × porcentagem ÷ 100)
     - Cria registro de `PaymentSplit` com status PENDING

4. **Visualização no Admin**
   - Acesse `/ecommerce2/admin/payment-splits`
   - Veja todos os valores pendentes
   - Consulte histórico completo

## Exemplo Prático

**Venda de R$ 1.000,00:**

```
Total da venda: R$ 1.000,00

Divisão automática:
├─ Beneficiário 1 (30%): R$ 300,00 [PENDING]
└─ Beneficiário 2 (70%): R$ 700,00 [PENDING]
```

## Próximos Passos (TODOs)

### Distribuição Automática com Stripe Connect

Para automatizar as transferências:

1. Criar contas Stripe Connect para cada beneficiário
2. Armazenar o `stripeAccountId` em cada `Payee`
3. No webhook, após criar as divisões, criar transferências:

```typescript
// Exemplo de código para transferências automáticas
const transfer = await stripe.transfers.create({
  amount: Math.round(splitAmount * 100), // em centavos
  currency: 'brl',
  destination: payee.stripeAccountId,
  transfer_group: order.id,
});
```

### Distribuição Manual via PIX

Para processar manualmente:

1. Acesse `/ecommerce2/admin/payment-splits`
2. Veja os valores pendentes de cada beneficiário
3. Realize transferências PIX usando as chaves cadastradas
4. Marque as divisões como distribuídas via API:

```typescript
await prisma.paymentSplit.update({
  where: { id: splitId },
  data: {
    status: 'DISTRIBUTED',
    distributedAt: new Date()
  }
});
```

### Relatórios e Reconciliação

Implementar:
- Exportação de relatórios em CSV/Excel
- Filtros por data, beneficiário, status
- Reconciliação bancária
- Notificações por email quando há valores pendentes

## Arquivos Principais

```
src/
├── app/
│   ├── api/
│   │   ├── payment-splits/
│   │   │   └── route.ts                 # API de estatísticas
│   │   └── webhooks/
│   │       └── stripe/
│   │           └── route.ts             # Webhook com lógica de divisão
│   └── ecommerce2/
│       └── admin/
│           └── payment-splits/
│               ├── page.tsx             # Página do dashboard
│               └── view.tsx             # Componente do dashboard
├── lib/
│   └── paymentSplits.ts                 # Configuração e utilitários
prisma/
├── schema.prisma                         # Schema com modelos Payee e PaymentSplit
└── migrations/
    └── 20251105174856_add_payment_split_system/
        └── migration.sql                 # Migração SQL
scripts/
└── init-payees.js                       # Script de inicialização
```

## Segurança e Validação

O sistema inclui:
- ✅ Validação que as porcentagens somam 100%
- ✅ Transações do banco de dados para garantir consistência
- ✅ Logs detalhados de todas as operações
- ✅ Tratamento de erros sem interromper o processamento do pedido
- ✅ Status de distribuição rastreável
- ✅ Timestamps de todas as operações

## Suporte

Para dúvidas ou problemas:
1. Verifique os logs do console
2. Consulte o dashboard administrativo
3. Revise este documento

## Atualizando Porcentagens

Para alterar as porcentagens (ex: 40%/60%):

1. Edite `scripts/init-payees.js`:
```javascript
const payees = [
  { ...existing, percentage: 40.0 },
  { ...existing, percentage: 60.0 },
];
```

2. Execute: `node scripts/init-payees.js`

3. As novas divisões usarão as porcentagens atualizadas
4. Divisões anteriores mantêm suas porcentagens originais
