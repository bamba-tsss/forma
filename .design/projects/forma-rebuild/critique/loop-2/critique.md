# Critique (loop 2, re-critique)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Reviewer: GSP design critic · Inputs: [../BRIEF.md](../BRIEF.md), [../STATE.md](../STATE.md), [../design/INDEX.md](../design/INDEX.md), all 12 screen chunks + 6 shared, brand `STYLE.md`, `forma.yml`, components, [../research/recommendations.md](../research/recommendations.md), loop-1 critique in [loop-1/](./loop-1/critique.md)
> Fixes: [prioritized-fixes.md](./prioritized-fixes.md) · Strengths: [strengths.md](./strengths.md) · Alternatives: [alternative-directions.md](./alternative-directions.md)

## Scores at a glance

| Lens | Loop 1 | Loop 2 | Comment |
|---|---|---|---|
| Brand contract (STYLE.md) | 17 / 25 (Fail) | **20 / 25** | No dimension at 1. Every workout target is 56 dp. Left over: stale tab docs, the "read mid-set ≥ 28 dp" rule says one thing in STYLE and another in forma.yml |
| Usability (Nielsen) | 37 / 50 | **40 / 50** | The strip makes `A SEGUIR` and the rest timer always visible. But in a bi-set, the number the owner is about to lift scrolls off the screen (new critical) |
| Visual taste | 64 / 75 | **66 / 75** | Hype icons are gone, the workout is calmer, the hero overflow is handled |

**Verdict: Fail (narrowly), one layout critical.** Both scores reach the pass line (Nielsen 40, brand 20) and every loop-1 critical is really fixed in the files. But the revision creates a new layout problem on the main screen. In a bi-set (and at large text), scroll-follow pushes the 90 dp hero number off the top. The active row only says `NO DIAL ↑`, so the weight to load is shown nowhere on screen. The rubric counts any critical that affects layout as a Fail. The fix is small and touches only [../design/screen-03-workout.md](../design/screen-03-workout.md) and `set-module.md`. Expect a Pass after it.

---

## Loop-1 fix verification (checked in the files, not taken from the INDEX)

| Fix | Status | Evidence / note |
|---|---|---|
| C1 `A SEGUIR` always visible | **Verified** | Pinned WorkoutStrip outside the ScrollView: screen-03 lines 15, 50–55, 130–139; rest-bar.md "WorkoutStrip"; STYLE "Workout strip"; forma.yml 240. ScrollView padding = measured strip + 24 |
| C2 bi-set drawn, one "next" brain | **Verified, solved differently** | Layout B, round order table, rest per round, warm-ups per section, `3 DE 6` counts the group once, `nextActive()`/`upNext()` spec + tests, scope.md amended (lines 54, 80). It differs from loop 1's advice: the title shows **both** names, and the active exercise is named only by a 12 dp label (`A1 · LEG CURL · S2 DE 3`). See I3. `sequence.ts` doesn't exist yet: that is a build item, not a defect |
| C3 56 dp on the workout screen | **Verified** | key.md `lg` row ("every key there"), dial.md 37, well.md, STYLE 56 and 141, forma.yml 140/194/231, screen-03 control by control, sheets' `Fechar` 56 (screen-01 line 52) |
| C4 one story for the workout | **Verified** | INDEX decision 1, screen-03, component-plan (`SequenceSheet`, `NotesRow`, `DoneLine`), micro-interactions and navigation all say "sheet". No "above the fold", workout thumb or scroll-to-sequence left. The **tab bar** now has its own stale story (new I6) |
| I1 correct the set just finished | **Verified** | `FEITO … corrigir` well, screen-03 117–128; the next done key stays white while it shows (set-module.md active row). Side effect: the page jumps (new I2) |
| I2 haptics | Deferred (as listed) | Real risk only if the ~27 Dec APK ships without `expo-haptics`. The dial (bold bet 5) would then wait for another APK. Ask the owner before that build |
| I3 mid-set text 21 dp | **Partial** | Strip name and hop line are `type.heading` 21. But STYLE line 141 still says "anything read mid-set ≥ 28 dp" with no exception, while forma.yml 296 records it. The two brand files disagree (I4) |
| I4 Hoje food row | **Verified** | screen-02 lines 44, 93, 120 (line, readout and spoken label agree) |
| I5 workout surface budget | **Verified** | STYLE 94, forma.yml 216, screen-03 58, set-module.md intro. The FEITO well is a short-lived 4th object above the hero (polish) |
| I6 quiet links in ink | **Verified** | STYLE 58, key.md 26–28; `Apagar treino`, `corrigir` are ink + underline |
| I7 hero overflow | **Verified** | screen-03 170, responsive 18 |
| I8 one coloured part on Comida | **Partial** | Verdict LED is ink (screen-06 57). The hero module still holds **two** yellow meter fills, and STYLE still says "at most one coloured part per module". Reword STYLE to "one colour, one job, per module" |
| I9 one orange under the back sheet | **Verified** | `scrimStrong` 0.5: screen-02 101, screen-01 52, token-mapping 49 |
| I10 gym-light check first | **Verified** | component-plan build order (U3) |
| A11y C1/C2, M1–M5 | **Verified** (spot-checked) | KeyGroup ink bar (key.md, screens 02/08), done `#1A9558` + Filled icon, `c.edge` input boundary, ConfirmKey 8/15 s, caps 2.0 + `minHeight`, photo still / 2 cycles, live regions |
| Polish 1–6, 8, 9 | **Verified** | `edit_note` (screens 04, 06), cycle said once, kicker without `02`, title `Comida`, 7-day average, preview cap 6, first auto-advance hint, `sheet-rise`/`scroll-to` in STYLE 155–158 |
| Polish 10 drawn plate | Partial (as listed) | `20 KG` legend yes, second ring of ticks deferred |

