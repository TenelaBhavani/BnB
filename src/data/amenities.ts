import {
  Wifi,
  Tv,
  UtensilsCrossed,
  Wind,
  DollarSign,
  AirVent,
  Briefcase,
  Droplets,
  Umbrella,
  Flame,
  Gamepad2,
  Music,
  Dumbbell,
  Waves,
  Snowflake,
  Heart,
  AlertTriangle,
  AlertCircle,
  Shield,
  LucideIcon,
} from 'lucide-react';

export interface Amenity {
  label: string;
  icon: LucideIcon;
  category: 'guest-favorites' | 'standout' | 'safety';
}

export const AMENITIES: Amenity[] = [
  // Guest Favorites
  { label: 'WiFi', icon: Wifi, category: 'guest-favorites' },
  { label: 'TV', icon: Tv, category: 'guest-favorites' },
  { label: 'Kitchen', icon: UtensilsCrossed, category: 'guest-favorites' },
  { label: 'Washing machine', icon: Wind, category: 'guest-favorites' },
  { label: 'Free parking on premises', icon: Wind, category: 'guest-favorites' },
  { label: 'Paid parking on premises', icon: DollarSign, category: 'guest-favorites' },
  { label: 'Air conditioning', icon: AirVent, category: 'guest-favorites' },
  { label: 'Dedicated workspace', icon: Briefcase, category: 'guest-favorites' },
  
  // Standout
  { label: 'Pool', icon: Droplets, category: 'standout' },
  { label: 'Hot tub', icon: Waves, category: 'standout' },
  { label: 'Patio', icon: Umbrella, category: 'standout' },
  { label: 'BBQ grill', icon: Flame, category: 'standout' },
  { label: 'Outdoor dining area', icon: UtensilsCrossed, category: 'standout' },
  { label: 'Firepit', icon: Flame, category: 'standout' },
  { label: 'Pool table', icon: Gamepad2, category: 'standout' },
  { label: 'Indoor fireplace', icon: Flame, category: 'standout' },
  { label: 'Piano', icon: Music, category: 'standout' },
  { label: 'Exercise equipment', icon: Dumbbell, category: 'standout' },
  { label: 'Lake access', icon: Waves, category: 'standout' },
  { label: 'Beach access', icon: Waves, category: 'standout' },
  { label: 'Ski-in/out', icon: Snowflake, category: 'standout' },
  { label: 'Outdoor shower', icon: Droplets, category: 'standout' },
  
  // Safety
  { label: 'Smoke alarm', icon: Shield, category: 'safety' },
  { label: 'First aid kit', icon: Heart, category: 'safety' },
  { label: 'Fire extinguisher', icon: AlertTriangle, category: 'safety' },
  { label: 'Carbon monoxide alarm', icon: AlertCircle, category: 'safety' },
];

export const AMENITY_CATEGORIES = {
  'guest-favorites': 'What about these guest favourites?',
  'standout': 'Do you have any standout amenities?',
  'safety': 'Do you have any of these safety items?',
};

export const getAmenitiesByCategory = (category: 'guest-favorites' | 'standout' | 'safety') => {
  return AMENITIES.filter((amenity) => amenity.category === category);
};
