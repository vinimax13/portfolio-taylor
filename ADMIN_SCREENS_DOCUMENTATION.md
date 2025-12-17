# 📱 Documentação das Telas do Admin

> **Objetivo**: Documentação completa de todas as telas do painel administrativo para servir de referência na criação de exemplos e novos designs.

---

## 📋 Índice de Telas

| # | Tela | Rota | Arquivo |
|---|------|------|---------|
| 1 | Dashboard | `/admin/dashboard` | `dashboard/page.tsx` |
| 2 | Produtos | `/admin/products` | `products/page.tsx` |
| 3 | Pedidos | `/admin/orders` | `orders/page.tsx` |
| 4 | Gastos | `/admin/expenses` | `expenses/page.tsx` |
| 5 | Galeria | `/admin/gallery` | `gallery/page.tsx` |
| 6 | Hero/Capa | `/admin/hero` | `hero/page.tsx` |

---

## 1️⃣ TELA: DASHBOARD

**Rota**: `/admin/dashboard`  
**Arquivo**: `app/admin/dashboard/page.tsx`  
**Título**: "VISÃO GERAL"

### Descrição
Dashboard principal com métricas financeiras e resumos rápidos de pedidos e produtos.

### Estrutura Visual

```
┌─────────────────────────────────────────────────────────────────┐
│  VISÃO GERAL                                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────┐│
│  │ Receita Total│ │ Gastos       │ │ Lucro Líquido│ │ Produtos ││
│  │ R$ X.XXX,XX  │ │ R$ X.XXX,XX  │ │ R$ X.XXX,XX  │ │ XX       ││
│  │ 💵 verde     │ │ 🔻 vermelho  │ │ ⚡ roxo      │ │ 📦 cinza ││
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────┘│
│                                                                 │
│  ┌─────────────────────────────┐ ┌─────────────────────────────┐│
│  │ ÚLTIMOS PEDIDOS             │ │ INVENTÁRIO RÁPIDO           ││
│  │ ─────────────────────────── │ │ ─────────────────────────── ││
│  │ #ABC123 - Cliente           │ │ [IMG] Produto Nome          ││
│  │ 2 itens • Pago   R$ 199,00  │ │       Categoria   R$ 99,00  ││
│  │ ─────────────────────────── │ │ ─────────────────────────── ││
│  │ #DEF456 - Cliente           │ │ [IMG] Produto Nome          ││
│  │ 1 item • Enviado R$ 89,00   │ │       Categoria   R$ 149,00 ││
│  └─────────────────────────────┘ └─────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Componentes

#### 1. Cards de Métricas (4 colunas)
```tsx
// Container do card
"bg-white p-6 rounded-lg border border-slate-200 shadow-sm"

// Label do card
"text-slate-500 text-xs font-bold uppercase tracking-widest"

// Valor numérico
"text-3xl font-mono mt-1"
// Cores por tipo:
// - Receita: "text-green-600"
// - Gastos: "text-red-500"
// - Lucro: "text-[#6d28d9]"
// - Produtos: "text-slate-900"

// Ícone com background
"p-3 bg-green-100 rounded-full"  // Receita
"p-3 bg-red-100 rounded-full"    // Gastos
"p-3 bg-[#6d28d9]/10 rounded-full" // Lucro
"p-3 bg-slate-100 rounded-full"  // Produtos

// Descrição adicional
"text-xs text-slate-600"
```

#### 2. Card de Últimos Pedidos
```tsx
// Título da seção
"text-slate-900 font-bold uppercase tracking-widest mb-6"

// Item de pedido
"flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-200"

// ID + Cliente
"text-slate-900 font-bold text-sm" // #{id} - {cliente}

// Detalhes
"text-slate-500 text-xs" // {items} itens • {status}

// Valor
"font-mono text-[#8b5cf6] text-sm"
```

#### 3. Card de Inventário Rápido
```tsx
// Item de produto
"flex items-center gap-4"

