# 📋 Documentação de Temas - Portfolio Taylor

> **Objetivo**: Este documento descreve em detalhes os temas visuais usados no painel de administração (Admin) e na loja/storefront do projeto. Use esta documentação para criar novos temas consistentes.

---

## 📁 Estrutura de Arquivos de Tema

```
portfolio-taylor/
├── app/
│   ├── globals.css           # 🎨 Estilos globais (Storefront/Loja)
│   ├── layout.tsx            # Layout raiz com fontes e providers
│   └── admin/
│       ├── admin.css         # 🎨 Estilos específicos do Admin
│       └── layout.tsx        # Layout do Admin com SidebarProvider
├── components/
│   └── ui/
│       ├── button.tsx        # Componente Button
│       ├── card.tsx          # Componente Card
│       └── sidebar.tsx       # Componente Sidebar
└── src/components/ui/        # Componentes UI adicionais
```

---

## 🎨 TEMA DO ADMIN (Painel Administrativo)

### Filosofia do Design
O Admin usa um tema **Light Mode Only** (apenas modo claro) com uma paleta baseada em **Slate/Gray**. O objetivo é criar uma interface limpa, profissional e focada em produtividade.

### Variáveis CSS Principais

```css
/* Arquivo: app/admin/admin.css */

.admin-light-theme {
  color-scheme: light !important;
  background-color: rgb(248 250 252) !important;  /* slate-50 */
  color: rgb(15 23 42) !important;                 /* slate-900 */
  
  /* Variáveis de Border */
  --border: rgb(228 228 231);     /* zinc-200 - borders suaves */
  --base-200: rgb(228 228 231);   /* zinc-200 */
}
```

### Paleta de Cores do Admin

| Elemento | Cor | Código RGB | Tailwind Class |
|----------|-----|------------|----------------|
| **Background Principal** | Slate 50 | `rgb(248 250 252)` | `bg-slate-50` |
| **Cards/Superfícies** | White | `rgb(255 255 255)` | `bg-white` |
| **Texto Principal** | Slate 900 | `rgb(15 23 42)` | `text-slate-900` |
| **Texto Secundário** | Slate 600 | `rgb(71 85 105)` | `text-slate-600` |
| **Texto Muted** | Slate 500 | `rgb(100 116 139)` | `text-slate-500` |
| **Borders** | Zinc 200 | `rgb(228 228 231)` | `border-zinc-200` |
| **Borders Hover** | Slate 300 | `rgb(203 213 225)` | `border-slate-300` |
| **Accent/Brand** | Violet 700 | `#6d28d9` | `text-[#6d28d9]` |
| **Success** | Green 500/600 | `rgb(34 197 94)` | `text-green-500` |
| **Error** | Red 500 | `rgb(239 68 68)` | `text-red-500` |
| **Hover Background** | Slate 100 | `rgb(241 245 249)` | `bg-slate-100` |
| **Muted Background** | Zinc 50 | `rgb(250 250 250)` | `bg-zinc-50` |

### Tipografia do Admin

```css
/* Headings - sempre escuros */
h1, h2, h3, h4, h5, h6 {
  color: rgb(15 23 42) !important;  /* slate-900 */
}

/* Labels - sempre escuros */
label {
  color: rgb(15 23 42) !important;  /* slate-900 */
}

/* Parágrafos - cinza médio */
p {
  color: rgb(71 85 105) !important; /* slate-600 */
}
```

### Componentes do Admin

#### Button Variants

```tsx
// Arquivo: components/ui/button.tsx

// Default (Primary) - Preto com texto branco
default: 'bg-black text-white hover:bg-black/90'

// Outline - Borda cinza, hover vira preto
outline: 'border border-gray-200 bg-white text-gray-700 shadow-xs hover:bg-black hover:text-white'

// Ghost - Transparente com hover sutil
ghost: 'text-gray-900 hover:bg-gray-100'

// Tamanhos
default: 'h-9 px-4 py-2'
sm: 'h-8 px-3'
icon: 'size-9'
```

#### Card Component

```tsx
// Arquivo: components/ui/card.tsx

// Estilo base
'rounded-xl border border-gray-200 bg-white text-gray-900 shadow-sm'

// Subcomponentes:
// - CardHeader: grid layout com gap-1.5, px-6
// - CardContent: p-6
// - CardFooter: p-6 pt-0
// - CardTitle: text-2xl font-semibold
// - CardDescription: text-sm text-gray-500
```

#### Sidebar Component

