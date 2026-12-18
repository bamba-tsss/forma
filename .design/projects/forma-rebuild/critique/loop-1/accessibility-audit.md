# Accessibility Audit: forma-rebuild
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Standard: WCAG 2.2 Level AA (AAA noted as informational) | Mode: design audit (specs, no running code)
> Scope: [INDEX](../design/INDEX.md), screens [01](../design/screen-01-frame-navigation.md) to [12](../design/screen-12-revisao-bloco.md), shared chunks, brand tokens (`forma.yml`, `color-system.md`, `typography.md`, `token-mapping.md`, component specs)
> Context: private Android app (Pixel 11, ~412 x 915 dp, pt-BR), used mid-workout with sweaty hands, in bright gym light, often one-handed
> Fixes: [accessibility-fixes.md](./accessibility-fixes.md) | Method note: WCAG web criteria are applied to native Android by their intent (TalkBack, Switch Access, font scale, hardware keyboard).

## Verdict

**Does not yet meet WCAG 2.2 AA as specified. It can reach AA with the fixes in the companion file.**
The brand has done a lot right: every text pair passes 4.5:1, targets are 48/56 dp, every dial has a tap-to-type path, destructive actions are confirmed, red is never the only carrier, and reduced motion is specified. The failures cluster in one idea: **white-on-white depth (1.04 to 1.13:1) is being asked to carry state and boundaries**.

| Severity | Count |
|---|---|
| Critical | 2 |
| Major | 6 |
| Minor | 18 |
| **Total** | **26** |

Criteria (WCAG 2.2 A + AA, 55 checked): **29 pass, 15 fail, 11 not applicable.** Of the 15 fails, 8 are Minor-only (unspecified props, platform limits).

## Computed contrast (WCAG relative luminance, sRGB)

Surfaces: ground `#F2F2F0` L=0.887, object `#F7F7F5` L=0.929, well `#E9E9E6` L=0.813, seam `#DCDCD8` L=0.714, ink `#141416` L=0.0071. Figures in `color-system.md` section 8 were re-computed and match (16.41 / 17.15 / 15.12, 3.42 / 3.57 / 3.15 and so on). New pairs are marked **new**.

### Text (needs 4.5:1; large >= 24 dp or 18.7 dp bold needs 3:1)

| Pair | Ground | Object | Well | Verdict |
|---|---|---|---|---|
| Ink 2 `#55555A` (labels, why lines, tab labels) | 6.61 | 6.91 | 6.09 | Pass |
| Ink 3 `#68686D` (captions, placeholders, `FIG.`) | 4.94 | 5.17 | 4.56 | Pass (well is tight) |
| Signal ink `#B4400F` (quiet keys, links) | 5.09 | 5.32 | 4.69 | Pass (**new**: well 4.69) |
| Ink on orange `#FF5A1F` / dome dark end `#E64A12` | 5.90 | 4.69 (**new**) | | Pass |
| Ink on green `#1FA463` / `#1A9558` | 5.74 | 4.80 (**new**) | | Pass |
| Ink on yellow `#FFC21A` | 11.38 | | | Pass |
| Ink on blue `#2E7CF6` / dome dark end `#2369D6` | 4.67 | 3.56 (**new**) | | Pass: only text on it is 28 dp `data` (large, needs 3:1) and the notch |
| Ink on photo/plate legend `20 KG` (ink 3 on `#ECECE9`) | 4.68 (**new**) | | | Pass (decorative anyway) |
| Disabled legends (ink 3) | | | | Exempt (disabled) |

**Result: no text contrast failures.** Smallest text is 12 dp (11 dp only inside chips). Minor: 11 dp chip labels are under the usual 12 dp floor (m17).

### Non-text (needs 3:1)

