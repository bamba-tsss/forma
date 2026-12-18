# Screen 03 · Workout
> Phase: design (revised after critique loop 2) | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/workout/[id].tsx` (524 lines → screen + `SetModule.tsx`, `RestBar.tsx`, `Dial.tsx`, `WorkoutStrip.tsx`) + new pure logic `src/logic/sequence.ts` · Unit U6 · **Highest regression risk: parity checklist at the end**
> Specs: [set-module.md](../../../branding/forma/patterns/components/set-module.md) · [dial.md](../../../branding/forma/patterns/components/dial.md) · [rest-bar.md](../../../branding/forma/patterns/components/rest-bar.md) (RestBar + WorkoutStrip) · [key.md](../../../branding/forma/patterns/components/key.md) · [well.md](../../../branding/forma/patterns/components/well.md) · [knob-led.md](../../../branding/forma/patterns/components/knob-led.md) · research: [ux-patterns §1–6](../research/ux-patterns.md)

## Purpose
Log every set with as little thought as possible: the pre-filled set is the hero number, one press on the orange done key logs it and starts the rest. The dial is the exception path for a different number. **The weight to load is always on screen**: in the hero and in the active set row.

## Flow position
Hoje (`COMEÇAR` / `CONTINUAR`) → **Workout** → (finish) Workout summary (same route) → `dismissTo('/')`. Side trips: `exercise/[id]`, `exercises?pickFor=<id>` (add exercise, returns here). Sheets on this screen: Sequência, Notas, type-in.

## Structure (the owner's decisions, binding)
- **Focus** = one exercise, or one superset group (bi-set), at a time. It owns the hero number and the SetModule.
- **Auto-advance**: when every working set of the focused exercise/group is done, focus moves to the next exercise/group with pending sets, straight away. The finished one stays correctable through the `FEITO` row in the strip (below) and, later, from the Sequência sheet.
- **Bottom = option B, the thin strip** (`WorkoutStrip`). It holds only: the `FEITO` row (right after an exercise ends), the "now" line (the rest countdown, or in a superset between A1 and A2 `SEM DESCANSO · emende em Hip Thrust`) and `A SEGUIR · {next} ›`. The dials and the orange done key stay **inside the scrolling SetModule** (the fixed console, alternative A, was rejected).
- **The full sequence and the notes open as bottom sheets** (`Sheet`), from `A SEGUIR` and from the header's `2 DE 6` key. No SequenceModule on the page.
- **One "next" brain**: `nextActive()` / `upNext()` in `src/logic/sequence.ts` (pure, tested) drive auto-advance, the strip, `A SEGUIR`, and the lock-screen rest notification (replaces the local `nextUp()` in `workout/[id].tsx`).
- **Text size (the owner, 18 Dec): the hero weight and the rest timer grow with the phone's font scale, no cap.** They wrap and push content down instead (rules in "Hero number" and "Large text" below).

## Screen frame (loop 2, fix N1)
```
<View style={{ flex: 1 }}>                         ← column, ground
  <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>…page…</ScrollView>
  <WorkoutStrip />                                  ← normal sibling: NOT position absolute
  {sheet && <WorkoutSheet />}                       ← in-screen overlay over the ScrollView area only (bottom = strip top)
</View>
```
The scroll viewport ends at the strip's top edge. Nothing (a dial, `PULAR`, a Notas row, the footer, a focus ring) can be scrolled under the strip: TalkBack, keyboard and Switch Access focus scroll into the visible area by default. No measured `paddingBottom`, no `onLayout` plumbing.

## Layout A · single exercise, mid-session (412 × 915, font scale 1.0)

```
 [ ← ]                                          [ ≡ 2 DE 6 ]   ← back: Key icon lg 56 · sequence: Key code lg 56 → Sequência sheet
 TREINO · CICLO 2/4 · 24 MIN                                    ← kicker type.label ink 2 (elapsed updates each minute)
 Romanian Deadlift  ›                                           ← type.title (cap 1.3, numberOfLines 2), tap → exercise/[id]
 S2 DE 3 · NO DIAL                                              ← type.label ink
 72,5 KG × 8                                                    ← type.hero 90 (KG × 8 in type.data); grows with font scale, wraps (below)
 ↳ +2,5 kg: bateu 3×8 na última                                 ← why line (max 2 lines)
 ┌ SetModule ──────────────────────────────────────────────┐
 │ AQUECIMENTO · NÃO CONTA NA PROGRESSÃO                     │
 │ W1   40 KG × 8                                   [ ◯✓ ]  │ ← done warm-up: green face, FILLED check_circle
 │ ───────────────────────────────────────────────────────  │
 │ S1   72,5 KG × 8                                 [■●✓]   │ ← done: face #1A9558, check_circle FILLED, value ink
 │ ▐S2 · NO DIAL           ▌                                 │ ← active: tag line type.label ink
 │ ▐72,5 KG × 8            ▌                        [▲○✓]   │ ← active value ALWAYS printed (type.data ink); ORANGE key on the module
 │      ○ Meta 8 · última vez 70 kg × 8                     │
 │ S3   72,5 KG × 8                                 [ ○✓ ]  │ ← pending: white face, outline check_circle, value ink 3
 │ ───────────────────────────────────────────────────────  │
 │ NO DIAL · S2                                              │ ← type.label ink: which set the dials edit
 │      ( weight dial 120 )        ( reps dial 96 )          │
 │  FIG. 2 · PESO · GIRE OU TOQUE    FIG. 3 · REPS           │
 │ ───────────────────────────────────────────────────────  │
 │ DESCANSO                                        1:30     │ ← RestBar (full track lives here; time grows to 2.0)
 │ [▓▓▓▓▓▓▓▓▓▓▓▓|▓▓▓▓|░░░░|░░░░|░░░]                       │
 │ [ −15 S ]        [ PULAR ]        [ +15 S ]              │ ← code keys lg 56, only while running (2 rows at large text)
 └──────────────────────────────────────────────────────────┘
 [ ○ Joelho: pare se doer > 3 · notas, dor, séries      › ]   ← NotesRow 56 (white key row) → Notas sheet
 [ + Adicionar exercício ]                                      ← white key lg, full width
 [ Terminar treino ]                                            ← ConfirmKey lg (signal once every set is done)
   Apagar treino                                                ← ConfirmKey quiet (ink, underlined, 56 hit area)
 (24)                                                           ← viewport ends here
