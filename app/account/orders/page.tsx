'use client';

import React from 'react';
import { INITIAL_ORDERS, formatCurrency } from '@/app/data';
import { Package, ChevronRight, Clock, CheckCircle, Truck } from 'lucide-react';
import Image from 'next/image';

export default function OrdersPage() {
    // Filter orders for the mocked user (assuming ID 1023/1024/1025 are relevant or just showing all for demo)
    const orders = INITIAL_ORDERS;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Enviado': return 'text-blue-400 bg-blue-400/10';
            case 'Pendente': return 'text-orange-400 bg-orange-400/10';
            case 'Entregue': return 'text-green-400 bg-green-400/10';
            case 'Processando': return 'text-yellow-400 bg-yellow-400/10';
            default: return 'text-zinc-400 bg-zinc-400/10';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Enviado': return Truck;
            case 'Entregue': return CheckCircle;
            default: return Clock;
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-black italic tracking-tighter text-white mb-8">MEUS PEDIDOS</h1>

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
                                        <p className="font-bold text-white text-lg">Pedido #{order.id}</p>
                                        <p className="text-sm text-zinc-500">{order.date} • {order.items} itens</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${getStatusColor(order.status)}`}>
                                        <StatusIcon className="w-3 h-3" />
                                        {order.status}
                                    </span>
                                    <p className="font-mono text-[#6d28d9] font-bold text-lg">{formatCurrency(order.total)}</p>
                                </div>
                            </div>

                            <div className="p-6 bg-black/20">
                                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                    {order.itemsList?.map((item, idx) => (
                                        <div key={idx} className="flex-shrink-0 w-16 h-16 bg-zinc-800 rounded overflow-hidden border border-zinc-700 relative">
                                            <Image src={item.image} alt={item.name} fill className="object-cover opacity-80 group-hover:opacity-100 transition-opacity" sizes="64px" />
                                        </div>
                                    ))}
                                    {(!order.itemsList || order.itemsList.length === 0) && (
                                        <p className="text-sm text-zinc-500 italic">Detalhes dos itens indisponíveis.</p>
                                    )}
                                </div>
                                <div className="mt-4 flex justify-end">
                                    <button className="text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer">
                                        Ver Detalhes <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
