import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type OrderData = {
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: Date;
};

export async function GET() {
  try {
    // Get all orders
    const orders = (await prisma.order.findMany()) as OrderData[];

    // Calculate stats
    const total = orders.length;
    const completed = orders.filter((o: OrderData) => o.status === 'COMPLETED').length;
    const processing = orders.filter((o: OrderData) => o.status === 'PROCESSING').length;
    const pending = orders.filter((o: OrderData) => o.status === 'PENDING').length;
    const cancelled = orders.filter((o: OrderData) => o.status === 'CANCELLED').length;

    // Calculate revenue
    const totalRevenue = orders
      .filter((o: OrderData) => o.paymentStatus === 'PAID')
      .reduce((sum: number, order: OrderData) => sum + order.total, 0);

    const completedRevenue = orders
      .filter((o: OrderData) => o.status === 'COMPLETED' && o.paymentStatus === 'PAID')
      .reduce((sum: number, order: OrderData) => sum + order.total, 0);

    // Get recent orders (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentOrders = orders.filter(
      (o: OrderData) => new Date(o.createdAt) >= sevenDaysAgo
    );

    const recentRevenue = recentOrders
      .filter((o: OrderData) => o.paymentStatus === 'PAID')
      .reduce((sum: number, order: OrderData) => sum + order.total, 0);

    // Calculate growth (mock - would need historical data)
    const growth = recentOrders.length > 0 ? 12.5 : 0;

    return NextResponse.json({
      stats: {
        total,
        completed,
        processing,
        pending,
        cancelled,
        totalRevenue,
        completedRevenue,
        recentRevenue,
        growth,
      },
    });
  } catch (error) {
    console.error('Error fetching order stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order statistics' },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
