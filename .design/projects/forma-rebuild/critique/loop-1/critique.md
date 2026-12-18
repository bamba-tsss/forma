# Critique
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Reviewer: GSP design critic · Inputs: [../BRIEF.md](../BRIEF.md), [../STATE.md](../STATE.md), [../design/INDEX.md](../design/INDEX.md), all 12 screen chunks + 6 shared, brand `STYLE.md` + components, [../research/recommendations.md](../research/recommendations.md)
> Fixes: [prioritized-fixes.md](./prioritized-fixes.md) · Strengths: [strengths.md](./strengths.md) · Alternatives: [alternative-directions.md](./alternative-directions.md)

## Scores at a glance

| Lens | Score | Verdict |
|---|---|---|
| Brand contract (STYLE.md) | **17 / 25** | **Fail on a technicality**: workout-screen touch targets under 56 dp break an `always` rule, so one dimension scores 1. About 21/25 once fixed |
| Usability (Nielsen) | **37 / 50** | Good. The workout screen pulls it down: "what's next" and supersets don't fit the way they're promised |
| Visual taste | **64 / 75** | Level 5 (distinctive) on paper. Not checked on a real phone yet |

**In one sentence:** this is a confident, coherent and clearly authored design. Its weak spot is the screen that matters most. The workout screen's ASCII drawing was not redrawn after the owner's two late requests ("supersets as one unit" and "always see what's next"), and on a 915 dp phone neither request actually works as drawn.

---

## 1. Strategy alignment

- **Audience:** every screen is designed for "The owner mid-set, sweaty thumbs, bright light". The personas' rules (thumb zone, glare, one answer to "what now", calm, offline first) carry through to the chunks. The tinkerer only sets defaults and empty states, which is the right amount of attention for a secondary user.
- **Goal "enjoys and trusts their app":** trust is protected well. There is a parity checklist on the workout screen, logic is untouched, sign-out stays `scope: 'local'`, rest alarms are unchanged, and the one-update rollout plan has old-JS vs new-JS rules for the ~27 Dec APK. Enjoyment depends on the dial feeling good, and in the JS-only update it has **no haptic detent** (see Important I2).
- **Scope:** right-sized for a visual rebuild, but it is one big bang (11 routes plus a new kit) shipped while the owner trains daily. The unit plan (U1–U12 on a branch, `main` shippable) is the correct mitigation.
- **The owner's decisions are honoured in intent:** focus with auto-advance, supersets as one unit, an `A SEGUIR` row, five tabs, a profile key, block on Treino, one update. **Whether they're honoured in layout** is a different question, covered in §3 and §6.

