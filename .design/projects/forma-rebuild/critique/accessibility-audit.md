# Accessibility Audit: forma-rebuild (loop 3 re-audit)
> Phase: critique, loop 3 | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Standard: WCAG 2.2 Level AA (AAA informational) | Mode: design-spec audit (no running build), web criteria applied to native Android by intent (TalkBack, Switch Access, font scale, hardware keyboard)
> Scope: [design INDEX](../design/INDEX.md), screens [01](../design/screen-01-frame-navigation.md) to [12](../design/screen-12-revisao-bloco.md) (focus: [03 workout](../design/screen-03-workout.md)), `design/shared/*`, brand `identity/color-system.md`, `typography.md`, `patterns/STYLE.md`, `forma.yml`, `components/*` (rest-bar, set-module, key, dial, well, knob-led, day-type-row, token-mapping)
> Baseline: [loop-2 audit](./loop-2/accessibility-audit.md) | Fixes: [accessibility-fixes.md](./accessibility-fixes.md)
> Accepted deferrals (not re-litigated): N11 (check `getRecommendedTimeoutMillis` at build), m1 portrait only, m10 LocaleSpan, haptics until APK. Binding product decisions (one exercise at a time, bi-set as one unit, thin strip, hero and rest timer uncapped) were audited, not rejected.

## Verdict

**One Major finding left (N13, sheets and keyboard at large text); no Critical.** The three loop-2 Majors (N1 focus under the strip, N2 reflow of strip and RestBar keys, N3 layout shift) are fixed in the spec, and so are the colour and status-message items. With N13 closed (a spec sentence per sheet) the design is at **WCAG 2.2 AA with documented exceptions**.

| Severity | Carried from loop 2 | New in loop 3 | Total open |
|---|---|---|---|
| Critical | 0 | 0 | **0** |
| Major | 0 | 1 (N13) | **1** |
| Minor | 4 (N4 residual; accepted deferrals m1, m10, N11) | 7 (N14 to N20) | **11** |

Criteria (WCAG 2.2 A + AA, 55 checked): **39 pass, 5 fail, 11 not applicable** (loop 2: 36 / 8 / 11). The 5 fails: 1.4.10 (Major, N13); 1.4.4, 1.3.4, 3.1.2, 4.1.2 (Minor or deferred).

## Loop-2 verification

Status: **Fixed** / **Partial** / **Open** / **Deferred** (accepted).

