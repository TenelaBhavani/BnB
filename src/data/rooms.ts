import roomDeluxe from "@/assets/room-deluxe.jpg";
import roomTwin from "@/assets/room-twin.jpg";
import roomSuite from "@/assets/room-suite.jpg";

export interface RoomType {
  id: string;
  name: string;
  meal: string;
  description: string;
  maxGuests: number;
  maxRooms: number;
  pricePerNight: number;
  taxExclusive: boolean;
  image: string;
  amenities: string[];
}

export const roomTypes: RoomType[] = [
  {
    id: "deluxe-breakfast",
    name: "Deluxe Double / Twin Room",
    meal: "with Breakfast",
    description: "Elegantly appointed room with plush bedding, heritage furnishings, and a daily gourmet breakfast featuring local delicacies.",
    maxGuests: 3,
    maxRooms: 6,
    pricePerNight: 14000,
    taxExclusive: true,
    image: roomDeluxe,
    amenities: ["King/Twin Bed", "Complimentary Breakfast", "Free Wi-Fi", "Minibar", "Room Service", "Heritage View"],
  },
  {
    id: "deluxe-half-board",
    name: "Deluxe Double / Twin Room",
    meal: "with Breakfast & Dinner",
    description: "All the luxury of our Deluxe room plus a curated multi-course dinner each evening, crafted by our heritage-trained chefs.",
    maxGuests: 3,
    maxRooms: 6,
    pricePerNight: 15000,
    taxExclusive: true,
    image: roomTwin,
    amenities: ["King/Twin Bed", "Breakfast & Dinner", "Free Wi-Fi", "Minibar", "Room Service", "Garden View"],
  },
  {
    id: "premium-suite",
    name: "Premium Heritage Suite",
    meal: "with Breakfast & Dinner",
    description: "Our most opulent accommodation featuring a separate living area, antique furnishings, four-poster bed, and personalized butler service.",
    maxGuests: 4,
    maxRooms: 3,
    pricePerNight: 22000,
    taxExclusive: true,
    image: roomSuite,
    amenities: ["Four-Poster Bed", "Living Area", "Butler Service", "Full Board", "Spa Access", "Private Terrace"],
  },
  {
    id: "family-room",
    name: "Heritage Family Room",
    meal: "with Breakfast",
    description: "A spacious family-friendly room with interconnected spaces, perfect for families seeking heritage luxury with modern comforts.",
    maxGuests: 5,
    maxRooms: 4,
    pricePerNight: 18000,
    taxExclusive: true,
    image: roomDeluxe,
    amenities: ["Double + Twin Beds", "Complimentary Breakfast", "Kids Amenities", "Extra Space", "Garden Access", "Babysitting"],
  },
];
