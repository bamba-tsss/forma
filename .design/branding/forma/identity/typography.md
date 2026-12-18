# Typography
> Phase: identity | Brand: forma | Generated: 2026-12-18

**Two families, no monospace anywhere** (the owner, 18 Dec: mono "looks AI"). This supersedes the discover mood board (Instrument Sans + Geist Mono) and every "UPPERCASE mono" mention in strategy/voice-and-tone.md: those labels are now **IBM Plex Sans Condensed, all caps**.

TE's own faces (te-20, te-40, TechnoType, Univers-based) are proprietary and are not used. Both choices are OFL, so the open-source repo can ship them.

---

## Primary: Hanken Grotesk (OFL)

**Role:** the voice. Wordmark, screen titles, exercise names, coach text, body, buttons, nav.

**Why.** Matched side by side against te-20 / Univers: at light weights it has the same calm, open, slightly technical grotesque shape, without being Inter (the generic SaaS default the brief forbids). Our voice is *exact, calm, plain*: Hanken in Light and Regular says it quietly, with no decoration, the way a well-made object doesn't need to raise its voice. Its slight warmth stops "exact" from turning clinical.

**Weights (load static files only; Android fakes bold from regular):**
| Weight | Use |
|---|---|
| Light 300 | Large titles (screen titles, exercise name on the workout screen, the wordmark). The te-20 look lives here |
| Regular 400 | Body, coach messages, "why" lines, list rows |
| Medium 500 | Key legends on buttons, selected nav item, short emphasis |

No Thin, no Bold, no Black. Light is never used under ~20 sp (too fragile in gym light; archetype shadow "self-indulgence").

**Case:** lowercase for the wordmark and nav (`forma`, `hoje`, `treino`, `comida`, `coach`, `corpo`; Perfil is a profile key in the header, not a tab); sentence case for everything else; exercise names in English Title Case (`Romanian Deadlift`).

## Secondary: IBM Plex Sans Condensed (OFL), always ALL CAPS

**Role:** the instrument. Big numbers (weight, reps, timers, kcal), and small labels, kickers, units, set markers.

**Why.** It is the "printed on the panel" layer: condensed caps fit big numbers and tight labels into a 412 dp screen, and Plex's engineering heritage (IBM, made for technical clarity) gives the Sage's precision without the code-editor feel of a mono. The contrast between a light, open Hanken title and a compact, upright Plex readout is the TE play the owner asked for: two textures, one calm, one exact.

**Always caps**, including units and decimals: `72,5 KG`, `× 8`, `S1 S2 S3`, `W1`, `AQUECIMENTO`, `CICLO 2/4`, `01 HOJE`, `DESCANSO 1:30`. Numbers in Plex are **tabular by default** (checked in the font files, see below), so columns of sets and a running timer don't jitter.

**Weights:**
| Weight | Use |
|---|---|
| Regular 400 | Hero numbers on the workout screen (huge sizes carry their own weight; keeps them elegant) |
| Medium 500 | Labels, kickers, units, set markers at small sizes (needs the extra weight to survive 11–13 sp) |
| SemiBold 600 | Only if hero numbers prove thin on the Pixel in bright light; test before using |

## Roles at a glance

| Level | Family / weight | Case | Direction |
|---|---|---|---|
| Hero number (weight × reps, timer) | Plex Cond Regular | CAPS | Huge: readable at arm's length mid-set; the largest thing on the workout screen |
| Screen title | Hanken Light | Sentence | Large, tight tracking, lots of air around it |
| Exercise name | Hanken Light / Regular | Title Case | Large on the workout screen, regular in lists |
| Body / coach text | Hanken Regular | Sentence | Comfortable reading size, generous line height |
| "Why" line `↳` | Hanken Regular, ink 2 | Sentence | One line, smaller than body |
| Label / kicker / unit | Plex Cond Medium | CAPS | Small, tracked open, never under 11 sp |
| Key legend (button) | Hanken Medium, or Plex Cond Medium for short codes | Sentence / CAPS | Printed on the key face |
| Nav | Hanken Regular / Medium when selected | lowercase | Quiet |

## Scale direction

