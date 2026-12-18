# Accessibility Fixes: forma-rebuild (loop 3)
> Phase: critique, loop 3 | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Source: [accessibility-audit.md](./accessibility-audit.md) | Companion: prioritized-fixes.md (critic agent, same folder when produced)
> All loop-1 and loop-2 Critical and Major items are closed. One Major remains. Paths: screen-03 = [workout](../design/screen-03-workout.md), screen-01 = [frame](../design/screen-01-frame-navigation.md), rest-bar = `.design/branding/forma/patterns/components/rest-bar.md`.

## Violations table (Critical and Major)

| ID | Sev | WCAG | Issue | Where |
|---|---|---|---|---|
| N13 | Major | 1.4.4, 1.4.10, 2.4.11 intent | The workout sheets (type-in, Sequência, Notas) are an in-screen overlay limited to the area above the strip, with no max height, no internal scroll and no keyboard rule. At 200 % text, strip compact (about 229 dp) and keyboard open (about 300 dp) only about 345 dp remain, less than the content, so keys or fields are lost or sit under the keyboard | screen-03 "Sheets on this screen", "Type-in sheet", "Notas sheet"; [component-plan](../design/shared/component-plan.md) `Sheet` row (still says RN `Modal`); screen-01 Sheet section |

## Fixes

### N13 Sheets must scroll, and give the space back while typing
1. Add to screen-03 "Sheets on this screen": the overlay's content area is a `ScrollView` (`keyboardShouldPersistTaps="handled"`), `maxHeight` = the overlay area (viewport height), the header row (kicker, title, `Fechar` 56) stays pinned at the top of the sheet and the keys at the bottom of the content scroll with it.
2. While the keyboard is visible (`keyboardDidShow` / `Keyboard` events, KeyboardAvoidingView `padding`), **collapse the strip to the now line only (or hide it)**: the countdown is also in the sheet kicker, and the strip returns on `keyboardDidHide`. Alternatively open the type-in and Notas sheets full-height over the strip while a field is focused.
3. At font scale above 1.5 the type-in keys stack: `Usar 75 kg` full width, `Cancelar` full width below; `−/+` keys stay 56 and wrap under the field if needed.
4. Scroll the focused field into view with a 24 dp margin on focus (`scrollTo` on the sheet's ScrollView).
5. Update component-plan `Sheet` row: "Workout sheets are an in-screen overlay above the strip, not an RN `Modal`" and keep `Modal` for Hoje and Comida.
6. Verify (Pixel, scale 2.0, Largest): open the type-in sheet, then Notas, with the keyboard up: field, `−/+`, `Usar 75 kg`, `Cancelar`, `Fechar` all reachable; no content cut.

## Minor findings (batch with the units)

| ID | WCAG | Fix and where |
|---|---|---|
| N14 | 2.4.3 | After an auto-advance the exercise rows are replaced and the focused done key is unmounted. Write a destination: screen-03 "Ticking the active set" and Accessibility: if a screen reader is active and focus was on a done key of an exercise that just finished, move a11y focus to the page title after the queued message is spoken (title label already carries the exercise). Keep "no focus move" for ordinary ticks |
| N15 | 4.1.2, 2.5.3 | Write the missing labels in screen-03 strip A11y and rest-bar.md Accessibility: (a) compact block (> 1.3): one `button`, label `Descanso, 1 minuto e 24. A seguir: Back Extension, 3 séries de 12. Ver sequência`, countdown part updated at 30 s / 10 s / end; the RestBar stays reachable via the page, say so; (b) last position: label `Fim da sequência. Ir para Terminar treino`, hint `Não termina o treino`; (c) dial caption `NO DIAL · A1 · S2` gets `accessibilityLabel="Ajusta Leg Curl, série 2"` |
| N16 | 1.4.10 | rest-bar.md Sizes, responsive.md, screen-03 RestBar row: trigger the two-row wrap on **measured overflow** (`onLayout` of the key row) in addition to scale > 1.5 / width < 360. Add the hold state (`Cancelar` / `Feito`) and the type-in pair to the stacked rule (full-width, one under the other, 56 high) |
| N17 | 1.4.4 | Record the final exceptions in one place (typography.md "Font scale" is already right): data 1.5, stat 1.3, title 1.3, strip 1.5 (label 18 dp is below 200 %: either raise the strip's `type.label` to cap 2.0 since it is short, or accept). Update the published statement in the audit (done) and in any README. In the workout title (`numberOfLines 2`), allow 3 lines at scale > 1.5 so long exercise names are not ellipsised; the full name is already in the label |
| N18 | 2.5.2 intent | screen-03 "Scroll-follow": when the trigger is a strip height change, a rest end or a sheet closing and the active row is already fully inside the limits, **do not scroll** (rule 2 "prefer hero + row together" applies only after a tick, hop, auto-advance or row tap). Reduces content moving under the thumb |
| N19 | 2.4.7, 2.4.13 (AAA) | Focus ring is 2 dp + 2 dp offset and can be clipped by the ScrollView edge when an element is scrolled flush to the strip or the top. Add 4 dp `contentInset`/padding on the ScrollView's vertical edges, or draw the ring inside the element on the workout screen; note it in key.md focus section |
| N20 | 2.4.3, consistency | (a) screen-01 / screen-03: reading order of the overlay (sheet before the strip in the accessibility tree, or strip marked as the last stop after the sheet); (b) the countdown in sheet kickers is `importantForAccessibility="no"` or excluded from the accessible name, so the focused title is not re-announced each second; (c) typography.md: delete the `timer` 120 row and the `10:00` fit check (retired); (d) screen-03 Fold: fix "viewport ≈ 500 dp" at scale 2.0 to the real figure (≈ 647 dp) |

## Carried / accepted (no action now)
- m1 portrait only (1.3.4), m10 English names with pt-BR TTS (3.1.2, LocaleSpan in a later APK), N11 `getRecommendedTimeoutMillis` (check at build), haptics until the APK.
- Orange knob on ground/object 2.78 to 2.91:1: accepted pair (printed label + shadow).

## Verify after fixes
1. Pixel, scale 2.0 + display size Largest: strip compact; sheets with keyboard (N13); RestBar and hold keys wrapped; bi-set; `102,5 KG × 12` row.
2. TalkBack: last set of an exercise: one queued message, then focus lands on the page title (N14); strip compact block reads its full label (N15); open Notas, wait for a rest to end, hear `Descanso acabou`.
3. Finish an exercise, wait for the rest to end: the next done key and the page do not move (N18).
4. Bluetooth keyboard Tab through the screen: ring fully visible at the top and bottom edges (N19).
5. Sunlight and 30 % brightness: done face `#1A9558` and selected KeyGroup bar visible.
