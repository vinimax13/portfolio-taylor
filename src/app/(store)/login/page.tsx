"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStoreConfig } from "@/app/nitro-repacks/admin/actions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bgImage, setBgImage] = useState("/images/image-1.jpg");

  useEffect(() => {
    getStoreConfig().then(config => {
      if (config?.loginImage) {
        setBgImage(config.loginImage);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Erro ao fazer login");
        return;
      }

      // Redirect to nitro repacks page
      router.push("/nitro-repacks");
      router.refresh();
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
          src={bgImage}
          alt="Modelo Nitro Repacks"
          fill
          className="object-cover grayscale"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-12 left-12 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-white/80">Nitro Repacks</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">Bem-vindo de volta.</h1>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex w-full flex-col justify-center px-8 lg:w-1/2 lg:px-24">
        <div className="mb-8">
          <Link
            href="/nitro-repacks"
            className="inline-flex items-center text-sm text-gray-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para a loja
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-white">Acesse sua conta</h2>
            <p className="mt-2 text-sm text-gray-400">
              Entre com seus dados para gerenciar seus pedidos.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-lg bg-red-900/50 p-3 text-sm text-red-200 border border-red-900">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Email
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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Senha
                </label>
                <Link
                  href="/recuperar-senha"
                  className="text-xs text-gray-400 hover:text-white hover:underline"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-11 rounded-lg border-transparent bg-white px-4 pr-10 text-black placeholder:text-gray-500 focus:border-white focus:bg-white focus:ring-white"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-0 flex h-full items-center px-3 text-gray-500 hover:text-black"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-md bg-white text-sm font-semibold uppercase tracking-widest text-black transition-transform hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-400">
            Não tem uma conta?{" "}
            <Link href="/registro" className="font-semibold text-white hover:underline">
              Criar conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
