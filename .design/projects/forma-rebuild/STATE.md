# Design State

## Project: Forma Rebuild
**Brand:** forma
**Started:** 2026-12-18
**Current Phase:** 5 (Build: critique passed in loop 3)
**Prettiness Level:** 0%

---

## Phase Progress

| # | Phase | Status | Started | Completed |
|---|-------|--------|---------|-----------|
| 1 | Brief | complete | 2026-12-18 | 2026-12-18 |
| 2 | Research | complete | 2026-12-18 | 2026-12-18 |
| 3 | Design | complete | 2026-12-18 | 2026-12-18 |
| 4 | Critique | complete | 2026-12-18 | 2026-12-18 |
| 5 | Build | complete | 2026-12-18 | 2026-12-18 |
| 6 | Review | pending | — | — |

## Git

| Field | Value |
|-------|-------|
| Branch | main (forma-rebuild merged 2026-12-18, branch deleted 2026-12-28) |
| PR | — |
| Issue | — |

## Screen Build Status
<!-- Populated during build phase — tracks per-screen implementation -->

| # | Screen | Build Status | Review Status |
|---|--------|-------------|---------------|
| 01 | frame-navigation | complete | pending |
| 02 | hoje | complete | pending |
| 03 | workout | complete | pending |
| 04 | treino | complete | pending |
| 05 | rotina | complete | pending |
| 06 | comida | complete | pending |
| 07 | coach | complete | pending |
| 08 | corpo | complete | pending |
| 09 | perfil | complete | pending |
| 10 | biblioteca | complete | pending |
| 11 | exercicio | complete | pending |
| 12 | revisao-bloco | complete | pending |

<!-- Status: pending | in-progress | complete | needs-revision -->

## Review Loops
<!-- Track critique → fix → re-critique cycles -->

| Loop | Date | Issues Found | Issues Fixed | Resubmitted |
|------|------|-------------|-------------|-------------|
| 1 | 2026-12-18 | Critique: Nielsen 37/50, brand 17/25 (Fail: workout targets < 56 dp), 4 critical design fixes; WCAG AA: 2 critical, 6 major, 18 minor | Design revision applied 18 Dec: all 4 critical + 10 important design fixes, WCAG 2 critical + 6 major, 14 of 18 minor, 8 of 10 polish (incl. brand-level STYLE/forma.yml/component changes; workout redrawn with option B strip, bi-set layout, `nextActive()` in `src/logic/sequence.ts`, scope.md amended). Deferred: I2 haptics APK (the owner), m1, m5, m6, m10, polish 7 and 10; listed in design/INDEX.md | yes (re-critiqued as loop 2) |
| 2 | 2026-12-18 | Re-critique: Nielsen 40/50, brand 20/25 (no dimension at 1); 1 critical (bi-set / 200 % text: weight to load leaves the screen, active row shows only `NO DIAL ↑`), 7 important, 8 polish; WCAG AA: 0 critical, 3 major (N1 strip covers focus: make it a flex sibling below the ScrollView; N2 strip/RestBar at 200 %; N3 FEITO line shifts the done key), 13 minor. Loop-1: all fixes verified except I3/I8/M3 partial (stale STYLE/typography/color-system text) | Design revision applied 18 Dec: C1 (active row always prints the weight; scroll-follow both ways; fold figures), all 7 important (I1 stable bi-set rows, I2/N3 FEITO row in the strip, I3 active-exercise line 21 dp, I4 "Read mid-set" list, I5/N2 compact strip ≤ 25 %, RestBar keys wrap, I6 tabs, I7 sheet rules, sheets stop above the strip), WCAG N1 (strip flex sibling), N2, N3, minor N4–N10 + N12, loop-1 I3/I8/M3/m5/m6 leftovers (identity color/typography/icon files, token-mapping, Comida one yellow), polish 1–5 and 7; the owner's no-cap decision on hero/timer applied. Deferred: N11 (RN API check at build), polish 6 (Pixel watch), polish 8 / I2 haptics (the owner), m1, m10, polish 10; listed in design/INDEX.md | yes (re-critiqued as loop 3) |
| 3 | 2026-12-18 | Re-critique: **Pass**. Nielsen 44/50, brand 22/25 (no dimension below 4), taste 68/75; 0 critical, 2 important (I1 keyboard over workout sheets = A11y N13; I2 stale lines in component-plan.md L41/L61 and icon-system.md L29), 6 polish; WCAG AA: 0 critical, 1 major (N13), 11 minor (N14–N20, N4 residual, deferred m1/m10/N11), 39 pass / 5 fail / 11 n.a. All loop-2 fixes verified in the files | To fix during build, before U6 (workout screen) | — |

## Status Values
<!-- pending | in-progress | complete | needs-revision | skipped -->

