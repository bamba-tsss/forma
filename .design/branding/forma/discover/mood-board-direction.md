# Mood Board Direction
> Phase: discover | Brand: forma | Generated: 2026-12-18

**Direction name: "Bench Instrument"** — a light, hardware-disciplined tool (Teenage Engineering) with a warm, calm surface and one soft living presence for the coach (ElevenLabs). The body is warm, the tool is exact.

Connects to the heartbeat *"A precision instrument tuned to one body, and you hold the screwdriver"*: precision = grid, labels, mono numerals; tuned to one body = warm neutrals and the coach's "why" lines; you hold the screwdriver = exposed parameters, one swappable accent token, manual-style diagrams of how it works.

---

## 1. Colour direction

Values are starting points; `gsp-color` will re-express in OKLCH and verify. Contrast ratios below were computed (WCAG 2.x) against the base surface `#F4F3F0`.

### Neutrals: warm "device" stone (from ElevenLabs' ramp, tightened for gym glare)
| Role | Hex | Notes |
|---|---|---|
| Surface / page | `#F4F3F0` | Off-white like TE's `#f5f5f5`, slightly warm. Not pure white: less glare under gym LEDs |
| Raised panel | `#FBFAF8` | Cards and the active set panel (lighter than page, like a lit display) |
| Sunken / well | `#E9E7E2` | Inputs, steppers, inactive tracks |
| Hairline | `#D7D2CC` | 1px grid rules (ElevenLabs border value) |
| Muted text | `#6E6B66` | 4.78:1 on surface: smallest permitted grey for text (AA) |
| Secondary text | `#5E5A55` | 6.17:1 |
| Ink | `#17161A` | 16.2:1; close to TE black `#0f0e12`, warmed |

Rule: greys lighter than `#6E6B66` are for lines and fills only, never text.

### Accent: one signal orange (the "painted control")
| Role | Hex | Contrast | Use |
|---|---|---|---|
| **Signal** | `#FF5A1F` | Ink on it **5.77:1** | Flat blocks: primary button, active set row, "done" key, current-cycle marker. Text on it is **ink, not white** (white is only 3.1:1). |
| Signal ink | `#B4400F` | 5.14:1 on surface | When orange must be *text* or a thin line (links, small "why" deltas) |

Why orange: it is TE's identity colour (`#f05a24`) and the universal "engineered / important" safety colour; it is unclaimed by lifting apps (Hevy/Strong are blue); on a light ground it reads as a painted button, not a glow. Why a slightly hotter `#FF5A1F` than TE's: gives ink-on-orange 5.8:1 for big labels mid-set, and avoids copying TE exactly.
Distinct from the current amber `#F59E0B` glow-on-slate: red-leaning, flat, on light, never glowing.

**Alternative if orange feels too close to the old amber:** signal blue `#2F5BFF` (white on it 5.2:1). Weaker: blue is Hevy/Strong territory.

### Functional colours (TE-style "one colour per function", muted so orange stays the only loud one)
| Function | Hex | Use |
|---|---|---|
| Good / goal hit | `#1F7A4D` | "bateu a meta", back trend OK (TE green `#006837` family) |
| Caution | `#B98900` fill with ink text | back pain ≥5, stiffness ≥60 min |
| Alert | `#B81D13` | red flags ("see the doctor"); TE red; never used decoratively |
| Info / coach link | `#0A59D2` | links into the coach; ElevenLabs blue |

### The coach's presence (the only gradient in the app)
Soft radial "voice" object behind the coach card and chat header, ElevenLabs-style, built with RN radial `backgroundImage` (no blur, no Skia):
`radial-gradient(circle at 35% 30%, #FFD3BF 0%, #F6E7DF 45%, #E6E4F4 75%, #F4F3F0 100%)` — warm peach (derived from the signal) melting into a cool lilac-grey. It may slowly breathe (scale 1 → 1.04, 4 s) while the coach thinks. Nowhere else gets a gradient.

## 2. Typography direction

Measured references: TE uses custom **Univers Next** (thin/light) + custom **TechnoType**; ElevenLabs uses **KMR Waldenburg** (Kimera, commercial) + **Inter** + **Geist Mono**. Forma needs free, open-licence faces with static files for Android.

