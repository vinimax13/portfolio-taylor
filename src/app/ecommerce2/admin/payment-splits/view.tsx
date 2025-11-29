"use client";

import { useEffect, useState } from "react";
import {
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface PaymentSplit {
  id: string;
  amount: number;
  percentage: number;
  status: string;
  distributedAt: string | null;
  createdAt: string;
  order: {
    id: string;
    customerName: string;
    total: number;
    currency: string;
    status: string;
    paymentStatus: string;
    createdAt: string;
  };
}

interface PayeeStats {
  id: string;
  name: string;
  email: string;
  percentage: number;
  pixKey: string | null;
  totalEarnings: number;
  pendingEarnings: number;
  distributedEarnings: number;
  totalOrders: number;
  paidOrders: number;
  recentSplits: PaymentSplit[];
}

interface ApiResponse {
  payees: PayeeStats[];
  overall: {
    totalPayees: number;
    totalSplits: number;
    totalAmount: number;
    pendingAmount: number;
    distributedAmount: number;
  };
}

export default function PaymentSplitsView() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/payment-splits');
        if (!response.ok) {
          throw new Error('Failed to fetch payment splits');
        }
        const jsonData = await response.json();
        setData(jsonData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="@container/main xl:group-data-[theme-content-layout=centered]/layout:container xl:group-data-[theme-content-layout=centered]/layout:mx-auto space-y-4">
        <div className="flex items-center justify-center p-8">
          <p className="text-muted-foreground">Carregando divisões de pagamento...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="@container/main xl:group-data-[theme-content-layout=centered]/layout:container xl:group-data-[theme-content-layout=centered]/layout:mx-auto space-y-4">
        <div className="flex items-center justify-center p-8">
          <p className="text-red-600">Erro ao carregar dados: {error}</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  return (
    <div className="@container/main xl:group-data-[theme-content-layout=centered]/layout:container xl:group-data-[theme-content-layout=centered]/layout:mx-auto space-y-4">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-xl font-bold tracking-tight lg:text-2xl">Divisão de Pagamentos</h1>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1">
            Sistema 30% / 70%
          </Badge>
        </div>
      </header>

      {/* Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
        <Card className="flex flex-col gap-6 py-6">
          <CardHeader className="px-6">
            <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
              <span className="inline-flex size-10 items-center justify-center rounded-md border p-1.5">
                <DollarSign className="size-6" />
              </span>
              Total de Vendas
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="font-display text-3xl">{formatCurrency(data.overall.totalAmount)}</div>
            <div className="text-sm text-muted-foreground">
              {data.overall.totalSplits} pedidos com divisão
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col gap-6 py-6">
          <CardHeader className="px-6">
            <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
              <span className="inline-flex size-10 items-center justify-center rounded-md border p-1.5">
                <Clock className="size-6" />
              </span>
              Valores Pendentes
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="font-display text-3xl text-amber-600">
              {formatCurrency(data.overall.pendingAmount)}
            </div>
            <div className="text-sm text-muted-foreground">Aguardando distribuição</div>
          </CardContent>
        </Card>

        <Card className="flex flex-col gap-6 py-6">
          <CardHeader className="px-6">
            <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
              <span className="inline-flex size-10 items-center justify-center rounded-md border p-1.5">
                <CheckCircle2 className="size-6" />
              </span>
              Valores Distribuídos
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="font-display text-3xl text-green-600">
              {formatCurrency(data.overall.distributedAmount)}
            </div>
            <div className="text-sm text-muted-foreground">Já transferidos</div>
          </CardContent>
        </Card>

        <Card className="flex flex-col gap-6 py-6">
          <CardHeader className="px-6">
            <div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
              <span className="inline-flex size-10 items-center justify-center rounded-md border p-1.5">
                <Users className="size-6" />
              </span>
              Beneficiários Ativos
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="font-display text-3xl">{data.overall.totalPayees}</div>
            <div className="text-sm text-muted-foreground">Recebendo pagamentos</div>
          </CardContent>
        </Card>
      </div>

      {/* Payees breakdown */}
      {data.payees.map((payee) => (
        <Card key={payee.id} className="flex flex-col gap-6 py-6">
          <CardHeader className="px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="size-12">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {payee.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-base font-semibold">{payee.name}</div>
                  <div className="text-sm text-muted-foreground">{payee.email}</div>
                </div>
              </div>
              <Badge className="text-lg px-4 py-1">{payee.percentage}%</Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-lg bg-muted p-4">
                <div className="text-sm text-muted-foreground">Total Acumulado</div>
                <div className="mt-1 text-xl font-bold">{formatCurrency(payee.totalEarnings)}</div>
              </div>
              <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-950">
                <div className="text-sm text-amber-700 dark:text-amber-300">Pendente</div>
                <div className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-400">
                  {formatCurrency(payee.pendingEarnings)}
                </div>
              </div>
              <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
                <div className="text-sm text-green-700 dark:text-green-300">Distribuído</div>
                <div className="mt-1 text-xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(payee.distributedEarnings)}
                </div>
              </div>
              <div className="rounded-lg bg-muted p-4">
                <div className="text-sm text-muted-foreground">Total de Pedidos</div>
                <div className="mt-1 text-xl font-bold">
                  {payee.paidOrders} / {payee.totalOrders}
                </div>
              </div>
            </div>

            {/* PIX Info */}
            {payee.pixKey && (
              <div className="rounded-lg border bg-blue-50 p-4 dark:bg-blue-950">
                <div className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Chave PIX: <code className="ml-2 rounded bg-blue-100 px-2 py-1 dark:bg-blue-900">{payee.pixKey}</code>
                </div>
              </div>
            )}

            {/* Recent splits */}
            {payee.recentSplits.length > 0 && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold">Últimas Divisões</h3>
                  <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-3">
                    Ver todas <ArrowUpRight className="size-4" />
                  </Button>
                </div>
                <div className="relative w-full overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pedido</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Total do Pedido</TableHead>
                        <TableHead>Sua Parte ({payee.percentage}%)</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payee.recentSplits.slice(0, 5).map((split) => (
                        <TableRow key={split.id}>
                          <TableCell className="font-mono text-xs">
                            {split.order.id.slice(0, 8)}...
                          </TableCell>
                          <TableCell>{split.order.customerName}</TableCell>
                          <TableCell>{formatCurrency(split.order.total)}</TableCell>
                          <TableCell className="font-semibold text-green-600">
                            {formatCurrency(split.amount)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                split.status === 'DISTRIBUTED'
                                  ? 'border-green-400 bg-green-50 text-green-700'
                                  : split.status === 'PENDING'
                                  ? 'border-amber-400 bg-amber-50 text-amber-700'
                                  : 'border-red-400 bg-red-50 text-red-700'
                              }
                            >
                              {split.status === 'DISTRIBUTED'
                                ? 'Distribuído'
                                : split.status === 'PENDING'
                                ? 'Pendente'
                                : 'Falhou'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(split.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {payee.recentSplits.length === 0 && (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <p className="text-muted-foreground">Nenhuma divisão de pagamento ainda</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
