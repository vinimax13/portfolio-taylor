'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/app/data';
import { Package, ChevronRight, Clock, CheckCircle, Truck, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';

interface Order {
    id: string;
    status: string;
    total: number;
    createdAt: string;
    items: Array<{
        id: string;
        product: {
            id: string;
            name: string;
            image: string;
        };
        quantity: number;
    }>;
}

export default function OrdersPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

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
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'SHIPPED': return 'text-blue-400 bg-blue-400/10';
            case 'PENDING': return 'text-orange-400 bg-orange-400/10';
            case 'DELIVERED': return 'text-green-400 bg-green-400/10';
            case 'PAID': return 'text-yellow-400 bg-yellow-400/10';
            case 'CANCELLED': return 'text-red-400 bg-red-400/10';
            default: return 'text-zinc-400 bg-zinc-400/10';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'SHIPPED': return 'Enviado';
            case 'PENDING': return 'Pendente';
            case 'DELIVERED': return 'Entregue';
            case 'PAID': return 'Pago';
            case 'CANCELLED': return 'Cancelado';
            default: return status;
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'SHIPPED': return Truck;
            case 'DELIVERED': return CheckCircle;
            default: return Clock;
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-black italic tracking-tighter text-white mb-8">MEUS PEDIDOS</h1>

            {orders.length === 0 ? (
                <div className="text-center py-20 text-zinc-500">
                    <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-xl mb-4">Nenhum pedido ainda</p>
                    <Link
                        href="/nitro-repack"
                        className="text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest text-sm font-bold inline-flex items-center gap-2"
                    >
                        Explorar Loja <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map(order => {
                    const StatusIcon = getStatusIcon(order.status);
                    return (
                        <div key={order.id} className="bg-zinc-900/50 border border-zinc-800 rounded-lg overflow-hidden hover:border-zinc-700 transition-colors group">
                            <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/50">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-zinc-800 rounded-full">
                                        <Package className="w-6 h-6 text-zinc-400" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-white text-lg">Pedido #{order.id.slice(-8).toUpperCase()}</p>
                                        <p className="text-sm text-zinc-500">
                                            {new Date(order.createdAt).toLocaleDateString('pt-BR')} • {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${getStatusColor(order.status)}`}>
                                        <StatusIcon className="w-3 h-3" />
                                        {getStatusLabel(order.status)}
                                    </span>
                                    <p className="font-mono text-[#6d28d9] font-bold text-lg">{formatCurrency(order.total)}</p>
                                </div>
                            </div>

                            <div className="p-6 bg-black/20">
                                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="flex-shrink-0 w-16 h-16 bg-zinc-800 rounded overflow-hidden border border-zinc-700 relative">
                                            <Image src={item.product.image} alt={item.product.name} fill className="object-cover opacity-80 group-hover:opacity-100 transition-opacity" sizes="64px" />
                                        </div>
                                    ))}
                                    {order.items.length === 0 && (
                                        <p className="text-sm text-zinc-500 italic">Detalhes dos itens indisponíveis.</p>
                                    )}
                                </div>
                                <div className="mt-4 flex justify-end">
                                    <Link
                                        href={`/account/orders/${order.id}`}
                                        className="text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                        Ver Detalhes <ChevronRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
                </div>
            )}
        </div>
    );
}