═══════════════════════ WorkoutStrip (flex sibling, c.object, 1 dp seam on top) ═══════════════
 DESCANSO                                              1:24    ← now line, 56 (only while something runs); tap → scroll to RestBar
 ──────────────────────────────────────────────────────────
 A SEGUIR                                                       ← type.label ink 2
 Bi-set A · Leg Curl → Hip Thrust          3 RODADAS        ›   ← type.heading ink (2 lines max) + readout type.label ink; 56 row → Sequência sheet
 insets.bottom
```

Surface count: header keys + title/hero number (hero) + SetModule + NotesRow (one 56 dp row) = within STYLE's workout budget. The strip is frame. One orange: the active done key, or `Terminar treino` when no pending set is left; never both.

### Fold figures (412 × 915, font scale 1.0)
- **Viewport** = 915 − status bar and top pad (≈ 40) − strip (114 with the now line + 24 gesture inset) ≈ **737 dp** visible (≈ 793 with A SEGUIR only; ≈ 681 while the FEITO row also shows).
- Layout A (1 warm-up + 3 sets): header to why line ≈ 300 dp; the active row's done key at ≈ 520–600 dp: visible without scrolling. Dials and RestBar keys are below the viewport and reached by scrolling.
- **Bi-set (layout B), A2 · S2 active**: content top → A2 S2 bottom ≈ 1,000 dp. Scroll-follow brings the row up; the hero (≈ 230–330 dp) leaves the top. That is fine: the active row prints `90 KG × 10` and its tag reads `A2 · S2 · NO DIAL`, and the A2 section header (`A2 · Hip Thrust · AGORA`) sits just above it.
- **Font scale 2.0, bi-set, 4 sets each, Display size Largest**: hero `90` grows to the width limit and wraps (`90` / `KG × 10`, ≈ 260 dp), title capped 1.3, strip compact ≈ 204 dp + inset. The viewport is ≈ 500 dp: hero and active row do not fit together, so scroll-follow keeps the **row** (value + done key) and the dials label in view. Nothing the owner needs is only in the hero.

### Scroll-follow (fix C1, both directions)
Run after: a tick, a hop, auto-advance, a row tap, a FEITO correction, a sheet closing, the strip changing height, a font-scale change. Never while a finger is down, a dial is being dragged, or a sheet is open (it re-runs on close).
1. Measure the active row (tag line + value + done key; single exercise: + goal line) in viewport coordinates. `top` limit = viewport top + 8; `bottom` limit = viewport bottom (the strip's top) − 24.
2. **Prefer hero + row together**: if (row bottom − hero top) ≤ viewport height − 32, scroll the minimum that shows both (hero top ≥ top limit, row bottom ≤ bottom limit).
3. Otherwise **the row wins**: if the row's bottom is under the bottom limit, scroll down so it ends there; if its top is above the top limit, **scroll up** so it starts 24 dp below the viewport top.
4. Auto-advance to a new exercise/group: scroll to the top of the page (new title + hero), then apply 2–3 for its first pending row.
5. `scroll-to`, 250 ms smoothOut; instant with reduce motion. It moves the view only, never accessibility focus.

## Layout B · superset focused (bi-set A, Leg Curl + Hip Thrust, 3 sets each, round 2)

```
 [ ← ]                                          [ ≡ 3 DE 6 ]
 TREINO · CICLO 2/4 · 31 MIN
 BI-SET A · RODADA 2 DE 3                                       ← type.label ink (round = one set of each exercise)
 Leg Curl → Hip Thrust                                          ← type.title, numberOfLines 2 (wraps on most pairs at 38 dp): Text · arrow_forward 24 ink 2 · Text
 Leg Curl · série 2 de 3                                        ← ACTIVE-EXERCISE LINE, type.heading 21 ink, text-swap on each hop (fix I3)
 40 KG × 12                                                     ← type.hero: active set of the ACTIVE exercise
 ↳ mesmo peso: faltou 1 rep na última                           ← why line of the active exercise
 ┌ SetModule ──────────────────────────────────────────────┐
 │▌A1 · Leg Curl · AGORA  ›                                  │ ← section header: code type.label + name type.heading + AGORA (active section only); tap name → exercise/[id]
 │▌S1   40 KG × 12                                  [■●✓]   │ ← every row minHeight 56 in BOTH sections (fix I1)
 │▌▐A1 · S2 · NO DIAL ▌                                      │
 │▌▐40 KG × 12        ▌                             [▲○✓]   │ ← the one orange; value always printed
 │▌S3   40 KG × 12                                  [ ○✓ ]  │
 │▌──────────────────────────────────────────────────────── │
 │▌A2 · Hip Thrust  ›                                        │ ← same header height, no AGORA
 │▌AQUECIMENTO                                               │ ← warm-ups at the top of their own exercise's section
 │▌W1   60 KG × 10                                  [■●✓]   │
 │▌S1   90 KG × 10                                  [■●✓]   │
 │▌S2   90 KG × 10                                  [ ○✓ ]  │
 │▌S3   90 KG × 10                                  [ ○✓ ]  │
 │ ───────────────────────────────────────────────────────  │  ← rail (2 dp c.ink3, left inside edge) ends with the sections
 │ NO DIAL · A1 · S2                                         │ ← one pair of dials below both sections, edits the active row
 │ ○ Meta 12 · última vez 40 kg × 11                         │ ← bi-set goal line: FIXED SLOT here, never under a row
 │      ( weight dial 120 )        ( reps dial 96 )          │
 │  FIG. 2 · PESO · GIRE OU TOQUE    FIG. 3 · REPS           │
 │ ───────────────────────────────────────────────────────  │
 │ DESCANSO · DEPOIS DE CADA RODADA                1:30     │ ← RestBar idle (ink 3 time)
 └──────────────────────────────────────────────────────────┘
 [ Notas, dor e séries · Leg Curl, Hip Thrust          › ]
 …footer as layout A…
