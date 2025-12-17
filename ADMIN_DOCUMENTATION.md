# 📋 Documentação Detalhada do Painel Admin

> **Objetivo**: Documentação técnica completa do painel administrativo incluindo fontes, componentes de sidebar, dropdowns e estrutura de UI para análise e melhorias.

---

## 📁 Estrutura de Arquivos do Admin

```
app/admin/
├── layout.tsx              # Layout principal com SidebarProvider
├── admin.css               # Estilos específicos (Light Mode Only)
├── AdminShell.tsx          # Shell alternativo (não usado atualmente)
├── HeaderPad.tsx           # Padding para header mobile
├── UserProfile.tsx         # Componente de perfil do usuário com dropdown
├── page.tsx                # Página inicial (redirect para dashboard)
├── components/
│   └── AdminSidebar.tsx    # Sidebar e menu de navegação
├── dashboard/
│   └── page.tsx            # Dashboard com cards de métricas
├── products/
│   └── page.tsx            # CRUD de produtos
├── orders/
│   └── page.tsx            # Gestão de pedidos
├── expenses/
│   └── page.tsx            # Gestão de gastos
├── gallery/
│   └── page.tsx            # Gestão da galeria
└── hero/
    └── page.tsx            # Configuração do hero/capa
```

---

## 🔤 SISTEMA DE FONTES

### Fontes Utilizadas

O Admin herda as fontes do layout raiz (`app/layout.tsx`):

```tsx
// app/layout.tsx
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});
```

### Aplicação das Fontes

```tsx
// No body do layout
<body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
```

### Variáveis CSS de Fonte

```css
/* globals.css */
@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

body {
  font-family: var(--font-geist-sans);
}
```

### Uso de Fontes no Admin

| Contexto | Fonte | Classe Tailwind | Exemplo |
|----------|-------|-----------------|---------|
| **Texto geral** | Geist Sans | `font-sans` (default) | Labels, parágrafos |
| **Valores monetários** | Geist Mono | `font-mono` | `R$ 1.234,00` |
| **Títulos principais** | Geist Sans | `font-black italic` | "VISÃO GERAL" |
| **Labels de cards** | Geist Sans | `font-bold uppercase tracking-widest` | "Receita Total" |
| **Nomes de produtos** | Geist Sans | `font-bold` | Nome do item |

### Estilos Tipográficos do Admin

```tsx
// Título de seção principal
"text-3xl font-black italic tracking-tighter text-slate-900"

// Subtítulo/Label de card
"text-slate-500 text-xs font-bold uppercase tracking-widest"

// Valores numéricos grandes
"text-3xl font-mono text-green-600"  // Receita
"text-3xl font-mono text-red-500"    // Gastos
"text-3xl font-mono text-[#6d28d9]"  // Lucro

// Sidebar - Header da marca
"font-black italic tracking-tighter text-slate-900 text-lg"  // "TAYLOR"
"text-[10px] font-bold uppercase tracking-[0.2em] text-[#6d28d9]"  // "Admin Panel"

// Texto de tabela/lista
"font-bold text-slate-900 text-sm"  // Nome
"text-slate-500 text-xs"            // Detalhes
```

---

## 📱 SISTEMA DE SIDEBAR

### Arquitetura

A sidebar usa um sistema de **Context + Provider** para gerenciar estados:

```tsx
// components/ui/sidebar.tsx

type SidebarAppearance = "default" | "light";

export const SidebarContext = React.createContext<{
    collapsed: boolean;           // Estado colapsado (desktop)
    setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
    open: boolean;                // Estado aberto (mobile drawer)
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    appearance: SidebarAppearance; // Tema light/default
} | null>(null);
```

### Provider

```tsx
// app/admin/layout.tsx
<SidebarProvider appearance="light">
    <AdminLayoutContent>{children}</AdminLayoutContent>
</SidebarProvider>
```

### Componentes da Sidebar