```tsx
// Arquivo: components/ui/sidebar.tsx

// Container Principal
'fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white/95 text-slate-700 shadow-sm'

// Collapsed State
'w-[72px]' // Quando colapsado

// SidebarItem
'flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900'

// Item Ativo
'data-[active=true]:bg-slate-100 data-[active=true]:text-slate-900 data-[active=true]:font-medium'
```

### Inputs e Forms no Admin

```css
input, textarea, select {
  background-color: white !important;
  color: rgb(15 23 42) !important;        /* slate-900 */
  border-color: rgb(226 232 240) !important; /* slate-200 */
  border-width: 1px !important;
}

/* Placeholder */
input::placeholder {
  color: rgb(148 163 184) !important;     /* slate-400 */
}

/* Focus State */
input:focus {
  border-color: rgb(203 213 225) !important; /* slate-300 */
  box-shadow: 0 0 0 3px rgb(226 232 240 / 0.3) !important;
}
```

### Hover States no Admin

```css
/* Links/Buttons com hover */
[class*="hover:bg-muted"]:hover {
  background-color: rgb(250 250 250) !important; /* zinc-50 */
}

[class*="hover:bg-accent"]:hover {
  background-color: rgb(244 244 245) !important; /* zinc-100 */
}

/* Sidebar links */
a[class*="hover:bg-slate-100"]:hover {
  background-color: rgb(241 245 249) !important; /* slate-100 */
  color: rgb(15 23 42) !important;               /* slate-900 */
}
```

---

## 🛍️ TEMA DA LOJA (Storefront)

### Filosofia do Design
A loja usa um tema **Dark Mode** com destaque em elementos visuais premium, animações suaves e uma estética editorial/fashion. O foco é criar uma experiência imersiva e sofisticada.

### Variáveis CSS Principais

```css
/* Arquivo: app/globals.css */

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}
```

### Paleta de Cores da Loja

| Elemento | Cor | Código Hex/RGB | Uso |
|----------|-----|----------------|-----|
| **Background Principal** | Black | `#000000` / `bg-black` | Fundo principal |
| **Background Seções** | Zinc 950 | `bg-zinc-950` | Seções de galeria |
| **Texto Principal** | White | `#ffffff` | Títulos, CTAs |
| **Texto Secundário** | Zinc 300 | `text-zinc-300` | Descrições |
| **Texto Muted** | Zinc 400/500 | `text-zinc-400` | Labels pequenos |
| **Texto Sutil** | Zinc 600 | `text-zinc-600` | Separadores |
| **Accent/Brand** | Violet 700 | `#6d28d9` | Elementos de destaque |
| **Cards** | Zinc 900 | `bg-zinc-900` | Cards de galeria |
| **Borders** | White/5 | `border-white/5` | Borders sutis |
| **Selection** | Violet 700 | `selection:bg-[#6d28d9]` | Seleção de texto |

### Tipografia da Loja

```tsx
// Arquivo: app/layout.tsx

// Fontes principais (Google Fonts)
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Aplicação
body {
  font-family: var(--font-geist-sans);
}
```

### Estilos de Componentes da Loja

#### Hero Section

```tsx
// Arquivo: app/components/HomeClient.tsx

// Container Hero
'h-screen w-full relative overflow-hidden bg-black flex items-center justify-center'

// Nome do Modelo (Título Principal)
'text-6xl md:text-8xl lg:text-9xl font-black italic tracking-tighter text-white drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] mix-blend-overlay'

// Versão com Gradient
'text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500'

// Subtítulo
'max-w-xl font-light tracking-[0.2em] text-zinc-300 text-xs md:text-sm uppercase'

// Label de Marca
'text-[10px] font-bold uppercase tracking-[0.4em] text-[#6d28d9]'
```

#### Floating Shop Button

```tsx
// Container
'fixed bottom-8 right-8 z-50'

// Glow Effect
'absolute inset-0 rounded-full bg-[#6d28d9] blur-xl opacity-20 group-hover:opacity-60 animate-pulse'

// Button Container
'rounded-full border-2 border-white/20 bg-black/80 backdrop-blur-md shadow-2xl w-24 h-24 group-hover:border-[#6d28d9]'

// Icon
'w-8 h-8 text-[#6d28d9] fill-current group-hover:scale-110'
```

#### Fixed Top Label (Logo)

```tsx
// Container
'pointer-events-none fixed left-1/2 top-8 z-50 -translate-x-1/2 text-center uppercase mix-blend-difference'

// Subtítulo
'text-[0.6rem] tracking-[0.6em] text-zinc-400 md:text-xs'

// Título Principal
'font-black text-xl font-heading tracking-[0.4em] text-white md:text-2xl'
```