═══════════════════════ WorkoutStrip ═══════════════════════
 (now line hidden: nothing running, the owner is doing A1 S2)
 A SEGUIR · DEPOIS DO BI-SET                                    ← kicker names the boundary
 Back Extension                            3 × 12           ›
 insets.bottom
```

**Stable height on a hop (fix I1):** every row in both sections is `minHeight` 56; the active row's tag line fits inside the same 56; the goal line lives in the fixed slot above the dials; section headers are the same height with or without `AGORA`. A hop A1 ↔ A2 changes styles (well, orange key, `AGORA`, the active-exercise line's text), never a height. At font scale > 1.3 every row puts its code above the value, so rows stay equal there too.

**First bi-set (once):** one `type.small` line under the why line the first time a bi-set is focused: `Rodadas: Leg Curl e Hip Thrust em sequência, descanso no fim` (kv `seen_biset`).

### The superset sequence (what `nextActive()` produces)

| The owner ticks | Focus moves to | Strip now line | Active-exercise line / hero label |
|---|---|---|---|
| A1 · W (warm-ups, in section order: A1's, then A2's) | next warm-up | `DESCANSO 0:60` (warm-up rest, `WARMUP_REST_S`) | `Hip Thrust · aquecimento 1 de 1` |
| A1 · S2 | A2 · S2 | **`SEM DESCANSO · emende em Hip Thrust`** (stays until A2 · S2 is ticked) | `Hip Thrust · série 2 de 3` |
| A2 · S2 (end of round 2) | A1 · S3, kicker `RODADA 3 DE 3` | **`DESCANSO 1:24`** counting down (round rest) | `Leg Curl · série 3 de 3` |
| A2 · S3 (group done) | auto-advance to Back Extension; `FEITO` row appears in the strip | `DESCANSO 1:30` | (single exercise: `S1 DE 3`) |

- **Strip now line vs A SEGUIR never disagree**: the now line answers "what do I do now" (rest, or the hop inside the group); `A SEGUIR` answers "which exercise comes after this exercise/group" (`upNext()`), kicker `A SEGUIR · DEPOIS DO BI-SET` while a group is focused.
- Unequal set counts (A1 has 4 sets, A2 has 3): round 4 is A1 only; rest after it = round rest.
- `3 DE 6` counts the bi-set as **one** position.
- Tapping any row (either section) makes it active: hero, active-exercise line, `AGORA` and the `NO DIAL · A2 · S3` line move with it.

## The `FEITO` row (fixes I2 / N3: in the strip, never moves the page)
After the last working set of the focused exercise/group, focus advances at once and a `FEITO` row appears **at the top of the strip** (not above the hero):

```
═══════════════════════ WorkoutStrip ═══════════════════════
 ○ FEITO · S3 · Romanian Deadlift · 72,5 × 8          corrigir   ← flat row 56: LED 2 dp ink 3 ring · type.label ink · type.small ink 2 · quiet text
 ──────────────────────────────────────────────────────────
 DESCANSO                                              1:30
 ──────────────────────────────────────────────────────────
 A SEGUIR · …
