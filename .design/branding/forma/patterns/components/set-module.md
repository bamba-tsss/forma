# SetModule
> Custom component (Tier 3) | Brand: forma | File: `src/ui/SetModule.tsx` → `SetModule`, `SetRow`

The workout screen's one module: the set rows, the weight and reps dials and the rest bar, all in one raised object. With the header keys and the title/hero number above it and one Notas row below, the workout screen is one hero + the set module + one row. The pinned [WorkoutStrip](./rest-bar.md#workoutstrip) is frame, not a surface.

**Replaces (COMPONENTS.md):** the inline set rows, `SetRef` and `WarmRow` in `workout/[id].tsx`, the superset rail (`SUPERSET_LINE`), the separate weight/reps `Stepper`s, the rest-timer sheet (→ [RestBar](./rest-bar.md) inside this module). Extract these out of the 524-line screen first (CONCERNS.md).

## Screen frame (for context)
```
 [←]                                            [≡ 2 DE 6]     ← header keys, both 56
 TREINO · CICLO 2/4 · 24 MIN                                   ← kicker
 Romanian Deadlift                                             ← type.title
 S2 DE 3 · NO DIAL                                             ← type.label, ink
 72,5  KG × 8                                                  ← type.hero + type.data = big dial readout
 ↳ +2,5 kg: bateu 3×8 na última                                ← why line
 ┌─ SetModule ──────────────────────────────────────────┐
 │ AQUECIMENTO                                           │  ← only when warm-ups exist
 │ W1   40 KG × 8                                 [◉✓]  │  ← done: face #1A9558, check_circle Filled
 │ ─────────────────────────────────────────────────────  │
 │ S1   72,5 KG × 8                               [◉✓]  │
 │ ▐S2 · NO DIAL                ▌                         │  ← active: tag line type.label ink
 │ ▐72,5 KG × 8                 ▌                 [○✓]  │  ← active value ALWAYS printed (type.data ink) + orange key
 │      ○ Meta 8 · última vez 70 kg × 8                   │
 │ S3   72,5 KG × 8                               [○✓]  │  ← pending: value ink 3, outline icon
 │ ─────────────────────────────────────────────────────  │
 │ NO DIAL · S2                                           │
 │     (weight dial)            (reps dial)               │
 │  FIG. 2 · PESO · GIRE OU TOQUE    FIG. 3 · REPS        │
 │ ─────────────────────────────────────────────────────  │
 │ DESCANSO                                      1:30     │  ← RestBar
 │ [▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░|░░░░░|░░░]                        │
 └───────────────────────────────────────────────────────┘
 [ Notas, dor e séries                               › ]   ← one 56 row → sheet
═ WorkoutStrip (pinned): now line · A SEGUIR ═
```

## SetRow

| Part | Spec |
|---|---|
| Code | `S1…Sn` / `W1…Wn` in `type.label` (ink 2; ink when active), width 40 (at font scale > 1.3 the code moves above the value) |
| Value | `type.data` (Plex 28 caps) `72,5 KG × 8`, **in every row, the active one included** (ink there). In the active row the code becomes a tag line above the value, `S2 · NO DIAL` (`type.label` ink, 16 + 32 value line = 48, fits the 56 row). The hero stays the big readout; when it scrolls away the active row still prints the number the owner is about to load. Never print only a pointer (`NO DIAL ↑` is retired). Overflow: if `102,5 KG × 12` + the 56 key does not fit the row (font scale ≥ 1.5), ` KG × 12` drops to a second line; the done key stays beside the value, vertically centred |
| Done key | [Key](./key.md) `done`, 56 × 56. Pending/active: `check_circle` **outline** (300Light) ink. Done: face `c.setGreenMark` `#1A9558` + `check_circle` **Filled** ink |
| Goal line | single exercise: under the active/just-done row: LED (`c.setGreenMark` when the goal is hit, 2 dp ink 3 ring otherwise) + `type.small` `Meta 8 · última vez 70 kg × 8`. **Bi-set**: in a fixed slot under the `NO DIAL · A1 · S2` label above the dials (`Meta 12 · última vez 40 kg × 11`), never under a row, so a hop does not resize either section |
| Row height | single exercise: `minHeight` 68 (56 key + 12). **Bi-set: every working and warm-up row `minHeight` 56 in both sections**, active or not; the active row's tag line sits inside the same 56 (inactive rows centre code + value in it). Never a fixed `height`: rows grow with font scale. Section heights change only when a set is added or removed |

