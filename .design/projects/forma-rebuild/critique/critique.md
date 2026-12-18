# Critique (loop 3, re-critique)
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Reviewer: GSP design critic · Inputs: [../BRIEF.md](../BRIEF.md), [../STATE.md](../STATE.md), [../design/INDEX.md](../design/INDEX.md), all 12 screen chunks + 6 shared, brand `STYLE.md`, `forma.yml`, components (set-module, rest-bar, dial, key, well, knob-led, day-type-row, tab-bar, token-mapping), identity (color-system, typography, icon-system), [loop-2 critique](./loop-2/critique.md)
> Fixes: [prioritized-fixes.md](./prioritized-fixes.md) · Strengths: [strengths.md](./strengths.md) · Alternatives: [alternative-directions.md](./alternative-directions.md)

## Scores at a glance

| Lens | Loop 1 | Loop 2 | Loop 3 | Comment |
|---|---|---|---|---|
| Brand contract (STYLE.md) | 17 / 25 (Fail) | 20 / 25 | **22 / 25** | No dimension below 4. The "read mid-set" rule is now one list in STYLE, forma.yml and typography.md. Tabs agree everywhere |
| Usability (Nielsen) | 37 / 50 | 40 / 50 | **44 / 50** | The weight to load never leaves the screen. Bi-set hops don't reflow. The FEITO row no longer moves the page |
| Visual taste | 64 / 75 | 66 / 75 | **68 / 75** | Calmer workout, stable bi-set, one honest strip |

**Verdict: Pass.** The loop-2 critical (C1) is fixed in all four places that carried it: screen-03, set-module.md, STYLE "Dial", and forma.yml `dial.readout`. All 7 important fixes and the 3 WCAG majors (N1–N3) are in the files and agree with each other. No critical is left. Two important items remain, both small and documentation-level. (1) How the workout's in-screen sheets behave when the Android keyboard opens. (2) Three stale lines in component-plan.md and icon-system.md that still describe the pre-loop-2 FEITO well, a Modal-only Sheet, and "Filled icons never for state". Fix them during the build (U2/U3). They do not need another design loop.

---

## Loop-2 fix verification (checked in the files, not taken from the INDEX)

| Fix | Status | Evidence |
|---|---|---|
| **C1** weight never leaves the screen | **Verified** | Active row prints `72,5 KG × 8` / `90 KG × 10` in `type.data` ink with a `S2 · NO DIAL` tag: screen-03 L44–45, 99–100, 218. set-module.md SetRow "Value" L42 and Row states L51. STYLE Dial L101, forma.yml L232. `NO DIAL ↑` survives only in "retired" notes. Scroll-follow works both ways with the hero preferred (screen-03 L78–84, STYLE L160, micro-interactions L16). Fold figures re-derived (≈ 737 / 793 / 681 dp; bi-set ≈ 1,000; 2.0 + Largest) and they check out: 915 − 40 − (56 + 56 + 1 + 24) ≈ 738 |
| **N1** strip is a flex sibling | **Verified** | screen-03 "Screen frame" L20–28, rest-bar.md Frame L56, STYLE L103, forma.yml L242, responsive.md L14, component-plan L46. No `position: absolute` or measured padding left anywhere |
| **N2 / I5** large text | **Verified** | Strip cap 1.5, compact stacked layout above 1.3, ≤ 25 % of the window, FEITO moves to the sheet when over it (rest-bar.md L62–81). RestBar keys wrap to 2 rows (L25). Title 1.3 and why line 2 lines (screen-03 L211, 215). The compact height (≈ 204 dp at 2.0) is worked out, not guessed |
| **N3 / I2** FEITO doesn't move the page | **Verified** (one stale line) | FEITO is the top row of the strip and stays until the next exercise's first tick (screen-03 L144–160, rest-bar.md L57, micro-interactions L15, 22). Next done key is white during that rest, orange at rest end, and never moves. **Stale:** component-plan.md L61 `DoneLine` still says "well shown during the rest" (see I2) |
| **I1** bi-set rows stable | **Verified** | All rows 56 in both sections. Goal line sits in a fixed slot above the dials. Headers are equal height with or without `AGORA` (screen-03 L126, set-module.md L44–45, 65, STYLE L104) |
| **I3** active exercise at 21 dp | **Verified** | `Leg Curl · série 2 de 3`, `type.heading`, text-swap on each hop, plus `AGORA` on the section header (screen-03 L93, 212; set-module.md L60) |
| **I4** one "read mid-set" list | **Verified** | STYLE L143, forma.yml L302, typography.md L104 say the same: numbers ≥ 28, three 21 dp name lines, raise them if the bench test fails |
| **I6** tab docs | **Verified** | STYLE L81–82, forma.yml L211, tab-bar.md L21 (`minHeight` L36), navigation.md, icon-system.md L73. Only remaining `mais` is in strategy/voice-and-tone.md L139, which is marked "proposal" (harmless) |
| **I7** workout sheets | **Verified** | One at a time, stop at the strip's top, kicker repeats the rest, close before navigating, no auto-advance while open, global `Descanso acabou` (screen-03 L174–181, rest-bar.md L98–99, screen-01 L52, STYLE L105). **Gap:** soft-keyboard behaviour for these in-screen sheets is not defined (I1) |
| Loop-1 I3 / I8 / M3 leftovers | **Verified** | color-system.md done face `#1A9558` (L54, 112, 125, 184 keep `#1FA463` for the dome only). typography.md caps L106 and no 11 dp chip L102. Comida hero has one yellow part (screen-06 L23–25, 48), STYLE colour dose L38 |
| The owner: hero + timer, no cap | **Verified** | STYLE L303–304, forma.yml L114–115, typography.md L106, responsive.md L12, 19, rest-bar.md L20, screen-03 L214. The wrap → fit-width → push-down rule is sound because the row carries the number |
| Minor N4–N10, N12 | **Verified** | Bi-set spoken labels and dial names (screen-03 L299), global rest-end announcement (L181), now-line role and hint (rest-bar.md L58, 93), FEITO one button plus one queued message (L158, 230), value overflow (L219, set-module L42), knob-led off ring ink 3 (L59), Switch `c.edge` track (day-type-row L29), Sequência labels and announce-after-focus (L197), caps in one place (STYLE L303) |
| Polish 1–5, 7 | **Verified** | `FIM DA SEQUÊNCIA` scrolls to Terminar (L169). Colour-dose note. Bold bet 3 at 28 dp (STYLE L194). `type.timer` reserved (L289). BorderBeam "removed" (L360). Bi-set title `numberOfLines 2` (L211). First bi-set hint (L128) |
| Deferred | Accepted, not re-scored | Haptics until the APK, N11 RN API check, polish 6, m1, m10, polish 10 |