// Imagem thumbnail
"relative w-10 h-10 flex-shrink-0"
// Image: "object-cover rounded"

// Nome do produto
"text-slate-900 text-sm font-bold truncate"

// Categoria
"text-slate-500 text-xs"

// Preço
"text-slate-900 text-xs font-mono"
```

### Estados
- **Loading**: Spinner centralizado (`Loader2` animado)
- **Empty Orders**: "Nenhum pedido encontrado"
- **Empty Products**: "Nenhum produto cadastrado"

### Ícones Usados
- `DollarSign` - Receita
- `ArrowDown` - Gastos
- `Zap` - Lucro
- `Package` - Produtos

---

## 2️⃣ TELA: PRODUTOS

**Rota**: `/admin/products`  
**Arquivo**: `app/admin/products/page.tsx`  
**Título**: "GERENCIAR PRODUTOS"

### Descrição
CRUD completo de produtos com formulário expansível para criar/editar e lista de produtos.

### Estrutura Visual

```
┌─────────────────────────────────────────────────────────────────┐
│  GERENCIAR PRODUTOS                      [+ Novo Produto]       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ FORMULÁRIO (expansível com animação)                      │  │
│  │ ┌─────────────────────────┐ ┌───────────────────────────┐ │  │
│  │ │ [Nome do Produto      ] │ │  ┌─────────────────────┐  │ │  │
│  │ │ [Preço   ] [Categoria▼] │ │  │    📤 Upload       │  │ │  │
│  │ │ [Sub-categoria        ] │ │  │    Imagem          │  │ │  │
│  │ │ Tamanhos: XS S M L XL   │ │  └─────────────────────┘  │ │  │
│  │ │ ☑ Disponível na Loja    │ │                           │ │  │
│  │ └─────────────────────────┘ └───────────────────────────┘ │  │
│  │                    [Criar Produto]                        │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ [IMG] Produto 1     Roupas/Hoodies    R$ 199,00  [✏][🗑] │  │
│  │       Brand         S M L XL                              │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │ [IMG] Produto 2     Tênis/Sneakers    R$ 459,00  [✏][🗑] │  │
│  │       Brand         40 41 42                              │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Componentes

#### 1. Header com Botão de Ação
```tsx
// Container
"flex justify-between items-center"

// Botão Novo Produto
"bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-4 py-2 rounded flex items-center gap-2 font-bold uppercase tracking-widest text-xs shadow-sm cursor-pointer"
```

#### 2. Formulário Expansível
```tsx
// Container animado (Framer Motion)
initial={{ opacity: 0, height: 0 }}
animate={{ opacity: 1, height: 'auto' }}
exit={{ opacity: 0, height: 0 }}

// Container do form
"bg-white p-6 rounded-lg border border-slate-200 shadow-sm overflow-hidden"

// Grid 2 colunas
"grid grid-cols-1 md:grid-cols-2 gap-6"

// Input padrão
"w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"

// Select
"bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none cursor-pointer"
```

#### 3. Seletor de Tamanhos
```tsx
// Label
"text-sm font-medium text-slate-700"

// Botão de tamanho (não selecionado)
"px-3 py-1 rounded text-xs font-bold border bg-slate-50 text-slate-600 border-slate-200 hover:border-[#6d28d9] cursor-pointer"

// Botão de tamanho (selecionado)
"bg-[#6d28d9] text-white border-[#6d28d9]"

// Tamanhos disponíveis
APPAREL: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
FOOTWEAR: ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44']
```

#### 4. Upload de Imagem
```tsx
// Container
"flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-6 hover:border-[#6d28d9] transition-colors relative bg-slate-50"

// Ícone
"w-8 h-8 text-slate-400 mb-2" // Upload icon

// Label
"text-slate-500 text-xs uppercase tracking-widest"

// Input file (invisível)
"absolute inset-0 opacity-0 cursor-pointer"
```

