import { create } from 'zustand';
import { Profile } from '../types';
import { supabase } from '../services/supabase';

interface AuthState {
  user: Profile | null;
  loading: boolean;
  initialize: () => Promise<void>;
  setUser: (user: Profile | null) => void;
  signOut: () => Promise<void>;
}

// Mock user for demo purposes if Supabase isn't connected
const MOCK_USER: Profile = {
  id: 'demo-user-123',
  email: 'demo@vibecast.ai',
  full_name: 'Demo User',
  subscription_tier: 'free',
  credits: 10,
  avatar_url: 'https://picsum.photos/200'
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  initialize: async () => {
    set({ loading: true });
    
    if (!supabase) {
      console.warn("Supabase not configured. Logging in as Mock User.");
      setTimeout(() => {
        set({ user: MOCK_USER, loading: false });
      }, 500);
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // Fetch profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
          
        set({ user: profile || null, loading: false });
      } else {
        set({ user: null, loading: false });
      }
    } catch (error) {
      console.error("Auth init error:", error);
      set({ user: null, loading: false });
    }
  },
  setUser: (user) => set({ user }),
  signOut: async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    set({ user: null });
  },
}));