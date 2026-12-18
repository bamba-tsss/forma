import { Easing, type ColorValue } from 'react-native';

/**
 * "Minimal dark" (GSP style preset, chosen 16 Dec 2026; see .design/branding/_style-minimal-dark/).
 * Three slate layers (#0A0A0F → #12121A → #1A1A24) and one warm amber accent. The role names are
 * still the Material 3 ones so every screen keeps working; the wallpaper colors (Material You) are off.
 */
const AMBER = {
  primary: '#F59E0B',
  onPrimary: '#0A0A0F',
  primaryContainer: '#2A1F0C', // amber ~15% over the base layer
  onPrimaryContainer: '#FCEBD0', // warm white: amber stays for accents, not for text blocks
  primaryFixed: '#FBBF24',
  secondary: '#A1A1AA',
  secondaryContainer: '#22222D',
  onSecondaryContainer: '#FAFAFA',
  tertiary: '#D9BE94', // warm sand: warm-ups, a quieter cousin of amber
  tertiaryContainer: '#2A2419',
  onTertiaryContainer: '#F0DDBE',
  error: '#F87171',
  onError: '#0A0A0F',
  errorContainer: '#3A1618',
  onErrorContainer: '#FCA5A5',
  surface: '#0A0A0F', // deep
  surfaceContainerLowest: '#07070B',
  surfaceContainerLow: '#0F0F15',
  surfaceContainer: '#12121A', // base
  surfaceContainerHigh: '#1A1A24', // elevated
  surfaceContainerHighest: '#22222D',
  surfaceBright: '#2A2A36',
  onSurface: '#FAFAFA',
  onSurfaceVariant: '#A1A1AA',
  outline: '#71717A',
  outlineVariant: 'rgba(255,255,255,0.08)',
  inverseSurface: '#FAFAFA',
  inverseOnSurface: '#12121A',
  scrim: 'rgba(0,0,0,0.6)',
  // status colors: the only saturated colors besides amber
  good: '#4ADE80',
  warn: '#FB923C',
  warnContainer: '#1C1511',
  onWarnContainer: '#FDBA74',
};

type Role = keyof typeof AMBER;
export const m3: Record<Role, ColorValue> = AMBER;
/** Kept for older call sites: the palette no longer follows the wallpaper. */
export const dynamicColors = false;

/** Hairlines and glows (minimal-dark: borders ≤ 15% white, glow instead of shadows). */
export const line = { soft: 'rgba(255,255,255,0.06)', mid: 'rgba(255,255,255,0.10)', strong: 'rgba(255,255,255,0.15)', amber: 'rgba(245,158,11,0.28)' };
export const glow = {
  button: '0px 0px 20px 0px rgba(245,158,11,0.28)',
  buttonPressed: '0px 0px 12px 0px rgba(245,158,11,0.16)',
  card: '0px 0px 28px 0px rgba(245,158,11,0.10)',
};
/** Amber ambient orb behind the top of a screen (RN backgroundImage, no native module). */
export const orb = 'radial-gradient(ellipse 120% 70% at 50% 0%, rgba(245,158,11,0.11) 0%, rgba(245,158,11,0.035) 45%, rgba(10,10,15,0) 75%)';

/** Short names used across the screens (kept from v1 so every screen picks up the new scheme). */
export const c = {
  bg: m3.surface,
  card: m3.surfaceContainer,
  cardHi: m3.surfaceContainerHighest,
  line: m3.outlineVariant,
  text: m3.onSurface,
  muted: m3.onSurfaceVariant,
  faint: m3.outline,
  accent: m3.primary,
  accentInk: m3.onPrimary,
  warn: m3.warn,
  bad: m3.error,
  good: m3.good,
};

/** Shape scale: soft rounded, not pills (minimal-dark: sm 8, md 12, lg 16). */
export const r = { xs: 4, sm: 8, md: 12, lg: 16, xl: 16, xxl: 24, full: 999 };
export const sp = (n: number) => n * 4;

/**
 * Fonts (loaded in src/app/_layout.tsx). Custom fonts carry their weight in the family name:
 * use these instead of fontWeight, or Android fakes the bold from the regular file.
 */
export const f = {
  display: 'SpaceGrotesk_600SemiBold',
  displayBold: 'SpaceGrotesk_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  mono: 'JetBrainsMono_500Medium',
};

/** Type scale: Space Grotesk for headlines and numbers, Inter for text, JetBrains Mono for micro-labels. */
export const t = {
  display: { fontFamily: f.displayBold, fontSize: 44, lineHeight: 50, color: m3.onSurface, letterSpacing: -1.2 },
  h1: { fontFamily: f.display, fontSize: 32, lineHeight: 38, color: m3.onSurface, letterSpacing: -0.8 },
  h2: { fontFamily: f.display, fontSize: 24, lineHeight: 30, color: m3.onSurface, letterSpacing: -0.5 },
  title: { fontFamily: f.display, fontSize: 21, lineHeight: 26, color: m3.onSurface, letterSpacing: -0.4 },
  h3: { fontFamily: f.semibold, fontSize: 16, lineHeight: 22, color: m3.onSurface, letterSpacing: -0.1 },
  body: { fontFamily: f.body, fontSize: 16, lineHeight: 24, color: m3.onSurface },
  small: { fontFamily: f.body, fontSize: 14, lineHeight: 20, color: m3.onSurfaceVariant },
  label: { fontFamily: f.semibold, fontSize: 14, lineHeight: 20, color: m3.onSurface },
  tiny: { fontFamily: f.mono, fontSize: 11, lineHeight: 16, color: m3.onSurfaceVariant, letterSpacing: 0.6 },
  /** Figures (weights, reps, kcal, timers): geometric and tabular. */
  num: { fontFamily: f.displayBold, color: m3.onSurface, fontVariant: ['tabular-nums' as const] },
};

/** Motion tokens (transitions.dev scale), in ms. Match on usage, not on the number. */
export const motion = {
  quick: 150, // text swap, close
  fast: 250, // icon swap, open, tab/page slide
  medium: 350, // panel/toast close, fade-out of an effect
  slow: 400, // panel open, content reveal, progress fill
  verySlow: 500, // emphasis: success check, badge
  smoothOut: Easing.bezier(0.22, 1, 0.36, 1),
  bounce: Easing.bezier(0.34, 1.36, 0.64, 1),
  easeOut: Easing.out(Easing.cubic),
  /** Critically damped spring (minimal-dark: no bounce). */
  spring: { damping: 30, stiffness: 420, mass: 1 },
};
