# Competitor UX
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · Brand-level audit (positioning, visuals): `.design/branding/forma/discover/competitive-audit.md` (not repeated)

Product-level look at **how** competitors handle the moments this rebuild touches: entering a set, rest, supersets, warm-ups, the start of a session, navigation. Marked *(observed)* = from store screens, reviews or common knowledge of the app, not from vendor docs; verify in the app before copying a detail.

---

## 1. Hevy (the app Forma replaced)

| | |
|---|---|
| Set entry | Table per exercise: SET · PREVIOUS · KG · REPS · ✓ *(observed)*. Values from last time are carried in; editing = tap the field, system numeric keypad *(observed)* |
| Set types | Tap the set number → warm-up / failure / drop / normal (hevyapp.com via search) |
| Warm-ups | Formula-based Warm-up Calculator (Profile › gear › Workouts), "Add Warm Up Sets" from the exercise menu |
| Rest | Ticking a set starts the rest timer; default per exercise, can be off per exercise |
| Supersets | "+ Add To Superset" from the ⋯ menu, any number of exercises; **Smart Superset Scrolling** jumps to the next exercise of the superset after a tick; colour-coded grouping *(observed)* |
| Navigation | Bottom tabs Home · Workout · Profile; settings behind a gear in Profile |

- **Strengths.** The fastest list-based logger; "keeps your place mid-set"; smart superset scroll removes a manual scroll per set; per-exercise rest defaults.
- **Weaknesses.** Small text fields in a dense table (sweaty thumbs, keyboard covers rows); every number has equal weight, so the current set isn't obvious; no "why" for a number; social chrome around the log.
- **Best-in-class moment.** Smart Superset Scrolling: the app moves for you, at exactly the moment your hands are busy.
- **The owner's own history.** The owner logged in Hevy until 4 Dec 2026; the "última vez 70 kg × 8" line in Forma is the PREVIOUS column made into a sentence.

## 2. Strong