```
- It stays until the **first tick of the next exercise** (or a tap). It does not hide when the rest ends, so nothing changes at the moment the owner looks up to start the next set. Superset: `FEITO · A2 S3 · Hip Thrust · 90 × 10`.
- Because it is in the strip, the page never shifts: the viewport only gets 56 dp shorter at its bottom edge; scroll-follow re-checks the active row.
- **Done key**: during the rest that follows an auto-advance the next exercise's done key is **white** (an early tap can't look like "press this next"); it turns orange when that rest ends or is skipped. That colour change is independent of the FEITO row, and the key never moves. The white key still works.
- The **whole row is one button** (no nested Pressable). Tap → focus goes back to that exercise with that row active (dials edit it); the row hides; auto-advance runs again on the next tick there.
- Later corrections: the Sequência sheet's done rows (`Bike, concluído`) refocus that exercise the same way (the WCAG 2.2.1 alternative to the auto-hide).
- At strip compact size the row is one line, `FEITO · S3 · corrigir`. If the strip would pass 25 % of the window, the row moves to the top of the Sequência sheet (`Corrigir: S3 · Romanian Deadlift`).

## WorkoutStrip (`src/ui/WorkoutStrip.tsx`, spec in [rest-bar.md](../../../branding/forma/patterns/components/rest-bar.md#workoutstrip))

| Part | Spec |
|---|---|
| Frame | flex sibling under the ScrollView (see "Screen frame"); `c.object`, 1 dp `c.seam` on top, no shadow; padding X 24, bottom `insets.bottom` |
| FEITO row (56, after an exercise ends) | above; whole row one button |
| Now line (56, only when something runs) | rest: `DESCANSO` `type.label` ink 2 left + `1:24` `type.data` ink right · rest ended: `DESCANSO ACABOU` + `0:00` · hold: `SEGURE` + `0:32` (prep: `POSICIONE-SE` + `0:05`) · superset hop: `SEM DESCANSO` `type.label` ink 2 + `emende em Hip Thrust` `type.heading` ink. Tap → scroll the RestBar (±15 s, Pular) into view; the hop line has no action |
| A SEGUIR row (56, always) | kicker `A SEGUIR` (`· DEPOIS DO BI-SET` when a group is focused) `type.label` ink 2 over the name in `type.heading` ink (up to 2 lines), readout `3 × 12` / `3 RODADAS` `type.label` ink right, `chevron_right` 20 ink 2. Tap → Sequência sheet. **Last position**: kicker `A SEGUIR · FIM DA SEQUÊNCIA`, name `Terminar treino`; tap → `scroll-to` the `Terminar treino` key (it does not finish) |
| Large text (fix N2) | strip text `maxFontSizeMultiplier` 1.5. Above 1.3 the **compact stacked layout**: `1:24 · A SEGUIR` kicker (now line folded in), the next name **alone on a full-width line** (up to 2 lines, never ellipsised below 2), readout on the line under it; FEITO one line. **Max height 25 % of the window** (≈ 229 dp on 915, ≈ 204 at 2.0 measured). Over it: FEITO moves to the Sequência sheet, then the readout drops. The −15 S / PULAR / +15 S keys are never in the strip: they stay in the RestBar and wrap to two rows there (`PULAR` full width on top) at scale > 1.5 or width < 360 |
| Colour | none. No orange, no green: it reports, it is not a key to press next |
| A11y | region after the page in reading order and outside any sheet's hidden subtree (stays readable while a sheet is open). Now line role `button`, hint `Mostra o cronômetro e os botões de descanso`, label `Descanso, 1 minuto e 24 segundos` updated only at 30 s / 10 s / end (live announcements as RestBar); A SEGUIR `button`, `A seguir, depois do bi-set: Back Extension, 3 séries de 12. Ver sequência`; FEITO `Feito: série 3 de Romanian Deadlift, 72,5 quilos vezes 8. Corrigir` |

## Sheets on this screen (fix I7, and the rest stays visible)
- **Placement**: workout sheets are an in-screen overlay inside the column, over the ScrollView area only: the sheet's bottom edge sits on the strip's top seam, the scrim covers the page above, the **strip stays visible and live**, so the rest countdown is always on screen. (Not RN `Modal`, which would cover the strip.) Android back closes the sheet (`BackHandler`). The ScrollView gets `importantForAccessibility="no-hide-descendants"` while a sheet is open; the strip does not.
- **Kicker repeats a running rest**: `SEQUÊNCIA · 2 DE 6 · DESCANSO 1:24`, `NOTAS · LEG CURL · DESCANSO 1:24`, `PESO DA SÉRIE 2 · DESCANSO 1:24` (for TalkBack, and in case the strip is short of room).
- **One sheet at a time**: opening one closes any other (A SEGUIR in the strip while Notas is open swaps to Sequência).
- **Close before navigating**: `+ Adicionar exercício` in Sequência closes the sheet, then pushes.
- **No auto-advance while a sheet is open**: `nextActive()` re-runs on close (e.g. after Notas `− Série` removed the last pending set), then scroll-follow.
- Strip now line tapped while a sheet is open: closes the sheet and scrolls to the RestBar.
- Rest end while a sheet is open: `AccessibilityInfo.announceForAccessibility('Descanso acabou')` (global), plus chime and vibration as today.

## Sequência sheet
`Sheet` kicker `SEQUÊNCIA · 2 DE 6`, opened by the `≡ 2 DE 6` header key or the A SEGUIR row:

```
 SEQUÊNCIA · 2 DE 6 · DESCANSO 1:24                  [ × ]
 Corrigir: S3 · Romanian Deadlift                         ← only when the FEITO row overflowed the strip
 ●  Bike                                         1/1     ← LED setGreenMark: all done
 ◎  Romanian Deadlift                 AGORA      1/3     ← 2 dp ink ring: some done; AGORA label
 ▌○ Bi-set A · Leg Curl → Hip Thrust             0/6     ← one position, rail + both names
 ○  Back Extension                               0/3     ← 2 dp ink 3 ring: none
 ○  Plank                                        0/3
 ○  Calf Raise                                   0/4
 [ + Adicionar exercício ]