| ID | Sev | Status | Evidence |
|---|---|---|---|
| N1 Strip covers focus (2.4.11) | Major | **Fixed** | screen-03 "Screen frame": column `View flex:1` > `ScrollView flex:1` + `WorkoutStrip` as a normal sibling, no `position: absolute`, plain 24 padding, no `onLayout`. rest-bar.md Frame row and responsive.md Edge-to-edge row agree; the "dials under the strip, accepted" sentence is gone. Residual: focus ring may be clipped at the viewport edge (N19, Minor) |
| N2 Strip and RestBar keys at 200 % (1.4.4, 1.4.10) | Major | **Fixed (Minor residuals)** | Compact stacked strip above 1.3, name alone on a full-width line up to 2 lines, 25 % cap, FEITO moves to the sheet beyond it (rest-bar.md "Strip layouts by font scale"). RestBar keys wrap to two rows at > 1.5 or width < 360 (rest-bar.md Sizes, responsive.md, screen-03). Residuals: hold keys not covered and wrap triggered by scale not measured overflow (N16); strip text capped 1.5 (N17) |
| N3 FEITO layout shift | Major | **Fixed** | FEITO is the top row of the strip, not a block above the hero. It persists until the first tick of the next exercise or a tap (it does not hide when the rest ends). Next done key is white during the post-advance rest, then orange, and never moves. Residual: scroll-follow can still re-compose on a strip height change (N18) |
| N4 Bi-set spoken labels | Minor | **Mostly fixed** | Hero label `Leg Curl, série 2 de 3, 40 quilos, 12 repetições`; rows prefixed with the exercise; dial names `Peso, Leg Curl, série 2`; `NO DIAL ↑` retired. Residual: the visible dial caption `NO DIAL · A1 · S2` has no written spoken label (folded into N15) |
| N5 Rest end behind a sheet | Minor | **Fixed** | Global `announceForAccessibility('Descanso acabou')` (screen-03 Sheets, rest-bar.md); strip outside the hidden subtree. The 30 s / 10 s announcements are still lost behind a sheet: acceptable, the strip shows the countdown |
| N6 Now-line role/hint | Minor | **Fixed** | Role `button`, hint, label updated at 30 s / 10 s / end (screen-03 strip A11y, rest-bar.md) |
| N7 FEITO one control, one queued message, 2.2.1 alternative | Minor | **Fixed** | Whole row is one button; one queued announcement for tick + auto-advance + FEITO + rest; Sequência done rows are the written alternative (screen-03 lines 159, 230). FEITO no longer auto-hides at all |
| N8 Set value overflow at data 1.5 | Minor | **Fixed** | screen-03 "Set value overflow": `KG × 12` drops to a second line, done key stays beside |
| N9 Stale brand docs | Minor | **Fixed (nits in N20)** | color-system.md: `#1A9558` done face throughout; typography.md: new caps, 12 dp floor; token-mapping `t.tiny` → 12; knob-led.md `off` = 2 dp `c.ink3` ring; day-type-row.md track has 1 dp `c.edge`. Nits left: typography still tabulates a `timer` 120 row; component-plan says `Sheet` is an RN `Modal` |
| N10 Sequência labels | Minor | **Fixed** | All four states labelled; `Agora: ...` after focus returns; page title focus when the opener changes |
| N11 `getRecommendedTimeoutMillis` | Minor | **Deferred** (accepted) | Check at build |
| N12 Record of numeric caps | Minor | **Fixed (statement stale)** | typography.md and responsive.md list hero/timer none, data 1.5, stat 1.3, title 1.3, strip 1.5. The accessibility statement draft needs the new wording (N17) |
| m1 Portrait only (1.3.4) | Minor | **Deferred** | Documented exception |
| m5 Off-LED ring | Minor | **Fixed** | knob-led.md `off` = 2 dp `c.ink3` ring (5.17:1 on object); agrees with set-module |
| m6 Switch track | Minor | **Fixed** | day-type-row.md: 1 dp `c.edge` `#75757A` (3.77:1 worst case on the well); state also carried by position, LED, label |
| m10 English names (3.1.2) | Minor | **Deferred** | LocaleSpan in a later APK |

## Contrast (recomputed; no colour changed since loop 2)

Ground `#F2F2F0` L 0.887, object `#F7F7F5` 0.929, well `#E9E9E6` 0.813, ink `#141416` 0.0071. Ink 3 `#68686D` L 0.139: on well 0.863 / 0.189 = **4.57**, object 5.17, ground 4.94. Ink 2 `#55555A` on object 6.91. Done face `#1A9558` L 0.224: 3.57 on object, 3.15 on well (3:1 UI, pass); ink icon on it 4.80. Edge `#75757A` L 0.179: 3.77 on well, 4.27 on object. Strip text is ink / ink 2 on `c.object`: 17.15 / 6.91. Orange `#FF5A1F` 2.91 on object stays the accepted exception (ink legend 5.90, shadow edge, printed label). **No new colour pair fails.**

## New elements and loop-2 changes

### Strip as a flex sibling, compact layout, FEITO in the strip
| Check | Result | Notes |
|---|---|---|
| Focus not obscured (2.4.11; AAA 2.4.12) | **Pass** | Viewport ends at the strip's top edge; system focus-scroll cannot reach under it. A ring at the very edge may be clipped (N19, Minor; 2.4.7 still met) |
| Target size (2.5.8) | Pass | Strip rows `minHeight` 56; compact block is one 56+ target; FEITO one button |
| Compact block above 1.3 (1.4.4, 1.4.10) | Pass with Minor | Name never below 2 lines, no horizontal overflow, 25 % cap with an overflow path. The now-line tap (scroll to RestBar) disappears inside the combined block, and the block's accessible label is not written (N15) |
| Strip text capped 1.5 (1.4.4) | Minor | Heading 21 × 1.5 = 31.5 dp is about 200 % of body; label 12 × 1.5 = 18 dp is below 200 %. Documented exception; add to statement (N17) |
| Strip while a sheet is open | Pass | Outside the hidden subtree; countdown always visible |
| Reading order | Pass | Strip last (FEITO, now line, A SEGUIR) |
| Last-position A SEGUIR (`Terminar treino`) | Minor | Looks and reads like the finish action but only scrolls; no spoken label written (N15) |
| Strip height changes | Minor | Viewport edge moves 56 dp when rows appear or go. Content above does not move, but "strip changing height" re-runs scroll-follow (N18) |

