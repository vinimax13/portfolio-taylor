"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type StatCardProps = {
  label: string;
  value: string;
  delta: string;
  deltaColor: "green" | "red";
};

function StatCard({ label, value, delta, deltaColor }: StatCardProps) {
  const isPositive = deltaColor === "green";
  const deltaClass = isPositive ? "text-emerald-600" : "text-red-500";
  const chipClass = isPositive
    ? "bg-emerald-100 text-emerald-700 border-emerald-200"
    : "bg-red-100 text-red-600 border-red-200";

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-6">
        <div className="space-y-2 px-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold">{value}</p>
          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${chipClass}`}>
            <span className={deltaClass}>{delta}</span>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

const rows = [
  { id: "p1", name: "New Balance 480 Brown", price: 349.9, sku: "NB480BR", stock: 5, rating: 4.9, status: "Ativo", image: "/images/streetwear/nb-480-br.jpg", category: "Sneakers" },
  { id: "p2", name: "Vans Old Skool Black", price: 299.9, sku: "VANS-OS-BLK", stock: 25, rating: 4.65, status: "Ativo", image: "/images/streetwear/vans-old-skool.jpg", category: "Sneakers" },
  { id: "p3", name: "Batman Graphic Tee", price: 129.9, sku: "TEE-BAT-01", stock: 0, rating: 4.65, status: "Esgotado", image: "/images/streetwear/tee-batman.jpg", category: "Apparel" },
  { id: "p4", name: "Worldwide Tee – Black", price: 149.0, sku: "TEE-WORLD-BLK", stock: 12, rating: 4.8, status: "Ativo", image: "/images/streetwear/tee-worldwide.jpg", category: "Apparel" },
];

export default function DashboardView() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Visão geral da loja</h1>
        <p className="text-sm text-muted-foreground">Acompanhe os números do catálogo, desempenho das vendas e produtos em destaque.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Receita total" value="R$ 30.230" delta="+20,1%" deltaColor="green" />
        <StatCard label="Vendas" value="982" delta="+5,02%" deltaColor="green" />
        <StatCard label="Afiliados" value="R$ 4.530" delta="+3,1%" deltaColor="green" />
        <StatCard label="Descontos" value="R$ 2.230" delta="-3,58%" deltaColor="red" />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Produtos recentes</h2>
            <p className="text-sm text-muted-foreground">Gerencie estoque, preços e status do catálogo em tempo real.</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <Input placeholder="Buscar produto..." className="h-9 sm:w-64" />
            <div className="flex gap-2 sm:ml-2">
              <Button variant="outline" className="h-9">Exportar CSV</Button>
              <Link href="/nitro-repacks/admin/new" className="inline-flex h-9 items-center rounded-md bg-black px-4 text-sm font-medium text-white hover:bg-black/90">
                Adicionar produto
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>Estoque</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-border/80 bg-muted">
                          <Image src={row.image} alt={row.name} fill className="object-cover" />
                        </div>
                        <div>
                          <div className="font-medium">{row.name}</div>
                          <div className="text-xs text-muted-foreground">Rating {row.rating.toFixed(2)}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell>R$ {row.price.toFixed(2)}</TableCell>
                    <TableCell>{row.stock}</TableCell>
                    <TableCell>{row.sku}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.status === "Ativo"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                            : "bg-amber-100 text-amber-700 border-amber-300"
                        }
                      >
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link href={`/nitro-repacks/${row.id}`} className="text-sm text-muted-foreground hover:text-foreground">
                          Ver
                        </Link>
                        <Button variant="outline" size="sm" className="h-8 rounded-full px-3 text-xs">
                          Editar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Campanhas em andamento</h2>
              <p className="text-sm text-muted-foreground">Resumo das ativações de marketing e performance por canal.</p>
            </div>
            <Button variant="ghost" className="text-sm text-muted-foreground hover:text-foreground">Ver todas</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { name: "Email marketing — drop FW25", reach: "12.940 contatos", conversion: "4,8%", status: "Ativa" },
            { name: "Meta Ads — remarketing 14 dias", reach: "68.210 impressões", conversion: "2,1%", status: "Otimizar" },
            { name: "Influencers — programa creators", reach: "23 criadores", conversion: "6,2%", status: "Reportar" },
          ].map((campaign) => (
            <div key={campaign.name} className="rounded-xl border border-border/70 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{campaign.name}</p>
                  <p className="text-xs text-muted-foreground">Alcance: {campaign.reach}</p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-medium text-foreground">Conversão {campaign.conversion}</span>
                  <Badge variant="outline" className="rounded-full px-3 py-1 text-xs">{campaign.status}</Badge>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
