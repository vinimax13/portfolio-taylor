'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowDown, Zap, Package, ShoppingBag, Loader2, TrendingUp, TrendingDown } from 'lucide-react';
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PAID': return 'bg-green-100 text-green-700 border-green-200';
            case 'DELIVERED': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'SHIPPED': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'PROCESSING': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'PENDING': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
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
        <div className="space-y-8 pb-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">VISÃO GERAL</h2>
                    <p className="text-slate-500 text-sm mt-1">Dashboard administrativo</p>
                </div>
            </div>

            {/* Stats Cards - Improved Design */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Receita Total */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Receita Total</p>
                            <h3 className="text-4xl font-bold text-green-600 mb-1 tracking-tight">
                                {formatCurrency(totalRevenue)}
                            </h3>
                            <div className="flex items-center gap-1 mt-2">
                                <TrendingUp className="w-4 h-4 text-green-500" />
                                <p className="text-xs text-slate-600 font-medium">{orders.length} pedidos</p>
                            </div>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-xl group-hover:scale-110 transition-transform duration-200">
                            <DollarSign className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                </div>

                {/* Gastos */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Gastos</p>
                            <h3 className="text-4xl font-bold text-red-600 mb-1 tracking-tight">
                                {formatCurrency(totalExpenses)}
                            </h3>
                            <div className="flex items-center gap-1 mt-2">
                                <ArrowDown className="w-4 h-4 text-red-500" />
                                <p className="text-xs text-slate-600 font-medium">Configure no menu</p>
                            </div>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-xl group-hover:scale-110 transition-transform duration-200">
                            <ArrowDown className="w-6 h-6 text-red-600" />
                        </div>
                    </div>
                </div>

                {/* Lucro Líquido */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Lucro Líquido</p>
                            <h3 className={`text-4xl font-bold mb-1 tracking-tight ${netProfit >= 0 ? 'text-[#6d28d9]' : 'text-orange-600'}`}>
                                {formatCurrency(netProfit)}
                            </h3>
                            <div className="flex items-center gap-1 mt-2">
                                {netProfit >= 0 ? (
                                    <TrendingUp className="w-4 h-4 text-[#6d28d9]" />
                                ) : (
                                    <TrendingDown className="w-4 h-4 text-orange-500" />
                                )}
                                <p className="text-xs text-slate-600 font-medium">Balanço atual</p>
                            </div>
                        </div>
                        <div className={`p-3 rounded-xl group-hover:scale-110 transition-transform duration-200 ${
                            netProfit >= 0 
                                ? 'bg-gradient-to-br from-purple-50 to-purple-100' 
                                : 'bg-gradient-to-br from-orange-50 to-orange-100'
                        }`}>
                            <Zap className={`w-6 h-6 ${netProfit >= 0 ? 'text-[#6d28d9]' : 'text-orange-600'}`} />
                        </div>
                    </div>
                </div>

                {/* Produtos */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Produtos</p>
                            <h3 className="text-4xl font-bold text-slate-900 mb-1 tracking-tight">
                                {products.length}
                            </h3>
                            <div className="flex items-center gap-1 mt-2">
                                <Package className="w-4 h-4 text-slate-500" />
                                <p className="text-xs text-slate-600 font-medium">Cadastrados</p>
                            </div>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl group-hover:scale-110 transition-transform duration-200">
                            <Package className="w-6 h-6 text-slate-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Orders & Inventory - Improved Design */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Últimos Pedidos */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-slate-900 font-bold uppercase tracking-wider text-sm">Últimos Pedidos</h3>
                        <ShoppingBag className="w-5 h-5 text-slate-400" />
                    </div>
                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p className="text-slate-500 text-sm">Nenhum pedido encontrado</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {orders.slice(0, 5).map((order, index) => (
                                <div 
                                    key={order.id} 
                                    className="flex justify-between items-center p-4 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all duration-200 group"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="text-slate-900 font-bold text-sm truncate">
                                                #{order.id.slice(-6).toUpperCase()}
                                            </p>
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </div>
                                        <p className="text-slate-600 text-xs font-medium truncate mb-1">{order.customer}</p>
                                        <p className="text-slate-500 text-xs">{order.items} {order.items === 1 ? 'item' : 'itens'}</p>
                                    </div>
                                    <div className="ml-4 text-right">
                                        <span className="text-lg font-bold text-[#6d28d9] block">
                                            {formatCurrency(order.total)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Inventário Rápido */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-slate-900 font-bold uppercase tracking-wider text-sm">Inventário Rápido</h3>
                        <Package className="w-5 h-5 text-slate-400" />
                    </div>
                    {products.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p className="text-slate-500 text-sm">Nenhum produto cadastrado</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {products.slice(0, 5).map(prod => (
                                <div 
                                    key={prod.id} 
                                    className="flex items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all duration-200 group"
                                >
                                    <div className="relative w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform duration-200">
                                        <Image 
                                            src={prod.image} 
                                            fill 
                                            className="object-cover" 
                                            alt={prod.name}
                                            sizes="56px"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-900 text-sm font-bold truncate mb-1">{prod.name}</p>
                                        <p className="text-slate-500 text-xs font-medium">{prod.category}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-base font-bold text-slate-900">
                                            {formatCurrency(prod.price)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
