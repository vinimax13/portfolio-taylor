'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, Copy, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import Image from 'next/image';

function PixPaymentContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId');
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [pixCode, setPixCode] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPaid, setIsPaid] = useState(false);
    const [copied, setCopied] = useState(false);
    const [expiresAt, setExpiresAt] = useState<Date | null>(null);

    useEffect(() => {
        if (!orderId) {
            router.push('/nitro-repack');
            return;
        }

        // In a real implementation, this would call an API to create PIX payment
        // For now, we'll simulate it
        setTimeout(() => {
            // Simulated QR code and PIX code
            setQrCode('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiMwMDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5QSVggUVJDb2RlPC90ZXh0Pjwvc3ZnPg==');
            setPixCode('00020126360014BR.GOV.BCB.PIX0114+5511999999999520400005303986540510.005802BR5925NITRO REPACKS LTDA6009SAO PAULO62070503***6304');
            setExpiresAt(new Date(Date.now() + 60 * 60 * 1000)); // 1 hour from now
            setIsLoading(false);
        }, 1000);

        // Poll for payment status
        const interval = setInterval(async () => {
            if (isPaid) {
                clearInterval(interval);
                return;
            }

            try {
                const res = await fetch(`/api/orders/${orderId}`);
                if (res.ok) {
                    const order = await res.json();
                    if (order.status === 'PAID' || order.paymentStatus === 'PAID') {
                        setIsPaid(true);
                        clearInterval(interval);
                        setTimeout(() => {
                            router.push(`/checkout/success?order_id=${orderId}`);
                        }, 2000);
                    }
                }
            } catch (error) {
                console.error('Error checking payment status:', error);
            }
        }, 5000); // Check every 5 seconds

        return () => clearInterval(interval);
    }, [orderId, router, isPaid]);

    const copyPixCode = () => {
        if (pixCode) {
            navigator.clipboard.writeText(pixCode);
            setCopied(true);
            toast.success('Código PIX copiado!');
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const getTimeRemaining = () => {
        if (!expiresAt) return null;
        const now = new Date();
        const diff = expiresAt.getTime() - now.getTime();
        if (diff <= 0) return 'Expirado';
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white">
            <Navbar cartCount={0} setIsCartOpen={() => {}} />

            <main className="pt-32 pb-20 container mx-auto px-6 max-w-2xl">
                {isPaid ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center"
                    >
                        <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
                        <h1 className="text-4xl font-black italic tracking-tighter mb-4">
                            Pagamento Confirmado!
                        </h1>
                        <p className="text-zinc-400 mb-8">
                            Redirecionando para a página de sucesso...
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        <div className="text-center">
                            <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter mb-4">
                                Pagamento PIX
                            </h1>
                            <p className="text-zinc-400">
                                Escaneie o QR Code ou copie o código para pagar
                            </p>
                        </div>

                        {expiresAt && (
                            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex items-center justify-center gap-2">
                                <Clock className="w-5 h-5 text-yellow-500" />
                                <span className="text-yellow-500 font-mono text-lg">
                                    Expira em: {getTimeRemaining()}
                                </span>
                            </div>
                        )}

                        {qrCode && (
                            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-8 flex flex-col items-center">
                                <div className="bg-white p-4 rounded-lg mb-6">
                                    <Image
                                        src={qrCode}
                                        alt="QR Code PIX"
                                        width={256}
                                        height={256}
                                        className="w-64 h-64"
                                    />
                                </div>
                                <p className="text-sm text-zinc-400 mb-4">
                                    Escaneie com o app do seu banco
                                </p>
                            </div>
                        )}

                        {pixCode && (
                            <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                                <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">
                                    Código PIX (Copiar e Colar)
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={pixCode}
                                        readOnly
                                        className="flex-1 bg-zinc-950 border border-zinc-800 rounded p-3 text-white font-mono text-xs"
                                    />
                                    <button
                                        onClick={copyPixCode}
                                        className="bg-[#6d28d9] hover:bg-[#5b21b6] px-4 py-3 rounded transition-colors flex items-center gap-2"
                                    >
                                        {copied ? (
                                            <CheckCircle className="w-5 h-5" />
                                        ) : (
                                            <Copy className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                            <h3 className="font-bold mb-4">Instruções:</h3>
                            <ol className="list-decimal list-inside space-y-2 text-sm text-zinc-400">
                                <li>Abra o app do seu banco</li>
                                <li>Escaneie o QR Code ou cole o código PIX</li>
                                <li>Confirme o pagamento</li>
                                <li>Aguarde a confirmação automática</li>
                            </ol>
                        </div>
                    </motion.div>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default function PixPaymentPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        }>
            <PixPaymentContent />
        </Suspense>
    );
}

