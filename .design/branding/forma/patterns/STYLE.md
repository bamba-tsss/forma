# Style

## Brand: Forma
**Style:** forma, "white objects on white" | **Generated:** 2026-12-18

> STYLE.md is the single document designer and builder agents consume. Rendered from [forma.yml](./forma.yml) + brand strategy + identity's boldest choices. Target: Expo SDK 58 / React Native 0.88 (new architecture), Android first, Pixel ~412 × 915 dp. All sizes are **dp**. Recipes are React Native style objects, not CSS, wherever the two differ.

---

## Intensity

| Dial | Value | Meaning |
|------|-------|---------|
| Variance | 5 | A strict single-column grid with real hardware details: the plate's hub is the start key, a domed weight dial with tick marks, numbered kickers (`01 HOJE`), `FIG.` captions, the plate bleeding off Today's right edge. Creator 70% pushes it up; Sage 30% holds the grid. |
| Motion | 3 | Physical only: keys sink, the done key fills green, the coach's light turns. Nothing moves for decoration. |
| Density | 3 | OP-1 rule: one hero object per screen, the few parameters that matter huge, everything else folded into compact LED rows. Budget: one hero + at most 3 surfaces. |

---

## Philosophy

Forma is an instrument maker's bench: a precision instrument tuned to one body, and you hold the screwdriver. Every surface is the same matte white plastic, told apart only by light from the top-left: modules raised, keys that sink when pressed, wells recessed for input. Colour does not decorate; it is a part you press or a light that turns on, and each colour has exactly one job. That is the Teenage Engineering lesson: clean, but fun, because the objects are a pleasure to touch.

The words stay exact, calm and plain (number first, then the reason in one line); the playfulness lives in the objects and the details, never in a sentence. The coach is the only soft thing: a white sphere with a faint warm-to-cool light inside, turning while it thinks. Nothing glows, nothing shouts, nothing is borrowed from a template.

---

## Patterns

### Card (module)
| Property | Rule |
|----------|------|
| border | none; 1 dp `#FFFFFF` highlight on the top edge only (part of the shadow string). Splits inside a module: 1 dp seam `#DCDCD8` |
| shadow | `shadow-lg`: `inset 0 1px 0 #FFFFFF, 1px 2px 4px rgba(20,20,22,0.06), 4px 14px 24px -8px rgba(20,20,22,0.12)` |
| radius | 20 |
| background | object `#F7F7F5` on ground `#F2F2F0` |
| padding | 20; rows inside 12–16 apart |
| colour dose | at most **one** coloured part per module (a knob, an LED, a meter fill). Comida's hero: only the protein meter fill is yellow; the kcal fill is solid ink 3 and the verdict LED is ink. Exception: Corpo's back module may show blue + red together (both are "body") |

### Button (primary): the signal knob / key
| Property | Rule |
|----------|------|
| background | signal orange `#FF5A1F` with a dome: `radial-gradient(circle at 35% 30%, #FF8A5C 0%, #FF5A1F 50%, #E64A12 100%)` |
| border | none |
| text | **ink `#141416`**, Hanken Medium 16, sentence case (`Começar · Lower A - Hinge`); icons ink |
| radius | knob = circle 56–64; key form = 14, min height 56 |
| shadow | `shadow-md` at rest; pressed `shadow-sm` + `translateY: 1` |
| count | **one per screen**: start workout, the next set's done key, approve a block |

### Button (secondary): the white key
| Property | Rule |
|----------|------|
| background | object `#F7F7F5` (flat key) or white dome for round knobs (`#FFFFFF 0% / #F7F7F5 45% / #ECECE9 100%` at 35% 30%) |
| border | none (highlight edge only) |
| text | ink, Hanken Medium 16, sentence case; short codes (`S1`, `W1`, `+2,5`) in Plex Cond Medium caps |
| radius | 14; 48 dp min, 56 dp on the workout screen and its sheets |
| selected (KeyGroup) | sunk face (`c.well`) **plus** a 2 × 20 dp ink bar centred 6 dp above the key bottom; legend ink (unselected ink 2) |
| quiet (text link) | ink legend, underline always on. `c.signalInk` is not a link colour: it is kept for the dial's current tick and the meter's "now" tick only |
| ConfirmKey | tap twice; armed 8 s (15 s with a screen reader), announces the confirm text |

