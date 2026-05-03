import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Property from './src/models/Property.js';
import RoomType from './src/models/RoomType.js';
import User from './src/models/User.js';

dotenv.config();

// Helper function to generate slug from name
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-'); // Replace multiple hyphens with single hyphen
}

async function seedDatabase() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/heritage-stay';
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to keep existing data)
    await Property.deleteMany({});
    await RoomType.deleteMany({});
    await User.deleteMany({ email: 'admin@heritage-stay.com' });
    console.log('✓ Cleared existing properties, rooms, and demo user');

    // Create demo user (owner)
    const demoUser = await User.create({
      username: 'heritage_admin',
      email: 'admin@heritage-stay.com',
      password: 'Demo@123456',
      role: 'admin',
    });
    console.log('✓ Created demo user (owner)');

    // Create properties (matching frontend data)
    const properties = await Property.insertMany([
      {
        owner: demoUser._id,
        name: 'The Heritage Manor',
        slug: generateSlug('The Heritage Manor'),
        tagline: 'Where History Meets Luxury',
        description: 'A magnificent colonial estate set amidst manicured gardens, offering an unparalleled experience of heritage grandeur.',
        longDescription:
          'Step into a world of timeless elegance at The Heritage Manor, a lovingly restored colonial masterpiece dating back to 1887. Each room tells a story through period furniture, hand-painted frescoes, and crystal chandeliers. The expansive verandah overlooks three acres of English-style gardens, while the grand dining hall hosts intimate candlelit suppers featuring locally sourced cuisine.',
        location: 'Darjeeling, West Bengal',
        bedrooms: 3,
        bathrooms: 3,
        maxGuests: 6,
        basePrice: 12500,
        images: [
          '/uploads/property-1-heritage-manor.jpg',
        ],
        amenities: ['Heritage Library', 'English Gardens', 'Fine Dining', 'Fireplace Lounge', 'Vintage Bar', 'Concierge', 'Valet Parking', 'Spa Suite'],
        highlights: ['Built in 1887', '3 acres of gardens', 'Michelin-trained chef', 'Mountain views'],
        isActive: true,
      },
      {
        owner: demoUser._id,
        name: 'The Mountain Retreat',
        slug: generateSlug('The Mountain Retreat'),
        tagline: 'Above the Clouds, Beyond the Ordinary',
        description: 'Perched amidst rolling tea estates with panoramic Himalayan views, a sanctuary for the discerning traveller.',
        longDescription:
          'Nestled at 6,500 feet in the heart of tea country, The Mountain Retreat offers breathtaking views of Kanchenjunga. This colonial bungalow has been transformed into an intimate five-room retreat, where misty mornings are greeted with freshly brewed Darjeeling tea on the wrap-around verandah. Explore nearby tea estates, trek through rhododendron forests, or simply lose yourself in the profound silence of the mountains.',
        location: 'Kalimpong, West Bengal',
        bedrooms: 2,
        bathrooms: 2,
        maxGuests: 4,
        basePrice: 9800,
        images: [
          '/uploads/property-2-mountain-retreat.jpg',
        ],
        amenities: ['Tea Garden Tours', 'Mountain Trekking', 'Yoga Pavilion', 'Library', 'Organic Kitchen', 'Bonfire Deck', 'Bird Watching', 'Meditation Room'],
        highlights: ['6,500 ft altitude', 'Kanchenjunga views', 'Organic tea estate', 'Colonial architecture'],
        isActive: true,
      },
      {
        owner: demoUser._id,
        name: 'The Lakeside Palace',
        slug: generateSlug('The Lakeside Palace'),
        tagline: 'Reflections of Royal Splendour',
        description: 'A regal waterfront estate offering serene lakeside living with old-world charm and modern comforts.',
        longDescription:
          'The Lakeside Palace stands as a testament to the grandeur of a bygone era. Originally built as a summer residence for a British tea baron, this waterfront property features a private jetty, sunset-facing terraces, and rooms adorned with antique four-poster beds and hand-woven carpets. The palace gardens lead down to the tranquil lake, where guests can enjoy sunrise boat rides and evening cocktails by the water.',
        location: 'Pelling, Sikkim',
        bedrooms: 4,
        bathrooms: 4,
        maxGuests: 8,
        basePrice: 15000,
        images: [
          '/uploads/property-3-lakeside-palace.jpg',
        ],
        amenities: ['Private Jetty', 'Sunset Terrace', 'Croquet Lawn', 'Vintage Wine Cellar', 'Boat Rides', 'Grand Ballroom', 'Butler Service', 'Heated Pool'],
        highlights: ['Waterfront location', 'Private jetty', 'Wine cellar', 'Royal heritage'],
        isActive: true,
      },
    ]);

    console.log(`✓ Created ${properties.length} properties`);

    // Create room types for each property
    const roomTypesData = [
      // Property 1: The Heritage Manor - 4 rooms
      {
        propertyId: properties[0]._id,
        name: 'Budget Comfort Room',
        meal: 'breakfast',
        description: 'Cozy and affordable room with essential amenities',
        roomDescription: 'Our Budget Comfort Room offers great value without compromising on comfort. Perfect for the budget-conscious traveler seeking authentic heritage charm. The room features clean, modern bedding, essential amenities, and warm hospitality.',
        features: ['Single/Double Bed', 'Attached Bathroom', 'Heritage Decor', 'Complimentary Breakfast', 'Free Wi-Fi', '24-Hour Room Service'],
        maxGuests: 2,
        maxInventory: 8,
        pricePerNight: 8500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-1-budget-comfort.jpg',
        images: ['/uploads/room-1-budget-comfort.jpg'],
        gallery: false,
        currency: 'INR',
        amenities: ['Single/Double Bed', 'Attached Bathroom', 'Free Wi-Fi', 'Breakfast Included', 'Room Service', 'TV'],
      },
      {
        propertyId: properties[0]._id,
        name: 'Deluxe Double Room',
        meal: 'breakfast',
        description: 'Spacious double room with luxurious amenities and modern comforts',
        roomDescription: 'Experience luxury in our Deluxe Double Room, featuring a plush king-size bed, premium linens, and elegant heritage decor. Wake up to our complimentary gourmet breakfast featuring local delicacies prepared by our heritage-trained culinary team. The room includes modern conveniences while maintaining authentic period charm.',
        features: ['King-Size Bed', 'Premium Linens', 'Separate Sitting Area', 'Complimentary Breakfast', 'Marble Bathroom', 'Heritage View'],
        maxGuests: 2,
        maxInventory: 7,
        pricePerNight: 14500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-2-deluxe-double.jpg',
        images: ['/uploads/room-2-deluxe-double.jpg'],
        gallery: false,
        currency: 'INR',
        amenities: ['King-Size Bed', 'Breakfast Included', 'Free Wi-Fi', 'Marble Bathroom', 'Room Service', 'TV/Streaming'],
      },
      {
        propertyId: properties[0]._id,
        name: 'Deluxe Room with Half Board',
        meal: 'half-board',
        description: 'Premium room with breakfast and dinner included',
        roomDescription: 'Elevate your stay with our Deluxe Room featuring Half Board. Your package includes a complimentary gourmet breakfast and a multi-course dinner each evening. Our award-winning chefs prepare authentic regional cuisine and international favorites.',
        features: ['Deluxe Bedding', 'Breakfast & Dinner', 'Evening Turndown', 'Mini Bar', 'Garden Terrace Access', 'Concierge'],
        maxGuests: 3,
        maxInventory: 5,
        pricePerNight: 16500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-3-deluxe-half-board.jpg',
        images: ['/uploads/room-3-deluxe-half-board.jpg'],
        gallery: true,
        currency: 'INR',
        amenities: ['Deluxe Bedding', 'Breakfast & Dinner', 'Free Wi-Fi', 'Garden Access', 'Room Service', 'Wine Selection'],
      },
      {
        propertyId: properties[0]._id,
        name: 'Premium Heritage Suite',
        meal: 'full-board',
        description: 'Opulent suite with separate living area and butler service',
        roomDescription: 'Our flagship Premium Heritage Suite is a testament to luxury. This stunning accommodation features a separate living and dining area, antique furnishings, and period-appropriate decor throughout. Full Board includes breakfast, lunch, and dinner. Personalized butler service is available 24/7 to cater to your every need.',
        features: ['Four-Poster Bed', 'Living & Dining Area', 'Butler Service', 'Full Board', 'Spa Access', 'Private Terrace', 'Library Access'],
        maxGuests: 4,
        maxInventory: 3,
        pricePerNight: 28000,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-4-premium-heritage.jpg',
        images: ['/uploads/room-4-premium-heritage.jpg'],
        gallery: true,
        currency: 'INR',
        amenities: ['Four-Poster Bed', 'Living Area', 'Butler Service', 'Full Board', 'Spa Access', 'Premium Toiletries', 'Library', 'Terrace'],
      },

      // Property 2: The Mountain Retreat - 3 rooms
      {
        propertyId: properties[1]._id,
        name: 'Deluxe Single Room',
        meal: 'breakfast',
        description: 'Elegantly designed single room with premium amenities and heritage charm',
        roomDescription: 'The Deluxe Single Room combines elegance with convenience. Featuring heritage furnishings, premium bedding, and curated local artwork, this room provides the perfect retreat for the discerning solo traveler. Includes complimentary breakfast featuring regional specialties.',
        features: ['Premium Single Bed', 'Heritage Artwork', 'Rain Shower', 'Complimentary Breakfast', 'Mini Bar', 'Premium Bedding'],
        maxGuests: 1,
        maxInventory: 10,
        pricePerNight: 11500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-5-deluxe-single.jpg',
        images: ['/uploads/room-5-deluxe-single.jpg'],
        gallery: false,
        currency: 'INR',
        amenities: ['Premium Bedding', 'Free Wi-Fi', 'Breakfast', 'Mini Bar', 'Room Service', 'City View'],
      },
      {
        propertyId: properties[1]._id,
        name: 'Deluxe Twin Room',
        meal: 'breakfast',
        description: 'Twin bedded room perfect for friends or colleagues traveling together',
        roomDescription: 'Our Deluxe Twin Room provides twin premium beds in an elegantly appointed space. Ideal for friends or colleagues, this room combines comfort and convenience with authentic heritage touches. Features complimentary breakfast and all premium amenities.',
        features: ['Twin Premium Beds', 'Separate Seating', 'Complimentary Breakfast', 'Marble Ensuite', 'Mini Fridge', 'Work Desk'],
        maxGuests: 2,
        maxInventory: 6,
        pricePerNight: 13500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-6-deluxe-twin.jpg',
        images: ['/uploads/room-6-deluxe-twin.jpg'],
        gallery: false,
        currency: 'INR',
        amenities: ['Twin Premium Beds', 'Breakfast', 'Free Wi-Fi', 'Work Desk', 'Room Service', 'Mountain View'],
      },
      {
        propertyId: properties[1]._id,
        name: 'Heritage Family Room',
        meal: 'breakfast',
        description: 'Spacious room with interconnected spaces, ideal for families',
        roomDescription: 'The Heritage Family Room is specially designed for families seeking comfort and space. Featuring interconnected living areas, it can accommodate a family of up to 6. Includes premium bedding, heritage artwork, and complimentary breakfast. Kids\' amenities and babysitting services available.',
        features: ['Double + Twin Beds', 'Living Area', 'Family Bathroom', 'Complimentary Breakfast', 'Kids Amenities', 'Garden Access'],
        maxGuests: 5,
        maxInventory: 4,
        pricePerNight: 19500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-7-heritage-family.jpg',
        images: ['/uploads/room-7-heritage-family.jpg'],
        gallery: false,
        currency: 'INR',
        amenities: ['Double + Twin Beds', 'Living Area', 'Breakfast', 'Kids Amenities', 'Family Bathroom', 'Game Room Access'],
      },

      // Property 3: The Lakeside Palace - 3 rooms
      {
        propertyId: properties[2]._id,
        name: 'Adjoining Deluxe Rooms',
        meal: 'breakfast',
        description: 'Two interconnected deluxe rooms for larger groups',
        roomDescription: 'Perfect for larger groups or extended families, our Adjoining Deluxe Rooms offer flexibility and luxury. Two interconnected premium rooms with separate entrances, allowing privacy when needed while maintaining easy access between rooms.',
        features: ['2 Interconnected Rooms', 'Dual Bathrooms', 'Separate Entrances', 'Full Breakfast', 'Shared Lounge', 'Extra Services'],
        maxGuests: 6,
        maxInventory: 2,
        pricePerNight: 24500,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-8-adjoining-deluxe.jpg',
        images: ['/uploads/room-8-adjoining-deluxe.jpg'],
        gallery: false,
        currency: 'INR',
        amenities: ['2 Rooms Connected', 'Dual Bathrooms', 'Breakfast', 'Lounge Area', 'Room Service', 'Concierge'],
      },
      {
        propertyId: properties[2]._id,
        name: 'Royal Palace Suite',
        meal: 'full-board',
        description: 'Maharaja-inspired suite with spectacular views and exclusive amenities',
        roomDescription: 'Experience royal hospitality in our magnificent Royal Palace Suite. This magnificent accommodation spans over 800 sq ft and features palatial decor reminiscent of Indian royalty. Includes Full Board, butler service, spa treatments, and exclusive access to heritage experiences. A truly unforgettable experience.',
        features: ['Maharaja-Inspired Decor', 'Panoramic Views', 'Full Board', 'Personal Butler', 'Spa Suite', 'Heated Pool Access', 'Private Dining'],
        maxGuests: 4,
        maxInventory: 2,
        pricePerNight: 35000,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-9-royal-palace.jpg',
        images: ['/uploads/room-9-royal-palace.jpg'],
        gallery: true,
        currency: 'INR',
        amenities: ['Maharaja Decor', 'Butler Service', 'Full Board', 'Spa Suite', 'Pool Access', 'Private Dining', 'Concierge'],
      },
      {
        propertyId: properties[2]._id,
        name: 'Garden Villa',
        meal: 'full-board',
        description: 'Private villa with garden, perfect for exclusive retreats',
        roomDescription: 'Our exclusive Garden Villa offers ultimate privacy and luxury. Set within lush private gardens, this standalone villa features a spacious bedroom, living area, and private outdoor space. Full Board includes all meals prepared by our private chef. Perfect for honeymoons and special occasions.',
        features: ['Private Villa', 'Garden & Terrace', 'Living & Dining', 'Full Board', 'Private Chef', 'Jacuzzi', 'Outdoor Shower'],
        maxGuests: 4,
        maxInventory: 1,
        pricePerNight: 32000,
        taxExclusive: true,
        taxPercentage: 18,
        image: '/uploads/room-10-garden-villa.jpg',
        images: ['/uploads/room-10-garden-villa.jpg'],
        gallery: true,
        currency: 'INR',
        amenities: ['Private Villa', 'Garden', 'Full Board', 'Private Chef', 'Jacuzzi', 'Outdoor Shower', 'Wi-Fi'],
      },
    ];

    const roomTypes = await RoomType.insertMany(roomTypesData);
    console.log(`✓ Created ${roomTypes.length} room types`);

    console.log('✅ Database seeding completed successfully!');
    await mongoose.disconnect();
    console.log('✓ Disconnected from MongoDB');
  } catch (error: any) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
