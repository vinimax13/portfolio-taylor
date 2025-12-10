'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { NitroLogo } from '@/components/layout/Navbar';

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [email, setEmail] = useState('');
    const [pageImage, setPageImage] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/hero')
            .then(res => res.json())
            .then(data => {
                if (data.forgotPasswordImage) {
                    setPageImage(data.forgotPasswordImage);
                } else if (data.loginImage) {
                    setPageImage(data.loginImage);
                } else {
                    setPageImage("https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1964&auto=format&fit=crop");
                }
            })
            .catch(err => {
                console.error(err);
                setPageImage("https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1964&auto=format&fit=crop");
            });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (response.ok) {
                setIsSuccess(true);
                toast.success('Email enviado!');
            } else {
                toast.error(data.error || 'Erro ao enviar email');
            }
        } catch (error) {
            console.error(error);
            toast.error('Erro ao conectar com servidor');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen flex bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white overflow-hidden">
            {/* Image Section - Hidden on mobile */}
            <div className="hidden lg:block w-1/2 h-full relative overflow-hidden bg-zinc-900">
                <div className="absolute inset-0 bg-black/30 z-10" />
                {pageImage && (
                    <img
                        src={pageImage}
                        alt="Forgot Password Cover"
                        className="w-full h-full object-cover animate-in fade-in duration-700"
                    />
                )}
                <div className="absolute bottom-12 left-12 z-20">
                    <h2 className="text-4xl font-black italic tracking-tighter text-white mb-2">RECUPERE SUA CONTA</h2>
                    <p className="text-zinc-300 font-light tracking-widest uppercase text-sm">Enviaremos um link para redefinir sua senha.</p>
                </div>
            </div>

            {/* Form Section */}
            <div className="w-full lg:w-1/2 h-full overflow-y-auto">
                <div className="min-h-full flex flex-col items-center justify-center p-8 relative">
                    <Link href="/login" className="absolute top-8 left-8 text-zinc-500 hover:text-white transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                        <ArrowLeft className="w-4 h-4" /> Voltar para Login
                    </Link>

                    <div className="w-full max-w-md space-y-8">
                        <div className="text-center flex flex-col items-center">
                            <div className="mb-6 scale-75 origin-center">
                                <NitroLogo />
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-white">Esqueceu sua senha?</h1>
                            <p className="text-zinc-500 text-sm mt-2">Digite seu email para receber um link de recuperação</p>
                        </div>

                        {isSuccess ? (
                            <div className="space-y-6 text-center">
                                <div className="flex justify-center">
                                    <CheckCircle className="w-16 h-16 text-green-500" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-2">Email enviado!</h2>
                                    <p className="text-zinc-400 text-sm">
                                        Se o email <span className="text-white font-medium">{email}</span> estiver cadastrado, você receberá um link para redefinir sua senha.
                                    </p>
                                </div>
                                <p className="text-zinc-500 text-xs">
                                    Não recebeu? Verifique sua caixa de spam ou{' '}
                                    <button
                                        onClick={() => setIsSuccess(false)}
                                        className="text-[#6d28d9] hover:text-[#8b5cf6] font-bold transition-colors cursor-pointer"
                                    >
                                        tente novamente
                                    </button>
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                        <input
                                            type="email"
                                            required
                                            className="w-full bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9] transition-colors rounded-sm"
                                            placeholder="seu@email.com"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-bold uppercase tracking-widest py-4 text-sm transition-all hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enviar Link'}
                                </button>
                            </form>
                        )}

                        <div className="text-center text-sm text-zinc-500">
                            Lembrou sua senha?{' '}
                            <Link href="/login" className="text-[#6d28d9] hover:text-[#8b5cf6] font-bold transition-colors">
                                Entrar
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
