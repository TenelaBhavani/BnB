import mongoose, { Schema, Document } from 'mongoose';

export interface IProperty extends Document {
  owner: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  longDescription: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  basePrice: number;
  images: string[];
  amenities: string[];
  highlights: string[];
  isActive: boolean;
  status: 'draft' | 'published' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const propertySchema = new Schema<IProperty>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Property name is required'],
      trim: true,
    },
    slug: {
      type: String,
      sparse: true,
      index: true,
    },
    tagline: {
      type: String,
      required: [true, 'Tagline is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    longDescription: {
      type: String,
      required: [true, 'Long description is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      index: true,
    },
    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: 1,
    },
    bathrooms: {
      type: Number,
      required: [true, 'Number of bathrooms is required'],
      min: 1,
    },
    maxGuests: {
      type: Number,
      required: [true, 'Max guests is required'],
      min: 1,
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: 0,
    },
    images: {
      type: [String],
      required: [true, 'At least one image is required'],
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'At least one image is required',
      },
    },
    amenities: {
      type: [String],
      default: [],
    },
    highlights: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'inactive'],
      default: 'draft',
      index: true,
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
propertySchema.index({ name: 1, location: 1 });

// Pre-save hook to auto-generate slug from name
propertySchema.pre('save', function(this: any, next: any) {
  if (this.isModified('name') || !this.slug) {
    this.slug = String(this.name)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-'); // Replace multiple hyphens with single hyphen
  }
  next();
});

const Property = mongoose.model<IProperty>('Property', propertySchema);

export default Property;
