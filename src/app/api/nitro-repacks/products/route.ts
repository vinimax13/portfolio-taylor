import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { addProduct, getProductById, readProducts } from "@/app/nitro-repacks/data/product-store";
import type { ProductInput } from "@/app/nitro-repacks/types";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (id) {
      const product = await getProductById(id);
      if (!product) {
        return NextResponse.json({ ok: false, error: "Produto não encontrado" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, product });
    }

    // Buscar produtos do banco de dados
    const dbProducts = await prisma.product.findMany({
      where: {
        active: true,
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        variants: {
          where: { active: true },
        },
        category: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transformar produtos do banco para o formato esperado
    // Transformar produtos do banco para o formato esperado


    const transformedProducts = dbProducts.map((p: typeof dbProducts[number]) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.basePrice,
      discountedPrice: p.salePrice ?? undefined,
      tag: p.featured ? "Featured" : undefined,
      category: p.category.name,
      image: p.images[0]?.url ?? "/placeholder-product.jpg",
      images: p.images.map((img: { url: string }) => img.url),
      variants: p.variants.map((v: { sku: string | null; id: string; size: string | null; color: string | null; stockQuantity: number; priceAdjustment: number }) => ({
        sku: v.sku ?? `${p.id}-${v.id}`,
        size: v.size ?? undefined,
        color: v.color ?? undefined,
        stock: v.stockQuantity,
        priceOverride: v.priceAdjustment !== 0 ? p.basePrice + v.priceAdjustment : undefined,
      })),
      status: p.active ? "Ativo" : "Inativo",
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

    // Também buscar produtos do arquivo JSON (produtos antigos/mock)
    const fileProducts = await readProducts();

    // Combinar produtos do banco e do arquivo
    const allProducts = [...transformedProducts, ...fileProducts];

    return NextResponse.json({ ok: true, products: allProducts });
  } catch (error) {
    console.error("GET /api/nitro-repacks/products failed", error);
    return NextResponse.json({ ok: false, error: "Erro ao carregar produtos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ProductInput;
    const product = await addProduct(payload);
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/nitro-repacks/products failed", error);
    return NextResponse.json({ ok: false, error: (error as Error).message ?? "Erro ao criar produto" }, { status: 400 });
  }
}
