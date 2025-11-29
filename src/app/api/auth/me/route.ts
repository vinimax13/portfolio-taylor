import { NextResponse } from 'next/server';
import { getCurrentCustomer } from '@/lib/auth';

export async function GET() {
  try {
    const customer = await getCurrentCustomer();

    if (!customer) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone,
        cpf: customer.cpf,
        emailVerified: customer.emailVerified,
        role: customer.role,
      },
    });
  } catch (error) {
    console.error('Get current customer error:', error);
    return NextResponse.json(
      { error: 'Erro ao obter dados do usuário' },
      { status: 500 }
    );
  }
}
