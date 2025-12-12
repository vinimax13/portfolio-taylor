'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';

function CheckoutSuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { clearCart } = useCart();
    const [orderId, setOrderId] = useState<string | null>(null);
    const sessionId = searchParams.get('session_id');
    const orderIdParam = searchParams.get('order_id');

    useEffect(() => {
        if (orderIdParam) {
            setOrderId(orderIdParam);
            clearCart();
        }
    }, [orderIdParam, clearCart]);

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white">
            <Navbar cartCount={0} setIsCartOpen={() => {}} />

            <main className="pt-32 pb-20 container mx-auto px-6 max-w-2xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#6d28d9]/20 mb-6"
                    >
                        <CheckCircle className="w-12 h-12 text-[#6d28d9]" />
                    </motion.div>

                    <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white mb-4">
                        Pedido Confirmado!
                    </h1>
                    <p className="text-zinc-400 text-lg mb-8">
                        Obrigado pela sua compra. Seu pedido foi recebido e está sendo processado.
                    </p>

                    {orderId && (
                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 mb-8">
                            <div className="flex items-center justify-center gap-3 mb-4">
                                <Package className="w-6 h-6 text-[#6d28d9]" />
                                <span className="text-sm text-zinc-400">Número do Pedido</span>
                            </div>
                            <p className="text-2xl font-mono font-bold text-[#6d28d9]">{orderId}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <p className="text-zinc-500 text-sm">
                            Você receberá um e-mail de confirmação em breve com os detalhes do seu pedido.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                            <button
                                onClick={() => router.push('/account/orders')}
                                className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-bold py-4 px-8 rounded-none uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                            >
                                Ver Meus Pedidos
                                <ArrowRight className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => router.push('/nitro-repack')}
                                className="bg-transparent border-2 border-zinc-800 hover:border-zinc-700 text-white font-bold py-4 px-8 rounded-none uppercase tracking-widest transition-all"
                            >
                                Continuar Comprando
                            </button>
                        </div>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        }>
            <CheckoutSuccessContent />
        </Suspense>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        }>
            <CheckoutSuccessContent />
        </Suspense>
    );
}

