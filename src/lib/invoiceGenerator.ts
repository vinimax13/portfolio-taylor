/**
 * Invoice/Receipt Generation System
 *
 * This module handles invoice generation in three ways:
 * 1. Internal receipts (basic PDF/HTML receipts)
 * 2. Focus NFe integration (Brazilian NFe)
 * 3. WebMania integration (alternative NFe service)
 */

import { prisma } from './prisma';

export interface InvoiceData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerCpf?: string;
  items: Array<{
    name: string;
    description?: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  currency: string;
  paymentMethod: string;
}

/**
 * Generate internal receipt/invoice
 * Creates a simple invoice record for orders
 */
export async function generateInternalReceipt(data: InvoiceData) {
  try {
    // Check if invoice already exists
    const existingInvoice = await prisma.invoice.findUnique({
      where: { orderId: data.orderId },
    });

    if (existingInvoice) {
      return existingInvoice;
    }

    // Create invoice record
    const invoice = await prisma.invoice.create({
      data: {
        orderId: data.orderId,
        issuer: 'INTERNAL',
        status: 'ISSUED',
        issuedAt: new Date(),
        metadata: JSON.stringify({
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          items: data.items,
          total: data.total,
        }),
      },
    });

    return invoice;
  } catch (error) {
    console.error('Error generating internal receipt:', error);
    throw new Error('Failed to generate internal receipt');
  }
}

/**
 * Generate NFe using Focus NFe API
 * Requires Focus NFe API credentials in environment variables
 */
export async function generateFocusNFe(data: InvoiceData) {
  const focusApiKey = process.env.FOCUS_NFE_API_KEY;
  const focusApiUrl = process.env.FOCUS_NFE_API_URL || 'https://api.focusnfe.com.br';

  if (!focusApiKey) {
    console.warn('Focus NFe API key not configured, falling back to internal receipt');
    return generateInternalReceipt(data);
  }

  try {
    // Prepare NFe data according to Focus NFe API
    const nfeData = {
      natureza_operacao: 'Venda de mercadoria',
      data_emissao: new Date().toISOString(),
      tipo_documento: '1', // NFe
      destinatario: {
        cpf: data.customerCpf,
        nome_completo: data.customerName,
        email: data.customerEmail,
        telefone: data.customerPhone,
      },
      items: data.items.map((item, index) => ({
        numero_item: index + 1,
        codigo_produto: `PROD${index + 1}`,
        descricao: item.name,
        cfop: '5102', // Venda de mercadoria adquirida
        unidade_comercial: 'UN',
        quantidade_comercial: item.quantity,
        valor_unitario_comercial: item.price,
        valor_bruto: item.quantity * item.price,
      })),
      forma_pagamento: data.paymentMethod === 'PIX' ? '17' : '03', // PIX or Cartão
    };

    const response = await fetch(`${focusApiUrl}/v2/nfe`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(focusApiKey + ':').toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nfe: nfeData }),
    });

    if (!response.ok) {
      throw new Error(`Focus NFe API error: ${response.statusText}`);
    }

    const result = await response.json();

    // Save invoice record
    const invoice = await prisma.invoice.create({
      data: {
        orderId: data.orderId,
        issuer: 'FOCUS_NFE',
        status: result.status === 'autorizado' ? 'ISSUED' : 'PENDING',
        invoiceNumber: result.numero,
        invoiceKey: result.chave_nfe,
        invoiceUrl: result.caminho_pdf,
        invoiceXmlUrl: result.caminho_xml,
        issuedAt: result.status === 'autorizado' ? new Date() : null,
        metadata: JSON.stringify(result),
      },
    });

    return invoice;
  } catch (error) {
    console.error('Error generating Focus NFe:', error);
    // Fallback to internal receipt
    return generateInternalReceipt(data);
  }
}

/**
 * Generate NFe using WebMania API
 * Requires WebMania API credentials in environment variables
 */
export async function generateWebManiaNFe(data: InvoiceData) {
  const webManiaConsumerKey = process.env.WEBMANIA_CONSUMER_KEY;
  const webManiaConsumerSecret = process.env.WEBMANIA_CONSUMER_SECRET;
  const webManiaAccessToken = process.env.WEBMANIA_ACCESS_TOKEN;
  const webManiaApiUrl = 'https://webmaniabr.com/api/1/nfe/emissao/';

  if (!webManiaConsumerKey || !webManiaConsumerSecret || !webManiaAccessToken) {
    console.warn('WebMania API credentials not configured, falling back to internal receipt');
    return generateInternalReceipt(data);
  }

  try {
    // Prepare NFe data according to WebMania API
    const nfeData = {
      ID: data.orderId,
      natureza_operacao: 'Venda de mercadoria',
      tipo_documento: '1',
      finalidade_emissao: '1',
      cnpj_emitente: process.env.COMPANY_CNPJ,
      nome_destinatario: data.customerName,
      cpf_destinatario: data.customerCpf,
      email_destinatario: data.customerEmail,
      telefone_destinatario: data.customerPhone,
      produtos: data.items.map((item, index) => ({
        nome: item.name,
        codigo: `PROD${index + 1}`,
        ncm: '00000000',
        quantidade: item.quantity,
        unidade: 'UN',
        peso: '0.100',
        origem: '0',
        subtotal: (item.quantity * item.price).toFixed(2),
        total: (item.quantity * item.price).toFixed(2),
        classe_imposto: 'REP000000',
      })),
      pedido: {
        pagamento: data.paymentMethod === 'PIX' ? '17' : '03',
        presenca: '2',
        modalidade_frete: '9',
      },
    };

    const response = await fetch(webManiaApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Consumer-Key': webManiaConsumerKey,
        'X-Consumer-Secret': webManiaConsumerSecret,
        'X-Access-Token': webManiaAccessToken,
      },
      body: JSON.stringify(nfeData),
    });

    if (!response.ok) {
      throw new Error(`WebMania API error: ${response.statusText}`);
    }

    const result = await response.json();

    // Save invoice record
    const invoice = await prisma.invoice.create({
      data: {
        orderId: data.orderId,
        issuer: 'WEBMANIA',
        status: result.status === 'aprovado' ? 'ISSUED' : 'PENDING',
        invoiceNumber: result.nfe,
        invoiceKey: result.chave,
        invoiceUrl: result.pdf,
        invoiceXmlUrl: result.xml,
        issuedAt: result.status === 'aprovado' ? new Date() : null,
        metadata: JSON.stringify(result),
      },
    });

    return invoice;
  } catch (error) {
    console.error('Error generating WebMania NFe:', error);
    // Fallback to internal receipt
    return generateInternalReceipt(data);
  }
}

/**
 * Main function to generate invoice based on configuration
 */
export async function generateInvoice(data: InvoiceData) {
  const invoiceProvider = process.env.INVOICE_PROVIDER || 'INTERNAL';

  switch (invoiceProvider) {
    case 'FOCUS_NFE':
      return generateFocusNFe(data);
    case 'WEBMANIA':
      return generateWebManiaNFe(data);
    default:
      return generateInternalReceipt(data);
  }
}
