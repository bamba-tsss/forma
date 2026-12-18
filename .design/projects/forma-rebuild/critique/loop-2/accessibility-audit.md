# Accessibility Audit: forma-rebuild (loop 2 re-audit)
> Phase: critique, loop 2 | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Standard: WCAG 2.2 Level AA (AAA informational) | Mode: design audit (specs, no running code)
> Scope: [INDEX](../design/INDEX.md) (loop-1 fix table + deferred list), screens [01](../design/screen-01-frame-navigation.md) to [12](../design/screen-12-revisao-bloco.md), `design/shared/*`, brand tokens and `components/*` (key, well, dial, set-module, rest-bar, knob-led, day-type-row, token-mapping), `forma.yml`, `STYLE.md`
> Baseline: loop-1 audit (archived in `loop-1/`). Context: private Android app, Pixel ~412 x 915 dp, pt-BR, gym use (sweaty hands, glare, one hand)
> Fixes: [accessibility-fixes.md](./accessibility-fixes.md) | Method: web criteria applied to native Android by intent (TalkBack, Switch Access, font scale, hardware keyboard)

## Verdict

**Not yet AA, but close: two Major findings stand between the spec and AA, both created by the new pinned WorkoutStrip.** All 8 loop-1 Critical/Major items are fixed or fixed-with-residual; no text or non-text contrast failure remains in the changed colours. The loop-1 white-on-white problem is solved (selected key bar, done key shape + `#1A9558`, input edge).

| Severity | Loop-1 open | New in loop 2 | Total open |
|---|---|---|---|
| Critical | 0 | 0 | **0** |
| Major | 0 (M3 closed with residual, see N2) | 3 (N1, N2, N3) | **3** |
| Minor | 4 (deferred: m1, m5, m6, m10) | 9 (N4 to N12) | **13** |

Criteria (WCAG 2.2 A + AA, 55 checked): **36 pass, 8 fail, 11 not applicable** (loop 1: 29 / 15 / 11). The 8 fails: 1.4.4 and 1.4.10 and 2.4.11 (Major, N1/N2), 1.3.4, 1.4.11, 3.1.2, 4.1.2, 4.1.3 (Minor only). N3 is a usability risk, not a strict SC failure.

## Loop-1 verification

Status: **Fixed** / **Partial** / **Not fixed** / **Deferred** (deferred = listed as such in INDEX).

