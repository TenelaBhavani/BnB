import mongoose, { Schema, Document, ObjectId } from 'mongoose';

export interface IBooking extends Document {
  userId?: ObjectId | null;
  propertyId: ObjectId;
  roomTypeId: ObjectId;
  roomCount: number;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  totalPrice: number;
  taxAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod?: 'card' | 'bank-transfer' | 'upi';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  refundAmount?: number;
  refundReason?: string;
  priceBreakdown?: {
    basePrice: number;
    nights: number;
    pricePerNight: number;
    taxPercentage: number;
  };
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Property ID is required'],
      index: true,
    },
    roomTypeId: {
      type: Schema.Types.ObjectId,
      ref: 'RoomType',
      required: [true, 'Room Type ID is required'],
    },
    roomCount: {
      type: Number,
      required: [true, 'Room count is required'],
      min: 1,
    },
    checkIn: {
      type: Date,
      required: [true, 'Check-in date is required'],
      index: true,
    },
    checkOut: {
      type: Date,
      required: [true, 'Check-out date is required'],
    },
    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: 1,
    },
    guestName: {
      type: String,
      required: [true, 'Guest name is required'],
      trim: true,
    },
    guestEmail: {
      type: String,
      required: [true, 'Guest email is required'],
      lowercase: true,
    },
    guestPhone: {
      type: String,
      required: [true, 'Guest phone is required'],
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: 0,
    },
    taxAmount: {
      type: Number,
      required: [true, 'Tax amount is required'],
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'bank-transfer', 'upi'],
    },
    razorpayOrderId: {
      type: String,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      sparse: true,
    },
    refundAmount: {
      type: Number,
      min: 0,
    },
    refundReason: {
      type: String,
    },
    priceBreakdown: {
      type: {
        basePrice: Number,
        nights: Number,
        pricePerNight: Number,
        taxPercentage: Number,
      },
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
bookingSchema.index({ userId: 1, status: 1 });
bookingSchema.index({ propertyId: 1, checkIn: 1, checkOut: 1 });

const Booking = mongoose.model<IBooking>('Booking', bookingSchema);

export default Booking;
