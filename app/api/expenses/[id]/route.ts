import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// DELETE expense
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        await prisma.expense.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete expense:', error);
        return NextResponse.json({ error: 'Failed to delete expense' }, { status: 500 });
    }
}

// PUT update expense
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { name, amount, category, date } = body;

        const expense = await prisma.expense.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(amount !== undefined && { amount: parseFloat(amount) }),
                ...(category && { category }),
                ...(date && { date })
            }
        });

        return NextResponse.json(expense);
    } catch (error) {
        console.error('Failed to update expense:', error);
        return NextResponse.json({ error: 'Failed to update expense' }, { status: 500 });
    }
}
