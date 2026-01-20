'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowDown, Zap, Package, ShoppingBag, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { formatCurrency } from '../../data';

interface Product {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
}

interface Order {
    id: string;
    customer: string;
    date: string;
    total: number;
    status: string;
    items: number;
}

export default function AdminDashboardPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ordersRes, productsRes] = await Promise.all([
                    fetch('/api/orders'),
                    fetch('/api/products')
                ]);

                const ordersData = await ordersRes.json();
                const productsData = await productsRes.json();

                if (Array.isArray(ordersData)) {
                    setOrders(ordersData);
                }
                if (Array.isArray(productsData)) {
                    setProducts(productsData);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
    // For now, expenses will be 0 as we haven't implemented the expenses API
    const totalExpenses = 0;
    const netProfit = totalRevenue - totalExpenses;

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'PENDING': return 'Pendente';
            case 'PAID': return 'Pago';
            case 'PROCESSING': return 'Processando';
            case 'SHIPPED': return 'Enviado';
            case 'DELIVERED': return 'Entregue';
            case 'CANCELLED': return 'Cancelado';
            default: return status;
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">VISÃO GERAL</h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Receita Total</p>
                            <h3 className="text-3xl font-mono text-green-600 mt-1">{formatCurrency(totalRevenue)}</h3>
                        </div>
                        <div className="p-3 bg-green-100 rounded-full"><DollarSign className="w-6 h-6 text-green-600" /></div>
                    </div>
                    <p className="text-xs text-slate-600">{orders.length} pedidos realizados</p>
                </div>

                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Gastos</p>
                            <h3 className="text-3xl font-mono text-red-500 mt-1">{formatCurrency(totalExpenses)}</h3>
                        </div>
                        <div className="p-3 bg-red-100 rounded-full"><ArrowDown className="w-6 h-6 text-red-500" /></div>
                    </div>
                    <p className="text-xs text-slate-600">Configure gastos no menu lateral</p>
                </div>

                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Lucro Líquido</p>
                            <h3 className={`text-3xl font-mono mt-1 ${netProfit >= 0 ? 'text-[#6d28d9]' : 'text-orange-500'}`}>
                                {formatCurrency(netProfit)}
                            </h3>
                        </div>
                        <div className="p-3 bg-[#6d28d9]/10 rounded-full"><Zap className="w-6 h-6 text-[#6d28d9]" /></div>
                    </div>
                    <p className="text-xs text-slate-600">Balanço atual</p>
                </div>

                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Produtos</p>
                            <h3 className="text-3xl font-mono text-slate-900 mt-1">{products.length}</h3>
                        </div>
                        <div className="p-3 bg-slate-100 rounded-full"><Package className="w-6 h-6 text-slate-600" /></div>
                    </div>
                    <p className="text-xs text-slate-600">Cadastrados no sistema</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <h3 className="text-slate-900 font-bold uppercase tracking-widest mb-6">Últimos Pedidos</h3>
                    {orders.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">Nenhum pedido encontrado</p>
                    ) : (
                        <div className="space-y-4">
                            {orders.slice(0, 5).map(order => (
                                <div key={order.id} className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-200">
                                    <div>
                                        <p className="text-slate-900 font-bold text-sm">#{order.id.slice(-6).toUpperCase()} - {order.customer}</p>
                                        <p className="text-slate-500 text-xs">{order.items} itens • {getStatusLabel(order.status)}</p>
                                    </div>
                                    <span className="font-mono text-[#8b5cf6] text-sm">{formatCurrency(order.total)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <h3 className="text-slate-900 font-bold uppercase tracking-widest mb-6">Inventário Rápido</h3>
                    {products.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">Nenhum produto cadastrado</p>
                    ) : (
                        <div className="space-y-4">
                            {products.slice(0, 5).map(prod => (
                                <div key={prod.id} className="flex items-center gap-4">
                                    <div className="relative w-10 h-10 flex-shrink-0">
                                        <Image src={prod.image} fill className="object-cover rounded" alt="mini" sizes="40px" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-slate-900 text-sm font-bold truncate">{prod.name}</p>
                                        <p className="text-slate-500 text-xs">{prod.category}</p>
                                    </div>
                                    <span className="text-slate-900 text-xs font-mono">{formatCurrency(prod.price)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
