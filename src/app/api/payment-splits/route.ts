import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type PaymentSplitWithOrder = {
  id: string;
  amount: number;
  percentage: number;
  status: string;
  distributedAt: Date | null;
  createdAt: Date;
  order: {
    id: string;
    customerName: string;
    total: number;
    currency: string;
    status: string;
    paymentStatus: string;
    createdAt: Date;
  };
};

export async function GET() {
  try {
    // Get all payees with their payment splits
    const payees = await prisma.payee.findMany({
      where: { isActive: true },
      include: {
        paymentSplits: {
          include: {
            order: {
              select: {
                id: true,
                customerName: true,
                total: true,
                currency: true,
                status: true,
                paymentStatus: true,
                createdAt: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    // Calculate statistics for each payee
    const statistics = payees.map((payee: any) => {
      const totalEarnings = payee.paymentSplits.reduce(
        (sum: number, split: PaymentSplitWithOrder) => sum + split.amount,
        0
      );

      const pendingEarnings = payee.paymentSplits
        .filter((split: PaymentSplitWithOrder) => split.status === 'PENDING')
        .reduce((sum: number, split: PaymentSplitWithOrder) => sum + split.amount, 0);

      const distributedEarnings = payee.paymentSplits
        .filter((split: PaymentSplitWithOrder) => split.status === 'DISTRIBUTED')
        .reduce((sum: number, split: PaymentSplitWithOrder) => sum + split.amount, 0);

      const totalOrders = payee.paymentSplits.length;

      const paidOrders = payee.paymentSplits.filter(
        (split: PaymentSplitWithOrder) => split.order.paymentStatus === 'PAID'
      ).length;

      return {
        id: payee.id,
        name: payee.name,
        email: payee.email,
        percentage: payee.percentage,
        pixKey: payee.pixKey,
        totalEarnings,
        pendingEarnings,
        distributedEarnings,
        totalOrders,
        paidOrders,
        recentSplits: payee.paymentSplits.slice(0, 10).map((split: PaymentSplitWithOrder) => ({
          id: split.id,
          amount: split.amount,
          percentage: split.percentage,
          status: split.status,
          distributedAt: split.distributedAt,
          createdAt: split.createdAt,
          order: {
            id: split.order.id,
            customerName: split.order.customerName,
            total: split.order.total,
            currency: split.order.currency,
            status: split.order.status,
            paymentStatus: split.order.paymentStatus,
            createdAt: split.order.createdAt,
          },
        })),
      };
    });

    // Overall statistics
    const overallStats = {
      totalPayees: payees.length,
      totalSplits: statistics.reduce((sum: number, p: any) => sum + p.totalOrders, 0),
      totalAmount: statistics.reduce((sum: number, p: any) => sum + p.totalEarnings, 0),
      pendingAmount: statistics.reduce((sum: number, p: any) => sum + p.pendingEarnings, 0),
      distributedAmount: statistics.reduce((sum: number, p: any) => sum + p.distributedEarnings, 0),
    };

    return NextResponse.json({
      payees: statistics,
      overall: overallStats,
    });
  } catch (error) {
    console.error('Error fetching payment splits:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payment splits' },
      { status: 500 }
    );
  }
}
