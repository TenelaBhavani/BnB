import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Booking from '../models/Booking.js';
import { verifyAuth, AuthRequest } from '../middleware/auth.js';
import { adminAuth, AdminRequest } from '../middleware/adminAuth.js';
import {
  sendBookingConfirmationEmail,
  sendPaymentSuccessEmail,
  sendPaymentFailureEmail,
  sendRefundEmail,
} from '../services/emailService.js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

const router = Router();

/**
 * Create a Razorpay Order for a booking
 * POST /api/payments/create-order
 */
router.post(
  '/create-order',
  [
    body('bookingId').notEmpty().withMessage('Booking ID is required'),
    body('totalPrice').isFloat({ min: 0.01 }).withMessage('Total price must be positive'),
    body('guestEmail').isEmail().withMessage('Valid email is required'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { bookingId, totalPrice, guestEmail, guestName = 'Guest' } = req.body;

      // Verify the booking exists
      const booking = await Booking.findById(bookingId);
      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      // If booking has a userId (authenticated user), verify it matches the request
      const authUserId = (req as any).userId;
      if (booking.userId && authUserId && booking.userId.toString() !== authUserId) {
        res.status(403).json({ message: 'Unauthorized to access this booking' });
        return;
      }

      // Amount in paise (smallest currency unit)
      const amountInPaise = Math.round(totalPrice * 100);

      // Create Razorpay order
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `booking_${bookingId}`,
        notes: {
          bookingId: bookingId,
          guestEmail: guestEmail,
          guestName: guestName,
          userId: authUserId || 'guest',
        },
      });

      // Update booking with order details
      booking.razorpayOrderId = order.id;
      booking.paymentStatus = 'pending';
      await booking.save();

      res.status(200).json({
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    } catch (error: any) {
      console.error('Error creating Razorpay order:', error);
      res.status(500).json({
        message: error.message || 'Error creating order',
      });
    }
  }
);

/**
 * Verify payment and update booking
 * POST /api/payments/verify
 */
router.post(
  '/verify',
  [
    body('bookingId').notEmpty().withMessage('Booking ID is required'),
    body('razorpayPaymentId').notEmpty().withMessage('Payment ID is required'),
    body('razorpayOrderId').notEmpty().withMessage('Order ID is required'),
    body('razorpaySignature').notEmpty().withMessage('Signature is required'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { bookingId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

      // Verify signature
      const sign = razorpayOrderId + '|' + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
        .update(sign)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        res.status(400).json({ message: 'Invalid payment signature' });
        return;
      }

      // Update booking with payment details
      const booking = await Booking.findByIdAndUpdate(
        bookingId,
        {
          paymentStatus: 'completed',
          status: 'confirmed',
          razorpayPaymentId: razorpayPaymentId,
          razorpayOrderId: razorpayOrderId,
        },
        { new: true }
      );

      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      console.log(`✅ Payment verified for booking: ${bookingId}`, {
        paymentId: razorpayPaymentId,
        amount: booking.totalPrice,
      });

      // Send payment success email
      try {
        await sendPaymentSuccessEmail(booking);
      } catch (emailError) {
        console.error('Error sending payment success email:', emailError);
      }

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        booking: booking,
      });
    } catch (error: any) {
      console.error('Error verifying payment:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error verifying payment',
      });
    }
  }
);

/**
 * Handle payment failure
 * POST /api/payments/payment-failed
 */
router.post(
  '/payment-failed',
  [
    body('bookingId').notEmpty().withMessage('Booking ID is required'),
    body('reason').optional().isString().withMessage('Reason must be a string'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { bookingId, reason = 'Payment failed' } = req.body;

      const booking = await Booking.findByIdAndUpdate(
        bookingId,
        {
          paymentStatus: 'failed',
        },
        { new: true }
      );

      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      console.log(`❌ Payment failed for booking: ${bookingId}`, { reason });

      // Send payment failure email
      try {
        await sendPaymentFailureEmail(booking, reason);
      } catch (emailError) {
        console.error('Error sending payment failure email:', emailError);
      }

      res.status(200).json({
        success: true,
        message: 'Payment failure recorded',
      });
    } catch (error: any) {
      console.error('Error recording payment failure:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error recording payment failure',
      });
    }
  }
);

/**
 * Get payment status
 * GET /api/payments/status/:bookingId
 */