### Input (well)
| Property | Rule |
|----------|------|
| border | input wells (Field, NumberField, search) carry a 1 dp `c.edge` `#75757A` boundary (3.76:1 on well, WCAG 1.4.11); tracks, meters, chips, photo wells: none. An input boundary, not a separator between objects |
| radius | 10 |
| background | well `#E9E9E6` + `shadow-well`: `inset 0 2px 3px rgba(20,20,22,0.08), inset 0 -1px 0 rgba(255,255,255,0.7)` |
| focus | 2 dp ink ring outside the well; caret ink. No orange, no glow |
| text | Hanken Regular 16 ink; placeholder ink 3 `#68686D`; label above in Plex Cond Medium 12 caps, ink 2 |

### Badge (LED + label)
| Property | Rule |
|----------|------|
| shape | 8 dp LED dot (filled = on; 2 dp ring = caution) beside a label; or a well chip (radius 10, height 24) for codes like `CICLO 2/4` |
| text | Plex Cond Medium 12 caps, tracking +1.0, ink 2 (ink inside chips) |
| never | a coloured pill |

### Navigation (bottom tab bar)
| Property | Rule |
|----------|------|
| style | object white bar, 1 dp seam on top, no shadow; bottom padding = `insets.bottom` (edge-to-edge) |
| labels | five tabs, lowercase Hanken 12: `hoje` · `treino` · `comida` · `coach` · `corpo` (no `mais`: settings open from the profile key, `person`, top-right of each tab screen's header) |
| icons | Material Symbols Rounded **300**, 24 dp, ink 2 (`today`, `fitness_center`, `restaurant`, CoachSphere 24, `straighten`); selected = ink, `300Light_Filled`, Hanken Medium |
| indicator | none. No orange, no pill |

### Layout
| Property | Rule |
|----------|------|
| archetype | **instrument panel**: one column of modules on the ground, one hero object per screen |
| max-width | screen − 2 × 24 (364 dp at 412) |
| section-spacing | kicker → title 8; title → first module 24; module gap 16; bottom pad `insets.bottom + 24` |
| grid-gap | 16 modules, 8 keys, 12 rows |
| surfaces | clean ground `#F2F2F0`. No texture, grain, background gradient or orb |
| decoration | numbered Plex caps kickers, seams, tick marks (dials, rest track), `FIG.` captions under hero objects and dials, pre-rendered white 3D objects with baked shadows |
| surface budget | one hero + at most 3 surfaces. **Today** = plate (its hub is the start key) + routine module + one status module. **Workout** = header keys + title/hero number + **one** set module holding sets, dials and the rest track + **one** notes row (opens a sheet). The pinned workout strip is frame (like the tab bar), not a surface; the full sequence and the notes live in sheets |
| status row | secondary info (coach, food, back) = one 56 dp row: LED or 32 dp sphere + one line (Hanken 14) + Plex caps readout + chevron. Rows share one module, split by seams. No stacked meters on Today: meters live on the Food screen |

### Forma vocabulary (binding)
| Part | Rule |
|------|------|
| **Hero key** | Today: an 80 dp signal dome knob sitting on the plate render's hub, legend `COMEÇAR` (Plex Cond Medium 12 caps, ink) under a 20 dp `play_arrow`. Key-sink on press. Routine name + `FIG. 1 · LOWER A` caption beside the plate. No text link, no invisible hit area |
| **Dial** | Workout: the weight control, replacing −/+ keys. White dome knob 88 dp in a 120 dp tick ring (270°, gap at the bottom; one tick per `step_kg`, every 4th longer, current tick in signal ink), one ink notch. Drag to turn: each step = a haptic tick (once `expo-haptics` is in an APK; visual snap only before). **Tap = type the value in a well** (sweaty-thumb fallback); long-press = back to the prescription. No readout under it: the 90 dp hero number is the big readout for the **active set**, whose row is highlighted as a well and **always prints its value too** (`90 KG × 10` in `type.data` ink, code tagged `S2 · NO DIAL`), so the number to load is on screen even when the hero has scrolled away; a `NO DIAL · S2` label (superset `NO DIAL · A1 · S2`) above the dials says which set they edit. Caption `FIG. 2 · PESO · GIRE OU TOQUE`; no third column. The type-in well with −/+ keys (**56 dp**) is only the labelled type-in / accessibility fallback. Reps: a smaller dial (96 dp ring, 1 tick per rep), caption `FIG. 3 · REPS`. Whole ring is the touch area |
| **Rest track** | Inside the set module: `DESCANSO` + Plex `1:30` + a well track with a tick every 15 s; remaining time fills in solid ink 3; `−15 S` · `PULAR` · `+15 S` as 56 dp code keys. No orange, no flashing. (Option: rest as a dial, ticks = 15 s; not the default) |
| **Workout strip** | Bottom of the workout screen above the gesture inset (the owner, option B): object white, 1 dp seam on top, no shadow, no colour. A **flex sibling below the ScrollView** (not absolute): the scroll viewport ends where the strip begins, so nothing (and no focus) is ever under it. Rows: the `FEITO · … · corrigir` row (only after an exercise ends), the now line (rest countdown, hold, or in a superset `SEM DESCANSO · emende em Hip Thrust`) and `A SEGUIR · {next exercise or group} ›` (tap = sequence sheet). Strip text caps at font scale 1.5; above 1.3 it switches to the compact layout (rest-bar.md); max height 25 % of the window. Dials and the done key stay in the scrolling set module. All rows and the rest notification come from `src/logic/sequence.ts` |
| **Superset** | Focused as one unit: title `Leg Curl → Hip Thrust` with `BI-SET A · RODADA 2 DE 3`, then an active-exercise line in `type.heading` ink (`Leg Curl · série 2 de 3`, text-swap on each hop); both exercises as sections of one set module with a 2 dp ink 3 rail; every working row `minHeight` 56 in both sections and the goal line sits in a fixed slot above the dials, so hops never reflow; one pair of dials for the active set of the active exercise |
| **Sheets on the workout** | One at a time; they stop at the strip's top edge so the rest countdown stays visible (and the kicker repeats it: `NOTAS · LEG CURL · DESCANSO 1:24`); no auto-advance while open (`nextActive()` re-runs on close); close before any navigation |
| **Knob** | circle 48 / 56 / 64, radial dome lighter top-left (+18% L / base / −8% L), `shadow-md`, legend ink. Orange = press next (1 per screen), yellow = add meal, blue = back dial, white = everything else |
| **LED** | 8 dp, `shadow-led` (`inset 0 1px 1px rgba(255,255,255,0.5)`). Off = 2 dp ink 3 ring; on = function colour; caution = 2 dp alert ring; red flag = alert filled. Message printed in ink beside it. No glow, no blink |
| **Meter** | track = well, height 10, radius 5; fill = function colour, flat; readout always in ink beside it (`142 / 170 G`); "now" tick 2 dp signal ink |
| **Done key** | white key with ink `check_circle` **outline**; on tick the face fills set green mark `#1A9558` (250 ms; 3.57:1 on object) and the icon becomes `check_circle` **Filled** (ink, 4.80:1), row LED lights `#1A9558`. Done is told by shape, not colour alone |
| **Coach sphere** | 32 / 48 / 96 dp white sphere; inner light peach `#FFD9C7` → lilac-grey `#E4E3F2` at 0.7; fixed specular top-left; turns 360° / 4 s while busy. Coach messages on modules, the user's on wells |

---

## Constraints

### Never
- Monospace type anywhere — the owner: mono "looks AI". Numbers and labels are IBM Plex Sans Condensed caps.
- Plex Condensed in lowercase or sentence case — it is the instrument layer, always caps.
- `fontWeight` in RN styles — Android fakes bold; choose the family file per weight.
- Hanken Light under 20 dp; any text under 12 dp (chips included); Plex 400 under 14 dp — gym light.
- More than one signal-orange object on a screen; orange as decoration, warning or chart colour — orange means "press this next".
- White text or icons on orange, green, yellow or blue — fails AA; legends are ink.
- Any text on red; red for anything not about the body — red is held for real red flags.
- Colour as a surface: coloured or tinted backgrounds, low-opacity fills, banners — colour is a part, never a surface.
- Dark screens or a dark theme at launch — the brand is light.
- Glow, glass, blur, neon, halos (also on LEDs and the coach) — breaks the matte-plastic physics.
- Background gradients or linear washes — radial gradients only as light on an object.
- Borders or outlines to separate objects — depth comes from highlight + shadow. (Exception: the 1 dp `c.edge` on input wells, an input boundary.)
- Animation that loops forever — the exercise photo plays at most 2 cycles, on tap.
- Light from any direction but top-left; an extra shadow on a pre-rendered object.
- Nested cards.
- Bounce, overshoot, scale pulses, flashing timers.
- Athletes, bodies on display, flames, trophies, streaks, badges, confetti, mascots, emoji, medical crosses.
- System pop-ups (`Alert`, `window.confirm`) — use the tap-twice `ConfirmButton`.

### Always
- About 90% white family / 8% ink / ≤ 2–5% colour on any screen.
- Every raised object carries the top highlight **and** its shadow (ground vs object is only 1.045:1).
- Pressed = sinks: `shadow-md → shadow-sm`, `translateY: 1`, plus a short haptic tick once `expo-haptics` is in an APK (no `Vibration` ticks in the JS update: visual only until then).
- Numbers in Plex Cond caps, no-break space before the unit (`72,5 KG`), pt-BR format via `Intl.NumberFormat('pt-BR')`.
- Number first; the reason under it in one "why" line (Hanken 14, ink 2, `subdirectory_arrow_right` symbol, not the `↳` glyph: Hanken lacks it).
- Touch targets ≥ 48 dp, ≥ 56 dp on the workout screen and its sheets (back key, `N DE M` key, `Pular`, NumberField −/+, quiet links: all of them).
- **Read mid-set** (the list): numbers ≥ 28 dp (`type.data`): the hero number (90; `stat` 50 on short screens), every set row's value including the active row, the RestBar time, the strip's countdown. **Exception, 21 dp (`type.heading`)**: three name lines only, the strip's exercise names, the superset hop line (`emende em Hip Thrust`) and the bi-set active-exercise line (`Leg Curl · série 2 de 3`). They are words, not numbers to load; check them on the Pixel and raise to 28 if they fail from the bench.
- Text grows to 200 %: every container holding text uses `minHeight`, never a fixed `height`.
- `includeFontPadding: false` on every `Text`.
- `textTransform: 'uppercase'` from the token; strings stay natural case for screen readers.
- The lift is visible on the first screen anyone sees.
- one hero + at most 3 surfaces per screen; secondary info folds into compact LED rows.
- Every dial has a tap-to-type fallback and a ≥ 56 dp touch area.
- Lowercase wordmark `forma` and lowercase nav.
- AA contrast: ink 3 `#68686D` is the lightest text grey; lone green marks use `#1A9558`.

---

## Effects

**Interaction vocabulary:** key-sink, knob-dome, dial-turn, face-fill, led-on, light-turn, text-swap, cross-fade, meter-fill, sheet-rise, scroll-to

- **sheet-rise**: a sheet slides up (`translateY` 100 % → 0, 250 ms smoothOut) while the scrim fades in (150 ms); down 200 ms. Reduce motion: scrim fade only.
- **scroll-to**: `scrollTo` over 250 ms (instant with reduce motion). Only for the workout's scroll-follow (keep the active set row visible, scrolling **up or down**, with the hero too when both fit) and the strip's rest line.

### Hover
| Element | Technique | Description |
|---------|-----------|-------------|
| card | none | Touch-first; the web preview shows no hover change |
| button | none | Same |
| link | none | Ink underline stays; no colour shift |

### Active
| Element | Technique | Description |
|---------|-----------|-------------|
| button / key | key-sink | `shadow-md → shadow-sm`, `translateY 0 → 1`, 90 ms in / 150 ms out, smoothOut; haptic tick when `expo-haptics` exists |
| knob | key-sink | Same; the knob never darkens (blue's ink legend is the tightest AA pair) |
| dial | dial-turn | Notch follows the thumb and snaps to each step with a haptic tick; no inertia, no overshoot. Tap opens the type-in well |
| done key | face-fill → led-on | White → `#1A9558` over 250 ms, icon outline → Filled, then the row LED fades on (150 ms) |

### Focus
| Element | Rule |
|---------|------|
| general | 2 dp ink ring, 2 dp offset, radius = element radius + 2 (keyboard / accessibility focus only) |

### Transition
90–400 ms, `cubic-bezier(0.22, 1, 0.36, 1)` (`motion.smoothOut`). Springs critically damped. `motion.bounce` is retired.

### Ambient
- light-turn — the coach sphere's inner light rotates once per 4 s, linear, only while the coach is busy (eases in 500 ms, out 350 ms).

---

## Bold Bets

1. **White on white, told apart by light.** Ground `#F2F2F0`, object `#F7F7F5`, well `#E9E9E6`, one 1 dp `#FFFFFF` top bevel, one light from the top-left. No borders, no tints: modules rise, keys sink, inputs recess. Every surface in the app is one of these three states.
2. **Colour as parts, one job each.** Orange knob = press next (one per screen), green key face = set done, yellow knob/fill = food, blue knob = back check, red LED = body red flag (ring = caution). Legends on all of them are ink. Recolour `signal` in a fork and the start key and the logo knob change together.
3. **Two textures of type.** Hanken Grotesk Light/Regular speaks (titles, coach, body); IBM Plex Sans Condensed caps measures (`72,5 KG × 8` at 90 dp, `S2 DE 3`, `01 HOJE`, `DESCANSO 1:30` at 28 dp). Matching cap heights (0.697 / 0.698) let a title and a number share a baseline. No monospace.
4. **Pre-rendered white objects with baked shadows.** The tuned plate (orange knob hub, notch at 30°) bleeds off Today's right edge at 280 dp; dumbbell, bowl, disc stack elsewhere. Blender, one rig, same light as the UI. Shown with `expo-image`, never with a frame or extra shadow.
5. **Real controls, not buttons dressed up.** Today's start key is the plate's own orange hub with `COMEÇAR` printed on it; the workout weight is set with a domed dial in a ring of tick marks, captioned `FIG. 2 · PESO`. This is where the TE fun lives: in objects you turn and press, never in the copy.
6. **The coach is a white sphere.** Not an avatar, not a gradient badge: the same white material with a faint peach-to-lilac light inside that turns while it thinks.

---

## Implementation

### Component Code Hints

Tokens for `src/ui/theme.ts` (replaces the minimal-dark palette, `orb`, `line` and `motion.bounce`):

```ts
export const c = {
  ground: '#F2F2F0', object: '#F7F7F5', highlight: '#FFFFFF', well: '#E9E9E6', seam: '#DCDCD8',
  ink: '#141416', ink2: '#55555A', ink3: '#68686D',
  signal: '#FF5A1F', signalInk: '#B4400F',
  setGreen: '#1FA463' /* green dome only */, setGreenMark: '#1A9558' /* done face, goal LED */, food: '#FFC21A', back: '#2E7CF6', alert: '#D7261E',
  edge: '#75757A', // 1 dp boundary of input wells
  coachWarm: '#FFD9C7', coachCool: '#E4E3F2',
};

export const depth = {
  raised: 'inset 0 1px 0 #FFFFFF, 1px 2px 4px rgba(20,20,22,0.06), 4px 14px 24px -8px rgba(20,20,22,0.12)',
  key: 'inset 0 1px 0 #FFFFFF, 1px 2px 3px rgba(20,20,22,0.10), 2px 8px 14px -6px rgba(20,20,22,0.14)',
  keyDown: 'inset 0 1px 0 rgba(255,255,255,0.6), 0px 1px 1px rgba(20,20,22,0.10)',
  lifted: 'inset 0 1px 0 #FFFFFF, 2px 4px 8px rgba(20,20,22,0.06), 8px 28px 48px -12px rgba(20,20,22,0.18)',
  well: 'inset 0 2px 3px rgba(20,20,22,0.08), inset 0 -1px 0 rgba(255,255,255,0.7)',
  led: 'inset 0 1px 1px rgba(255,255,255,0.5)',
};

export const dome = {
  white: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #F7F7F5 45%, #ECECE9 100%)',
  signal: 'radial-gradient(circle at 35% 30%, #FF8A5C 0%, #FF5A1F 50%, #E64A12 100%)',
  // green / yellow / blue: same stops, ≈ +18% lightness / base / −8% (derive from palettes.json 300-400 / base / 600)
};

export const r = { well: 10, key: 14, module: 20 };
export const space = { margin: 24, module: 20, gap: 16, keyGap: 8, row: 12, touch: 48, touchWorkout: 56 };
```

Module:

```tsx
<View style={{ backgroundColor: c.object, borderRadius: r.module, padding: space.module, boxShadow: depth.raised }}>
  {/* parts split by seams, not inner cards */}
  <View style={{ height: 1, backgroundColor: c.seam, marginVertical: 12 }} />
</View>
```

Key (white or signal) with key-sink:

```tsx
<Pressable onPressIn={tick} style={({ pressed }) => ({
  minHeight: 56, borderRadius: r.key, paddingHorizontal: 20, justifyContent: 'center',
  backgroundColor: primary ? c.signal : c.object, // keys are flat; round knobs add backgroundImage: dome.*
  boxShadow: pressed ? depth.keyDown : depth.key,
  transform: [{ translateY: pressed ? 1 : 0 }],
})}>
  <Text style={[type.button, { color: c.ink }]}>Começar · Lower A - Hinge</Text>
</Pressable>
```

`tick` = `Haptics.impactAsync(Light)` once `expo-haptics` is in an APK (guarded with `requireOptionalNativeModule`); until then a no-op. Recommended: put `expo-haptics` in the ~27 Dec APK so the dial ships with real detents.

Knob (round): `{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.signal, backgroundImage: dome.signal, boxShadow: depth.key, alignItems: 'center', justifyContent: 'center' }`, icon ink 24.

Well: `{ backgroundColor: c.well, borderRadius: r.well, minHeight: 48, paddingHorizontal: 16, boxShadow: depth.well }`. When a well holds an image, put the inset shadow on an overlay `View` (`pointerEvents="none"`, absolute fill): inset shadows paint under children.

LED: `{ width: 8, height: 8, borderRadius: 4, backgroundColor: on ? colour : 'transparent', borderWidth: on ? 0 : 2, borderColor: caution ? c.alert : c.ink3, boxShadow: on ? depth.led : undefined }`.

Meter: track `{ height: 10, borderRadius: 5, backgroundColor: c.well, boxShadow: depth.well, overflow: 'hidden' }`, fill `{ width: `${pct}%`, height: '100%', borderRadius: 5, backgroundColor: c.food }`, readout `142 / 170 G` in `type.label` ink beside it.

Exercise photo (free-exercise-db) in a well: `contentFit="contain"`, style `{ filter: 'saturate(0.2) contrast(1.05)', mixBlendMode: 'multiply' }`, aspect 3:2, radius 14, caption `FIG. · Romanian Deadlift`. Confirm both props on the Pixel; if either fails, keep the photo small and framed as is.

### Textures & Surfaces
None. Smooth matte plastic: depth only from `depth.*` and `dome.*`. Remove the minimal-dark `orb` from every screen. Renders (`assets/objects/*.webp`, `@2x/@3x`) carry their own shadow.

### Typography Treatments

```ts
// _layout.tsx: load six files only (keep the splash until loaded)
import { HankenGrotesk_300Light, HankenGrotesk_400Regular, HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk';
import { IBMPlexSansCondensed_400Regular, IBMPlexSansCondensed_500Medium } from '@expo-google-fonts/ibm-plex-sans-condensed';

export const f = {
  light: 'HankenGrotesk_300Light', text: 'HankenGrotesk_400Regular', medium: 'HankenGrotesk_500Medium',
  num: 'IBMPlexSansCondensed_400Regular', label: 'IBMPlexSansCondensed_500Medium',
};

const base = { includeFontPadding: false, color: '#141416' } as const;
const caps = { textTransform: 'uppercase' } as const;

export const type = {
  timer:   { ...base, ...caps, fontFamily: f.num,   fontSize: 120, lineHeight: 112, letterSpacing: -2 }, // reserved: not used on any screen
  hero:    { ...base, ...caps, fontFamily: f.num,   fontSize: 90,  lineHeight: 84,  letterSpacing: -1.5 },
  stat:    { ...base, ...caps, fontFamily: f.num,   fontSize: 50,  lineHeight: 48,  letterSpacing: -0.5 },
  data:    { ...base, ...caps, fontFamily: f.label, fontSize: 28,  lineHeight: 32 },
  title:   { ...base, fontFamily: f.light,  fontSize: 38, lineHeight: 44, letterSpacing: -0.6 },
  heading: { ...base, fontFamily: f.text,   fontSize: 21, lineHeight: 28, letterSpacing: -0.2 },
  body:    { ...base, fontFamily: f.text,   fontSize: 16, lineHeight: 24 },
  button:  { ...base, fontFamily: f.medium, fontSize: 16, lineHeight: 20, letterSpacing: 0.1 },
  small:   { ...base, fontFamily: f.text,   fontSize: 14, lineHeight: 20, letterSpacing: 0.1, color: '#55555A' },
  label:   { ...base, ...caps, fontFamily: f.label, fontSize: 12, lineHeight: 16, letterSpacing: 1, color: '#55555A' },
  nav:     { ...base, fontFamily: f.text,   fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
};
```

- `maxFontSizeMultiplier` (all caps in one place; identity/typography.md matches): **2.0** on body/heading/small/button/label/nav **and on hero and timer** (the owner, 18 Dec: the hero weight and the rest timer grow with the phone's text size like everything else, no cap); **1.5** on data (42 dp); **1.3** on stat (65 dp). Exceptions where growth would crowd a fixed frame: the RestBar time grows to 2.0 (it lives in the scrolling module), the strip's mirror of it caps at 1.5 with the rest of the strip; workout `title` 1.3 (`numberOfLines 2`). Rows use `minHeight` and grow.
- **Hero at large text (no cap, it wraps instead):** the hero is `72,5` (`type.hero` × scale) and ` KG × 8` (`type.data`). (1) When the one-line width exceeds the content width, ` KG × 8` drops to its own line. (2) When the number alone is wider than the content width (e.g. `102,5` past scale ≈ 1.5 at 364 dp), it is drawn at the largest size that fits the width (`onTextLayout` measure, never below `type.stat`): the limit is the screen, not a font-scale cap. (3) The hero takes the height it needs and pushes the set module down; the active set row always prints the weight and scroll-follow keeps it visible, so nothing depends on the hero staying on screen. Same for `type.timer` if a screen ever uses it: it lives in its own area inside the scroll (never the strip) and wraps the same way.
- Do **not** set `fontVariant: ['tabular-nums']`: neither font has the feature; their digits are already tabular.
- Caps tracking scales with size: 0.08 em at 11–12, 0.06 at 13–14, 0.04 at 16+, 0 at 28+, negative at 50+.
- No italics loaded: Markdown *italic* in coach text renders as Hanken 400 in ink 2.
- Then remove `@expo-google-fonts/space-grotesk`, `inter` and `jetbrains-mono`. Fonts are JS assets: an EAS Update ships them.

### Animation Recipes

Key-sink is the `pressed` style above (no Animated needed). Done key face-fill:

```ts
const fill = useRef(new Animated.Value(0)).current;
Animated.timing(fill, { toValue: done ? 1 : 0, duration: 250, easing: motion.smoothOut, useNativeDriver: false }).start();
// backgroundColor: fill.interpolate({ inputRange: [0, 1], outputRange: ['#F7F7F5', '#1A9558'] })
// icon: 'check_circle' outline (300Light) → Filled when done
// Fixed hex strings only (never interpolate platform colours).
```

Weight dial (dial-turn), no native deps:

```tsx
// Ring of ticks: absolutely positioned Views rotated around the centre (no SVG needed).
const SWEEP = 270, START = -135; // degrees, gap at the bottom
const ticks = Array.from({ length: n + 1 }, (_, i) => START + (SWEEP * i) / n);
{ticks.map((deg, i) => (
  <View key={i} style={{ position: 'absolute', left: 60 - 1, top: 0, width: 2, height: 120,
    transform: [{ rotate: `${deg}deg` }] }}>
    <View style={{ width: 2, height: i % 4 === 0 ? 10 : 6, borderRadius: 1,
      backgroundColor: i === current ? c.signalInk : c.ink3 }} />
  </View>
))}
// Knob: 88 dp white dome centred in the 120 dp ring, notch rotated to the current tick.
<View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: c.object,
  backgroundImage: dome.white, boxShadow: depth.key, transform: [{ rotate: `${ticks[current]}deg` }] }}>
  <View style={{ position: 'absolute', left: 43, top: 8, width: 3, height: 16, borderRadius: 1.5, backgroundColor: c.ink }} />
</View>
```

- Gesture: `PanResponder` (or `Gesture.Pan` once gesture-handler is in an APK) on the 120 dp ring; angle = `atan2(dy, dx)` from the centre, clamped to the 270° sweep, snapped to the nearest step; on each new step call the haptic tick. Vertical drag (up = more) also works, for one-thumb use.
- `onPress` (a tap with < 4 dp movement) opens a numeric well (`keyboardType="decimal-pad"`), the sweaty-thumb fallback. `onLongPress` resets to the prescription.
- `accessibilityRole="adjustable"` with `onAccessibilityAction` increment/decrement, `accessibilityValue={{ text: '72,5 quilos' }}`.
- Steps come from the exercise's `step_kg`; show ±8 steps around the prescription (17 ticks) so each tick stays ≥ 6° apart.

Coach sphere light-turn:

```tsx
<View style={{ width: s, height: s, borderRadius: s / 2, overflow: 'hidden', backgroundColor: c.object, boxShadow: depth.raised }}>
  <Animated.View style={{ ...StyleSheet.absoluteFillObject, opacity: 0.7, transform: [{ rotate: spin }],
    backgroundImage: 'radial-gradient(circle at 30% 30%, #FFD9C7 0%, rgba(255,217,199,0) 55%), radial-gradient(circle at 75% 75%, #E4E3F2 0%, rgba(228,227,242,0) 60%)' }} />
  <View pointerEvents="none" style={{ ...StyleSheet.absoluteFillObject,
    backgroundImage: 'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 28%)' }} />
</View>
// spin: Animated.loop(Animated.timing(v, { toValue: 1, duration: 4000, easing: Easing.linear, useNativeDriver: true }))
// while busy; fade the light layer in 500 ms / out 350 ms. If the sphere reads peach, lower 0.7.
```

Existing transitions.dev pieces stay (text swap on Today's routine title, thinking states); the `BorderBeam` on the Coach input is removed: it must not glow.

---

## Related

- [forma.yml](./forma.yml) — Source of truth (tokens, intensity, patterns, constraints, effects)
- [guidelines.html](./guidelines.html) — Visual brand guide
- Identity: [color-system.md](../identity/color-system.md), [typography.md](../identity/typography.md), [imagery-style.md](../identity/imagery-style.md), [icon-system.md](../identity/icon-system.md), [logo-directions.md](../identity/logo-directions.md)

## Accepted contrast exceptions (the owner, 18 Dec 2026)
The WCAG validation gate found 3 non-text pairs under 3:1. The owner chose to keep the colours as they are (no rim, no darkening):
- Signal orange knob on ground 2.78:1 / on object 2.91:1. Identified by its ink legend (5.90:1) and its drop shadow, never by colour alone.
- Food yellow LED on ground 1.44:1. Always shown next to its printed label and number in ink; the LED is never the only carrier of meaning.
If a future check flags these, they are known and accepted. Any other non-text mark must still reach 3:1.