```
Rows min 56. Tap a row → focus that exercise/group, sheet closes, page scrolls to the top. Tapping `AGORA` just closes. Labels: `Bike, concluído, 1 de 1`, `Romanian Deadlift, em andamento, 1 de 3 séries. Ir para este exercício`, `Plank, não iniciado, 0 de 3`, `Bi-set A, Leg Curl e Hip Thrust, não iniciado, 0 de 6`. Focus goes to the sheet title on open and back to the opener on close (`setAccessibilityFocus`); after a row pick, announce `Agora: Back Extension, série 1 de 3` **after** focus has returned (else the focus move cuts it), and move focus to the page title if the opener's label changed.

## Notas sheet
`NotesRow` on the page: a 56 dp white key row; line = the first coach flag if any (`○ Joelho: pare se doer > 3`, ink 3 ring LED) else `Notas, dor e séries`; readout = the score if set (`JOELHO 2`). Tap → `Sheet` kicker `NOTAS · ROMANIAN DEADLIFT` (superset: one section per exercise):
- coach `flags` as LedLabels (ink 3 ring), `item.note` in `type.small`;
- knee/lombar as NumberField 0–10 (empty = `—`, labelled `JOELHO · DOR 0–10` / `LOMBAR · DOR 0–10`), **−/+ keys 56**;
- note Field (persistent label `NOTA`, placeholder `como foi, ajuste da máquina…`; saves on end editing/blur, as today);
- `− Série` / `+ Série` white keys lg 56 (removing a done set soft-deletes, as today).

## Components and rules

| Part | Spec |
|---|---|
| Header | back `Key icon lg` 56 (`Voltar`); right `Key code lg` 56 `≡ 2 DE 6` (icon `format_list_numbered` 20 + legend), label `Ver sequência, exercício 2 de 6`. Kicker `TREINO · CICLO c/C · 24 MIN` (no cycle part without a block); the elapsed time is text, not a key |
| Title | single: exercise name `type.title` (`maxFontSizeMultiplier` 1.3 on this screen), `numberOfLines 2`, + `chevron_right` 20, Pressable 56 min → `exercise/[id]`. Warm-up exercises (tag `warmup`) get `AQUECIMENTO` as the line above. Superset: `Leg Curl → Hip Thrust` (two Texts + `arrow_forward` icon), `numberOfLines 2`, not pressable; each section name is the link. Drawn two-line case at 360 dp: `Leg Curl →` / `Hip Thrust` |
| Active-exercise line (bi-set only) | `type.heading` ink, `Leg Curl · série 2 de 3`, text-swap 150 ms on each hop; label `Agora: Leg Curl, série 2 de 3` |
| Position label | single `S2 DE 3 · NO DIAL` / `W1 DE 2 · NO DIAL`; superset kicker `BI-SET A · RODADA 2 DE 3` above the title (the exercise is named by the active-exercise line) |
| Hero number | active row value: `72,5` `type.hero` + ` KG × 8` `type.data`; bodyweight `× 12` + `PESO CORPORAL`; hold `45 S`. `< 760 dp` tall → `type.stat`. **Grows with font scale, no cap** (the owner). **Wrap rules**: (1) if the one-line width exceeds the content width, ` KG × 8` drops to its own line; (2) if the number alone is wider than the content width (`102,5` past ≈ 1.5, `72,5` past ≈ 1.7 at 364 dp), it is drawn at the largest size that fits (measured, never below `type.stat`): the limit is the screen, not a cap; (3) it takes the height it needs and pushes the set module down. Safe because the active row always prints the weight and scroll-follow keeps the row visible |
| Why line | `suggestion.reason`, max 2 lines, `subdirectory_arrow_right` 16 ink 2 |
| First auto-advance (once) | `type.small` line under the why line: `Próximo exercício · a sequência fica em A SEGUIR` (kv `seen_autoadvance`) |
| SetModule | per set-module.md: single rows `minHeight` 68, bi-set rows 56 in both sections; done keys 56 (`done` variant; `timer` icon for holds); goal line with LED (`setGreenMark` when hit, 2 dp ink 3 ring otherwise): under the active row (single) or in the fixed slot above the dials (bi-set) |
| Active row (fix C1) | well (`c.well` + `depth.well`, radius 14) behind the tag line + value; tag `S2 · NO DIAL` (bi-set `A1 · S2 · NO DIAL`) `type.label` ink over the value `72,5 KG × 8` in `type.data` **ink**. Never only a pointer: `NO DIAL ↑` is retired. The well stops 8 dp before the done key, so the orange key sits on the module (accepted 2.91:1 pair, identified by its icon and shadow) |
| Set value overflow | at `data` 1.5 with a 3-digit weight (`102,5 KG × 12` ≈ 273 dp + 64 for the key) ` KG × 12` drops to a second line; the done key stays beside the value |
| Done key states | pending/active = `check_circle` **outline** (300Light) ink; done = face `#1A9558` + `check_circle` **Filled** ink. State never depends on colour alone |
| Dials | `NO DIAL · S2` (superset `NO DIAL · A1 · S2`) label above. Weight (120, `step_kg`, ±8 window) + reps (96, ±6); hold set: one reps-geometry dial stepping 5 s, `FIG. 3 · SEGUNDOS`; bodyweight: reps dial only, centred. Edit the active row; commit on release |
| RestBar | per rest-bar.md; idle shows the rest in ink 3 (superset kicker `DESCANSO · DEPOIS DE CADA RODADA`); running counts down from `restEnd`; time `type.data` grows to 2.0 (moves under the label above 1.5); `−15 S` · `PULAR` · `+15 S` as three `code lg` 56 keys, two rows at scale > 1.5 or width < 360 |
| Hold in the RestBar slot | `POSICIONE-SE 0:05` → `SEGURE 0:45` on the same track (prep length = Perfil setting, default 5 s, options 5/10/15); keys `Cancelar` (white lg) and `Feito` (white lg 56). Chime + vibration at zero as today, set ticked with the held seconds |
| Footer | `Adicionar exercício` white lg → `exercises?pickFor=<id>`; `Terminar treino` ConfirmKey lg (`Toque de novo para terminar`), `signal` only when no pending set remains; `Apagar treino` ConfirmKey quiet, ink + underline, 56 hit area (`Toque de novo para apagar, nada é salvo`) |

