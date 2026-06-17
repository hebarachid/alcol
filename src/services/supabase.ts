import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Typed table helpers
export type Tables = {
  users: {
    Row: {
      id: string;
      email: string;
      username: string;
      display_name: string;
      avatar_url: string | null;
      bio: string | null;
      city: string | null;
      created_at: string;
      level: number;
      xp: number;
    };
  };
  sessions: {
    Row: {
      id: string;
      user_id: string;
      bar_id: string;
      total_drinks: number;
      total_units: number;
      duration_seconds: number;
      caption: string | null;
      photos: string[];
      started_at: string;
      ended_at: string | null;
      is_active: boolean;
    };
  };
  session_drinks: {
    Row: {
      id: string;
      session_id: string;
      drink_type: string;
      emoji: string;
      name: string;
      units: number;
      logged_at: string;
    };
  };
  bars: {
    Row: {
      id: string;
      name: string;
      address: string;
      city: string;
      latitude: number;
      longitude: number;
      rating: number | null;
      photo_url: string | null;
      checkin_count: number;
    };
  };
  follows: {
    Row: {
      follower_id: string;
      following_id: string;
      created_at: string;
    };
  };
  cheers: {
    Row: {
      user_id: string;
      session_id: string;
      created_at: string;
    };
  };
  comments: {
    Row: {
      id: string;
      session_id: string;
      user_id: string;
      content: string;
      created_at: string;
    };
  };
  badges: {
    Row: {
      id: string;
      user_id: string;
      badge_id: string;
      earned_at: string;
    };
  };
};
