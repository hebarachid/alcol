# 🍺 ALCOL — Strava for Bar Tracking

Track your nights. Share your rounds.

Alcol is a mobile app (iOS + Android) that auto-detects when you arrive at a bar, lets you log every drink with a live animated tracker, and shares sessions to a social feed — like Strava, but for nights out.

---

## ✨ Features

- **GPS Bar Detection** — Automatically detects nearby bars and prompts check-in
- **Animated Drink Tracker** — Live fill-cup animation as you log drinks
- **Social Feed** — See what friends are drinking, give Cheers (like Kudos)
- **Level & XP System** — Earn XP and badges for sessions, bars visited, and social activity
- **Bar Leaderboards** — See trending bars and top regulars (like Strava segments)
- **Unit Tracking** — Tracks units with NHS-based weekly limit warnings
- **Weekly Charts** — Visual bar chart of units per day
- **Photo Captions** — Document your night with in-app photos

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Mobile | React Native + Expo SDK 51 |
| Navigation | Expo Router (file-based) |
| Backend | Supabase (Postgres + Auth + Storage) |
| State | Zustand |
| Location | Expo Location + TaskManager |
| Bar lookup | Google Places API |
| Animation | React Native Reanimated |

---

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/yourname/alcol.git
cd alcol
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your-places-key
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your-maps-key
```

### 3. Set Up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration:

```
supabase/migrations/001_initial_schema.sql
```

3. Go to **Storage** → create two **public** buckets:
   - `avatars`
   - `session-photos`

4. Copy your **Project URL** and **anon key** from Settings → API into `.env`

### 4. Set Up Google APIs

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable these APIs:
   - **Places API**
   - **Maps SDK for iOS**
   - **Maps SDK for Android**
3. Create an API key and add it to `.env`
4. Also add the key to `app.json` under `ios.config.googleMapsApiKey` and `android.config.googleMaps.apiKey`

### 5. Run

```bash
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android) or press `i` for iOS simulator / `a` for Android emulator.

---

## 📁 Project Structure

```
alcol/
├── app/                        # Expo Router screens
│   ├── _layout.tsx             # Root layout (fonts, auth, check-in modal)
│   ├── (auth)/                 # Unauthenticated screens
│   │   ├── sign-in.tsx
│   │   ├── sign-up.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/                 # Main tab navigation
│   │   ├── index.tsx           # Feed
│   │   ├── explore.tsx         # Bars & People search
│   │   ├── session.tsx         # Active session tracker
│   │   ├── activity.tsx        # Stats & weekly chart
│   │   └── profile.tsx         # Your profile
│   ├── session/[id].tsx        # Session detail + comments
│   ├── bar/[id].tsx            # Bar detail + leaderboard
│   └── user/[id].tsx           # Other user profile
│
├── src/
│   ├── theme/                  # Design tokens (colors, spacing, fonts)
│   ├── types/                  # TypeScript interfaces
│   ├── utils/                  # Helper functions + drink constants
│   ├── services/               # Supabase queries + Google Places
│   │   ├── supabase.ts
│   │   ├── auth.ts
│   │   ├── sessions.ts
│   │   ├── users.ts
│   │   ├── bars.ts
│   │   └── location.ts
│   ├── store/                  # Zustand stores
│   │   ├── authStore.ts
│   │   └── sessionStore.ts
│   ├── hooks/                  # Custom hooks
│   │   ├── useBarDetection.ts  # GPS polling hook
│   │   ├── useSessionTimer.ts  # Live session timer
│   │   └── useFeed.ts          # Paginated feed
│   ├── components/             # Shared UI components
│   │   ├── DrinkCup.tsx        # Animated fill-cup
│   │   ├── CheckInModal.tsx    # Bar arrival prompt
│   │   ├── FeedCard.tsx        # Session feed card
│   │   └── ui.tsx              # Button, Input, Card, etc.
│   └── screens/                # Screen implementations
│
└── supabase/
    └── migrations/
        └── 001_initial_schema.sql
```

---

## 🗄 Database Schema

| Table | Purpose |
|---|---|
| `users` | Profile info, XP, level |
| `bars` | Venue data from Google Places |
| `sessions` | Drinking sessions (active + ended) |
| `session_drinks` | Individual drink log entries |
| `follows` | User follow graph |
| `cheers` | Kudos on sessions |
| `comments` | Comments on sessions |
| `badges` | Earned achievement badges |

### RPC Functions

| Function | Purpose |
|---|---|
| `add_xp(user_id, amount)` | Add XP and auto-level-up |
| `increment_session_drinks(session_id, units)` | Atomic drink counter |
| `increment_bar_checkins(bar_id)` | Atomic check-in counter |
| `check_badges(user_id)` | Evaluate and award new badges |

---

## 🏗 Building for Production

Install EAS CLI:

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Build for iOS:

```bash
eas build --platform ios
```

Build for Android:

```bash
eas build --platform android
```

---

## 🧠 Key Design Decisions

- **Expo Router** for file-based routing — simpler than React Navigation config
- **Supabase RPC functions** for atomic counters (no race conditions on drink/check-in counts)
- **Optimistic UI** on drink add — feels instant, rolls back on error
- **Zustand** over Redux — simpler API, less boilerplate, fine for this scale
- **Google Places** for bar discovery — much richer data than OSM
- **Background location via TaskManager** — polls every 50m, triggers check-in modal via Zustand

---

## 📱 Screenshots

Coming soon — run the app and see for yourself 🍺

---

## ⚠️ Disclaimer

Alcol is built for responsible enjoyment. The app includes:
- Weekly unit limit warnings (NHS guidelines: max 14 units/week)
- Daily unit warnings (6+ units)
- Age verification during sign-up

Please drink responsibly.

---

## License

MIT