**Technical, high contrast, few steps.** Very big numbers, small labels, little in between (the OP-1 rule: the few parameters that matter are huge, everything else is small and labelled). Titles are airy (light weight, generous space); labels are tight and tracked. No more than about six sizes in the whole app. Legibility wins over elegance whenever they conflict: if a light title fails in the gym, it goes Regular.

---

## Enrichment (18 Dec, `/gsp-typography --enrich`)

Target: React Native / Expo SDK 58 on Android, Pixel ~412 × 915 dp. Sizes are **dp** (RN `fontSize` units, scaled by the phone's font size setting), not CSS clamp(): one fixed scale, no fluid type.

### Font file facts (measured in the @expo-google-fonts TTFs)
| | Hanken Grotesk | IBM Plex Sans Condensed |
|---|---|---|
| Digits | all 0.560 em wide: **already tabular** | all 0.540 em wide: **already tabular** |
| `tnum` feature | none (not needed) | none (not needed) |
| Cap height / x-height | 0.697 / 0.493 em | 0.698 / 0.516 em |
| Natural line (asc + desc) | 1.303 em | 1.300 em |
| Glyphs we use | `×` `−` `–` `·` `→` `ç ã` yes; **`↳` missing** | `×` `−` `↳` `ç ã` yes; comma 0.25 em |

- Do **not** set `fontVariant: ['tabular-nums']`: neither font has the feature; the default figures already line up.
- Cap heights match (0.697 / 0.698), so a Hanken title and a Plex number on one baseline sit level at the same size.
- pt-BR decimals: format with `Intl.NumberFormat('pt-BR')` → `72,5`. The comma is narrow (0.25 em), so `72,5` and `70` still align right in a set column. Space before the unit: `\u00A0` (no-break), never U+202F (missing in both fonts).
- `↳` falls back to Roboto in Hanken: draw the "why" marker in Plex Cond, or use the Material Symbol `subdirectory_arrow_right` (house rule: no text glyphs as icons, so prefer the symbol).
- Avoid Plex `zero` (slashed zero) and Hanken `ss0x`: RN can't switch OpenType features per string anyway.

### Type scale (ratio 1.333, base 16 dp, snapped)
Mathematical ladder: 9 · 12 · 16 · 21 · 28 · 38 · 50 · 67 · 90 · 120. Forma uses **seven** of them plus one half-step (14). Line heights sit on a **4 dp grid**.

| Token | Family file | Size | Line | Tracking | Case | Use |
|---|---|---|---|---|---|---|
| `timer` | Plex Cond 400 | 120 | 112 | −2 (−0.017 em) | CAPS | Rest timer, full-width countdown |
| `hero` | Plex Cond 400 | 90 | 84 | −1.5 (−0.017 em) | CAPS | Weight × reps on the workout screen |
| `stat` | Plex Cond 400 | 50 | 48 | −0.5 | CAPS | Today/Body numbers: kcal left, protein, bodyweight |
| `data` | Plex Cond 500 | 28 | 32 | 0 | CAPS | Set rows, steppers, last-time values |
| `title` | Hanken 300 | 38 | 44 | −0.6 (−0.015 em) | Sentence | Screen title, exercise name on workout screen |
| `heading` | Hanken 400 | 21 | 28 | −0.2 | Sentence / Title | Card title, exercise name in lists |
| `body` | Hanken 400 | 16 | 24 | 0 | Sentence | Coach text, body, list rows |
| `button` | Hanken 500 | 16 | 20 | +0.1 | Sentence | Key legends |
| `small` | Hanken 400 | 14 | 20 | +0.1 | Sentence | "Why" line, meta, captions (ink 2) |
| `label` | Plex Cond 500 | 12 | 16 | +1.0 (0.08 em) | CAPS | Kickers, units, set markers, badges |
| `nav` | Hanken 400 / 500 sel. | 12 | 16 | +0.2 | lowercase | Tab bar |

Fit check at 412 dp (24 dp side margins → 364 dp): `hero` `102,5` = 2.41 em × 90 ≈ 217 dp, leaving room for `× 12` in `data`; `timer` `10:00` ≈ 2.42 em × 120 ≈ 290 dp. Hero lines are set **below** natural height (0.93 em): fine for single-line caps numbers with no descenders, never for text.

Tracking for caps labels scales with size: 0.08 em at 11–12 dp, 0.06 em at 13–14, 0.04 em at 16+, 0 at 28+, slightly negative at 50+ (condensed numerals get loose when huge).

### Gym readability floors
- Nothing under **12 dp**, chips included (the 11 dp chip exception was retired in critique loop 1). Never Plex 400 under 14 dp (use 500).
- Hanken **Light 300 never under 20 dp**; at `heading` and below it is Regular.
- Anything read mid-set is `data` (28) or larger: the hero number (90, `stat` 50 on short screens), set values in every row including the active one, the rest time. **Exception (21 dp `heading`)**: the strip's exercise names, the superset hop line and the active-exercise line in a bi-set; these are names, not numbers. Check on the Pixel. See STYLE.md "Read mid-set".
- Contrast: labels in ink 2 must still pass 4.5:1 at 12 dp (check in `color-system.md`).
- Font scale (Android setting, `maxFontSizeMultiplier`; caps updated 18 Dec, WCAG 1.4.4): body / heading / small / button / label / nav **2.0**; `hero` and `timer` **2.0, no cap** (the owner, 18 Dec: they grow with the phone's text size like everything else); `data` **1.5** (42 dp), except the RestBar time 2.0; `stat` **1.3** (65 dp). Workout screen only: `title` 1.3 and the strip's text 1.5. A hero too wide for the screen wraps (unit to its own line) and then fits the number to the content width (never below `stat`); it pushes content down. Rows use `minHeight` and grow.

### Android rules
- **One family name per weight, never `fontWeight`.** Android picks the file by `fontFamily`; `fontWeight: '500'` on a single-weight family makes a fake bold (or falls back to Roboto). Use the token's family string, e.g. `fontFamily: 'IBMPlexSansCondensed_500Medium'`.
- `includeFontPadding: false` on every Text (both fonts have tall ascenders, 1.0–1.025 em); with it on, big numbers float above center. Pair with `textAlignVertical: 'center'` on numbers in fixed boxes.
- Caps: write strings in natural case and apply `textTransform: 'uppercase'` from the token, so screen readers don't spell `KG` letter by letter; give units an `accessibilityLabel` ("quilos") where it matters.
- No italics loaded: the coach Markdown renderer maps *italic* to Hanken 400 in ink 2 (no fake slant).

### Font loading (verified on npm, 18 Dec)
`npx expo install @expo-google-fonts/hanken-grotesk @expo-google-fonts/ibm-plex-sans-condensed` (0.4.3 / 0.4.1; static TTFs, OFL).

Load **six** files only, in `src/app/_layout.tsx` with `useFonts` (keep the splash until loaded):
```ts
import { HankenGrotesk_300Light, HankenGrotesk_400Regular, HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk';
import { IBMPlexSansCondensed_400Regular, IBMPlexSansCondensed_500Medium } from '@expo-google-fonts/ibm-plex-sans-condensed';
// + IBMPlexSansCondensed_600SemiBold only if hero numbers test thin on the Pixel in bright light
```
Then in `src/ui/theme.ts`:
```ts
export const f = {
  light: 'HankenGrotesk_300Light', text: 'HankenGrotesk_400Regular', medium: 'HankenGrotesk_500Medium',
  num: 'IBMPlexSansCondensed_400Regular', label: 'IBMPlexSansCondensed_500Medium',
};
```
Replace Space Grotesk (`t.num` → `f.num`), Inter (→ `f.text`) and JetBrains Mono (`t.tiny` → `label` token, Plex Cond caps), then remove `@expo-google-fonts/space-grotesk`, `inter` and `jetbrains-mono`. Fonts are JS assets: they ship with an EAS Update, no new APK needed. Optional later: embed them with the `expo-font` config plugin in the next APK to skip the load at start.

---

## Related
- [Color system](./color-system.md)
- [Brand applications](./brand-applications.md)
- [Voice and tone](../strategy/voice-and-tone.md)