### Row tap vs done key
Tapping a row (anywhere but its done key) makes it active: dials and hero jump to it. The done key has its own 56 dp area with an 8 dp gap; the row's tap area (and the active well) stops 8 dp before the key.

### Ticking the active set
Face fills `#1A9558` and the icon swaps to Filled (250 ms) → goal LED on → `nextActive()` → rest starts (`scheduleRestEnd(end, describeNext(...))`) or the hop line shows → next row becomes active, hero text-swaps → **one queued announcement** (separate `announceForAccessibility` calls cancel each other): `Série 2 feita. Descanso 1 minuto e 30.`; superset hop: `Série 2 feita. Sem descanso: emende em Hip Thrust, série 2.`; auto-advance: `Série 3 feita. Exercício concluído. Agora: Back Extension, série 1 de 3. Feito: Romanian Deadlift, corrigir no rodapé. Descanso 1 minuto e 30.` → scroll-follow.

## `src/logic/sequence.ts` (new pure module, with `sequence.test.ts`)
The one source of "what's next". Scope amendment recorded in [scope.md](../brief/scope.md).

```ts
export type SeqBlock = {
  superset: number | null;   // same non-null number on consecutive blocks = one group
  rest_s: number;            // item rest
  warm: boolean[];           // done flags of warm-up sets
  lines: boolean[];          // done flags of working sets
};
export type SetRef = { block: number; set: number; warm: boolean };
export type Next = {
  next: SetRef | null;       // null = nothing pending anywhere → finish
  rest_s: number;            // rest to run now (0 = hop straight on)
  hop: boolean;              // true when next is the following exercise of the same round in the same group
  leftGroup: boolean;        // true when focus leaves the current exercise/group (auto-advance)
};
export function groupOf(blocks: SeqBlock[], b: number): number[];        // block indexes of b's group (or [b])
export function nextActive(blocks: SeqBlock[], done: SetRef): Next;     // after ticking `done`
export function upNext(blocks: SeqBlock[], focus: number): number | null; // A SEGUIR: first block of the next group with pending working sets
export function describeNext(n: Next, names: string[]): string;          // pt-BR, for the rest notification: "Hip Thrust, série 2"
```
Rules: (1) inside a group, warm-ups first (block order, each in order), then working sets in **rounds** (set i of each block in order, skipping done and missing sets); (2) the next step is the first pending one in that order inside the focused group, else the first pending set of the next group (forward), else the first pending group before it (wrap, for skipped exercises), else `null`; (3) rest: warm-up → `WARMUP_REST_S`; hop inside a round → 0; end of a round or single exercise → round rest = `max(rest_s)` over the group (singles: `rest_s`); (4) unticking never moves focus.
Tests: single S1 → S2 with rest; last set → next block, `leftGroup`; warm-ups before working sets; bi-set A1 S1 → A2 S1 `hop`, rest 0; A2 S1 → A1 S2 with round rest; unequal set counts; out-of-order ticks (S3 before S2 → next is S2); all done → `null`; wrap to a skipped earlier exercise; `upNext` skips groups with only done sets and counts a group as one; `describeNext` strings.
It does not touch progression, sync or the coach function (not copied into `supabase/functions/coach/logic/`).

