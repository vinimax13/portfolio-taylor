/**
 * Categories API
 * GET /api/categories - List all categories
 * POST /api/categories - Create new category (admin only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateSlug } from '@/lib/products';
import { z } from 'zod';
import { validateRequest, formatZodErrors } from '@/lib/validations';
import { revalidateTag } from 'next/cache';
import { CACHE_TAGS } from '@/lib/products';

const createCategorySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  description: z.string().optional(),
  parentId: z.string().optional(),
  image: z.string().url().optional(),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

/**
 * GET /api/categories
 * List all categories with product counts
 */
export async function GET(req: NextRequest) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        sortOrder: 'asc',
      },
      include: {
        _count: {
          select: {
            products: {
              where: {
                active: true,
              },
            },
          },
        },
        children: {
          include: {
            _count: {
              select: {
                products: {
                  where: {
                    active: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar categorias' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/categories
 * Create a new category (admin only)
 * TODO: Add admin authentication middleware
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate request body
    const validation = await validateRequest(createCategorySchema, body);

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
    const existingCategory = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'Uma categoria com este nome já existe' },
        { status: 409 }
      );
    }

    // Create category
    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        parentId: data.parentId,
        image: data.image,
        featured: data.featured,
        sortOrder: data.sortOrder,
      },
    });

    // Revalidate categories cache
    revalidateTag(CACHE_TAGS.CATEGORIES);

    return NextResponse.json(
      { success: true, category },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Erro ao criar categoria' },
      { status: 500 }
    );
  }
}
