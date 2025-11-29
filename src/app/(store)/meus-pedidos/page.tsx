"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Package,
  FileText,
  Download,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import StorefrontChrome from "../../nitro-repacks/StorefrontChrome";

interface Order {
  id: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  currency: string;
  createdAt: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
    image: string | null;
  }>;
  invoice: {
    id: string;
    status: string;
    invoiceNumber: string | null;
    invoiceUrl: string | null;
    issuedAt: string | null;
  } | null;
  returns: Array<{
    id: string;
    status: string;
    reason: string;
    refundAmount: number;
    createdAt: string;
  }>;
}

interface Customer {
  id: string;
  name: string;
  email: string;
}

export default function MyOrdersPage() {
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current customer
        const customerRes = await fetch("/api/auth/me");
        if (!customerRes.ok) {
          router.push("/login");
          return;
        }
        const customerData = await customerRes.json();
        setCustomer(customerData.customer);

        // Get orders
        const ordersRes = await fetch("/api/customer/orders");
        const ordersData = await ordersRes.json();
        setOrders(ordersData.orders || []);
      } catch (_err) {
        setError("Erro ao carregar dados");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: LucideIcon }> = {
      PENDING: { variant: "outline", icon: Clock },
      PROCESSING: { variant: "default", icon: Package },
      COMPLETED: { variant: "secondary", icon: CheckCircle2 },
      CANCELLED: { variant: "destructive", icon: XCircle },
    };

    const config = variants[status] || variants.PENDING;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="size-3" />
        {status === "PENDING" && "Pendente"}
        {status === "PROCESSING" && "Processando"}
        {status === "COMPLETED" && "Concluído"}
        {status === "CANCELLED" && "Cancelado"}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    return (
      <Badge
        variant={status === "PAID" ? "secondary" : status === "FAILED" ? "destructive" : "outline"}
      >
        {status === "PAID" && "Pago"}
        {status === "PENDING" && "Pendente"}
        {status === "FAILED" && "Falhou"}
        {status === "REFUNDED" && "Reembolsado"}
      </Badge>
    );
  };

  if (loading) {
    return (
      <StorefrontChrome>
        <div className="container mx-auto max-w-4xl py-12 px-4">
          <div className="flex items-center justify-center p-8">
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </StorefrontChrome>
    );
  }

  if (error) {
    return (
      <StorefrontChrome>
        <div className="container mx-auto max-w-4xl py-12 px-4">
          <div className="rounded-md bg-red-50 p-4 text-red-800">
            <AlertCircle className="inline size-5 mr-2" />
            {error}
          </div>
        </div>
      </StorefrontChrome>
    );
  }

  return (
    <StorefrontChrome>
      <div className="container mx-auto max-w-4xl py-12 px-4">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Meus Pedidos</h1>
            <p className="text-muted-foreground">Olá, {customer?.name}!</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="size-4" />
            Sair
          </Button>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="mx-auto size-12 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Nenhum pedido encontrado</h2>
              <p className="text-muted-foreground mb-6">
                Você ainda não fez nenhum pedido conosco.
              </p>
              <Link href="/nitro-repacks">
                <Button>Começar a Comprar</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-muted-foreground">
                          #{order.id.slice(0, 8)}
                        </span>
                        {getStatusBadge(order.status)}
                        {getPaymentStatusBadge(order.paymentStatus)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(order.createdAt), "PPP 'às' HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="text-2xl font-bold">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: order.currency,
                        }).format(order.total)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {order.paymentMethod === "STRIPE" ? "Cartão" : "PIX"}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Order Items */}
                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        {item.image && (
                          <div className="relative size-16 flex-shrink-0 overflow-hidden rounded-md border">
                            <Image
                              src={item.image || "/placeholder.png"}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            Quantidade: {item.quantity} × R$ {item.price.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Invoice */}
                  {order.invoice && (
                    <div className="rounded-lg border bg-blue-50 p-4 dark:bg-blue-950">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="size-5 text-blue-600 dark:text-blue-400" />
                          <div>
                            <p className="font-medium text-blue-900 dark:text-blue-100">
                              Nota Fiscal
                            </p>
                            {order.invoice.invoiceNumber && (
                              <p className="text-sm text-blue-700 dark:text-blue-300">
                                NF-e: {order.invoice.invoiceNumber}
                              </p>
                            )}
                          </div>
                        </div>
                        {order.invoice.invoiceUrl && (
                          <a href={order.invoice.invoiceUrl} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="gap-2">
                              <Download className="size-4" />
                              Baixar PDF
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Returns */}
                  {order.returns.length > 0 && (
                    <div className="rounded-lg border bg-amber-50 p-4 dark:bg-amber-950">
                      <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-2">
                        Solicitações de Devolução
                      </h4>
                      {order.returns.map((returnItem) => (
                        <div key={returnItem.id} className="text-sm text-amber-800 dark:text-amber-200">
                          <Badge variant="outline" className="mb-1">
                            {returnItem.status}
                          </Badge>
                          <p>{returnItem.reason}</p>
                          <p className="text-xs text-amber-600 dark:text-amber-400">
                            Solicitado em {format(new Date(returnItem.createdAt), "PPP", { locale: ptBR })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  {order.paymentStatus === "PAID" && order.status !== "CANCELLED" && !order.returns.some(r => r.status === "PENDING") && (
                    <div className="flex gap-2">
                      <Link href={`/devolucao/${order.id}`}>
                        <Button variant="outline" size="sm">
                          Solicitar Devolução
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StorefrontChrome>
  );
}