#### 1. **Sidebar** (Container Principal)
```tsx
// Estado expandido: w-64 (256px)
// Estado colapsado: w-[72px]
"fixed inset-y-0 left-0 z-40 hidden w-64 flex flex-col border-r 
 border-slate-200 bg-white/95 text-slate-700 shadow-sm 
 transition-[width] duration-300 md:block"
```

#### 2. **SidebarHeader**
```tsx
// Contém logo + botão de colapso
"flex items-center justify-between border-b border-slate-200 px-3 py-3"

// Botão de colapso
"inline-flex h-8 w-8 items-center justify-center rounded-md border 
 border-slate-200 bg-white text-slate-600 transition 
 hover:bg-slate-100 hover:text-slate-900"
```

#### 3. **SidebarContent**
```tsx
"flex-1 overflow-auto p-2"
```

#### 4. **SidebarGroup**
```tsx
// Container de grupo com título
"mb-4"

// Título do grupo
"px-2 pb-1 text-[11px] font-medium uppercase text-slate-400"
// Quando colapsado: "pointer-events-none -translate-y-3 opacity-0"
```

#### 5. **SidebarItem** (Link de navegação)
```tsx
// Estado normal
"group flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 
 transition-colors hover:bg-slate-100 hover:text-slate-900 
 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-200"

// Estado ativo
"data-[active=true]:bg-slate-100 data-[active=true]:text-slate-900 
 data-[active=true]:font-medium"

// Quando colapsado
"justify-center"  // Centraliza o ícone
// Label: "pointer-events-none hidden opacity-0"
```

#### 6. **SidebarFooter**
```tsx
"border-t border-slate-200 px-3 py-3"
```

#### 7. **SidebarDrawer** (Mobile)
```tsx
// Overlay backdrop
"fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 md:hidden"

// Drawer container
"absolute left-0 top-0 flex h-full w-72 translate-x-0 flex-col 
 border-r border-slate-200 bg-white text-slate-700 shadow-xl 
 transition-transform duration-300"

// Fechado: "-translate-x-full"
// Aberto: "translate-x-0"
```

### Trigger de Toggle

```tsx
// SidebarTrigger - comportamento adaptativo
onClick={() => {
    // Desktop: toggle collapsed
    if (window.matchMedia("(min-width: 768px)").matches) {
        ctx.setCollapsed((prev) => !prev);
    } 
    // Mobile: toggle drawer
    else {
        ctx.setOpen((prev) => !prev);
    }
}}
```

### Menu de Navegação (AdminSidebar.tsx)

```tsx
// Links do menu
const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
    { icon: Shirt, label: "Produtos", href: "/admin/products" },
    { icon: Users, label: "Pedidos", href: "/admin/orders" },
    { icon: DollarSign, label: "Gastos", href: "/admin/expenses" },
    { icon: ImageIcon, label: "Galeria", href: "/admin/gallery" },
    { icon: Zap, label: "Hero / Capa", href: "/admin/hero" },
];

// Ícones usados: lucide-react
// - LayoutDashboard, Shirt, Users, DollarSign, Image, Zap, Store
```

### Layout Responsivo

```tsx
// app/admin/layout.tsx - AdminLayoutContent
<main className={`
    flex-1 min-w-0 transition-all duration-300 ease-in-out 
    ${collapsed ? 'md:ml-[72px]' : 'md:ml-64'}
`}>
```

---

## 🔽 SISTEMA DE DROPDOWN

### Existem DUAS implementações:

#### 1. Radix UI (components/ui/dropdown-menu.tsx)

Baseado em `@radix-ui/react-dropdown-menu`:

```tsx
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"

// Componentes exportados:
// - DropdownMenu (Root)
// - DropdownMenuTrigger
// - DropdownMenuContent
// - DropdownMenuItem
// - DropdownMenuLabel
// - DropdownMenuSeparator
```