## Type-in sheet (dial tap)
`Sheet` kicker `PESO DA SÉRIE 2` (superset `PESO · LEG CURL · SÉRIE 2`; or `REPS DA SÉRIE 2`; `· DESCANSO 1:24` appended while a rest runs): NumberField large (value `type.data`, unit label, **−/+ keys 56**), `decimal-pad`, prefilled + selected, comma accepted, invalid text → `Digite um número, ex.: 72,5` (ink, polite live) and no save; keys `Usar 75 kg` (white lg, full width) and `Cancelar` (white lg). Focus on the field; on close focus returns to the dial.

## Workout summary (same route, `summary || ended_at`)
```
 [ ← ]
 TREINO · CONCLUÍDO
 Lower A - Hinge
 18  SÉRIES · 12.450 KG · 58 MIN          ← type.stat 50 for 18, rest type.label ink
 ↳ +3 de aquecimento · pulados: Back Extension
 ┌ Module ───────────────────────────────┐
 │ (◯48) COACH                            │ ← sphere turns while askWorkoutComment runs
 │ Markdown comment                       │
 │ ● JÁ AJUSTEI · Rows 75 kg na próxima   │ ← renderLines outcomes as LedLabels (polite live region)
 │ ○ ANOTEI PARA O COACH NO COMPUTADOR    │
 └────────────────────────────────────────┘
 [ Voltar para hoje ]                     ← white key lg → dismissTo('/')
```
No strip on the summary. Busy: ThinkingStates (`Lendo sua sessão…`, first line announced only). Error: ink line (`alert` role, assertive) + `Perguntar ao coach` white key. No orange on the summary (nothing is "next").

## States

| State | What shows |
|---|---|
| Default | layout A / B |
| Loading (`workout` null) | ground only with the header row (back key), no strip, no spinner (local read is fast) |
| Empty (ad-hoc workout, no exercises) | hero area: `Nenhum exercício ainda.` + `Adicionar exercício` as the screen's signal key; strip shows `A SEGUIR · Adicionar exercício` |
| Error (workout row missing) | header + `Este treino não existe mais.` + `Voltar para hoje`; no strip |
| Rest running / ended | RestBar states + strip now line (`DESCANSO 1:24` / `DESCANSO ACABOU 0:00`), alarm as today |
| Superset hop | strip now line `SEM DESCANSO · emende em Hip Thrust`; no rest scheduled |
| Just finished an exercise | `FEITO … corrigir` row at the top of the strip until the next exercise's first tick; next done key white until the rest ends |
| Sheet open | sheet above the strip; strip (countdown) still visible; kicker repeats the rest; no auto-advance |
| Hold prep / hold | RestBar slot as above + strip now line `POSICIONE-SE` / `SEGURE` |
| All sets done | Terminar becomes signal; strip `A SEGUIR · FIM DA SEQUÊNCIA · Terminar treino` (tap scrolls to it); hero shows the last set (done) with label `TUDO FEITO` |
| Font scale > 1.3 | strip compact; rows put the code above the value; title capped 1.3; hero grows and wraps |
| Deload | why lines already say it; kicker unchanged |

