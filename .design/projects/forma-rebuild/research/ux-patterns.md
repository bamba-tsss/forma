# UX Patterns
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · Brand: `.design/branding/forma/patterns/` (not repeated here)

Product type: **a strength-training logger used mid-session**, one user, one phone, one hand, bright light, sweaty thumbs, 60–90 s between sets. The patterns below are about that loop, not about the brand's look.

---

## 1. The core loop: pre-fill, confirm, rest

Every mature logger converges on the same loop: **the app proposes the set, the lifter confirms it with one tap, the rest timer starts by itself.**

| Product | How the loop works | Source |
|---|---|---|
| Hevy | Previous weight/reps are carried into the new session; "tap the checkmark next to each set to mark it as complete and trigger the rest timer" | hevyapp.com tutorial / App Store listing (search, 18 Dec) |
| Liftosaur | "It just tells me the weight and reps and I tap once to say done" (user review on liftosaur.com) | liftosaur.com |
| Reps, Liftly (newer apps) | "Every lift opens on the weight you used last time, so most sets take one tap" | App Store listings |
| Forma today | `suggest()` pre-fills from the rules; the done key ticks the set and starts the rest alarm | `workout/[id].tsx` |

**Implication for the rebuild.** Most sets need **zero edits**: Forma's pre-fill comes from progression rules, so the number is usually right. The **done key is the primary control**; the dial is the exception path (missed reps, a machine that's set differently, a lighter day). The layout must make "tap done" the shortest possible action and must never let the dial get in its way (no accidental turn when reaching for done). See [recommendations.md §Key decisions](./recommendations.md#key-decisions).

## 2. Entering a different number: the six patterns

| Pattern | Who uses it | Small change (±1 step) | Big change (±10 kg) | Error risk | Sweaty thumb | One hand, eyes half on |
|---|---|---|---|---|---|---|
| Inline field + system numeric keypad | Hevy, Strong (observed) | Slow: tap, clear, type, close keyboard | Fast if you know the number | Typos (72,5 → 725), keyboard covers the set list | Poor (small fields) | Poor |
| Custom in-app keypad | Strong (an RPE keyboard is mentioned in its release notes) | Medium | Fast | Lower (no system keyboard quirks) | Medium | Medium |
| −/+ steppers | Forma today (`Stepper`), many apps | Fast (one tap) | Slow (8 taps for +20 kg at 2,5) | Low | Medium (48 dp keys) | Good |
| Tap-to-cycle reps | StrongLifts (tap a set circle: shows target reps, each further tap counts down) | Fast for "did fewer reps" | n/a | Overshoot means cycling around | Good (big circle) | Good |
| Swipe to adjust, tap to confirm | Straight Set (App Store listing) | Fast | Medium | Accidental swipes in a scrolling list | Medium | Good |
| Rotary dial with detents | Forma (brand), hardware (TE OP-1 encoders, watch crowns) | Fast (one detent) | Medium (needs a range window) | Low if detents are coarse and drag has a dead zone | Good if the touch area is big and a tap is never read as a turn | Good |

**Evidence.** No study compares all of these head-to-head (search 18 Dec). The closest:
- Lanoix et al. 2023 (Polytechnique Montréal, touchscreen vs mechanical widgets): **rotary knobs were fastest for small changes; virtual keypads had lower workload** and discomfort than knobs and drag widgets. → The dial wins exactly where Forma needs it (±1–3 steps from a pre-fill); keep a keypad path for big jumps.
- NN/g "Sliders and knobs": coarse controls must be **continuously linked to a text field** that shows the value; typing is the simplest way to hit an exact value; show the default with a tick mark and offer a reset. → Forma's hero number + tap-to-type + prescribed tick + long-press reset already match this.
- Bierkandt et al. 2009: a disc/rotary concept was significantly better for wide-range numeric input than alternatives. → Supports the windowed dial (±8 steps, re-centres on release).

## 3. Making a touch dial fast (detents, gain, haptics, tap-to-type)

| Lever | Recommendation | Why |
|---|---|---|
| Detent size | One detent = one `step_kg` (2,5 kg / 5 lb), one rep; ≥ 15° per detent on the weight dial (270° / 17 ticks ≈ 16,9°) | At 120 dp ring, 16,9° ≈ 9 dp of thumb travel at the rim: big enough not to skip, small enough for ±3 in one move |
| Dead zone | Turn starts only after 6 dp movement; tap = < 4 dp and < 250 ms (dial.md) | A wet or shaky tap must never change the weight |
| Two drag modes | Angular (around the knob) **and** linear vertical (12 dp per step, up = more) | Thumbs drag up/down far more naturally than they draw arcs; vertical drag is what most users will actually do |
| No inertia | Value follows the finger only; no fling, no overshoot | Predictable; matches STYLE "no bounce" |
| Window | Show ±8 steps around the prescription; re-centre on release | Keeps detents wide; NN/g's "default tick" is the prescribed tick |
| Commit | Live hero number while dragging, **save on release** | Avoids a SQLite write + sync per detent |
| Tap-to-type | Tap opens a NumberField sheet, `decimal-pad`, comma accepted, prefilled and selected | The fastest path for a big jump (Lanoix: keypads = lower workload) |
| Reset | Long-press 500 ms → prescription + `Desfazer` for 4 s | NN/g: offer a reset to default |
| Haptics | Per-detent tick **only with a real haptics API** (Android `SEGMENT_TICK`/`CLOCK_TICK`). With RN `Vibration` only: no per-detent buzz; one short buzz at most on commit | Android haptics guidance: "Given the choice of buzzy haptics or no haptics for touch feedback, choose no haptics"; avoid `Vibrator.vibrate(long)` one-shots, which is what RN `Vibration` calls. See [technical-research.md §4](./technical-research.md#4-haptics) |
| Visual detent | Notch snaps to each tick (90 ms ease, instant with reduce-motion); current tick `signalInk`; hero number swaps | Without haptics, the snap + number change is the detent feedback |

## 4. Rest timer

| Pattern | Seen in | Forma |
|---|---|---|
| Auto-start on set done | Hevy, Liftosaur, Gym Log | Keep (today's behaviour) |
| Per-exercise default rest, editable | Hevy (Settings › Workouts › Default Rest Timer, per exercise off) | `routine_items.rest_s` |
| ±15 s and skip while running | Hevy (observed), most loggers | RestBar optional `−15 S` / `+15 S` code keys + `Pular` quiet link |
| Alarm when the phone is locked | All; Strong reviews complain when it fails on the lock screen | Keep `scheduleRestEnd` + media-stream chime unchanged; it is the part users notice most when it breaks |
| Full-screen countdown overlay | Some apps | Avoid: the brand puts rest inside the set module, and an overlay hides the next set's done key |
| Timer derived from an end timestamp | Robust apps | RestBar spec: `restEndsAt`, interval reads `Date.now()` (fixes the lint error) |

## 5. Supersets and warm-ups

- **Supersets.** Hevy: "+ Add To Superset" from the exercise menu, any number of exercises, and **Smart Superset Scrolling** moves to the next exercise of the superset after a set is ticked. Forma today prints `Sem descanso: emende em X` / `Depois descanse 1:30 e volte para Y`. Pattern to keep: **after ticking A1, the active row jumps to B1 with no rest; after the last exercise of the round, rest starts and the active row returns to A2.** In the one-module design this means the "next active row" logic must be superset-aware, and the explanatory line stays (it is the "why" line of a superset).
- **Warm-ups.** Hevy marks a set as warm-up by tapping the set number (menu: warm-up / failure / drop / normal) and has a formula-based warm-up calculator. Forma's warm-ups come from the routine text (`40 kg x 8`) and are already separate (`W1`, `sets.kind='warmup'`, 60 s rest). Pattern: warm-ups above working sets, visibly different code (`W` vs `S`), excluded from progression and said so once (`AQUECIMENTO · não conta na progressão`).

## 6. Workout screen structure: list vs focus

| Model | Seen in | Strength | Weakness |
|---|---|---|---|
| **Scrolling list of every exercise**, each a card of set rows | Hevy, Strong, Forma today | Overview; jump anywhere; edit any set | Small controls; the current set is not obvious; long scroll |
| **Focus: one exercise at a time**, big numbers, next/prev | Watch apps, OP-1 "one mode per screen" (brand discovery) | Huge readable numbers; one-thumb; the current set is the hero | Needs a way to see and jump to the whole session; supersets span exercises |

The brand's SetModule frame (`02 TREINO · CICLO 2/4 · 2 DE 6`, hero number, one module) is a **focus model**. Today's screen is a list. The design phase has to decide the bridge; research points to **focus + an overview**: the active exercise in focus, plus a compact sequence (exercise names with LED state) reachable in one tap, and the superset pair shown together in one module (set-module.md already does this). Parity items the focus model must still place (all exist today): knee/lombar scores on `knee`/`hinge` exercises, the per-exercise note, `+ Série` / `− Série`, add exercise (`pickFor`), exercise detail link, the coach reason and flags, Terminar treino and Apagar treino (both ConfirmKey).

## 7. Today: "what's next"

The established pattern (Hevy's Workout tab, Fitbod's "today's workout" card) is **one dominant start action + a short preview**. Forma adds a rotation. States the hero must cover (all exist in `index.tsx`): not signed in · start next routine · continue a workout in progress · done today (coach comment). Routine swap stays a KeyGroup with the rotation LED and `Trocado hoje · rotação diz Lower B`. Everything else folds into status rows (coach, food, back), never more meters on Today.

## 8. Navigation: 5 tabs + profile in the top bar

- Android: "The navigation bar can hold **three to five** navigation destinations across the same hierarchy level" (developer.android.com, layout and nav patterns). Five is the ceiling: hoje · treino · comida · coach · corpo uses it fully, so nothing else can be added later without removing a tab.
- Secondary actions go "within the top bar or, if grouped near related content, within the page" (same page). Account/profile as a trailing item in the top bar is the pattern of Google's own apps (Gmail, Photos, Play: account avatar at the trailing end of the top/search bar; observed).
- Consequence: the profile key sits in the hardest-to-reach corner (top-right) on a 6,3" phone. Fine for a rare screen (Perfil), **not** fine for anything used mid-workout; nothing workout-related goes there.
- The profile key carries state (LED: off ring when signed out, alert ring when the last sync failed). This replaces Today's "não conectado" card pointer to Mais; Today may still show a status row when signed out, because a ring LED in a corner is easy to miss.

## 9. Information architecture after the change

| Tab | Holds | Comes from |
|---|---|---|
| hoje | next routine, start/continue, status rows | unchanged |
| treino (new) | block status + proposal review, routine list (LED on next), library entry | block section + library card from Mais; routines (today reached via Today/Mais) |
| comida, coach, corpo | unchanged content | — |
| Perfil (top bar) | sign-in/sync, food goals, reminders, backup | the rest of Mais |

Pattern check: Hevy's "Workout" tab also groups routines + explore/library, so "treino = what I train + how" matches users' mental model.

## 10. Empty states and first run (fork)

A fresh fork starts empty and signed out. Patterns: empty states name **one next step** (Hevy: "Create your first routine"), never an illustration-led onboarding. Forma's voice gives the lines (see [content-strategy.md](./content-strategy.md)): `Nenhum treino ainda. Comece por uma rotina ou crie a sua.` The plate hero still shows on Today with no routine (the lift is visible on the first screen), its hub key leading to Treino to create a routine.

---

Sources (retrieved 2026-12-18): Hevy tutorial and App Store listing (via search), liftosaur.com, StrongLifts support (via search), Straight Set / Reps / Liftly App Store listings (via search), Lanoix 2023 (publications.polymtl.ca/56777), NN/g sliders-knobs (nngroup.com/articles/sliders-knobs), developer.android.com layout-and-nav-patterns and haptics-principles. Full URLs in [reference-specs.md](./reference-specs.md).
