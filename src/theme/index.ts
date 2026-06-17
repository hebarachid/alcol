export const Colors = {
  // Backgrounds
  bg: '#0F0D0B',
  surface: '#1A1612',
  surfaceUp: '#241F19',
  surfaceHigh: '#2E2820',

  // Borders
  border: '#3A3025',
  borderLight: '#4A3F30',

  // Brand
  brass: '#B8860B',
  brassLight: '#D4A017',
  brassDim: '#8B6508',

  // Accent
  teal: '#00E5CC',
  tealDim: '#00A896',
  tealGlow: '#00E5CC33',

  // Text
  cream: '#F5ECD7',
  muted: '#7A6E5F',
  subtle: '#4A4035',

  // Status
  danger: '#E84040',
  dangerDim: '#E8404022',
  success: '#34C97A',
  warning: '#F5A623',

  // Always
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const Typography = {
  display: 'BebasNeue_400Regular',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const FontSize = {
  xs: 9,
  sm: 11,
  md: 13,
  base: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  display: 28,
  hero: 38,
  giant: 52,
} as const;

export const Shadow = {
  teal: {
    shadowColor: Colors.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  brass: {
    shadowColor: Colors.brass,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  dark: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
} as const;

const Theme = { Colors, Typography, Spacing, Radius, FontSize, Shadow };
export default Theme;
