# Token mapping: forma.yml → `src/ui/theme.ts`
> Phase: guidelines (pass 2, components) | Brand: forma | Generated: 2026-12-18
> Library: none (own kit in `src/ui`). Target: Expo SDK 58 / RN 0.88, Android first. system_strategy: generate.

The app has no component library, so the "theming API" is the module every screen imports: `src/ui/theme.ts`. This file defines what that module exports after the rebuild (section 1) and how each token in today's file (`.design/system/TOKENS.md`) maps to it (section 2), so screens can be migrated one at a time.

Source of every value: [../forma.yml](../forma.yml). Nothing here is new design; it is the yml in RN shape.

---

## 1. New `theme.ts` (copy-ready)

```ts
import { Easing, type TextStyle } from 'react-native';

/**
 * Forma: "white objects on white" (.design/branding/forma/patterns/STYLE.md).
 * Light only. One light from the top-left. Colour only as small parts (knob, key face, LED, meter fill).
 */

// ---- colour (forma.yml tokens.color: material + function tokens) ----
export const c = {
  // material
  ground: '#F2F2F0',     // screen background
  object: '#F7F7F5',     // modules, keys, knobs
  highlight: '#FFFFFF',  // 1 dp top bevel only
  well: '#E9E9E6',       // sunken: inputs, tracks, photo windows, active set row
  seam: '#DCDCD8',       // lines inside one module; never text
  // ink
  ink: '#141416',        // text, icons, every legend on colour
  ink2: '#55555A',       // secondary text, why lines, labels
  ink3: '#68686D',       // lightest text grey (AA on the well)
  // signal (the fork token: recolour `signal` and the start key + logo knob follow)
  signal: '#FF5A1F',     // ONE "press this next" object per screen; ink legend
  signalInk: '#B4400F',  // orange as text / thin line / current dial tick
  // one colour, one job
  setGreen: '#1FA463',     // green knob dome only (no longer the done face: 2.99:1 on object)
  setGreenMark: '#1A9558', // done key face (18 Dec, 3.57:1 on object, ink icon 4.80:1), lone goal dot, OK LED
  edge: '#75757A',         // 1 dp boundary of input wells (Field, NumberField, search, Switch track): 3.76:1 on well
  food: '#FFC21A',         // food knob, meter fill
  back: '#2E7CF6',         // back-check knob / LED; never darken
  alert: '#D7261E',        // red LED only (filled = red flag, ring = caution); no text on it
  alertText: '#A81F18',    // only if red text is unavoidable
  // coach light
  coachWarm: '#FFD9C7',
  coachCool: '#E4E3F2',
  // overlays
  scrim: 'rgba(20,20,22,0.32)', // behind sheets (faded ink, never black)
  scrimStrong: 'rgba(20,20,22,0.5)', // behind a sheet when an orange object (e.g. Hoje's hub) is under it: only one orange reads
} as const;

// ---- depth (forma.yml tokens.elevation; RN boxShadow strings, new architecture) ----
export const depth = {
  raised: 'inset 0 1px 0 #FFFFFF, 1px 2px 4px rgba(20,20,22,0.06), 4px 14px 24px -8px rgba(20,20,22,0.12)', // module
  key: 'inset 0 1px 0 #FFFFFF, 1px 2px 3px rgba(20,20,22,0.10), 2px 8px 14px -6px rgba(20,20,22,0.14)',      // key, knob
  keyDown: 'inset 0 1px 0 rgba(255,255,255,0.6), 0px 1px 1px rgba(20,20,22,0.10)',                          // pressed
  lifted: 'inset 0 1px 0 #FFFFFF, 2px 4px 8px rgba(20,20,22,0.06), 8px 28px 48px -12px rgba(20,20,22,0.18)',  // sheet
  well: 'inset 0 2px 3px rgba(20,20,22,0.08), inset 0 -1px 0 rgba(255,255,255,0.7)',                         // sunken
  led: 'inset 0 1px 1px rgba(255,255,255,0.5)',
} as const;

// ---- domes: radial light on round objects only (RN backgroundImage) ----
export const dome = {
  white: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #F7F7F5 45%, #ECECE9 100%)',
  signal: 'radial-gradient(circle at 35% 30%, #FF8A5C 0%, #FF5A1F 50%, #E64A12 100%)',
  food: 'radial-gradient(circle at 35% 30%, #FFD866 0%, #FFC21A 50%, #E8AD08 100%)',
  back: 'radial-gradient(circle at 35% 30%, #74A9FE 0%, #2E7CF6 50%, #2369D6 100%)',
  green: 'radial-gradient(circle at 35% 30%, #5AC285 0%, #1FA463 50%, #048D52 100%)',
} as const;

// ---- shape (forma.yml tokens.shape) ----
export const r = { xs: 4, well: 10, key: 14, module: 20, sheet: 28, full: 999 } as const;

// ---- spacing (forma.yml tokens.spacing; 4 dp base) ----
export const sp = (n: number) => n * 4;
export const space = {
  margin: 24,        // screen sides (364 dp content at 412)
  module: 20,        // module padding
  gap: 16,           // between modules
  keyGap: 8,         // between keys
  row: 12,           // between rows inside a module
  touch: 48,         // min target
  touchWorkout: 56,  // min target on the workout screen
} as const;

// ---- fonts: one family per weight, NEVER fontWeight ----
export const f = {
  light: 'HankenGrotesk_300Light',
  text: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  num: 'IBMPlexSansCondensed_400Regular',
  label: 'IBMPlexSansCondensed_500Medium',
} as const;

// ---- type (forma.yml typography.scale). Plex styles carry textTransform: 'uppercase' ----
const base: TextStyle = { includeFontPadding: false, color: c.ink };
const caps: TextStyle = { textTransform: 'uppercase' };
export const type = {
  timer:   { ...base, ...caps, fontFamily: f.num,   fontSize: 120, lineHeight: 112, letterSpacing: -2 },
  hero:    { ...base, ...caps, fontFamily: f.num,   fontSize: 90,  lineHeight: 84,  letterSpacing: -1.5 },
  stat:    { ...base, ...caps, fontFamily: f.num,   fontSize: 50,  lineHeight: 48,  letterSpacing: -0.5 },
  data:    { ...base, ...caps, fontFamily: f.label, fontSize: 28,  lineHeight: 32,  letterSpacing: 0 },
  title:   { ...base, fontFamily: f.light,  fontSize: 38, lineHeight: 44, letterSpacing: -0.6 },
  heading: { ...base, fontFamily: f.text,   fontSize: 21, lineHeight: 28, letterSpacing: -0.2 },
  body:    { ...base, fontFamily: f.text,   fontSize: 16, lineHeight: 24 },
  button:  { ...base, fontFamily: f.medium, fontSize: 16, lineHeight: 20, letterSpacing: 0.1 },
  small:   { ...base, fontFamily: f.text,   fontSize: 14, lineHeight: 20, letterSpacing: 0.1, color: c.ink2 },
  label:   { ...base, ...caps, fontFamily: f.label, fontSize: 12, lineHeight: 16, letterSpacing: 1, color: c.ink2 },
  nav:     { ...base, fontFamily: f.text,   fontSize: 12, lineHeight: 16, letterSpacing: 0.2, color: c.ink2 },
} satisfies Record<string, TextStyle>;

/** maxFontSizeMultiplier per style (pass as a prop on <Text>). */
// 18 Dec (WCAG 1.4.4): text reaches 200 %; hero and timer grow too, no cap (the owner). data 1.5 / stat 1.3 stay capped.
// Every container holding text uses minHeight, never a fixed height.
export const fontScale = { body: 2.0, label: 2.0, data: 1.5, stat: 1.3, hero: 2.0, timer: 2.0, restTime: 2.0, workoutTitle: 1.3, strip: 1.5 } as const; // hero/timer: no cap (the owner, 18 Dec); hero wraps and fits to width instead

// ---- motion (forma.yml tokens.motion; transitions.dev scale, no bounce) ----
export const motion = {
  press: 90,       // key press-in
  fast: 150,       // key release, text swap, photo cross-fade, LED on
  normal: 250,     // done key face fill, tab/page slide
  medium: 350,     // effect fade-out (coach light out)
  slow: 400,       // meter fill, content reveal
  emphasis: 500,   // coach light in
  coachTurn: 4000, // one turn of the coach sphere's inner light
  smoothOut: Easing.bezier(0.22, 1, 0.36, 1),
  easeOut: Easing.out(Easing.cubic),
  linear: Easing.linear,
  spring: { damping: 30, stiffness: 420, mass: 1 }, // critically damped
} as const;

/** pt-BR numbers with a no-break space before the unit: num(72.5, 'kg') → '72,5 kg' (caps via the style). */
export const num = (v: number, unit?: string, digits = 1) =>
  new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(v) + (unit ? ' ' + unit : '');
```