---

## 1. Strategy alignment
Every binding decision is now drawn, not only described: focus plus auto-advance, a bi-set as one unit, option B strip, hero and timer without a cap, five tabs plus the profile key, the block on Treino. The design takes B seriously instead of quietly rebuilding the console: the dials and done key stay in the scroll, and the strip only reports. Scope is still right for a single update. `sequence.ts` is the only new logic, it is fenced in, and it is tested.

## 2. Brand contract: 22 / 25

| Dimension | Score | Evidence |
|---|---|---|
| Constraint adherence | 5 | Every `never` holds on all 12 screens: no mono, glow, orb, red off the body, white on colour, Alert or bounce. One orange per screen, counted per chunk. `always`: 56 dp on the workout and its sheets, the read-mid-set list is now explicit and met, `minHeight` everywhere, number + why line |
| Pattern fidelity | 4 | SetModule, strip, sheets, KeyGroup, ConfirmKey and the Comida meters match their tables. Off: component-plan's `DoneLine` and `Sheet` rows describe the old well and a Modal-only sheet. Green `setGreenMark` LEDs are reused for "coach applied" (Rotina) and "added to routine" (Exercício), which stretches "green = set done" |
| Effects vocabulary | 5 | All motion maps to the 11 named techniques. The Switch's travel is now defined as key-sink (micro-interactions L28). Two screens still write "Switch slide" (wording only) |
| Intensity calibration | 4 | Variance 5 and motion 3 fit. Density 3 is still stretched by a bi-set (two sections, dials, rest track, ≈ 1,000 dp). It no longer reflows, and the owner chose one-unit focus |
| Bold bet presence | 4 | All six are present. Bet 4 is still the code-drawn plate (a brief constraint) and bet 5's detents wait for `expo-haptics` (deferred, not re-failed) |

## 3. Usability (Nielsen): 44 / 50

