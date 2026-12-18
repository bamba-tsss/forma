# Prioritized fixes (loop 2)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Why each one matters: [critique.md](./critique.md) · Accessibility details: [accessibility-fixes.md](./accessibility-fixes.md) · Loop 1: [loop-1/prioritized-fixes.md](./loop-1/prioritized-fixes.md)
> `[STYLE]` = the brand system itself needs a change (`/gsp-brand-refine`); untagged = a change to the screen design. All fixes respect the owner's binding decisions (focus + auto-advance, bi-set as one unit, thin strip, five tabs).

## CRITICAL (must fix before build)

**C1. Never let the weight to load leave the screen.** [../design/screen-03-workout.md](../design/screen-03-workout.md) + `branding/forma/patterns/components/set-module.md`
In a bi-set (A2 section), with 4+ sets, and at font scale 2.0, scroll-follow pushes the 90 dp hero off the top. The active row only prints `NO DIAL ↑`, so the number the owner is about to lift appears nowhere. Two changes:
1. **The active row always prints its value.** Replace `NO DIAL ↑` with the value in `type.data` ink inside the well (`90 KG × 10`), and move "no dial" to a small `type.label` tag after the code (`S2 · NO DIAL`). The hero stays the big readout. When it scrolls away, the row still carries the number. Update set-module.md (SetRow "Value", Row states "Active") and STYLE's Dial line "value replaced by `NO DIAL`".
2. **Scroll-follow works both ways.** If the new active row's top is above the visible top (status bar + 8), scroll up so the row sits 24 dp below it. When the hero and the active row fit together between the top and the strip, prefer the offset that shows both. Add the bi-set fold figure to screen-03 (A2 S2 ≈ 1,000 dp at 1.0 scale), and correct the layout A figure (≈ 737 dp visible with the now line and a 24 dp inset, not 760).

## IMPORTANT (high priority)

**I1. Stop the bi-set from reflowing on every hop.** Screen 03, set-module.md. Today, pending rows of the *inactive* section are 56 dp and the active section's are 68, so every A1 ↔ A2 hop resizes both sections. Fix the heights per group: in a bi-set every working row is `minHeight` 56 in both sections, and only the active row adds its goal line (24). Done rows keep their values.

**I2. Don't move the hero when the rest ends.** Screen 03 "The FEITO line". The well appears above the title (+≈ 64 dp) and vanishes when the countdown ends: exactly when the owner looks up to start the next set. Keep the line until the **first tick** of the next exercise (or a `corrigir` tap), and turn the next done key orange at rest end, separately from the line. The jump then happens on a tick, when their eyes are on the key. Draw it as a flat row with an ink 3 ring LED and the quiet `corrigir` key, not a well (wells are input or recess).

**I3. Say which exercise is active in a bi-set at reading size.** Screen 03 layout B. The only mid-superset cue is the 12 dp label `A1 · LEG CURL · S2 DE 3`. Promote it to a `type.heading` 21 ink line under the title: `Leg Curl · série 2 de 3` (text-swap on each hop), keeping `BI-SET A · RODADA 2 DE 3` as the kicker. The section rail plus the active well already help; this line makes it readable from the bench.

**I4. Make the two brand files agree on the mid-set size rule.** [STYLE] `STYLE.md` line 141 vs `forma.yml` line 296. Either render the forma.yml exception into STYLE ("hero number ≥ 90; strip names, the hop line and the active-exercise line `type.heading` 21, checked on the Pixel") or raise those three to `type.data` 28 caps. Define "read mid-set" as a list so the builder doesn't have to guess.

**I5. Large text on the workout screen.** Screen 03, rest-bar.md, responsive.md. At 2.0 the strip is ≈ 160 dp + inset and the title can take 150 dp, which leaves less than 480 dp to work in. On this screen only: cap `type.title` at 1.3 (`numberOfLines 2`), the why line at 2 lines, and strip text at 1.5. Above 1.3, fold the now line into the A SEGUIR row (`1:24 · A SEGUIR · Back Extension ›`): still both things the owner asked for, in one row. Add "Workout bi-set at 2.0" to the Pixel test matrix.

**I6. Bring the tab docs in line with the owner's tabs.** [STYLE] `STYLE.md` line 81, `forma.yml` line 208, `components/tab-bar.md` (anatomy, "Items" row that says "keep today's set and order", spoken labels, `height` → `minHeight`), `guidelines.html` nav samples. Use `hoje · treino · comida · coach · corpo` with `fitness_center` for treino, and remove `mais`. navigation.md overrides these, but the brand files are what the builder reads first.

**I7. Rules for sheets on the workout screen.** Screen 03, screen-01 "Sheet". (a) One sheet at a time: opening one closes any other. (b) Close the sheet before any navigation (`+ Adicionar exercício` in Sequência). (c) No auto-advance while a sheet is open: re-run `nextActive()` on close (e.g. after Notas `− Série` removes the last pending set). (d) The strip is covered while a sheet is open, so print the running rest in the sheet kicker: `SEQUÊNCIA · 2 DE 6 · DESCANSO 1:24`, `NOTAS · … · 1:24`.

## POLISH (if time allows)

1. Strip last position: `A SEGUIR · Terminar treino` opens the sequence, not the finish. Make that tap `scroll-to` the `Terminar treino` key, or print `A SEGUIR · FIM DA SEQUÊNCIA`. Screen 03, rest-bar.md.
2. [STYLE] Comida hero module (two yellow fills): reword "at most one coloured part per module" to "one colour, one job, per module (a pair of meters counts as one)". Closes loop-1 I8. Also note that Corpo's Back module can show blue + red together (both are "body").
3. Stale lines: component-plan `Meter` "caution LED over target" → 2 dp ink ring; micro-interactions Switch "Comida/Hoje DayTypeRow" → Comida, back sheet, Perfil; Switch "key-sink + slide" → name `slide` in the vocabulary or call it key-sink.
4. [STYLE] Bold bet 3 still says `DESCANSO 1:30` at 120 dp: change it to 28 dp (`type.data`) and retire `type.timer` (loop-1 polish 7). STYLE line 357: BorderBeam "re-coloured or removed" → "removed".
5. Bi-set title `Leg Curl → Hip Thrust` wraps on most pairs at 38 dp: state `numberOfLines 2` and draw the two-line case at 360 dp.
6. `+ Série` now lives in the Notas sheet. Watch on the Pixel whether "one more set" feels buried; if so, add a quiet `+ Série` under the last row of the active section (56 hit area).
7. First time a bi-set is focused: one `type.small` hint line, `Rodadas: Leg Curl e Hip Thrust em sequência, descanso no fim` (kv, once), like the auto-advance hint.
8. Ask the owner now about `expo-haptics` in the ~27 Dec APK (loop-1 I2 still open). If it misses that build, the dial ships without detents until the next APK.
