# Color System
> Phase: identity | Brand: forma | Generated: 2026-12-18 | Enriched: 2026-12-18 (`/gsp-color --enrich`, scales in [palettes.json](./palettes.json))

**Composition strategy: Neutral + single accent, with functional key colours.** Near-white everywhere; one signal orange for the primary action; three more colours, each owning one function, used only as small physical parts (a knob, a key face, a dot). The teenage.engineering rule: colour appears, and the product stays clean.

**Ratio target:** about **90% white family / 8% ink / ≤ 2–5% colour** on any screen. Colour is never a surface, never a background, never a paragraph.

Supersedes the discover mood board's flat "Bench Instrument" palette (no shadows, warm stone `#F4F3F0`) and its gradient-only coach. Direction D (the owner, 18 Dec) uses light and shadow for depth.

---

## 1. The whites (the material)

Everything is the same matte white "plastic", told apart by light, not by hue. Slightly cool-neutral rather than warm stone, so it reads as moulded hardware (TE's `#f5f5f5` family), not paper or cream (the "AI uniform" the research warned against).

| Role | Hex | Use | Rationale |
|---|---|---|---|
| **Ground** | `#F2F2F0` | Screen background, behind every object | The table the instruments sit on. Not pure white: less glare under gym LEDs |
| **Object** | `#F7F7F5` | Raised modules (cards), keys, knobs, the 3D renders | Same material, a step lighter because it faces the light |
| **Highlight** | `#FFFFFF` | 1 px top edge on raised objects; specular on renders | The light catching the top bevel; the only pure white |
| **Well** | `#E9E9E6` | Sunken areas: inputs, stepper tracks, meter tracks, image windows | A recess, darker because the light doesn't reach in |
| **Seam** | `#DCDCD8` | Hairlines between parts of one module, split lines, ticks | The join between two moulded parts; lines only, never text |
| **Shadow tint** | `#141416` at low opacity | Drop and contact shadows (opacity is set in patterns) | Shadows are the ink colour, faded, so they stay neutral, never grey-blue or brown |

**Physics rule:** one light source for the whole app and all renders, **from the top, slightly left**. Raised = highlight on top + soft shadow below. Pressed = shadow shrinks, object sinks. Sunken = darker well with a faint inner shadow at the top edge. Never glow, never glass, never blur.

## 2. Ink (the print)

| Role | Hex | Use |
|---|---|---|
| **Ink** | `#141416` | Titles, big numbers, body text, icons, text on every colour key |
| **Ink 2** | `#55555A` | Secondary text, "why" lines (`↳`), labels |
| **Ink 3** | `#68686D` | Smallest permitted grey for text: captions, units. Anything lighter is a line, not text. (Was `#6E6E73`: 4.17:1 on the well, below AA; darkened one step by the enrich pass) |

Ink is printed on the objects, like the legends on TE keys. Ink is close to TE black, neutral, never pure black.

## 3. The signal (the one accent)

| Role | Hex | Use | Rationale |
|---|---|---|---|
| **Signal orange** | `#FF5A1F` | The primary action knob/key: **start workout** (`começar treino`), finish set when it is the next action, approve a block. The logo knob. | TE's identity colour family and the universal "engineered, important" colour; unclaimed by lifting apps (Hevy and Strong are blue). Slightly hotter than TE's `#f05a24` so it isn't a copy |
| **Signal ink** | `#B4400F` | When orange must be text or a thin line (a link, a "you are here" tick on a meter) | Orange fill text fails on white; this darker cut reads as text |

**Rules.** Text and icons on orange are **ink, never white** (white on this orange fails AA). **One orange object per screen**: if two things want to be orange, one of them is not the primary action. Orange means "press this next"; it never means warning, never decorates.

**Fork token.** Signal orange is a single token. A fork that recolours it changes the start key and the logo knob together; everything else stays white, so the fork is still recognisably Forma (brand-platform value "Yours to open").

## 4. Function colours (one colour, one job)

Each colour belongs to one part of the app, and appears only as a small physical part there: a knob, the face of one key, an LED dot, a meter fill.

| Function | Name | Hex | Where it appears | Never |
|---|---|---|---|---|
| **Set done / goal hit** | Set green mark | `#1A9558` (done face, LEDs) · `#1FA463` (green knob dome only) | The done key face turns `#1A9558` and its `check_circle` becomes **Filled** when a set is ticked (pending = outline); the dot after `Meta 8 reps` when hit; back trend OK LED | Success banners, confetti, whole rows |
| **Food** | Food yellow | `#FFC21A` | The food knob (add meal), protein/kcal meter fills, the food tab dot | Warnings (yellow is not caution here) |
| **Back check** | Back blue | `#2E7CF6` | The daily back-check dial knob (0–10), the back-check card LED, stiffness selector | Links, info, "health" (it is this one check, not a medical colour) |
| **Red flag** | Alert red | `#D7261E` | A red LED: **filled** = red flag (night pain ≥ 2 days, rising trend, "marque o médico"); **ring only** = caution (pain ≥ 5, stiffness ≥ 60 min) | Decoration, destructive buttons, errors that are not about the body |

Why these: each function in the app gets one colour the way TE gives each function its own key colour (OP-1's four coloured encoders). Green is the universal "done" light; yellow is warm and food-like without being "appetite red"; blue for the back check is calm and cool, the one place that deals with pain, so it must not be red or orange. Red is held back for the body's real warnings, so when it appears it means something.

There is **no separate caution colour**: caution is the red LED as a ring, alert is the red LED filled. Fewer colours, and the meaning is in the object (a light that is half on).

All text on green, yellow and blue is **ink**. Verified in §8: every ink-on-colour pair passes AA; blue is the tightest (4.67:1), so the back knob is never darkened (pressed = sinks, same colour). **No text ever sits on red** (ink on red is 3.67:1): the red LED is a light, and its message is printed in ink beside it.

**Small green marks.** The goal-hit dot and the back-trend OK LED stand alone on white, so they use **Set green mark `#1A9558`** (3.42:1 on ground, 3.15:1 on the well, above the 3:1 non-text minimum). **Since 18 Dec (critique loop 1, WCAG 1.4.11) the done key face is also `#1A9558`** (3.57:1 on object; ink Filled `check_circle` on it 4.80:1): `#1FA463` was 2.99:1 on object. Done is told by shape too (outline → Filled icon), never by colour alone. `#1FA463` survives only as the green knob dome and the `success` ramp source.

## 5. The coach (white light, not a gradient badge)

Research suggested an ElevenLabs-style soft gradient for the coach. It stays, reshaped to fit direction D: **the coach is a white sphere**, the same white material as everything else, lit from inside with a faint warm-to-cool tint.

- Base: `#F7F7F5` sphere with the standard top-left light and contact shadow (it is an object like the others).
- Inner light: a very soft radial tint inside the sphere, **peach `#FFD9C7` at the lit side, lilac-grey `#E4E3F2` at the shaded side**. It must stay subtle enough that the sphere still reads white.
- While the coach thinks, the light slowly turns (rotate the tint, about 4 s per turn); no pulse of scale, no glow outside the sphere.
- This is the only tint in the app. It appears only where the coach speaks (Coach tab header, the coach card on Today, waiting states).

## 6. Semantic map (summary)

| Meaning | Colour | Form |
|---|---|---|
| Press this next | Signal orange | Knob / key face |
| Done, goal hit | Set green | Key face after tick, small dot |
| Food | Food yellow | Knob, meter fill |
| Back check | Back blue | Dial knob, LED |
| Body red flag / caution | Alert red | LED filled / ring |
| Coach | White sphere, warm-cool inner light | Object |
| App error, offline | Ink only | Plain text line, no colour (voice: "Sem conexão. Tudo fica salvo no telefone.") |
| Destructive (delete) | Ink + the tap-twice `ConfirmButton` | No red: red is for the body |

## 7. Dark mode direction

**No dark mode at launch.** The brand is light (the owner: "Light, like both refs"), the gym is bright, and the old look being replaced was dark. If ever needed: **graphite objects on graphite** (TE's black editions), same physics (light top-left, highlight on top edges), the same four function colours and the same orange, ink becomes off-white. Never a glowing dark dashboard.

## 8. Contrast audit (WCAG 2.2)

Text needs 4.5:1 (AA), large text (≥ 24 px, or ≥ 18.7 px bold) 3:1. Non-text parts that carry meaning on their own (a lone dot, an LED, a meter fill) need 3:1 against what touches them (1.4.11).

**Ink and greys on the whites**

| Text | Ground `#F2F2F0` | Object `#F7F7F5` | Well `#E9E9E6` |
|---|---|---|---|
| Ink `#141416` | 16.41 AAA | 17.15 AAA | 15.12 AAA |
| Ink 2 `#55555A` | 6.61 AA | 6.91 AA | 6.09 AA |
| Ink 3 `#68686D` (fixed) | 4.94 AA | 5.17 AA | 4.56 AA |
| ~~Ink 3 `#6E6E73`~~ (old) | 4.52 AA (by 0.02) | 4.73 AA | **4.17 FAIL** |

**Ink on each colour (legends on knobs and keys)**

| Surface | Ink on it | Result |
|---|---|---|
| Signal orange `#FF5A1F` | 5.90 | AA |
| Set green mark `#1A9558` (done face) | 4.80 | AA (Filled `check_circle` icon) |
| Set green `#1FA463` (knob dome only) | 5.74 | AA |
| Food yellow `#FFC21A` | 11.38 | AAA |
| Back blue `#2E7CF6` | 4.67 | AA, tightest pair: do not darken |
| Alert red `#D7261E` | 3.67 | **FAIL for text**: rule, no text on red |
| White on orange (forbidden) | 3.12 | FAIL, confirms "ink, never white" |

**Colour as text or mark on the whites**

| Colour | On ground | On object | On well | Allowed use |
|---|---|---|---|---|
| Signal ink `#B4400F` | 5.09 | 5.32 | 4.69 | Text, links, thin lines: AA |
| Alert red `#D7261E` | 4.48 | 4.68 | 4.12 | LED (non-text, ≥ 3:1). Never body text; if red text is ever needed use alert-700 `#A81F18` |
| Back blue `#2E7CF6` | 3.51 | 3.67 | 3.24 | Knob and LED only (≥ 3:1), never text |
| Set green `#1FA463` | **2.86** | 2.99 | 2.64 | Green knob dome only (no longer the done face, 18 Dec) |
| Set green mark `#1A9558` | 3.42 | 3.57 | 3.15 | Done key face (+ Filled icon), lone dot / LED |
| Signal orange `#FF5A1F` | 2.78 | 2.91 | 2.56 | Knob/key only: passes because the ink legend names it and the shadow draws its edge. Never a lone orange dot or line (use signal ink) |
| Food yellow `#FFC21A` | 1.44 | 1.51 | **1.33** | Knob and meter fill only. A meter always prints its number in ink beside it (`142 / 170 g`), so the fill is never the only carrier |

**Whites telling apart (the material)**

| Pair | Ratio | Note |
|---|---|---|
| Ground / object | 1.045 | Very close. Carried by the highlight edge + drop shadow, which are therefore **required** on every raised object |
| Ground / well | 1.085 | Carried by the inner top shadow |
| Object / well | 1.134 | Clearest step |

If the Pixel check (dimmed screen, gym light) loses ground vs object, the smallest fix is ground `#EFEFEC` (object step 1.074); not applied, test first. Never add borders as a crutch.

**Orange stays the most saturated colour:** chroma orange 0.211 = red 0.212 (red only ever appears as a small LED, and the alert is a rare state), blue 0.198, yellow 0.169, green 0.146.

## 9. OKLCH source values

| Token | Hex | OKLCH | Scale (palettes.json) | Source stop |
|---|---|---|---|---|
| Signal orange | `#FF5A1F` | oklch(0.682 0.211 37.7) | `primary` | 500 |
| Signal ink | `#B4400F` | oklch(0.529 0.160 39.4) | (between primary 600/700) | n/a |
| Set green | `#1FA463` | oklch(0.635 0.146 155.6) | `success` | 500 |
| Set green mark | `#1A9558` | oklch(0.592 0.138 155.1) | (between success 500/600) | n/a |
| Food yellow | `#FFC21A` | oklch(0.846 0.169 84.9) | `food` | 300 |
| Back blue | `#2E7CF6` | oklch(0.607 0.198 259.4) | `back` | 600 |
| Alert red | `#D7261E` | oklch(0.567 0.212 28.8) | `alert` | 600 |
| Ink 3 | `#68686D` | oklch(0.519 0.008 286.1) | `neutral` | 700 |
| Ink | `#141416` | oklch(0.192 0.004 286.0) | n/a | n/a |
| Ground | `#F2F2F0` | oklch(0.961 0.003 106.4) | n/a | n/a |

## 10. Palette scales (11 stops, OKLCH, gamut-clamped to sRGB)

Each source hex is kept exactly at the stop nearest its lightness. Scales exist for tints (the done key's pressed state, the meter track tint, a fork's recolour); the app UI uses only the named tokens above.

| Scale | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| primary | FEF4F1 | FFE5DD | FECCBD | FEAA91 | FF7F57 | **FF5A1F** | CB3E00 | A03003 | 7A2301 | 581600 | 3B0B00 |
| success | EEFBF2 | D9F3E1 | B7E7C7 | 8AD7A6 | 5AC285 | **1FA463** | 048D52 | 006F3F | 01532E | 033B20 | 012612 |
| food | FDF6E8 | F8EACC | F0D69F | **FFC21A** | D4A002 | B68904 | 956F03 | 755701 | 594100 | 3F2D01 | 281C00 |
| back | F2F7FF | E1ECFE | C4DBFE | 9FC4FF | 74A9FE | 458DFF | **2E7CF6** | 1957B5 | 124189 | 0D2E61 | 061C41 |
| alert | FEF4F2 | FEE4E0 | FECBC3 | FFA99C | FF7C6C | F74A3C | **D7261E** | A81F18 | 7F1711 | 5A110C | 3C0805 |
| neutral | F6F6FC | EAEAF0 | D8D8DE | C2C2C7 | A9A9AE | 909095 | 75757A | **68686D** | 444449 | 303034 | 1E1E22 |

## 11. Semantic tokens

Forma has no generic "info" or "warning" colour on purpose (§4, §6). The standard GSP roles map like this:

| Token | Light value | Meaning in Forma |
|---|---|---|
| `--color-ground` | `#F2F2F0` | Screen background |
| `--color-object` | `#F7F7F5` | Raised modules, keys, knobs |
| `--color-highlight` | `#FFFFFF` | Top bevel edge |
| `--color-well` | `#E9E9E6` | Sunken areas |
| `--color-seam` | `#DCDCD8` | Lines only, never text |
| `--color-ink` / `-2` / `-3` | `#141416` / `#55555A` / `#68686D` | Text and icons |
| `--color-brand` (primary action) | primary-500 `#FF5A1F` | Press this next; ink legend |
| `--color-brand-text` | `#B4400F` | Orange as text or thin line |
| `--color-success` | success-500 `#1FA463` | Green knob dome only |
| `--color-success-mark` | `#1A9558` | Done key face (with Filled `check_circle`), goal-hit dot, OK LED |
| `--color-food` | food-300 `#FFC21A` | Food knob, meter fills |
| `--color-back` (replaces info) | back-600 `#2E7CF6` | Back-check knob and LED |
| `--color-error` (body only) | alert-600 `#D7261E` | Red-flag LED (filled) / caution (ring) |
| `--color-warning` | none: alert-600 as ring | No separate caution colour |
| App error / offline / destructive | ink | No colour (§6) |
| `--shadow-tint` | `#141416` at pattern opacity | All shadows |

## 12. Dark mode mapping (not shipped; direction only)

No dark mode at launch (§7). If it is ever built, graphite on graphite with the same physics; colours keep their hue, and every pair must be re-checked:

| Light | Dark | Rationale |
|---|---|---|
| Ground `#F2F2F0` | neutral-950 `#1E1E22` | The table becomes graphite |
| Object `#F7F7F5` | neutral-900 `#303034` | Raised still faces the light, so lighter |
| Well `#E9E9E6` | `#18181B` | Recess stays darker than ground |
| Ink `#141416` | neutral-50 `#F6F6FC` | Legends invert |
| Ink 2 / Ink 3 | neutral-300 / neutral-400 | Same steps, inverted |
| Signal orange (ink legend) | primary-500, ink legend | Knob unchanged, legend stays dark ink |
| Signal ink | primary-400 `#FF7F57` | Orange text needs to lighten on dark |
| Green / yellow / blue keys | unchanged 500 / 300 / 600 | Physical parts keep their colour |
| Alert red LED | alert-500 `#F74A3C` | Lighter so the LED still reads |

---

## Related

- [palettes.json](./palettes.json)
- [typography.md](./typography.md)
- [brand-applications.md](./brand-applications.md)
- [logo-directions.md](./logo-directions.md)
