// ✅ IMPORT LOCAL IMAGES FROM ASSETS
import heroHotel from "@/assets/hero-hotel.jpg";
import propertyRoom from "@/assets/property-room.jpg";
import propertyMountain from "@/assets/property-mountain.jpg";
import propertyLakeside from "@/assets/property-lakeside.jpg";
import diningExperience from "@/assets/dining-experience.jpg";
import spaExperience from "@/assets/spa-experience.jpg";

// You don’t have mountainExperience image → reuse mountain
const mountainExperience = propertyMountain;

export interface Property {
  id: string;
  name: string;
  tagline: string;
  description: string;
  longDescription: string;
  location: string;
  pricePerNight: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  amenities: string[];
  highlights: string[];
}

export const properties: Property[] = [
  {
    id: "heritage-manor",
    name: "The Heritage Manor",
    tagline: "Where History Meets Luxury",
    description:
      "A magnificent colonial estate set amidst manicured gardens, offering an unparalleled experience of heritage grandeur.",
    longDescription:
      "Step into a world of timeless elegance at The Heritage Manor...",
    location: "Darjeeling, West Bengal",
    pricePerNight: 12500,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 3,
    images: [
      heroHotel,
      propertyRoom,
      diningExperience,
      propertyMountain,
      propertyLakeside,
      spaExperience,
    ],
    amenities: [
      "Heritage Library",
      "English Gardens",
      "Fine Dining",
      "Fireplace Lounge",
    ],
    highlights: [
      "Built in 1887",
      "3 acres of gardens",
      "Mountain views",
    ],
  },

  {
    id: "mountain-retreat",
    name: "The Mountain Retreat",
    tagline: "Above the Clouds",
    description:
      "Perched amidst rolling tea estates with panoramic Himalayan views.",
    longDescription:
      "Nestled at 6,500 feet in the heart of tea country...",
    location: "Kalimpong, West Bengal",
    pricePerNight: 9800,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    images: [
      propertyMountain,
      propertyRoom,
      spaExperience,
      diningExperience,
    ],
    amenities: [
      "Tea Garden Tours",
      "Mountain Trekking",
      "Yoga Pavilion",
    ],
    highlights: [
      "Kanchenjunga views",
      "Organic tea estate",
    ],
  },

  {
    id: "lakeside-palace",
    name: "The Lakeside Palace",
    tagline: "Royal Living",
    description:
      "A regal waterfront estate offering serene lakeside living.",
    longDescription:
      "The Lakeside Palace stands as a testament...",
    location: "Pelling, Sikkim",
    pricePerNight: 15000,
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 4,
    images: [
      propertyLakeside,
      diningExperience,
      propertyRoom,
      spaExperience,
    ],
    amenities: [
      "Private Jetty",
      "Sunset Terrace",
      "Boat Rides",
    ],
    highlights: [
      "Waterfront location",
      "Wine cellar",
    ],
  },
];

// ✅ EXPERIENCE SECTION (UPDATED LIKE PROPERTIES)
export const experiences = [
  {
    title: "Culinary Heritage",
    description:
      "Savour exquisite multi-course dinners prepared by our heritage-trained chefs.",
    image: diningExperience, // ✅ from assets
  },
  {
    title: "Wellness & Spa",
    description:
      "Rejuvenate your senses with traditional Ayurvedic treatments.",
    image: spaExperience, // ✅ from assets
  },
  {
    title: "Mountain Expeditions",
    description:
      "Explore the majestic Himalayas with guided treks.",
    image: mountainExperience, // ✅ from assets
  },
];