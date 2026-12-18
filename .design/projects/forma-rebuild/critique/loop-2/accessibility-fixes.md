# Accessibility Fixes: forma-rebuild (loop 2)
> Phase: critique, loop 2 | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Source: [accessibility-audit.md](./accessibility-audit.md) | Companion: [prioritized-fixes.md](./prioritized-fixes.md) (critic agent)
> Loop-1 Critical and Major items are closed (see the verification table in the audit). Everything below is new or carried.

## Violations table (Critical and Major)

| ID | Sev | WCAG | Issue | Where |
|---|---|---|---|---|
| N1 | Major | 2.4.11 (AA), 2.4.12 (AAA) | The pinned strip is absolute over the ScrollView, so a focused dial, RestBar key, Notas row or footer key can be scrolled entirely under it (TalkBack, keyboard, Switch Access). The spec accepts "dials under the strip" | [screen-03](../design/screen-03-workout.md) "Fold" and WorkoutStrip table; [rest-bar.md](../../../branding/forma/patterns/components/rest-bar.md) Frame row; [responsive.md](../design/shared/responsive.md) Edge-to-edge row |
| N2 | Major | 1.4.4, 1.4.10 | At 200 % text the strip is ~185 dp (a quarter of the usable height) and the next-exercise name is ellipsised to ~4 letters beside the readout; the RestBar `-15 S / PULAR / +15 S` row (~360 dp at scale 2.0) overflows its ~332 dp module width; no wrap rule exists for either | rest-bar.md Sizes / WorkoutStrip Font scale; [screen-03](../design/screen-03-workout.md) WorkoutStrip table; responsive.md Large font row |
| N3 | Major (usability, not a strict SC) | 2.5.2 intent, 3.2 predictability | The `FEITO ... corrigir` well adds and removes a ~64 dp block above the hero, so everything below jumps up 64 dp when the rest ends, exactly when the done key turns orange and is tapped. A tap at the old spot can hit the next row's done key (68 dp apart) | screen-03 "The FEITO line", Layout A |

## Fixes

### N1 Strip must not cover scrolled focus
- Lay the screen out as a column: `ScrollView` (`flex: 1`) **then** `WorkoutStrip` as a normal sibling at the bottom (not `position: absolute`). The viewport then ends at the strip's top edge, so nothing can be scrolled under it, and the measured `paddingBottom = stripHeight + 24` and `onLayout` plumbing disappear (keep a plain 24).
- Keep the `scroll-to` follow after a tick (still useful for the active row), and also scroll the focused node into view on accessibility focus (default behaviour will now work).
- Delete the "dials and RestBar keys sit under the strip, accepted" sentence in the Fold section; instead say "the viewport ends at the strip".
- Verify: TalkBack swipe to `Peso da série 2`, then `PULAR`, then `Terminar treino`; Bluetooth keyboard Tab through the page; Switch Access scan. Each stays fully visible.

### N2 Strip and RestBar at 200 %
- Strip, font scale > 1.5: show **one row at a time**. While a rest or hold runs, the now line; otherwise A SEGUIR; the other is reachable from the `≡ N DE 6` header key (it already opens the same sheet). Cap the strip at ~25 % of window height; if still taller, let it scroll away with the page (not sticky) above scale 1.8.
- Strip A SEGUIR row at scale > 1.3: kicker, then name (up to 2 lines), then readout under it (not beside). Name never ellipsised below 2 lines.
- RestBar keys: at scale > 1.5 or width < 360, wrap to two rows (`PULAR` full width on top, `-15 S` and `+15 S` below) and reduce key horizontal padding to 16. Keep each key 56 high. Add this to rest-bar.md Sizes and responsive.md.
- Test at font scale 2.0 with display size Largest: Workout (single, bi-set, rest running), header, SetRow with `102,5 KG x 12`.

### N3 Remove the layout shift
- Preferred: show the FEITO well as a **third row of the strip** (frame, no page shift), above the now line, 56 dp, same copy and `corrigir` action. Strip rows become: FEITO (when shown) / now line (when running) / A SEGUIR.
- Alternative: keep it above the hero but reserve its 64 dp from the moment the exercise finishes until the screen closes (no insert or removal), or fade it in place and keep the space until the next tick.
- Either way, the next done key must not move when the rest ends.

## Minor findings (batch with the units)

