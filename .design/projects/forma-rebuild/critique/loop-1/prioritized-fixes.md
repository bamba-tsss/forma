# Prioritized fixes
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Why each one matters: [critique.md](./critique.md) · Accessibility details: [accessibility-fixes.md](./accessibility-fixes.md)
> `[STYLE]` = the brand system itself needs a change (`/gsp-brand-refine`); untagged = a change to the screen design.

## CRITICAL (must fix before build)

**C1. Make `A SEGUIR` actually always visible.** [../design/screen-03-workout.md](../design/screen-03-workout.md)
As designed, it is the last row inside the scrolling SetModule, roughly 200 dp below the bottom of the screen with one warm-up and three sets, and about 500 dp below in a superset. Move it out of the scroll into a **pinned bottom strip** (`c.object`, 1 dp seam on top, like Coach's input bar, padding `insets.bottom`). The strip has one 56 dp row: `A SEGUIR · Back Extension · 3 × 12 ›`. While a rest runs, the same strip also shows the countdown on the left (`1:24`, `type.data`), so rest and next stay visible together. The full RestBar track and ±15 s keys stay in the module. Reserve the strip's height in the ScrollView's bottom padding. Keep the 56 dp target and the a11y label already written.

**C2. Draw the superset focus state and give "next" one source.** [../design/screen-03-workout.md](../design/screen-03-workout.md)
Add a second ASCII layout for a bi-set (Leg Curl + Hip Thrust, 3 sets each) and settle these points:
- the title = the **active** exercise's name (text-swap A ↔ B), with `BI-SET A · 1 DE 2` above it;
- the two sections are compact: pending rows in that section drop to 56 dp, and the goal line shows only under the active row;
- **one** pair of dials below both sections, editing the active row;
- rest appears only after each round (A1 → B1 → rest → A2);
- warm-ups sit at the top of their own exercise's section;
- `2 DE 6` counts the bi-set as one position.

Then define the two "next" lines so they never disagree: the **superset line** (under the hero) = the next *set* (`Sem descanso: emende em Hip Thrust`), and `A SEGUIR` = the next exercise **after the bi-set** (`A SEGUIR · DEPOIS DO BI-SET · Back Extension`). Put `nextActive()` in `src/logic/` with a test, use it for the superset line, `A SEGUIR` **and** the lock-screen rest notification (replace the local `nextUp()` in `workout/[id].tsx`), and amend [../brief/scope.md](../brief/scope.md)'s "no change to `src/logic/*`" line to allow this one new pure function.

**C3. Raise every workout-screen target to 56 dp.** [STYLE] + [../design/screen-03-workout.md](../design/screen-03-workout.md)
Change `Pular` to a 56 dp hit area, the header `2 DE 6` readout to 56, the back key to `icon lg` 56, and the NumberField −/+ keys in the type-in sheet and in the knee/lombar scores to 56. Also correct well.md and dial.md (they specify 48 for the type-in keys) and the "Always: ≥ 56" line in [../design/INDEX.md](../design/INDEX.md)'s self-check. This alone lifts the brand contract from Fail (17) to about 21/25.

**C4. Make the documents tell one story about the workout.** [../design/INDEX.md](../design/INDEX.md), [../design/screen-03-workout.md](../design/screen-03-workout.md), [../design/shared/component-plan.md](../design/shared/component-plan.md)
Rewrite INDEX decision 1 as: "focus one exercise or one bi-set; auto-advance; pinned `A SEGUIR` strip; tap → full sequence". Redraw screen-03's main layout with the superset line and the strip, and delete the stale "above the fold" sentence. Pick **one** way to open the full sequence. The recommendation is the `Sheet` (already listed in component-plan): The owner asked that tap "opens the full sequence", and a sheet does exactly that without losing their place, closes with the back gesture, and takes the SequenceModule off the page (see I5). Remove "workout thumb" from micro-interactions.md and "Workout" from PhotoWell in component-plan.md.

## IMPORTANT (high priority)

**I1. Let them fix the set the owner just finished.** Screen 03. After the last set of an exercise, keep a one-line well above the hero for the length of the rest: `FEITO · Romanian Deadlift S3 · 72,5 × 8 · corrigir`. Tapping it returns focus to that row. Alternative: auto-advance after the first 5 s of rest instead of immediately. Either way, the done key of the next exercise should not turn orange until the "just done" window closes, which also prevents early taps.

**I2. Ship real dial detents.** [STYLE] Ask that the ~27 Dec APK include guarded `expo-haptics` (`npx expo install expo-haptics`, behind `requireOptionalNativeModule`). The rebuild can't ship before the owner is back on 28 Dec anyway, so the dial can arrive with `Segment_Tick` on every step. Update STYLE's "interim `Vibration.vibrate(8)`" and "Always: … short haptic tick" to match the no-Vibration decision. Caveat: the APK needs the owner's Expo login. If it slips, ship the rebuild on the same build.

**I3. Make the mid-set instruction big enough to read.** Screen 03. The superset line (`Sem descanso: emende em Hip Thrust`) is the one sentence read mid-set; raise it from 14 dp to `type.heading` 21 ink. In the pinned strip, show the next name in `type.heading`, not `type.body` 16.

**I4. Fix the food row wording.** [../design/screen-02-hoje.md](../design/screen-02-hoje.md). Change `Comida · faltam · 1.680 / 2.500 KCAL` to `Comida · faltam 820 kcal` with readout `1.680 / 2.500 KCAL`, or drop "faltam". Keep the a11y label in step with it.

**I5. Bring the workout back to its surface budget.** [STYLE] Screen 03. With the sequence in a sheet (C4), the page is hero + SetModule + ExerciseNotes. Either amend STYLE's workout budget to "set module + one notes module", or fold the notes into a `Notas` row that opens a sheet. Then the notes become one 56 dp row and `Terminar` sits higher.

**I6. Stop signal-ink from spreading.** [STYLE] key.md `quiet` variant. Print quiet links in **ink with an underline**, not `c.signalInk`. On the workout screen, `Pular` and the destructive `Apagar treino` currently share the orange family with the done key. Keep signal ink only for the dial's current tick and the meter "now" tick.

**I7. Keep the hero number from overflowing.** Screen 03. `102,5 KG × 12` at 90 dp is about 355 dp wide, which overflows on 360 dp phones and at font scale 1.1. Rule: if the measured width is over the content width, drop ` KG × 12` to a second line in `type.data`; never shrink the number below `type.stat`.

**I8. One coloured part per module on Comida.** [STYLE] [../design/screen-06-comida.md](../design/screen-06-comida.md). Two yellow fills plus a yellow verdict LED break "at most one coloured part per module". Either make the verdict LED ink (the meters already say "food"), or amend STYLE to "one *colour* per module".

**I9. Only one orange on Hoje when the back-check sheet is open.** Screen 02/08. With the sheet open, the plate's orange hub is still visible under a 0.32 scrim next to the sheet's orange `Salvar`. Either raise the scrim over the plate area (≥ 0.5) or make `Salvar` white in the sheet too.

**I10. Check white keys in gym light first.** Before U5, build the kit's Key / Module / Well on a scratch route and look at it on the Pixel at full brightness under strong light. If `+ Série` reads as plain text, deepen `depth.key`'s second shadow (0.14 → 0.20) before every screen is built on it.

## POLISH (if time allows)

1. Replace `auto_awesome` (✦) with `edit_note` on `Planejar o próximo bloco` / `Pedir uma nova versão` / `Pedir estimativa`, and the bolt (⚡) with `play_arrow` on `Começar hoje mesmo`. The coach's identity is the sphere, not sparkles.
2. Hoje: say the cycle once. Keep the `CICLO 2/4` chip and use the why line for something new (`↳ último: Upper B, 16 dez`), or the other way round.
3. Workout kicker: the live session isn't inside Treino's hierarchy. Use `TREINO · CICLO 2/4 · 2 DE 6` (no `02`) or `01 HOJE · …`.
4. Comida title: `Comida` instead of `Hoje` (the date already sits in the hero's day nav), so two screens aren't called "Hoje".
5. Corpo hero: a monthly average is noisy on 1–3 Jan. Use a 7-day average (`média de 7 dias`) with the month comparison in the why line.
6. [STYLE] Add `sheet-rise` and `scroll-to` (or map them to cross-fade) to the effects vocabulary so the builder isn't improvising.
7. [STYLE] Type sizes: there are about 9 (timer, hero, stat, data, title, heading, body, small, label). Retire `timer` 120 if the rest stays a bar.
8. Hoje preview: cap at 6 rows plus `+ 2 exercícios ›` so Today still reads in 3 seconds on long routines.
9. First auto-advance: one quiet line under the hero the first time (`Próximo exercício · a sequência fica em A SEGUIR`), stored in kv so it shows once.
10. Drawn plate: add a faint second ring of ticks or the printed `20 KG` in ink 2, so the drawing reads as machined and not as a CSS circle until the render lands.
