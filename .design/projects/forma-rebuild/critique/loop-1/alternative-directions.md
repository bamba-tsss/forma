# Alternative directions
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Both keep the Forma brand and every decision the owner made. They differ in **where the workout's controls live** and **how much of the toy ships in the JS update**. Context: [critique.md §6](./critique.md), fixes C1–C2 in [prioritized-fixes.md](./prioritized-fixes.md).

---

## Direction A · "The console" (pinned deck)

**Idea.** Treat the workout screen like an OP-1: the top of the screen is the **display**, the bottom is the **deck** you play with your thumb. Only the display scrolls.

```
 [←]  02 TREINO · 2 DE 6                     24 MIN      ← display (scrolls)
 BI-SET A · 1 DE 2 · S2 DE 3
 Leg Curl
 40 KG × 12                                              ← hero 90
 ↳ Sem descanso: emende em Hip Thrust                    ← 21 dp
 ┌ SetModule: rows only (both bi-set sections) ───────┐
 │ …                                                    │
 └──────────────────────────────────────────────────────┘
 Notas · Sequência · + Série · Terminar …
═══════════════ deck (fixed, c.object, seam on top) ══════
 ( weight dial )   ( reps dial )        [ ✓ ]  ← ORANGE done key 64
 1:24 ▓▓▓▓░░░  A SEGUIR · Back Extension · 3 × 12   ›
 insets.bottom
```

- **Fixes for free:** `A SEGUIR` and the rest time are always visible (C1). The dials and done key always sit in the thumb zone, wherever the list has scrolled. Supersets are just more rows in the display; the deck doesn't change.
- **Keeps:** focus + auto-advance, bi-set as one unit, the tap → full-sequence sheet, one orange.
- **Costs:** the deck is about 200 dp tall, so the display gets about 600 dp. That is enough for header + hero + 3 rows, so the rows above scroll under the deck. It is a second layout model (pinned + scroll) to build and test with the keyboard (type-in sheet, notes field). STYLE's "one set module" becomes "set module + deck": a `[STYLE]` amendment.
- **Best if:** the fold problem shows up in the first web-preview check of U6, which the maths says it will.

## Direction B · "Quiet first, toy second" (staged instrument)

**Idea.** Ship the **material** now (white on white, Plex/Hanken, LEDs, modules, coach sphere, new tabs and profile key) but hold back the two objects that depend on things the JS update doesn't have: the **dial** (needs haptic detents to feel like a knob) and the **drawn plate** (needs the render to look machined). Then ship them as a second, smaller update once the APK with `expo-haptics` is on the phone and the plate render exists.

- **Workout in stage 1:** the hero number plus two large `NumberField`s (`− [ 72,5 ] +`, 56 dp keys, tap the number to type) under the rows, where the dials will go. The same SetModule, done key, RestBar and pinned `A SEGUIR`. Stage 2 swaps the NumberFields for dials in the same slot, with no layout change.
- **Hoje in stage 1:** a 120 dp orange signal knob `COMEÇAR` sitting in a recessed well (the hub without the plate), the routine text block beside it, and `FIG. 1 · LOWER A`. Stage 2 drops the plate render around it.
- **Keeps:** every the owner decision, every bold bet except 4 and 5, which arrive in stage 2 at full quality instead of half quality on day one.
- **Costs:** it breaks "ship as one update" (the owner's choice), so it needs their OK. The first impression on 28 Dec is calmer and less "fun". There are two Pixel checks instead of one.
- **Best if:** the PanResponder dial inside a ScrollView feels unreliable in the web preview, or the drawn plate looks cheap next to the rest of the material. Both are real risks the design already flags ("confirm on the Pixel").

---

**Recommendation:** take Direction A's deck for the workout screen (it is the cleanest answer to C1 + C2 and fits the TE metaphor better than a pinned row added later). Keep Direction B in your back pocket: decide after the U3 scratch-route check of the dial and plate on the Pixel.
