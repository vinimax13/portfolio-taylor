import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { generateInvoice } from '@/lib/invoiceGenerator';

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-10-29.clover',
  });
}

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: `Webhook Error: ${err.message}` },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;

        try {
          // Get line items from the session
          const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
            expand: ['data.price.product'],
          });

          // Create order in database
          const order = await prisma.order.create({
            data: {
              stripeSessionId: session.id,
              customerName: session.customer_details?.name || 'Unknown',
              customerEmail: session.customer_details?.email || 'unknown@email.com',
              status: 'PROCESSING',
              paymentStatus: session.payment_status === 'paid' ? 'PAID' : 'PENDING',
              total: (session.amount_total || 0) / 100, // Convert cents to currency
              currency: session.currency?.toUpperCase() || 'BRL',
              metadata: JSON.stringify(session.metadata || {}),
              items: {
                create: lineItems.data.map((item: any) => ({
                  name: item.description || 'Product',
                  description: item.price?.product && typeof item.price.product === 'object' && 'name' in item.price.product ?
                    item.price.product.name :
                    (typeof item.price?.product === 'string' ? item.price.product : null),
                  quantity: item.quantity || 1,
                  price: (item.amount_total || 0) / 100,
                  image: item.price?.product && typeof item.price.product === 'object' && 'images' in item.price.product ?
                    (item.price.product.images?.[0] || null)
                    : null,
                })),
              },
            },
            include: {
              items: true,
            },
          });

          console.log('Order created successfully:', order.id);

          // Create payment splits for this order
          try {
            // Get active payees from database
            const activePayees = await prisma.payee.findMany({
              where: { isActive: true },
            });

            if (activePayees.length > 0) {
              // Calculate and create payment splits
              const paymentSplits = activePayees.map((payee: { id: string; percentage: number }) => ({
                orderId: order.id,
                payeeId: payee.id,
                amount: (order.total * payee.percentage) / 100,
                percentage: payee.percentage,
                status: 'PENDING' as const,
              }));

              // Create all payment splits
              await prisma.paymentSplit.createMany({
                data: paymentSplits,
              });

              console.log(`Payment splits created for order ${order.id}:`, paymentSplits.map((ps: { percentage: number; amount: number }) =>
                `${ps.percentage}% = R$ ${ps.amount.toFixed(2)}`
              ).join(', '));
            } else {
              console.warn('No active payees found - payment splits not created');
            }
          } catch (splitError) {
            console.error('Error creating payment splits:', splitError);
            // Don't throw - order was created successfully
          }

          // Generate invoice/receipt
          try {
            await generateInvoice({
              orderId: order.id,
              customerName: order.customerName,
              customerEmail: order.customerEmail,
              customerPhone: order.customerPhone || undefined,
              items: order.items.map((item: any) => ({
                name: item.name,
                description: item.description || undefined,
                quantity: item.quantity,
                price: item.price,
              })),
              total: order.total,
              currency: order.currency,
              paymentMethod: order.paymentMethod,
            });

            console.log(`Invoice generated for order ${order.id}`);
          } catch (invoiceError) {
            console.error('Error generating invoice:', invoiceError);
            // Don't throw - order was created successfully
          }

          // TODO: Update inventory
          // TODO: Send confirmation email
          // TODO: Distribute payments to payees (requires Stripe Connect or manual processing)

        } catch (error) {
          console.error('Error creating order:', error);
          // Don't throw - we still want to acknowledge the webhook
        }

        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        // Update order payment status if exists
        if (paymentIntent.metadata?.orderId) {
          await prisma.order.update({
            where: { id: paymentIntent.metadata.orderId },
            data: { paymentStatus: 'PAID' },
          });
        }

        console.log('PaymentIntent succeeded:', paymentIntent.id);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        // Update order payment status if exists
        if (paymentIntent.metadata?.orderId) {
          await prisma.order.update({
            where: { id: paymentIntent.metadata.orderId },
            data: {
              paymentStatus: 'FAILED',
              status: 'CANCELLED',
            },
          });
        }

        console.log('PaymentIntent failed:', paymentIntent.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// Disable body parsing to get raw body for signature verification
export const dynamic = 'force-dynamic';