#### 5. Item de Produto na Lista
```tsx
// Container
"bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-6 group shadow-sm hover:shadow-md transition-shadow"

// Quando indisponível
"opacity-60"

// Thumbnail
"w-16 h-16 bg-slate-100 rounded overflow-hidden flex-shrink-0 relative"

// Badge de indisponível
"absolute inset-0 bg-black/50 flex items-center justify-center"
"text-[10px] text-white font-bold uppercase" // "Indisp."

// Nome
"font-bold text-slate-900 text-sm leading-tight mb-1"

// Brand
"text-xs text-slate-500"

// Categoria
"text-sm text-slate-600"

// Tamanhos
"text-[10px] bg-slate-100 px-1 rounded text-slate-500"

// Preço
"font-mono text-[#6d28d9] font-bold"

// Botões de ação
"p-2 text-slate-400 hover:text-[#6d28d9] hover:bg-purple-50 rounded-full transition-colors cursor-pointer"
"p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
```

### Formulário - Campos
| Campo | Tipo | Placeholder |
|-------|------|-------------|
| name | text | "Nome do Produto" |
| price | number | "Preço" |
| category | select | Roupas/Tênis/Acessórios |
| subCategory | text | "Sub-categoria (ex: Hoodies)" |
| sizes | toggle buttons | XS-XXL ou 34-44 |
| isAvailable | checkbox | "Disponível na Loja" |
| image | file upload | - |

### Ícones Usados
- `Plus` - Novo produto / Editar (rotacionado 45°)
- `Trash2` - Excluir
- `Upload` - Upload de imagem

---

## 3️⃣ TELA: PEDIDOS

**Rota**: `/admin/orders`  
**Arquivo**: `app/admin/orders/page.tsx`  
**Título**: "PEDIDOS RECENTES"

### Descrição
Lista de pedidos com filtros, busca e modal de detalhes.

### Estrutura Visual

```
┌─────────────────────────────────────────────────────────────────┐
│  PEDIDOS RECENTES                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────┐ ┌──────────────────┐ │
│  │ 🔍 Buscar por cliente ou ID...        │ │ Todos os Status▼ │ │
│  └───────────────────────────────────────┘ └──────────────────┘ │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ ID      │ Cliente   │ Data       │ Status  │ Total  │ ⚙ │  │
│  ├─────────┼───────────┼────────────┼─────────┼────────┼───┤  │
│  │ #ABC123 │ João      │ 15/12/2024 │ [PAGO]  │ R$199  │ 🔍│  │
│  │ #DEF456 │ Maria     │ 14/12/2024 │[ENVIADO]│ R$299  │ 🔍│  │
│  │ #GHI789 │ Pedro     │ 13/12/2024 │[ENTREGUE]│ R$99  │ 🔍│  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Modal de Detalhes do Pedido

```
┌─────────────────────────────────────────────────────┐
│  PEDIDO #ABC123                               [X]   │
│  15/12/2024 • Cliente Nome                          │
├─────────────────────────────────────────────────────┤
│  [PAGO]                                             │
│                                                     │
│  ENDEREÇO DE ENTREGA                    [Editar]    │
│  ┌───────────────────────────────────────────────┐  │
│  │ Rua Exemplo, 123 - Bairro - Cidade - UF      │  │
│  └───────────────────────────────────────────────┘  │
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │ [IMG] Produto Nome              R$ 199,00   │    │
│  │       Qtd: 2                                │    │
│  ├─────────────────────────────────────────────┤    │
│  │ [IMG] Outro Produto             R$ 99,00    │    │
│  │       Qtd: 1                                │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│                          TOTAL DO PEDIDO            │
│                              R$ 497,00              │
├─────────────────────────────────────────────────────┤
│                                        [Fechar]     │
└─────────────────────────────────────────────────────┘
```

### Componentes

#### 1. Barra de Filtros
```tsx
// Container
"flex flex-col md:flex-row gap-4"

// Input de busca
"relative flex-1"
// Ícone de busca
"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
// Input
"w-full pl-10 bg-white p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"

