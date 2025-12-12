'use client';

import React, { useState, useEffect } from 'react';
import { Star, User, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

interface Review {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    user: {
        id: string;
        name: string | null;
        email: string;
    };
}

interface ProductReviewsProps {
    productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
    const { user } = useAuth();
    const [reviews, setReviews] = useState<Review[]>([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        rating: 5,
        comment: '',
    });

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const res = await fetch(`/api/products/${productId}/reviews`);
            const data = await res.json();
            setReviews(data.reviews || []);
            setAverageRating(data.averageRating || 0);
            setTotalReviews(data.totalReviews || 0);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            toast.error('Faça login para avaliar');
            return;
        }

        try {
            const res = await fetch(`/api/products/${productId}/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    rating: formData.rating,
                    comment: formData.comment || null,
                }),
            });

            if (res.ok) {
                toast.success('Avaliação enviada!');
                setShowForm(false);
                setFormData({ rating: 5, comment: '' });
                fetchReviews();
            } else {
                toast.error('Erro ao enviar avaliação');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            toast.error('Erro de conexão');
        }
    };

    const renderStars = (rating: number, interactive = false, onChange?: (rating: number) => void) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type={interactive ? 'button' : undefined}
                        onClick={interactive && onChange ? () => onChange(star) : undefined}
                        className={interactive ? 'cursor-pointer' : ''}
                    >
                        <Star
                            className={`w-4 h-4 ${
                                star <= rating
                                    ? 'text-yellow-500 fill-current'
                                    : 'text-zinc-600'
                            }`}
                        />
                    </button>
                ))}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    return (
        <div className="mt-12 border-t border-zinc-800 pt-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-2xl font-black italic tracking-tighter mb-2">Avaliações</h3>
                    <div className="flex items-center gap-2">
                        {renderStars(Math.round(averageRating))}
                        <span className="text-zinc-400 text-sm">
                            {averageRating.toFixed(1)} ({totalReviews} {totalReviews === 1 ? 'avaliação' : 'avaliações'})
                        </span>
                    </div>
                </div>
                {user && !showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors"
                    >
                        Avaliar
                    </button>
                )}
            </div>

            {showForm && user && (
                <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleSubmit}
                    className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 mb-8"
                >
                    <div className="mb-4">
                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Avaliação</label>
                        {renderStars(formData.rating, true, (rating) =>
                            setFormData({ ...formData, rating })
                        )}
                    </div>
                    <div className="mb-4">
                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-2">Comentário</label>
                        <textarea
                            value={formData.comment}
                            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none min-h-[100px]"
                            placeholder="Compartilhe sua experiência..."
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-6 py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors"
                        >
                            Enviar
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setFormData({ rating: 5, comment: '' });
                            }}
                            className="bg-transparent border border-zinc-800 text-white px-6 py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors hover:border-zinc-700"
                        >
                            Cancelar
                        </button>
                    </div>
                </motion.form>
            )}

            <div className="space-y-6">
                {reviews.length === 0 ? (
                    <p className="text-zinc-500 text-center py-8">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
                ) : (
                    reviews.map((review) => (
                        <motion.div
                            key={review.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                                        <User className="w-5 h-5 text-zinc-500" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-white">
                                            {review.user.name || review.user.email.split('@')[0]}
                                        </p>
                                        <p className="text-xs text-zinc-500">
                                            {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>
                                </div>
                                {renderStars(review.rating)}
                            </div>
                            {review.comment && (
                                <p className="text-zinc-300 leading-relaxed">{review.comment}</p>
                            )}
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}