## Decisions
<!-- Key design decisions and rationale -->
- 2026-12-18 (the owner): Build the real app, "mixed native", shipped as a NEW APK when ready (not an EAS Update). Forma-drawn in RN: plate, dials, keys, set rows, modules (the brand). Android-native via Expo SDK 58 modules: bottom sheets / text fields where it helps (@expo/ui Jetpack Compose, or RN equivalents if a Compose piece can't take the Forma look), smooth dial gestures (react-native-gesture-handler + react-native-reanimated 4 + react-native-worklets), haptic ticks on dial steps and done keys (expo-haptics). Bump the app version (runtimeVersion = appVersion) so this JS never reaches the old APK through an update. The owner is away for a while; the owner installs the APK when back.
- 2026-12-18 (prototype feedback, the owner — binding, overrides screen specs where they differ):
  1. Dials: the knob body and its shadow never rotate (light is fixed); only the indicator mark turns.
  2. Dials live inside the active set: active row (value) → goal line ("Meta … · última vez …") → dials in a well → next set rows. No separate dial area at the bottom of the SetModule; RestBar stays at the module bottom.
  3. Supersets use exactly the same set rows as a single exercise (same heights, same goal line + dials under the active row); only a rail and a plain section name mark the pair. The group starts on exercise 1 (A1): each exercise's warm-ups come right before its own first set (A1 W → A1 S1 → A2 W → A2 S1 → rest → A1 S2 …), no rest between A1 S1 and A2's warm-up.
  4. −/+ number keys and other key pairs: 12 dp gap, keys never shrink (pain sheet, Perfil, Notas, superset, rotina editor).
  5. Coach leaves the tab bar: 4 tabs (hoje · treino · comida · corpo) in a floating pill + a separate round coach button beside it (like iOS's separate search button) holding the coach sphere, whose colour slowly moves; the highlight stays still. Refine later.
- 2026-12-18: Before building, the owner tests a clickable prototype (prototype/index.html). Build waits for their feedback.
- 2026-12-18 (critique loop 1): Workout bottom = option B "thin strip": only rest countdown + A SEGUIR pinned to the bottom; dials and the done key stay inside the scrolling set box (the owner chose B over the console after an interactive comparison).
- 2026-12-18: Workout screen = one exercise at a time with auto-advance (option B), confirmed by the owner after a side-by-side mockup. Supersets are focused as one unit (both exercises together); an "A SEGUIR" row in the set box always shows what comes next, tap → full sequence (the owner).
- 2026-12-18: Rebuild all screens; ship as ONE phone update after all are checked (the owner).
- 2026-12-18: Tabs: hoje · treino · comida · coach · corpo. Mais becomes a profile button in the top nav (the owner).
- 2026-12-18: Block section (current block + next-block proposal) moves from Mais to Treino (the owner). Profile key shows an LED when signed out (default, not objected).
- 2026-12-18: Hero weight and rest timer scale with the phone's text size, no cap (the owner).

## Notes
<!-- Session notes, observations, blockers -->
- 2026-12-28 home screen widget (app 1.2.0, new APK): the Hoje plate as an Android widget, one slot per exercise, hub = start / continue key, green check when done; small, wide and tall (with the exercise list) layouts. Files in `src/widget/`, words in `src/logic/widget.ts`. The owner tested it on the phone and approved it; merged to main.
- 2026-12-18 after the build (owner's feedback on the preview): tab bar has no background, pill + coach button float over the content (like Android WhatsApp); the coach sphere fills its whole round button (orange ring when selected); the selected tab is signal orange (owner's choice, a second orange on most screens). Tab screens pad with useTabBarSpace().
- 2026-12-18 motion (transitions.dev): success check on the done key (fade, turn from 80°, rise, left-to-right reveal; no blur, no bounce) and SubtleNumber rolling digits on both rest readouts. `transitions refine`: Sheet close (kit.tsx) now motion.fast + smoothOut (fixed 18 Dec). Left as is: done key presses to 0.97 and coach button to 0.96 vs 0.98 elsewhere.
- 2026-12-18 logo: the two-arc f is the logo (plate stays the Hoje hero). expo-splash-screen added so the launch screen shows it. expo-asset + expo-font added, Expo packages updated (expo-doctor 20/20), router `initialRouteName` → `anchor`.
- 2026-12-18 APK 1.1.0 build 3df5ed1c started on Expo's queue (same keystore). Phone checks still open: dial drag + haptics, scroll-follow, keyboard over the type-in sheet, rest chime with the screen locked, font scale 2.0, TalkBack. Next GSP phase: review.
- 2026-12-18 build: all 12 screens rebuilt on branch forma-rebuild (committed 801659c, merged to main). app version 1.1.0 → ships only as a new APK (gesture-handler, reanimated, worklets, haptics, @expo/ui installed). Checked in the signed-out web preview at 412 dp. Still to check on the Pixel: dial drag + haptics, scroll-follow, keyboard over the type-in sheet, rest alarm/chime, font scale 2.0, TalkBack. Known (both fixed 18 Dec): ~~workout hero shows timed sets in seconds ("300 s")~~; ~~a dial change on an unticked set is lost after visiting the exercise page~~; ~~Perfil still shows the tab bar~~ (fixed: the bar hides on Perfil).
- 2026-12-18 design revision (loop 1): workout = option B thin strip (now line + A SEGUIR), sequence in a sheet, Notas in a sheet, FEITO correction line, bi-set drawn as one unit; brand amended (56 dp workout targets, KeyGroup ink bar, done #1A9558 + filled icon, input edge #75757A, ConfirmKey 8/15 s, font caps 2.0, photo no loop, quiet links ink, sheet-rise/scroll-to). Open for the owner: expo-haptics in the ~27 Dec APK. (Hero/timer cap question closed 18 Dec: no cap.)
- 2026-12-18 design revision (loop 2): strip = flex sibling (viewport ends at it), rows FEITO / now / A SEGUIR, compact stacked layout above 1.3 (max 25 % height); active set row always prints its value; scroll-follow up and down; bi-set rows 56 everywhere + goal line slot above dials + active-exercise line 21 dp; workout sheets stop above the strip; hero wraps / fits width / pushes down at large text. Identity files (color-system, typography, icon-system) were also brought in line (done green, caps, tabs) since they held the stale text the critique named.
- 2026-12-18 design: 12 screen chunks + 6 shared in design/. Decisions needing the owner's eye are listed in design/INDEX.md (workout focus + overview, signed-out keeps COMEÇAR, no red outside the body, no haptics until the APK).
