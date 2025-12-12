import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const userId = searchParams.get('userId');

        const where: Record<string, any> = {};

        if (userId) {
            where.userId = userId;
        }

        if (status && status !== 'All') {
            where.status = status;
        }

        if (search) {
            where.user = {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } }
                ]
            };
        }

        const orders = await prisma.order.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                items: {
                    include: {
                        product: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // If userId is provided, return orders in a simpler format
        if (userId) {
            return NextResponse.json(orders);
        }

        // Transform orders to include customer name and items count
        const transformedOrders = orders.map(order => ({
            id: order.id,
            customer: order.user.name || order.user.email,
            customerEmail: order.user.email,
            date: order.createdAt.toISOString().split('T')[0],
            total: order.total,
            status: order.status,
            items: order.items.length,
            itemsList: order.items.map(item => ({
                id: item.product.id,
                name: item.product.name,
                price: item.price,
                quantity: item.quantity,
                image: item.product.image
            })),
            address: order.address
        }));

        return NextResponse.json(transformedOrders);
    } catch (error) {
        console.error("Error fetching orders:", error);
        return NextResponse.json({ error: 'Error fetching orders' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { userId, items, address, total } = body;

        if (!userId || !items || items.length === 0) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const order = await prisma.order.create({
            data: {
                userId,
                total: total || 0,
                address: address || '',
                items: {
                    create: items.map((item: { productId: string; quantity: number; price: number }) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            },
            include: {
                items: {
                    include: {
                        product: true
                    }
                }
            }
        });

        return NextResponse.json(order);
    } catch (error) {
        console.error("Error creating order:", error);
        return NextResponse.json({ error: 'Error creating order' }, { status: 500 });
    }
}
