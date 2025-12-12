'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Truck, CheckCircle, Clock, Loader2, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/app/data';
import { useAuth } from '@/context/AuthContext';

interface Order {
    id: string;
    status: string;
    total: number;
    createdAt: string;
}

export default function DashboardPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        totalSpent: 0,
    });

    useEffect(() => {
        if (user) {
            fetchOrders();
        }
    }, [user]);

    const fetchOrders = async () => {
        if (!user) return;
        try {
            const res = await fetch(`/api/orders?userId=${user.id}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setOrders(data);
                calculateStats(data);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const calculateStats = (ordersData: Order[]) => {
        const totalOrders = ordersData.length;
        const pendingOrders = ordersData.filter(o => 
            o.status === 'PENDING' || o.status === 'PAID' || o.status === 'SHIPPED'
        ).length;
        const totalSpent = ordersData
            .filter(o => o.status === 'DELIVERED')
            .reduce((sum, o) => sum + o.total, 0);

        setStats({ totalOrders, pendingOrders, totalSpent });
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    const recentOrders = orders.slice(0, 5);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-black italic tracking-tighter text-white mb-2">
                    Bem-vindo de volta, {user?.name || 'Usuário'}!
                </h1>
                <p className="text-zinc-400">Acompanhe seus pedidos e atividades</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                        <Package className="w-8 h-8 text-[#6d28d9]" />
                    </div>
                    <p className="text-3xl font-black text-white mb-1">{stats.totalOrders}</p>
                    <p className="text-sm text-zinc-500">Total de Pedidos</p>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                        <Clock className="w-8 h-8 text-orange-400" />
                    </div>
                    <p className="text-3xl font-black text-white mb-1">{stats.pendingOrders}</p>
                    <p className="text-sm text-zinc-500">Pedidos em Andamento</p>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                        <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <p className="text-3xl font-black text-white mb-1">{formatCurrency(stats.totalSpent)}</p>
                    <p className="text-sm text-zinc-500">Total Gasto</p>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">Pedidos Recentes</h2>
                    <button
                        onClick={() => router.push('/account/orders')}
                        className="text-xs text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest font-bold flex items-center gap-1"
                    >
                        Ver Todos <ArrowRight className="w-3 h-3" />
                    </button>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="mb-4">Nenhum pedido ainda</p>
                        <button
                            onClick={() => router.push('/nitro-repack')}
                            className="text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest text-sm font-bold"
                        >
                            Explorar Loja
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {recentOrders.map((order) => (
                            <div
                                key={order.id}
                                onClick={() => router.push(`/account/orders/${order.id}`)}
                                className="flex items-center justify-between p-4 bg-zinc-950/50 rounded border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <Package className="w-5 h-5 text-zinc-500" />
                                    <div>
                                        <p className="font-bold text-white">Pedido #{order.id.slice(-8).toUpperCase()}</p>
                                        <p className="text-xs text-zinc-500">
                                            {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-mono text-[#6d28d9] font-bold">{formatCurrency(order.total)}</p>
                                    <p className="text-xs text-zinc-500 capitalize">{order.status.toLowerCase()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

