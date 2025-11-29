import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createSession } from '@/lib/auth';
import { registerSchema, validateRequest, formatZodErrors, validateCPF } from '@/lib/validations';
import { rateLimit, RATE_LIMITS, createRateLimitHeaders } from '@/lib/rate-limit';
import { sendWelcomeEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResult = await rateLimit(req, RATE_LIMITS.AUTH);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Muitas tentativas. Aguarde um momento e tente novamente.' },
        {
          status: 429,
          headers: createRateLimitHeaders(rateLimitResult),
        }
      );
    }

    const body = await req.json();

    // Validate request body with Zod
    const validation = await validateRequest(registerSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: formatZodErrors(validation.errors) },
        { status: 400 }
      );
    }

    const { email, password, name, phone, cpf } = validation.data;

    // Additional CPF validation if provided
    if (cpf && !validateCPF(cpf)) {
      return NextResponse.json(
        { error: 'CPF inválido' },
        { status: 400 }
      );
    }

    // Check if customer already exists
    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
    });

    if (existingCustomer) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 409 }
      );
    }

    // Hash password with bcrypt
    const passwordHash = await hashPassword(password);

    // Create customer
    const customer = await prisma.customer.create({
      data: {
        email,
        name: name.trim(),
        phone: phone || null,
        cpf: cpf || null,
        passwordHash,
        emailVerified: false,
      },
    });

    // Create session
    await createSession(customer.id);

    // Send welcome email (fire and forget)
    sendWelcomeEmail(email, name.trim()).catch(console.error);

    // Return customer data (without password hash)
    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone,
        cpf: customer.cpf,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    );
  }
}