### Recommended pair
| Role | Typeface | Licence | Why |
|---|---|---|---|
| **Headlines, UI, body** | **Instrument Sans** | OFL 1.1 (verify OFL.txt in repo) | A contemporary grotesque with warmth, the closest free kin to Waldenburg; has a **width axis 75–100** (semi-condensed/condensed cuts echo Waldenburg Halbschmal and TE's compact labels) and **`tnum`** tabular figures. Not yet the generic SaaS default the way Inter is. |
| **Numbers, labels, kickers, units** | **Geist Mono** | OFL 1.1 | ElevenLabs' own mono; clean, slightly wide, excellent 0/O and 1/l distinction for kg and reps at arm's length. Uppercase + tracking for TE labels (`PESO`, `REPS`, `CICLO 2/4`). |

Usage sketch (for `gsp-typography` to refine):
- Mid-set hero numbers (weight × reps): **Geist Mono 56–72 sp**, medium/semibold static file, tabular by nature.
- Screen titles: Instrument Sans SemiBold 28–32 sp, tight tracking (−0.02em, like TE's large type).
- Labels: Geist Mono 11–12 sp UPPERCASE, +0.08–0.12em tracking, muted `#6E6B66` (never smaller than 11 sp: gym distance).
- Body / coach text: Instrument Sans Regular 16 sp, line-height 1.45.
- Case system borrowed from TE: **lowercase** for the wordmark and navigation (`forma`, `hoje`, `treino`), **UPPERCASE mono** for labels/units, sentence case for prose.

### Alternates
- **Inter Tight / Inter Display** (OFL): closest free Univers stand-in per font-alternative listings, safest legibility, but the most generic choice.
- **IBM Plex Mono** (OFL): more "engineering manual" character than Geist Mono, slightly busier.
- **Schibsted Grotesk** or **Mona Sans** (OFL): Swiss-leaning headline alternatives.
- Avoid: Space Grotesk (current look and Nothing-associated), pixel/dot-matrix fonts for numbers (fail at a glance), JetBrains Mono (reads as code editor).

Implementation note: load static weights (Android fakes bold from regular, as the current CLAUDE.md warns); check that Google Fonts / `@expo-google-fonts` ship Instrument Sans SemiCondensed statics, otherwise bundle the static TTFs from the GitHub repo.

## 3. Layout, shape, detail

- **Grid like a panel:** 4-column grid on 412 dp, 16 dp margins, hairline `#D7D2CC` dividers between modules instead of shadows. Label/value cells (TE spec grid).
- **OP-1 rule for the workout screen:** one mode fills the screen; the 3–4 parameters that matter (weight, reps, set, rest) are huge and mapped to big steppers ("knobs"); everything else is ≤ 2 taps away.
- **Corners:** near-square 4–6 dp for panels and cells (TE); **pill** only for the single primary action and chips (ElevenLabs). Two shapes, each with a job.
- **Elevation:** none. Depth from surface tone (`#FBFAF8` raised on `#F4F3F0`) and hairlines. No glow, no glass, no shadows.
- **Numbering and manual details:** section kickers `01 HOJE`, `02 TREINO`; set rows numbered `S1 S2 S3`; warm-ups `W1`; cycle readout `CICLO 2/4`; "why" lines set like footnotes in mono (`↳ bateu 3×8 → +2,5 kg`).
- **Targets:** ≥ 56 dp for set-complete and stepper keys (above the 48 dp minimum, for sweaty thumbs).

## 4. Iconography

- Line icons, 1.5–2 px stroke, square caps, geometric: **Material Symbols Sharp** (weight 300–400, unfilled; filled only for selected) replaces the current Rounded set: sharper reads more "instrument", stays in the existing `Icon.tsx` pipeline. 
- Icons always paired with a label on primary controls (TE devices label everything).
- No emoji, no mascots, no medical crosses or hearts for health; the back check uses a gauge/readout motif, not a hospital icon.

## 5. Imagery

- **No stock photography, no athletes.** Matches the brief and keeps clear of gym-bro.
- **Diagrams over photos:** manual-style line drawings for illustrative moments (onboarding, empty states, README): exploded views of "the coach", a lifter silhouette with callouts. Thin ink lines, one orange callout.
- **Exercise library images** (free-exercise-db photos): present as framed "plates" on the raised surface with a mono caption (`FIG. · Romanian Deadlift`); desaturate if RN `filter` support on Android proves reliable (verify), otherwise keep them small and framed so they don't fight the system.
- **Data viz as instruments:** bar meters for protein/kcal, a dial or segmented meter for back pain 0–10, tick-mark scales; flat fills, orange only for "you are here".
- Alignment: `gsp-visuals/domains/imagery.md` owns final vocabulary; this direction is "technical illustration + product-manual diagram", photography none.

## 6. Motion

- Mechanical and short (TE): 150–250 ms, `cubic-bezier(.3,0,.2,1)` for moves, 150 ms opacity; no bounce, no springs.
- Calm reveals for the coach only (ElevenLabs): `cubic-bezier(.16,1,.3,1)`, 400–600 ms, plus the slow "breathing" gradient while it thinks.
- Haptic tick on stepper changes and set completion (a physical click, like a device key).

## 7. Overall feel

> Picking up a well-made instrument in a sunlit room: warm matte panel, crisp printed labels, one orange key that says "this one", and a soft glow of attention where the coach speaks.

| Is | Is not |
|---|---|
| Precise, labelled, warm, playful in detail (numbering, lowercase, one bright key) | Black-and-red aggressive, flames, shouting |
| Honest: values + one-line why | Clinical blue, crosses, hospital white |
| Calm confidence; discipline made easy | Streaks, badges, confetti, mascots |
| Light, matte, flat | Glowing dark SaaS, glass, orbs everywhere |

## Style Affinity

Research points to an aesthetic no single preset covers (light + industrial + warm + one AI gradient). Two presets validate parts of it; none should be applied as-is.

1. **`nothing`**
   - **Tag matches:** industrial, technical, instrument, mechanical, swiss, minimal.
   - **Rationale:** The closest match to the TE/Nothing "instrument" language research identified as Forma's white space (zero shadows, signal accent, label-driven hierarchy). But it is dark (OLED black) and uses Space Grotesk + dot-matrix: Forma would need it **inverted to light**, re-typed (Instrument Sans + Geist Mono) and re-accented (orange). Use as structural reference, not palette.

2. **`swiss-minimalist`**
   - **Tag matches:** clean, grid, typographic, classic.
   - **Rationale:** Supplies the light ground, strict grid and typographic hierarchy that TE's Univers heritage comes from. Too neutral and corporate on its own (pure white, blue accent); needs warm neutrals and the orange signal.

3. *(weak)* **`flat-design`** — tags: flat, minimal, clean. Matches "flat colour blocks as structure" and no shadows, but its multi-colour palette conflicts with the one-accent rule.

Not a match: `industrial` (dark carbon, Bebas Neue, hazard red: reads gym-bro), `minimal-dark` (the look being replaced), `humanist-literary` (warm cream + terracotta is the "AI uniform" Forma should break).

**Recommendation for `/gsp-style`:** build a custom preset ("forma-bench") using `nothing` as the structural base, light-inverted, with `swiss-minimalist` grid rules and the tokens above.
