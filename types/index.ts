export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  subscription_tier: 'free' | 'pro' | 'premium';
  credits: number;
}

export interface PhotoStyle {
  id: string;
  name: string;
  description: string;
  thumbnail_url: string;
  prompt_template: string;
  category: 'casual' | 'professional' | 'adventure' | 'lifestyle' | 'creative' | 'seasonal';
  is_premium: boolean;
  popularity_score: number;
}

export interface GeneratedPhoto {
  id: string;
  user_id: string;
  style_id?: string;
  image_url: string;
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  is_favorite: boolean;
}

export interface GenerationParams {
  styleId: string;
  userPrompt: string;
  aspectRatio: string;
  gender: string;
}

export const CATEGORIES = [
  { id: 'all', label: 'All Styles' },
  { id: 'casual', label: 'Casual' },
  { id: 'professional', label: 'Professional' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'creative', label: 'Creative' },
] as const;