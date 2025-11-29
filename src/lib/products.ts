/**
 * Product management utilities with caching
 */

import { prisma } from './prisma';
import { unstable_cache } from 'next/cache';

// Cache tags for revalidation
export const CACHE_TAGS = {
  PRODUCTS: 'products',
  PRODUCT: (id: string) => `product-${id}`,
  CATEGORIES: 'categories',
  CATEGORY: (id: string) => `category-${id}`,
};

/**
 * Get all products with caching
 * Cached for 5 minutes (300 seconds)
 */
export const getCachedProducts = unstable_cache(
  async (options?: {
    category?: string;
    featured?: boolean;
    active?: boolean;
    limit?: number;
    offset?: number;
  }) => {
    const where: any = {};

    if (options?.category) {
      where.category = {
        slug: options.category,
      };
    }

    if (options?.featured !== undefined) {
      where.featured = options.featured;
    }

    if (options?.active !== undefined) {
      where.active = options.active;
    } else {
      // By default, only show active products
      where.active = true;
    }

    const products = await prisma.product.findMany({
      where,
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
      orderBy: [
        { featured: 'desc' },
        { createdAt: 'desc' },
      ],
      take: options?.limit,
      skip: options?.offset,
    });

    return products;
  },
  ['products-list'],
  {
    revalidate: 300, // 5 minutes
    tags: [CACHE_TAGS.PRODUCTS],
  }
);

/**
 * Get single product by slug with caching
 */
export const getCachedProduct = unstable_cache(
  async (slug: string) => {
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
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    // Increment view count (fire and forget)
    if (product) {
      prisma.product.update({
        where: { id: product.id },
        data: { viewCount: { increment: 1 } },
      }).catch(console.error);
    }

    return product;
  },
  ['product-by-slug'],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.PRODUCTS],
  }
);

/**
 * Get all categories with caching
 */
export const getCachedCategories = unstable_cache(
  async () => {
    const categories = await prisma.category.findMany({
      orderBy: {
        sortOrder: 'asc',
      },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return categories;
  },
  ['categories-list'],
  {
    revalidate: 600, // 10 minutes
    tags: [CACHE_TAGS.CATEGORIES],
  }
);

/**
 * Search products
 */
export async function searchProducts(query: string, limit: number = 20) {
  // Simple search - can be enhanced with full-text search
  const products = await prisma.product.findMany({
    where: {
      AND: [
        { active: true },
        {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { brand: { contains: query, mode: 'insensitive' } },
          ],
        },
      ],
    },
    include: {
      category: true,
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
    take: limit,
  });

  return products;
}

/**
 * Update product stock
 */
export async function updateProductStock(
  productId: string,
  quantity: number,
  reason: string,
  reference?: string
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new Error('Product not found');
  }

  if (!product.trackInventory) {
    return product; // Don't track inventory for this product
  }

  // Update stock
  const updatedProduct = await prisma.product.update({
    where: { id: productId },
    data: {
      stockQuantity: {
        increment: quantity, // Can be negative for sales
      },
    },
  });

  // Record stock movement
  await prisma.stockMovement.create({
    data: {
      productId,
      type: quantity > 0 ? 'PURCHASE' : 'SALE',
      quantity,
      reason,
      reference,
    },
  });

  // Check for low stock alert
  if (product.lowStockAlert && updatedProduct.stockQuantity <= product.lowStockAlert) {
    console.warn(`Low stock alert for product ${product.name}: ${updatedProduct.stockQuantity} units remaining`);
    // TODO: Send notification email
  }

  return updatedProduct;
}

/**
 * Update variant stock
 */
export async function updateVariantStock(
  variantId: string,
  quantity: number,
  reason: string,
  reference?: string
) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });

  if (!variant) {
    throw new Error('Variant not found');
  }

  // Update variant stock
  const updatedVariant = await prisma.productVariant.update({
    where: { id: variantId },
    data: {
      stockQuantity: {
        increment: quantity,
      },
    },
  });

  // Record stock movement
  await prisma.stockMovement.create({
    data: {
      variantId,
      type: quantity > 0 ? 'PURCHASE' : 'SALE',
      quantity,
      reason,
      reference,
    },
  });

  return updatedVariant;
}

/**
 * Generate unique slug from product name
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Check if product is in stock
 */
export function isInStock(product: any, quantity: number = 1): boolean {
  if (!product.trackInventory) {
    return true; // Always in stock if not tracking
  }

  if (product.allowBackorder) {
    return true; // Allow backorder
  }

  return product.stockQuantity >= quantity;
}

/**
 * Calculate product price (considering sale price)
 */
export function getProductPrice(product: any): number {
  return product.salePrice && product.salePrice < product.basePrice
    ? product.salePrice
    : product.basePrice;
}

/**
 * Calculate variant price
 */
export function getVariantPrice(product: any, variant: any): number {
  const basePrice = getProductPrice(product);
  return basePrice + (variant.priceAdjustment || 0);
}
