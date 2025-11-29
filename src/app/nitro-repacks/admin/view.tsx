"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, string> = {
  Ativo: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50/80",
  Esgotado: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-50/80",
  Pausado: "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-50/80",
};

type Product = {
  id: string;
  name: string;
  price: number;
  sku: string;
  stock: number;
  status: string;
  image: string;
  category: string;
  rating: number;
};

type ProductsTableProps = {
  products: Product[];
};

export default function ProductsTable({ products }: ProductsTableProps) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Catálogo de produtos</h1>
          <p className="text-xs text-gray-500">Gerencie estoque, preços e status antes de publicar novos drops.</p>
        </div>
        <Link
          href="/nitro-repacks/admin/products/new"
          className="inline-flex items-center rounded-full bg-black px-5 py-2 text-sm font-semibold text-white transition hover:bg-black/90"
        >
          Novo produto
        </Link>
      </header>

      <div className="rounded-md border border-gray-200 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[300px]">Produto</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((row) => (
              <TableRow key={row.id} className="hover:bg-gray-50/50">
                <TableCell>
                  <div className="flex items-center gap-3">
                    {row.image && (
                      <figure className="size-12 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                        <Image
                          src={row.image}
                          alt={row.name}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                        />
                      </figure>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{row.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Rating {row.rating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  R$ {row.price.toFixed(2)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {row.category}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {row.stock}
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  {row.sku}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`font-normal ${STATUS_STYLES[row.status] || STATUS_STYLES["Pausado"]}`}
                  >
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      className="h-8 text-xs bg-black text-white hover:bg-black/90 border-2 border-black"
                      asChild
                    >
                      <Link href={`/nitro-repacks/admin/products/${row.id}/edit`}>
                        Editar
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 text-xs bg-red-600 text-white hover:bg-red-700 border-2 border-red-600"
                    >
                      Arquivar
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-muted-foreground"
                >
                  Nenhum produto cadastrado ainda — publique seu primeiro drop
                  para visualizar aqui.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
