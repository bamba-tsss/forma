# Accessibility Fixes: forma-rebuild
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Source: [accessibility-audit.md](./accessibility-audit.md) | Companion: [prioritized-fixes.md](./prioritized-fixes.md) (critic agent)
> Order: do P0 before the first APK/EAS Update; P1 in the same unit as the component; P2 batch later.
> Contrast values below were computed (WCAG relative luminance) against ground `#F2F2F0`, object `#F7F7F5`, well `#E9E9E6`.

## Violations table (Critical and Major)

| ID | Sev | WCAG | Issue | Where |
|---|---|---|---|---|
| C1 | Critical | 1.4.11, 1.4.1 | Selected key in a KeyGroup is shown only by face `c.well` on a `c.well` track (same colour) plus lost shadow. The state of stiffness, routine, weight/waist and filters is invisible in glare | `KeyGroup` in `kit.tsx`; [02 Hoje](../design/screen-02-hoje.md), [08 Corpo](../design/screen-08-corpo.md), [10 Biblioteca](../design/screen-10-biblioteca.md) |
| C2 | Critical | 1.4.1, 1.4.11 | Set done = green face `#1FA463` only. 2.99:1 on object, same `check` icon as pending, and the goal LED means "goal hit", not "done" | `Key variant="done"`, `SetRow`; [03 Workout](../design/screen-03-workout.md) |
| M1 | Major | 1.4.11 | Input wells have no boundary: well vs object 1.13:1, vs ground 1.085:1 (inner shadow only) | `Field`, `NumberField`, search; screens 03, 05, 06, 08, 09, 10, 12 |
| M2 | Major | 2.2.1, 4.1.2 | ConfirmKey disarms after 4 s. A TalkBack user needs about 2 s to hear the new legend and double-tap. Icon-only ConfirmKey (Corpo `[ × ]`) has no room for its armed legend | `ConfirmKey` in `kit.tsx`; screens 03, 05, 06, 08, 09, 12 |
| M3 | Major | 1.4.4, 1.4.10 | Font caps 1.5 / 1.3 / 1.1 stop short of 200%; rows are specified as fixed heights; 5 stiffness keys and `120 MIN` do not fit at 360 dp or large font | `theme.ts` `fontScale`; all list rows; [08](../design/screen-08-corpo.md), [02](../design/screen-02-hoje.md) |
| M4 | Major | 2.2.2 | Exercise photo flips start/end every 1.1 s forever; only OS reduce motion stops it | `PhotoWell`; [11 Exercício](../design/screen-11-exercicio.md) |
| M5 | Major | 4.1.3 | No announcement for save confirmations, error lines, workout focus auto-advance, armed ConfirmKey, `Desfazer` caption | `LedLabel`, error lines, `SetModule`; screens 03, 05, 06, 08, 09, 11 |
| M6 | Major | 2.5.3, 1.3.1 | Hoje food row: visible `faltam 1.680 / 2.500 KCAL` (1,680 is eaten) vs name "faltam 820". Misreads a daily diet number and mismatches voice control | [02 Hoje](../design/screen-02-hoje.md) status row |

## P0 fixes (before the next build)

### C1 KeyGroup selected state
- `KeyGroup` selected key: keep face `c.well` + `depth.well`, and **add a 2 dp x 20 dp ink bar** (`c.ink`, radius 1) centred 6 dp above the key bottom. Ink on well 15.1:1. Unselected keys have no bar.
- Selected legend stays `type.button` `c.ink`; unselected legend `c.ink2` (6.09:1 on object) so text also shifts.
- Do not reuse the 8 dp ink LED for "selected": it already means "next in rotation" on Hoje.
- A11y: `accessibilityState={{ checked, selected }}` on each `radio`.
- Alternative if a bar looks wrong on the Pixel: 1 dp inset outline `c.ink3` on the selected key only (4.56:1 on well).

### C2 Done key
- Face colour: change the `done` fill target from `#1FA463` to **`c.setGreenMark` `#1A9558`** (fixed hex in the `Animated` `outputRange`, as today). Ink icon on it 4.80:1; face vs object 3.57:1, vs well 3.15:1, vs ground 3.42:1.
- Shape cue: pending key icon `check` (outline, 300Light); done key icon **`check_circle` (300Light_Filled)**. State no longer depends on colour.
- Keep done row value in `c.ink` and pending in `c.ink3` (3.3:1 between them).
- Update `color-system.md` (§4 note: done face = mark green) and `micro-interactions.md` row "Tick a set" (`#F7F7F5 → #1A9558`). The ink legend rule stands.
- Do not add a green `FEITA` text: the icon plus the checkbox state are enough, and the brand keeps colour as a part, not a label.

