import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface RazorpayPaymentFormProps {
  orderId: string;
  amount: number;
  keyId: string;
  guestEmail: string;
  guestName: string;
  bookingId: string;
  onPaymentSuccess: (response: any) => void;
  onPaymentError: (error: any) => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function RazorpayPaymentForm({
  orderId,
  amount,
  keyId,
  guestEmail,
  guestName,
  bookingId,
  onPaymentSuccess,
  onPaymentError,
}: RazorpayPaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handlePayment = async () => {
    if (!window.Razorpay) {
      setError('Razorpay script not loaded. Please refresh and try again.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const options = {
        key: keyId,
        amount: amount * 100, // Convert to paise
        currency: 'INR',
        name: 'Heritage Stay Bookings',
        description: `Booking #${bookingId}`,
        order_id: orderId,
        prefill: {
          name: guestName,
          email: guestEmail,
        },
        handler: onPaymentSuccess,
        modal: {
          ondismiss: () => {
            setLoading(false);
            onPaymentError(new Error('Payment cancelled by user'));
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      setError(err.message || 'Failed to open Razorpay checkout');
      onPaymentError(err);
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        onClick={handlePayment}
        disabled={loading}
        size="lg"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Pay ₹${amount.toLocaleString('en-IN')}`
        )}
      </Button>

      <p className="text-center text-sm text-gray-500">
        Secure payment powered by Razorpay
      </p>
    </div>
  );
}
