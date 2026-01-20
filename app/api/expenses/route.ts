import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all expenses
export async function GET() {
    try {
        const expenses = await prisma.expense.findMany({
            orderBy: { date: 'desc' }
        });
        return NextResponse.json(expenses);
    } catch (error) {
        console.error('Failed to fetch expenses:', error);
        return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
    }
}

// POST new expense
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, amount, category, date } = body;

        if (!name || amount === undefined || !category) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const expense = await prisma.expense.create({
            data: {
                name,
                amount: parseFloat(amount),
                category,
                date: date || new Date().toISOString().split('T')[0]
            }
        });

        return NextResponse.json(expense);
    } catch (error) {
        console.error('Failed to create expense:', error);
        return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
    }
}
