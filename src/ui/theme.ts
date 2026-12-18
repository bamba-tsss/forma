import { Easing, type TextStyle } from 'react-native';

/**
 * Forma: "white objects on white" (.design/branding/forma/patterns/STYLE.md, forma.yml).
 * Light only. One light from the top-left: modules raise, keys sink, wells recess.
 * Colour only as small parts (a knob, a key face, an LED, a meter fill), one job each.
 * Shadows follow the approved prototype (prototype/index.html: --raised, --lifted, --sunk).
 */

// ---- colour ----
const palette = {
  // material
  ground: '#F2F2F0', // screen background
  object: '#F7F7F5', // modules, keys, knobs
  highlight: '#FFFFFF', // 1 dp top bevel, specular
  well: '#E9E9E6', // sunken: inputs, tracks, photo windows, active set row
  seam: '#DCDCD8', // lines inside one module; never text
  // ink
  ink: '#141416', // text, icons, every legend on colour
  ink2: '#55555A', // secondary text, why lines, labels
  ink3: '#68686D', // lightest text grey (AA on the well)
  // signal: ONE "press this next" object per screen; legend always ink
  signal: '#FF5A1F',
  signalInk: '#B4400F', // the dial's current tick and the meter's "now" tick only
  // one colour, one job
  setGreen: '#1FA463', // green dome only
  setGreenMark: '#1A9558', // done key face, goal LED
  edge: '#75757A', // 1 dp boundary of input wells (Field, NumberField, search, Switch track)
  food: '#FFC21A', // food knob, meter fill
  back: '#2E7CF6', // back-check knob / LED
  alert: '#D7261E', // red LED only (filled = red flag, ring = caution); never text on it
  alertText: '#A81F18', // only if red text is unavoidable
  // coach light
  coachWarm: '#FFD9C7',
  coachCool: '#E4E3F2',
  coachDeep: '#C9C6F0',
  coachPeach: '#FFB896',
  coachBase: '#F1EFF6',
  // overlays (faded ink, never black)
  scrim: 'rgba(20,20,22,0.32)',
  scrimStrong: 'rgba(20,20,22,0.5)',
} as const;

export const c = {
  ...palette,
} as const;

// ---- depth: RN boxShadow strings (new architecture; inset renders on Android 10+) ----
export const depth = {
  /** Module (card) at rest. Prototype --lifted. */
  raised: 'inset 0px 1px 0px #FFFFFF, 0px 1px 2px rgba(20,20,22,0.05), 0px 10px 24px -12px rgba(20,20,22,0.22)',
  /** Key / knob at rest. Prototype --raised. */
  key: 'inset 0px 1px 0px #FFFFFF, 0px 1px 1px rgba(20,20,22,0.08), 0px 4px 10px -4px rgba(20,20,22,0.24)',
  /** Pressed key: the shadow nearly gone (plus translateY 1). */
  keyDown: 'inset 0px 1px 0px #FFFFFF, 0px 1px 2px rgba(20,20,22,0.12)',
  /** Floating frame objects: the tab pill, the coach button. */
  lifted: 'inset 0px 1px 0px #FFFFFF, 0px 1px 2px rgba(20,20,22,0.05), 0px 10px 24px -12px rgba(20,20,22,0.22)',
  /** Bottom sheet: light from above, shadow cast upward onto the content. */
  sheet: 'inset 0px 1px 0px #FFFFFF, 0px -10px 30px -10px rgba(20,20,22,0.30)',
  /** Sunken: inputs, tracks, photo windows, selected keys. Prototype --sunk. */
  well: 'inset 0px 1px 3px rgba(20,20,22,0.16), inset 0px -1px 0px rgba(255,255,255,0.9)',
  /** LED dot: inner highlight, never an outer glow. */
  led: 'inset 0px 1px 1px rgba(255,255,255,0.5)',
  /** Domed knob (larger round objects): soft drop under the dome. */
  dome: '0px 6px 12px -4px rgba(20,20,22,0.45), inset 0px 1px 0px rgba(255,255,255,0.5)',
} as const;

// ---- domes: radial light on round objects only (RN backgroundImage), light at top-left ----
export const dome = {
  white: 'radial-gradient(circle at 34% 28%, #FFFFFF 0%, #F7F7F5 38%, #E6E6E2 100%)',
  signal: 'radial-gradient(circle at 34% 28%, #FF8E5C 0%, #FF5A1F 52%, #E04B12 100%)',
  food: 'radial-gradient(circle at 34% 28%, #FFD866 0%, #FFC21A 50%, #E8AD08 100%)',
  back: 'radial-gradient(circle at 34% 28%, #74A9FE 0%, #2E7CF6 50%, #2369D6 100%)',
  green: 'radial-gradient(circle at 34% 28%, #5AC285 0%, #1FA463 50%, #048D52 100%)',
} as const;