| Part | Against | Ratio | Verdict |
|---|---|---|---|
| Focus ring ink 2 dp, 2 dp offset | ground / object / well | 16.4 / 17.2 / 15.1 | Pass |
| Set green mark `#1A9558` LED | ground / object / well | 3.42 / 3.57 / 3.15 | Pass |
| Back blue LED / dial knob `#2E7CF6` | ground / object / well | 3.52 / 3.67 / 3.24 | Pass |
| Alert red LED (filled or 2 dp ring) | ground / object / well | 4.48 / 4.68 / 4.12 | Pass |
| Ink 3 ring (meaningful "off" LED), bars, dial ticks | object / well | 5.17 / 4.56 | Pass |
| Signal ink "now" tick and current dial tick | object / yellow fill | 5.32 / 3.53 (**new**) | Pass |
| **Done key face green `#1FA463`** | object / well / ground | **2.99 / 2.64 / 2.86** | **Fail** (C2) |
| **Signal orange key on the sunk active row** | well | **2.56** (**new**) | Below the accepted 2.78 / 2.91 exceptions (m4) |
| Signal orange knob (Hoje hub) | ground / object | 2.78 / 2.91 | Accepted exception (STYLE.md), ink legend 5.90 identifies it |
| **Yellow fill vs meter track** | well | **1.33** | Redundant with printed number (m3) |
| **Rest fill (ink 3 at 35% = `#BCBCBC`) vs track** | well | **1.56** (**new**) | Redundant with printed time (m3) |
| Food LED yellow | ground / object | 1.44 / 1.51 | Accepted exception; plus "off" ring is seam 1.13 to 1.28 (m5) |
| **Field / NumberField / search well boundary** | object / ground | **1.13 / 1.085** | **Fail** (M1) |
| **Selected key in KeyGroup (face `c.well` on well track)** | track | **1.0 (same colour)**; unselected keys 1.13 | **Fail** (C1) |
| White key `#F7F7F5` on module `#F7F7F5` | module | 1.00 (shadow only) | Pass: legend/icon names the key (text carries it) |
| Switch thumb (white dome) on well track | track | 1.05 to 1.22 (**new**) | Minor (m6); state also carried by the ink LED (15:1) |
| Coach sphere 24 dp (tab) on tab strip `#F7F7F5` | strip | about 1.1 to 1.2 (**new**, peach `#FFD9C7` L=0.750) | Minor (m2): label `coach` identifies it |
| CycleTrack empty segments | ground | 1.085 | Minor (m3): text `2 / 4` carries it |

## 1. Perceivable

| SC | Result | Notes |
|---|---|---|
| 1.1.1 Non-text content | Pass | Plate, sphere, photos, LEDs, strips `accessible={false}` with words elsewhere. Icon keys all labelled |
| 1.2.x Time-based media | N/A | No audio/video. Rest chime is an alert, not media |
| 1.3.1 Info and relationships | Pass | Radiogroup, progressbar, checkbox, switch, expanded states specified. Minor: ModuleHeader and SequenceModule rows lack role/state (m9) |
| 1.3.2 Meaningful sequence | Pass | Reading orders written per screen. Minor: profile key order differs between chunks (m8) |
| 1.3.3 Sensory characteristics | Pass | Minor: `NO DIAL ↑` points up while the dials are below the rows; the word carries it |
| 1.3.4 Orientation | **Fail (Minor)** | `orientation: portrait` locked ([responsive](../design/shared/responsive.md)). Justified by the one-user context, but a fork user with a landscape mount is shut out (m1) |
| 1.3.5 Identify input purpose | **Fail (Minor)** | E-mail / password fields have no `autoComplete` / `textContentType` in the spec (m11) |
| 1.4.1 Use of colour | **Fail (Critical)** | Done set = green face (2.99:1) with the same check icon as pending (C2). Selected KeyGroup key = tonal shift only (C1). Elsewhere LEDs always carry words: Pass |
| 1.4.2 Audio control | Pass | Rest chime is short, ends by itself; the 10 min silence track plays nothing audible; system volume applies |
| 1.4.3 Contrast (minimum) | Pass | See text table. Ink 3 on well 4.56 is the tightest; do not lighten |
| 1.4.4 Resize text | **Fail (Major)** | `maxFontSizeMultiplier` caps 1.5 / 1.3 / 1.1 stop short of 200%; fixed row heights (M3) |
| 1.4.5 Images of text | Pass | Plate legend is decorative; logo exempt |
| 1.4.10 Reflow | Pass | Designed and checked at 360 dp; no 2-D scroll. Minor at 320 dp / large font: plate text overlaps the plate (m17) |
| 1.4.11 Non-text contrast | **Fail (Critical + Major)** | C1, M1, plus Minor m2 to m6 |
| 1.4.12 Text spacing | N/A | Native text: no author-controlled spacing override |
| 1.4.13 Hover/focus content | N/A | Touch-first, no hover content |

## 2. Operable

