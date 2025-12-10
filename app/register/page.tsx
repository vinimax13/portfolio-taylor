'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Lock, User, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { NitroLogo } from '@/components/layout/Navbar';

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [registerImage, setRegisterImage] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    useEffect(() => {
        // Fetch register image from hero settings
        fetch('/api/hero')
            .then(res => res.json())
            .then(data => {
                if (data.registerImage) {
                    setRegisterImage(data.registerImage);
                } else {
                    setRegisterImage("https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1887&auto=format&fit=crop");
                }
            })
            .catch(err => {
                console.error(err);
                setRegisterImage("https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1887&auto=format&fit=crop");
            });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error("As senhas não coincidem.");
            return;
        }

        if (formData.password.length < 6) {
            toast.error("A senha deve ter pelo menos 6 caracteres.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (response.ok) {
                toast.success("Conta criada com sucesso!");
                router.push('/login');
            } else {
                toast.error(data.error || "Erro ao criar conta");
            }
        } catch (error) {
            console.error(error);
            toast.error("Erro ao conectar com servidor");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen flex bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white overflow-hidden">
            {/* Image Section - Hidden on mobile */}
            <div className="hidden lg:block w-1/2 h-full relative overflow-hidden bg-zinc-900">
                <div className="absolute inset-0 bg-black/30 z-10" />
                {registerImage && (
                    <img
                        src={registerImage}
                        alt="Register Cover"
                        className="w-full h-full object-cover animate-in fade-in duration-700"
                    />
                )}
                <div className="absolute bottom-12 left-12 z-20">
                    <h2 className="text-4xl font-black italic tracking-tighter text-white mb-2">JUNTE-SE AO CLUBE</h2>
                    <p className="text-zinc-300 font-light tracking-widest uppercase text-sm">Crie sua conta e tenha acesso a drops exclusivos.</p>
                </div>
            </div>

            {/* Form Section */}
            <div className="w-full lg:w-1/2 h-full overflow-y-auto">
                <div className="min-h-full flex flex-col items-center justify-center p-8 relative">
                    <Link href="/nitro-repack" className="absolute top-8 left-8 text-zinc-500 hover:text-white transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                        <ArrowLeft className="w-4 h-4" /> Voltar para Loja
                    </Link>

                    <div className="w-full max-w-md space-y-8">
                        <div className="text-center flex flex-col items-center">
                            <div className="mb-6 scale-75 origin-center">
                                <NitroLogo />
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-white">Crie sua conta</h1>
                            <p className="text-zinc-500 text-sm mt-2">Preencha seus dados para começar</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Nome Completo</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9] transition-colors rounded-sm"
                                        placeholder="Seu nome"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9] transition-colors rounded-sm"
                                        placeholder="seu@email.com"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Senha</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    <input
                                        type="password"
                                        required
                                        className="w-full bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9] transition-colors rounded-sm"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Confirmar Senha</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                    <input
                                        type="password"
                                        required
                                        className="w-full bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9] transition-colors rounded-sm"
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-bold uppercase tracking-widest py-4 text-sm transition-all hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Criar Conta'}
                            </button>
                        </form>

                        <div className="text-center text-sm text-zinc-500">
                            Já tem uma conta?{' '}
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