### Native values (app.json, next APK)

| Key | Old | New |
|---|---|---|
| `userInterfaceStyle` | `"dark"` | `"light"` |
| `backgroundColor`, splash `backgroundColor`, `android.adaptiveIcon.backgroundColor` | `#0A0A0F` | `#F2F2F0` |
| notification `color` | `#F59E0B` | `#FF5A1F` |
| `StatusBar` (`_layout.tsx`) | `light` | `dark` (JS; ships with an EAS Update) |
| Icons / splash image | amber "C" | tuned plate (logo-directions.md, Direction A) |

### Fonts (`src/app/_layout.tsx`)

Load `HankenGrotesk_300Light`, `_400Regular`, `_500Medium`, `IBMPlexSansCondensed_400Regular`, `_500Medium` (`@expo-google-fonts/hanken-grotesk`, `@expo-google-fonts/ibm-plex-sans-condensed`); remove Space Grotesk, Inter and JetBrains Mono. Icons: Material Symbols Rounded **300Light** + `300Light_Filled` (was 500).

---

## 2. Old → new (migration table)

Work screen by screen; `m3` and the old `c` aliases can stay as a **temporary shim** (section 3) so untouched screens still render on the light palette. Delete the shim when no file imports it.

### Colours: `m3` roles

| Old token | Old value | New token | Note |
|---|---|---|---|
| `m3.primary` | `#F59E0B` | `c.signal` | Only on the one primary key/knob per screen. Everywhere else it was decoration: use `c.ink` or remove |
| `m3.onPrimary` | `#0A0A0F` | `c.ink` | Legends on orange are ink |
| `m3.primaryContainer` | `#2A1F0C` | `c.well` | Colour is never a surface |
| `m3.onPrimaryContainer` | `#FCEBD0` | `c.ink` | |
| `m3.primaryFixed` | `#FBBF24` | `c.signal` | |
| `m3.secondary` | `#A1A1AA` | `c.ink2` | |
| `m3.secondaryContainer` | `#22222D` | `c.well` | Selected chips / segments become sunken |
| `m3.onSecondaryContainer` | `#FAFAFA` | `c.ink` | |
| `m3.tertiary` | `#D9BE94` | `c.ink2` | Warm-ups have no colour; marked by the `AQUECIMENTO` label and W keys |
| `m3.tertiaryContainer` | `#2A2419` | `c.well` | |
| `m3.onTertiaryContainer` | `#F0DDBE` | `c.ink` | |
| `m3.error` | `#F87171` | `c.alert` (body red flags) / `c.ink` (app errors) | Red is for the body only |
| `m3.onError` | `#0A0A0F` | `c.ink` | No text on red: print beside the LED |
| `m3.errorContainer` | `#3A1618` | — | Replaced by an LED + ink text |
| `m3.onErrorContainer` | `#FCA5A5` | `c.ink` | |
| `m3.surface` | `#0A0A0F` | `c.ground` | |
| `m3.surfaceContainerLowest` | `#07070B` | `c.ground` | |
| `m3.surfaceContainerLow` | `#0F0F15` | `c.ground` | |
| `m3.surfaceContainer` | `#12121A` | `c.object` + `depth.raised` | A module, not a tone |
| `m3.surfaceContainerHigh` | `#1A1A24` | `c.object` + `depth.raised` (or `depth.lifted` for sheets) | Depth by shadow, not by tone |
| `m3.surfaceContainerHighest` | `#22222D` | `c.well` + `depth.well` | Inputs, tracks |
| `m3.surfaceBright` | `#2A2A36` | `c.highlight` | |
| `m3.onSurface` | `#FAFAFA` | `c.ink` | |
| `m3.onSurfaceVariant` | `#A1A1AA` | `c.ink2` | |
| `m3.outline` | `#71717A` | `c.ink3` (text) / `c.seam` (lines) | Fixes the 4.1:1 tab-label gap |
| `m3.outlineVariant` | `rgba(255,255,255,.08)` | `c.seam` | Inside a module only; objects never get borders |
| `m3.inverseSurface` | `#FAFAFA` | `c.ink` | Snackbar-like text blocks (rare) |
| `m3.inverseOnSurface` | `#12121A` | `c.object` | |
| `m3.scrim` | `rgba(0,0,0,.6)` | `c.scrim` | |
| `m3.good` | `#4ADE80` | `c.setGreen` (key face) / `c.setGreenMark` (lone dot) | |
| `m3.warn` | `#FB923C` | `c.alert` as a **ring** LED | No caution colour |
| `m3.warnContainer` | `#1C1511` | — | |
| `m3.onWarnContainer` | `#FDBA74` | `c.ink` | |
| `dynamicColors` | `false` | delete | Wallpaper colours stay off |

