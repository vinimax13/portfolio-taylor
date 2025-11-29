"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RecoverPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/recover", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Erro ao enviar email");
                return;
            }

            setSuccess(true);
        } catch (_err) {
            setError("Erro ao conectar ao servidor");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-black text-white">
            {/* Left side - Image */}
            <div className="relative hidden w-1/2 lg:block">
                <Image
                    src="/images/image-1.jpg"
                    alt="Modelo Nitro Repacks"
                    fill
                    className="object-cover grayscale"
                    priority
                />
                <div className="absolute inset-0 bg-black/40" />
                <div className="absolute bottom-12 left-12 text-white">
                    <p className="text-sm font-semibold uppercase tracking-[0.4em] text-white/80">Nitro Repacks</p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight">Recuperação de conta.</h1>
                </div>
            </div>

            {/* Right side - Form */}
            <div className="flex w-full flex-col justify-center px-8 lg:w-1/2 lg:px-24">
                <div className="mb-8">
                    <Link
                        href="/login"
                        className="inline-flex items-center text-sm text-gray-400 transition-colors hover:text-white"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Voltar para login
                    </Link>
                </div>

                <div className="mx-auto w-full max-w-sm">
                    <div className="mb-8 text-center lg:text-left">
                        <h2 className="text-2xl font-bold tracking-tight text-white">Esqueceu sua senha?</h2>
                        <p className="mt-2 text-sm text-gray-400">
                            Digite seu email e enviaremos as instruções para redefinir sua senha.
                        </p>
                    </div>

                    {success ? (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/20 text-green-400">
                                <CheckCircle2 className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-white">Email enviado!</h3>
                            <p className="mb-6 text-sm text-gray-400">
                                Verifique sua caixa de entrada (e spam) para encontrar o link de recuperação.
                            </p>
                            <Button
                                asChild
                                className="h-11 w-full rounded-full bg-white text-sm font-semibold uppercase tracking-widest text-black transition-transform hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Link href="/login">Voltar para login</Link>
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {error && (
                                <div className="rounded-lg bg-red-900/50 p-3 text-sm text-red-200 border border-red-900">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Email cadastrado
                                </label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="h-11 rounded-lg border-transparent bg-white px-4 text-black placeholder:text-gray-500 focus:border-white focus:bg-white focus:ring-white"
                                    placeholder="seu@email.com"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="h-11 w-full rounded-full bg-white text-sm font-semibold uppercase tracking-widest text-black transition-transform hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {loading ? "Enviando..." : "Enviar instruções"}
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
