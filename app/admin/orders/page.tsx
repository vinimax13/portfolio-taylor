'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';
import { formatCurrency } from '../../data';

interface OrderItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

interface Order {
    id: string;
    customer: string;
    customerEmail?: string;
    date: string;
    total: number;
    status: string;
    items: number;
    itemsList: OrderItem[];
    address?: string;
}

const AdminOrderDetails = ({ order, isOpen, onClose, onUpdateAddress }: {
    order: Order | null,
    isOpen: boolean,
    onClose: () => void,
    onUpdateAddress: (orderId: string, address: string) => Promise<void>
}) => {
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [address, setAddress] = useState(order?.address || '');
    const [isSaving, setIsSaving] = useState(false);

    // Update local state when order changes
    React.useEffect(() => {
        if (order) setAddress(order.address || '');
    }, [order]);

    if (!isOpen || !order) return null;

    const handleSaveAddress = async () => {
        setIsSaving(true);
        try {
            await onUpdateAddress(order.id, address);
            setIsEditingAddress(false);
            toast.success("Endereço atualizado!");
        } catch (error) {
            toast.error("Erro ao atualizar endereço");
        } finally {
            setIsSaving(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'PAID': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'PROCESSING': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'SHIPPED': return 'bg-green-100 text-green-700 border-green-200';
            case 'DELIVERED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="flex justify-between items-center p-6 border-b border-slate-200 shrink-0">
                    <div>
                        <h3 className="text-xl font-black italic tracking-tighter text-slate-900">PEDIDO #{order.id.slice(-6).toUpperCase()}</h3>
                        <p className="text-sm text-slate-500">{order.date} • {order.customer}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {/* Status Badge */}
                    <div className="mb-4">
                        <span className={`px-3 py-1.5 rounded-full text-xs uppercase font-bold tracking-wider border ${getStatusColor(order.status)}`}>
                            {getStatusLabel(order.status)}
                        </span>
                    </div>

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
                                    <button onClick={handleSaveAddress} disabled={isSaving} className="text-[#6d28d9] text-xs font-bold uppercase tracking-wider hover:underline cursor-pointer disabled:opacity-50">
                                        {isSaving ? 'Salvando...' : 'Salvar'}
                                    </button>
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
                                <div key={index} className="flex gap-4 items-center bg-gradient-to-r from-slate-50 to-white p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all duration-200">
                                    <div className="w-16 h-16 bg-white rounded overflow-hidden flex-shrink-0 border border-slate-200 relative">
                                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-slate-900 text-sm truncate">{item.name}</h4>
                                        <p className="text-xs text-slate-500">Qtd: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[#6d28d9] font-bold text-base">{formatCurrency(item.price * item.quantity)}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-500 py-8">Nenhum item encontrado neste pedido.</p>
                        )}
                    </div>

                    <div className="mt-8 flex justify-end border-t border-slate-200 pt-4">
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-widest text-slate-500 font-bold">Total do Pedido</p>
                            <p className="text-2xl text-[#6d28d9] font-bold">{formatCurrency(order.total)}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-3 shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer">Fechar</button>
                </div>
            </motion.div>
        </div>
    );
};

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('Todos');

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders');
            const data = await res.json();
            if (Array.isArray(data)) {
                setOrders(data);
            }
        } catch (error) {
            console.error("Failed to fetch orders", error);
            toast.error("Erro ao carregar pedidos");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleUpdateAddress = async (orderId: string, address: string) => {
        const res = await fetch(`/api/orders/${orderId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ address })
        });

        if (!res.ok) throw new Error('Failed to update');

        // Update local state
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, address } : o));
        if (selectedOrder?.id === orderId) {
            setSelectedOrder(prev => prev ? { ...prev, address } : null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-orange-100 text-orange-700';
            case 'PAID': return 'bg-blue-100 text-blue-700';
            case 'PROCESSING': return 'bg-purple-100 text-purple-700';
            case 'SHIPPED': return 'bg-green-100 text-green-700';
            case 'DELIVERED': return 'bg-emerald-100 text-emerald-700';
            case 'CANCELLED': return 'bg-red-100 text-red-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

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

    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.id.toLowerCase().includes(searchTerm.toLowerCase());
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
                    <option value="PENDING">Pendente</option>
                    <option value="PAID">Pago</option>
                    <option value="PROCESSING">Processando</option>
                    <option value="SHIPPED">Enviado</option>
                    <option value="DELIVERED">Entregue</option>
                    <option value="CANCELLED">Cancelado</option>
                </select>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                </div>
            ) : orders.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                    Nenhum pedido encontrado no banco de dados.
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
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
                                <tr key={order.id} className="hover:bg-slate-50 transition-colors duration-200 group">
                                    <td className="p-4 font-bold text-slate-900">#{order.id.slice(-6).toUpperCase()}</td>
                                    <td className="p-4 font-bold text-slate-900">{order.customer}</td>
                                    <td className="p-4">{order.date}</td>
                                    <td className="p-4">
                                        <span className={`px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider border ${getStatusColor(order.status)}`}>
                                            {getStatusLabel(order.status)}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-bold text-[#6d28d9] text-base">{formatCurrency(order.total)}</td>
                                    <td className="p-4 text-center">
                                        <button
                                            onClick={() => setSelectedOrder(order)}
                                            className="p-2 text-slate-400 hover:text-[#6d28d9] hover:bg-purple-50 rounded-lg transition-all duration-200 cursor-pointer hover:scale-110"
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
            )}

            <AnimatePresence>
                {selectedOrder && (
                    <AdminOrderDetails
                        order={selectedOrder}
                        isOpen={!!selectedOrder}
                        onClose={() => setSelectedOrder(null)}
                        onUpdateAddress={handleUpdateAddress}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