### Colours: `c` aliases

| Old | New |
|---|---|
| `c.bg` | `c.ground` |
| `c.card` | `c.object` (+ `depth.raised`) |
| `c.cardHi` | `c.well` |
| `c.line` | `c.seam` |
| `c.text` | `c.ink` |
| `c.muted` | `c.ink2` |
| `c.faint` | `c.ink3` |
| `c.accent` | `c.signal` (primary action only) |
| `c.accentInk` | `c.ink` |
| `c.warn` | `c.alert` (ring LED) |
| `c.bad` | `c.alert` (body) / `c.ink` (app) |
| `c.good` | `c.setGreenMark` |

### Lines, glows, orb, literals

| Old | New | Note |
|---|---|---|
| `line.soft` / `line.mid` / `line.strong` | `c.seam` (1 dp) | |
| `line.amber` | — | Supersets: see [set-module.md](./set-module.md) (shared module + ink-3 rail) |
| `glow.button` | `depth.key` | |
| `glow.buttonPressed` | `depth.keyDown` + `translateY: 1` | |
| `glow.card` | `depth.raised` | |
| `orb` | **delete** | Remove `sceneStyle` background image in `(tabs)/_layout.tsx` |
| `rgba(245,158,11,…)` literals (17×) | per case: `c.signal` (one primary), `c.seam`, `c.well`, or remove | CONCERNS.md list; grep `245,158,11` must return 0 |
| `rgba(0,0,0,0.5)` sheet shadow | `depth.lifted` | |
| `#0E0E14` tab bar | `c.object` | [tab-bar.md](./tab-bar.md) |
| `#fff` image backdrop | `c.well` | Photos live in wells ([well.md](./well.md)) |

