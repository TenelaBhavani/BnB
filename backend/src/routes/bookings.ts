import { Router, Response, Request } from 'express';
import { body, validationResult, query } from 'express-validator';
import Booking from '../models/Booking.js';
import { verifyAuth, AuthRequest } from '../middleware/auth.js';
import { adminAuth, AdminRequest } from '../middleware/adminAuth.js';
import { checkPropertyAvailability, calculatePriceBreakdown, isRoomAvailable } from '../lib/availability.js';
import { sendBookingConfirmationEmail } from '../services/emailService.js';

const router = Router();

// Get user's bookings (auth required)
router.get('/user/bookings', verifyAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await Booking.find({ userId: req.userId })
      .populate('propertyId')
      .populate('roomTypeId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error: any) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ message: error.message || 'Error fetching bookings' });
  }
});

// Get all bookings (admin only)
router.get('/admin/all', adminAuth, async (req: AdminRequest, res: Response): Promise<void> => {
  try {
    const { status, propertyId } = req.query;
    const filter: any = {};

    if (status) filter.status = status;
    if (propertyId) filter.propertyId = propertyId;

    const bookings = await Booking.find(filter)
      .populate('userId')
      .populate('propertyId')
      .populate('roomTypeId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error: any) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: error.message || 'Error fetching bookings' });
  }
});

// Check availability of rooms in a property for given dates (public endpoint)
router.get(
  '/availability/:propertyId',
  [
    query('checkIn').isISO8601().withMessage('Invalid check-in date'),
    query('checkOut').isISO8601().withMessage('Invalid check-out date'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { propertyId } = req.params;
      const { checkIn, checkOut } = req.query;

      const checkInDate = new Date(checkIn as string);
      const checkOutDate = new Date(checkOut as string);

      // Validate that check-in is before check-out
      if (checkInDate >= checkOutDate) {
        res.status(400).json({ message: 'Check-out date must be after check-in date' });
        return;
      }

      const availability = await checkPropertyAvailability(propertyId, checkInDate, checkOutDate);

      res.status(200).json({
        success: true,
        data: availability,
        checkIn: checkInDate.toISOString(),
        checkOut: checkOutDate.toISOString(),
      });
    } catch (error: any) {
      console.error('Error checking availability:', error);
      res.status(500).json({ message: error.message || 'Error checking availability' });
    }
  }
);

// Calculate price breakdown for a booking (public endpoint)
router.post(
  '/calculate-price',
  [
    body('roomTypeId').notEmpty().withMessage('Room Type ID is required'),
    body('roomCount').isInt({ min: 1 }).withMessage('Room count must be at least 1'),
    body('checkIn').isISO8601().withMessage('Invalid check-in date'),
    body('checkOut').isISO8601().withMessage('Invalid check-out date'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { roomTypeId, roomCount, checkIn, checkOut } = req.body;

      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      // Validate dates
      if (checkInDate >= checkOutDate) {
        res.status(400).json({ message: 'Check-out date must be after check-in date' });
        return;
      }

      // Calculate number of nights
      const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

      // Verify room availability
      const available = await isRoomAvailable(roomTypeId, checkInDate, checkOutDate, roomCount);

      if (!available) {
        res.status(400).json({
          success: false,
          message: 'Not enough rooms available for the selected dates',
        });
        return;
      }

      // Calculate price breakdown
      const priceBreakdown = await calculatePriceBreakdown(roomTypeId, roomCount, nights);

      res.status(200).json({
        success: true,
        data: priceBreakdown,
      });
    } catch (error: any) {
      console.error('Error calculating price:', error);
      res.status(500).json({ message: error.message || 'Error calculating price' });
    }
  }
);

// Create new booking (supports both authenticated users and guests)
// Supports two flows:
// 1. Full booking with roomTypeId + roomCount (legacy)
// 2. Simplified booking with roomId (payment-first flow)
router.post(
  '/',
  [
    body('propertyId').notEmpty().withMessage('Property ID is required'),
    body('checkIn').isISO8601().withMessage('Invalid check-in date'),
    body('checkOut').isISO8601().withMessage('Invalid check-out date'),
    body('guestCount').isInt({ min: 1 }).withMessage('Guest count must be at least 1'),
    body('guestName').trim().notEmpty().withMessage('Guest name is required'),
    body('guestEmail').isEmail().withMessage('Valid email is required'),
    body('guestPhone').trim().notEmpty().withMessage('Phone number is required'),
    body('totalPrice').isFloat({ min: 0.01 }).withMessage('Total price must be positive'),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const {
        propertyId,
        roomId,
        roomTypeId,
        roomCount = 1,
        checkIn,
        checkOut,
        guestCount,
        guests = guestCount,
        guestName,
        guestEmail,
        guestPhone,
        totalPrice,
        taxAmount,
        notes,
        paymentMethod,
        paymentStatus = 'pending',
        status = 'pending',
      } = req.body;

      // Get userId from auth token if available (for logged-in users)
      // For guests, userId will be undefined
      const userId = (req as any).userId;

      // Validate check-in is before check-out
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      if (checkInDate >= checkOutDate) {
        res.status(400).json({ message: 'Check-out date must be after check-in date' });
        return;
      }

      // Support both new (roomId) and old (roomTypeId) flow
      const effectiveRoomTypeId = roomId || roomTypeId;
      if (!effectiveRoomTypeId) {
        res.status(400).json({ message: 'Room ID or Room Type ID is required' });
        return;
      }

      // Calculate tax if not provided (10% default)
      const calculatedTaxAmount = taxAmount || Math.round(totalPrice * 0.1 * 100) / 100;

      const booking = new Booking({
        userId: userId || null,
        propertyId,
        roomTypeId: effectiveRoomTypeId,
        roomCount,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests: guests || guestCount,
        guestName,
        guestEmail,
        guestPhone,
        totalPrice,
        taxAmount: calculatedTaxAmount,
        notes: notes || '',
        paymentMethod: paymentMethod || undefined,
        status,
        paymentStatus,
      });

      await booking.save();

      // Send booking confirmation email (optional, can fail without affecting booking creation)
      try {
        await sendBookingConfirmationEmail(booking);
      } catch (emailError) {
        console.error('Error sending booking confirmation email:', emailError);
        // Don't fail the booking creation if email fails
      }

      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking,
      });
    } catch (error: any) {
      console.error('Error creating booking:', error);
      res.status(500).json({ message: error.message || 'Error creating booking' });
    }
  }
);

