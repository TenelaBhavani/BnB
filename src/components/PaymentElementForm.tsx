import React, { useState, useCallback, useEffect } from 'react';
import { AlertCircle, CheckCircle, CreditCard } from 'lucide-react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { StripePaymentElementOptions } from '@stripe/stripe-js';

interface PaymentElementFormProps {
  clientSecret: string;
  bookingId: string;
  grandTotal: number;
  onPaymentSuccess: (bookingId: string) => void;
  onPaymentError?: (error: string) => void;
  t?: Record<string, string>;
}

type PaymentStatus = 'idle' | 'processing' | 'requires_action' | 'succeeded' | 'failed';

const defaultTranslations: Record<string, string> = {
  paymentDetails: 'Payment Details',
  payNow: 'Pay Now',
  processing: 'Processing payment...',
  authenticating: 'Redirecting to secure authentication...',
  paymentFailed: 'Payment failed. Please try again or contact support.',
  paymentDeclined: 'Your payment was declined. Please check your card details.',
  networkError: 'Network error. Please check your connection and try again.',
  unexpectedError: 'An unexpected error occurred. Please try again.',
  tryAgain: 'Try Again',
  contactSupport: 'Contact Support',
  total: 'Total',
};

export const PaymentElementForm = ({
  clientSecret,
  bookingId,
  grandTotal,
  onPaymentSuccess,
  onPaymentError,
  t = {},
}: PaymentElementFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const translations = { ...defaultTranslations, ...t };

  // Disable form submission if Stripe hasn't loaded
  useEffect(() => {
    if (!stripe || !elements) {
      console.log('Stripe or Elements not loaded yet');
    }
  }, [stripe, elements]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!stripe || !elements) {
        setErrorMsg(translations.unexpectedError);
        onPaymentError?.(translations.unexpectedError);
        return;
      }

      setIsProcessing(true);
      setPaymentStatus('processing');
      setErrorMsg(null);

      try {
        // Confirm payment with Stripe Payment Element
        // This handles 3D Secure, SCA, and other payment method requirements automatically
        const { error, paymentIntent } = await stripe.confirmPayment({
          elements,
          clientSecret,
          confirmParams: {
            return_url: `${window.location.origin}/`,
          },
          redirect: 'if_required', // Don't redirect immediately, handle in code
        });

        if (error) {
          // Handle payment errors
          const errorCode = error.code;

          if (errorCode === 'requires_action') {
            setPaymentStatus('requires_action');
            setErrorMsg(translations.authenticating);
            console.log('3D Secure or additional authentication required');
          } else if (errorCode === 'card_declined') {
            setPaymentStatus('failed');
            setErrorMsg(translations.paymentDeclined);
            onPaymentError?.(translations.paymentDeclined);
          } else {
            setPaymentStatus('failed');
            const message = error.message || translations.paymentFailed;
            setErrorMsg(message);
            onPaymentError?.(message);
          }
        } else if (paymentIntent && paymentIntent.status === 'succeeded') {
          // Payment succeeded
          setPaymentStatus('succeeded');
          setErrorMsg(null);
          onPaymentSuccess(bookingId);
        } else if (paymentIntent && paymentIntent.status === 'requires_action') {
          // 3D Secure or SCA required - redirect will happen automatically
          setPaymentStatus('requires_action');
          setErrorMsg(translations.authenticating);
        } else {
          setPaymentStatus('failed');
          setErrorMsg(translations.paymentFailed);
          onPaymentError?.(translations.paymentFailed);
        }
      } catch (err) {
        setPaymentStatus('failed');
        const errorMessage = err instanceof Error ? err.message : translations.unexpectedError;

        if (errorMessage.includes('network')) {
          setErrorMsg(translations.networkError);
          onPaymentError?.(translations.networkError);
        } else {
          setErrorMsg(errorMessage);
          onPaymentError?.(errorMessage);
        }

        console.error('Payment error:', err);
      } finally {
        setIsProcessing(false);
      }
    },
    [stripe, elements, clientSecret, bookingId, onPaymentSuccess, onPaymentError, translations]
  );

  const isLoading = isProcessing || paymentStatus === 'processing';
  const isDisabled = isLoading || !stripe || !elements || paymentStatus === 'succeeded';

  const paymentElementOptions: StripePaymentElementOptions = {
    layout: 'tabs',
    defaultValues: {
      billingDetails: {
        address: {
          country: 'US',
        },
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Alert */}
      {errorMsg && paymentStatus !== 'requires_action' && (
        <div className="bg-red-50 border border-red-200 p-4 rounded flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div className="flex-1">
            <p className="text-red-800 font-body text-sm">{errorMsg}</p>
            {paymentStatus === 'failed' && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentStatus('idle');
                    setErrorMsg(null);
                  }}
                  className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200 transition-colors font-body uppercase tracking-wider"
                >
                  {translations.tryAgain}
                </button>
                <a
                  href="mailto:support@heritagestay.com"
                  className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200 transition-colors font-body uppercase tracking-wider"
                >
                  {translations.contactSupport}
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Authentication Status */}
      {paymentStatus === 'requires_action' && (
        <div className="bg-blue-50 border border-blue-200 p-4 rounded flex items-start gap-3">
          <div className="animate-spin">
            <CreditCard className="text-blue-600" size={20} />
          </div>
          <p className="text-blue-800 font-body text-sm">{translations.authenticating}</p>
        </div>
      )}

      {/* Success Status */}
      {paymentStatus === 'succeeded' && (
        <div className="bg-green-50 border border-green-200 p-4 rounded flex items-start gap-3">
          <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-green-800 font-body text-sm">Payment successful! Processing booking...</p>
        </div>
      )}

      {/* Payment Element Section */}
      <div className="border-t border-border pt-6">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard size={18} className="text-accent" />
          <h3 className="font-heading text-xl text-foreground">{translations.paymentDetails}</h3>
        </div>

        {stripe && elements ? (
          <div className="bg-background p-4 rounded border border-border">
            <PaymentElement options={paymentElementOptions} />
          </div>
        ) : (
          <div className="bg-background p-4 rounded border border-border text-sm text-muted-foreground font-body animate-pulse">
            Loading payment methods...
          </div>
        )}
      </div>

      {/* Price Summary */}
      <div className="bg-secondary p-4 rounded border border-border">
        <div className="flex justify-between font-heading text-lg text-foreground">
          <span>{translations.total}</span>
          <span>₹{grandTotal.toLocaleString()}</span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isDisabled}
        className="btn-luxury-filled w-full justify-center text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading && <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />}
        <span>
          {isLoading
            ? paymentStatus === 'requires_action'
              ? translations.authenticating
              : translations.processing
            : paymentStatus === 'succeeded'
              ? 'Payment Complete'
              : `${translations.payNow} — ₹${grandTotal.toLocaleString()}`}
        </span>
      </button>

      {/* Security Info */}
      <p className="text-xs text-muted-foreground text-center font-body italic">
        Your payment information is secured by Stripe. We never store your full card details.
      </p>
    </form>
  );
};

export default PaymentElementForm;