#### Gallery/Lookbook Grid

```tsx
// Section Container
'py-24 bg-zinc-950 relative z-20'

// Header
'text-xs uppercase tracking-[0.5em] text-zinc-500'

// Título da Seção
'text-3xl font-black italic tracking-tighter text-white md:text-5xl'

// Gallery Card
'group relative break-inside-avoid overflow-hidden rounded-sm border border-white/5 bg-zinc-900'

// Card Image Container
'relative w-full overflow-hidden aspect-[3/4]'

// Image Hover Effect
'object-cover transition-all duration-700 group-hover:scale-105 group-hover:brightness-110 filter grayscale group-hover:grayscale-0'

// Overlay on Hover
'absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100'
```

#### CTA Button

```tsx
// Estilo Principal
'bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white px-8 py-3 text-sm font-bold uppercase tracking-widest transition-all hover:scale-105'
```

### Gradients Usados na Loja

```css
/* Hero Overlays */
bg-gradient-to-b from-black/60 via-transparent to-zinc-950
bg-gradient-to-r from-black/40 via-transparent to-black/40

/* Card Overlays */
bg-gradient-to-t from-black/90 via-transparent to-transparent

/* Text Gradients */
bg-gradient-to-b from-white to-zinc-500  /* Para texto com bg-clip-text */
```

### Efeitos e Animações da Loja

```tsx
// Framer Motion - Fade In Up
initial={{ opacity: 0, y: 50 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.8, ease: "easeOut" }}

// Floating Button Entrance
initial={{ scale: 0, rotate: 180 }}
animate={{ scale: 1, rotate: 0 }}
transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.8 }}

// Scroll Arrow Animation
animate={{ y: [0, 10, 0], opacity: [0.5, 1, 0.5] }}
transition={{ repeat: Infinity, duration: 2 }}

// Gallery Item Stagger
initial={{ opacity: 0, y: 50 }}
whileInView={{ opacity: 1, y: 0 }}
viewport={{ once: true, margin: "-100px" }}
transition={{ delay: idx * 0.1, duration: 0.8 }}

// Image Hover Effects (CSS)
transition-all duration-700 group-hover:scale-105 group-hover:brightness-110
filter grayscale group-hover:grayscale-0
```

### Padrões de Parallax

```tsx
// Usando Framer Motion useScroll e useTransform
const { scrollYProgress } = useScroll({
  target: ref,
  offset: ["start start", "end start"]
});

const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
const yText = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
const opacityText = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
```

---

## 🔧 Como Criar um Novo Tema

### Para o Admin

1. Crie um novo arquivo CSS em `app/admin/` (ex: `admin-dark.css`)
2. Use a classe wrapper `admin-[theme-name]-theme` no layout
3. Defina as variáveis CSS principais:
   - `--border`
   - `--base-200`
4. Override as cores usando seletores específicos com `!important`
5. Atualize o `appearance` no `SidebarProvider` se necessário

### Para a Loja

1. Modifique as variáveis em `app/globals.css`
2. Atualize as classes Tailwind nos componentes
3. Mantenha a estrutura de cores com variações para hover/active
4. Use gradients para overlays e efeitos visuais
5. Preserve as animações Framer Motion para consistência

---

## 📦 Dependências de Estilo

```json
{
  "dependencies": {
    "tailwindcss": "^4.x",
    "tailwindcss-animate": "^1.x",
    "framer-motion": "^11.x",
    "@radix-ui/react-slot": "^1.x",
    "lucide-react": "^0.x"
  }
}
```

### Fontes

- **Geist Sans**: Fonte principal (corpo e UI)
- **Geist Mono**: Fonte monospace (código)

---

## 🎯 Resumo Rápido

| Aspecto | Admin | Loja |
|---------|-------|------|
| **Modo** | Light Only | Dark (prefers-color-scheme) |
| **Background** | Slate 50 (`#f8fafc`) | Black (`#000000`) |
| **Texto** | Slate 900 (`#0f172a`) | White (`#ffffff`) |
| **Accent** | Violet 700 (`#6d28d9`) | Violet 700 (`#6d28d9`) |
| **Cards** | White com border | Zinc 900 com borders sutis |
| **Hover** | Slate 100 | White/10-20 com blur |
| **Animações** | Transições suaves | Parallax + Framer Motion |
| **Estilo** | Profissional/Clean | Editorial/Premium/Fashion |