**Estilos do DropdownMenuContent:**
```tsx
"z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 
 text-popover-foreground shadow-md 
 data-[state=open]:animate-in data-[state=closed]:animate-out 
 data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 
 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 
 data-[side=bottom]:slide-in-from-top-2 
 data-[side=left]:slide-in-from-right-2 
 data-[side=right]:slide-in-from-left-2 
 data-[side=top]:slide-in-from-bottom-2"
```

**Estilos do DropdownMenuItem:**
```tsx
"relative flex cursor-default select-none items-center rounded-sm 
 px-2 py-1.5 text-sm outline-none transition-colors 
 focus:bg-accent focus:text-accent-foreground 
 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
```

#### 2. Custom Implementation (src/components/ui/dropdown-menu.tsx)

Implementação customizada usando React Context e Portal:

```tsx
// Context para estado
const MenuContext = React.createContext<{
  open: boolean
  setOpen: (o: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
} | null>(null)

// Posicionamento calculado manualmente
React.useEffect(() => {
    if (ctx.open && ctx.triggerRef.current) {
        const rect = ctx.triggerRef.current.getBoundingClientRect();
        setPosition({
            top: rect.bottom + window.scrollY + 8,
            left: align === 'end' ? rect.right : rect.left
        });
    }
}, [ctx.open, align]);

// Renderiza via Portal
return createPortal(
    <div className="fixed z-[9999] ...">
        {children}
    </div>,
    document.body
);
```

**Estilos do DropdownMenuContent (Custom):**
```tsx
"fixed z-[9999] mt-2 min-w-40 rounded-md border bg-card p-1 
 text-card-foreground shadow-md"
```

**Estilos do DropdownMenuItem (Custom):**
```tsx
"w-full cursor-pointer select-none rounded-sm px-2 py-1.5 
 text-left text-sm outline-none hover:bg-accent hover:text-accent-foreground"
```

### Uso no UserProfile

```tsx
// app/admin/UserProfile.tsx

<DropdownMenu>
    <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" className="...">
            <Avatar>
                <AvatarFallback className="bg-[#6d28d9] text-white font-bold">
                    {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
            </div>
            <ChevronsUpDown className="ml-auto size-4" />
        </SidebarMenuButton>
    </DropdownMenuTrigger>
    
    <DropdownMenuContent
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg 
                   bg-white border border-slate-200 text-slate-900 shadow-lg"
        side="top"
        align="end"
        sideOffset={4}
    >
        <DropdownMenuLabel className="p-0 font-normal">
            {/* Avatar e info do usuário */}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
            onClick={logout}
            className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
        >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sair da Conta</span>
        </DropdownMenuItem>
    </DropdownMenuContent>
</DropdownMenu>
```

---

## 🧩 OUTROS COMPONENTES UI

### Avatar

```tsx
// components/ui/avatar.tsx

// Container
"relative flex size-8 shrink-0 rounded-full overflow-hidden md:size-10"

// Fallback (iniciais)
"bg-muted flex size-full items-center justify-center rounded-full"

// No Admin, customizado com brand color:
"rounded-lg bg-[#6d28d9] text-white font-bold"
```

### Input

```tsx
// components/ui/input.tsx

"flex h-9 w-full min-w-0 rounded-md border border-gray-300 bg-white 
 px-3 py-1 text-sm text-gray-900 shadow-xs 
 transition-[color,box-shadow,border-color] outline-none 
 disabled:pointer-events-none disabled:cursor-not-allowed 
 disabled:bg-gray-100 disabled:text-gray-500 
 focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900/20"

// Placeholder
"placeholder:text-gray-500"

// Selection
"selection:bg-gray-900 selection:text-white"
```

### Button

```tsx
// components/ui/button.tsx

// Base
"inline-flex items-center justify-center gap-2 whitespace-nowrap 
 rounded-md text-sm leading-none font-medium transition-all cursor-pointer 
 disabled:pointer-events-none disabled:opacity-50"

// Variants
default: "bg-black text-white hover:bg-black/90"
outline: "border border-gray-200 bg-white text-gray-700 shadow-xs 
          hover:bg-black hover:text-white"
ghost: "text-gray-900 hover:bg-gray-100"

// Sizes
default: "h-9 px-4 py-2"
sm: "h-8 px-3"
icon: "size-9"
```