## Interactions
key-sink on every key; dial-turn (6 dp dead zone, vertical or angular, ScrollView locked while dragging, commit on release, long-press reset with `Desfazer` shown until the next dial interaction or 10 s); face-fill + led-on on done; text-swap on the hero, title and active-exercise line; meter-fill on the rest track; `sheet-rise` for the three sheets; `scroll-to` for scroll-follow (up or down), the now-line tap and the last A SEGUIR. No haptics until `expo-haptics` is in an APK (see micro-interactions); existing `Vibration` calls unchanged.

## Accessibility
Reading order: back → sequence key (`Ver sequência, exercício 2 de 6`) → kicker (`Treino, ciclo 2 de 4, 24 minutos`) → title (header; superset `Bi-set A: Leg Curl, depois Hip Thrust. Rodada 2 de 3`) → active-exercise line (bi-set) + why line → hero (`Série 2 de 3, 72,5 quilos, 8 repetições`; superset `Leg Curl, série 2 de 3, 40 quilos, 12 repetições`; `NO DIAL` not read) → rows (`Série 2, 72,5 quilos, 8 repetições, atual. Meta 8, última vez 70 quilos vezes 8`; bi-set rows prefixed with the exercise) and done keys (`checkbox`, `Marcar série 2 como feita`, `checked`) → dials (`adjustable`; bi-set names include the exercise: `Peso, Leg Curl, série 2`) → RestBar → NotesRow → footer → strip (FEITO, now line, A SEGUIR). Announcements as in "Ticking the active set", queued as one message; rest end also via global `announceForAccessibility`. No automatic **a11y** focus moves after a tick (scroll-follow moves the view only). Every target on this screen is ≥ 56 dp. Rest fill is decorative (the number carries it). Text grows to 200 %: `minHeight` rows; hero and rest time grow uncapped (wrap rules above); data 1.5, stat 1.3, title 1.3, strip 1.5.

## Image resources
None. The exercise photo is not on the workout screen (the title / section name opens the exercise detail, which has it). The hero number is the only big object.

## Parity checklist (must pass in U6, signed-out preview)
Warm-ups (`sets.kind='warmup'`, `set_index`, 60 s rest) · warm-up exercises keep `kind='normal'` · supersets (rest 0 inside a round, round rest after, hop line, rounds order, A SEGUIR after the group) · timed holds (prep, vibrate, chime, held seconds saved) · rest alarm `scheduleRestEnd`/`cancelRestEnd`/foreground ring/vibration fallback, notification text from `describeNext` · leaving drops the alarm · `doRefresh` keeps it · goal/última vez lines · bodyweight · lb exercises (display unit, kg stored) · ad-hoc added exercises (`extra_<id>` kv) · ± série (removing a done set soft-deletes) · knee/lombar scores · notes · FEITO correction re-runs auto-advance · the viewport ends at the strip (nothing scrolls under it) · active row always prints its value · finish summary + `askWorkoutComment` · discard soft-deletes all · `Date.now` read in the interval only · `npm test` includes `sequence.test.ts`.

## Verify on the Pixel (loop 2)
1. Font scale 2.0 + display size Largest: single and bi-set (4 sets each, A2 · S2 active), rest running: the active row's value and done key stay visible after every tick; strip compact, ≤ 25 % of the height; RestBar keys in two rows; hero wraps; `102,5 KG × 12` row.
2. TalkBack: swipe through dials, `PULAR`, Notas, footer: always fully visible above the strip; one queued message after the last set; open Notas, wait for a rest to end, hear `Descanso acabou`.
3. Finish an exercise, wait for the rest to end while watching the next done key: it does not move.
4. Bi-set hop A1 ↔ A2: no row or section changes height.
5. Bluetooth keyboard: Tab through the screen, focus ring never under the strip.

## Brand techniques
Bold bet 5 (dials with tick rings, `FIG. 2/3` captions), bold bet 3 (Plex hero 90 + Hanken title), bold bet 2 (orange = next done key, green face + filled icon = done), rest track in a well, no orange/flash in the timer or the strip, LedLabels for flags, the strip as a quiet instrument readout under the panel.


## Keyboard over workout sheets (critique loop 3, I1)
While the keyboard is visible (`keyboardDidShow/Hide`), the WorkoutStrip collapses (renders nothing). The inline sheet layer is wrapped in `KeyboardAvoidingView behavior="padding"` so the sheet sits on the keyboard; its content scrolls when taller than the space left, so `Usar` is always reachable. The sheet kicker repeats the rest; the `Descanso acabou` announcement and chime still fire. Verify on the Pixel: font scale 2.0 + Largest, rest running, tap the weight dial → field, `Usar` and the rest countdown visible.
