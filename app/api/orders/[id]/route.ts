import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const order = await prisma.order.findUnique({
            where: { id },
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
            }
        });

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        return NextResponse.json({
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
        });
    } catch (error) {
        console.error("Error fetching order:", error);
        return NextResponse.json({ error: 'Error fetching order' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { status, address } = body;

        const updateData: Record<string, any> = {};

        if (status) {
            updateData.status = status;
        }

        if (address !== undefined) {
            updateData.address = address;
        }

        const order = await prisma.order.update({
            where: { id },
            data: updateData,
            include: {
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                }
            }
        });

        return NextResponse.json({
            id: order.id,
            customer: order.user.name || order.user.email,
            status: order.status,
            address: order.address
        });
    } catch (error) {
        console.error("Error updating order:", error);
        return NextResponse.json({ error: 'Error updating order' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // First delete order items
        await prisma.orderItem.deleteMany({
            where: { orderId: id }
        });

        // Then delete the order
        await prisma.order.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting order:", error);
        return NextResponse.json({ error: 'Error deleting order' }, { status: 500 });
    }
}