### Row states
| State | Row | Value | Done key |
|---|---|---|---|
| Pending | flat | `c.ink3` | white, outline icon |
| **Active** (the dials edit it) | sunk well (`c.well` + `depth.well`, radius 14) behind the code and value only, ending 8 dp before the key; bleeds 8 dp past the module padding on the left | value in ink (`72,5 KG × 8`) + tag `S2 · NO DIAL` | **signal orange** with outline icon (the screen's one orange), sitting on the module, not the well. White when another orange is visible, and white during the rest that follows an auto-advance (turns orange when that rest ends or is skipped; the key does not move) |
| Done | flat | ink | face `#1A9558` (fills over 250 ms), `check_circle` Filled; goal LED on |
| Done, goal missed | flat | ink | same done face; goal LED ink 3 ring + `Meta 8 · fez 6` |
| Warm-up | flat, under `AQUECIMENTO` label | ink 2 | white/done as above; ticking starts the 60 s rest (`WARMUP_REST_S`) |
| Timed hold | flat | `45 S` | white, `timer` icon; tap starts the hold countdown in the RestBar slot |

Tapping a pending or done row makes it active (the dials and hero number jump to it). Ticking the active row's key: face goes green, icon fills, `nextActive()` (`src/logic/sequence.ts`) picks the next row and the rest.

## Supersets (bi-set focused as one unit)
- The screen title becomes `Leg Curl → Hip Thrust` (`numberOfLines 2`) with `BI-SET A · RODADA 2 DE 3` above it, and under it the **active-exercise line** in `type.heading` ink: `Leg Curl · série 2 de 3` (text-swap on each hop). This, not a 12 dp label, says which exercise the owner is on.
- Each exercise is a **section** of the same SetModule: header `A1 · Leg Curl ›` (`type.label` code + `type.heading` name, pressable `minHeight` 56 → exercise detail), its warm-ups at the top of its own section, then its rows. Sections are split by a seam. The active section's header adds `AGORA` (`type.label` ink) after the name; the other section's header says nothing extra. Both headers keep the same height.
- A 2 dp `c.ink3` rail runs down the left inside edge of both sections (replaces the amber `SUPERSET_LINE`). The rail ends before the dials.
- **One** pair of dials below both sections; a `NO DIAL · A1 · S2` label above them says which exercise and set they edit.
- Order: warm-ups, then rounds (A1 S1 → A2 S1 → rest → A1 S2 …). Inside a round there is no rest: the strip shows `SEM DESCANSO · emende em Hip Thrust`. The round rest shows in the RestBar and the strip.
- No goal line under any row in a bi-set: it sits in the fixed slot above the dials. All rows 56 in both sections, so the module never reflows on a hop (fix I1, loop 2).
- On Today's preview list: the same rail + `BI-SET A` label.

## Sizes and spacing
Module padding 8 top / 16 sides / 16 bottom; seams with 10–14 dp margins; dials row centred (`space-around`); RestBar last. With 1 warm-up + 3 sets the active row's done key is above the strip on a 915 dp screen; the dials and RestBar keys may sit **below the viewport** and are reached by scrolling (the viewport ends at the strip, nothing is ever under it). After a tick the page follows the new active row **up or down** (`scroll-to`, rules in screen-03 "Scroll-follow").

## RN notes
- `FlatList` not needed (≤ 14 rows); plain `View`s, memoised rows.
- Active row change: `LayoutAnimation` off (Android jank); switch styles instantly and `SwapText` the hero number.
- Done fill: `Animated.Value` 0→1, `backgroundColor` interpolated between **fixed hex strings** `#F7F7F5` → `#1A9558` (`useNativeDriver: false`); icon swaps outline → Filled at the end of the fill (instant with reduce motion).
- Keep: `sets.kind = 'warmup'`, `set_index`, rest-alarm scheduling (`scheduleRestEnd`, text from `describeNext`), `doRefresh` keeping the alarm.

## Accessibility
- Row: `accessibilityLabel="Série 2, 72,5 quilos, 8 repetições, atual"`; superset rows prefixed with the exercise (`Hip Thrust, série 2, …`). The `NO DIAL` tag is not read on its own (it is in the dial's label). Done key `accessibilityLabel="Marcar série 2 como feita"`, `accessibilityState={{ checked: done }}`, role `checkbox`.
- Goal line is part of the row's label when present (`meta 8, última vez 70 quilos vezes 8`).
- Section headers `accessibilityRole="header"`.
- Done vs pending: shape (filled vs outline icon) + checkbox state + value ink vs ink 3. Face `#1A9558` vs object 3.57:1, ink icon on it 4.80:1.

## Tokens
`c.object`, `c.well`, `c.ink`, `c.ink2`, `c.ink3`, `c.signal`, `c.setGreenMark`, `c.seam`, `depth.raised`, `depth.well`, `r.module`, `r.key`, `type.hero`, `type.data`, `type.label`, `type.small`, `type.heading`, `motion.normal`, `motion.fast`.
