// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  city: string | null;
  created_at: string;
  followers_count: number;
  following_count: number;
  sessions_count: number;
  total_units: number;
  level: number;
  xp: number;
}

// ─── Bar / Venue ──────────────────────────────────────────────────────────────
export interface Bar {
  id: string;                   // Google Place ID
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  rating: number | null;
  photo_url: string | null;
  checkin_count: number;
}

// ─── Drink ────────────────────────────────────────────────────────────────────
export type DrinkType =
  | 'beer'
  | 'pint'
  | 'wine'
  | 'cocktail'
  | 'shot'
  | 'whiskey'
  | 'champagne'
  | 'sake'
  | 'other';

export interface DrinkOption {
  type: DrinkType;
  emoji: string;
  name: string;
  units: number;          // standard UK units
  abv: number;            // typical ABV %
  volume_ml: number;      // typical serving in ml
}

export interface SessionDrink {
  id: string;
  drink_type: DrinkType;
  emoji: string;
  name: string;
  units: number;
  logged_at: string;
}

// ─── Session ──────────────────────────────────────────────────────────────────
export interface Session {
  id: string;
  user_id: string;
  bar_id: string;
  bar: Bar;
  user: User;
  drinks: SessionDrink[];
  total_drinks: number;
  total_units: number;
  duration_seconds: number;
  caption: string | null;
  photos: string[];
  started_at: string;
  ended_at: string | null;
  is_active: boolean;
  cheers_count: number;
  comments_count: number;
  has_cheered: boolean;        // for current user
}

// ─── Social ───────────────────────────────────────────────────────────────────
export interface Comment {
  id: string;
  session_id: string;
  user_id: string;
  user: Pick<User, 'id' | 'username' | 'display_name' | 'avatar_url'>;
  content: string;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

// ─── Badges ───────────────────────────────────────────────────────────────────
export type BadgeId =
  | 'first_round'
  | 'night_owl'
  | 'explorer'
  | 'bar_hopper'
  | 'streak_3'
  | 'streak_7'
  | 'century'
  | 'social_butterfly'
  | 'local_legend'
  | 'globetrotter';

export interface Badge {
  id: BadgeId;
  name: string;
  description: string;
  emoji: string;
  earned_at: string | null;
}

// ─── Stats ────────────────────────────────────────────────────────────────────
export interface WeeklyStats {
  day: string;       // e.g. "Mon"
  date: string;      // ISO date
  units: number;
  drinks: number;
  sessions: number;
}

export interface UserStats {
  sessions_count: number;
  total_units: number;
  total_drinks: number;
  bars_visited: number;
  cheers_given: number;
  night_streak: number;
  longest_session_seconds: number;
  favourite_bar: Bar | null;
  favourite_drink: DrinkType | null;
  global_rank: number;
  weekly: WeeklyStats[];
}

// ─── Location ─────────────────────────────────────────────────────────────────
export interface Coords {
  latitude: number;
  longitude: number;
}

export interface NearbyBar extends Bar {
  distance_meters: number;
}

// ─── Navigation ───────────────────────────────────────────────────────────────
export type RootStackParamList = {
  '(auth)': undefined;
  '(tabs)': undefined;
  'session/[id]': { id: string };
  'bar/[id]': { id: string };
  'user/[id]': { id: string };
  'session/active': undefined;
};

export type TabParamList = {
  index: undefined;       // Feed
  explore: undefined;
  session: undefined;
  activity: undefined;
  profile: undefined;
};

// ─── API responses ────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

export interface ApiError {
  message: string;
  code: string;
}
