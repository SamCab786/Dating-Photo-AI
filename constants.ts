import { PhotoStyle } from './types';

export const PHOTO_STYLES: PhotoStyle[] = [
  {
    id: '1',
    name: 'Coffee Shop Date',
    description: 'Casual, warm lighting, approachable vibe.',
    thumbnail_url: 'https://picsum.photos/seed/coffee/400/600',
    prompt_template: 'Portrait in a cozy coffee shop, holding a latte, warm bokeh lights, casual sweater',
    category: 'casual',
    is_premium: false,
    popularity_score: 98
  },
  {
    id: '2',
    name: 'Golden Hour Hike',
    description: 'Adventurous, natural light, outdoorsy.',
    thumbnail_url: 'https://picsum.photos/seed/hike/400/600',
    prompt_template: 'Outdoor portrait on a hiking trail during golden hour, athletic wear, mountains in background, natural lighting',
    category: 'adventure',
    is_premium: false,
    popularity_score: 95
  },
  {
    id: '3',
    name: 'Corporate Headshot',
    description: 'Clean, professional, high contrast.',
    thumbnail_url: 'https://picsum.photos/seed/corp/400/600',
    prompt_template: 'Professional studio headshot, grey background, suit jacket, confident smile, soft box lighting',
    category: 'professional',
    is_premium: true,
    popularity_score: 88
  },
  {
    id: '4',
    name: 'Rooftop Cocktail',
    description: 'City lights, evening wear, sophisticated.',
    thumbnail_url: 'https://picsum.photos/seed/roof/400/600',
    prompt_template: 'Evening portrait on a city rooftop bar, city skyline bokeh, holding a cocktail, stylish evening wear',
    category: 'lifestyle',
    is_premium: true,
    popularity_score: 92
  },
  {
    id: '5',
    name: 'Art Gallery',
    description: 'Intellectual, modern, minimal.',
    thumbnail_url: 'https://picsum.photos/seed/art/400/600',
    prompt_template: 'Portrait in a modern art gallery, minimalist background, smart casual outfit, soft diffuse lighting',
    category: 'creative',
    is_premium: false,
    popularity_score: 85
  },
];