---

## 1. Strategy alignment
Every binding decision by the owner now shows up in the layout, not only in the intent: focus with auto-advance, a bi-set as one unit, `A SEGUIR` pinned and tappable, the thin strip (option B) with the dials in the scroll, five tabs, the profile key, the block on Treino, one update. The design respects their choice of B over the console and makes B work. The fold section (screen-03 line 61) honestly records the cost: with 4+ rows, the dials and rest keys sit under the strip. Scope is still right for one big update. The `sequence.ts` addition is fenced in (pure, tested, not copied into the coach function).

## 2. Brand contract: 20 / 25

| Dimension | Score | Evidence |
|---|---|---|
| Constraint adherence | 4 | All `never` rules hold (no mono, no glow, no red off the body, no white on colour, no Alert, no bounce). All 56 dp targets hold. Not 5: STYLE's `always` "anything read mid-set ≥ 28 dp" is met by neither the strip names and hop line (21) nor the active-exercise label in a bi-set (12). forma.yml documents the 21 dp exception; STYLE doesn't. Not scored 1 because the exception is written in the source of truth and was loop 1's own advice: it is a sync gap, not a hidden violation |
| Pattern fidelity | 4 | SetModule, strip, sheets, KeyGroup and ConfirmKey match their tables. Off: Comida hero module has two yellow fills (rule says one coloured part). The FEITO line is a tappable **well** (wells are for input or recess, not keys). tab-bar.md still specifies the old five tabs with `mais` |
| Effects vocabulary | 4 | Vocabulary now includes `sheet-rise` and `scroll-to`. micro-interactions still lists "key-sink + **slide**" for the Switch thumb. Slide is not a named technique: name it or map it to key-sink |
| Intensity calibration | 4 | Variance 5 and motion 3 fit. Density 3 is stretched in a bi-set: about 560 dp of module under about 420 dp of header, plus the strip |
| Bold bet presence | 4 | All six present. Bet 4 (renders) is still code-drawn; bet 5's detents wait for `expo-haptics` |

## 3. Usability (Nielsen): 40 / 50

| # | Heuristic | Score | Why (walked through a task) |
|---|---|---|---|
| 1 | Visibility of system status | 4 | Rest countdown and `A SEGUIR` are now visible wherever the owner scrolls, and the hop line says "no rest, go". Lost when a sheet is open: the sheet covers the strip, so the rest time disappears while the owner browses the sequence or types a note |
| 2 | Match with the real world | 4 | `RODADA 2 DE 3`, `emende em`, `DEPOIS DO BI-SET`, food row fixed. Mismatch: in the last position the strip reads `A SEGUIR · Terminar treino`, but tapping it opens the sequence, not the finish |
| 3 | User control and freedom | 4 | FEITO `corrigir` brings back the finished exercise, and the sequence jumps anywhere. After the rest it needs the sheet (fine) |
| 4 | Consistency and standards | 4 | The workout tells one story across files. The tab bar doesn't: STYLE (line 81), forma.yml 208, tab-bar.md and guidelines.html still list `mais` and `corpo` before `coach`. navigation.md overrides them, but the brand files are what a builder opens first |
| 5 | Error prevention | 4 | White next done key during the FEITO window, dial dead zone, ConfirmKeys. Not defined: what happens when Notas `− Série` removes the last pending set while the sheet is open (auto-advance under a sheet?), and sheets opening over sheets |
| 6 | Recognition over recall | **3** | **The new critical.** Bi-set, round 2, A1 S2 ticked: focus hops to A2 S2, whose goal line ends at about y ≈ 1,000 on a 915 dp screen (header block ≈ 416 with a two-line title, A1 section ≈ 250, A2 header + warm-up + 3 rows ≈ 300). Strip top with the hop line is ≈ 777, so scroll-follow scrolls ≈ 250 dp and the hero (y 300–384) leaves the top. The active row prints `NO DIAL ↑`, not its value. **Nothing on screen says "90 kg × 10"** while the owner loads the bar. Scroll-follow only scrolls down, so on the hop back to A1 the hero stays hidden. The same happens with 4+ sets, and always at font scale 2.0 |
| 7 | Flexibility and efficiency | 4 | Two doors to the sequence, row tap, dial, type-in, long-press reset. `+ Série` moved into the Notas sheet (one more tap for a common "one more set") |
| 8 | Aesthetic and minimalist | 4 | Workout page is calmer (no sequence module, notes folded). Two jumps hurt the calm: the FEITO well pushes title and hero down ≈ 64 dp and pulls them back up when the rest ends. Bi-set rows switch between 68 and 56 dp on every hop, so both sections reflow mid-superset |
| 9 | Error recovery | 5 | FEITO correction plus calm error lines that say what is safe |
| 10 | Help and documentation | 4 | First auto-advance hint, `FIG.` captions teach the dial. No first-time hint for the bi-set round order |