| # | Heuristic | Score | Why (walked through a task) |
|---|---|---|---|
| 1 | Visibility of system status | 5 | Rest A1 S2 → strip `DESCANSO 1:24`. Open Notas → the sheet stops above the strip and its kicker repeats `DESCANSO 1:24`. Rest ends → `DESCANSO ACABOU`, chime, and a global announcement even under the sheet. Hops say `SEM DESCANSO · emende em Hip Thrust` |
| 2 | Match with the real world | 5 | `RODADA 2 DE 3`, `emende em`, `DEPOIS DO BI-SET`, `FIM DA SEQUÊNCIA · Terminar treino` (now scrolls to the key instead of opening the sheet), `Comida · faltam 820 kcal` |
| 3 | User control and freedom | 4 | FEITO `corrigir` until the next tick, later via Sequência, untick, dial `Desfazer`, ConfirmKeys. Still costly: during a rest, `PULAR` and `±15 S` sit in the RestBar below the fold. It takes a tap on the now line plus a scroll, and at font scale > 1.3 the compact strip has no direct target for them |
| 4 | Consistency and standards | 4 | The workout story is consistent across screen-03, set-module, rest-bar, STYLE, forma.yml and responsive. Three build-facing files lag: component-plan (`DoneLine`, `Sheet`), icon-system L29 ("Filled… not for state", contradicted by the done key) |
| 5 | Error prevention | 4 | Keys never move. The white next done key during the post-exercise rest, stable bi-set rows, and no auto-advance under sheets are all good. Gap: the type-in sheet (`decimal-pad`) is an in-screen overlay sitting on the strip, and no rule says what happens when the keyboard rises. On 915 dp the keyboard (≈ 320) covers the sheet's lower ≈ 180 dp, where `Usar 75 kg` sits |
| 6 | Recognition over recall | 5 | **Loop-2 critical closed.** Bi-set, A2 S2, hero scrolled away: the row still reads `90 KG × 10`, the tag reads `A2 · S2 · NO DIAL` and the header reads `A2 · Hip Thrust · AGORA`. `A SEGUIR` is always visible |
| 7 | Flexibility and efficiency | 4 | Row tap, dial drag, type-in, long-press reset, two doors to the sequence. `+ Série` sits in the Notas sheet (deferred watch item). Rest controls are below the fold (see 3) |
| 8 | Aesthetic and minimalist | 4 | Nothing jumps any more. Small redundancy: layout A prints `NO DIAL` three times (hero label, row tag, dial label) |
| 9 | Error recovery | 5 | FEITO correction, calm error lines that say what is safe (`Tudo fica salvo no telefone`), retry keys |
| 10 | Help and documentation | 4 | First-time hints for auto-advance and bi-set, `FIG. 2 · PESO · GIRE OU TOQUE`. Long-press reset on the dial is still not discoverable (only the `Desfazer` after the fact) |

## 4. Accessibility (design level)
- N1–N3 closed: no focus can sit under the strip, the strip stays within 25 % at 200 %, and nothing shifts when the rest ends.
- Announcement design is mature: one queued message per tick, announce after focus returns, live regions only at 30 s / 10 s / end.
- Open: keyboard plus in-screen sheet (I1) is also a 1.4.10 / 2.4.11 risk at 200 % text. The `Usar 75 kg` key can end up under the keyboard with nothing to scroll.
- Contrast unchanged. The accepted orange and yellow exceptions are recorded in STYLE.

## 5. Content quality
Real data throughout (`72,5 KG × 8`, `1.680 / 2.500 KCAL`, `Faltam 58 g`, `212 TREINOS · 4.380 SÉRIES`). The voice is calm and exact, with no clichés or hype icons. Microcopy covers errors, empty states and offline. Only nit: the triple `NO DIAL`.

## 6. Implementation quality
- `sequence.ts` is a real spec: types, four functions, ordered rules, ten named tests. Build it first in U6.
- Scroll-follow has clear triggers and exclusions (finger down, dial drag, sheet open).
- Undefined: (a) keyboard with in-screen sheets (I1); (b) when the `DESCANSO ACABOU` now line leaves the strip (its height change re-runs scroll-follow at an arbitrary moment); (c) the Layout A drawing shows the RestBar at `1:30` with running keys while the strip says `1:24`.

## 7. Taste: 68 / 75

| Item | /5 | Note |
|---|---|---|
| Typography personality | 5 | Plex hero over Hanken title; 21/12 strip pair |
| Colour intentionality | 5 | Strip colourless; orange = press next, held to one |
| Spacing rhythm | 5 | No reflow on hops, FEITO in the frame |
| Shadow & depth | 4 | Unproven on device (U3 gym-light check planned) |
| Motion personality | 4 | Physical; detents wait on haptics |
| Content authenticity | 5 | Organic numbers everywhere |
| Component individuality | 5 | Strip as an instrument readout; dials with `FIG.` captions |
| Layout confidence | 4 | Bi-set page still long, now stable |
| Visual coherence | 5 | One material story across 12 screens |
| Surface texture | 4 | Drawn plate until the render |
| State completeness | 5 | Superset step table, states tables, large-text cases drawn |
| Responsive craft | 4 | 2.0 + Largest drawn; keyboard + sheet missing |
| Icon consistency | 5 | One family, `edit_note`, `play_arrow` |
| Image direction | 3 | Renders and photo treatment unproven on the Pixel |
| Overall impression | 5 | Distinctive and now coherent end to end |
