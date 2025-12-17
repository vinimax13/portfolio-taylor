'use client';

import React, { useContext } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Image as ImageIcon,
    Users,
    DollarSign,
    Store,
    Shirt,
    Zap
} from 'lucide-react';
import {
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarItem,
    SidebarFooter,
    SidebarContext,
} from "@/components/ui/sidebar";
import { UserProfile } from "../UserProfile";

export function AdminMenu() {
    const pathname = usePathname();
    const sidebar = useContext(SidebarContext);
    const isCollapsed = sidebar?.collapsed;
    const isActive = (path: string) => pathname === path;

    return (
        <>
            <SidebarHeader className="p-4 border-b border-slate-200 bg-white group-data-[collapsible=icon]:p-2">
                <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
                    <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center shrink-0">
                        <span className="text-white font-black italic text-xs">TR</span>
                    </div>
                    <div className="group-data-[collapsible=icon]:hidden">
                        <h1 className="font-black italic tracking-tighter text-slate-900 text-lg leading-none">TAYLOR</h1>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6d28d9]">Admin Panel</p>
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent className="bg-slate-50">
                <SidebarGroup title="Gestão" className="group-data-[collapsible=icon]:hidden">
                    <div className="space-y-1 px-2">
                        <SidebarItem icon={LayoutDashboard} label="Dashboard" href="/admin/dashboard" isActive={isActive('/admin/dashboard')} />
                        <SidebarItem icon={Shirt} label="Produtos" href="/admin/products" isActive={isActive('/admin/products')} />
                        <SidebarItem icon={Users} label="Pedidos" href="/admin/orders" isActive={isActive('/admin/orders')} />
                        <SidebarItem icon={DollarSign} label="Gastos" href="/admin/expenses" isActive={isActive('/admin/expenses')} />
                        <SidebarItem icon={ImageIcon} label="Galeria" href="/admin/gallery" isActive={isActive('/admin/gallery')} />
                        <SidebarItem icon={Zap} label="Hero / Capa" href="/admin/hero" isActive={isActive('/admin/hero')} />
                    </div>
                </SidebarGroup>
                <SidebarGroup title="Gestão" className="hidden group-data-[collapsible=icon]:block">
                    <div className="space-y-1 px-0 flex flex-col items-center">
                        <SidebarItem icon={LayoutDashboard} label="Dashboard" href="/admin/dashboard" isActive={isActive('/admin/dashboard')} />
                        <SidebarItem icon={Shirt} label="Produtos" href="/admin/products" isActive={isActive('/admin/products')} />
                        <SidebarItem icon={Users} label="Pedidos" href="/admin/orders" isActive={isActive('/admin/orders')} />
                        <SidebarItem icon={DollarSign} label="Gastos" href="/admin/expenses" isActive={isActive('/admin/expenses')} />
                        <SidebarItem icon={ImageIcon} label="Galeria" href="/admin/gallery" isActive={isActive('/admin/gallery')} />
                        <SidebarItem icon={Zap} label="Hero / Capa" href="/admin/hero" isActive={isActive('/admin/hero')} />
                    </div>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200 bg-white p-4 group-data-[collapsible=icon]:p-2">
                <UserProfile />
                <div className="mt-4 pt-4 border-t border-slate-100">
                    <Link 
                        href="/nitro-repack" 
                        className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-[#6d28d9] transition-all duration-200 rounded-lg px-3 py-2 hover:bg-slate-50 ${
                            isCollapsed ? 'justify-center w-full px-2' : ''
                        }`}
                        title="Ir para Loja"
                    >
                        <Store className="w-4 h-4 shrink-0" />
                        {!isCollapsed && <span>Ir para Loja</span>}
                    </Link>
                </div>
            </SidebarFooter>
        </>
    );
}

export function AdminSidebar() {
    return (
        <Sidebar className="hidden md:flex">
            <AdminMenu />
        </Sidebar>
    );
}