// Select de status
"bg-white p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none cursor-pointer"
```

#### 2. Tabela de Pedidos
```tsx
// Container
"bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm"

// Tabela
"w-full text-left text-sm text-slate-600"

// Header
"bg-slate-50 text-xs uppercase tracking-widest font-bold text-slate-500 border-b border-slate-200"

// Célula header
"p-4"

// Body
"divide-y divide-slate-200"

// Linha
"hover:bg-slate-50 transition-colors group"

// ID (mono)
"p-4 font-mono text-slate-900"

// Cliente
"p-4 font-bold text-slate-900"

// Valor
"p-4 text-right font-mono text-[#8b5cf6]"

// Botão ver detalhes
"text-slate-400 hover:text-[#6d28d9] transition-colors cursor-pointer"
```

#### 3. Status Badges
```tsx
// Base
"px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider"

// Cores por status
PENDING: "bg-orange-100 text-orange-700"
PAID: "bg-blue-100 text-blue-700"
PROCESSING: "bg-purple-100 text-purple-700"
SHIPPED: "bg-green-100 text-green-700"
DELIVERED: "bg-emerald-100 text-emerald-700"
CANCELLED: "bg-red-100 text-red-700"

// Labels
PENDING → "Pendente"
PAID → "Pago"
PROCESSING → "Processando"
SHIPPED → "Enviado"
DELIVERED → "Entregue"
CANCELLED → "Cancelado"
```

#### 4. Modal de Detalhes
```tsx
// Backdrop
"fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"

// Container
"bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"

// Header
"flex justify-between items-center p-6 border-b border-slate-200 shrink-0"

// Título
"text-xl font-black italic tracking-tighter text-slate-900"

// Conteúdo
"p-6 overflow-y-auto"

// Seção de endereço
"mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200"

// Item do pedido
"flex gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-200"

// Footer
"bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-3 shrink-0"
```

### Filtros Disponíveis
- **Busca**: Cliente ou ID
- **Status**: Todos, Pendente, Pago, Processando, Enviado, Entregue, Cancelado

### Ícones Usados
- `Search` - Busca / Ver detalhes
- `X` - Fechar modal
- `Loader2` - Loading

---

## 4️⃣ TELA: GASTOS

**Rota**: `/admin/expenses`  
**Arquivo**: `app/admin/expenses/page.tsx`  
**Título**: "CONTROLE DE GASTOS"

### Descrição
Gestão de despesas com formulário inline para adicionar e lista filtrada.

### Estrutura Visual

```
┌─────────────────────────────────────────────────────────────────┐
│  CONTROLE DE GASTOS                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ ADICIONAR NOVA DESPESA                                    │  │
│  │ ┌─────────────────────┐ ┌───────┐ ┌──────────┐ ┌───┐     │  │
│  │ │ Descrição do gasto  │ │ Valor │ │ Categoria│ │ + │     │  │
│  │ └─────────────────────┘ └───────┘ └──────────┘ └───┘     │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌────────────────────────────────┐ ┌──────────────────────────┐│
│  │ 🔍 Buscar despesa...           │ │ Todas as Categorias ▼    ││
│  └────────────────────────────────┘ └──────────────────────────┘│
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 💰 Compra de tecidos             - R$ 500,00         [🗑] │  │
│  │    Matéria Prima • 2024-12-15                             │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │ 💰 Anúncios Instagram            - R$ 200,00         [🗑] │  │
│  │    Marketing • 2024-12-14                                 │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Componentes

#### 1. Formulário Inline
```tsx
// Container
"bg-white p-6 rounded-lg border border-slate-200 mb-8 shadow-sm"

// Título
"text-sm font-bold uppercase tracking-widest text-slate-500 mb-4"

// Row de inputs
"flex gap-4"

// Input descrição
placeholder="Descrição do gasto"
"flex-1 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"

// Input valor
type="number" placeholder="Valor"
"w-32 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"

// Select categoria
"bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"

// Botão adicionar
"bg-slate-900 text-white px-6 font-bold uppercase tracking-widest hover:bg-slate-800 rounded shadow-sm cursor-pointer"
```

