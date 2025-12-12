'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, CreditCard, Smartphone, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/app/data';
import Image from 'next/image';

interface Address {
    id: string;
    name: string;
    street: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
    isDefault: boolean;
}

type PaymentMethod = 'stripe' | 'pix';

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, getTotal, clearCart } = useCart();
    const { user } = useAuth();
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
    const [manualAddress, setManualAddress] = useState({
        street: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        zip: '',
    });
    const [useManualAddress, setUseManualAddress] = useState(!user);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
    const [isLoading, setIsLoading] = useState(false);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [shippingCost, setShippingCost] = useState(0); // Free shipping for now
    const [customerInfo, setCustomerInfo] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: ''
    });

    useEffect(() => {
        if (cart.length === 0) {
            router.push('/nitro-repack');
            return;
        }

        if (user) {
            fetchAddresses();
            setCustomerInfo({
                name: user.name || '',
                email: user.email || '',
                phone: ''
            });
        }
    }, [cart, user, router]);

    useEffect(() => {
        if (addresses.length > 0 && !selectedAddress) {
            const defaultAddress = addresses.find(a => a.isDefault) || addresses[0];
            setSelectedAddress(defaultAddress);
        }
    }, [addresses, selectedAddress]);

    const fetchAddresses = async () => {
        if (!user) return;
        try {
            const res = await fetch(`/api/user/addresses?userId=${user.id}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setAddresses(data);
            }
        } catch (error) {
            console.error("Failed to fetch addresses", error);
        }
    };

    const subtotal = getTotal();
    const total = subtotal + shippingCost;

    const handleCheckout = async () => {
        const addressToUse = useManualAddress ? manualAddress : selectedAddress;
        
        if (!addressToUse) {
            toast.error('Por favor, preencha o endereço de entrega');
            return;
        }

        if (useManualAddress && (!manualAddress.street || !manualAddress.city || !manualAddress.zip)) {
            toast.error('Por favor, preencha todos os campos obrigatórios do endereço');
            return;
        }

        if (!customerInfo.name || !customerInfo.email) {
            toast.error('Por favor, preencha suas informações');
            return;
        }

        if (paymentMethod === 'pix' && !customerInfo.phone) {
            toast.error('Telefone é obrigatório para pagamento PIX');
            return;
        }

        setIsLoading(true);

        try {
            const checkoutData = {
                items: cart.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    size: item.selectedSize,
                    color: item.selectedColor,
                })),
                total,
                paymentMethod,
                customerInfo,
                address: useManualAddress ? {
                    name: 'Entrega',
                    ...manualAddress,
                } : selectedAddress ? {
                    name: selectedAddress.name,
                    street: selectedAddress.street,
                    complement: selectedAddress.complement,
                    neighborhood: selectedAddress.neighborhood,
                    city: selectedAddress.city,
                    state: selectedAddress.state,
                    zip: selectedAddress.zip,
                } : null,
                userId: user?.id || null,
            };

            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(checkoutData),
            });

            const data = await res.json();

            if (res.ok) {
                if (paymentMethod === 'stripe' && data.checkoutUrl) {
                    // Redirect to Stripe checkout
                    window.location.href = data.checkoutUrl;
                } else if (paymentMethod === 'pix' && data.orderId) {
                    // Redirect to PIX payment page
                    clearCart();
                    router.push(`/checkout/pix-payment?orderId=${data.orderId}`);
                } else {
                    toast.error('Erro ao processar checkout');
                }
            } else {
                toast.error(data.error || 'Erro ao processar checkout');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('Erro de conexão');
        } finally {
            setIsLoading(false);
        }
    };

    if (cart.length === 0) {
        return null;
    }

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white">
            <Navbar cartCount={cart.length} setIsCartOpen={() => {}} />

            <main className="pt-32 pb-20 container mx-auto px-6 max-w-6xl">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors uppercase text-xs tracking-widest font-bold"
                >
                    <ArrowLeft className="w-4 h-4" /> Voltar
                </button>

                <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white mb-12">CHECKOUT</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Customer Info */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
                        >
                            <h2 className="text-xl font-bold mb-4">Informações de Contato</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Nome Completo *</label>
                                    <input
                                        type="text"
                                        value={customerInfo.name}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">E-mail *</label>
                                    <input
                                        type="email"
                                        value={customerInfo.email}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                        required
                                    />
                                </div>
                                {paymentMethod === 'pix' && (
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Telefone *</label>
                                        <input
                                            type="tel"
                                            value={customerInfo.phone}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                                            placeholder="(11) 99999-9999"
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                            required
                                        />
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Shipping Address */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold">Endereço de Entrega</h2>
                                {user && addresses.length > 0 && (
                                    <button
                                        onClick={() => setUseManualAddress(!useManualAddress)}
                                        className="text-xs text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest font-bold"
                                    >
                                        {useManualAddress ? 'Usar Endereço Salvo' : 'Inserir Manualmente'}
                                    </button>
                                )}
                            </div>

                            {!useManualAddress && user && addresses.length > 0 ? (
                                <div className="space-y-3">
                                    {addresses.map((addr) => (
                                        <button
                                            key={addr.id}
                                            onClick={() => setSelectedAddress(addr)}
                                            className={`w-full text-left p-4 rounded border transition-all ${
                                                selectedAddress?.id === addr.id
                                                    ? 'border-[#6d28d9] bg-[#6d28d9]/10'
                                                    : 'border-zinc-800 hover:border-zinc-700'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                                                    selectedAddress?.id === addr.id
                                                        ? 'border-[#6d28d9] bg-[#6d28d9]'
                                                        : 'border-zinc-600'
                                                }`}>
                                                    {selectedAddress?.id === addr.id && (
                                                        <div className="w-2 h-2 rounded-full bg-white" />
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-bold">{addr.name}</span>
                                                        {addr.isDefault && (
                                                            <span className="text-xs text-[#6d28d9] uppercase tracking-widest">Padrão</span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-zinc-400">
                                                        {addr.street}{addr.complement ? `, ${addr.complement}` : ''}
                                                    </p>
                                                    <p className="text-sm text-zinc-400">
                                                        {addr.neighborhood}, {addr.city} - {addr.state}
                                                    </p>
                                                    <p className="text-xs text-zinc-500 font-mono mt-1">{addr.zip}</p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : useManualAddress || !user ? (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">CEP *</label>
                                            <input
                                                type="text"
                                                value={manualAddress.zip}
                                                onChange={(e) => setManualAddress({ ...manualAddress, zip: e.target.value })}
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Estado *</label>
                                            <input
                                                type="text"
                                                value={manualAddress.state}
                                                onChange={(e) => setManualAddress({ ...manualAddress, state: e.target.value })}
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Cidade *</label>
                                        <input
                                            type="text"
                                            value={manualAddress.city}
                                            onChange={(e) => setManualAddress({ ...manualAddress, city: e.target.value })}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Bairro *</label>
                                        <input
                                            type="text"
                                            value={manualAddress.neighborhood}
                                            onChange={(e) => setManualAddress({ ...manualAddress, neighborhood: e.target.value })}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Rua/Logradouro *</label>
                                        <input
                                            type="text"
                                            value={manualAddress.street}
                                            onChange={(e) => setManualAddress({ ...manualAddress, street: e.target.value })}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Complemento</label>
                                        <input
                                            type="text"
                                            value={manualAddress.complement}
                                            onChange={(e) => setManualAddress({ ...manualAddress, complement: e.target.value })}
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8 text-zinc-500">
                                    <p className="mb-4">Nenhum endereço cadastrado</p>
                                    <button
                                        onClick={() => router.push('/account/addresses')}
                                        className="text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest text-xs font-bold"
                                    >
                                        Gerenciar Endereços
                                    </button>
                                </div>
                            )}
                        </motion.div>

                        {/* Payment Method */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
                        >
                            <h2 className="text-xl font-bold mb-4">Método de Pagamento</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('pix')}
                                    className={`p-4 rounded border-2 transition-all ${
                                        paymentMethod === 'pix'
                                            ? 'border-[#6d28d9] bg-[#6d28d9]/10'
                                            : 'border-zinc-800 hover:border-zinc-700'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Smartphone className={`w-6 h-6 ${paymentMethod === 'pix' ? 'text-[#6d28d9]' : 'text-zinc-500'}`} />
                                        <div className="text-left">
                                            <div className="font-bold">PIX</div>
                                            <div className="text-xs text-zinc-500">Pagamento instantâneo</div>
                                        </div>
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('stripe')}
                                    className={`p-4 rounded border-2 transition-all ${
                                        paymentMethod === 'stripe'
                                            ? 'border-[#6d28d9] bg-[#6d28d9]/10'
                                            : 'border-zinc-800 hover:border-zinc-700'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <CreditCard className={`w-6 h-6 ${paymentMethod === 'stripe' ? 'text-[#6d28d9]' : 'text-zinc-500'}`} />
                                        <div className="text-left">
                                            <div className="font-bold">Cartão</div>
                                            <div className="text-xs text-zinc-500">Visa, Master, Elo</div>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 sticky top-32"
                        >
                            <h2 className="text-xl font-bold mb-6">Resumo do Pedido</h2>

                            <div className="space-y-4 mb-6">
                                {cart.map((item, index) => (
                                    <div key={index} className="flex gap-4">
                                        <div className="relative w-16 h-16 flex-shrink-0 bg-zinc-800 rounded overflow-hidden">
                                            <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-sm leading-tight truncate">{item.name}</h3>
                                            <p className="text-xs text-zinc-500">
                                                {item.selectedSize} {item.selectedColor} • Qtd: {item.quantity}
                                            </p>
                                            <p className="text-sm font-mono text-[#6d28d9] mt-1">
                                                {formatCurrency(item.price * item.quantity)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-zinc-800 pt-4 space-y-2 mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-400">Subtotal</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-400">Frete</span>
                                    <span>{shippingCost === 0 ? 'Grátis' : formatCurrency(shippingCost)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-2 border-t border-zinc-800">
                                    <span>Total</span>
                                    <span className="text-[#6d28d9]">{formatCurrency(total)}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={
                                    isLoading ||
                                    (!selectedAddress && !useManualAddress) ||
                                    (useManualAddress && (!manualAddress.street || !manualAddress.city || !manualAddress.zip)) ||
                                    !customerInfo.name ||
                                    !customerInfo.email ||
                                    (paymentMethod === 'pix' && !customerInfo.phone)
                                }
                                className="w-full bg-[#6d28d9] hover:bg-[#5b21b6] disabled:bg-zinc-800 disabled:cursor-not-allowed text-white font-bold py-4 rounded-none uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Processando...
                                    </>
                                ) : (
                                    `Finalizar com ${paymentMethod === 'pix' ? 'PIX' : 'Cartão'}`
                                )}
                            </button>
                        </motion.div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

