import heroHotel from "@/assets/hero-hotel.jpg";
import propertyRoom from "@/assets/property-room.jpg";
import propertyMountain from "@/assets/property-mountain.jpg";
import propertyLakeside from "@/assets/property-lakeside.jpg";
import diningExperience from "@/assets/dining-experience.jpg";
import spaExperience from "@/assets/spa-experience.jpg";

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
    description: "A magnificent colonial estate set amidst manicured gardens, offering an unparalleled experience of heritage grandeur.",
    longDescription: "Step into a world of timeless elegance at The Heritage Manor, a lovingly restored colonial masterpiece dating back to 1887. Each room tells a story through period furniture, hand-painted frescoes, and crystal chandeliers. The expansive verandah overlooks three acres of English-style gardens, while the grand dining hall hosts intimate candlelit suppers featuring locally sourced cuisine.",
    location: "Darjeeling, West Bengal",
    pricePerNight: 12500,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 3,
    images: [heroHotel, propertyRoom, diningExperience],
    amenities: ["Heritage Library", "English Gardens", "Fine Dining", "Fireplace Lounge", "Vintage Bar", "Concierge", "Valet Parking", "Spa Suite"],
    highlights: ["Built in 1887", "3 acres of gardens", "Michelin-trained chef", "Mountain views"],
  },
  {
    id: "mountain-retreat",
    name: "The Mountain Retreat",
    tagline: "Above the Clouds, Beyond the Ordinary",
    description: "Perched amidst rolling tea estates with panoramic Himalayan views, a sanctuary for the discerning traveller.",
    longDescription: "Nestled at 6,500 feet in the heart of tea country, The Mountain Retreat offers breathtaking views of Kanchenjunga. This colonial bungalow has been transformed into an intimate five-room retreat, where misty mornings are greeted with freshly brewed Darjeeling tea on the wrap-around verandah. Explore nearby tea estates, trek through rhododendron forests, or simply lose yourself in the profound silence of the mountains.",
    location: "Kalimpong, West Bengal",
    pricePerNight: 9800,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    images: [propertyMountain, propertyRoom, spaExperience],
    amenities: ["Tea Garden Tours", "Mountain Trekking", "Yoga Pavilion", "Library", "Organic Kitchen", "Bonfire Deck", "Bird Watching", "Meditation Room"],
    highlights: ["6,500 ft altitude", "Kanchenjunga views", "Organic tea estate", "Colonial architecture"],
  },
  {
    id: "lakeside-palace",
    name: "The Lakeside Palace",
    tagline: "Reflections of Royal Splendour",
    description: "A regal waterfront estate offering serene lakeside living with old-world charm and modern comforts.",
    longDescription: "The Lakeside Palace stands as a testament to the grandeur of a bygone era. Originally built as a summer residence for a British tea baron, this waterfront property features a private jetty, sunset-facing terraces, and rooms adorned with antique four-poster beds and hand-woven carpets. The palace gardens lead down to the tranquil lake, where guests can enjoy sunrise boat rides and evening cocktails by the water.",
    location: "Pelling, Sikkim",
    pricePerNight: 15000,
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 4,
    images: [propertyLakeside, diningExperience, propertyRoom],
    amenities: ["Private Jetty", "Sunset Terrace", "Croquet Lawn", "Vintage Wine Cellar", "Boat Rides", "Grand Ballroom", "Butler Service", "Heated Pool"],
    highlights: ["Waterfront location", "Private jetty", "Wine cellar", "Royal heritage"],
  },
];

export const experiences = [
  {
    title: "Culinary Heritage",
    description: "Savour exquisite multi-course dinners prepared by our heritage-trained chefs, featuring recipes passed down through generations.",
    image: diningExperience,
  },
  {
    title: "Wellness & Spa",
    description: "Rejuvenate your senses with traditional Ayurvedic treatments and modern spa therapies in our tranquil wellness sanctuaries.",
    image: spaExperience,
  },
  {
    title: "Mountain Expeditions",
    description: "Explore the majestic Himalayas with guided treks through rhododendron forests, tea gardens, and ancient monasteries.",
    image: propertyMountain,
  },
];