#### 2. Item de Despesa
```tsx
// Container
"flex items-center justify-between bg-white p-4 rounded border border-slate-200 shadow-sm"

// Ícone
"p-3 bg-red-100 rounded-full"
// DollarSign: "w-5 h-5 text-red-500"

// Nome
"font-bold text-slate-900"

// Detalhes
"text-xs text-slate-500" // {categoria} • {data}

// Valor
"font-mono text-red-500" // - R$ XXX,XX

// Botão excluir
"text-slate-400 hover:text-red-500 cursor-pointer"
```

### Categorias
- Matéria Prima
- Marketing
- Serviços
- Outros

### Ícones Usados
- `DollarSign` - Ícone de despesa
- `Plus` - Adicionar
- `Trash2` - Excluir

---

## 5️⃣ TELA: GALERIA

**Rota**: `/admin/gallery`  
**Arquivo**: `app/admin/gallery/page.tsx`  
**Título**: "MANIPULAÇÃO DA GALERIA"

### Descrição
Gestão de imagens do portfólio/galeria com upload, edição e exclusão.

### Estrutura Visual

```
┌─────────────────────────────────────────────────────────────────┐
│  MANIPULAÇÃO DA GALERIA                    [⚡ Salvar Alterações]│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │   ┌───┐   │ │           │ │           │ │           │       │
│  │   │ 📤│   │ │   [IMG]   │ │   [IMG]   │ │   [IMG]   │       │
│  │   └───┘   │ │           │ │           │ │           │       │
│  │  Adicionar│ │  hover:   │ │           │ │           │       │
│  │   Foto    │ │ [Editar]  │ │           │ │           │       │
│  │           │ │ [🗑]      │ │           │ │           │       │
│  │           │ │───────────│ │───────────│ │───────────│       │
│  │           │ │ Título    │ │ Título    │ │ Título    │       │
│  │           │ │ Descrição │ │ Descrição │ │ Descrição │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
│                                                                 │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │   [IMG]   │ │   [IMG]   │ │   [IMG]   │ │   [IMG]   │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

### Modal de Edição

```
┌─────────────────────────────────────┐
│  EDITAR DETALHES              [X]   │
├─────────────────────────────────────┤
│  IMAGEM                             │
│  [📷 thumb]  [Trocar Foto]          │
│                                     │
│  TÍTULO                             │
│  [________________________]         │
│                                     │
│  DESCRIÇÃO                          │
│  [________________________]         │
│  [________________________]         │
│  [________________________]         │
├─────────────────────────────────────┤
│              [Cancelar] [Salvar]    │
└─────────────────────────────────────┘
```

### Componentes

#### 1. Botão Upload (primeiro item)
```tsx
// Container
"aspect-[3/4] bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#6d28d9] hover:bg-slate-100 transition-all relative group"

// Ícone
"w-10 h-10 text-slate-400 mb-4 group-hover:text-[#6d28d9] transition-colors"

// Label
"text-slate-500 text-xs font-bold uppercase tracking-widest group-hover:text-slate-900"
```

#### 2. Card de Imagem
```tsx
// Container
"relative aspect-[3/4] group shadow-sm rounded-lg overflow-hidden bg-slate-100"

// Imagem
fill className="object-cover"

// Overlay de ações (hover)
"absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3"

// Botão Editar
"bg-white text-slate-900 px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-[#6d28d9] hover:text-white transition-colors flex items-center gap-2 cursor-pointer"

// Botão Excluir
"bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors cursor-pointer"

// Info badge (slide up on hover)
"absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform"
```

#### 3. Skeleton Loading
```tsx
// Container
"aspect-[3/4] bg-slate-100 rounded-lg animate-pulse flex flex-col overflow-hidden"

// Área da imagem
"flex-1 bg-slate-200"

