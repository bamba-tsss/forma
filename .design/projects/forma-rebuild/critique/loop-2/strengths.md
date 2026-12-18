# Strengths to preserve (loop 2)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Keep these when fixing anything in [prioritized-fixes.md](./prioritized-fixes.md). Loop-1 strengths still hold ([loop-1/strengths.md](./loop-1/strengths.md)); one needs adapting (see 12).

## What the revision got right
1. **The strip makes the owner's request real.** `A SEGUIR` and the rest countdown are pinned outside the scroll, carry no colour and are counted as frame, like the tab bar. That accounting is honest, and the strip reads as "an instrument readout under the panel" ([../design/screen-03-workout.md](../design/screen-03-workout.md), rest-bar.md).
2. **Two "next" questions, two rows, two kickers.** The now line answers "what do I do now" (rest or `SEM DESCANSO · emende em Hip Thrust`). `A SEGUIR · DEPOIS DO BI-SET` answers "which exercise comes after". They can't contradict each other, and the lock-screen notification comes from the same function.
3. **`sequence.ts` is specified like real code**: types, four functions, ordered rules (warm-ups, rounds, wrap to skipped exercises, unticking never moves focus) and ten named tests, fenced off from progression and the coach function. That is the right way to add the one piece of logic the redesign needs.
4. **The superset step table** (what the owner ticks → where focus goes → strip → hero label) is the clearest spec in the project. Build U6 from it.
5. **FEITO + white key.** Letting them fix the last set during the rest, and keeping the next done key white so an early tap can't look like "press this next", solves both loop-1 problems with one mechanism.
6. **Fixes went into the brand, not only the screens.** 56 dp, quiet links in ink, the KeyGroup ink bar, done `#1A9558` + Filled icon, input edges, ConfirmKey timings and font caps were all changed in STYLE, forma.yml and the component specs, so the next screen built inherits them.
7. **Deviations are written down for the owner's OK**, not slipped in: hero/timer font cap 1.1, signed-out keeps `COMEÇAR`, no red outside the body, no haptics until the APK.

## Still strong from loop 1
8. One orange per screen, counted per screen; Treino, Comida, Coach and Corpo have none.
9. Hoje reads in three seconds: plate hub = start key, ≤ 3 status rows in priority order, food row now says what's left.
10. Behaviour-parity checklist on the workout screen, now including bi-set rounds, `describeNext` and "strip never covers the last footer key".
11. States everywhere, calm error copy that says what is safe, no system pop-ups.

## Adapt, don't drop
12. **`NO DIAL ↑`** was praised in loop 1 as "the value appears once". It only works while the hero is on screen. Keep the idea as a small `NO DIAL` tag on the active row, but print the value there too (fix C1).
