import Booking from '../models/Booking.js';
import RoomType, { IRoomType } from '../models/RoomType.js';
import { ObjectId } from 'mongoose';

export interface RoomAvailability {
  roomTypeId: string;
  name: string;
  pricePerNight: number;
  taxPercentage: number;
  maxInventory: number;
  availableRooms: number;
  isAvailable: boolean;
  maxGuests: number;
  amenities: string[];
  image: string;
  meal: string;
  description: string;
}

/**
 * Get available room count for a specific room type within date range
 * @param roomTypeId - Room type ID
 * @param checkIn - Check-in date
 * @param checkOut - Check-out date
 * @returns Number of available rooms
 */
export async function getAvailableRoomCount(
  roomTypeId: ObjectId | string,
  checkIn: Date,
  checkOut: Date
): Promise<number> {
  try {
    // Find all confirmed bookings that overlap with the requested date range
    const overlappingBookings = await Booking.find({
      roomTypeId: roomTypeId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        // Booking starts before our checkout and ends after our checkin
        {
          checkIn: { $lt: checkOut },
          checkOut: { $gt: checkIn },
        },
      ],
    });

    // Sum up all room counts for overlapping bookings
    const bookedRooms = overlappingBookings.reduce((sum, booking) => sum + booking.roomCount, 0);

    // Get max inventory for this room type
    const roomType = await RoomType.findById(roomTypeId);
    if (!roomType) {
      throw new Error('Room type not found');
    }

    const availableRooms = Math.max(0, roomType.maxInventory - bookedRooms);
    return availableRooms;
  } catch (error) {
    console.error('Error calculating available rooms:', error);
    throw error;
  }
}

/**
 * Check availability for all room types in a property for given dates
 * @param propertyId - Property ID
 * @param checkIn - Check-in date
 * @param checkOut - Check-out date
 * @returns Array of room types with availability information
 */
export async function checkPropertyAvailability(
  propertyId: ObjectId | string,
  checkIn: Date,
  checkOut: Date
): Promise<RoomAvailability[]> {
  try {
    // Get all room types for the property
    const roomTypes = await RoomType.find({
      propertyId: propertyId,
      isActive: true,
    });

    // Check availability for each room type
    const availabilityList: RoomAvailability[] = [];

    for (const roomType of roomTypes) {
      const availableRooms = await getAvailableRoomCount(roomType._id.toString(), checkIn, checkOut);

      availabilityList.push({
        roomTypeId: roomType._id.toString(),
        name: roomType.name,
        pricePerNight: roomType.pricePerNight,
        taxPercentage: (roomType as any).taxPercentage || 18, // Default to 18% if not set
        maxInventory: roomType.maxInventory,
        availableRooms: availableRooms,
        isAvailable: availableRooms > 0,
        maxGuests: roomType.maxGuests,
        amenities: roomType.amenities,
        image: roomType.image,
        meal: roomType.meal,
        description: roomType.description,
      });
    }

    return availabilityList;
  } catch (error) {
    console.error('Error checking property availability:', error);
    throw error;
  }
}

/**
 * Calculate price breakdown for a booking
 * @param roomTypeId - Room type ID
 * @param roomCount - Number of rooms
 * @param nights - Number of nights
 * @returns Price breakdown with base price, tax, and total
 */
export async function calculatePriceBreakdown(
  roomTypeId: ObjectId | string,
  roomCount: number,
  nights: number
): Promise<{
  pricePerNight: number;
  basePrice: number;
  taxPercentage: number;
  taxAmount: number;
  totalPrice: number;
  nights: number;
  roomCount: number;
}> {
  try {
    const roomType = await RoomType.findById(roomTypeId);
    if (!roomType) {
      throw new Error('Room type not found');
    }

    const pricePerNight = roomType.pricePerNight;
    const taxPercentage = (roomType as any).taxPercentage || 18;

    // Calculate base price (price per night * number of rooms * number of nights)
    const basePrice = pricePerNight * roomCount * nights;

    // Calculate tax amount
    const taxAmount = (basePrice * taxPercentage) / 100;

    // Calculate total price
    const totalPrice = basePrice + taxAmount;

    return {
      pricePerNight,
      basePrice,
      taxPercentage,
      taxAmount,
      totalPrice,
      nights,
      roomCount,
    };
  } catch (error) {
    console.error('Error calculating price breakdown:', error);
    throw error;
  }
}

/**
 * Validate if the requested number of rooms is available
 * @param roomTypeId - Room type ID
 * @param checkIn - Check-in date
 * @param checkOut - Check-out date
 * @param requestedRooms - Number of rooms requested
 * @returns true if available, false otherwise
 */
export async function isRoomAvailable(
  roomTypeId: ObjectId | string,
  checkIn: Date,
  checkOut: Date,
  requestedRooms: number
): Promise<boolean> {
  try {
    const availableRooms = await getAvailableRoomCount(roomTypeId, checkIn, checkOut);
    return availableRooms >= requestedRooms;
  } catch (error) {
    console.error('Error checking room availability:', error);
    throw error;
  }
}
