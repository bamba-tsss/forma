# Alternative directions (loop 3)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Context: [critique.md](./critique.md) · Current design: [../design/screen-03-workout.md](../design/screen-03-workout.md)

The current design passes. These are not fixes. They are two different ways to take the workout further after the owner has used the rebuild on the Pixel. Both keep their binding decisions: one focus with auto-advance, a bi-set as one unit, the thin strip, and the hero without a cap.

## A. "Rest page": the strip's now line opens a rest view, not a scroll
**Idea.** While a rest runs, a tap on the strip's now line (or on the compact `1:24` kicker) raises a short inline panel from the strip: `−15 S · PULAR · +15 S` plus the next set (`S3 · 72,5 KG × 8`). It doesn't scroll the page to the RestBar. The RestBar in the module keeps the track and the idle readout. Its keys move into this panel, which exists only while a rest runs and closes on a tick or when the rest ends.

**Why.** Today the rest controls are the only common action that lives below the fold (critique H3/H7, polish 3). This puts them one tap from anywhere, at any font scale, without adding a fixed console (the owner rejected the console). The strip stays thin when nothing runs.

**Trade-offs.**
- The strip grows by one 56 dp key row for a few seconds. It has to fit the 25 % budget at 2.0 (it does if FEITO moves to the sheet while the panel is open).
- It's a second home for rest controls. Keep exactly one by removing them from the RestBar.
- It needs its own focus rules (opens from a tap, focus to `PULAR`, back on close), and a clean "panel vs sheet" relationship: panels are part of the frame, sheets cover the page.

## B. "Bi-set as one row per round": collapse the two sections into rounds
**Idea.** In a bi-set, the SetModule lists **rounds**, not exercises:
```
 RODADA 1   Leg Curl 40 × 12  [■✓]   Hip Thrust 90 × 10  [■✓]
 RODADA 2   Leg Curl 40 × 12  [▲✓]   Hip Thrust 90 × 10  [○✓]   ← active round in a well
 RODADA 3   …
```
Each round is one 56–72 dp row with two half-width cells (value `type.data` + done key 56). The active cell is in the well and the round order reads left to right. One pair of dials edits the active cell. Warm-ups get their own short "AQUECIMENTO" round row per exercise.

**Why.** The bi-set page is the one place where density 3 is still stretched (≈ 1,000 dp, two sections, scroll-follow doing real work). A round grid matches how a bi-set is actually performed (A1 → A2 → rest) and halves the module height. The active cell and the next hop sit side by side, so the `SEM DESCANSO · emende em` line becomes almost redundant.

**Trade-offs.**
- Half-width cells at 364 dp: `102,5 KG × 12` + a 56 key doesn't fit at 1.0. Values would drop to `102,5 × 12` (unit in the round header) and stack under the key at > 1.3. That needs a new overflow rule, and it pushes against the read-mid-set floor.
- Unequal set counts give a ragged last round (empty cell drawn as a well).
- Section-level things (exercise name link, per-exercise warm-ups, Notas per exercise) need a new home, probably the round header and the Notas sheet.
- Bigger change to set-module.md and the parity checklist. Prototype it on the Pixel with their real Leg Curl / Hip Thrust bi-set before adopting.

## Recommendation
Ship the current design. After two weeks of real sessions, A is the cheaper, higher-value follow-up if mid-rest scrolling bothers them. Try B only if bi-set days feel long to scroll.
