import { useMemo } from 'react';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import ApiClient from '@/services/apiClient';

/**
 * Custom hook to get Stripe instance
 * Uses loadStripe from @stripe/stripe-js to properly initialize Stripe
 * Initializes Stripe with the public key from .env
 */
export function useStripePromise(): Promise<Stripe | null> {
  const stripePromise = useMemo(() => {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    
    if (!publishableKey) {
      console.error('🔴 Stripe publishable key is not configured');
      console.error('   Add VITE_STRIPE_PUBLISHABLE_KEY to your .env file');
      return Promise.resolve(null);
    }
    
    console.log('✅ Loading Stripe with publishable key:', publishableKey.substring(0, 20) + '...');
    return loadStripe(publishableKey);
  }, []);

  return stripePromise;
}

/**
 * Create payment intent for a booking
 * POST /api/payments/create-intent
 * Returns: { success, clientSecret, paymentIntentId }
 */
export async function createPaymentIntent(
  bookingId: string,
  totalPrice: number,
  guestEmail: string,
  currency: string = 'usd'
) {
  try {
    console.log('💳 Creating payment intent for booking:', bookingId);
    
    const data = await ApiClient.post<any>('/api/payments/create-intent', {
      bookingId,
      totalPrice,
      guestEmail,
      currency,
    });

    console.log('✅ Payment intent created:', data.paymentIntentId);
    return data;
  } catch (error) {
    console.error('❌ Error creating payment intent:', error);
    throw error;
  }
}

/**
 * Confirm payment with Payment Element (handles 3D Secure automatically)
 * stripe.confirmPayment() must be called from client with Payment Element
 */
export async function confirmPaymentWithElements(
  stripe: any,
  elements: any,
  clientSecret: string,
  redirectUrl: string
) {
  if (!stripe || !elements) {
    throw new Error('Stripe not initialized');
  }

  try {
    const result = await stripe.confirmPayment({
      elements,
      clientSecret,
      confirmParams: {
        return_url: redirectUrl,
      },
    });

    return result;
  } catch (error) {
    console.error('Error confirming payment:', error);
    throw error;
  }
}

/**
 * Check payment status
 * GET /api/payments/status/:bookingId
 * Returns: { status, paymentIntentId, bookingId, error? }
 */
export async function checkPaymentStatus(bookingId: string) {
  try {
    console.log('🔍 Checking payment status for booking:', bookingId);
    
    const data = await ApiClient.get<any>(`/api/payments/status/${bookingId}`);

    console.log('✅ Payment status:', data);
    return data;
  } catch (error) {
    console.error('❌ Error checking payment status:', error);
    throw error;
  }
}

/**
 * Retry failed payment
 * PUT /api/payments/:bookingId/retry
 * Returns: { success, clientSecret, paymentIntentId }
 */
export async function retryPayment(bookingId: string) {
  try {
    console.log('🔄 Retrying payment for booking:', bookingId);
    
    const data = await ApiClient.put<any>(`/api/payments/${bookingId}/retry`, {});

    console.log('✅ Payment retry created new intent:', data.paymentIntentId);
    return data;
  } catch (error) {
    console.error('❌ Error retrying payment:', error);
    throw error;
  }
}

/**
 * Process refund for a booking
 * POST /api/payments/:bookingId/refund
 * Returns: { success, refundId, refundAmount }
 */
export async function refundPayment(
  bookingId: string,
  amount?: number,
  reason?: string
) {
  try {
    console.log('💰 Processing refund for booking:', bookingId);
    
    const response = await fetch(`http://localhost:3001/api/payments/${bookingId}/refund`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        amount,
        reason,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('❌ Refund failed:', error);
      throw new Error(error.message || 'Failed to process refund');
    }

    const data = await response.json();
    console.log('✅ Refund processed:', data.refundId, data.refundAmount);
    return data;
  } catch (error) {
    console.error('❌ Error processing refund:', error);
    throw error;
  }
}
