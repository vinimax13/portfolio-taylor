"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";

interface Props {
  params: Promise<{ orderId: string }>;
}

export default function ReturnRequestPage({ params }: Props) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [refundMethod, setRefundMethod] = useState("PIX");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/customer/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: resolvedParams.orderId,
          reason,
          refundMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Erro ao criar solicitação");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/meus-pedidos");
      }, 2000);
    } catch (_err) {
      setError("Erro ao conectar ao servidor");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container mx-auto max-w-2xl py-12 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
              <svg
                className="size-8 text-green-600 dark:text-green-300"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-2">Solicitação Enviada!</h2>
            <p className="text-muted-foreground mb-6">
              Sua solicitação de devolução foi enviada com sucesso. Nossa equipe irá analisá-la em breve.
            </p>
            <p className="text-sm text-muted-foreground">
              Redirecionando para Meus Pedidos...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <Link href="/meus-pedidos" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="size-4" />
        Voltar para Meus Pedidos
      </Link>

      <Card>
        <CardHeader>
          <h1 className="text-2xl font-bold">Solicitar Devolução</h1>
          <p className="text-sm text-muted-foreground">
            Pedido: <span className="font-mono">#{resolvedParams.orderId.slice(0, 8)}</span>
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                <AlertCircle className="inline size-4 mr-2" />
                {error}
              </div>
            )}

            <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-800 dark:bg-blue-950 dark:text-blue-200">
              <p className="font-medium mb-1">Política de Devolução</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Você tem até 7 dias após o recebimento para solicitar a devolução</li>
                <li>O produto deve estar em perfeitas condições, sem uso e com embalagem original</li>
                <li>Nossa equipe analisará sua solicitação em até 48 horas</li>
                <li>Após aprovação, enviaremos instruções para devolução do produto</li>
              </ul>
            </div>

            <div className="space-y-2">
              <label htmlFor="reason" className="text-sm font-medium">
                Motivo da Devolução *
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                rows={5}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                placeholder="Descreva o motivo da devolução (ex: produto com defeito, arrependimento, tamanho incorreto, etc.)"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Método de Reembolso *</label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="refundMethod"
                    value="PIX"
                    checked={refundMethod === "PIX"}
                    onChange={(e) => setRefundMethod(e.target.value)}
                    className="size-4"
                  />
                  <span className="text-sm">PIX (mais rápido)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="refundMethod"
                    value="CREDIT_CARD"
                    checked={refundMethod === "CREDIT_CARD"}
                    onChange={(e) => setRefundMethod(e.target.value)}
                    className="size-4"
                  />
                  <span className="text-sm">Estorno no Cartão de Crédito</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="refundMethod"
                    value="STORE_CREDIT"
                    checked={refundMethod === "STORE_CREDIT"}
                    onChange={(e) => setRefundMethod(e.target.value)}
                    className="size-4"
                  />
                  <span className="text-sm">Crédito na Loja</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3">
              <Link href="/meus-pedidos" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? "Enviando..." : "Enviar Solicitação"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
