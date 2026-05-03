import mongoose, { Schema, Document, ObjectId } from 'mongoose';

export interface IRoomType extends Document {
  propertyId: ObjectId;
  name: string;
  meal: 'breakfast' | 'half-board' | 'full-board';
  description: string;
  roomDescription: string;
  features: string[];
  maxGuests: number;
  maxInventory: number;
  pricePerNight: number;
  taxExclusive: boolean;
  taxPercentage: number;
  amenities: string[];
  image: string;
  images: string[];
  gallery: boolean;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const roomTypeSchema = new Schema<IRoomType>(
  {
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Property reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Room type name is required'],
      trim: true,
    },
    meal: {
      type: String,
      enum: ['breakfast', 'half-board', 'full-board'],
      required: [true, 'Meal plan is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    roomDescription: {
      type: String,
      default: '',
    },
    features: {
      type: [String],
      default: [],
    },
    maxGuests: {
      type: Number,
      required: [true, 'Max guests is required'],
      min: 1,
    },
    maxInventory: {
      type: Number,
      required: [true, 'Max inventory is required'],
      min: 1,
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: 0,
    },
    taxExclusive: {
      type: Boolean,
      default: true,
    },
    taxPercentage: {
      type: Number,
      default: 18,
      min: 0,
      max: 100,
    },
    amenities: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      required: [true, 'Room image is required'],
    },
    images: {
      type: [String],
      default: [],
    },
    gallery: {
      type: Boolean,
      default: false,
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
roomTypeSchema.index({ propertyId: 1, isActive: 1 });

const RoomType = mongoose.model<IRoomType>('RoomType', roomTypeSchema);

export default RoomType;
