'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Truck, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/app/data';
import Image from 'next/image';

interface OrderItem {
    id: string;
    productId: string;
    quantity: number;
    price: number;
    product: {
        id: string;
        name: string;
        image: string;
        category: string;
    };
}

interface Order {
    id: string;
    status: string;
    total: number;
    address: string | null;
    createdAt: string;
    updatedAt: string;
    items: OrderItem[];
}

const statusConfig = {
    PENDING: { label: 'Pendente', icon: Clock, color: 'text-orange-400 bg-orange-400/10' },
    PAID: { label: 'Pago', icon: CheckCircle, color: 'text-green-400 bg-green-400/10' },
    SHIPPED: { label: 'Enviado', icon: Truck, color: 'text-blue-400 bg-blue-400/10' },
    DELIVERED: { label: 'Entregue', icon: CheckCircle, color: 'text-green-400 bg-green-400/10' },
    CANCELLED: { label: 'Cancelado', icon: XCircle, color: 'text-red-400 bg-red-400/10' },
};

export default function OrderDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const orderId = Array.isArray(params.id) ? params.id[0] : params.id;
    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            router.push('/login');
            return;
        }
        fetchOrder();
    }, [orderId, user, router]);

    const fetchOrder = async () => {
        try {
            const res = await fetch(`/api/orders/${orderId}`);
            if (res.ok) {
                const data = await res.json();
                setOrder(data);
            } else {
                toast.error('Pedido não encontrado');
                router.push('/account/orders');
            }
        } catch (error) {
            console.error('Error fetching order:', error);
            toast.error('Erro ao carregar pedido');
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusInfo = (status: string) => {
        return statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;
    };

    const getStatusTimeline = () => {
        if (!order) return [];
        const statuses = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED'];
        const currentIndex = statuses.indexOf(order.status);
        return statuses.map((status, index) => ({
            status,
            ...getStatusInfo(status),
            completed: index <= currentIndex,
            current: index === currentIndex,
        }));
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    if (!order) {
        return null;
    }

    const statusInfo = getStatusInfo(order.status);
    const StatusIcon = statusInfo.icon;
    const address = order.address ? JSON.parse(order.address) : null;
    const timeline = getStatusTimeline();

    return (
        <div className="space-y-6">
            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors uppercase text-xs tracking-widest font-bold"
            >
                <ArrowLeft className="w-4 h-4" /> Voltar
            </button>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black italic tracking-tighter text-white mb-2">
                        Pedido #{order.id.slice(-8).toUpperCase()}
                    </h1>
                    <p className="text-zinc-500 text-sm">
                        Realizado em {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                        })}
                    </p>
                </div>
                <div className={`px-4 py-2 rounded-full flex items-center gap-2 ${statusInfo.color}`}>
                    <StatusIcon className="w-5 h-5" />
                    <span className="font-bold uppercase tracking-wider text-sm">{statusInfo.label}</span>
                </div>
            </div>

            {/* Timeline */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 mb-8">
                <h2 className="text-lg font-bold mb-6">Status do Pedido</h2>
                <div className="space-y-4">
                    {timeline.map((step, index) => {
                        const StepIcon = step.icon;
                        return (
                            <div key={step.status} className="flex items-center gap-4">
                                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                    step.completed
                                        ? 'bg-[#6d28d9] text-white'
                                        : 'bg-zinc-800 text-zinc-500'
                                }`}>
                                    <StepIcon className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className={`font-bold ${
                                        step.completed ? 'text-white' : 'text-zinc-500'
                                    }`}>
                                        {step.label}
                                    </p>
                                    {step.current && (
                                        <p className="text-xs text-zinc-500 mt-1">
                                            Status atual
                                        </p>
                                    )}
                                </div>
                                {index < timeline.length - 1 && (
                                    <div className={`absolute left-5 w-0.5 h-8 ${
                                        step.completed ? 'bg-[#6d28d9]' : 'bg-zinc-800'
                                    }`} style={{ marginTop: '2.5rem' }} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Order Items */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold">Itens do Pedido</h2>
                    <div className="space-y-4">
                        {order.items.map((item) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 flex gap-4"
                            >
                                <div className="relative w-20 h-20 flex-shrink-0 bg-zinc-800 rounded overflow-hidden">
                                    <Image
                                        src={item.product.image}
                                        alt={item.product.name}
                                        fill
                                        sizes="80px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-white mb-1">{item.product.name}</h3>
                                    <p className="text-xs text-zinc-500 mb-2">{item.product.category}</p>
                                    <div className="flex justify-between items-end">
                                        <span className="text-sm text-zinc-400">Qtd: {item.quantity}</span>
                                        <span className="font-mono text-[#6d28d9] font-bold">
                                            {formatCurrency(item.price * item.quantity)}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Order Summary */}
                <div className="space-y-6">
                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                        <h2 className="text-xl font-bold mb-4">Resumo</h2>
                        <div className="space-y-3 mb-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-zinc-400">Subtotal</span>
                                <span>{formatCurrency(order.total)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-zinc-400">Frete</span>
                                <span>Grátis</span>
                            </div>
                            <div className="border-t border-zinc-800 pt-3 flex justify-between text-lg font-bold">
                                <span>Total</span>
                                <span className="text-[#6d28d9]">{formatCurrency(order.total)}</span>
                            </div>
                        </div>
                    </div>

                    {address && (
                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                            <h2 className="text-xl font-bold mb-4">Endereço de Entrega</h2>
                            <div className="text-sm text-zinc-400 space-y-1">
                                <p className="font-bold text-white">{address.name}</p>
                                <p>{address.street}{address.complement ? `, ${address.complement}` : ''}</p>
                                <p>{address.neighborhood}</p>
                                <p>{address.city} - {address.state}</p>
                                <p className="font-mono">{address.zip}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

