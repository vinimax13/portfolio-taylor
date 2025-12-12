import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Stripe will be imported conditionally if available
let Stripe: any = null;
let stripe: any = null;

// Only try to load Stripe if STRIPE_SECRET_KEY is configured
if (process.env.STRIPE_SECRET_KEY) {
    try {
        Stripe = require('stripe').default;
        stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
            apiVersion: '2024-12-18.acacia',
        });
    } catch (e) {
        // Stripe not installed, will handle gracefully
        console.warn('Stripe package not found, Stripe payments will be disabled');
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { items, total, paymentMethod, customerInfo, address, userId: providedUserId } = body;

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'Carrinho vazio' }, { status: 400 });
        }

        if (!customerInfo || !customerInfo.name || !customerInfo.email) {
            return NextResponse.json({ error: 'Informações do cliente são obrigatórias' }, { status: 400 });
        }

        if (paymentMethod === 'pix' && !customerInfo.phone) {
            return NextResponse.json({ error: 'Telefone é obrigatório para PIX' }, { status: 400 });
        }

        // For guest checkout, we need to create a user first or use a guest account
        // For now, we'll require login. In production, you might want to:
        // 1. Create a guest user account automatically
        // 2. Allow checkout without account but require email
        // 3. Create account after successful payment
        
        let userId = providedUserId;
        if (!userId) {
            // Try to find or create user by email
            let user = await prisma.user.findUnique({
                where: { email: customerInfo.email },
            });

            if (!user) {
                // Create a new user account for guest checkout
                // In production, you might want to send a password reset email
                user = await prisma.user.create({
                    data: {
                        email: customerInfo.email,
                        name: customerInfo.name,
                        role: 'USER',
                    },
                });
            }
            userId = user.id;
        }

        // Create order in database
        const order = await prisma.order.create({
            data: {
                userId: userId,
                status: 'PENDING',
                total,
                address: address ? JSON.stringify(address) : null,
                items: {
                    create: items.map((item: any) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price,
                    })),
                },
            },
        });

        if (paymentMethod === 'stripe') {
            if (!stripe) {
                return NextResponse.json(
                    { error: 'Stripe não está configurado. Por favor, use PIX.' },
                    { status: 400 }
                );
            }

            // Create Stripe checkout session
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                line_items: items.map((item: any) => ({
                    price_data: {
                        currency: 'brl',
                        product_data: {
                            name: item.name,
                        },
                        unit_amount: Math.round(item.price * 100), // Convert to cents
                    },
                    quantity: item.quantity,
                })),
                mode: 'payment',
                success_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
                cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/checkout?canceled=true`,
                customer_email: customerInfo.email,
                metadata: {
                    orderId: order.id,
                    userId: userId || 'guest',
                },
            });

            return NextResponse.json({
                checkoutUrl: session.url,
                orderId: order.id,
            });
        } else if (paymentMethod === 'pix') {
            // For PIX, we'll create the payment via AbacatePay or similar
            // For now, return order ID to redirect to PIX payment page
            // The PIX payment page will handle creating the QR code
            
            return NextResponse.json({
                orderId: order.id,
                paymentMethod: 'pix',
            });
        }

        return NextResponse.json({ error: 'Método de pagamento inválido' }, { status: 400 });
    } catch (error) {
        console.error('Checkout error:', error);
        return NextResponse.json(
            { error: 'Erro ao processar checkout' },
            { status: 500 }
        );
    }
}