// Área de info
"h-16 bg-slate-100 p-4 space-y-2"
"h-3 bg-slate-200 rounded w-3/4"
"h-2 bg-slate-200 rounded w-1/2"
```

#### 4. Modal de Edição
```tsx
// Container
"bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden"

// Header
"p-6 border-b border-slate-200 flex justify-between items-center"
"font-bold text-slate-900 uppercase tracking-widest"

// Label de campo
"block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1"

// Input
"w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9]"

// Textarea
"w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9] h-24 resize-none"

// Botão trocar foto
"cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors"

// Footer
"p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3"
```

### Grid
- Desktop: 4 colunas
- Mobile: 2 colunas
- Gap: 6 (24px)

### Ícones Usados
- `Zap` - Salvar alterações
- `Upload` - Adicionar foto
- `Users` - Editar (ícone usado, poderia ser `Pencil`)
- `Trash2` - Excluir
- `X` - Fechar modal

---

## 6️⃣ TELA: HERO/CAPA

**Rota**: `/admin/hero`  
**Arquivo**: `app/admin/hero/page.tsx`  
**Título**: "CONFIGURAÇÃO DA HERO"

### Descrição
Configuração das imagens e textos da hero section e telas de autenticação.

### Estrutura Visual

```
┌─────────────────────────────────────────────────────────────────┐
│  CONFIGURAÇÃO DA HERO                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ TEXTOS                                                    │  │
│  │ ┌──────────────────────┐ ┌──────────────────────────────┐ │  │
│  │ │ NOME DO MODELO       │ │ SUBTÍTULO                    │ │  │
│  │ │ [NITRO REPACKS     ] │ │ [Modelo da Ilha do Gov...  ] │ │  │
│  │ └──────────────────────┘ └──────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐         │
│  │ IMAGEM HERO   │ │ IMAGEM LOGIN  │ │ IMAGEM REGISTRO│        │
│  │ ┌───────────┐ │ │ ┌───────────┐ │ │ ┌───────────┐ │        │
│  │ │           │ │ │ │           │ │ │ │           │ │        │
│  │ │   [IMG]   │ │ │ │   [IMG]   │ │ │ │   [IMG]   │ │        │
│  │ │           │ │ │ │           │ │ │ │           │ │        │
│  │ │  hover:   │ │ │ │           │ │ │ │           │ │        │
│  │ │[Upl][Gal] │ │ │ │           │ │ │ │           │ │        │
│  │ └───────────┘ │ │ └───────────┘ │ │ └───────────┘ │        │
│  └───────────────┘ └───────────────┘ └───────────────┘         │
│                                                                 │
│  ┌───────────────┐ ┌───────────────┐                           │
│  │ ESQUECI SENHA │ │ REDEFINIR     │                           │
│  │ ┌───────────┐ │ │ SENHA         │                           │
│  │ │   [IMG]   │ │ │ ┌───────────┐ │                           │
│  │ └───────────┘ │ │ │   [IMG]   │ │                           │
│  └───────────────┘ │ └───────────┘ │                           │
│                    └───────────────┘                           │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │            [⚡ Salvar Alterações]                         │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Modal de Galeria

```
┌─────────────────────────────────────────────────────┐
│  SELECIONAR DA GALERIA                        [X]   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐       │
│  │ [IMG]  │ │ [IMG]  │ │ [IMG]  │ │ [IMG]  │       │
│  └────────┘ └────────┘ └────────┘ └────────┘       │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐       │
│  │ [IMG]  │ │ [IMG]  │ │ [IMG]  │ │ [IMG]  │       │
│  └────────┘ └────────┘ └────────┘ └────────┘       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Componentes

#### 1. Seção de Textos
```tsx
// Container
"bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4"

// Título da seção
"text-sm font-bold uppercase tracking-widest text-slate-500"

// Grid
"grid grid-cols-1 md:grid-cols-2 gap-4"

// Label
"block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1"

// Input
"w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9]"
```

#### 2. Card de Imagem
```tsx
// Container
"bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3"

// Título
"text-xs font-bold uppercase tracking-widest text-slate-500"

