'use client';

import React from 'react';
import { SidebarProvider, SidebarContext, SidebarDrawer, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar, AdminMenu } from "./components/AdminSidebar";
import HeaderPad from "./HeaderPad";
import "./admin.css";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
    const sidebar = React.useContext(SidebarContext);
    const collapsed = sidebar?.collapsed;
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!user || user.role !== 'ADMIN') {
                router.push('/login');
            }
        }
    }, [user, isLoading, router]);

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
        </div>;
    }

    if (!user || user.role !== 'ADMIN') return null;

    return (
        <div className="flex min-h-screen bg-slate-50 w-full">
            <AdminSidebar />

            <SidebarDrawer>
                <div className="h-full bg-white">
                    <AdminMenu />
                </div>
            </SidebarDrawer>

            <main
                className={`flex-1 min-w-0 transition-all duration-300 ease-in-out ${collapsed ? 'md:ml-[72px]' : 'md:ml-64'}`}
            >
                {/* Mobile Header */}
                <div className="md:hidden sticky top-0 z-30 flex items-center gap-2 border-b border-slate-200 bg-white/90 p-4 backdrop-blur">
                    <SidebarTrigger />
                    <span className="font-black italic tracking-tighter text-slate-900">ADMIN PANEL</span>
                </div>

                <HeaderPad>
                    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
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
