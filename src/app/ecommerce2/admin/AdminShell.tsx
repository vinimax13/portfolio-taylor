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
import { LayoutDashboard, Shirt, PlusCircle, LineChart, Wallet, Store, Cog, User, Settings, Bell, LogOut, MoreVertical, ShoppingCart } from "lucide-react";
import HeaderPad from "../HeaderPad";

const PRIMARY_LINKS = [
  { label: "Visão geral", href: "/ecommerce2/admin", icon: LayoutDashboard },
  { label: "Pedidos", href: "/nitro-repacks/admin/orders", icon: ShoppingCart },
  { label: "Produtos", href: "/ecommerce2/admin/products", icon: Shirt },
  { label: "Cadastrar produto", href: "/ecommerce2/admin/new", icon: PlusCircle },
  { label: "Relatórios", href: "/ecommerce2/sales-dashboard", icon: LineChart },
  { label: "Finance", href: "/ecommerce2/admin/finance", icon: Wallet },
];

const SUPPORT_LINKS = [
  { label: "Ver loja", href: "/ecommerce2", icon: Store },
  { label: "Configurações", href: "/ecommerce2/dashboard", icon: Cog },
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
          <Link href="/ecommerce2" className="font-semibold tracking-tight text-slate-900" aria-label="Ir para a loja">
            NITRO REPACKS Admin
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <AdminNavigation pathname={pathname} />
        </SidebarContent>
        <SidebarFooter className="border-slate-200">
          <UserDropdown />
        </SidebarFooter>
      </Sidebar>

      <SidebarDrawer>
        <div className="flex h-full flex-col">
          <div className="flex-1">
            <AdminNavigation pathname={pathname} onNavigate={() => sidebar?.setOpen(false)} />
          </div>
          <SidebarFooter className="mt-auto border-none px-1" />
        </div>
      </SidebarDrawer>

      <div className="flex min-h-screen flex-1 flex-col">
        <HeaderPad>
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-slate-200 bg-white/90 p-2 backdrop-blur supports-[backdrop-filter]:bg-white/70 md:hidden">
            <SidebarTrigger />
            <div className="text-sm font-medium text-slate-600">Painel administrativo</div>
            <Link href="/ecommerce2" className="ml-auto text-sm text-slate-500 hover:text-slate-900">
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
          <SidebarItem key={link.href} icon={link.icon} href={link.href} label={link.label} isActive={pathname.startsWith(link.href)} onSelect={handleNavigate} />
        ))}
      </SidebarGroup>
      <SidebarGroup title="Outros">
        {SUPPORT_LINKS.map((link) => (
          <SidebarItem key={link.href} icon={link.icon} href={link.href} label={link.label} isActive={pathname.startsWith(link.href)} onSelect={handleNavigate} />
        ))}
      </SidebarGroup>
    </>
  );
}

function UserDropdown() {
  const [isOpen, setIsOpen] = React.useState(false);
  const ctx = React.useContext(SidebarContext);

  if (ctx?.collapsed) {
    return (
      <div className="flex items-center justify-center">
        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white text-sm font-medium">
          A
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-slate-100"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white text-xs font-medium">
          A
        </div>
        <div className="flex-1 text-left">
          <div className="font-medium text-slate-900">Admin User</div>
          <div className="text-xs text-slate-500">admin@nitro.com</div>
        </div>
        <MoreVertical className="h-4 w-4 text-slate-400" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute bottom-full left-0 right-0 mb-2 z-50 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="p-2">
              <div className="flex items-center gap-3 px-2 py-2 border-b border-slate-100 mb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white text-sm font-medium">
                  A
                </div>
                <div className="flex-1">
                  <div className="font-medium text-slate-900">Admin User</div>
                  <div className="text-xs text-slate-500">admin@nitro.com</div>
                </div>
              </div>
              <Link
                href="/ecommerce2/admin/account"
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100"
                onClick={() => setIsOpen(false)}
              >
                <User className="h-4 w-4" />
                Account
              </Link>
              <Link
                href="/ecommerce2/admin/billing"
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100"
                onClick={() => setIsOpen(false)}
              >
                <Wallet className="h-4 w-4" />
                Billing
              </Link>
              <Link
                href="/ecommerce2/admin/notifications"
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100"
                onClick={() => setIsOpen(false)}
              >
                <Bell className="h-4 w-4" />
                Notifications
              </Link>
              <div className="my-1 border-t border-slate-100" />
              <button
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-100"
                onClick={() => {
                  setIsOpen(false);
                  // TODO: Implement logout
                }}
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

