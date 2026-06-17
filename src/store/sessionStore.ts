import { create } from 'zustand';
import { Session, SessionDrink, NearbyBar, DrinkOption } from '../types';
import { sessionService } from '../services/sessions';
import { barService } from '../services/bars';

interface SessionState {
  activeSession: Session | null;
  nearbyBar: NearbyBar | null;
  showCheckinModal: boolean;
  isLoading: boolean;
  error: string | null;
  startTime: number | null;

  // Actions
  setNearbyBar: (bar: NearbyBar | null) => void;
  dismissCheckinModal: () => void;
  startSession: (userId: string, bar: NearbyBar) => Promise<void>;
  addDrink: (drink: DrinkOption) => Promise<void>;
  endSession: (caption?: string, photoUrls?: string[]) => Promise<Session | null>;
  clearSession: () => void;
  clearError: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  activeSession: null,
  nearbyBar: null,
  showCheckinModal: false,
  isLoading: false,
  error: null,
  startTime: null,

  setNearbyBar: (bar) => {
    const { activeSession } = get();
    // Don't show modal if already in a session
    if (activeSession) return;
    set({ nearbyBar: bar, showCheckinModal: !!bar });
  },

  dismissCheckinModal: () => set({ showCheckinModal: false }),

  startSession: async (userId, bar) => {
    set({ isLoading: true, error: null });
    try {
      // Upsert bar in our DB first
      await barService.upsertBar(bar);
      await barService.incrementCheckins(bar.id);

      const session = await sessionService.startSession(userId, bar.id);
      set({
        activeSession: session,
        showCheckinModal: false,
        startTime: Date.now(),
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  addDrink: async (drink) => {
    const { activeSession } = get();
    if (!activeSession) return;

    // Optimistic update
    const newDrink: SessionDrink = {
      id: Math.random().toString(36),
      drink_type: drink.type,
      emoji: drink.emoji,
      name: drink.name,
      units: drink.units,
      logged_at: new Date().toISOString(),
    };

    set((state) => ({
      activeSession: state.activeSession
        ? {
            ...state.activeSession,
            drinks: [...state.activeSession.drinks, newDrink],
            total_drinks: state.activeSession.total_drinks + 1,
            total_units: +(state.activeSession.total_units + drink.units).toFixed(2),
          }
        : null,
    }));

    try {
      // Persist to Supabase (fire and forget, optimistic)
      await sessionService.addDrink(
        activeSession.id,
        activeSession.user_id,
        drink
      );
    } catch (err: any) {
      // Roll back optimistic update
      set((state) => ({
        activeSession: state.activeSession
          ? {
              ...state.activeSession,
              drinks: state.activeSession.drinks.filter((d) => d.id !== newDrink.id),
              total_drinks: state.activeSession.total_drinks - 1,
              total_units: +(state.activeSession.total_units - drink.units).toFixed(2),
            }
          : null,
        error: 'Failed to log drink. Please try again.',
      }));
    }
  },

  endSession: async (caption, photoUrls) => {
    const { activeSession, startTime } = get();
    if (!activeSession) return null;

    set({ isLoading: true });
    try {
      const durationSeconds = startTime
        ? Math.floor((Date.now() - startTime) / 1000)
        : 0;

      const finalSession = await sessionService.endSession(
        activeSession.id,
        activeSession.user_id,
        durationSeconds,
        caption,
        photoUrls
      );

      set({ activeSession: null, startTime: null, isLoading: false, nearbyBar: null });
      return finalSession;
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return null;
    }
  },

  clearSession: () => set({ activeSession: null, startTime: null, nearbyBar: null }),

  clearError: () => set({ error: null }),
}));
