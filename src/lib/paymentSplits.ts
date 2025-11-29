/**
 * Payment Split Configuration
 *
 * This file manages the payment split logic for the e-commerce platform.
 * Sales are automatically divided between configured payees.
 */

export interface PayeeSplit {
  name: string;
  email: string;
  percentage: number;
  pixKey?: string;
  bankDetails?: string;
  stripeAccountId?: string;
}

/**
 * Default payment split configuration
 * 30% goes to one person, 70% to another
 */
export const DEFAULT_PAYMENT_SPLITS: PayeeSplit[] = [
  {
    name: "Beneficiário 1 (30%)",
    email: "beneficiario1@example.com",
    percentage: 30.0,
    pixKey: "", // Add PIX key here
    bankDetails: "", // Add bank details as JSON string if needed
    stripeAccountId: "", // Add Stripe Connect account ID if using automated transfers
  },
  {
    name: "Beneficiário 2 (70%)",
    email: "beneficiario2@example.com",
    percentage: 70.0,
    pixKey: "", // Add PIX key here
    bankDetails: "", // Add bank details as JSON string if needed
    stripeAccountId: "", // Add Stripe Connect account ID if using automated transfers
  },
];

/**
 * Validates that payment splits sum to 100%
 */
export function validatePaymentSplits(splits: PayeeSplit[]): boolean {
  const total = splits.reduce((sum, split) => sum + split.percentage, 0);
  return Math.abs(total - 100) < 0.01; // Allow for floating point precision errors
}

/**
 * Calculates the amount for each payee based on the total order amount
 */
export function calculateSplitAmounts(
  totalAmount: number,
  splits: PayeeSplit[] = DEFAULT_PAYMENT_SPLITS
): Array<{ payee: PayeeSplit; amount: number }> {
  if (!validatePaymentSplits(splits)) {
    throw new Error("Payment splits must sum to 100%");
  }

  return splits.map((payee) => ({
    payee,
    amount: (totalAmount * payee.percentage) / 100,
  }));
}

/**
 * Get active payment splits configuration
 * This can be extended to fetch from database or environment variables
 */
export async function getActivePaymentSplits(): Promise<PayeeSplit[]> {
  // For now, return default splits
  // In the future, this could query the Payee table for active payees
  return DEFAULT_PAYMENT_SPLITS;
}