| ID | Sev | Status | Evidence in the revised files |
|---|---|---|---|
| C1 KeyGroup selected state | Crit | **Fixed** | key.md: sunk face + 2 x 20 dp `c.ink` bar 6 dp above bottom (15.1:1 on well), legend ink vs ink 2, `radio` with `checked`/`selected`. Screens 02, 08, 10 repeat it. Not colour-dependent |
| C2 Done key | Crit | **Fixed** | Face `#1A9558`, `check_circle` Filled vs outline when pending, value ink vs ink 3, `checkbox` state. Recomputed below: face 3.57 on object, icon 4.80 on face |
| M1 Input boundary | Major | **Fixed** | 1 dp `c.edge #75757A` on Field / NumberField / search (well.md, STYLE, token-mapping, forma.yml). Recomputed: 4.27 on object, 3.77 on well, 4.09 on ground. Focus ring wraps outside it |
| M2 ConfirmKey timing | Major | **Fixed** | 8 s, 15 s with screen reader, announce on arm, icon-only swaps row text, `Desfazer` 10 s, hold prep 5/10/15 in Perfil (screen-09 line 36). Residual N11 (verify API) |
| M3 Font scale / fixed heights | Major | **Partial** | Caps 2.0 / 1.5 / 1.3 / 1.1, `minHeight` everywhere, KeyGroups wrap: done. But `typography.md` line 106 still has the old caps (N9), and the new workout strip and RestBar keys have no 200 % reflow rule (**N2**) |
| M4 Photo loop | Major | **Fixed** | Still by default, `INÍCIO / FIM` key 56, tap plays 2 cycles (4.4 s) then rests, reduce motion static (well.md, screen-11) |
| M5 Status messages | Major | **Fixed** | Polite live region on result LedLabels, `alert` + assertive on errors, auto-advance and hop announcements written in screen-03, Meter `accessibilityValue`. Residuals N5, N7 |
| M6 Hoje food row | Major | **Fixed** | Visible `Comida · faltam 820 kcal` + `1.680 / 2.500 KCAL`; name starts `Comida, faltam 820 quilocalorias: 1.680 de 2.500 hoje` (2.5.3 pass: starts with the visible words, "kcal" vs "quilocalorias" is a speech equivalent) |
| m1 Portrait only | Minor | **Deferred** | Documented exception (responsive.md). Still a 1.3.4 fail on paper |
| m2 Coach tab sphere edge | Minor | **Fixed** | tab-bar.md / screen-01: 1 dp `c.ink3` edge (5.17:1), selected 1.5 dp ink ring |
| m3 Meter / rest / CycleTrack | Minor | **Fixed** | Meter 2 dp ink end cap; rest fill solid `c.ink3` (4.56:1 on well); CycleTrack text `2 / 4` |
| m4 Orange key on sunk row | Minor | **Fixed** | Active well stops 8 dp before the key; orange sits on the module (2.91:1, the accepted pair) |
| m5 Food LED `on` / `off` ring | Minor | **Deferred** | knob-led.md still says `off` = 1 dp **seam** ring (1.13:1) while set-module.md says goal LED off = ink 3 ring: the two specs disagree (N9). Always beside words |
| m6 Switch thumb / track | Minor | **Deferred (partial)** | `c.edge` on the track is in token-mapping only; knob-led.md / day-type-row.md not updated. State is still carried by position + LED + label |
| m7 Quiet link | Minor | **Fixed** | Underline always on, ink legend (better than signal ink), 48/56 hit area |
| m8 Reading order | Minor | **Fixed** | screen-02 line 120 and screen-01: kicker/title, then ProfileKey |
| m9 Roles / labels | Minor | **Fixed** | `ModuleHeader` header role, Sequência row label, `≡ 2 DE 6` = `Ver sequência, exercício 2 de 6`. Residual N10 |
| m10 English names (LocaleSpan) | Minor | **Deferred** | Platform limit, later APK |
| m11 Autofill | Minor | **Fixed** | screen-09: `autoComplete`, `textContentType`, `importantForAutofill`, paste allowed |
| m12 Number validation | Minor | **Fixed** | `Digite um número, ex.: 72,5`, polite, no save (well.md, screen-03) |
| m13 Persistent labels | Minor | **Fixed** | well.md `Field`: label above, placeholder is the example; Notas `NOTA`, Comida `Refeição` |
| m14 Reduce motion list | Minor | **Fixed** | micro-interactions.md line 52 lists stack, SwapText, accordion, done fill |
| m15 ThinkingStates chatter | Minor | **Fixed** | First line only (screen-01) |
| m16 Hold prep | Minor | **Fixed** | Adjustable 5/10/15 |
| m17 Plate overlap / 11 dp chip | Minor | **Fixed** | Plate offset cap in responsive.md; chip `type.label` 12. (typography.md and token-mapping still permit 11: N9) |
| m18 Sheet focus | Minor | **Fixed** | screen-01: `setAccessibilityFocus` on title, return to opener, background `no-hide-descendants`. Residual N5, N10 |

Result: 7 Fixed + 1 Partial (M3) of 8 Crit/Major; 14 Fixed + 4 Deferred of 18 Minor. **Not fixed outright: none.**

## Contrast recomputed (WCAG relative luminance)

Surfaces: ground `#F2F2F0` L 0.887, object `#F7F7F5` 0.929, well `#E9E9E6` 0.813, ink `#141416` 0.0071.

| Colour | Linear RGB | L | vs object | vs ground | vs well | Needed | Result |
|---|---|---|---|---|---|---|---|
| Done face `#1A9558` | 0.0103 / 0.3006 / 0.0976 | **0.2242** | **3.57** | 3.42 | 3.15 | 3:1 (UI) | Pass on all three |
| Ink icon on done face | | | 0.2742 / 0.0571 = **4.80** | | | 3:1 (icon), 4.5 if read as text | Pass |
| Input edge `#75757A` | 0.1778 / 0.1778 / 0.1946 | **0.1790** | **4.27** | **4.09** | **3.77** | 3:1 | Pass. The edge sits between the well (inside) and the object/ground (outside), so the lower of the two applies: 3.77 |
| Ink 3 `#68686D` (rest fill, placeholder, off LED ring) | | 0.1395 | 5.17 | 4.94 | 4.57 | 4.5 text / 3 UI | Pass; tightest is text on well (4.57), do not lighten |
| Orange key `#FF5A1F` on object | | | 2.91 | 2.78 | | | Accepted exception (ink legend 5.90) |
| Strip `c.object` over ground | | | 1.045 | | | | Frame, separated by 1 dp seam; not a component boundary, no requirement |

