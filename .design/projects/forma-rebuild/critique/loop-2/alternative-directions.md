# Alternative directions (loop 2)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Both keep every binding decision: one exercise (or one bi-set) in focus with auto-advance, `A SEGUIR` always visible in the thin bottom strip (option B, no console), dials and done key in the scroll, the full sequence behind a tap, the five tabs. They change how the **focused unit** is laid out, which is where loop 2's problems live. See [critique.md](./critique.md) §3 and [prioritized-fixes.md](./prioritized-fixes.md) C1, I1–I3.

## A. "The number lives in the row" (hero travels with the set)

**What it is.** The 90 dp number at the top becomes the **title area's** quiet summary (`Romanian Deadlift · 3 × 8 · 72,5 kg`, `type.heading`). The active row itself grows into the hero. It becomes a deep well about 140 dp tall, with `72,5 KG × 8` in `type.stat` 50 (or `type.hero` when the screen is tall enough), the goal line under it, and the orange done key at its right. Pending and done rows stay at 56 dp. Scroll-follow keeps the active row above the strip, which means the number to lift is *always* where their eyes and thumb already are.

**Why consider it.** It removes the whole class of "hero scrolled away" bugs instead of patching them. Bi-sets read naturally: the big number moves from Leg Curl to Hip Thrust with the hop. Large text also behaves better, because the top of the page is short.

**Trade-offs.** The big number no longer sits at a fixed spot you can glance at from across the room, so bold bet 3 (90 dp Plex at the top) gets weaker. The row height changes as focus moves, which needs careful text-swap / cross-fade so it doesn't feel jumpy. The `NO DIAL` idea (value shown once) goes away. Cost: a SetRow variant plus screen-03 redrawn; no logic change.

## B. "Rounds, not sections" (bi-set as a round list)

**What it is.** A focused bi-set is drawn the way it is performed, as **rounds** instead of two exercise sections:

```
 RODADA 1   A1 Leg Curl     40 KG × 12   [■✓]
            A2 Hip Thrust   90 KG × 10   [■✓]
 ─────────── descanso 1:30 ───────────
 RODADA 2   A1 Leg Curl     ▐40 KG × 12▌ [▲✓]   ← active
            A2 Hip Thrust   90 KG × 10   [○✓]
 RODADA 3   …
```

Warm-ups sit in a "RODADA 0 · AQUECIMENTO" block at the top. The active row only ever moves **down** the list, one row per tick. Scroll-follow stays one-directional, with no ping-pong between sections and no reflow. The round rest prints as a seam line between rounds, which mirrors the strip.

**Why consider it.** It matches `nextActive()`'s own order (rounds) one to one, so the screen and the logic tell the same story. It also fixes I1 and most of C1 for bi-sets by construction. Each exercise name sits on its own row, at reading size, next to its number (I3).

**Trade-offs.** Scanning one exercise's history ("what did I do on Hip Thrust in all three sets?") is harder because its rows are interleaved. Unequal set counts give a ragged last round. Section headers (tap name → exercise detail) move into the title or the Notas sheet. Single exercises keep today's layout, so the screen has two set-list shapes to build and test.

## Recommendation
Apply C1 (value in the active row + two-way scroll-follow) and I1 (fixed bi-set row heights) to the current design first: small, contained, and enough for a Pass. Keep **B** in mind if, on the Pixel, the bi-set still feels like hunting between two sections; it is the more natural model for supersets and costs no logic change.
