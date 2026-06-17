import { DrinkOption } from '../types';

export const DRINK_OPTIONS: DrinkOption[] = [
  {
    type: 'beer',
    emoji: '🍺',
    name: 'Beer (can/bottle)',
    units: 1.7,
    abv: 5,
    volume_ml: 330,
  },
  {
    type: 'pint',
    emoji: '🍻',
    name: 'Pint',
    units: 2.3,
    abv: 4.5,
    volume_ml: 568,
  },
  {
    type: 'wine',
    emoji: '🍷',
    name: 'Wine (glass)',
    units: 2.1,
    abv: 13,
    volume_ml: 175,
  },
  {
    type: 'cocktail',
    emoji: '🍹',
    name: 'Cocktail',
    units: 1.5,
    abv: 12,
    volume_ml: 150,
  },
  {
    type: 'shot',
    emoji: '🥃',
    name: 'Shot',
    units: 1.0,
    abv: 40,
    volume_ml: 25,
  },
  {
    type: 'whiskey',
    emoji: '🥃',
    name: 'Whiskey (double)',
    units: 2.0,
    abv: 40,
    volume_ml: 50,
  },
  {
    type: 'champagne',
    emoji: '🥂',
    name: 'Champagne',
    units: 1.2,
    abv: 12,
    volume_ml: 125,
  },
  {
    type: 'sake',
    emoji: '🍶',
    name: 'Sake',
    units: 1.4,
    abv: 14,
    volume_ml: 120,
  },
];

export const DRINK_EMOJI_MAP: Record<string, string> = {
  beer: '🍺',
  pint: '🍻',
  wine: '🍷',
  cocktail: '🍹',
  shot: '🥃',
  whiskey: '🥃',
  champagne: '🥂',
  sake: '🍶',
  other: '🍸',
};

// Weekly unit guidelines (UK NHS)
export const WEEKLY_UNIT_LIMIT = 14;
export const DAILY_UNIT_LIMIT = 6;

// XP rewards
export const XP = {
  SESSION_START: 10,
  PER_DRINK: 2,
  POST_PHOTO: 15,
  WRITE_CAPTION: 5,
  CHEERS_GIVEN: 1,
  CHEERS_RECEIVED: 3,
  NEW_BAR: 20,
  COMMENT: 2,
};

// Level thresholds
export const LEVEL_THRESHOLDS = [
  0, 50, 150, 300, 500, 800, 1200, 1800, 2600, 3600, 5000,
];

export function getLevel(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
    else break;
  }
  return level;
}

export function getLevelTitle(level: number): string {
  const titles = [
    'Rookie Drinker',
    'Bar Curious',
    'Regular',
    'Pub Crawler',
    'Night Owl',
    'Bar Hopper',
    'Scene Expert',
    'Local Legend',
    'City Icon',
    'Legendary',
    'Hall of Fame',
  ];
  return titles[Math.min(level - 1, titles.length - 1)];
}