### Scroll-follow both ways, active row always printing its value
| Check | Result | Notes |
|---|---|---|
| Active row prints value | Pass | The hero is never the only carrier of the weight; this makes the uncapped, wrapping hero safe |
| Suspended during finger down / dial drag / sheet open | Pass | Consistent with 2.5.7 and 2.4.11 |
| Moves the view only, never a11y focus | Pass for ticks, Minor for auto-advance | When the exercise changes the rows are replaced; the focused done key is unmounted and TalkBack focus has no written destination (N14) |
| Re-composition when the row is already visible | Minor | Rule 2 ("prefer hero + row together") can scroll even when nothing is hidden; on strip height change that is a move under the thumb (N18) |

### Hero and rest timer scale with no cap
**Pass, and better than loop 2.** The 1.1 cap exception is gone; the hero wraps the unit, then fits the number to the content width (never below `stat` 50), pushes the SetModule down, and scroll-follow keeps the row. 1.4.4 is met for these two; no horizontal scroll (1.4.10). RestBar time moves under the label above 1.5. The hero changes size between `72,5` and `102,5` above about 1.5, which text-swap covers. Doc nit: the "viewport ≈ 500 dp" figure in screen-03 Fold at scale 2.0 does not match its own numbers (915 − 40 − 204 − 24 ≈ 647); correct it so the Pixel test has the right target.

### Sheets stopping above the strip (N13, Major)
Workout sheets are an in-screen overlay over the ScrollView area only. At 200 % text with the strip compact (about 229 dp) and the decimal keyboard open (about 300 dp) the sheet gets roughly **915 − 40 − 229 − 300 ≈ 345 dp**. The type-in sheet needs kicker (up to 3 lines at 2.0), title and close key 56, NumberField with `−/+` keys, `Usar 75 kg` and `Cancelar` (two-line labels): well over 345 dp. Notas has three fields plus `− Série / + Série`. The spec gives the overlay no max height, no internal scroll and no keyboard rule (component-plan describes `Sheet` as a `Modal` with KeyboardAvoidingView, which the workout overlay replaces). Result: keys or fields can be lost (1.4.4, 1.4.10) and the focused field can sit under the keyboard. The strip is also pushed above the keyboard, wasting the scarce space.

### Sheet focus handling
| Check | Result | Notes |
|---|---|---|
| Containment without `Modal` | Pass with Minor | ScrollView `no-hide-descendants`, title focus on open, return on close, `BackHandler`. The strip is deliberately outside the trap (A SEGUIR swaps sheets, now line closes). The overlay is last in the tree, after the strip: write the reading order (N20) |
| Kicker repeats the countdown (`· DESCANSO 1:24`) | Minor | The text changes every second inside the element that gets focus on open; keep the countdown out of the accessible name and any live region (N20) |

### RestBar keys wrapping
Two rows at > 1.5 or width < 360, `PULAR` full width, `−15 S` / `+15 S` `flex: 1`, padding 16, height 56: **Pass** for the running state (about 120 dp of a 162 dp half at 2.0). **Minor (N16)**: the hold keys `Cancelar` / `Feito` and the sheet pair `Usar 75 kg` / `Cancelar` have no stacked rule (`Cancelar` at 32 dp is about 172 dp wide), and the trigger is a scale threshold, not measured overflow, so Display size Largest at scale 1.4 is unproven.

### Other loop-2 changes
- **FEITO well**: one node, 56 dp, ink 17:1, words not colour; it no longer times out, so the 2.2.1 concern is gone. Pass.
- **Auto-advance announcement** (tick, next exercise, FEITO, rest in one queued string): pass for 4.1.3; long (about 25 words) but once per exercise.
- **Bi-set rows and dials**: rows 56 in both sections, goal line in a fixed slot, a hop changes style never height. Pass.
- **Done key white after auto-advance, then orange**: fully functional when white; state also carried by label. Pass.

## 1. Perceivable (20 criteria: 10 pass, 3 fail, 7 N/A)