### Consistency check asked for: INDEX vs screen-03 vs STATE
| Document | What it says about "what's next" |
|---|---|
| `STATE.md` (the owner's decision) | "an **A SEGUIR** row in the set box always shows what comes next, tap → full sequence" |
| `design/INDEX.md` decision 1 | "a **'Sequência' module below** lists every exercise with an LED to jump". **No mention of `A SEGUIR`**, and nothing on how supersets are focused beyond "(or superset pair)" |
| `screen-03-workout.md` main ASCII layout | Draws the SequenceModule but **not** the `A SEGUIR` row or the superset line. The "above the fold" sentence predates them |
| `screen-03-workout.md` "The owner's additions" | Adds `A SEGUIR` as the **last row of the SetModule**. Tapping it **smooth-scrolls** to the SequenceModule |
| `shared/component-plan.md` | Lists `Sheet` for "Workout (type-in, **overview**)", which implies the sequence opens in a sheet, not by scrolling |

The documents disagree on two things: (a) whether `A SEGUIR` exists at all (INDEX: no), and (b) whether the full sequence is a scroll target or a sheet. INDEX is the page the owner reads for their check, so today it under-reports their own request. Fix C4.

---

## 2. Brand contract (STYLE.md): 17 / 25

| Dimension | Score | Evidence |
|---|---|---|
| Constraint adherence | **1** (capped) | `Always: touch targets ≥ 56 dp on the workout screen` is broken on the workout screen by four controls: `Pular` (48 hit area), the header `2 DE 6` readout ("48 dp tap target"), the back key (48), and the NumberField −/+ keys inside the type-in sheet and on the knee/lombar scores (48, inherited from well.md/dial.md). INDEX's self-check says "Yes". A second, documented deviation: `Always: pressed = sinks … a short haptic tick` is dropped in the JS update. The reasoning is good, but STYLE was never amended. **Every** `never` rule is respected: no mono, no glow/orb/blur, no red outside the body, no white on colour, no nested cards, no Alert. That shows how cheap the fix is |
| Pattern fidelity | 4 | Module, keys, wells, LEDs, status rows and tab bar all match their pattern tables closely. Deviations: STYLE gives the workout screen **one** set module, but the design adds ExerciseNotes + SequenceModule. Comida's hero module carries two yellow meter fills plus a yellow verdict LED, against "at most one coloured part per module" |
| Effects vocabulary | 4 | micro-interactions.md sticks to the nine named techniques. Motions outside the vocabulary that appear unnamed: sheet slide-up, stack slide, switch thumb slide, and the new smooth-scroll to the sequence. All are calm, but they should be named in STYLE or mapped to `cross-fade` |
| Intensity calibration | 4 | Variance 5 (single column, plate bleeding off the right edge, `FIG.` captions) and motion 3 (physical only) fit. Density 3 is exceeded on the workout screen once the A SEGUIR, notes and sequence additions are counted (see §6) |
| Bold bet presence | 4 | All six bets are present: white on white everywhere, colour as parts, two type textures, real controls (plate hub, dials, back dial), coach sphere (tab, rows, header, summary, block). Bet 4 (pre-rendered objects) is only partly there (code-drawn plate), and bet 5's "fun" loses its detent haptic in the JS update |

**Signal-ink leakage (pattern-level, worth a STYLE refine):** quiet keys print in `c.signalInk` (key.md). On the workout screen, the orange done key shares the screen with `Pular`, `Apagar treino` (destructive) and the dial's current tick, all in the orange family. Orange stops meaning only "press this next" when the delete link is orange too.

---

## 3. Usability (Nielsen): 37 / 50

| # | Heuristic | Score | Why (walked through a real task) |
|---|---|---|---|
| 1 | Visibility of system status | 3 | The rest bar, LEDs, sphere-turning-while-busy and profile-key LED are all good. But **during a set the two things the owner asked to always see fall below the fold**. With 1 warm-up and 3 sets: header and hero ≈ 350 dp, SetModule ≈ 760 dp, so `A SEGUIR` ends near y ≈ 1,100 on a ~890 dp visible area, and the RestBar's ±15 s keys are cut off too. In a superset (2 × 3 rows + 2 section headers) it ends near y ≈ 1,400 |
| 2 | Match with the real world | 4 | Plain pt-BR, their own terms (`bloco > ciclo > treino > série`, `ciclo de descarga` explained once), `NO DIAL` is a nice touch. One mismatch: Hoje's `Comida · faltam · 1.680 / 2.500 KCAL` says "remaining" but shows "eaten / target" (its a11y label says "faltam 820") |
| 3 | User control and freedom | 3 | Undo exists in many places: untick, dial long-press with `Desfazer`, ConfirmKeys, coach-change undo. But **auto-advance takes away the just-finished exercise**. Common case: The owner taps done on the pre-filled `× 8` but actually did 7 on the **last** set. Focus has already jumped to the next exercise, so fixing it means scroll → Sequência → tap row → tap S3 → dial |
| 4 | Consistency and standards | 3 | One header language, one kicker system, one key family: excellent. Docs disagree on the sequence (above). Comida's title `Hoje` collides with the Hoje tab. The live workout wears `02 TREINO` although it's launched from Hoje. micro-interactions/component-plan still mention a workout photo thumb that screen-03 removed |
| 5 | Error prevention | 4 | 6 dp dial dead zone, ScrollView lock while dragging, 8 dp gap between row and done key, ConfirmKeys on every destructive action (and two one-tap deletes fixed), offline-safe saves. Risk: during rest the next exercise's done key is already orange, so an early tap logs a set nobody did |
| 6 | Recognition over recall | 4 | `Meta 8 · última vez 70 kg × 8`, why lines, superset line, sequence LEDs, rotation LED on Hoje: the app remembers for them |
| 7 | Flexibility and efficiency | 4 | One-tap done on pre-filled sets, then dial, then type-in sheet, then long-press reset: a good novice-to-expert ladder. "Machine taken" re-ordering works through the sequence (2 taps). Food favourites `DE NOVO` |
| 8 | Aesthetic and minimalist | 4 | Most screens hold "one hero + ≤ 3 surfaces". Hoje repeats the cycle (why line `ciclo 2 de 4` **and** chip `CICLO 2/4`). The workout screen is the densest page in the app, right where calm matters most |
| 9 | Error recovery | 4 | Errors are written as plain, calm sentences that say what's safe: `Sem conexão. A refeição fica salva; peça a estimativa depois.`, `Este treino não existe mais.` |
| 10 | Help and documentation | 4 | `FIG. 2 · PESO · GIRE OU TOQUE` teaches the dial. Empty states name one next step. The deload term is explained once. Nothing explains auto-advance the first time it happens |

---

## 4. Accessibility (WCAG 2.2 AA, design-level)

- **Strong:** adjustable role and actions on all three dials, plus a tap-to-type sheet. Reading orders are written per screen. Live announcements are limited to set done and rest 30 s / 10 s / end. No automatic focus moves. Every LED is paired with words. Reduce-motion has one hook. `maxFontSizeMultiplier` is set per role.
- **Targets:** the 56 dp rule is broken on the workout screen (see §2). Hoje preview rows are 44 + `hitSlop` 2 = 48: OK by AA, tight in a gym.
- **Contrast (computed):** ink 3 `#68686D` on object `#F7F7F5` = 5.2:1 ✓; on well `#E9E9E6` = **4.56:1**, a hair over AA. It's used for placeholders and pending-row values. Research said "no ink 3 inside wells", so check that the active (sunk) row never shows ink 3. Green done face vs object ≈ 3.0:1, right at the 1.4.11 line. Orange knob 2.8:1 and food LED 1.4:1 are accepted exceptions.
- **Non-text contrast of white keys:** white keys on white modules are told apart only by shadow (ground vs object 1.045:1). Their legends carry identification, so this passes, but in bright gym light keys like `+ Série` may read as plain text. Check on the Pixel at full brightness.
- **Mid-set reading size:** STYLE says "anything read mid-set ≥ 28 dp". The superset instruction `Sem descanso: emende em Hip Thrust` and the `A SEGUIR` name are 14–16 dp, yet they are exactly what the owner reads between sets.
- Full audit: `accessibility-audit.md` / `accessibility-fixes.md` (auditor chunks).

## 5. Content quality

- Real, organic data throughout (`72,5 KG`, `1.680 / 2.500`, `14.200 de 16.700 kcal`, `212 TREINOS · 4.380 SÉRIES`). No lorem, no clichés, voice is "exact, calm, plain". Microcopy is authored for errors, empty states, ConfirmKeys and signed-out states.
- Fix: `Comida · faltam` + eaten/target (I4). Two hype icons break the calm voice: `✦ auto_awesome` (the generic "AI sparkle") on `Planejar o próximo bloco` / `Pedir uma nova versão` / `Pedir estimativa`, and `⚡` on `Começar hoje mesmo`.
- `NO DIAL ↑`, `FIG.` captions and `DESCANSO ACABOU` are good examples of the TE wit living in the objects, not the sentences.

## 6. Implementation quality and feasibility

- **The workout fold maths (the main finding).** Rows 68, dials 120 + caption, RestBar ≈ 110 with keys, A SEGUIR 56, module padding and seams add up to ≈ 760 dp of module under ≈ 350 dp of header and hero. set-module.md claims "fits on 915 with 3 sets"; that was true before warm-ups, goal lines, adjust keys and A SEGUIR were added. **A row placed last inside a scrolling module can't be "always visible".** It needs to be pinned outside the ScrollView (C1).
- **Superset focus is described, not drawn (C2).** Undefined: which exercise name is the title (it should swap A ↔ B with text-swap), whether the dials sit after both sections, how rest shows between rounds, where each exercise's warm-ups go, what `2 DE 6` counts, and how the superset line relates to `A SEGUIR` (both answer "what's next" with different answers).
- **One "next" brain.** `nextActive()` is proposed in `src/logic/`, but scope.md puts "any change to logic" out of scope. Today's `nextUp()` in `workout/[id].tsx` (which writes the lock-screen rest notification) doesn't alternate superset sets. If A SEGUIR, the superset line and the notification don't all come from one function, the phone will say three different "next" things.
- **JS-only constraints are handled carefully:** PanResponder dial, ticks drawn from Views (no SVG/Skia), guarded `requireOptionalNativeModule` for haptics, fonts as JS assets, `boxShadow`/`backgroundImage` already proven on the installed APK. `mixBlendMode`/`filter` on photos is marked "confirm on the Pixel" with a fallback. RN `Modal` `navigationBarTranslucent` needs RN ≥ 0.78 (✓ 0.88).
- **Timing opportunity:** nothing ships before the owner is back on 28 Dec, and the APK is ~27 Dec. Adding guarded `expo-haptics` to **that** APK means the dials arrive with real detents on day one (I2).
- Motion: smoothOut everywhere, no bounce, native driver for transforms, no LayoutAnimation on Android. Good.

## 7. Taste: 64 / 75 (Level 5, on paper)

| Item | /5 | Note |
|---|---|---|
| Typography personality | 5 | Hanken Light titles over Plex Cond caps numbers, with matched cap heights. A real pairing, not a default. ~9 sizes vs the "about six" goal |
| Colour intentionality | 5 | Neutral plus single accent, done properly (TE). Each colour has one job |
| Spacing rhythm | 4 | 24 / 16 / 12 / 8 scale held everywhere; the workout page loses its rhythm under the fold pile-up |
| Shadow & depth | 4 | Ink-tinted, light from top-left, three material states. Unproven on device |
| Motion personality | 4 | Physical, restrained. Missing the haptic half of the dial |
| Content authenticity | 4 | Specific, their data, their words; two hype icons |
| Component individuality | 5 | Plate hub start key, dial with `FIG.` captions, LEDs, coach sphere, raised vs sunk chat voices |
| Layout confidence | 4 | Plate bleed is a bold move; everything else is a safe single column (by design) |
| Visual coherence | 5 | One material story from tab bar to block review |
| Surface texture | 4 | Matte plastic via depth only; the drawn plate must not look like a CSS circle |
| State completeness | 5 | Every chunk has default / loading / empty / error / special states |
| Responsive craft | 4 | 360 dp, font scale, insets, keyboard all handled. The hero number can overflow at `102,5 KG × 12` on 360 dp |
| Icon consistency | 4 | One family (Rounded 300). `auto_awesome` / bolt are off-voice |
| Image direction | 3 | Renders not made yet. Library photos show people (brand says objects), softened with desaturate + multiply |
| Overall impression | 4 | Someone would ask who designed it, once the plate render exists |
