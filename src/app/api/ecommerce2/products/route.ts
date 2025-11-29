import { NextResponse } from "next/server";
import { addProduct, getProductById, readProducts, updateProduct, deleteProduct, archiveProduct } from "@/app/ecommerce2/data/product-store";
import type { ProductInput } from "@/app/ecommerce2/types";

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
    const products = await readProducts();
    return NextResponse.json({ ok: true, products });
  } catch (error) {
    console.error("GET /api/ecommerce2/products failed", error);
    return NextResponse.json({ ok: false, error: "Erro ao carregar produtos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ProductInput;
    const product = await addProduct(payload);
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ecommerce2/products failed", error);
    return NextResponse.json({ ok: false, error: (error as Error).message ?? "Erro ao criar produto" }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ ok: false, error: "ID do produto é obrigatório" }, { status: 400 });
    }

    const payload = (await request.json()) as Partial<ProductInput>;
    const product = await updateProduct(id, payload);
    return NextResponse.json({ ok: true, product });
  } catch (error) {
    console.error("PUT /api/ecommerce2/products failed", error);
    return NextResponse.json({ ok: false, error: (error as Error).message ?? "Erro ao atualizar produto" }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const action = searchParams.get("action");

    if (!id) {
      return NextResponse.json({ ok: false, error: "ID do produto é obrigatório" }, { status: 400 });
    }

    if (action === "archive") {
      const product = await archiveProduct(id);
      return NextResponse.json({ ok: true, product });
    }

    const payload = (await request.json()) as Partial<ProductInput>;
    const product = await updateProduct(id, payload);
    return NextResponse.json({ ok: true, product });
  } catch (error) {
    console.error("PATCH /api/ecommerce2/products failed", error);
    return NextResponse.json({ ok: false, error: (error as Error).message ?? "Erro ao atualizar produto" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ ok: false, error: "ID do produto é obrigatório" }, { status: 400 });
    }

    await deleteProduct(id);
    return NextResponse.json({ ok: true, message: "Produto deletado com sucesso" });
  } catch (error) {
    console.error("DELETE /api/ecommerce2/products failed", error);
    return NextResponse.json({ ok: false, error: (error as Error).message ?? "Erro ao deletar produto" }, { status: 400 });
  }
}
