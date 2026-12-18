# Well
> Custom component (Tier 3) | Brand: forma | File: `src/ui/kit.tsx` → `Well`, `Field`, `NumberField`, `Meter`, `PhotoWell`

A recess in the white material: anything you type into, anything that fills, anything that shows a photo. Sunken = darker (`c.well`) with a faint inner shadow at the top edge. **Input wells** (Field, NumberField, search) also carry a 1 dp `c.edge` `#75757A` boundary (18 Dec, WCAG 1.4.11: the well alone is 1.13:1 against the module). This is an input boundary, not a border between objects; tracks, meters, chips and photo wells have none.

**Replaces (COMPONENTS.md):** `inputStyle`, `Stepper` (→ `NumberField`, now only the type-in / accessibility fallback of the [Dial](./dial.md)), `Bar` (→ `Meter`), `ExerciseImage` white backdrop (→ `PhotoWell`), local `Field` in `body.tsx`, the coach input box, the search box in `exercises.tsx`.

## Anatomy
```
 LABEL (type.label, ink 2)                 ← above, 6 dp gap
 ┌──────────────────────────────────────┐  ← inset shadow top (depth.well), radius 10
 │ [icon 20 ink3]  value / placeholder   │  ← c.well
 └──────────────────────────────────────┘  ← faint white lower edge (inside depth.well)
 ↳ helper / error line (type.small)        ← optional, 6 dp gap
```

## Parts

| Part | Spec |
|---|---|
| `Well` (primitive) | `backgroundColor: c.well`, `borderRadius: r.well` (10; 14 for photo wells), `boxShadow: depth.well`. Children sit inside; if a child paints over the inset shadow (images), the shadow goes on an overlay `View` with `pointerEvents="none"` |
| `Field` (text) | Well, `minHeight` 48 (56 on workout), padding X 16, `borderWidth: 1, borderColor: c.edge`, `TextInput` `type.body` ink, placeholder `c.ink3`, `selectionColor={c.signalInk}`, `cursorColor={c.ink}`. Persistent label above (`type.label` ink 2); the placeholder is only the example |
| `NumberField` | `size="md"` (default): well `minHeight` 56, two white `Key icon` 48 (`remove` / `add`) inside at the right, 4 dp padding. **`size="workout"`** (workout screen and its sheets: type-in, knee/lombar scores): well `minHeight` 64, keys **56**. Both: `borderWidth: 1, borderColor: c.edge`, value `type.data` (Plex caps) with unit `type.label`, `keyboardType="decimal-pad"`, accepts comma (keep `Stepper`'s parse logic). Invalid text → helper `Digite um número, ex.: 72,5` (ink, polite live region), nothing saved |
| `Meter` | Track: well, height 10, radius 5. Fill: function colour (`c.food` for kcal/protein), radius 5, flat, width animated over `motion.slow`. A 2 dp `c.ink` end cap marks the fill edge (the yellow alone is 1.4:1 on the well; the cap carries the value position at 15:1). Readout **always** printed in ink beside or above (`112 / 170 G`). `accessibilityValue={{ min: 0, max: 170, now: 112 }}`. Optional "now" tick: 2 dp `c.signalInk`. Over target (> 108%): fill stays the same colour, a `caution` LED + `type.small` line `Passou 180 kcal` (no red fill) |
| `PhotoWell` | aspect 3:2, radius 14, `contentFit="contain"`, image style `filter: 'saturate(0.2) contrast(1.05)'`, `mixBlendMode: 'multiply'`; caption under: `FIG. · Romanian Deadlift` (`type.label` + `type.small`). **No endless loop** (WCAG 2.2.2): shows the start image still; a `code` key `INÍCIO / FIM` (56 on the exercise screen) under the caption cross-fades between the two frames (150 ms), and tapping the photo plays **2 cycles** (start → end → start → end → start, 4.4 s) then rests on the start frame. Reduce motion: no auto-play, the key still swaps instantly. Thumbs (56) are always the still start image |
| Chip (well) | height 24, radius 10, padding X 10, `type.label` ink: read-only codes (`CICLO 2/4`, `DESCARGA`) |

## States

| State | Rule |
|---|---|
| Rest | `c.well` + `depth.well` (+ 1 dp `c.edge` on input wells: 3.76:1 on well, 4.27:1 on object) |
| Focused | 2 dp `c.ink` ring outside the well (the edge stays inside it) (wrap in a `View` with `borderWidth: 2, borderColor: c.ink, borderRadius: r.well + 2, padding: 2`, shown only while focused); caret ink. No orange, no glow |
| Filled | value ink |
| Error (app) | helper line in ink: `Use números, ex.: 72,5`. No red border |
| Disabled | value `c.ink3`; keys inside disabled |
| Loading photo | the empty well is the placeholder; image fades in over `motion.fast`. No shimmer |

## RN notes
- Coach input (`coach.tsx`) is a `Field` growing to 4 lines; screen keeps `KeyboardAvoidingView behavior="padding"` on **both** platforms. The `BorderBeam` around it is removed (it glows); the coach's busy state is the [CoachSphere](./coach-sphere.md).
- `includeFontPadding: false` and `textAlignVertical: 'center'` on numeric `TextInput`s.
- Web preview: the focus-box hide rule in `_layout.tsx` stays; the ink ring is drawn by the component, so it shows on both.

## Accessibility
- Every `TextInput` gets `accessibilityLabel` = its visible label (`Peso em quilos`, `Refeição`, `Mensagem para o coach`, `Buscar exercício`). Closes the CONCERNS.md gap.
- `NumberField` keys: `Diminuir peso`, `Aumentar peso`; the field announces `72,5 quilos`.
- Text scale: wells use `minHeight` and grow with the text (font caps up to 2.0 for body text, 1.5 for `type.data`).
- PhotoWell flip key: `Mostrar posição final` / `Mostrar posição inicial`.
- `Meter`: `accessibilityRole="progressbar"`, `accessibilityValue={{ min: 0, max: target, now: value, text: '112 de 170 gramas' }}`.
- Placeholder ink 3 on well = 4.56:1 (AA).

## Tokens
`c.well`, `c.edge`, `c.ink`, `c.ink2`, `c.ink3`, `c.signalInk`, `c.food`, `depth.well`, `r.well`, `r.key`, `type.body`, `type.data`, `type.label`, `type.small`, `motion.fast`, `motion.slow`.
