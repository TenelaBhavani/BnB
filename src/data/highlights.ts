import {
  Wind,
  Sparkles,
  Heart,
  Palette,
  MapPin,
  Maximize2,
  LucideIcon,
} from 'lucide-react';

export interface Highlight {
  label: string;
  icon: LucideIcon;
}

export const HIGHLIGHTS: Highlight[] = [
  { label: 'Peaceful', icon: Wind },
  { label: 'Unique', icon: Sparkles },
  { label: 'Family-friendly', icon: Heart },
  { label: 'Stylish', icon: Palette },
  { label: 'Central', icon: MapPin },
  { label: 'Spacious', icon: Maximize2 },
];
