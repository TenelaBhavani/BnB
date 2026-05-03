import roomTwin from "@/assets/room-twin.jpg";
import spa from "@/assets/spa-experience.jpg";

export interface RoomType {
  id: string;
  name: string;
  meal: string;
  description: string;
  roomDescription: string;
  features: string[];
  maxGuests: number;
  maxRooms: number;
  pricePerNight: number;
  taxExclusive: boolean;
  taxPercentage: number;
  images: string[];
  gallery: boolean;
  currency: string;
  amenities: string[];
}

export const roomTypes: RoomType[] = [
  {
    id: "budget-comfort",
    name: "Budget Comfort Room",
    meal: "with Breakfast",
    description: "Cozy and affordable room",
    roomDescription: "Comfortable budget room with all essentials",
    features: ["Bed", "Bathroom", "WiFi"],
    maxGuests: 2,
    maxRooms: 8,
    pricePerNight: 8500,
    taxExclusive: true,
    taxPercentage: 18,

    // ✅ FIXED IMAGES
    images: [roomTwin, spa],

    gallery: false,
    currency: "INR",
    amenities: ["WiFi", "AC", "TV"],
  },

  {
    id: "deluxe-room",
    name: "Deluxe Room",
    meal: "with Breakfast",
    description: "Luxury room with premium comfort",
    roomDescription: "Spacious deluxe room with premium interiors",
    features: ["King Bed", "AC", "TV"],
    maxGuests: 2,
    maxRooms: 5,
    pricePerNight: 14500,
    taxExclusive: true,
    taxPercentage: 18,

    // ✅ FIXED IMAGES
    images: [spa, roomTwin],

    gallery: false,
    currency: "INR",
    amenities: ["WiFi", "AC", "TV", "Mini Bar"],
  },
];