'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Package, MapPin, LogOut, User } from 'lucide-react';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const menuItems = [
        { href: '/account/orders', label: 'Meus Pedidos', icon: Package },
        { href: '/account/addresses', label: 'Endereços', icon: MapPin },
    ];

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white flex flex-col">
            <Navbar cartCount={0} setIsCartOpen={() => { }} />

            <main className="flex-1 container mx-auto px-6 pt-32 pb-20">
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Sidebar */}
                    <aside className="w-full lg:w-64 flex-shrink-0">
                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                            <div className="flex items-center gap-4 mb-8 pb-8 border-b border-zinc-800">
                                <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center">
                                    <User className="w-6 h-6 text-zinc-400" />
                                </div>
                                <div>
                                    <p className="font-bold text-white">Vinicius</p>
                                    <p className="text-xs text-zinc-500">vinicius@example.com</p>
                                </div>
                            </div>

                            <nav className="space-y-2">
                                {menuItems.map(item => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all text-sm font-bold uppercase tracking-wide ${isActive
                                                ? 'bg-[#6d28d9] text-white'
                                                : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-md transition-all text-sm font-bold uppercase tracking-wide text-red-500 hover:bg-red-500/10 mt-8 cursor-pointer">
                                    <LogOut className="w-4 h-4" />
                                    Sair
                                </button>
                            </nav>
                        </div>
                    </aside>

                    {/* Content */}
                    <div className="flex-1">
                        {children}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
