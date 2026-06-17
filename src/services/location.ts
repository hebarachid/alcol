import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { NearbyBar, Coords } from '../types';
import { distanceMeters } from '../utils';

const BACKGROUND_LOCATION_TASK = 'ALCOL_BACKGROUND_LOCATION';
const BAR_DETECTION_RADIUS = 80; // metres — within 80m of bar = detected
const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY!;

export const locationService = {
  // ── Permissions ────────────────────────────────────────────────────────────
  async requestPermissions(): Promise<boolean> {
    const { status: fg } = await Location.requestForegroundPermissionsAsync();
    if (fg !== 'granted') return false;
    const { status: bg } = await Location.requestBackgroundPermissionsAsync();
    return bg === 'granted';
  },

  async hasPermissions(): Promise<boolean> {
    const { status: fg } = await Location.getForegroundPermissionsAsync();
    const { status: bg } = await Location.getBackgroundPermissionsAsync();
    return fg === 'granted' && bg === 'granted';
  },

  // ── Current position ───────────────────────────────────────────────────────
  async getCurrentPosition(): Promise<Coords> {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  },

  // ── Watch position (foreground) ────────────────────────────────────────────
  watchPosition(callback: (coords: Coords) => void) {
    return Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 30, // update every 30m
        timeInterval: 30_000,  // or every 30s
      },
      (loc) => callback({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
    );
  },

  // ── Start background location ──────────────────────────────────────────────
  async startBackgroundTracking() {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
    if (isRegistered) return;

    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      distanceInterval: 50,
      timeInterval: 60_000,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'Alcol is watching for bars 🍺',
        notificationBody: 'We\'ll alert you when you\'re near a bar.',
        notificationColor: '#00E5CC',
      },
    });
  },

  async stopBackgroundTracking() {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
    if (isRegistered) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    }
  },

  // ── Find nearby bars via Google Places ────────────────────────────────────
  async findNearbyBars(coords: Coords, radius = 150): Promise<NearbyBar[]> {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${coords.latitude},${coords.longitude}&radius=${radius}&type=bar&key=${GOOGLE_PLACES_API_KEY}`;

    const res = await fetch(url);
    const json = await res.json();

    if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') {
      throw new Error(`Google Places error: ${json.status}`);
    }

    return (json.results || []).map((place: any) => ({
      id: place.place_id,
      name: place.name,
      address: place.vicinity,
      city: extractCity(place.vicinity),
      latitude: place.geometry.location.lat,
      longitude: place.geometry.location.lng,
      rating: place.rating || null,
      photo_url: place.photos?.[0]
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${place.photos[0].photo_reference}&key=${GOOGLE_PLACES_API_KEY}`
        : null,
      checkin_count: 0,
      distance_meters: distanceMeters(
        coords.latitude, coords.longitude,
        place.geometry.location.lat, place.geometry.location.lng
      ),
    }));
  },

  // ── Get bar details ────────────────────────────────────────────────────────
  async getPlaceDetails(placeId: string): Promise<Partial<NearbyBar>> {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,geometry,rating,photos,opening_hours&key=${GOOGLE_PLACES_API_KEY}`;

    const res = await fetch(url);
    const json = await res.json();
    const p = json.result;

    return {
      id: placeId,
      name: p.name,
      address: p.formatted_address,
      latitude: p.geometry.location.lat,
      longitude: p.geometry.location.lng,
      rating: p.rating || null,
      photo_url: p.photos?.[0]
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=600&photoreference=${p.photos[0].photo_reference}&key=${GOOGLE_PLACES_API_KEY}`
        : null,
    };
  },

  // ── Check if user is inside a bar's radius ─────────────────────────────────
  isInsideBar(userCoords: Coords, bar: NearbyBar): boolean {
    const d = distanceMeters(
      userCoords.latitude, userCoords.longitude,
      bar.latitude, bar.longitude
    );
    return d <= BAR_DETECTION_RADIUS;
  },
};

// Helper
function extractCity(vicinity: string): string {
  const parts = vicinity.split(',');
  return parts.length >= 2 ? parts[parts.length - 1].trim() : vicinity;
}

// Background task handler — called by Expo TaskManager
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }: any) => {
  if (error) {
    console.error('Background location error:', error);
    return;
  }
  if (data) {
    const { locations } = data;
    const loc = locations[0];
    if (loc) {
      // This is handled in the hook — we emit an event here
      // In production, use EventEmitter or Zustand's getState()
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      console.log('[Background] Location update:', coords);
      // The useBarDetection hook listens for this via AppState
    }
  }
});
