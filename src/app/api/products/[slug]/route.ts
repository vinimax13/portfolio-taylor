/**
 * Product API - Get, Update, Delete by slug
 * GET /api/products/[slug] - Get single product
 * PUT /api/products/[slug] - Update product (admin only)
 * DELETE /api/products/[slug] - Delete product (admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { updateProductSchema, validateRequest, formatZodErrors } from '@/lib/validations';
import { revalidateTag } from 'next/cache';
import { CACHE_TAGS } from '@/lib/products';

/**
 * GET /api/products/[slug]
 * Get single product by slug
 */
export async function GET(
  req: NextRequest,
  props: { params: Promise<{ slug: string }> }
) {
  try {
    const params = await props.params;
    const { slug } = params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
        variants: {
          where: {
            active: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    // Increment view count (fire and forget)
    prisma.product.update({
      where: { id: product.id },
      data: { viewCount: { increment: 1 } },
    }).catch(console.error);

    return NextResponse.json({ product });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produto' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/products/[slug]
 * Update product by slug (admin only)
 * TODO: Add admin authentication middleware
 */
export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ slug: string }> }
) {
  try {
    const params = await props.params;
    const { slug} = params;
    const body = await req.json();

    // Validate request body
    const validation = await validateRequest(updateProductSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: formatZodErrors(validation.errors) },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Find existing product
    const existingProduct = await prisma.product.findUnique({
      where: { slug },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    // Update product
    const product = await prisma.product.update({
      where: { slug },
      data: {
        name: data.name,
        description: data.description,
        categoryId: data.category,
        basePrice: data.price,
        salePrice: data.price, // Using same price as basePrice
        brand: data.brand,
        stockQuantity: data.stock,
        featured: data.featured,
        active: data.active,
      },
      include: {
        category: true,
        images: true,
        variants: true,
      },
    });

    // Revalidate caches
    revalidateTag(CACHE_TAGS.PRODUCTS);
    revalidateTag(CACHE_TAGS.PRODUCT(slug));

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar produto' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[slug]
 * Delete product by slug (admin only)
 * TODO: Add admin authentication middleware
 */
export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ slug: string }> }
) {
  try {
    const params = await props.params;
    const { slug } = params;

    // Find existing product
    const existingProduct = await prisma.product.findUnique({
      where: { slug },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    // Soft delete: just set active to false
    await prisma.product.update({
      where: { slug },
      data: { active: false },
    });

    // Or hard delete (uncomment if you want to permanently delete):
    // await prisma.product.delete({
    //   where: { slug },
    // });

    // Revalidate caches
    revalidateTag(CACHE_TAGS.PRODUCTS);
    revalidateTag(CACHE_TAGS.PRODUCT(slug));

    return NextResponse.json({
      success: true,
      message: 'Produto removido com sucesso',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Erro ao remover produto' },
      { status: 500 }
    );
  }
}