| SC | Result | Notes |
|---|---|---|
| 1.1.1, 1.3.1, 1.3.2, 1.3.3, 1.3.5 | Pass | Strip last in reading order; bi-set labels written; autofill set |
| 1.2.x (1.2.1 to 1.2.5, 1.2.9 grouped) | N/A | No media |
| 1.3.4 Orientation | **Fail (Minor, deferred m1)** | Portrait only, documented |
| 1.4.1, 1.4.2, 1.4.5 | Pass | Every LED beside words; done is outline vs Filled |
| 1.4.3 | Pass | Tightest ink 3 on well 4.57 |
| 1.4.4 Resize text | **Fail (Minor)** | Hero, rest time, body and labels reach 200 %. Capped: data 1.5 (42 dp), stat 1.3 (65), title 1.3 (49), strip 1.5 (heading 31.5, label 18). All at or above 200 % of body except the strip label; documented exceptions (N17) |
| 1.4.10 Reflow | **Fail (Major)** | N13. The rest of the app reflows by `minHeight` and wrapping; N16 minor |
| 1.4.11 Non-text contrast | **Pass** | m5, m6 fixed; recomputed |
| 1.4.12, 1.4.13 | N/A | |

## 2. Operable (20 criteria: 17 pass, 0 fail, 3 N/A)

| SC | Result | Notes |
|---|---|---|
| 2.1.1, 2.1.2, 2.1.4 | Pass / Pass / N/A | Sheets release focus; strip reachable while a sheet is open |
| 2.2.1 | Pass | ConfirmKey 8 s / 15 s + `Desfazer`; FEITO has no timeout; N11 deferred |
| 2.2.2, 2.3.1 | Pass | |
| 2.4.1 to 2.4.7 | Pass | N14 and N19 refine 2.4.3 / 2.4.7 (Minor) |
| **2.4.11 Focus not obscured** | **Pass** | N1 fixed |
| 2.5.1, 2.5.2, 2.5.7 | Pass | N18 would reduce risk further |
| 2.5.3 | Pass | FEITO, A SEGUIR and now-line labels start with the visible words |
| 2.5.4 | N/A | |
| 2.5.8 | Pass | Strip, FEITO, `PULAR`, sheet `Fechar`: all 56 |

## 3. Understandable (13 criteria: 11 pass, 1 fail, 1 N/A)
3.1.2 **Fail (Minor, deferred m10)**. 3.2.x and 3.3.x pass (the scroll after a tick is a pre-announced result of the user's own action). 3.2.6 N/A.

## 4. Robust (2 criteria: 1 pass, 1 fail)
- 4.1.2 **Fail (Minor)**: N15 (compact strip block, last-position A SEGUIR, dial caption), N4 residual.
- 4.1.3 **Pass**: N5 and N7 fixed (global rest-end announcement, one queued set-done message).

## 5. Mobile, motion, cognitive
- **Reach:** strip on the thumb edge; at 2.0 compact the viewport is about 647 dp, enough for the active row, the dials label and the done key.
- **Glare:** the Pixel check of ground / object / well / done face in sunlight stays mandatory (U3).
- **Motion:** reduce-motion list complete; scroll-follow instant under reduce motion; no flashing.
- **Cognitive:** FEITO persisting until the next tick removes time pressure; a bi-set is one visible unit. Risks: the last-position A SEGUIR row that says `Terminar treino` but does not finish; the long spoken message after the last set.

## 6. AAA (informational)
2.4.12 now passes. 2.4.13 passes except the edge clipping (N19). 1.4.6 unchanged (ink 2 / ink 3 below 7:1). 2.5.5 passes.

## Summary

| | Pass | Fail | N/A |
|---|---|---|---|
| Perceivable (20) | 10 | 3 | 7 |
| Operable (20) | 17 | 0 | 3 |
| Understandable (13) | 11 | 1 | 1 |
| Robust (2) | 1 | 1 | 0 |
| **Total (55)** | **39** | **5** | **11** |

**Conformance: AA with one open Major (N13).** After N13 the remaining items are Minor, deferred or platform limits. Documented exceptions: orange start key 2.78 to 2.91:1 (label + shadow), numeric caps (data 1.5, stat 1.3, title 1.3, strip 1.5), portrait lock, English exercise names.

## Accessibility statement (draft, updated)
> Forma is a private training app built for one user and published as open source. We aim to meet WCAG 2.2 Level AA on Android. Known limits: the app runs in portrait only; exercise names and some coach cues are in English and are not tagged with their own language for TalkBack; the orange start key has a contrast of 2.8 to 2.9:1 against its background and is identified by its printed label and shadow; a few large numbers and the pinned bottom strip grow with the system font size only up to 130 % to 150 % because of space, while the workout weight and the rest time grow with no limit. If something is hard to use, open an issue on the project repository.
