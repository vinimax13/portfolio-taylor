'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Menu, Lock, Zap, User, Package, MapPin, LogOut } from 'lucide-react';
import Link from 'next/link';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const NitroLogo = () => (
    <div className="flex flex-col items-center leading-none select-none cursor-pointer group">
        <div className="flex items-center">
            <span className="text-2xl md:text-3xl font-black tracking-tighter text-white italic transform -skew-x-6 transition-transform group-hover:skew-x-0">NITRO</span>
            <Zap className="w-6 h-6 text-[#6d28d9] fill-[#6d28d9] ml-1 transform rotate-12" strokeWidth={0} />
        </div>
        <span className="text-2xl md:text-3xl font-black tracking-widest text-white/90 italic transform -skew-x-6 mt-[-5px] transition-transform group-hover:skew-x-0">REPACK</span>
    </div>
);

import { useAuth } from '@/context/AuthContext';

export const Navbar = ({ cartCount, setIsCartOpen }: { cartCount: number, setIsCartOpen: (isOpen: boolean) => void }) => {
    const { user, logout } = useAuth();

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="fixed top-0 left-0 right-0 z-40 px-6 py-6 flex justify-between items-start"
        >
            <Link href="/" className="cursor-pointer z-50">
                <NitroLogo />
            </Link>

            <div className="flex items-center gap-6 pt-2">
                {user?.role === 'ADMIN' && (
                    <Link href="/admin" className="text-zinc-400 hover:text-[#6d28d9] transition-colors" title="Admin Panel">
                        <Lock className="w-5 h-5" />
                    </Link>
                )}

                {user ? (
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger className="outline-none">
                            <User className="w-6 h-6 text-white hover:text-[#8b5cf6] transition-colors cursor-pointer" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-zinc-900 border-zinc-800 text-white mr-6">
                            <DropdownMenuLabel>
                                <div className="flex flex-col">
                                    <span>Minha Conta</span>
                                    <span className="text-xs text-zinc-500 font-normal">{user.name}</span>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuItem className="focus:bg-zinc-800 cursor-pointer" asChild>
                                <Link href="/account/orders" className="flex items-center gap-2">
                                    <Package className="w-4 h-4" /> Meus Pedidos
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="focus:bg-zinc-800 cursor-pointer" asChild>
                                <Link href="/account/addresses" className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4" /> Endereços
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="focus:bg-zinc-800 cursor-pointer text-red-500 focus:text-red-500"
                                onClick={logout}
                            >
                                <div className="flex items-center gap-2 w-full">
                                    <LogOut className="w-4 h-4" /> Sair
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <Link href="/login" className="text-sm font-bold uppercase tracking-widest hover:text-[#8b5cf6] transition-colors">
                        Login
                    </Link>
                )}

                <div className="relative cursor-pointer group" onClick={() => setIsCartOpen(true)}>
                    <ShoppingBag className="w-6 h-6 text-white group-hover:text-[#8b5cf6] transition-colors drop-shadow-md" />
                    {cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-[#6d28d9] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-lg">
                            {cartCount}
                        </span>
                    )}
                </div>
                <Menu className="md:hidden w-6 h-6 text-white drop-shadow-md" />
            </div>
        </motion.nav>
    );
};