// Update booking (user can update their own, admin can update any)
// Supports updating status, paymentStatus, paymentIntentId, and other fields
router.put(
  '/:id',
  verifyAuth,
  [
    body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Invalid status'),
    body('paymentStatus').optional().isIn(['pending', 'completed', 'failed', 'refunded']).withMessage('Invalid payment status'),
    body('paymentIntentId').optional().isString().withMessage('Payment intent ID must be a string'),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const booking = await Booking.findById(req.params.id);

      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      // Check if user owns the booking (or is admin - admin check would be in middleware)
      if (booking.userId && booking.userId.toString() !== req.userId) {
        res.status(403).json({ message: 'Unauthorized to update this booking' });
        return;
      }

      // Update allowed fields
      const { status, paymentStatus, notes } = req.body;

      if (status) booking.status = status;
      if (paymentStatus) booking.paymentStatus = paymentStatus;
      if (notes !== undefined) booking.notes = notes;

      await booking.save();

      res.status(200).json({
        success: true,
        message: 'Booking updated successfully',
        data: booking,
      });
    } catch (error: any) {
      console.error('Error updating booking:', error);
      res.status(500).json({ message: error.message || 'Error updating booking' });
    }
  }
);

// Update booking status (admin only)
router.put(
  '/:id/status',
  adminAuth,
  [body('status').isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Invalid status')],
  async (req: AdminRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { status } = req.body;

      const booking = await Booking.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      );

      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Booking status updated successfully',
        data: booking,
      });
    } catch (error: any) {
      console.error('Error updating booking:', error);
      res.status(500).json({ message: error.message || 'Error updating booking' });
    }
  }
);

// Update payment status (admin only)
router.put(
  '/:id/payment-status',
  adminAuth,
  [body('paymentStatus').isIn(['pending', 'completed', 'failed']).withMessage('Invalid payment status')],
  async (req: AdminRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { paymentStatus } = req.body;

      const booking = await Booking.findByIdAndUpdate(
        req.params.id,
        { paymentStatus },
        { new: true, runValidators: true }
      );

      if (!booking) {
        res.status(404).json({ message: 'Booking not found' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Booking payment status updated successfully',
        data: booking,
      });
    } catch (error: any) {
      console.error('Error updating booking:', error);
      res.status(500).json({ message: error.message || 'Error updating booking' });
    }
  }
);

// Get booking by ID (anyone can view by public ID, or auth user can view their own)
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('propertyId')
      .populate('roomTypeId')
      .populate('userId');

    if (!booking) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error: any) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ message: error.message || 'Error fetching booking' });
  }
});

export default router;
