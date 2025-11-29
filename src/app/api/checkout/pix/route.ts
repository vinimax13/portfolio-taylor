import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ABACATEPAY_API_URL = 'https://api.abacatepay.com/v1';

interface CartItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  quantity: number;
  image?: string;
  color?: string;
  size?: string;
}

interface CheckoutRequest {
  items: CartItem[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export async function POST(request: NextRequest) {
  try {
    const { items, customerName, customerEmail, customerPhone }: CheckoutRequest = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'No items provided' },
        { status: 400 }
      );
    }

    if (!customerName || !customerEmail || !customerPhone) {
      return NextResponse.json(
        { error: 'Customer information required (name, email, phone)' },
        { status: 400 }
      );
    }

    // Calculate total in cents
    const total = items.reduce((sum: number, item: CartItem) => sum + (item.price * item.quantity), 0);
    const totalInCents = Math.round(total * 100);

    // Create description from items
    const itemDescriptions = items.map((item: CartItem) => `${item.quantity}x ${item.name}`).join(', ');
    const description = itemDescriptions.length > 140
      ? itemDescriptions.substring(0, 137) + '...'
      : itemDescriptions;

    // Create PIX QR Code via AbacatePay API
    const abacatePayApiKey = process.env.ABACATEPAY_API_KEY;

    if (!abacatePayApiKey) {
      return NextResponse.json(
        { error: 'AbacatePay API key not configured' },
        { status: 500 }
      );
    }

    const pixPayload = {
      amount: totalInCents,
      description,
      expiresIn: 3600, // 1 hour
      customer: {
        name: customerName,
        email: customerEmail,
        cellphone: customerPhone,
        taxId: '' // Optional, can be added if needed
      },
      metadata: {
        items: JSON.stringify(items),
        customerName,
        customerEmail
      }
    };

    const response = await axios.post(
      `${ABACATEPAY_API_URL}/pixQrCode/create`,
      pixPayload,
      {
        headers: {
          'Authorization': `Bearer ${abacatePayApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const { data, error } = response.data;

    if (error) {
      console.error('AbacatePay API error:', error);
      return NextResponse.json(
        { error: 'Failed to create PIX payment' },
        { status: 500 }
      );
    }

    // Create order in database with PIX information
    const order = await prisma.order.create({
      data: {
        paymentMethod: 'PIX',
        pixQrCodeId: data.id,
        pixBrCode: data.brCode,
        pixBrCodeBase64: data.brCodeBase64,
        pixExpiresAt: new Date(data.expiresAt),
        customerName,
        customerEmail,
        customerPhone,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        total,
        currency: 'BRL',
        metadata: JSON.stringify({
          abacatePayId: data.id,
          description
        }),
        items: {
          create: items.map(item => ({
            name: item.name,
            description: item.description || '',
            quantity: item.quantity,
            price: item.price,
            image: item.image
          }))
        }
      }
    });

    return NextResponse.json({
      orderId: order.id,
      pixQrCodeId: data.id,
      brCode: data.brCode,
      brCodeBase64: data.brCodeBase64,
      expiresAt: data.expiresAt,
      amount: data.amount,
      status: data.status
    });

  } catch (error) {
    console.error('Error creating PIX payment:', error);

    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response: { data: { error?: string }; status: number } };
      console.error('AbacatePay API response:', axiosError.response.data);
      return NextResponse.json(
        { error: axiosError.response.data.error || 'Failed to create PIX payment' },
        { status: axiosError.response.status }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