| | |
|---|---|
| Set entry | List table like Hevy; an in-app keyboard exists at least for RPE (release notes mention an "RPE keyboard" fix and a keyboard stuck between fields) |
| Rest | Built-in auto countdown (vendor listing); reviewers report lock-screen notifications sometimes failing, later improved |
| Plates | Plate calculator, target weight → plates per side (reviewer: can't go the other direction) *(via search; may be StrongLifts-like)* |
| Navigation | Bottom tabs, templates as the start point *(observed)* |

- **Strengths.** "Simplest interface", trusted by veterans; templates make start one tap.
- **Weaknesses.** Spreadsheet feel; paywall at 3 templates; field-switching keyboard bugs show how fragile text-field logging is.
- **Lesson.** The lock-screen rest alarm is the feature people notice when it fails. Forma's chime/alarm pipeline must not regress in the rebuild.

## 3. Liftosaur (open source, scriptable)

| | |
|---|---|
| Set entry | Program pre-fills weight and reps; "tap once to say done" (user review). Changing on the fly is "a bit clunky" (Reddit quote on liftosaur.com). If a program omits weight, the field is empty and must be typed before finishing the set (Liftoscript docs) |
| Progression | Built-in Linear, Double and Rep Sum progressions, run after each workout; scripts can change weight, reps, RPE, even rest |
| Plates | Rounds to loadable weights and shows the plate breakdown per side |

- **Strengths.** The closest model to Forma's logic: the program decides, the lifter confirms. Plate rounding is honest.
- **Weaknesses.** Editing mid-set is the weak spot; plain utility UI.
- **Lesson.** If you pre-fill well, the deviation path is what users judge you on. Forma's dial is that path, so it has to be the best part.

## 4. StrongLifts 5×5

- **Pattern.** Big set circles. Tap a circle: it shows the target reps (done). Each further tap counts down (5 → 4 → … → 0). Rest timer starts on the tap (support.stronglifts.com via search).
- **Strengths.** One control does both "done" and "how many reps", with a huge target; ideal for sweaty thumbs and fixed programs.
- **Weaknesses.** Only works when the prescription is fixed; weight changes live elsewhere.
- **Lesson for Forma.** Reps misses are the most common deviation (did 6 of 8). A reps dial with ±6 detents covers it; the StrongLifts count-down is a possible shortcut but would overload the done key, which Forma keeps as a pure check (and as the only orange object). Not recommended, noted as an option.

## 5. Fitbod

- **Pattern** *(observed)*: algorithm builds the session; one exercise expanded at a time with large set values and a prominent "log set" action; recovery heatmap per muscle.
- **Strength.** Focus model: the current exercise is the screen.
- **Weakness.** Black box: weights change with no visible reason (brand audit). Forma's "why" line is the answer.

## 6. Outside the category: dial references

| Reference | What it teaches |
|---|---|
| TE OP-1 / OP-1 field encoders | Endless encoders with coarse detents and a value printed big on screen; the encoder is never the readout. Forma: hero number is the readout, the dial has no number of its own (dial.md) |
| Watch crowns (Wear OS rotary input, Apple Digital Crown) | One detent = one step with a haptic tick from the system haptics engine; value shown big on screen. Confirms: detent haptics should come from a system haptic primitive, not a generic vibration |
| iOS/Android wheel pickers | Inertia and overshoot make exact values slow; Forma's spec rightly has no inertia |

## 7. Pattern comparison matrix

| Moment | Hevy | Strong | Liftosaur | StrongLifts | Fitbod | **Forma (rebuild)** |
|---|---|---|---|---|---|---|
| Pre-fill | last session | last session | program | program | algorithm | rules + coach changes, with a why line |
| Confirm a set | ✓ per row | ✓ per row | tap set | tap circle | log set | done key 56 dp, face fills green |
| Change weight | text field | text field | edit set | elsewhere | edit sheet *(obs.)* | **dial** (drag) + tap-to-type |
| Change reps | text field | text field | edit set | tap to count down | edit sheet *(obs.)* | reps dial (±6) + tap-to-type |
| Current set obvious | weak | weak | medium | strong | strong | strong (sunk row + 90 dp hero) |
| Rest | auto, per exercise | auto | yes | auto | yes | auto, in-module track, locked-phone chime |
| Supersets | grouped + smart scroll | grouped | via program | n/a | yes | shared module, rail, `BI-SET A · 1 DE 2`, jump to partner |
| Warm-ups | set type W + calculator | set type | program | warm-up sets | auto | parsed `W` rows, not counted |
| Why a number changed | no | no | program text | no | no | yes, one line |

## 8. Opportunity gaps

1. **No one makes the current set the hero.** List loggers give every set equal weight. Forma's sunk active row + 90 dp number is genuinely different and fits the gym (bright light, distance).
2. **Deviation entry is weak everywhere.** Text fields (Hevy/Strong), clunky edits (Liftosaur). A good dial with a reliable tap-to-type is an open lane.
3. **Reasoning is invisible everywhere.** The why line under the hero number is unique; keep it on the focus screen, not hidden in a detail page.
4. **Calm rest.** Competitors' timers lean on colour/flash or overlays; an in-module track with a dependable locked-phone chime is both calmer and more reliable.
5. **Haptics are generic.** Nobody in the category uses detent haptics for value entry; with `expo-haptics` in the next APK, Forma can.

## 9. Best-in-class moments to study

- Hevy Smart Superset Scrolling (auto-move after a tick).
- StrongLifts big tap targets (one control per set, huge).
- Liftosaur plate rounding (show only loadable weights; Forma's `step_kg` does the same per exercise).
- OP-1: parameter big on screen, physical control without its own readout.

---

Sources (retrieved 2026-12-18): Hevy tutorial, track-workouts and supersets pages + App Store listing (via search; direct fetch returned 403), Strong App Store listing and reviews (via search), liftosaur.com (fetched), Liftoscript docs (via search), StrongLifts support (via search), brand discovery `competitive-audit.md`. URLs in [reference-specs.md](./reference-specs.md).
