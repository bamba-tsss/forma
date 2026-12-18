# Design
> Phase: design (revised after critique loop 2) | Project: forma-rebuild | Generated: 2026-12-18
> Brand: forma (`.design/branding/forma/patterns/STYLE.md` is the visual law) · Target: existing Expo/RN codebase, own kit in `src/ui` · Android, Pixel 11 (~412 × 915 dp)

## Screens

| # | Screen | File | Components Used |
|---|--------|------|-----------------|
| 01 | Frame and navigation (root, tabs, headers, sheet) | [screen-01-frame-navigation.md](./screen-01-frame-navigation.md) | TabBar/TabIcon, ScreenHeader, ProfileKey, Key icon, Led, CoachSphere 24, Sheet |
| 02 | Hoje | [screen-02-hoje.md](./screen-02-hoje.md) | PlateHero (drawn), Knob signal, KeyGroup, Module/Seam, StatusModule/StatusRow, Led, CoachSphere 32, WellChip, Sheet + BackCheck |
| 03 | Workout (+ summary) | [screen-03-workout.md](./screen-03-workout.md) | SetModule/SetRow, Dial weight/reps, RestBar, **WorkoutStrip**, Key done/signal/code/white, ConfirmKey, NumberField (workout size), Field, LedLabel, Sheet (type-in, Sequência, Notas), CoachSphere 48; logic `src/logic/sequence.ts` |
| 04 | Treino (new tab) | [screen-04-treino.md](./screen-04-treino.md) | CycleTrack, WellChip, Module, StatusRow, Led, Key white, CoachSphere 32 |
| 05 | Rotina | [screen-05-rotina.md](./screen-05-rotina.md) | Module/Seam, NumberField, Key icon, ConfirmKey, LedLabel, Key quiet |
| 06 | Comida | [screen-06-comida.md](./screen-06-comida.md) | Meter, DayTypeRow/Switch, Field, Knob food, Key icon/white, ConfirmKey, NumberField, Led |
| 07 | Coach | [screen-07-coach.md](./screen-07-coach.md) | CoachSphere 48/96/32, Module (coach msgs), Well (own msgs), Field, Key icon lg, LedLabel, Markdown, ThinkingStates |
| 08 | Corpo (+ back check) | [screen-08-corpo.md](./screen-08-corpo.md) | TrendStrip, KeyGroup, Field, Dial back, Switch, Led (back/alert), StatusRow, ConfirmKey |
| 09 | Perfil (was Mais) | [screen-09-perfil.md](./screen-09-perfil.md) | Module/Seam, Field, NumberField, Switch, Key white/signal/quiet, ConfirmKey, Led |
| 10 | Biblioteca | [screen-10-biblioteca.md](./screen-10-biblioteca.md) | Field (search), Key code (filters), PhotoWell 56, LedLabel |
| 11 | Exercício | [screen-11-exercicio.md](./screen-11-exercicio.md) | PhotoWell 3:2 + FIG. caption, Module, Key signal/white, LedLabel |
| 12 | Revisão do bloco | [screen-12-revisao-bloco.md](./screen-12-revisao-bloco.md) | CoachSphere 48, WellChip, Module, LedLabel diffs, Field, Key signal, ConfirmKey |

## Shared

| Chunk | File | ~Lines |
|-------|------|--------|
| Personas | [shared/personas.md](./shared/personas.md) | ~55 |
| Information architecture | [shared/information-architecture.md](./shared/information-architecture.md) | ~65 |
| Navigation | [shared/navigation.md](./shared/navigation.md) | ~65 |
| Micro-interactions | [shared/micro-interactions.md](./shared/micro-interactions.md) | ~50 |
| Responsive | [shared/responsive.md](./shared/responsive.md) | ~35 |
| Component plan | [shared/component-plan.md](./shared/component-plan.md) | ~70 |

## Design decisions taken in this phase (for the owner's check)

