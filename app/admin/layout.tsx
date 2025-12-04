'use client';

import React from 'react';
import { SidebarProvider, SidebarContext } from "@/components/ui/sidebar";
import { AdminSidebar } from "./components/AdminSidebar";
import HeaderPad from "./HeaderPad";
import "./admin.css";

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
    const sidebar = React.useContext(SidebarContext);
    const collapsed = sidebar?.collapsed;

    return (
        <div className="flex min-h-screen bg-slate-50 w-full">
            <AdminSidebar />
            <main
                className={`flex-1 min-w-0 transition-all duration-300 ease-in-out ${collapsed ? 'md:ml-[72px]' : 'md:ml-64'}`}
            >
                <HeaderPad>
                    <div className="p-8 max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </HeaderPad>
            </main>
        </div>
    );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <SidebarProvider appearance="light">
            <AdminLayoutContent>{children}</AdminLayoutContent>
        </SidebarProvider>
    );
}
