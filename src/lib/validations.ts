/**
 * Zod validation schemas for API endpoints
 */

import { z } from 'zod';

// ============================================
// AUTHENTICATION SCHEMAS
// ============================================

export const registerSchema = z.object({
  email: z.string().email('Email inválido').toLowerCase(),
  password: z.string()
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .max(100, 'A senha deve ter no máximo 100 caracteres')
    .regex(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'A senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'A senha deve conter pelo menos um número'),
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),
  phone: z.string()
    .regex(/^\+?[1-9]\d{1,14}$/, 'Telefone inválido')
    .optional()
    .or(z.literal('')),
  cpf: z.string()
    .regex(/^\d{11}$/, 'CPF deve conter 11 dígitos')
    .optional()
    .or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido').toLowerCase(),
  password: z.string().min(1, 'Senha é obrigatória'),
});

// ============================================
// CHECKOUT SCHEMAS
// ============================================

export const checkoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    name: z.string().min(1),
    price: z.number().positive(),
    quantity: z.number().int().positive(),
    size: z.string().optional(),
    color: z.string().optional(),
  })).min(1, 'Carrinho não pode estar vazio'),
  total: z.number().positive(),
  paymentMethod: z.enum(['card', 'pix']),
  customerEmail: z.string().email('Email inválido'),
  customerName: z.string().min(2, 'Nome inválido'),
});

// ============================================
// PRODUCT SCHEMAS
// ============================================

export const createProductSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(200),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  price: z.number().positive('Preço deve ser positivo'),
  category: z.string().min(1, 'Categoria é obrigatória'),
  subcategory: z.string().optional(),
  brand: z.string().optional(),
  stock: z.number().int().min(0, 'Estoque não pode ser negativo').default(0),
  images: z.array(z.string().url('URL de imagem inválida')).min(1, 'Pelo menos uma imagem é obrigatória'),
  sizes: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  sortBy: z.enum(['price', 'name', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// ============================================
// RETURN/REFUND SCHEMAS
// ============================================

export const createReturnSchema = z.object({
  orderId: z.string().min(1, 'ID do pedido é obrigatório'),
  reason: z.enum([
    'wrong_product',
    'defective',
    'not_as_described',
    'changed_mind',
    'other'
  ]),
  reasonDetails: z.string()
    .min(10, 'Forneça mais detalhes sobre o motivo (mínimo 10 caracteres)')
    .max(1000, 'Detalhes muito longos (máximo 1000 caracteres)'),
  refundMethod: z.enum(['original_payment', 'bank_transfer', 'store_credit']),
  bankDetails: z.object({
    bankName: z.string(),
    accountType: z.enum(['corrente', 'poupanca']),
    agencia: z.string(),
    conta: z.string(),
    cpfCnpj: z.string(),
  }).optional(),
});

// ============================================
// ORDER SCHEMAS
// ============================================

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
    'refunded'
  ]),
  trackingCode: z.string().optional(),
  notes: z.string().max(500).optional(),
});

// ============================================
// PAYMENT SCHEMAS
// ============================================

export const pixPaymentSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().positive(),
    price: z.number().positive(),
  })).min(1),
  customerEmail: z.string().email(),
  customerName: z.string().min(2),
  total: z.number().positive(),
});

// ============================================
// WEBHOOK SCHEMAS
// ============================================

export const stripeWebhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({
    object: z.any(),
  }),
});

export const abacatepayWebhookSchema = z.object({
  status: z.string(),
  metadata: z.object({
    orderId: z.string().optional(),
  }).optional(),
  // Add more fields as needed based on AbacatePay webhook structure
});

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Validate and parse request body with Zod schema
 */
export async function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): Promise<{ success: true; data: T } | { success: false; errors: z.ZodError }> {
  try {
    const validData = schema.parse(data);
    return { success: true, data: validData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
}

/**
 * Format Zod errors into a user-friendly message
 */
export function formatZodErrors(errors: z.ZodError): string {
  return errors.issues.map(err => `${err.path.join('.')}: ${err.message}`).join(', ');
}

/**
 * Sanitize HTML to prevent XSS attacks
 * Use this for user-generated content that may contain HTML
 */
export function sanitizeHtml(dirty: string): string {
  // Basic sanitization - in production, use DOMPurify or similar
  return dirty
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate CPF (Brazilian tax ID)
 */
export function validateCPF(cpf: string): boolean {
  cpf = cpf.replace(/[^\d]/g, '');

  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false; // All digits the same

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf.charAt(i)) * (10 - i);
  }
  let digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  if (digit !== parseInt(cpf.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf.charAt(i)) * (11 - i);
  }
  digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  if (digit !== parseInt(cpf.charAt(10))) return false;

  return true;
}