### Shape and spacing

| Old | New | Note |
|---|---|---|
| `r.xs` 4 | `r.xs` 4 | Ticks, LED rings |
| `r.sm` 8 | `r.well` 10 | Inputs, chips |
| `r.md` 12 | `r.key` 14 | Keys, photo wells |
| `r.lg` 16 / `r.xl` 16 | `r.module` 20 | Cards → modules |
| `r.xxl` 24 | `r.sheet` 28 | Bottom sheets (top corners) |
| `r.full` 999 | `r.full` | Knobs, LEDs, sphere |
| `sp(n)` | `sp(n)` (kept) + `space.*` | Replace the ~24 raw numbers with `space.*` |

### Fonts and type

| Old | New | Note |
|---|---|---|
| `f.display` (Space Grotesk 600) | `f.light` (titles ≥ 20) / `f.num` (numbers) | |
| `f.displayBold` (Space Grotesk 700) | `f.num` | Numbers carry weight by size |
| `f.body` (Inter 400) | `f.text` | |
| `f.medium` (Inter 500) | `f.medium` | |
| `f.semibold` / `f.bold` (Inter 600/700) | `f.medium` | No bold in Forma |
| `f.mono` (JetBrains Mono) | `f.label` + uppercase | No monospace |
| `t.display` 44 | `type.title` (text) / `type.stat` (number) | |
| `t.h1` 32 | `type.title` | |
| `t.h2` 24 | `type.heading` | |
| `t.title` 21 | `type.heading` | |
| `t.h3` 16 semibold | `type.button` (`lineHeight` 24 in prose) | Medium, not semibold |
| `t.body` | `type.body` | |
| `t.small` | `type.small` | |
| `t.label` 14 semibold | `type.label` (section labels, Plex caps) or `type.button` (inline emphasis) | |
| `t.tiny` 11 mono | `type.label` (12) | 12 everywhere, chips included (11 retired) |
| `t.num` (tabular-nums) | `type.data` / `type.stat` / `type.hero` by size | Drop `fontVariant`: Plex digits are already tabular. `type.timer` is not used on any screen |
| raw sizes 10, 12, 13, 15, 20, 22, 40, 72 | 10/12/13 → `type.label`; 15 → `type.body`; 20/22 → `type.heading`; 40 → `type.stat`; 72 (timer) → `type.data` 28 in the RestBar and the strip | |

