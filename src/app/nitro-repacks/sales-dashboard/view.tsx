"use client";

import * as React from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Calendar, Download, ArrowUp, ArrowDown, DollarSign, ShoppingBag, TrendingUp, Users, Package } from "lucide-react";
import Link from "next/link";
import RevenueChartCard from "@/components/charts/RevenueChartCard";
import { toast } from "sonner";

// Sample data for 49 days from Apr 3 to May 20
const data = [
  { date: "Apr 03", desktop: 340, mobile: 310 },
  { date: "Apr 04", desktop: 280, mobile: 300 },
  { date: "Apr 05", desktop: 360, mobile: 330 },
  { date: "Apr 06", desktop: 420, mobile: 370 },
  { date: "Apr 07", desktop: 400, mobile: 360 },
  { date: "Apr 08", desktop: 380, mobile: 350 },
  { date: "Apr 09", desktop: 410, mobile: 365 },
  { date: "Apr 10", desktop: 395, mobile: 355 },
  { date: "Apr 11", desktop: 360, mobile: 330 },
  { date: "Apr 12", desktop: 380, mobile: 340 },
  { date: "Apr 13", desktop: 420, mobile: 380 },
  { date: "Apr 14", desktop: 460, mobile: 410 },
  { date: "Apr 15", desktop: 480, mobile: 430 },
  { date: "Apr 16", desktop: 500, mobile: 450 },
  { date: "Apr 17", desktop: 520, mobile: 470 },
  { date: "Apr 18", desktop: 480, mobile: 440 },
  { date: "Apr 19", desktop: 460, mobile: 420 },
  { date: "Apr 20", desktop: 490, mobile: 430 },
  { date: "Apr 21", desktop: 510, mobile: 460 },
  { date: "Apr 22", desktop: 530, mobile: 470 },
  { date: "Apr 23", desktop: 550, mobile: 490 },
  { date: "Apr 24", desktop: 520, mobile: 460 },
  { date: "Apr 25", desktop: 500, mobile: 450 },
  { date: "Apr 26", desktop: 520, mobile: 470 },
  { date: "Apr 27", desktop: 540, mobile: 490 },
  { date: "Apr 28", desktop: 560, mobile: 510 },
  { date: "Apr 29", desktop: 580, mobile: 520 },
  { date: "Apr 30", desktop: 600, mobile: 540 },
  { date: "May 01", desktop: 620, mobile: 560 },
  { date: "May 02", desktop: 640, mobile: 580 },
  { date: "May 03", desktop: 660, mobile: 600 },
  { date: "May 04", desktop: 680, mobile: 620 },
  { date: "May 05", desktop: 700, mobile: 640 },
  { date: "May 06", desktop: 720, mobile: 660 },
  { date: "May 07", desktop: 740, mobile: 680 },
  { date: "May 08", desktop: 760, mobile: 700 },
  { date: "May 09", desktop: 720, mobile: 660 },
  { date: "May 10", desktop: 700, mobile: 640 },
  { date: "May 11", desktop: 680, mobile: 620 },
  { date: "May 12", desktop: 660, mobile: 600 },
  { date: "May 13", desktop: 640, mobile: 580 },
  { date: "May 14", desktop: 620, mobile: 560 },
  { date: "May 15", desktop: 600, mobile: 540 },
  { date: "May 16", desktop: 580, mobile: 520 },
  { date: "May 17", desktop: 560, mobile: 500 },
  { date: "May 18", desktop: 540, mobile: 480 },
  { date: "May 19", desktop: 520, mobile: 460 },
  { date: "May 20", desktop: 500, mobile: 440 },
];

function KpiCard({ label, value, delta, trend, icon: Icon, color }: { label: string; value: string; delta: string; trend: "up" | "down", icon: any, color: string }) {
  const up = trend === "up";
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

export default function SalesDashboardView() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard de Vendas</h1>
          <p className="text-sm text-muted-foreground">Resumo das vendas, pedidos e desempenho.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-gray-200">
            <Calendar className="mr-2 size-4" /> Hoje
          </Button>
          <Button className="bg-black text-white hover:bg-gray-800" onClick={() => toast.info("Exportação em desenvolvimento")}>
            <Download className="mr-2 size-4" /> Exportar
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-8">
        <div className="lg:col-span-4">
          <RevenueChartCard data={data} />
        </div>
        <div className="grid gap-4 lg:col-span-4 sm:grid-cols-2">
          <KpiCard label="Faturamento Total" value="R$ 128.920" delta="+18%" trend="up" icon={DollarSign} color="text-emerald-600" />
          <KpiCard label="Pedidos" value="742" delta="+12%" trend="up" icon={ShoppingBag} color="text-blue-600" />
          <KpiCard label="Ticket Médio" value="R$ 173" delta="-2%" trend="down" icon={TrendingUp} color="text-purple-600" />
          <KpiCard label="Novos Clientes" value="1,203" delta="+24%" trend="up" icon={Users} color="text-orange-600" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 border-gray-200 shadow-sm">
          <div className="pb-4">
            <div className="text-base font-semibold text-gray-900">Produtos Mais Vendidos</div>
            <div className="text-sm text-gray-500">Top produtos da semana</div>
          </div>
          <div className="divide-y divide-gray-100">
            {[
              { name: "Tee Worldwide — P", sold: 402, img: "/images/product-1.jpg" },
              { name: "New Balance 480 — 41", sold: 316, img: "/images/product-2.jpg" },
              { name: "Vans Old Skool — 40", sold: 274, img: "/images/product-3.jpg" },
              { name: "Calça Jeans Wide", sold: 195, img: "/images/product-4.jpg" },
            ].map((p) => (
              <div key={p.name} className="flex items-center gap-3 py-3">
                <div className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center overflow-hidden">
                  <Package className="h-5 w-5 text-gray-400" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-900">{p.name}</div>
                </div>
                <div className="text-xs font-medium text-emerald-600">{p.sold} vendidos</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-0 border-gray-200 shadow-sm lg:col-span-2 overflow-hidden">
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
                {[
                  { id: "#1001", name: "Ana Souza", date: "Hoje, 14:30", amount: "R$ 389,00", status: "Enviado", color: "bg-blue-100 text-blue-800" },
                  { id: "#1000", name: "Pedro Lima", date: "Hoje, 10:15", amount: "R$ 219,00", status: "Processando", color: "bg-amber-100 text-amber-800" },
                  { id: "#0999", name: "Marina Soares", date: "Ontem, 18:45", amount: "R$ 749,00", status: "Pago", color: "bg-emerald-100 text-emerald-800" },
                  { id: "#0998", name: "João Silva", date: "Ontem, 09:20", amount: "R$ 129,00", status: "Cancelado", color: "bg-red-100 text-red-800" },
                  { id: "#0997", name: "Carlos Oliveira", date: "Ontem, 08:10", amount: "R$ 59,90", status: "Pago", color: "bg-emerald-100 text-emerald-800" },
                ].map((o) => (
                  <TableRow key={o.id} className="hover:bg-gray-50/50 border-gray-100">
                    <TableCell className="font-medium text-gray-900">{o.id}</TableCell>
                    <TableCell className="text-gray-600">{o.name}</TableCell>
                    <TableCell className="text-gray-500">{o.date}</TableCell>
                    <TableCell>
                      <Badge className={`capitalize shadow-none hover:bg-opacity-80 ${o.color} border-0`}>{o.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium text-gray-900">{o.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
