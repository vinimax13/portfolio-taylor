"use client";

import { LogOut, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { SidebarContext } from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { useContext, useState } from "react";

export function UserProfile() {
    const { user, logout } = useAuth();
    const sidebar = useContext(SidebarContext);
    const isCollapsed = sidebar?.collapsed;
    const [isOpen, setIsOpen] = useState(false);

    if (!user) return null;

    const UserButton = (
        <SidebarMenuButton
            size="lg"
            className={`w-full ${isCollapsed ? 'justify-center' : ''} data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 transition-colors`}
            title={isCollapsed ? `${user.name} (${user.email})` : undefined}
        >
            <Avatar className="h-8 w-8 rounded-lg shrink-0">
                <AvatarFallback className="rounded-lg bg-[#6d28d9] text-white font-bold">
                    {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
                <>
                    <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                        <span className="truncate font-semibold">{user.name}</span>
                        <span className="truncate text-xs text-slate-500">{user.email}</span>
                    </div>
                    <ChevronDown className={`ml-auto size-4 text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
                </>
            )}
        </SidebarMenuButton>
    );

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
                    <DropdownMenuTrigger asChild>
                        {UserButton}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className={`${isCollapsed ? 'min-w-56' : 'w-[--radix-dropdown-menu-trigger-width] min-w-56'} rounded-xl bg-white border border-slate-200 text-slate-900 shadow-lg`}
                        side={isCollapsed ? "right" : "top"}
                        align={isCollapsed ? "start" : "end"}
                        sideOffset={8}
                        alignOffset={isCollapsed ? 8 : 0}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-3 px-2 py-3">
                                <Avatar className="h-10 w-10 rounded-lg shrink-0">
                                    <AvatarFallback className="rounded-lg bg-[#6d28d9] text-white font-bold">
                                        {user.name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                                    <span className="truncate font-semibold text-slate-900">{user.name}</span>
                                    <span className="truncate text-xs text-slate-500">{user.email}</span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="my-1" />
                        <DropdownMenuItem
                            onClick={() => {
                                setIsOpen(false);
                                logout();
                            }}
                            className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 rounded-md"
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Sair da Conta</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