## P1 fixes (with the component)

### M1 Field / NumberField / search boundary
- Add `c.edge = '#75757A'` (palettes `neutral.600`) to `theme.ts`. On every `Field`, `NumberField` and search well: `borderWidth: 1, borderColor: c.edge`. Ratios: 3.76:1 on well, 4.27:1 on object, 4.08:1 on ground.
- This is an input boundary, not a separator between objects, so it does not break "no borders to separate objects". Note the exception in STYLE.md "never" list.
- Focus stays 2 dp ink ring, 2 dp offset (the edge then sits inside the ring).
- Same `c.edge` 1 dp on the Switch track (also fixes m6). `KeyGroup` track and `Meter` track need none.

### M2 ConfirmKey
- Default armed window **8 s** (was 4). While `AccessibilityInfo.isScreenReaderEnabled()` is true, **15 s**, and also disarm on screen blur or any tap elsewhere. If RN 0.88 exposes `AccessibilityInfo.getRecommendedTimeoutMillis`, use `max(8 s, recommended)`; otherwise use the fixed values.
- On arming: set `accessibilityLabel` to the confirm text and call `AccessibilityInfo.announceForAccessibility('Toque de novo para apagar')`.
- Icon-only ConfirmKey (Corpo history `[ × ]`): on first tap the **row text swaps** (SwapText) to `Toque de novo para apagar` and the key shows `delete` Filled with the 8 dp ink 2 dp-ring LED. Do not rely on widening the 48 dp key.
- `Voltou para 72,5 kg · Desfazer` caption (workout): keep until the next dial interaction or 10 s, not 4 s.
- Fixes m16 too: hold prep `POSICIONE-SE` becomes an exercise setting, default 5 s, options 5 / 10 / 15 (Perfil, no new screen: one NumberField `Preparo do isométrico (s)`).

### M3 Font scale and fixed heights
- `fontScale` in `theme.ts`: body / heading / small / button **2.0**; label / nav **2.0**; data (28 dp) **1.5**; stat **1.3**; hero **1.1**; timer **1.1**. Hero and timer are 90 and 120 dp (already large text): record this as an accepted exception beside the orange one.
- Every fixed `height` becomes `minHeight`: tab bar 64 (+ inset), StatusRow 56, SetRow 68, SequenceModule row 56, LibraryRow 72, preview row 44, ScreenHeader kicker row 48, Field 56. Containers use `flexGrow`, not clipped content.
- Hoje KeyGroup: when `PixelRatio.getFontScale() > 1.3`, lay the 4 routine keys out 2 x 2. Stiffness KeyGroup: legends become `0 · 15 · 30 · 60 · 120` and `MIN` moves into the kicker `A RIGIDEZ DA MANHÃ DUROU (MIN)`; wrap to 3 + 2 when scale > 1.3 or width < 380 dp. Keys stay 48 high, >= 48 wide.
- Tab labels at 2.0 (24 dp) still fit an 82 dp tab (`treino` about 70 dp).
- Test matrix: Pixel at font scale 1.0 / 1.3 / 2.0 and display size default / largest; check Workout SetRow, Hoje status rows, Comida meters, Corpo entry.

### M4 Photo flip
- Default to **start image still**. Add a `code` key `Início / Fim` (48 dp, under the `FIG.` caption) that cross-fades (150 ms) between the two frames.
- If auto-flip is kept: maximum 2 cycles (4.4 s), then rest on the start frame; never loop; honour `useReduceMotion` (static).
- Update `micro-interactions.md` row "Exercise photo flip" and the workout thumb note.

### M5 Status messages
- `LedLabel` used for results (`Salvo para 18 dez`, `Adicionado a Lower A`, `BACKUP PRONTO`, `JÁ AJUSTEI ...`): `accessibilityLiveRegion="polite"`.
- Error lines (sync, estimate, rework, photo pick, sign-in): `accessibilityRole="alert"` + `accessibilityLiveRegion="assertive"`.
- Workout: when focus auto-advances, announce `Exercício concluído. Agora: Leg Curl, série 1 de 3.` (extends `Série 2 feita. Descanso ...`). Superset step: `Sem descanso: emende em Hip Thrust`.
- ThinkingStates: announce only the first line, then silence the live region (stops per-line chatter, m15). Coach reply `O coach respondeu` stays.
- Meter: add `accessibilityValue={{ min: 0, max: 170, now: 112 }}`.

