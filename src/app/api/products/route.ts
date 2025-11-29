/**
 * Products API - List and Create
 * GET /api/products - List all products with filters
 * POST /api/products - Create new product (admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createProductSchema, productQuerySchema, validateRequest, formatZodErrors } from '@/lib/validations';
import { generateSlug } from '@/lib/products';
import { revalidateTag } from 'next/cache';
import { CACHE_TAGS } from '@/lib/products';

/**
 * GET /api/products
 * Query params:
 * - search: string
 * - category: string (slug)
 * - minPrice: number
 * - maxPrice: number
 * - featured: boolean
 * - page: number (default: 1)
 * - limit: number (default: 20, max: 100)
 * - sortBy: 'price' | 'name' | 'createdAt' (default: 'createdAt')
 * - sortOrder: 'asc' | 'desc' (default: 'desc')
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;

    // Parse query parameters
    const queryData = {
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
      sortBy: (searchParams.get('sortBy') as 'price' | 'name' | 'createdAt') || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    // Validate query parameters
    const validation = await validateRequest(productQuerySchema, queryData);

    if (!validation.success) {
      return NextResponse.json(
        { error: formatZodErrors(validation.errors) },
        { status: 400 }
      );
    }

    const { search, category, minPrice, maxPrice, page, limit, sortBy, sortOrder } = validation.data;

    // Build where clause
    const where: any = {
      active: true,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = {
        slug: category,
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.basePrice = {};
      if (minPrice !== undefined) where.basePrice.gte = minPrice;
      if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
    }

    // Build orderBy clause
    let orderBy: any = {};
    switch (sortBy) {
      case 'price':
        orderBy = { basePrice: sortOrder };
        break;
      case 'name':
        orderBy = { name: sortOrder };
        break;
      case 'createdAt':
      default:
        orderBy = { createdAt: sortOrder };
        break;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch products
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          images: {
            where: { isPrimary: true },
            take: 1,
          },
          _count: {
            select: {
              variants: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore,
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produtos' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products
 * Create a new product (admin only)
 * TODO: Add admin authentication middleware
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate request body
    const validation = await validateRequest(createProductSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: formatZodErrors(validation.errors) },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Generate slug
    const slug = generateSlug(data.name);

    // Check if slug already exists
    const existingProduct = await prisma.product.findUnique({
      where: { slug },
    });

    if (existingProduct) {
      return NextResponse.json(
        { error: 'Um produto com este nome já existe' },
        { status: 409 }
      );
    }

    // Create product with images
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        categoryId: data.category,
        basePrice: data.price,
        salePrice: data.price, // Using same price as basePrice
        brand: data.brand,
        stockQuantity: data.stock,
        featured: data.featured,
        active: data.active,
        images: {
          create: data.images.map((url: string, index: number) => ({
            url,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        },
      },
      include: {
        category: true,
        images: true,
      },
    });

    // Revalidate products cache
    revalidateTag(CACHE_TAGS.PRODUCTS);

    return NextResponse.json(
      { success: true, product },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Erro ao criar produto' },
      { status: 500 }
    );
  }
}