router.get(
  '/status/:bookingId',
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { bookingId } = req.params;

      const booking = await Booking.findById(bookingId);
      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          bookingId: booking._id,
          bookingStatus: booking.status,
          paymentStatus: booking.paymentStatus,
          totalPrice: booking.totalPrice,
          razorpayPaymentId: booking.razorpayPaymentId,
          razorpayOrderId: booking.razorpayOrderId,
        },
      });
    } catch (error: any) {
      console.error('Error getting payment status:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error getting payment status',
      });
    }
  }
);

/**
 * Refund a booking payment (user can refund their own, admin can refund any)
 * POST /api/payments/:bookingId/refund
 */
router.post(
  '/:bookingId/refund',
  verifyAuth,
  [
    body('reason').isString().withMessage('Reason is required'),
    body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be positive'),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { bookingId } = req.params;
      const { reason, amount } = req.body;

      const booking = await Booking.findById(bookingId);
      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      // Only allow user to refund their own booking
      if (booking.userId && booking.userId.toString() !== req.userId) {
        res.status(403).json({ message: 'Unauthorized to refund this booking' });
        return;
      }

      if (booking.paymentStatus !== 'completed') {
        res.status(400).json({ message: 'Only completed payments can be refunded' });
        return;
      }

      if (!booking.razorpayPaymentId) {
        res.status(400).json({ message: 'No Razorpay payment found for this booking' });
        return;
      }

      // Create refund
      const amountInPaise = amount ? Math.round(amount * 100) : undefined;
      const refund = await razorpay.payments.refund(booking.razorpayPaymentId, {
        amount: amountInPaise,
        notes: {
          reason: reason,
          bookingId: bookingId,
        },
      });

      // Update booking
      await Booking.findByIdAndUpdate(
        bookingId,
        {
          paymentStatus: 'refunded',
          status: 'cancelled',
          refundAmount: amountInPaise ? amountInPaise / 100 : booking.totalPrice,
          refundReason: reason,
        },
        { new: true }
      );

      // Send refund email
      try {
        const refundedAmount = amountInPaise ? amountInPaise / 100 : booking.totalPrice;
        await sendRefundEmail(booking, refundedAmount);
      } catch (emailError) {
        console.error('Error sending refund email:', emailError);
      }

      console.log(`✅ Refund processed for booking ${bookingId}`, {
        refundId: refund.id,
        amount: refund.amount,
      });

      res.status(200).json({
        success: true,
        message: 'Refund processed successfully',
        refundId: refund.id,
        refundAmount: refund.amount ? refund.amount / 100 : undefined,
      });
    } catch (error: any) {
      console.error('Error processing refund:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error processing refund',
      });
    }
  }
);

/**
 * Admin endpoint: Refund any booking
 * POST /api/payments/admin/:bookingId/refund
 */
router.post(
  '/admin/:bookingId/refund',
  adminAuth,
  [
    body('reason').isString().withMessage('Reason is required'),
    body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be positive'),
  ],
  async (req: AdminRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { bookingId } = req.params;
      const { reason, amount } = req.body;

      const booking = await Booking.findById(bookingId);
      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      if (booking.paymentStatus !== 'completed') {
        res.status(400).json({ message: 'Only completed payments can be refunded' });
        return;
      }

      if (!booking.razorpayPaymentId) {
        res.status(400).json({ message: 'No Razorpay payment found for this booking' });
        return;
      }

      const amountInPaise = amount ? Math.round(amount * 100) : undefined;
      const refund = await razorpay.payments.refund(booking.razorpayPaymentId, {
        amount: amountInPaise,
        notes: {
          reason: reason,
          bookingId: bookingId,
          issuedBy: 'admin',
        },
      });

      const updatedBooking = await Booking.findByIdAndUpdate(
        bookingId,
        {
          paymentStatus: 'refunded',
          status: 'cancelled',
          refundAmount: amountInPaise ? amountInPaise / 100 : booking.totalPrice,
          refundReason: reason,
        },
        { new: true }
      );

      try {
        const refundedAmount = amountInPaise ? amountInPaise / 100 : booking.totalPrice;
        await sendRefundEmail(updatedBooking!, refundedAmount);
      } catch (emailError) {
        console.error('Error sending refund email:', emailError);
      }

      res.status(200).json({
        success: true,
        message: 'Refund processed successfully',
        refundId: refund.id,
        refundAmount: refund.amount ? refund.amount / 100 : undefined,
      });
    } catch (error: any) {
      console.error('Error processing admin refund:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error processing refund',
      });
    }
  }
);

export default router;