| ID | WCAG | Fix |
|---|---|---|
| N4 | 1.3.1, 4.1.2 | Bi-set spoken labels. `NO DIAL · A1 · S2` gets `accessibilityLabel="No dial: Leg Curl, série 2"`; hero label `A1 · LEG CURL · S2 DE 3` reads `Leg Curl, série 2 de 3, 40 quilos, 12 repetições`; weight/reps dial names in a bi-set include the exercise (`Peso, Leg Curl, série 2`). Reword the row text `NO DIAL ↑` to `NO HERO ↑`/`AQUI ↑` or drop the arrow (it points at the hero, not at the dial). [screen-03](../design/screen-03-workout.md), [dial.md](../../../branding/forma/patterns/components/dial.md) |
| N5 | 4.1.3 | Rest-end speech is lost while a sheet is open (background is `no-hide-descendants`, and the live region is in it). Announce `Descanso acabou` with `AccessibilityInfo.announceForAccessibility` (global), not through the hidden live region, in addition to chime and vibration |
| N6 | 4.1.2 | Strip now line (rest/hold): role `button`, hint `Mostra o cronômetro e os botões de descanso`; the label updates only at 30 s / 10 s / end, not every second |
| N7 | 2.2.1, 4.1.3 | FEITO: one control (the whole well is the button, `corrigir` is just its text, no nested Pressable). Queue one announcement after a last set: `Série 3 feita. Exercício concluído. Agora: Back Extension, série 1 de 3. Feito: ... Corrigir. Descanso 1 minuto e 30.` (separate `announceForAccessibility` calls cancel each other). Write in the spec that the correction stays available later from the Sequência sheet (that is the 2.2.1 alternative for the 10 s / end-of-rest auto-hide) |
| N8 | 1.4.4 | SetRow value + done key at `data` 1.5 with a 3-digit weight (`102,5 KG x 12`, ~273 dp + 64) overflows the ~332 dp row. Add the hero's overflow rule: `KG x 12` drops to a second line; keep the done key beside it |
| N9 | consistency | Stale docs will mislead the build: `color-system.md` lines 54, 65, 111, 124, 147, 183 still say the done face is `#1FA463` (2.99); `typography.md` line 106 still caps body 1.5 / label 1.3 / hero 1.0 to 1.1 and line 102 allows an 11 dp label (`token-mapping.md` row `t.tiny` repeats 11); `knob-led.md` `off` LED ring is `c.seam` while set-module says ink 3 (also the open m5); day-type-row.md and knob-led.md lack `c.edge` on the Switch track (open m6). Update to the loop-1 values |
| N10 | 4.1.2, 2.4.3 | Sequência rows: define all labels (`Bike, concluído, 1 de 1`, `Romanian Deadlift, em andamento, 1 de 3 séries. Ir para este exercício`, `Plank, não iniciado, 0 de 3`). After a row pick, announce `Agora: ...` **after** focus returns to the opener (otherwise the focus move cuts the message), and move focus to the page title if the opener's label changed |
| N11 | 2.2.1 | ConfirmKey: confirm `AccessibilityInfo.getRecommendedTimeoutMillis` exists in RN 0.88 (docs.expo.dev/llms.txt, RN docs); if not, keep 15 s with a screen reader and document that Switch Access scan users can re-arm |
| N12 | 1.4.4 | Record all numeric caps in one place with the hero/timer exception: hero 1.1 (99 dp), stat 1.3 (65 dp), data 1.5 (42 dp), each still above what 200 % of body text is; retire `type.timer` |

## Carried from loop 1 (deferred by INDEX, still open)
- m1 portrait only (1.3.4): documented exception.
- m5 off-LED ring 1.13:1 and m6 Switch thumb: update `knob-led.md` / `day-type-row.md` with `c.ink3` ring and the `c.edge` track (see N9).
- m10 English names with pt-BR TTS (3.1.2): `LocaleSpan` in a later APK.

## Decision for the owner
- **Cap at 1.1 on the 90 dp hero (and unused 120 dp timer): accept it.** It is an exception to the letter of 1.4.4 but the number stays above 3 times the size 200 % of body text would give; do record `data` 1.5 and `stat` 1.3 in the same note (N12).

## Verify after fixes
1. Pixel, font scale 2.0 + display size Largest: strip (one row), RestBar keys (wrapped), bi-set screen, `102,5 KG x 12` row.
2. TalkBack: swipe through dials, `PULAR`, Notas, footer: always fully visible above the strip; hear one queued message after the last set; open Notas, wait for a rest to end, hear `Descanso acabou`.
3. Finish an exercise, wait for the rest to end while watching the done key: it does not move.
4. Bluetooth keyboard: Tab through the workout screen, focus ring never under the strip.
5. Sunlight and 30 % brightness: done key (face `#1A9558`) and selected KeyGroup bar visible (carried from loop 1).
