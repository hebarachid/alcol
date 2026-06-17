import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { locationService } from '../services/location';
import { useSessionStore } from '../store/sessionStore';
import { Coords, NearbyBar } from '../types';

const POLL_INTERVAL_MS = 45_000;  // check every 45 seconds
const MIN_DISTANCE_CHANGE = 30;    // don't re-check if <30m moved

export function useBarDetection(enabled = true) {
  const lastCoords = useRef<Coords | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const setNearbyBar = useSessionStore((s) => s.setNearbyBar);
  const activeSession = useSessionStore((s) => s.activeSession);
  const showCheckinModal = useSessionStore((s) => s.showCheckinModal);

  const checkForBars = useCallback(async () => {
    // Don't run if already in session or modal is showing
    if (activeSession || showCheckinModal) return;

    try {
      // Ensure we have permissions first
      try {
        const has = await locationService.hasPermissions();
        if (!has) {
          const granted = await locationService.requestPermissions();
          if (!granted) {
            console.warn('Bar detection skipped: location permission not granted');
            return;
          }
        }
      } catch (permErr) {
        console.warn('Bar detection permission check failed:', permErr);
        return;
      }

      const coords = await locationService.getCurrentPosition();

      // Skip if we haven't moved enough
      if (lastCoords.current) {
        const { distanceMeters } = await import('../utils');
        const moved = distanceMeters(
          lastCoords.current.latitude, lastCoords.current.longitude,
          coords.latitude, coords.longitude
        );
        if (moved < MIN_DISTANCE_CHANGE) return;
      }

      lastCoords.current = coords;

      const bars = await locationService.findNearbyBars(coords, 100);
      if (bars.length > 0) {
        // Pick the closest
        const closest = bars.sort((a, b) => a.distance_meters - b.distance_meters)[0];
        setNearbyBar(closest);
      }
    } catch (err) {
      // Silently fail — don't interrupt the user
      console.warn('Bar detection error:', err);
    }
  }, [activeSession, showCheckinModal, setNearbyBar]);

  useEffect(() => {
    if (!enabled) return;

    // Immediate first check
    checkForBars();

    // Poll on interval
    intervalRef.current = setInterval(checkForBars, POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled, checkForBars]);

  // Also re-check when app comes to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active' && enabled) {
        checkForBars();
      }
    });
    return () => sub.remove();
  }, [enabled, checkForBars]);
}
