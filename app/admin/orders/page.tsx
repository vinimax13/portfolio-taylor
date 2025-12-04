'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { INITIAL_ORDERS, formatCurrency, Order } from '../../data';

const AdminOrderDetails = ({ order, isOpen, onClose }: { order: Order | null, isOpen: boolean, onClose: () => void }) => {
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [address, setAddress] = useState(order?.address || '');

    // Update local state when order changes
    React.useEffect(() => {
        if (order) setAddress(order.address || '');
    }, [order]);

    if (!isOpen || !order) return null;

    const handleSaveAddress = () => {
        // In a real app, this would call an API
        order.address = address; // Update local mock object
        setIsEditingAddress(false);
        toast.success("Endereço atualizado!");
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="flex justify-between items-center p-6 border-b border-slate-200 shrink-0">
                    <div>
                        <h3 className="text-xl font-black italic tracking-tighter text-slate-900">PEDIDO #{order.id}</h3>
                        <p className="text-sm text-slate-500">{order.date} • {order.customer}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {/* Address Section */}
                    <div className="mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Endereço de Entrega</h4>
                            {!isEditingAddress ? (
                                <button onClick={() => setIsEditingAddress(true)} className="text-[#6d28d9] text-xs font-bold uppercase tracking-wider hover:underline cursor-pointer">
                                    Editar
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button onClick={() => setIsEditingAddress(false)} className="text-slate-500 text-xs font-bold uppercase tracking-wider hover:underline cursor-pointer">Cancelar</button>
                                    <button onClick={handleSaveAddress} className="text-[#6d28d9] text-xs font-bold uppercase tracking-wider hover:underline cursor-pointer">Salvar</button>
                                </div>
                            )}
                        </div>
                        {isEditingAddress ? (
                            <textarea
                                className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                rows={2}
                            />
                        ) : (
                            <p className="text-sm text-slate-900">{address || 'Endereço não informado'}</p>
                        )}
                    </div>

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

                <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-3 shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer">Fechar</button>
                    <button className="px-4 py-2 text-sm font-bold uppercase tracking-widest bg-slate-900 text-white rounded hover:bg-slate-800 shadow-sm cursor-pointer">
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
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('Todos');

    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.id.toString().includes(searchTerm);
        const matchesStatus = statusFilter === 'Todos' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">PEDIDOS RECENTES</h2>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        placeholder="Buscar por cliente ou ID..."
                        className="w-full pl-10 bg-white p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <select
                    className="bg-white p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none cursor-pointer"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="Todos">Todos os Status</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Entregue">Entregue</option>
                </select>
            </div>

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
                        {filteredOrders.map(order => (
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
                                        className="text-slate-400 hover:text-[#6d28d9] transition-colors cursor-pointer"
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