Pending vs done no longer depends on colour: outline vs Filled `check_circle`, `checkbox` checked state, value ink vs ink 3. Hue is a redundant cue. **No new colour fails.**

## New elements

### WorkoutStrip ([screen-03](../design/screen-03-workout.md), [rest-bar.md](../../../branding/forma/patterns/components/rest-bar.md))

| Check | Result | Notes |
|---|---|---|
| Target size 56 dp (2.5.8) | **Pass** | Now line `minHeight` 56 (pressable only for rest/hold), A SEGUIR 56, 8 dp+ clear of footer keys (24 dp padding). Hop line has no action, so no target needed |
| Live region for rest and auto-advance (4.1.3) | **Pass with residual** | RestBar owns one hidden polite region (30 s / 10 s / end); strip has none, so no double speech. Auto-advance and hop are announced in the set-done string. Residual: N5 (silent behind a sheet), N7 (three messages at once) |
| Name, role, value (4.1.2) | Minor | A SEGUIR is a labelled `button`. Now line is pressable but its label is only `Descanso, 1 minuto e 24 segundos`: no role or hint for the scroll action (N6) |
| Reading order (1.3.2) | Pass | Last in order; same sheet is reachable from the header key at the top, so a screen-reader user does not have to traverse the page |
| Reflow at 200 % text, 412 dp (1.4.4, 1.4.10) | **Fail (Major, N2)** | Estimated strip height at scale 2.0: now line ~64 + A SEGUIR ~96 + seam + 24 inset = **~185 dp, about a quarter of the usable height**, permanently, while the rest runs. Name is "1 line with ellipsis" next to a never-truncated readout (`3 RODADAS` at 24 dp caps ~110 dp) and a chevron: about 190 dp for `Bi-set A · Leg Curl → Hip Thrust` at 42 dp type, so the name shows ~4 letters. The strip is the only place that names the next exercise without opening the sheet |
| Focus Not Obscured (2.4.11) | **Fail (Major, N1)** | The strip is absolute and outside the ScrollView, so the ScrollView viewport is the whole screen. When TalkBack, a keyboard or Switch Access moves focus to a dial, a RestBar key, the Notas row or a footer key, Android scrolls it *into the viewport*, which can leave it entirely under the strip. The spec accepts that the dials and RestBar keys sit under the strip with 4+ rows ("Fold") and relies on scroll-follow after a tick, which only handles the active done key and only by touch flow. Loop 1 passed this criterion only because there was no sticky overlay |

### Sequência and Notas sheets

| Check | Result | Notes |
|---|---|---|
| Focus trap (2.1.2, 2.4.3) | Pass | RN `Modal` is a separate Android window, so TalkBack cannot leave it; background also `no-hide-descendants`. Closes with `Fechar` (56), scrim, back |
| Focus on open / return | Pass | Title on open, back to the opener on close (screen-01, applies to all three sheets; the type-in sheet focuses its field and returns to the dial) |
| Rows | Pass | Each row ≥ 56, state in words (`1/3`, `AGORA`) not just the LED (1.4.1 pass). Residual N10 (labels only defined for the in-progress state; opener changes after a row pick) |
| Notas contents | Pass | `JOELHO · DOR 0-10` and `LOMBAR · DOR 0-10` NumberFields with 56 dp -/+, persistent `NOTA` label, `- Série` / `+ Série` 56 |
| Rest ends while a sheet is open | Minor (N5) | Plausible (the owner types a note between sets). The live region lives in the hidden background, so no spoken "descanso acabou"; chime and vibration still fire |

### FEITO correction line
Pass for 2.5.8 (whole well 56 dp), 1.4.3 (ink 15:1), 1.4.1 (words), 2.4.3 (sits after the kicker, before the title; label `Feito: série 3 de Romanian Deadlift, 72,5 quilos vezes 8. Corrigir`). Time limit (2.2.1): it disappears when the rest ends or after 10 s with no rest. Not an SC failure, because the same correction stays available by tapping the finished exercise in the Sequência sheet (an equivalent path; worth writing into the spec, N7). **Layout shift (N3, Major usability)**: the line is a ~64 dp block *above the hero* and inserts and removes itself, so every control below moves 64 dp up at the instant the rest ends, which is also when the done key turns orange and the owner reaches for it. A tap aimed at the old position can land on another row's done key (rows are 68 dp apart). Also nested controls (whole well pressable plus a `corrigir` quiet key inside): make it one node (N7).

