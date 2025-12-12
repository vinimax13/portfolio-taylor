'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, MapPin, Heart, User, Home } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
    { href: '/account/orders', label: 'Meus Pedidos', icon: Package },
    { href: '/account/addresses', label: 'Endereços', icon: MapPin },
    { href: '/account/wishlist', label: 'Favoritos', icon: Heart },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { user } = useAuth();

    if (!user) {
        return <div className="min-h-screen bg-black text-white flex items-center justify-center">Carregando...</div>;
    }

    return (
        <div className="min-h-screen bg-black text-white">
            <div className="container mx-auto px-6 py-32 max-w-7xl">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar */}
                    <aside className="lg:col-span-1">
                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 sticky top-32">
                            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-zinc-800">
                                <div className="w-12 h-12 rounded-full bg-[#6d28d9] flex items-center justify-center">
                                    <User className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="font-bold text-white">{user.name || 'Usuário'}</p>
                                    <p className="text-xs text-zinc-500">{user.email}</p>
                                </div>
                            </div>

                            <nav className="space-y-2">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`flex items-center gap-3 p-3 rounded transition-colors ${
                                                isActive
                                                    ? 'bg-[#6d28d9]/20 text-[#6d28d9] border border-[#6d28d9]/30'
                                                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                                            }`}
                                        >
                                            <Icon className="w-5 h-5" />
                                            <span className="text-sm font-bold">{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </nav>

                            <div className="mt-6 pt-6 border-t border-zinc-800">
                                <Link
                                    href="/nitro-repack"
                                    className="flex items-center gap-3 p-3 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                                >
                                    <Home className="w-5 h-5" />
                                    <span className="text-sm font-bold">Voltar para Loja</span>
                                </Link>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="lg:col-span-3">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
