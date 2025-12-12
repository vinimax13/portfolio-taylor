'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Home, ShoppingBag, User, Package, MapPin, LogOut, Lock } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

interface MobileMenuProps {
    isOpen: boolean;
    onClose: () => void;
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
    const { user, logout } = useAuth();
    const { getItemCount } = useCart();

    const handleLogout = () => {
        logout();
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[80]"
                    />
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 h-full w-80 bg-zinc-900 border-r border-zinc-800 z-[90] flex flex-col shadow-2xl"
                    >
                        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                            <h2 className="text-xl font-black tracking-tighter italic">MENU</h2>
                            <button onClick={onClose} className="cursor-pointer">
                                <X className="w-6 h-6 hover:text-[#8b5cf6] transition-colors" />
                            </button>
                        </div>

                        <nav className="flex-1 overflow-y-auto p-6 space-y-2">
                            <Link
                                href="/"
                                onClick={onClose}
                                className="flex items-center gap-3 p-3 rounded hover:bg-zinc-800 transition-colors text-white"
                            >
                                <Home className="w-5 h-5" />
                                <span>Início</span>
                            </Link>
                            <Link
                                href="/nitro-repack"
                                onClick={onClose}
                                className="flex items-center gap-3 p-3 rounded hover:bg-zinc-800 transition-colors text-white"
                            >
                                <ShoppingBag className="w-5 h-5" />
                                <span>Loja</span>
                                {getItemCount() > 0 && (
                                    <span className="ml-auto bg-[#6d28d9] text-white text-xs font-bold px-2 py-1 rounded-full">
                                        {getItemCount()}
                                    </span>
                                )}
                            </Link>

                            {user && (
                                <>
                                    <div className="h-px bg-zinc-800 my-4" />
                                    <Link
                                        href="/account/orders"
                                        onClick={onClose}
                                        className="flex items-center gap-3 p-3 rounded hover:bg-zinc-800 transition-colors text-white"
                                    >
                                        <Package className="w-5 h-5" />
                                        <span>Meus Pedidos</span>
                                    </Link>
                                    <Link
                                        href="/account/addresses"
                                        onClick={onClose}
                                        className="flex items-center gap-3 p-3 rounded hover:bg-zinc-800 transition-colors text-white"
                                    >
                                        <MapPin className="w-5 h-5" />
                                        <span>Endereços</span>
                                    </Link>
                                    {user.role === 'ADMIN' && (
                                        <Link
                                            href="/admin"
                                            onClick={onClose}
                                            className="flex items-center gap-3 p-3 rounded hover:bg-zinc-800 transition-colors text-white"
                                        >
                                            <Lock className="w-5 h-5" />
                                            <span>Admin</span>
                                        </Link>
                                    )}
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 p-3 rounded hover:bg-red-500/10 transition-colors text-red-500"
                                    >
                                        <LogOut className="w-5 h-5" />
                                        <span>Sair</span>
                                    </button>
                                </>
                            )}

                            {!user && (
                                <>
                                    <div className="h-px bg-zinc-800 my-4" />
                                    <Link
                                        href="/login"
                                        onClick={onClose}
                                        className="flex items-center gap-3 p-3 rounded hover:bg-zinc-800 transition-colors text-white"
                                    >
                                        <User className="w-5 h-5" />
                                        <span>Login</span>
                                    </Link>
                                </>
                            )}
                        </nav>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

