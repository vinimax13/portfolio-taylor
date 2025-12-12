import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        
        // Get the current product
        const product = await prisma.product.findUnique({
            where: { id },
        });

        if (!product) {
            return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
        }

        // Find related products by category and brand
        const relatedProducts = await prisma.product.findMany({
            where: {
                AND: [
                    { id: { not: id } },
                    { isAvailable: true },
                    {
                        OR: [
                            { category: product.category },
                            { brand: product.brand },
                        ],
                    },
                ],
            },
            take: 4,
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json(relatedProducts);
    } catch (error) {
        console.error('Error fetching related products:', error);
        return NextResponse.json({ error: 'Erro ao buscar produtos relacionados' }, { status: 500 });
    }
}