### Bi-set layout
| Check | Result |
|---|---|
| Reading order | Pass: title (`Bi-set A: Leg Curl, depois Hip Thrust. Rodada 2 de 3`) -> why line -> hero -> section header (`header` role) -> rows (`Hip Thrust, série 2, ...`) -> dials -> RestBar. Rail is decorative |
| Unit counting | Pass: `3 DE 6` counts the group once; Sequência row `0/6` |
| Rest vs hop | Pass: strip now line `SEM DESCANSO · emende em Hip Thrust` vs `A SEGUIR · DEPOIS DO BI-SET` print different questions; announced once |
| Labels like `NO DIAL · A1 · S2` | Minor (N4): visible code text is read letter by letter (`A um, S dois`); the hero label `A1 · LEG CURL · S2 DE 3 · NO DIAL` is spelled out nowhere; the dial name stays `Peso da série 2` with two exercises on screen, so a screen-reader user does not know which exercise the dial edits. `NO DIAL ↑` in the row points at the hero, not at the dial it names (carry-over of loop-1 1.3.3 note, wording only) |
| Inactive-section rows 56 dp, goal line only on the active row | Pass |

### ConfirmKey timings
8 s default and 15 s with a screen reader, spoken on arm, `Desfazer` 10 s, disarm on blur or tap elsewhere: **Pass** for 2.2.1 (arming is a safeguard; running out loses nothing) and 4.1.2/4.1.3. Minor N11: the spec depends on `getRecommendedTimeoutMillis` "if RN exposes it"; Switch Access users with a long scan delay may still be cut off at 15 s. FEITO's auto-hide and the 10 s `Desfazer` are the other timed items; both have a permanent alternative.

### Text-scale cap at 1.1 on the 90 dp hero / 120 dp timer (pending the owner's OK)
**Assessment: passes 1.4.4 in intent, with a low-risk documented exception; recommend the owner accepts it.**
- 1.4.4 has no formal large-text exemption, so it is an exception on the letter of the criterion, not a pass.
- At 1.1 the hero is 99 dp: 3.1 times a 200 %-scaled 16 dp body (32 dp) and 1.8 times the largest `data` (56 at 200 %). The value is therefore legible far above any size the 200 % rule is trying to guarantee. Android 14+ non-linear scaling also flattens big sizes, so the cap costs little.
- The number is not hidden: it is also in the row once done (`data` up to 42 dp), in the dial's spoken value, and in the type-in sheet. The active row shows `NO DIAL ↑`, so the hero is the only large place for the active value: that is why a cap lower than 1.0 would not be acceptable.
- Layout is the reason (`102,5` is ~217 dp at 90 dp; 200 % would be 434 dp, wider than the screen).
- `type.timer` (120 dp) is unused per INDEX, so that half of the exception is moot: retire it.
- Condition: also list `data` 1.5 and `stat` 1.3 as caps (they too stop short of 2.0) in the same exception record (N12), and give the hero the overflow rule already in screen-03.

## 1. Perceivable (20 criteria: 9 pass, 4 fail, 7 N/A)

| SC | Result | Notes |
|---|---|---|
| 1.1.1 | Pass | Decorative plate, photos, LEDs hidden; icon keys labelled |
| 1.2.x | N/A | No media |
| 1.3.1 | Pass | Roles and states specified; headers on screens, modules, sections |
| 1.3.2 | Pass | Reading orders written; profile key order fixed |
| 1.3.3 | Pass | Words carry state; arrow wording note in N4 |
| 1.3.4 Orientation | **Fail (Minor)** | m1, portrait locked, deferred |
| 1.3.5 Input purpose | Pass | Fixed (m11) |
| 1.4.1 Use of colour | Pass | C1 and C2 fixed; every LED beside words. Remaining exception: food LED, redundant with the printed kcal |
| 1.4.2 | Pass | Chime is short and ends |
| 1.4.3 | Pass | See contrast table, tightest ink 3 on well 4.57 |
| 1.4.4 Resize text | **Fail (Major)** | Everything reaches 200 % except the capped numbers (accepted pending OK) and the strip / RestBar keys (N2) |
| 1.4.5 | Pass | |
| 1.4.10 Reflow | **Fail (Major)** | N2: RestBar three-key row and strip at 200 %; rest of app reflows by `minHeight`/wrapping |
| 1.4.11 Non-text contrast | **Fail (Minor)** | m5 (off LED ring seam 1.13:1 in knob-led.md) and m6 (Switch thumb); all changed colours pass |
| 1.4.12, 1.4.13 | N/A | |