| SC | Result | Notes |
|---|---|---|
| 2.1.1 Keyboard / Switch Access | Pass | Every action is a single tap or an accessibility action. Dial: `increment`, `decrement`, `activate`, `longpress`. Hardware keyboard needs `focusable` Pressables (assumed by the kit ring) |
| 2.1.2 No keyboard trap | Pass | Sheet closes via `Fechar`, back, scrim |
| 2.1.4 Character shortcuts | N/A | None |
| 2.2.1 Timing adjustable | **Fail (Major)** | ConfirmKey resets after 4 s (M2). Rest timer: Pass (advisory, `Pular`, +/-15 s). Hold prep 5 s fixed (m16) |
| 2.2.2 Pause, stop, hide | **Fail (Major)** | Exercise photo flip loops every 1.1 s with no pause except OS reduce motion (M4). Coach light-turn: essential loading indicator, Pass |
| 2.3.1 Three flashes | Pass | No flashes. Rest bar, LEDs: no blink by rule |
| 2.4.2 Page titled | Pass | Every screen has a header title |
| 2.4.3 Focus order | **Fail (Minor)** | Profile key last on Hoje, second in [navigation](../design/shared/navigation.md) (m8) |
| 2.4.4 / 2.4.5 / 2.4.6 | Pass | Rows say "Abrir ..."; tabs plus search; labels descriptive |
| 2.4.7 Focus visible | Pass | 2 dp ink ring, 2 dp offset (16:1). TalkBack uses its own focus box |
| 2.4.11 Focus not obscured | Pass | No sticky overlays on stack screens; tab bar and keyboard handled by padding |
| 2.5.1 Pointer gestures | Pass | Dial angular drag has tap-to-type; sheet swipe has `Fechar` |
| 2.5.2 Pointer cancellation | Pass | `onPress` fires on release; dial commits on release; 6 dp dead zone |
| 2.5.3 Label in name | **Fail (Major)** | Hoje food row shows `faltam 1.680 / 2.500 KCAL` but its spoken name says "faltam 820" (M6) |
| 2.5.4 Motion actuation | N/A | None |
| 2.5.7 Dragging movements | Pass | Dials: tap opens type-in with -/+ 48 dp keys; TalkBack actions |
| 2.5.8 Target size (min) | Pass | Floor 48 dp, 56 on workout. Done key 56 with 8 dp gap from the row tap area. AAA 2.5.5 (44) also passes |

## 3. Understandable

| SC | Result | Notes |
|---|---|---|
| 3.1.1 Language of page | Pass | pt-BR app |
| 3.1.2 Language of parts | **Fail (Minor)** | English exercise names and coach cues read with a Portuguese TTS voice; RN has no per-node language on Android (m10) |
| 3.2.1 / 3.2.2 / 3.2.3 / 3.2.4 | Pass | No context change on focus or input. Tabs, profile key, `Fechar`, `Voltar` consistent. Auto-advance of workout focus is user-initiated (a tick) |
| 3.2.6 Consistent help | N/A | No help mechanism |
| 3.3.1 Error identification | **Fail (Minor)** | Network/sync errors are text. Invalid numbers in Fields have no specified message (m12) |
| 3.3.2 Labels or instructions | **Fail (Minor)** | Meal, note and feedback Fields show only an example placeholder as visible label (m13) |
| 3.3.3 Error suggestion | Pass | `Tente o nome em inglês ou outro músculo`, offline copy |
| 3.3.4 Error prevention | Pass | ConfirmKey on every delete / finish / sign-out; undo on coach changes |
| 3.3.7 Redundant entry | Pass | Dial type-in is prefilled; goals persist |
| 3.3.8 Accessible authentication | **Fail (Minor)** | Paste / password-manager support not specified (m11) |

## 4. Robust

| SC | Result | Notes |
|---|---|---|
| 4.1.2 Name, role, value | **Fail (Minor)** | Strong for dial, done key, switch, accordion, meter. Gaps: ConfirmKey armed state, SequenceModule rows, ModuleHeader, header `2 DE 6` readout (m9) |
| 4.1.3 Status messages | **Fail (Major)** | Specified for set tick, rest, coach thinking and reply, Perfil. Missing for save confirmations, error lines, auto-advance, armed ConfirmKey (M5) |

(4.1.1 Parsing is obsolete in WCAG 2.2.)

## 5. Mobile, reach and gym conditions

