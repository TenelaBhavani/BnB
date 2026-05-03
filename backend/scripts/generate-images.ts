import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../public/uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

interface ImageConfig {
  filename: string;
  width: number;
  height: number;
  color: string;
  label: string;
}

// Property images with distinct colors
const propertyImages: ImageConfig[] = [
  {
    filename: 'property-1-heritage-manor.jpg',
    width: 800,
    height: 600,
    color: '#8B4513', // Saddle brown
    label: 'The Heritage Manor',
  },
  {
    filename: 'property-2-mountain-retreat.jpg',
    width: 800,
    height: 600,
    color: '#2F4F4F', // Dark slate gray
    label: 'The Mountain Retreat',
  },
  {
    filename: 'property-3-lakeside-palace.jpg',
    width: 800,
    height: 600,
    color: '#4682B4', // Steel blue
    label: 'The Lakeside Palace',
  },
];

// Room type images with distinct colors
const roomImages: ImageConfig[] = [
  {
    filename: 'room-1-budget-comfort.jpg',
    width: 600,
    height: 400,
    color: '#DAA520', // Goldenrod
    label: 'Budget Comfort Room',
  },
  {
    filename: 'room-2-deluxe-double.jpg',
    width: 600,
    height: 400,
    color: '#CD853F', // Peru
    label: 'Deluxe Double Room',
  },
  {
    filename: 'room-3-deluxe-half-board.jpg',
    width: 600,
    height: 400,
    color: '#BC8F8F', // Rosy brown
    label: 'Deluxe Room with Half Board',
  },
  {
    filename: 'room-4-premium-heritage.jpg',
    width: 600,
    height: 400,
    color: '#8B4513', // Saddle brown
    label: 'Premium Heritage Suite',
  },
  {
    filename: 'room-5-deluxe-single.jpg',
    width: 600,
    height: 400,
    color: '#556B2F', // Dark olive green
    label: 'Deluxe Single Room',
  },
  {
    filename: 'room-6-deluxe-twin.jpg',
    width: 600,
    height: 400,
    color: '#6B8E23', // Olive drab
    label: 'Deluxe Twin Room',
  },
  {
    filename: 'room-7-heritage-family.jpg',
    width: 600,
    height: 400,
    color: '#808000', // Olive
    label: 'Heritage Family Room',
  },
  {
    filename: 'room-8-adjoining-deluxe.jpg',
    width: 600,
    height: 400,
    color: '#4169E1', // Royal blue
    label: 'Adjoining Deluxe Rooms',
  },
  {
    filename: 'room-9-royal-palace.jpg',
    width: 600,
    height: 400,
    color: '#191970', // Midnight blue
    label: 'Royal Palace Suite',
  },
  {
    filename: 'room-10-garden-villa.jpg',
    width: 600,
    height: 400,
    color: '#20B2AA', // Light sea green
    label: 'Garden Villa',
  },
];

// Experience section images - resort themed (NOT food)
const experienceImages: ImageConfig[] = [
  {
    filename: 'experience-culinary-heritage.jpg',
    width: 800,
    height: 600,
    color: '#8B4513', // Saddle brown - fine dining elegance
    label: 'Culinary Heritage',
  },
  {
    filename: 'experience-wellness-spa.jpg',
    width: 800,
    height: 600,
    color: '#20B2AA', // Light sea green - spa/wellness
    label: 'Wellness & Spa',
  },
  {
    filename: 'experience-mountain-expeditions.jpg',
    width: 800,
    height: 600,
    color: '#556B2F', // Dark olive green - mountain nature
    label: 'Mountain Expeditions',
  },
];

async function createImage(config: ImageConfig): Promise<void> {
  const filePath = path.join(uploadsDir, config.filename);
  
  // Escape special characters for XML
  const escapedLabel = config.label
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
  
  // Create SVG with background color and text
  const svgImage = `
    <svg width="${config.width}" height="${config.height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${config.width}" height="${config.height}" fill="${config.color}"/>
      <rect width="${config.width}" height="${config.height}" fill="url(#grad)" opacity="0.3"/>
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:white;stop-opacity:0.2" />
          <stop offset="100%" style="stop-color:black;stop-opacity:0.2" />
        </linearGradient>
      </defs>
      <text x="50%" y="45%" font-size="42" font-weight="bold" fill="white" text-anchor="middle" font-family="Arial, sans-serif">
        ${escapedLabel}
      </text>
      <text x="50%" y="55%" font-size="18" fill="rgba(255,255,255,0.8)" text-anchor="middle" font-family="Arial, sans-serif">
        ${config.width}×${config.height}
      </text>
    </svg>
  `;

  try {
    await sharp(Buffer.from(svgImage))
      .jpeg({ quality: 80 })
      .toFile(filePath);
    console.log(`✓ Created ${config.filename}`);
  } catch (error) {
    console.error(`✗ Failed to create ${config.filename}:`, error);
    throw error;
  }
}

async function generateAllImages(): Promise<void> {
  console.log('🖼️  Generating placeholder images for Heritage Stay Bookings...\n');

  try {
    // Generate property images
    console.log('📍 Generating Property Images:');
    for (const config of propertyImages) {
      await createImage(config);
    }

    console.log('\n🛏️  Generating Room Type Images:');
    // Generate room images
    for (const config of roomImages) {
      await createImage(config);
    }

    console.log('\n🎨 Generating Experience Section Images:');
    // Generate experience images
    for (const config of experienceImages) {
      await createImage(config);
    }

    console.log(`\n✅ All ${propertyImages.length + roomImages.length + experienceImages.length} images generated successfully!`);
    console.log(`📁 Images saved to: ${uploadsDir}`);
  } catch (error) {
    console.error('❌ Image generation failed:', error);
    process.exit(1);
  }
}

generateAllImages();
