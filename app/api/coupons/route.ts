import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get('code');

        if (code) {
            // Get specific coupon by code
            const coupon = await prisma.coupon.findUnique({
                where: { code },
            });

            if (!coupon) {
                return NextResponse.json({ error: 'Cupom não encontrado' }, { status: 404 });
            }

            // Check if coupon is valid
            if (!coupon.isActive) {
                return NextResponse.json({ error: 'Cupom inativo' }, { status: 400 });
            }

            if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
                return NextResponse.json({ error: 'Cupom expirado' }, { status: 400 });
            }

            if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
                return NextResponse.json({ error: 'Cupom esgotado' }, { status: 400 });
            }

            return NextResponse.json(coupon);
        }

        // Get all active coupons
        const coupons = await prisma.coupon.findMany({
            where: {
                isActive: true,
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: new Date() } },
                ],
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json(coupons);
    } catch (error) {
        console.error('Error fetching coupons:', error);
        return NextResponse.json({ error: 'Erro ao buscar cupons' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { code, discount, type, minPurchase, maxUses, expiresAt } = body;

        if (!code || !discount || !type) {
            return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
        }

        if (type !== 'PERCENTAGE' && type !== 'FIXED') {
            return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 });
        }

        const coupon = await prisma.coupon.create({
            data: {
                code: code.toUpperCase(),
                discount,
                type,
                minPurchase,
                maxUses,
                expiresAt: expiresAt ? new Date(expiresAt) : null,
            },
        });

        return NextResponse.json(coupon);
    } catch (error: any) {
        if (error.code === 'P2002') {
            return NextResponse.json({ error: 'Código já existe' }, { status: 400 });
        }
        console.error('Error creating coupon:', error);
        return NextResponse.json({ error: 'Erro ao criar cupom' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, ...data } = body;

        if (!id) {
            return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 });
        }

        const coupon = await prisma.coupon.update({
            where: { id },
            data: {
                ...(data.expiresAt && { expiresAt: new Date(data.expiresAt) }),
                ...data,
            },
        });

        return NextResponse.json(coupon);
    } catch (error) {
        console.error('Error updating coupon:', error);
        return NextResponse.json({ error: 'Erro ao atualizar cupom' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID é obrigatório' }, { status: 400 });
        }

        await prisma.coupon.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting coupon:', error);
        return NextResponse.json({ error: 'Erro ao deletar cupom' }, { status: 500 });
    }
}

