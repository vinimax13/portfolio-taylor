import { NextRequest, NextResponse } from 'next/server';
import { getCurrentCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const customer = await getCurrentCustomer();

    if (!customer) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { orderId, reason, refundAmount, refundMethod } = body;

    if (!orderId || !reason) {
      return NextResponse.json(
        { error: 'Pedido e motivo são obrigatórios' },
        { status: 400 }
      );
    }

    // Verify order belongs to customer
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        OR: [
          { customerId: customer.id },
          { customerEmail: customer.email },
        ],
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    // Check if order can be returned
    if (order.paymentStatus !== 'PAID') {
      return NextResponse.json(
        { error: 'Apenas pedidos pagos podem ser devolvidos' },
        { status: 400 }
      );
    }

    // Check if there's already a pending return
    const existingReturn = await prisma.return.findFirst({
      where: {
        orderId,
        status: 'PENDING',
      },
    });

    if (existingReturn) {
      return NextResponse.json(
        { error: 'Já existe uma solicitação de devolução pendente para este pedido' },
        { status: 400 }
      );
    }

    // Create return request
    const returnRequest = await prisma.return.create({
      data: {
        orderId,
        reason,
        refundAmount: refundAmount || order.total,
        refundMethod: refundMethod || null,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      success: true,
      return: returnRequest,
    });
  } catch (error) {
    console.error('Create return error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar solicitação de devolução' },
      { status: 500 }
    );
  }
}
