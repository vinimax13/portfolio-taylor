'use client';

import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

interface WishlistButtonProps {
    productId: string;
    className?: string;
}

export default function WishlistButton({ productId, className = '' }: WishlistButtonProps) {
    const { user } = useAuth();
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            checkWishlistStatus();
        }
    }, [user, productId]);

    const checkWishlistStatus = async () => {
        if (!user) return;
        try {
            const res = await fetch(`/api/wishlist?userId=${user.id}`);
            const wishlist = await res.json();
            setIsInWishlist(wishlist.some((item: any) => item.productId === productId));
        } catch (error) {
            console.error('Error checking wishlist:', error);
        }
    };

    const toggleWishlist = async () => {
        if (!user) {
            toast.error('Faça login para adicionar aos favoritos');
            return;
        }

        setIsLoading(true);
        try {
            if (isInWishlist) {
                await fetch(`/api/wishlist?userId=${user.id}&productId=${productId}`, {
                    method: 'DELETE',
                });
                setIsInWishlist(false);
                toast.success('Removido dos favoritos');
            } else {
                await fetch('/api/wishlist', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: user.id,
                        productId,
                    }),
                });
                setIsInWishlist(true);
                toast.success('Adicionado aos favoritos');
            }
        } catch (error) {
            console.error('Error toggling wishlist:', error);
            toast.error('Erro ao atualizar favoritos');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleWishlist}
            disabled={isLoading}
            className={`${className} ${isInWishlist ? 'text-red-500' : 'text-zinc-500 hover:text-red-500'} transition-colors disabled:opacity-50`}
        >
            <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
        </motion.button>
    );
}