### Card

```tsx
// components/ui/card.tsx

// Container
"rounded-xl border border-gray-200 bg-white text-gray-900 shadow-sm"

// Header
"grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6"

// Content
"p-6"

// Title
"text-2xl font-semibold leading-none tracking-tight"

// Description
"text-sm text-gray-500"
```

---

## 💡 PONTOS DE MELHORIA IDENTIFICADOS

### 1. **Duplicação de Dropdown**
- Existem DUAS implementações de dropdown (Radix + Custom)
- Pode causar inconsistência e aumentar bundle size
- **Sugestão**: Unificar em uma única implementação (preferir Radix que é mais robusto)

### 2. **Estilos Hardcoded**
- Muitos estilos inline repetidos nas páginas
- **Sugestão**: Criar componentes de UI mais específicos (StatCard, ProductCard, etc.)

### 3. **Sidebar State**
- O estado collapsed/open não é persistido
- **Sugestão**: Salvar preferência no localStorage

### 4. **Responsividade da Sidebar**
- Transição entre mobile drawer e desktop sidebar funciona bem
- Mas o collapsed state não tem tooltips nos ícones
- **Sugestão**: Adicionar tooltips quando collapsed

### 5. **Dropdown Menu Positioning**
- A implementação custom calcula posição manualmente
- Pode ter problemas em edge cases (viewport overflow)
- **Sugestão**: Usar apenas Radix que tem melhor handling

### 6. **Componentes Faltantes**
- Não há componente de Select estilizado (usa native ou Radix)
- Modal/Dialog poderia ser mais consistente
- **Sugestão**: Adicionar componentes shadcn/ui faltantes

### 7. **Variáveis de Tema**
- O admin.css usa muitos `!important` para forçar light mode
- **Sugestão**: Usar CSS variables adequadas e data-theme attribute

### 8. **Animações**
- Sidebar e Dropdown têm animações
- Páginas usam Framer Motion esporadicamente
- **Sugestão**: Padronizar uso de animações

---

## 📊 Tabela de Referência Rápida

| Componente | Arquivo | Dependência |
|------------|---------|-------------|
| Sidebar | `components/ui/sidebar.tsx` | React Context |
| Dropdown (Radix) | `components/ui/dropdown-menu.tsx` | @radix-ui |
| Dropdown (Custom) | `src/components/ui/dropdown-menu.tsx` | React Portal |
| Button | `components/ui/button.tsx` | - |
| Card | `components/ui/card.tsx` | - |
| Input | `components/ui/input.tsx` | - |
| Avatar | `components/ui/avatar.tsx` | next/image |
| UserProfile | `app/admin/UserProfile.tsx` | Dropdown, Avatar, Sidebar |
| AdminSidebar | `app/admin/components/AdminSidebar.tsx` | Sidebar, lucide-react |

---

## 🎨 Cores de Referência do Admin

```css
/* Backgrounds */
--admin-bg: rgb(248 250 252);         /* slate-50 */
--admin-card-bg: rgb(255 255 255);    /* white */
--admin-hover-bg: rgb(241 245 249);   /* slate-100 */

/* Texto */
--admin-text-primary: rgb(15 23 42);  /* slate-900 */
--admin-text-secondary: rgb(71 85 105); /* slate-600 */
--admin-text-muted: rgb(100 116 139); /* slate-500 */

/* Bordas */
--admin-border: rgb(228 228 231);     /* zinc-200 */
--admin-border-hover: rgb(203 213 225); /* slate-300 */

/* Accent */
--admin-accent: #6d28d9;              /* violet-700 */
--admin-accent-light: rgba(109, 40, 217, 0.1);

/* Status */
--admin-success: rgb(34 197 94);      /* green-500 */
--admin-error: rgb(239 68 68);        /* red-500 */
```
