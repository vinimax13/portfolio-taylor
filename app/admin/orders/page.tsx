'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { INITIAL_ORDERS, formatCurrency, Order } from '../../data';

const AdminOrderDetails = ({ order, isOpen, onClose }: { order: Order | null, isOpen: boolean, onClose: () => void }) => {
    if (!isOpen || !order) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden"
            >
                <div className="flex justify-between items-center p-6 border-b border-slate-200">
                    <div>
                        <h3 className="text-xl font-black italic tracking-tighter text-slate-900">PEDIDO #{order.id}</h3>
                        <p className="text-sm text-slate-500">{order.date} • {order.customer}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    <div className="space-y-4">
                        {order.itemsList && order.itemsList.length > 0 ? (
                            order.itemsList.map((item, index) => (
                                <div key={index} className="flex gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                                    <div className="w-16 h-16 bg-white rounded overflow-hidden flex-shrink-0 border border-slate-200">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-slate-900 text-sm truncate">{item.name}</h4>
                                        <p className="text-xs text-slate-500">{item.category} / {item.subCategory}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-mono text-[#6d28d9] font-medium">{formatCurrency(item.price)}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-500 py-8">Detalhes dos itens não disponíveis para este pedido simulado.</p>
                        )}
                    </div>

                    <div className="mt-8 flex justify-end border-t border-slate-200 pt-4">
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-widest text-slate-500 font-bold">Total do Pedido</p>
                            <p className="text-2xl font-mono text-[#6d28d9] font-bold">{formatCurrency(order.total)}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">Fechar</button>
                    <button className="px-4 py-2 text-sm font-bold uppercase tracking-widest bg-slate-900 text-white rounded hover:bg-slate-800 shadow-sm">
                        Imprimir Pedido
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default function AdminOrdersPage() {
    const [orders] = useState(INITIAL_ORDERS);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">PEDIDOS RECENTES</h2>
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-xs uppercase tracking-widest font-bold text-slate-500 border-b border-slate-200">
                        <tr>
                            <th className="p-4">ID</th>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Data</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Total</th>
                            <th className="p-4 text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-slate-50 transition-colors group">
                                <td className="p-4 font-mono text-slate-900">#{order.id}</td>
                                <td className="p-4 font-bold text-slate-900">{order.customer}</td>
                                <td className="p-4">{order.date}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider ${order.status === 'Enviado' ? 'bg-green-100 text-green-700' :
                                        order.status === 'Pendente' ? 'bg-orange-100 text-orange-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="p-4 text-right font-mono text-[#8b5cf6]">{formatCurrency(order.total)}</td>
                                <td className="p-4 text-center">
                                    <button
                                        onClick={() => setSelectedOrder(order)}
                                        className="text-slate-400 hover:text-[#6d28d9] transition-colors"
                                        title="Ver Detalhes"
                                    >
                                        <Search className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {selectedOrder && (
                    <AdminOrderDetails
                        order={selectedOrder}
                        isOpen={!!selectedOrder}
                        onClose={() => setSelectedOrder(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