// Preview container
"aspect-[4/3] bg-slate-100 rounded overflow-hidden relative group border border-slate-200"

// Placeholder (sem imagem)
"flex items-center justify-center h-full text-slate-400 text-xs"

// Overlay de ações
"absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2"

// Botão Upload
"cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-slate-200 transition-colors"

// Botão Galeria
"bg-[#6d28d9] text-white px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-[#5b21b6] transition-colors cursor-pointer"
```

#### 3. Botão Salvar (full width)
```tsx
"w-full bg-slate-900 text-white py-4 font-bold uppercase tracking-widest hover:bg-slate-800 rounded shadow-sm flex items-center justify-center gap-2 cursor-pointer"
```

#### 4. Modal de Galeria
```tsx
// Container
"bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden"

// Conteúdo scrollável
"p-6 overflow-y-auto max-h-[60vh]"

// Grid de imagens
"grid grid-cols-2 md:grid-cols-4 gap-4"

// Item clicável
"aspect-[3/4] rounded overflow-hidden cursor-pointer border-2 border-transparent hover:border-[#6d28d9] relative group"
```

### Campos de Imagem
| Campo | Label | Uso |
|-------|-------|-----|
| heroImage | "Imagem Hero" | Homepage hero section |
| loginImage | "Imagem Login" | Tela de login |
| registerImage | "Imagem Registro" | Tela de cadastro |
| forgotPasswordImage | "Esqueci Senha" | Tela de recuperação |
| resetPasswordImage | "Redefinir Senha" | Tela de reset |

### Grid de Imagens
- XL: 3 colunas
- MD: 2 colunas
- Mobile: 1 coluna

### Ícones Usados
- `Zap` - Salvar alterações
- `X` - Fechar modal

---

## 🎨 Padrões de Design Comuns

### Títulos de Página
```tsx
"text-3xl font-black italic tracking-tighter text-slate-900"
```

### Títulos de Seção/Card
```tsx
"text-sm font-bold uppercase tracking-widest text-slate-500"
```

### Labels de Formulário
```tsx
"block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1"
```

### Inputs Padrão
```tsx
"w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"
// ou
"w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9]"
```

### Botão Primário (Roxo)
```tsx
"bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-4 py-2 rounded font-bold uppercase tracking-widest text-xs shadow-sm cursor-pointer"
```

### Botão Secundário (Preto)
```tsx
"bg-slate-900 text-white px-6 py-2 font-bold uppercase tracking-widest hover:bg-slate-800 rounded shadow-sm cursor-pointer"
```

### Card Container
```tsx
"bg-white p-6 rounded-lg border border-slate-200 shadow-sm"
```

### Modal Backdrop
```tsx
"fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
```

### Modal Container
```tsx
"bg-white rounded-lg shadow-xl w-full max-w-{size} overflow-hidden"
// Animação:
initial={{ opacity: 0, scale: 0.95 }}
animate={{ opacity: 1, scale: 1 }}
exit={{ opacity: 0, scale: 0.95 }}
```

### Valores Monetários
```tsx
"font-mono text-[#6d28d9]" // ou text-[#8b5cf6]
```

---

## 📊 Resumo de Funcionalidades por Tela

| Tela | CRUD | Modal | Filtros | Upload | Animações |
|------|------|-------|---------|--------|-----------|
| Dashboard | ❌ | ❌ | ❌ | ❌ | ❌ |
| Produtos | ✅ Full | ❌ | ❌ | ✅ | ✅ Form expand |
| Pedidos | ✅ Read/Update | ✅ Detalhes | ✅ Busca+Status | ❌ | ✅ Modal |
| Gastos | ✅ Create/Delete | ❌ | ✅ Busca+Categoria | ❌ | ❌ |
| Galeria | ✅ Full | ✅ Edição | ❌ | ✅ | ✅ Modal |
| Hero | ✅ Update | ✅ Galeria | ❌ | ✅ | ✅ Modal |
