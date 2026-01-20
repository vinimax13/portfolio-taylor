'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag, Plus, Minus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart, CartItem } from '@/context/CartContext';
import { formatCurrency } from '@/app/data';

export function CartDrawer() {
    const { items, removeItem, updateQuantity, totalPrice, isCartOpen, setIsCartOpen } = useCart();

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-zinc-900 border-l border-zinc-800 z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                            <div className="flex items-center gap-3">
                                <ShoppingBag className="w-6 h-6 text-[#6d28d9]" />
                                <h2 className="text-xl font-black italic tracking-tight text-white">CARRINHO</h2>
                                <span className="bg-[#6d28d9] text-white text-xs font-bold px-2 py-1 rounded-full">
                                    {items.length}
                                </span>
                            </div>
                            <button
                                onClick={() => setIsCartOpen(false)}
                                className="text-zinc-400 hover:text-white transition-colors p-2 hover:bg-zinc-800 rounded-full cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Items */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {items.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center">
                                    <ShoppingBag className="w-16 h-16 text-zinc-700 mb-4" />
                                    <p className="text-zinc-500 text-sm uppercase tracking-widest mb-2">Carrinho vazio</p>
                                    <p className="text-zinc-600 text-xs">Adicione produtos para continuar</p>
                                </div>
                            ) : (
                                items.map((item, index) => (
                                    <CartItemCard
                                        key={`${item.productId}-${item.size}-${item.color}-${index}`}
                                        item={item}
                                        onRemove={() => removeItem(item.productId, item.size, item.color)}
                                        onUpdateQuantity={(qty) => updateQuantity(item.productId, qty, item.size, item.color)}
                                    />
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="p-6 border-t border-zinc-800 space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-zinc-400 uppercase text-xs tracking-widest">Subtotal</span>
                                    <span className="text-2xl font-black text-white">{formatCurrency(totalPrice)}</span>
                                </div>
                                <Link
                                    href="/checkout"
                                    onClick={() => setIsCartOpen(false)}
                                    className="block w-full bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-black uppercase tracking-widest py-4 text-center text-sm transition-all hover:scale-[1.02] cursor-pointer"
                                >
                                    Finalizar Compra
                                </Link>
                                <button
                                    onClick={() => setIsCartOpen(false)}
                                    className="w-full text-zinc-500 hover:text-white text-xs uppercase tracking-widest py-2 transition-colors cursor-pointer"
                                >
                                    Continuar Comprando
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

function CartItemCard({
    item,
    onRemove,
    onUpdateQuantity
}: {
    item: CartItem;
    onRemove: () => void;
    onUpdateQuantity: (qty: number) => void;
}) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="flex gap-4 bg-zinc-800/50 p-4 rounded-lg border border-zinc-800"
        >
            {/* Image */}
            <div className="relative w-20 h-20 bg-zinc-700 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
                <h3 className="text-white font-bold text-sm truncate">{item.name}</h3>
                <div className="flex gap-2 mt-1">
                    {item.size && (
                        <span className="text-[10px] bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded uppercase">
                            {item.size}
                        </span>
                    )}
                    {item.color && (
                        <span className="text-[10px] bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded uppercase">
                            {item.color}
                        </span>
                    )}
                </div>
                <p className="text-[#6d28d9] font-mono font-bold mt-2">{formatCurrency(item.price)}</p>
            </div>

            {/* Quantity & Remove */}
            <div className="flex flex-col items-end justify-between">
                <button
                    onClick={onRemove}
                    className="text-zinc-500 hover:text-red-500 transition-colors p-1 cursor-pointer"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1 bg-zinc-800 rounded">
                    <button
                        onClick={() => onUpdateQuantity(item.quantity - 1)}
                        className="p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-white text-xs font-mono w-6 text-center">{item.quantity}</span>
                    <button
                        onClick={() => onUpdateQuantity(item.quantity + 1)}
                        className="p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <Plus className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