- **Targets:** pass. Weakest spots: five stiffness keys at 360 dp are about 50 dp wide and `120 MIN` will not fit its legend (M3). Keys and quiet links have `minHeight` 48, which is correct.
- **Reach:** workout keys sit in the lower two thirds; header holds only back and a readout. Good.
- **Glare:** ground vs object is only 1.045:1 and depth is shadow. In sunlight or a dimmed screen modules, wells and the done key may merge. `color-system.md` already plans a Pixel check (ground `#EFEFEC`); treat it as required, not optional.
- **Sweaty thumb:** dead zone, tap path, `onPress` on release, 8 dp gap between row and done key: all good.
- **Edge gestures:** dials >= 24 dp from edges, swipe-back never overridden: good.
- **Locked phone:** rest end has chime (media stream), vibration (short rests) and text, so it is not audio-only.
- **Haptics:** none in the JS update; no non-visual per-detent feedback for dial turns yet (TalkBack users have `increment` and spoken value).

## 6. Cognitive

- Number first, one why line, three status rows max, one orange per screen: strong for 3.2 and cognitive load.
- Terms explained once (`ciclo de descarga`). Reading level plain.
- Risk: `faltam 1.680 / 2.500` reads as 1,680 remaining (M6). `NO DIAL ↑` is jargon-light but replaces the number in the active row (the hero holds it).
- Calm motion, no streaks, no celebration: good for seizure and attention sensitivities.

## 7. Motion and reduced motion

`useReduceMotion` is specified for coach light, dial snap, photo flip, meters, switch and sheets: good. Gaps (AAA 2.3.3, Minor m14): stack `slide_from_right`, SwapText, accordion and done-key fills are not listed. No parallax, no scale pulse, no flashing, no bounce: Pass for 2.3.1.

## 8. Custom control screen-reader map

| Control | Name / role / value | Verdict |
|---|---|---|
| Weight / reps dial | `adjustable`, "Peso da série 2", value "72,5 quilos", increment/decrement/activate/longpress | Pass |
| Back dial | `adjustable`, "Dor 3 de 10" | Pass |
| Plate hub knob | button, "Começar treino Lower A - Hinge, 6 exercícios, cerca de 60 minutos"; plate `accessible={false}` | Pass |
| Done key | `checkbox`, "Marcar série 2 como feita", checked state | Pass |
| KeyGroup | radiogroup / radio, "Lower A, próximo da rotação" | Pass; state cue visual fails (C1) |
| LED | `accessible={false}`, state in the row label | Pass |
| Switch / DayTypeRow | `switch`, checked, disabled plus hint | Pass |
| ConfirmKey | label swaps; no announcement or armed state for icon-only | Fail (M2, M5) |
| Meter | `progressbar`, "112 de 170 gramas" | Pass (add `min/max/now`) |
| TrendStrip / CycleTrack | hidden, summary on parent | Pass |
| Coach sphere / tab | decorative; unread in the label (`Coach, nova mensagem`) | Pass |
| Sheet | RN `Modal`; `accessibilityViewIsModal` is iOS-only (harmless; Android dialog window confines focus); focus move needs `setAccessibilityFocus` | Minor (m18) |

## 9. AAA (informational)

| SC | Result |
|---|---|
| 1.4.6 Contrast enhanced (7:1) | Ink and ink on keys pass. Ink 2 (6.09 to 6.91), ink 3 (4.56 to 5.17), signal ink (4.69 to 5.32) do not. `#4B4B50` would give ink 2 >= 7.13 on the well |
| 2.5.5 Target size enhanced (44) | Pass |
| 2.3.3 Animation from interactions | Partial (m14) |
| 2.4.13 Focus appearance | Pass (2 dp, 16:1) |
| 2.2.6 / 3.3.6 | Not assessed |

## Summary

| | Pass | Fail | N/A |
|---|---|---|---|
| Perceivable (20) | 8 | 5 | 7 |
| Operable (20) | 13 | 4 | 3 |
| Understandable (13) | 8 | 4 | 1 |
| Robust (2) | 0 | 2 | 0 |
| **Total (55)** | **29** | **15** | **11** |

**Conformance: partial AA.** Target after fixes: AA, with two documented exceptions (orange knob on ground/object, hero/timer font-scale cap).

## Accessibility statement (draft)

> Forma is a private training app built for one user and published as open source. We aim to meet WCAG 2.2 Level AA on Android. Known limits: the app runs in portrait only; exercise names and some coach cues are in English and are not tagged with their own language for TalkBack; the colour of the orange start knob has a contrast of 2.8:1 against its background and is identified by its printed label instead; very large numbers (set weight, rest timer) scale up to 110% with the system font size. If something is hard to use, open an issue on the project repository.
