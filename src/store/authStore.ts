import { create } from 'zustand';
import { User } from '../types';
import { authService } from '../services/auth';
import { userService } from '../services/users';
import { supabase } from '../services/supabase';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,

  initialize: async () => {
    try {
      const session = await authService.getSession();
      if (session?.user) {
        const profile = await userService.getProfile(session.user.id);
        set({ user: profile, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }

      // Listen for auth changes
      authService.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const profile = await userService.getProfile(session.user.id);
          set({ user: profile, isAuthenticated: true });
        } else if (event === 'SIGNED_OUT') {
          set({ user: null, isAuthenticated: false });
        }
      });
    } catch (err) {
      set({ isLoading: false, error: 'Failed to initialize session' });
    }
  },

  signIn: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      await authService.signIn(email, password);
      // Profile loaded by onAuthStateChange
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  signUp: async (email, password, username, displayName) => {
    set({ isLoading: true, error: null });
    try {
      await authService.signUp({ email, password, username, display_name: displayName });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    await authService.signOut();
    set({ user: null, isAuthenticated: false });
  },

  refreshProfile: async () => {
    const { user } = get();
    if (!user) return;
    const profile = await userService.getProfile(user.id);
    set({ user: profile });
  },

  clearError: () => set({ error: null }),
}));