## 4. Accessibility (design level)
- **Large text (2.0):** strip rows grow to ≈ 160 dp + inset (rest-bar.md says so), and the title (Hanken Light 38, no cap) can reach 2 × 76 dp. The visible work area drops under ≈ 480 dp, so the hero and the active row are never on screen together. Fix in I5.
- The strip's no-double-announcement rule, the sheet focus handling (`setAccessibilityFocus`, `no-hide-descendants`) and the FEITO announcement joined to the auto-advance announcement are well thought out.
- Targets: all workout targets 56; Hoje preview rows 44 + hitSlop 2 = 48, AA-OK but tight (unchanged).
- Contrast unchanged from loop 1 (accepted orange and yellow exceptions recorded in STYLE).

## 5. Content quality
Real data, calm voice, no clichés; the sparkle and bolt icons are gone. New strings read well (`SEM DESCANSO · emende em Hip Thrust`, `A SEGUIR · DEPOIS DO BI-SET`, `FEITO · S3 · … · corrigir`). One wording miss: `A SEGUIR · Terminar treino` as a row that doesn't finish (polish 1).

## 6. Implementation quality
- `sequence.ts` is specified like a real module: types, four functions, ordered rules, ten named tests. Build it first in U6, as scope.md says.
- **Scroll-follow is one-directional** (screen-03 line 61: "if the new active row's bottom is under the strip's top"). In a bi-set the active row ping-pongs between sections, so it can land above the top edge too.
- **Sheets:** three sheets on one screen with no "one at a time" rule. The Sequência sheet's `+ Adicionar exercício` navigates away while a `Modal` is open. Define close-then-navigate.
- **Fold figure:** screen-03 says "915 − 113 − status bar ≈ 760". With the now line (114) and a 24 dp gesture inset it is ≈ 737. There is no fold figure for layout B at all; it needs one.
- Stale lines: component-plan Meter "caution LED over target" (now an ink ring); micro-interactions Switch "Comida/Hoje DayTypeRow" (Comida only); STYLE bold bet 3 "`DESCANSO 1:30` at 120 dp" (the rest is a 28 dp bar now); STYLE line 357 BorderBeam "re-coloured or removed" (it is removed); tab-bar.md RN `height: 64 + insets.bottom` (should be `minHeight`).

## 7. Taste: 66 / 75

| Item | /5 | Note |
|---|---|---|
| Typography personality | 5 | Plex hero over Hanken title; the strip's heading/label pair is crisp |
| Colour intentionality | 5 | Strip has no colour; orange stays "press next" |
| Spacing rhythm | 4 | Good, except the FEITO and bi-set reflow jumps |
| Shadow & depth | 4 | Unproven on device (U3 check planned) |
| Motion personality | 4 | Physical; detents still waiting on haptics |
| Content authenticity | 5 | Hype icons gone; real numbers everywhere |
| Component individuality | 5 | Strip as an "instrument readout under the panel" is a good idea |
| Layout confidence | 4 | Bi-set page is long and busy |
| Visual coherence | 5 | One material story |
| Surface texture | 4 | Drawn plate still needs the render |
| State completeness | 5 | Superset step table and states table are exemplary |
| Responsive craft | 4 | Overflow handled; large-text workout not |
| Icon consistency | 5 | `edit_note`, `play_arrow`, one family |
| Image direction | 3 | Renders and photo treatment still unproven |
| Overall impression | 4 | Distinctive; one layout bug from excellent |