1. **Workout = focus one exercise or one bi-set; auto-advance; pinned strip; tap → full sequence in a sheet** (the owner's decisions). The 90 dp hero number and the SetModule (rows, dials, done key, rest track) scroll; a thin **WorkoutStrip** sits under the ScrollView as a normal sibling (the viewport ends where it begins) with the now line (rest countdown, or `SEM DESCANSO · emende em Hip Thrust` inside a bi-set) and `A SEGUIR · {next} ›`. `A SEGUIR` and the header `2 DE 6` key open the **Sequência sheet** (no sequence module on the page). A bi-set is drawn as one unit: title `Leg Curl → Hip Thrust`, `BI-SET A · RODADA 2 DE 3`, an active-exercise line `Leg Curl · série 2 de 3` at 21 dp, both exercises as sections with a rail and equal 56 dp rows, one pair of dials labelled `NO DIAL · A1 · S2`. The active set row always prints its weight. After an exercise ends, a `FEITO · S3 · … · corrigir` row sits at the top of the strip until the next exercise's first tick. Notes, knee/lombar and ± série live in a Notas sheet behind one row. One `nextActive()` in `src/logic/` (tested) feeds auto-advance, the strip and the rest notification. Exercise photo is not on the workout screen (tap the title for it).
2. **Hoje keeps three status rows max** (coach · comida · costas, signed-out replaces coach, a back red flag goes on top). Body summary and food meters leave Today. The DayTypeRow lives on Comida only.
3. **Signed out does not block the start key** (deviation from plate-hero.md's `ENTRAR` state): workouts work offline.
4. **No red outside the body** (STYLE rule wins over two specs): profile key "sync failed" = ink ring (target-adaptations said alert ring); food over target = ink ring (well.md said caution LED).
5. **Stack screens draw their own header** (back key + kicker + title) instead of the native stack header, so the whole app has one header language.
6. **Treino has no orange**; approval's orange lives on Revisão do bloco, start's on Hoje.
7. **One-tap deletes become ConfirmKeys** where they weren't: `Tirar da rotina`, Corpo record delete.
8. **No haptics in the JS update** (research: RN `Vibration` ticks are the buzzy kind Android says to avoid); a no-op `tick()` hook waits for `expo-haptics`. STYLE now says the same. **Ask the owner:** put `expo-haptics` into the ~27 Dec APK so the dial has real detents on day one. Existing rest/hold vibrations unchanged.
9. **Library rows lie flat on the ground** with seams (no 200 shadows).
10. **New small shared parts**: `CycleTrack` (Treino hero), `TrendStrip` (Corpo), `Sheet`, `ProfileKey`, `WorkoutStrip`.
11. **Text grows to 200 %** (rows are `minHeight`). **The owner, 18 Dec: the hero weight and the rest timer grow with the phone's text size too, no cap.** The hero wraps (` KG × 8` to its own line), then fits the number to the screen width (never below `stat`), and pushes the set module down; the active row always prints the weight and scroll-follow keeps it visible. The rest time grows inside the RestBar (scrolling module), never in the strip. Still capped: data 1.5, stat 1.3, workout title 1.3, workout strip 1.5 (frame space).

## Critique loop 1: what changed (18 Dec)

| Fix | Where |
|---|---|
| C1 `A SEGUIR` really always visible: pinned WorkoutStrip (option B), dials and done key stay in the scroll | screen-03, [rest-bar.md](../../../branding/forma/patterns/components/rest-bar.md) |
| C2 bi-set focus drawn (layout B), round order, rest per round, warm-ups per section, `2 DE 6` counts the group once; strip now line ≠ A SEGUIR; `nextActive()` / `upNext()` in `src/logic/sequence.ts` with tests; scope.md amended | screen-03, set-module.md, [scope.md](../brief/scope.md) |
| C3 every workout target 56 dp: back key, `2 DE 6` key, `PULAR` key, NumberField −/+ (`size="workout"`), quiet links, sheet `Fechar` | screen-03, key.md, well.md, dial.md, STYLE, forma.yml |
| C4 one story: this INDEX, screen-03 redrawn, sequence = sheet everywhere, stale "above the fold" and workout photo-thumb mentions removed | screen-03, component-plan, micro-interactions, navigation |
| I1 `FEITO … corrigir` line during the rest; next done key white until it hides | screen-03 |
| I3 superset hop line and strip names at `type.heading` 21 | screen-03, rest-bar.md |
| I4 / M6 Hoje food row `Comida · faltam 820 kcal` + `1.680 / 2.500 KCAL`; label starts with the visible words | screen-02 |
| I5 workout surface budget: set module + one Notas row (notes, scores, ± série in a sheet); STYLE amended | screen-03, STYLE, forma.yml |
| I6 quiet links in ink with underline; signal ink only for the dial tick and meter "now" tick | key.md, STYLE, forma.yml |
| I7 hero overflow rule (unit drops to a second line) | screen-03, responsive |
| I8 Comida verdict LED in ink (one coloured part per module) | screen-06 |
| I9 back-check sheet over Hoje uses `scrimStrong` 0.5 | screen-02, screen-01, token-mapping |
| I10 gym-light check of Key / Module / Well moved into U3 | component-plan |
| A11y C1 KeyGroup selected = sunk + 2 dp ink bar | key.md, screens 02, 08, 10 |
| A11y C2 done = `#1A9558` face + Filled `check_circle`; pending = outline | set-module.md, key.md, STYLE, forma.yml, micro-interactions |
| A11y M1 input wells 1 dp `c.edge` `#75757A` | well.md, STYLE, forma.yml, token-mapping |
| A11y M2 ConfirmKey 8 s / 15 s with a screen reader, announced, icon-only variant swaps the row text; `Desfazer` 10 s | key.md, dial.md, screens 05, 08, 12 |
| A11y M3 font caps to 2.0, `minHeight` everywhere, KeyGroups wrap, stiffness `MIN` in the kicker | token-mapping, forma.yml, STYLE, responsive, screens 02, 08 |
| A11y M4 photo still by default, `INÍCIO / FIM` key, tap plays 2 cycles, no loop | well.md, screen-11, micro-interactions |
| A11y M5 live regions for results / errors / auto-advance | screen-01, screen-03, screen-08, screen-11 |
| Minor done: m2 coach tab sphere edge, m3 meter end cap + solid rest fill, m4 orange key sits on the module (not the well), m7 quiet underline, m8 reading order, m9 header roles and labels, m11 autofill, m12 number validation, m13 persistent field labels, m14 reduce motion list, m16 hold prep setting, m17 plate offset cap, m18 sheet focus | various |
| Polish done: no ✦ / ⚡ icons (`edit_note`, `play_arrow`), cycle said once on Hoje, workout kicker without `02`, Comida title `Comida`, Corpo 7-day average, Hoje preview capped at 6 rows, first auto-advance hint, `sheet-rise` + `scroll-to` named in the vocabulary | screens 02, 04, 06, 08, 12, STYLE |

### Deferred from loop 1 (status after loop 2)
- **I2 haptics**: still open, needs the owner's OK and Expo login for the ~27 Dec APK (recommendation recorded above).
- **Mid-set ≥ 28 dp**: now a defined list in STYLE ("Read mid-set"): every number ≥ 28; three 21 dp name lines (strip names, hop line, bi-set active-exercise line) checked on the Pixel.
- **Fold**: with 4+ rows the dials and rest keys are below the viewport and need a scroll; the viewport now ends at the strip (nothing under it) and scroll-follow works both ways.
- m5 / m6 closed in loop 2 (knob-led.md off ring 2 dp ink 3; day-type-row.md `c.edge` track). Polish 7: `type.timer` marked reserved/unused. Still open: m1 portrait only (documented exception) · m10 `LocaleSpan` (later APK) · Polish 10 (plate tick ring) · optional AAA ink tweaks.

## Critique loop 2: what changed (18 Dec)

| Fix | Where |
|---|---|
| **C1 blocker**: the active set row always prints its value (`90 KG × 10`, `type.data` ink) with a `S2 · NO DIAL` tag; `NO DIAL ↑` retired. Scroll-follow both ways (prefer hero + row, else the row; up and down); fold figures corrected (≈ 737 dp viewport; bi-set A2 S2 ≈ 1,000 dp; 2.0 + Largest case drawn) | screen-03, set-module.md, STYLE Dial, forma.yml dial |
| **N1**: strip is a flex sibling under the ScrollView; viewport ends at the strip; no measured padding | screen-03 "Screen frame", rest-bar.md, responsive.md, STYLE, forma.yml |
| **N2 / I5**: strip text cap 1.5, compact stacked layout above 1.3 (`1:24 · A SEGUIR`, name on its own full-width line, readout under it), max 25 % of the window; RestBar keys wrap to two rows (`PULAR` on top) at > 1.5 or < 360 dp; workout title cap 1.3, why line 2 lines | rest-bar.md, screen-03, responsive.md |
| **N3 / I2**: `FEITO` row moved into the strip (top row), stays until the next exercise's first tick; next done key white during that rest and orange at rest end, never moves | screen-03, rest-bar.md, set-module.md, micro-interactions |
| **I1**: bi-set rows all 56 in both sections, goal line in a fixed slot above the dials, equal section headers: no reflow on a hop | screen-03, set-module.md, STYLE Superset |
| **I3**: bi-set active-exercise line `Leg Curl · série 2 de 3` in `type.heading` (text-swap per hop) + `AGORA` on the active section header | screen-03, set-module.md, STYLE |
| **I4**: one "Read mid-set" list in STYLE and forma.yml (numbers ≥ 28, three 21 dp name lines) | STYLE, forma.yml, typography.md |
| **I6**: tab docs `hoje · treino · comida · coach · corpo`, no `mais` (profile key) | STYLE, forma.yml, tab-bar.md (`minHeight`), guidelines.html, typography.md, icon-system.md |
| **I7**: workout sheets stop at the strip's top (countdown stays visible) and repeat the rest in the kicker; one at a time; close before navigating; no auto-advance while open | screen-03, screen-01 Sheet, rest-bar.md, STYLE |
| Loop-1 I3 / M3 / I8 leftovers: done face `#1A9558` + Filled check in color-system.md, icon-system.md, guidelines.html; text-size caps in typography.md and token-mapping (11 dp chip retired); Comida hero has one yellow part (protein fill; kcal fill ink 3) | identity files, token-mapping.md, screen-06, component-plan |
| **The owner 18 Dec**: hero and rest timer grow with font scale, no cap; hero wraps / fits width / pushes content down; RestBar time 2.0 | STYLE, forma.yml, typography.md, token-mapping, rest-bar.md, responsive.md, screen-03 |
| Minor: N4 bi-set spoken labels, N5 global rest-end announcement, N6 now-line role/hint, N7 FEITO one button + one queued announcement + later correction via Sequência, N8 set value overflow, N9 stale docs, N10 Sequência labels and announce-after-focus, N12 caps in one place | screen-03, rest-bar.md, set-module.md, identity files |
| Polish: 1 last A SEGUIR scrolls to `Terminar treino` (`FIM DA SEQUÊNCIA`), 2 colour-dose note (Corpo blue + red allowed), 3 stale component-plan / micro-interactions lines, 4 bold bet 3 at 28 dp + BorderBeam "removed", 5 bi-set title `numberOfLines 2`, 7 first bi-set hint | screen-03, STYLE, forma.yml, shared/ |

### Deferred after loop 2
- **N11** ConfirmKey: confirm `AccessibilityInfo.getRecommendedTimeoutMillis` exists in RN 0.88 at build (U-kit); until then 15 s with a screen reader.
- **Polish 6** `+ Série` in the Notas sheet: watch on the Pixel; add a quiet `+ Série` under the active section's last row if it feels buried.
- **Polish 8 / I2** `expo-haptics` in the ~27 Dec APK: The owner's call.
- **m1** portrait only, **m10** `LocaleSpan`, **Polish 10** plate tick ring: unchanged.
- `palettes.json` / guidelines.html success ramp still list `#1FA463` as the ramp source (correct: it is the knob dome and ramp 500; the done face is `#1A9558`).
- Pixel checks: 21 dp name lines from the bench; strip compact at 2.0 + Largest; hero wrap at 2.0; sunlight / 30 % brightness for the done face and KeyGroup bar.

## Brand fidelity self-check (STYLE.md)

| Check | Result |
|---|---|
| Never: monospace, Plex in lowercase, `fontWeight`, text < 12 dp, Hanken Light < 20 | Respected: all labels `type.label` 12 caps, timestamps raised from 10 to 12, titles Light 38 only |
| Never: > 1 orange per screen; orange as decoration | One signal object per screen at most: Hoje hub, Workout active done key (or Terminar when all done), Exercício picker key, Bloco Aprovar, Perfil Entrar (signed out), back-check sheet Salvar; none on Treino, Comida, Coach, Corpo, Biblioteca, Rotina |
| Never: white on colour; colour as surface; red not about the body | Legends ink everywhere; colour only on knobs/LEDs/meter fills/done face; red only for back flags and night pain |
| Never: glow, blur, orb, gradients other than domes, borders between objects, nested cards, bounce | BorderBeam and orb removed; superset outline → ink 3 rail; editors inside modules are wells separated by seams |
| Never: Alert/confirm | ConfirmKey everywhere |
| Always: one hero + ≤ 3 surfaces | Counted per screen in each chunk (Coach stream noted as one repeated surface; Biblioteca list flat on the ground). Workout = hero + SetModule + one Notas row, per the amended STYLE budget; the strip is frame and the sequence/notes are sheets |
| Always: number first + one why line with the `subdirectory_arrow_right` icon | Hoje, Workout, Treino, Comida, Corpo, Rotina, Bloco |
| Always: ≥ 48 dp targets, 56 on the workout screen, dial tap-to-type | Yes, checked control by control on screen-03 after loop 1: back key `icon lg` 56, `≡ 2 DE 6` code key 56, done keys 56, `−15 S` / `PULAR` / `+15 S` 56, strip rows 56, FEITO line 56, Notas row 56, footer keys 56, `Apagar treino` quiet 56 hit area, sheet `Fechar` 56, NumberField −/+ 56 in the type-in and Notas sheets. Dials 120 / 96 with type-in sheet + adjustable a11y. (Before loop 1 this row said "Yes" while four controls were 48: corrected) |
| Always: haptic tick on press | Deferred by design until `expo-haptics` is in an APK; STYLE and forma.yml amended to match |
| Bold bet 1 white on white | Every screen (frame: ground/object/well/seam only) |
| Bold bet 2 colour as parts | Orange hub (Hoje), green done face `#1A9558` + filled check (Workout), yellow knob + fills (Comida), blue back dial + LED (Corpo / sheet), red LED (back flags) |
| Bold bet 3 two textures of type | Plex hero/stat numbers on Workout, Comida, Corpo, Treino; Hanken titles and coach text |
| Bold bet 4 pre-rendered white objects | Plate on Hoje (code-drawn until the render exists); photos recessed in PhotoWells; dumbbell/bowl/disc renders not in scope |
| Bold bet 5 real controls | Plate hub = start key; weight/reps dials (`FIG. 2/3`); back dial |
| Bold bet 6 coach sphere | Tab, Hoje row, Coach header/empty/busy, Treino proposal row, workout summary, block review |
| Effects vocabulary only | key-sink, knob-dome, dial-turn, face-fill, led-on, light-turn, text-swap, cross-fade, meter-fill, sheet-rise, scroll-to (last two added to STYLE in loop 1; see micro-interactions) |
| Dials: variance 5 / motion 3 / density 3 | Single column, FIG. captions and kickers; physical motion only; ≤ 3 status rows, meters only on Comida |

## Related
- Brief: [../brief/scope.md](../brief/scope.md), [../brief/target-adaptations.md](../brief/target-adaptations.md)
- Research: [../research/recommendations.md](../research/recommendations.md)
- Brand components: `../../../branding/forma/patterns/components/`