## 2. Operable (20 criteria: 16 pass, 1 fail, 3 N/A)

| SC | Result | Notes |
|---|---|---|
| 2.1.1 / 2.1.2 / 2.1.4 | Pass / Pass / N/A | Dial has increment, decrement, activate; sheets trap and release |
| 2.2.1 Timing adjustable | Pass | ConfirmKey, `Desfazer`, hold prep, FEITO have a safe or equivalent path (N11 to verify) |
| 2.2.2 | Pass | Photo no longer loops |
| 2.3.1 | Pass | |
| 2.4.2 / 2.4.3 / 2.4.4-2.4.7 | Pass | |
| **2.4.11 Focus not obscured (min)** | **Fail (Major)** | N1 |
| 2.5.1 / 2.5.2 / 2.5.7 | Pass | Dial has tap-to-type; commit on release. (Layout shift N3 raises the 2.5.2 risk in practice) |
| 2.5.3 Label in name | Pass | Hoje food row fixed |
| 2.5.4 | N/A | |
| 2.5.8 Target size | Pass | Every workout target 56 dp, checked control by control (strip, FEITO, `PULAR`, sheet `Fechar`) |

## 3. Understandable (13 criteria: 11 pass, 1 fail, 1 N/A)
3.1.2 **Fail (Minor)**: English exercise names with a pt-BR voice (m10, deferred). 3.3.1, 3.3.2, 3.3.8, 3.2.x, 3.3.4, 3.3.7 pass (m11, m12, m13 fixed). 3.2.6 N/A.

## 4. Robust (2 criteria: 0 pass, 2 fail)
- **4.1.2 Fail (Minor)**: N4 (bi-set spoken names), N6 (strip now-line role/hint), N10 (Sequência row labels).
- **4.1.3 Fail (Minor)**: N5 (rest end silent behind a sheet), N7 (set-done + auto-advance + FEITO must be one queued string; `announceForAccessibility` calls interrupt each other on Android).

## 5. Mobile, motion, cognitive
- **Reach and targets:** all pass; the strip adds a fixed 57 to 114 dp (plus inset) at the bottom, on the thumb's side, which is good for reach and costs vertical space.
- **Glare:** unchanged requirement: the Pixel check of ground/object/well/done face in sunlight is mandatory (U3).
- **Motion:** reduce-motion list is complete; no flashing; rest fill and strip are not animated beyond the linear fill.
- **Cognitive:** a bi-set is one visible unit with `RODADA 2 DE 3` and one dial pair, a big improvement. Risk: `NO DIAL` wording (what "no dial" means is not obvious to a new fork user) and three simultaneous messages after the last set (N7).

## 6. AAA (informational)
1.4.6: unchanged (ink 2 and ink 3 do not reach 7:1; `#4B4B50` would). 2.5.5: pass. 2.4.12 (no focus hidden at all): fails until N1 is fixed. 2.3.3: pass. 2.4.13: pass.

## Summary

| | Pass | Fail | N/A |
|---|---|---|---|
| Perceivable (20) | 9 | 4 | 7 |
| Operable (20) | 16 | 1 | 3 |
| Understandable (13) | 11 | 1 | 1 |
| Robust (2) | 0 | 2 | 0 |
| **Total (55)** | **36** | **8** | **11** |

**Conformance: partial AA.** After N1 and N2 (spec changes only, no new visual language) the remaining fails are Minor, deferred or platform limits, and AA is reachable with documented exceptions: orange knob on ground/object (2.78 to 2.91), numeric size caps (hero 1.1, stat 1.3, data 1.5), portrait lock, English exercise names.

## Accessibility statement (draft, updated)
> Forma is a private training app built for one user and published as open source. We aim to meet WCAG 2.2 Level AA on Android. Known limits: the app runs in portrait only; exercise names and some coach cues are in English and are not tagged with their own language for TalkBack; the orange start key has a contrast of 2.8 to 2.9:1 against its background and is identified by its printed label and shadow; the largest numbers (set weight, rest time, daily totals) grow with the system font size only up to 110 %, 130 % or 150 % because they are already very large. If something is hard to use, open an issue on the project repository.