### M6 Hoje food row
- Visible readout: `Comida · 1.680 DE 2.500 KCAL` (was `faltam 1.680 / 2.500`). Empty state `Nada registrado · meta 2.500 KCAL` unchanged.
- Name: `Comida: 1.680 de 2.500 quilocalorias hoje, faltam 820. Abrir comida`. Label begins with the visible words (2.5.3).
- Same check on Comida's verdict line (`Faltam 58 g ...` is correct there).

## P2 batch (Minor, short)

| ID | WCAG | Fix |
|---|---|---|
| m1 | 1.3.4 | Keep portrait; document as exception. Optional: allow landscape on `workout/[id]` only if the dial row reflows |
| m2 | 1.4.11 | Coach tab sphere 24 dp: add 1 dp `c.ink3` edge (5.17:1 on object); selected = 1.5 dp `c.ink` ring around it (other tabs fill their icon) |
| m3 | 1.4.11 | Yellow meter fill: 2 dp `c.ink` end cap at the fill edge (value position at 15:1). Rest fill: solid `c.ink3` (4.56:1 on well), not 35%; fix `rest-bar.md`. CycleTrack empty segments keep the `2 / 4` text as carrier |
| m4 | 1.4.11 | Orange key on the sunk active row is 2.56:1 (accepted exceptions list only ground/object). Either accept in STYLE.md, or make the active row `c.object` with the ink 2 dp left rail instead of `c.well` (orange then 2.91:1) |
| m5 | 1.4.11 | Food LED `on`: yellow fill + 1 dp `c.ink3` ring (so on and off differ and show); `off` LED ring that carries meaning uses `c.ink3`, not seam |
| m6 | 1.4.11 | Switch thumb vs track 1.05 to 1.22:1; off LED ring `c.ink3`; add `c.edge` on the track (see M1) |
| m7 | 1.4.1 | `quiet` Key: underline always on (not "optional"), `c.signalInk` legend, 48 dp min |
| m8 | 2.4.3 | One order: kicker/title first, `ProfileKey` second on every tab screen. Fix screen 02 reading order text |
| m9 | 1.3.1, 4.1.2 | `ModuleHeader` `accessibilityRole="header"`. SequenceModule row label: `Romanian Deadlift, em andamento, 1 de 3 séries. Ir para este exercício`. Header `2 DE 6` readout: `button`, "Ver sequência, exercício 2 de 6" |
| m10 | 3.1.2 | English names/cues: platform limit on Android RN. Mitigate by keeping `accessibilityLabel` natural for the exercise name; track a native `LocaleSpan` wrapper for a later APK; document |
| m11 | 1.3.5, 3.3.8 | Perfil: `autoComplete="email"` / `"current-password"`, `textContentType`, `importantForAutofill="yes"`, no paste block |
| m12 | 3.3.1 | Number Fields: invalid text shows `Digite um número, ex.: 72,5` (ink line, polite live) and does not save |
| m13 | 3.3.2 | Meal, note and feedback Fields get a persistent visible label above (`type.label` ink 2); placeholder stays as the example |
| m14 | 2.3.3 (AAA) | `useReduceMotion` also sets stack `animation: 'none'`, SwapText instant, accordion and done-key fill instant |
| m15 | 4.1.3 | ThinkingStates live-region chatter (covered by M5) |
| m16 | 2.2.1 | Hold prep length adjustable (covered by M2) |
| m17 | 1.4.10 | Hoje plate: at width <= 360 dp or font scale > 1.3, cap the plate `right` offset so the text block (150 wide) never overlaps the rim ticks; chip text 12 dp, never 11 |
| m18 | 4.1.2 | Sheet: drop reliance on `accessibilityViewIsModal` (iOS only); on open call `AccessibilityInfo.setAccessibilityFocus` on the title; on close, back to the opener |

## Optional AAA

- Ink 2 `#55555A` to `#4B4B50` gives 7.13:1 on the well (7.7 on object). Check it still reads as secondary beside ink.
- Signal ink `#B4400F` to `#9A3609` for text only if 7:1 is wanted (not computed, verify).

## Verify after fixes

1. Pixel at max brightness outdoors and at 30% brightness indoors: KeyGroup selected, done key, Fields visible without squinting.
2. TalkBack: set a weight with the dial (swipe up/down), tick a set, hear `Série 2 feita`, arm and confirm `Apagar treino`, save a back check and hear it.
3. Font scale 2.0 and display size largest: no clipped rows, no overlapped keys.
4. Colour-blind simulation (deuteranopia): done vs pending sets, back flag vs OK.
5. Android "Remove animations": photo flip static, stack push instant, coach light still.