### Motion

| Old | New | Note |
|---|---|---|
| `motion.quick` 150 | `motion.fast` | |
| `motion.fast` 250 | `motion.normal` | |
| `motion.medium` 350 | `motion.medium` | |
| `motion.slow` 400 | `motion.slow` | |
| `motion.verySlow` 500 | `motion.emphasis` | |
| `motion.smoothOut` / `easeOut` / `spring` | same | |
| `motion.bounce` | **delete** → `motion.smoothOut` | No bounce |
| — | `motion.press` 90, `motion.coachTurn` 4000, `motion.linear` | New |

---

## 3. Temporary shim (delete after migration)

```ts
/** @deprecated Forma migration shim. Old role names → Forma values so unmigrated screens render light. */
export const m3 = {
  primary: c.signal, onPrimary: c.ink, primaryContainer: c.well, onPrimaryContainer: c.ink, primaryFixed: c.signal,
  secondary: c.ink2, secondaryContainer: c.well, onSecondaryContainer: c.ink,
  tertiary: c.ink2, tertiaryContainer: c.well, onTertiaryContainer: c.ink,
  error: c.alert, onError: c.ink, errorContainer: c.well, onErrorContainer: c.ink,
  surface: c.ground, surfaceContainerLowest: c.ground, surfaceContainerLow: c.ground,
  surfaceContainer: c.object, surfaceContainerHigh: c.object, surfaceContainerHighest: c.well, surfaceBright: c.highlight,
  onSurface: c.ink, onSurfaceVariant: c.ink2, outline: c.ink3, outlineVariant: c.seam,
  inverseSurface: c.ink, inverseOnSurface: c.object, scrim: c.scrim,
  good: c.setGreenMark, warn: c.alert, warnContainer: c.well, onWarnContainer: c.ink,
} as const;
/** @deprecated */ export const t = { /* point each old key at type.* per the table above */ };
```

The shim makes screens legible, not on-brand: orange will still appear wherever `m3.primary` was used as decoration. Each screen is "done" when it imports no `m3`/`t`/`line`/`glow`/`orb` and has at most one `c.signal` object.

**Verification greps (all must be 0 when finished):** `245,158,11` · `JetBrains` · `SpaceGrotesk` · `Inter_` · `fontWeight` · `m3\.` · `orb` · `bounce` · `Alert.alert` · `window.confirm`.

---

## Related
- [../forma.yml](../forma.yml) · [../STYLE.md](../STYLE.md)
- Component specs: [key](./key.md) · [knob-led](./knob-led.md) · [well](./well.md) · [module](./module.md) · [dial](./dial.md) · [plate-hero](./plate-hero.md) · [set-module](./set-module.md) · [rest-bar](./rest-bar.md) · [coach-sphere](./coach-sphere.md) · [status-row](./status-row.md) · [day-type-row](./day-type-row.md) · [tab-bar](./tab-bar.md)
