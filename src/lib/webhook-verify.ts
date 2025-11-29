/**
 * Webhook signature verification utilities
 */

import crypto from 'crypto';

/**
 * Verify AbacatePay webhook signature
 *
 * IMPORTANT: Configure this based on AbacatePay's documentation.
 * You'll need to add ABACATEPAY_WEBHOOK_SECRET to your environment variables.
 *
 * AbacatePay typically uses HMAC SHA256 for webhook signatures.
 * Check their docs at: https://docs.abacatepay.com/webhooks
 *
 * @param payload - The raw request body as string
 * @param signature - The signature from the webhook header
 * @param secret - Your webhook secret from AbacatePay dashboard
 */
export function verifyAbacatePaySignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    console.warn('AbacatePay webhook: No signature provided');
    return false;
  }

  try {
    // Create HMAC SHA256 hash of the payload
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    // Compare signatures using timing-safe comparison
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error('Error verifying AbacatePay signature:', error);
    return false;
  }
}

/**
 * Verify Stripe webhook signature
 * Using Stripe's built-in verification method
 *
 * @param payload - The raw request body as string
 * @param signature - The signature from the Stripe-Signature header
 * @param secret - Your Stripe webhook secret
 */
export function verifyStripeSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    console.warn('Stripe webhook: No signature provided');
    return false;
  }

  try {
    // Stripe uses a different format: t=timestamp,v1=signature
    // Parse the signature header
    const elements = signature.split(',');
    const timestamp = elements.find(e => e.startsWith('t='))?.split('=')[1];
    const sig = elements.find(e => e.startsWith('v1='))?.split('=')[1];

    if (!timestamp || !sig) {
      return false;
    }

    // Create expected signature
    const signedPayload = `${timestamp}.${payload}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(signedPayload)
      .digest('hex');

    // Compare signatures
    return crypto.timingSafeEqual(
      Buffer.from(sig),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error('Error verifying Stripe signature:', error);
    return false;
  }
}

/**
 * Generic HMAC SHA256 signature verification
 *
 * @param payload - The raw request body as string
 * @param signature - The signature to verify
 * @param secret - The webhook secret
 */
export function verifyHmacSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error('Error verifying HMAC signature:', error);
    return false;
  }
}

/**
 * Check if webhook timestamp is recent (prevents replay attacks)
 *
 * @param timestamp - Unix timestamp from webhook
 * @param toleranceSeconds - Maximum age in seconds (default: 5 minutes)
 */
export function isWebhookTimestampValid(
  timestamp: number,
  toleranceSeconds: number = 300
): boolean {
  const now = Math.floor(Date.now() / 1000);
  const age = now - timestamp;

  if (age < 0) {
    console.warn('Webhook timestamp is in the future');
    return false;
  }

  if (age > toleranceSeconds) {
    console.warn(`Webhook timestamp too old: ${age} seconds`);
    return false;
  }

  return true;
}
