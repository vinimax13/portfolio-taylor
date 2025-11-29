"use client";

import Link from "next/link";
import {
    TrendingUp,
    Users,
    ShoppingBag,
    DollarSign,
    ArrowUp,
    ArrowDown,
    Package,
    AlertCircle,
    Calendar,
} from "lucide-react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type DashboardProps = {
    kpiData: {
        label: string;
        value: string;
        delta: string;
        trend: "up" | "down";
        color: string;
        iconName: string;
    }[];
    revenueData: {
        name: string;
        value: number;
    }[];
    recentOrders: {
        id: string;
        customer: string;
        total: string;
        status: string;
        date: string;
        color: string;
    }[];
    stockAlerts: {
        name: string;
        stock: number;
        image: string;
        sku: string;
    }[];
};

const ICON_MAP: Record<string, any> = {
    DollarSign,
    ShoppingBag,
    TrendingUp,
    Users,
};

function KpiCard({ label, value, delta, trend, iconName, color }: { label: string; value: string; delta: string; trend: "up" | "down", iconName: string, color: string }) {
    const up = trend === "up";
    const Icon = ICON_MAP[iconName] || DollarSign;

    return (
        <Card className="flex flex-col gap-6 py-6 border-gray-200 shadow-sm">
            <CardHeader className="space-y-1 p-0 px-6">
                <div className="flex items-center justify-between">
                    <div className="text-muted-foreground text-sm font-medium">{label}</div>
                    <div className={`rounded-lg p-2 bg-gray-50`}>
                        <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                </div>
                <div className="font-display text-2xl font-bold text-gray-900 lg:text-3xl">{value}</div>
                <div className="flex items-center text-xs">
                    {up ? (
                        <ArrowUp className="mr-1 size-3 text-emerald-500" />
                    ) : (
                        <ArrowDown className="mr-1 size-3 text-red-500" />
                    )}
                    <span className={`font-medium ${up ? "text-emerald-500" : "text-red-500"}`}>{delta}</span>
                    <span className="text-muted-foreground ml-1">vs mês anterior</span>
                </div>
            </CardHeader>
        </Card>
    );
}

export default function DashboardView({ kpiData, revenueData, recentOrders, stockAlerts }: DashboardProps) {
    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h1>
                    <p className="text-sm text-muted-foreground">Resumo das vendas, pedidos e desempenho.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="border-gray-200">
                        <Calendar className="mr-2 size-4" /> Hoje
                    </Button>
                    <Link href="/nitro-repacks/admin/products/new">
                        <Button className="bg-black text-white hover:bg-gray-800">
                            <Package className="mr-2 size-4" /> Novo Produto
                        </Button>
                    </Link>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {kpiData.map((kpi) => (
                    <KpiCard
                        key={kpi.label}
                        label={kpi.label}
                        value={kpi.value}
                        delta={kpi.delta}
                        trend={kpi.trend}
                        iconName={kpi.iconName}
                        color={kpi.color}
                    />
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid gap-4 lg:grid-cols-3">
                {/* Revenue Chart */}
                <Card className="p-6 border-gray-200 shadow-sm lg:col-span-2">
                    <div className="mb-6">
                        <h3 className="text-base font-semibold text-gray-900">Receita Semanal</h3>
                        <p className="text-sm text-muted-foreground">Acompanhamento diário</p>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#000000" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#000000" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#6b7280' }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#6b7280' }}
                                    tickFormatter={(value) => `R$${value}`}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#000000"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Stock Alerts */}
                <Card className="p-6 border-gray-200 shadow-sm">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-semibold text-gray-900">Estoque Baixo</h3>
                            <p className="text-sm text-muted-foreground">Itens precisando de atenção</p>
                        </div>
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                    </div>
                    <div className="space-y-4">
                        {stockAlerts.length === 0 ? (
                            <div className="text-sm text-muted-foreground">Nenhum alerta de estoque.</div>
                        ) : (
                            stockAlerts.map((item, i) => (
                                <div key={i} className="flex items-center justify-between rounded-lg border border-gray-100 p-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gray-100">
                                            <Package className="h-5 w-5 text-gray-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{item.name}</p>
                                            <p className="text-xs text-gray-500">SKU: {item.sku}</p>
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                                        {item.stock} un
                                    </Badge>
                                </div>
                            ))
                        )}
                    </div>
                    <Link href="/nitro-repacks/admin/products">
                        <Button variant="outline" className="mt-6 w-full border-gray-200 text-gray-600">
                            Ver Inventário Completo
                        </Button>
                    </Link>
                </Card>
            </div>

            {/* Recent Orders */}
            <Card className="p-0 border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <div className="text-base font-semibold text-gray-900">Pedidos Recentes</div>
                        <div className="text-sm text-gray-500">Últimas transações realizadas</div>
                    </div>
                    <Link href="/nitro-repacks/admin/orders">
                        <Button variant="outline" size="sm" className="border-gray-200">
                            Ver Todos
                        </Button>
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-gray-50/50">
                            <TableRow className="hover:bg-transparent border-gray-100">
                                <TableHead className="font-medium text-gray-500">Pedido</TableHead>
                                <TableHead className="font-medium text-gray-500">Cliente</TableHead>
                                <TableHead className="font-medium text-gray-500">Data</TableHead>
                                <TableHead className="font-medium text-gray-500">Status</TableHead>
                                <TableHead className="text-right font-medium text-gray-500">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground h-24">
                                        Nenhum pedido recente.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                recentOrders.map((order) => (
                                    <TableRow key={order.id} className="hover:bg-gray-50/50 border-gray-100">
                                        <TableCell className="font-medium text-gray-900">{order.id}</TableCell>
                                        <TableCell className="text-gray-600">{order.customer}</TableCell>
                                        <TableCell className="text-gray-500">{order.date}</TableCell>
                                        <TableCell>
                                            <Badge className={`capitalize shadow-none hover:bg-opacity-80 ${order.color} border-0`}>
                                                {order.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-medium text-gray-900">{order.total}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </div>
    );
}
