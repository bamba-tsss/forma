# Strengths to preserve (loop 3)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Context: [critique.md](./critique.md) · Screens: [../design/INDEX.md](../design/INDEX.md)

## The workout screen now holds together
- **The number to load is always on screen.** The active row prints `90 KG × 10` in `type.data` ink with an `A2 · S2 · NO DIAL` tag ([../design/screen-03-workout.md](../design/screen-03-workout.md)). The hero can grow without a cap (the owner's call) because nothing depends on it staying visible. One small rule fixed a whole class of large-text and bi-set failures. Don't trade it away for a "cleaner" row.
- **Two-way scroll-follow with clear exclusions** (finger down, dial drag, sheet open; re-run on close). It prefers hero + row, then the row alone. It moves the view, never accessibility focus. Keep this exact rule set in `SetModule`/screen code.
- **The strip as frame.** A flex sibling, not an overlay: the viewport ends where the strip begins, so no focus ring, dial or `PULAR` can hide under it. It has no colour ("it reports, it is not a key to press next"), and FEITO / now / A SEGUIR are each one 56 dp row. This is option B done properly.
- **Nothing moves under the thumb.** FEITO lives in the strip and stays until the next tick. The next done key is white during that rest, orange at rest end, and never moves. Bi-set rows are all 56 and the goal line is in a fixed slot. Every height change happens on a tick, when their eyes are on the key.
- **One "next" brain.** `nextActive()` / `upNext()` / `describeNext()` in `src/logic/sequence.ts` feed auto-advance, the strip and the lock-screen notification, so the phone never says two different "next" things. Ten named tests.
- **Bi-set language.** `BI-SET A · RODADA 2 DE 3`, `Leg Curl · série 2 de 3`, `SEM DESCANSO · emende em Hip Thrust`, `A SEGUIR · DEPOIS DO BI-SET`. Each line answers a different question, and none of them contradict each other.
- **Sheets that respect the rest.** They stop above the strip, repeat the countdown in the kicker, open one at a time, close before navigating, and hold auto-advance while open.

## Brand execution
- **One orange per screen, counted per chunk**, with clear reasons for its absence (Treino, Comida, Coach, Corpo, Biblioteca, Rotina). Orange keeps its meaning: press this next.
- **Colour as parts.** Green done face plus a Filled icon (state by shape too), the yellow protein fill and food knob, blue back dial, red only for body flags, and ink rings for "over target" and "sync failed" instead of borrowed red.
- **Two textures of type.** Plex caps measure and Hanken speaks. The read-mid-set rule is now one list (numbers ≥ 28, three 21 dp name lines) in STYLE, forma.yml and typography.md.
- **Depth tells the voices apart** on Coach (coach on a raised module, the owner in a sunk well). No bubbles, no colour.
- **Real controls.** Plate hub = start key, weight/reps dials with tick rings and `FIG.` captions, the blue back dial with `—` for "not answered" (≠ 0).

## Process quality
- **Fix tables that can be checked.** Every loop-2 item in design/INDEX names its files, and the files match. Loop 3 found only small drift outside the workout core.
- **State completeness.** Loading, empty, error, offline, signed-out and large-text cases on every screen. Superset step table. Parity checklist for the highest-risk unit (U6).
- **Honest deferrals.** Haptics, renders, LocaleSpan and the RN API check are each recorded with the reason and the owner, instead of being quietly dropped.
