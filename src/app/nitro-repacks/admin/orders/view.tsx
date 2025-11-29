"use client";

import React from "react";
import { Search, Filter, Download, Eye, Package, XCircle, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type Order = {
  id: string;
  stripeSessionId: string;
  customerName: string;
  customerEmail: string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  items: Array<{
    id: string;
    name: string;
    description?: string | null;
    quantity: number;
    price: number;
    image?: string | null;
  }>;
};

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  COMPLETED: {
    label: "Concluído",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle,
  },
  PROCESSING: {
    label: "Processando",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: Package,
  },
  PENDING: {
    label: "Pendente",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Package,
  },
  CANCELLED: {
    label: "Cancelado",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: XCircle,
  },
};

const paymentStatusConfig: Record<string, { label: string; color: string }> = {
  PAID: {
    label: "Pago",
    color: "bg-green-100 text-green-800",
  },
  PENDING: {
    label: "Pendente",
    color: "bg-yellow-100 text-yellow-800",
  },
  FAILED: {
    label: "Falhou",
    color: "bg-red-100 text-red-800",
  },
  REFUNDED: {
    label: "Reembolsado",
    color: "bg-gray-100 text-gray-800",
  },
};

type OrdersViewProps = {
  initialOrders: Order[];
};

export default function OrdersView({ initialOrders }: OrdersViewProps) {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);

  const filteredOrders = React.useMemo(() => {
    return initialOrders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [initialOrders, searchTerm, statusFilter]);

  const stats = {
    total: initialOrders.length,
    completed: initialOrders.filter((o) => o.status === "COMPLETED").length,
    processing: initialOrders.filter((o) => o.status === "PROCESSING").length,
    pending: initialOrders.filter((o) => o.status === "PENDING").length,
    cancelled: initialOrders.filter((o) => o.status === "CANCELLED").length,
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(dateString));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie e acompanhe todos os pedidos dos clientes
          </p>
        </div>
        <Button className="bg-slate-900 text-white hover:bg-slate-800">
          <Download className="mr-2 h-4 w-4" />
          Exportar
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Total de Pedidos</div>
            <div className="text-2xl font-bold mt-2">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Concluídos</div>
            <div className="text-2xl font-bold mt-2 text-green-600">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Processando</div>
            <div className="text-2xl font-bold mt-2 text-blue-600">{stats.processing}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Pendentes</div>
            <div className="text-2xl font-bold mt-2 text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-muted-foreground">Cancelados</div>
            <div className="text-2xl font-bold mt-2 text-red-600">{stats.cancelled}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                type="text"
                placeholder="Buscar por ID, nome do cliente ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Todos os Status" />
                </SelectTrigger>
                <SelectContent position="popper" sideOffset={4}>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="COMPLETED">Concluído</SelectItem>
                  <SelectItem value="PROCESSING">Processando</SelectItem>
                  <SelectItem value="PENDING">Pendente</SelectItem>
                  <SelectItem value="CANCELLED">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <div className="rounded-md border border-gray-200 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead>ID do Pedido</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Package className="h-12 w-12 text-gray-300" />
                    <p className="text-sm text-muted-foreground">Nenhum pedido encontrado</p>
                    <p className="text-xs text-muted-foreground">
                      Os pedidos aparecerão aqui quando os clientes fizerem compras
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const StatusIcon = statusConfig[order.status]?.icon || Package;
                return (
                  <TableRow key={order.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="text-sm font-medium text-gray-900">{order.id.substring(0, 8)}</div>
                      <div className="text-xs text-muted-foreground">{order.stripeSessionId.substring(0, 20)}...</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                      <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-900">{order.items.length} item(s)</div>
                      <div className="text-xs text-muted-foreground">
                        {order.items[0]?.name}
                        {order.items.length > 1 && ` +${order.items.length - 1} more`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(order.total)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`font-normal ${statusConfig[order.status]?.color || "bg-gray-100 text-gray-800"
                          }`}
                      >
                        <StatusIcon className="mr-1 h-3 w-3" />
                        {statusConfig[order.status]?.label || order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`font-normal ${paymentStatusConfig[order.paymentStatus]?.color || "bg-gray-100 text-gray-800"
                          }`}
                      >
                        {paymentStatusConfig[order.paymentStatus]?.label || order.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                      >
                        <Eye className="mr-1 h-4 w-4" />
                        Ver
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Detalhes do Pedido</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 space-y-6">
              {/* Order Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Informações do Pedido</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500">ID do Pedido</div>
                    <div className="text-sm font-medium text-gray-900 mt-1">{selectedOrder.id}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Data</div>
                    <div className="text-sm font-medium text-gray-900 mt-1">{formatDate(selectedOrder.createdAt)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Status</div>
                    <div className="mt-1">
                      <Badge
                        variant="outline"
                        className={`font-normal ${statusConfig[selectedOrder.status]?.color}`}
                      >
                        {statusConfig[selectedOrder.status]?.label}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Status do Pagamento</div>
                    <div className="mt-1">
                      <Badge
                        variant="outline"
                        className={`font-normal ${paymentStatusConfig[selectedOrder.paymentStatus]?.color}`}
                      >
                        {paymentStatusConfig[selectedOrder.paymentStatus]?.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Cliente</h3>
                <div className="rounded-lg border p-4">
                  <div className="text-sm font-medium text-gray-900">{selectedOrder.customerName}</div>
                  <div className="text-sm text-gray-500 mt-1">{selectedOrder.customerEmail}</div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Itens</h3>
                <div className="rounded-lg border divide-y">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="p-4 flex items-center justify-between">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">{item.name}</div>
                        {item.description && (
                          <div className="text-xs text-gray-500 mt-1">{item.description}</div>
                        )}
                        <div className="text-xs text-gray-500 mt-1">Quantidade: {item.quantity}</div>
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between border-t pt-4">
                <div className="text-base font-semibold text-gray-900">Total</div>
                <div className="text-base font-semibold text-gray-900">
                  {formatCurrency(selectedOrder.total)}
                </div>
              </div>

              {/* Stripe Session */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Stripe Session ID</h3>
                <div className="rounded-lg border p-3 bg-gray-50">
                  <code className="text-xs text-gray-600 break-all">{selectedOrder.stripeSessionId}</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