// ---- shape ----
export const r = {
  xs: 4,
  well: 10, // inputs, chips, tracks
  key: 14, // keys, photo wells
  module: 20, // modules (cards)
  sheet: 28, // bottom sheet top corners
  full: 999, // knobs, LEDs, sphere
} as const;

// ---- spacing (4 dp base) ----
export const sp = (n: number) => n * 4;
export const space = {
  margin: 24, // screen sides (364 dp content at 412)
  module: 20, // module padding
  gap: 16, // between modules
  keyGap: 8, // between unrelated keys
  pairGap: 12, // between paired keys (− / +), the user, 18 Dec: keys never shrink
  row: 12, // between rows inside a module
  touch: 48, // min target
  touchWorkout: 56, // min target on the workout screen and its sheets
} as const;

// ---- fonts: one family per weight, NEVER fontWeight. No monospace anywhere. ----
const fam = {
  light: 'HankenGrotesk_300Light', // titles >= 20 dp only
  text: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  num: 'IBMPlexSansCondensed_400Regular', // always uppercase
  label: 'IBMPlexSansCondensed_500Medium', // always uppercase
} as const;
export const f = {
  ...fam,
} as const;

// ---- type scale (ratio 1.333, base 16). Plex styles carry textTransform: 'uppercase'. ----
const base: TextStyle = { includeFontPadding: false, color: palette.ink };
const caps: TextStyle = { textTransform: 'uppercase' };
export const type = {
  timer: { ...base, ...caps, fontFamily: fam.num, fontSize: 120, lineHeight: 112, letterSpacing: -2 },
  hero: { ...base, ...caps, fontFamily: fam.num, fontSize: 90, lineHeight: 84, letterSpacing: -1.5 },
  stat: { ...base, ...caps, fontFamily: fam.num, fontSize: 50, lineHeight: 48, letterSpacing: -0.5 },
  data: { ...base, ...caps, fontFamily: fam.label, fontSize: 28, lineHeight: 32, letterSpacing: 0 },
  title: { ...base, fontFamily: fam.light, fontSize: 38, lineHeight: 44, letterSpacing: -0.6 },
  heading: { ...base, fontFamily: fam.text, fontSize: 21, lineHeight: 28, letterSpacing: -0.2 },
  body: { ...base, fontFamily: fam.text, fontSize: 16, lineHeight: 24 },
  button: { ...base, fontFamily: fam.medium, fontSize: 16, lineHeight: 20, letterSpacing: 0.1 },
  small: { ...base, fontFamily: fam.text, fontSize: 14, lineHeight: 20, letterSpacing: 0.1, color: palette.ink2 },
  label: { ...base, ...caps, fontFamily: fam.label, fontSize: 12, lineHeight: 16, letterSpacing: 1, color: palette.ink2 },
  /** Short codes on keys (S1, W1, +2,5 KG): Plex Medium caps at 16, tracking 0.04 em. */
  code: { ...base, ...caps, fontFamily: fam.label, fontSize: 16, lineHeight: 20, letterSpacing: 0.6 },
  nav: { ...base, fontFamily: fam.text, fontSize: 12, lineHeight: 16, letterSpacing: 0.2, color: palette.ink2 },
} satisfies Record<string, TextStyle>;

/** maxFontSizeMultiplier per style (pass as a prop on <Text>). Containers use minHeight, never height. */
export const fontScale = { body: 2.0, label: 2.0, data: 1.5, stat: 1.3, hero: 2.0, timer: 2.0, restTime: 2.0, workoutTitle: 1.3, strip: 1.5 } as const;


// ---- motion (transitions.dev scale, no bounce) ----
export const motion = {
  press: 90, // key press-in
  fast: 150, // key release, text swap, photo cross-fade, LED on, scrim fade
  normal: 250, // done key face fill, sheet rise, tab/page slide
  medium: 350, // effect fade-out (coach light out)
  slow: 400, // meter fill, content reveal
  emphasis: 500, // coach light in
  coachTurn: 4000, // coach sphere light, one turn while busy (STYLE.md)
  coachDrift: 9000, // coach button: the light drifts slowly at rest (the user, 18 Dec)
  coachBusy: 2200, // coach button: faster turn while the coach answers (prototype)
  smoothOut: Easing.bezier(0.22, 1, 0.36, 1),
  easeOut: Easing.out(Easing.cubic),
  linear: Easing.linear,
  /** Critically damped spring. */
  spring: { damping: 30, stiffness: 420, mass: 1 },
};

/** pt-BR numbers with a no-break space before the unit: num(72.5, 'kg') → '72,5 kg' (caps via the style). */
export const num = (v: number, unit?: string, digits = 1) =>
  new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(v) + (unit ? '\u00A0' + unit : '');

// ---------------------------------------------------------------------------------------------
