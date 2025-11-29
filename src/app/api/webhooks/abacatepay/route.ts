import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateInvoice } from '@/lib/invoiceGenerator';
import { verifyAbacatePaySignature } from '@/lib/webhook-verify';

export async function POST(request: NextRequest) {
  try {
    // Get the raw body for signature verification
    const rawBody = await request.text();
    const payload = JSON.parse(rawBody);

    // Verify webhook signature (if webhook secret is configured)
    const webhookSecret = process.env.ABACATEPAY_WEBHOOK_SECRET;
    if (webhookSecret) {
      const signature = request.headers.get('x-abacatepay-signature') ||
                       request.headers.get('x-signature') ||
                       request.headers.get('signature');

      const isValid = verifyAbacatePaySignature(rawBody, signature, webhookSecret);

      if (!isValid) {
        console.error('AbacatePay webhook: Invalid signature');
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 401 }
        );
      }

      console.log('AbacatePay webhook: Signature verified ✓');
    } else {
      console.warn('AbacatePay webhook: No webhook secret configured. Skipping signature verification.');
      console.warn('Add ABACATEPAY_WEBHOOK_SECRET to your .env file for production security.');
    }

    console.log('AbacatePay webhook received:', payload);

    // AbacatePay webhook typically sends:
    // {
    //   "event": "pix.paid" | "pix.expired" | "pix.cancelled" | "pix.refunded",
    //   "data": {
    //     "id": "pix_char_123456",
    //     "status": "PAID" | "EXPIRED" | "CANCELLED" | "REFUNDED",
    //     "amount": 100,
    //     "metadata": { ... }
    //   }
    // }

    const { event, data } = payload;

    if (!data || !data.id) {
      return NextResponse.json(
        { error: 'Invalid webhook payload' },
        { status: 400 }
      );
    }

    // Find the order by PIX QR Code ID
    const order = await prisma.order.findUnique({
      where: {
        pixQrCodeId: data.id
      },
      include: {
        items: true,
      }
    });

    if (!order) {
      console.error('Order not found for PIX QR Code ID:', data.id);
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Update order based on event type
    let updateData: any = {};

    switch (data.status) {
      case 'PAID':
        updateData = {
          paymentStatus: 'PAID',
          status: 'PROCESSING',
          updatedAt: new Date()
        };
        console.log(`Payment confirmed for order ${order.id}`);

        // Create payment splits
        try {
          const activePayees = await prisma.payee.findMany({
            where: { isActive: true },
          });

          if (activePayees.length > 0) {
            const paymentSplits = activePayees.map((payee: { id: string; percentage: number }) => ({
              orderId: order.id,
              payeeId: payee.id,
              amount: (order.total * payee.percentage) / 100,
              percentage: payee.percentage,
              status: 'PENDING' as const,
            }));

            await prisma.paymentSplit.createMany({
              data: paymentSplits,
            });

            console.log(`Payment splits created for order ${order.id}`);
          }
        } catch (splitError) {
          console.error('Error creating payment splits:', splitError);
        }

        // Generate invoice
        try {
          await generateInvoice({
            orderId: order.id,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            customerPhone: order.customerPhone || undefined,
            items: order.items.map((item: { name: string; description: string | null; quantity: number; price: number }) => ({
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
        }

        // TODO: Send confirmation email
        // TODO: Update inventory
        break;

      case 'EXPIRED':
        updateData = {
          paymentStatus: 'FAILED',
          status: 'CANCELLED',
          updatedAt: new Date()
        };
        console.log(`Payment expired for order ${order.id}`);
        break;

      case 'CANCELLED':
        updateData = {
          paymentStatus: 'FAILED',
          status: 'CANCELLED',
          updatedAt: new Date()
        };
        console.log(`Payment cancelled for order ${order.id}`);
        break;

      case 'REFUNDED':
        updateData = {
          paymentStatus: 'REFUNDED',
          status: 'CANCELLED',
          updatedAt: new Date()
        };
        console.log(`Payment refunded for order ${order.id}`);
        break;

      default:
        console.log(`Unhandled status: ${data.status} for order ${order.id}`);
    }

    // Update the order
    if (Object.keys(updateData).length > 0) {
      await prisma.order.update({
        where: {
          id: order.id
        },
        data: updateData
      });
    }

    // Return success response
    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Error processing AbacatePay webhook:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
