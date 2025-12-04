'use client';

import React, { useState } from 'react';
import { DollarSign, ArrowDown, Zap } from 'lucide-react';
import { INITIAL_ORDERS, INITIAL_EXPENSES, INITIAL_PRODUCTS, formatCurrency } from '../../data';

export default function AdminDashboardPage() {
    // In a real app, these would be fetched from an API
    const [orders] = useState(INITIAL_ORDERS);
    const [expenses] = useState(INITIAL_EXPENSES);
    const [products] = useState(INITIAL_PRODUCTS);

    const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
    const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0);
    const netProfit = totalRevenue - totalExpenses;

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">VISÃO GERAL</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    <p className="text-xs text-slate-600">{expenses.length} registros de despesa</p>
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
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <h3 className="text-slate-900 font-bold uppercase tracking-widest mb-6">Últimos Pedidos</h3>
                    <div className="space-y-4">
                        {orders.slice(0, 5).map(order => (
                            <div key={order.id} className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-200">
                                <div>
                                    <p className="text-slate-900 font-bold text-sm">#{order.id} - {order.customer}</p>
                                    <p className="text-slate-500 text-xs">{order.items} itens • {order.status}</p>
                                </div>
                                <span className="font-mono text-[#8b5cf6] text-sm">{formatCurrency(order.total)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                    <h3 className="text-slate-900 font-bold uppercase tracking-widest mb-6">Inventário Rápido</h3>
                    <div className="space-y-4">
                        {products.slice(0, 5).map(prod => (
                            <div key={prod.id} className="flex items-center gap-4">
                                <img src={prod.image} className="w-10 h-10 object-cover rounded" alt="mini" />
                                <div className="flex-1">
                                    <p className="text-slate-900 text-sm font-bold truncate">{prod.name}</p>
                                    <p className="text-slate-500 text-xs">{prod.category}</p>
                                </div>
                                <span className="text-slate-900 text-xs font-mono">{formatCurrency(prod.price)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
