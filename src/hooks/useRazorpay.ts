import ApiClient from '@/services/apiClient';

/**
 * Create Razorpay order for a booking
 */
export async function createRazorpayOrder(
  bookingId: string,
  totalPrice: number,
  guestEmail: string,
  guestName: string = 'Guest'
) {
  try {
    console.log('💳 Creating Razorpay order for booking:', bookingId);

    const data = await ApiClient.post<any>('/api/payments/create-order', {
      bookingId,
      totalPrice,
      guestEmail,
      guestName,
    });

    console.log('✅ Razorpay order created:', data.orderId);
    return data;
  } catch (error) {
    console.error('❌ Error creating Razorpay order:', error);
    throw error;
  }
}

/**
 * Verify Razorpay payment
 */
export async function verifyRazorpayPayment(
  bookingId: string,
  razorpayPaymentId: string,
  razorpayOrderId: string,
  razorpaySignature: string
) {
  try {
    console.log('🔍 Verifying Razorpay payment:', razorpayPaymentId);

    const data = await ApiClient.post<any>('/api/payments/verify', {
      bookingId,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
    });

    console.log('✅ Payment verified successfully');
    return data;
  } catch (error) {
    console.error('❌ Error verifying payment:', error);
    throw error;
  }
}

/**
 * Record payment failure
 */
export async function recordPaymentFailure(
  bookingId: string,
  reason: string = 'Payment failed'
) {
  try {
    const data = await ApiClient.post<any>('/api/payments/payment-failed', {
      bookingId,
      reason,
    });

    console.log('❌ Payment failure recorded');
    return data;
  } catch (error) {
    console.error('Error recording payment failure:', error);
    throw error;
  }
}

/**
 * Check payment status
 */
export async function checkPaymentStatus(bookingId: string) {
  try {
    const data = await ApiClient.get<any>(`/api/payments/status/${bookingId}`);
    return data;
  } catch (error) {
    console.error('Error checking payment status:', error);
    throw error;
  }
}
