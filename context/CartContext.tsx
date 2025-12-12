'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Product } from '@/app/data';
import { toast } from 'sonner';

export interface CartItem extends Product {
    quantity: number;
    selectedSize?: string;
    selectedColor?: string;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (product: Product, quantity?: number, size?: string, color?: string) => void;
    removeFromCart: (index: number) => void;
    updateQuantity: (index: number, quantity: number) => void;
    clearCart: () => void;
    getTotal: () => number;
    getItemCount: () => number;
    isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'nitro-repacks-cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isHydrated, setIsHydrated] = useState(false);

    // Load cart from localStorage on mount
    useEffect(() => {
        try {
            const savedCart = localStorage.getItem(CART_STORAGE_KEY);
            if (savedCart) {
                setCart(JSON.parse(savedCart));
            }
        } catch (error) {
            console.error('Failed to load cart from localStorage:', error);
        } finally {
            setIsHydrated(true);
        }
    }, []);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        if (isHydrated) {
            try {
                localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
            } catch (error) {
                console.error('Failed to save cart to localStorage:', error);
            }
        }
    }, [cart, isHydrated]);

    const addToCart = useCallback((product: Product, quantity: number = 1, size?: string, color?: string) => {
        setCart((prevCart) => {
            // Check if product already exists in cart with same size/color
            const existingIndex = prevCart.findIndex(
                (item) =>
                    item.id === product.id &&
                    item.selectedSize === size &&
                    item.selectedColor === color
            );

            if (existingIndex >= 0) {
                // Update quantity of existing item
                const newCart = [...prevCart];
                newCart[existingIndex].quantity += quantity;
                toast.success(`${product.name} atualizado no carrinho!`, {
                    description: `Quantidade: ${newCart[existingIndex].quantity}`,
                });
                return newCart;
            } else {
                // Add new item
                const newItem: CartItem = {
                    ...product,
                    quantity,
                    selectedSize: size,
                    selectedColor: color,
                };
                toast.success(`${product.name} adicionado ao carrinho!`, {
                    description: `${quantity}x ${size || ''} ${color || ''}`.trim(),
                    action: {
                        label: 'Ver Carrinho',
                        onClick: () => {
                            // This will be handled by the component that uses the context
                        },
                    },
                });
                return [...prevCart, newItem];
            }
        });
    }, []);

    const removeFromCart = useCallback((index: number) => {
        setCart((prevCart) => {
            const newCart = [...prevCart];
            const removedItem = newCart[index];
            newCart.splice(index, 1);
            toast.success(`${removedItem.name} removido do carrinho`);
            return newCart;
        });
    }, []);

    const updateQuantity = useCallback((index: number, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(index);
            return;
        }
        setCart((prevCart) => {
            const newCart = [...prevCart];
            newCart[index].quantity = quantity;
            return newCart;
        });
    }, [removeFromCart]);

    const clearCart = useCallback(() => {
        setCart([]);
        localStorage.removeItem(CART_STORAGE_KEY);
    }, []);

    const getTotal = useCallback(() => {
        return cart.reduce((total, item) => total + item.price * item.quantity, 0);
    }, [cart]);

    const getItemCount = useCallback(() => {
        return cart.reduce((count, item) => count + item.quantity, 0);
    }, [cart]);

    const isInCart = useCallback((productId: string) => {
        return cart.some((item) => item.id === productId);
    }, [cart]);

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                getTotal,
                getItemCount,
                isInCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
