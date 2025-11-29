"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarFooter,
  SidebarTrigger,
  SidebarDrawer,
  SidebarContext,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Shirt, PlusCircle, LineChart, Wallet, Store, Cog, ShoppingCart, Image, User } from "lucide-react";
import HeaderPad from "../HeaderPad";
import { UserProfile } from "./UserProfile";

const PRIMARY_LINKS = [
  { label: "Visão geral", href: "/nitro-repacks/admin", icon: LayoutDashboard },
  { label: "Pedidos", href: "/nitro-repacks/admin/orders", icon: ShoppingCart },
  { label: "Produtos", href: "/nitro-repacks/admin/products", icon: Shirt },
  { label: "Cadastrar produto", href: "/nitro-repacks/admin/products/new", icon: PlusCircle },
  { label: "Relatórios", href: "/nitro-repacks/sales-dashboard", icon: LineChart },
  { label: "Finanças", href: "/nitro-repacks/admin/finance", icon: Wallet },
];

const SUPPORT_LINKS = [
  { label: "Ver loja", href: "/nitro-repacks", icon: Store },
  { label: "Fotos da Homepage", href: "/nitro-repacks/admin/homepage", icon: Image },
  { label: "Informações Pessoais", href: "/nitro-repacks/admin/personal-info", icon: User },
  { label: "Configurações da Loja", href: "/nitro-repacks/admin/settings", icon: Cog },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider appearance="light">
      <AdminLayoutFrame>{children}</AdminLayoutFrame>
    </SidebarProvider>
  );
}

function AdminLayoutFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const sidebar = React.useContext(SidebarContext);
  const sidebarWidth = sidebar?.collapsed ? "72px" : "256px";

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-900 transition-[padding-left] duration-300 md:pl-[var(--sidebar-width)]"
      style={{ "--sidebar-width": sidebarWidth } as React.CSSProperties}
    >
      <Sidebar className="border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur">
        <SidebarHeader className="border-slate-200">
          <Link href="/nitro-repacks" className="font-semibold tracking-tight text-slate-900" aria-label="Ir para a loja">
            Nitro Repacks Admin
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <AdminNavigation pathname={pathname} />
        </SidebarContent>
        <SidebarFooter>
          <UserProfile />
        </SidebarFooter>
      </Sidebar>

      <SidebarDrawer>
        <div className="flex h-full flex-col">
          <div className="flex-1">
            <AdminNavigation pathname={pathname} onNavigate={() => sidebar?.setOpen(false)} />
          </div>
        </div>
      </SidebarDrawer>

      <div className="flex min-h-screen flex-1 flex-col">
        <HeaderPad>
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-slate-200 bg-white/90 p-2 backdrop-blur supports-[backdrop-filter]:bg-white/70 md:hidden">
            <SidebarTrigger />
            <div className="text-sm font-medium text-slate-600">Painel administrativo</div>
            <Link href="/nitro-repacks" className="ml-auto text-sm text-slate-500 hover:text-slate-900">
              Ir para loja
            </Link>
          </header>
        </HeaderPad>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function AdminNavigation({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const handleNavigate = React.useCallback(() => {
    onNavigate?.();
  }, [onNavigate]);

  return (
    <>
      <SidebarGroup title="Gestão">
        {PRIMARY_LINKS.map((link) => (
          <SidebarItem key={link.href} icon={link.icon} href={link.href} label={link.label} isActive={link.href === "/nitro-repacks/admin" ? pathname === link.href : pathname.startsWith(link.href)} onSelect={handleNavigate} />
        ))}
      </SidebarGroup>
      <SidebarGroup title="Outros">
        {SUPPORT_LINKS.map((link) => (
          <SidebarItem key={link.href} icon={link.icon} href={link.href} label={link.label} isActive={link.href === "/nitro-repacks/admin" ? pathname === link.href : pathname.startsWith(link.href)} onSelect={handleNavigate} />
        ))}
      </SidebarGroup>
    </>
  );
}

