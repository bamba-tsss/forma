# Recommendations
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · Synthesis of the other research chunks; links point to the finding behind each line.

---

## Adopt (use as is)

1. **Pre-fill → one tap done → auto rest** as the core loop; the done key is the primary control, the dial the exception path. ([ux-patterns §1](./ux-patterns.md#1-the-core-loop-pre-fill-confirm-rest), [competitor-ux §3](./competitor-ux.md#3-liftosaur-open-source-scriptable))
2. **Dial + linked hero number + tap-to-type + prescribed tick + long-press reset**, exactly as dial.md specifies: matches NN/g's linked-field rule and the small-change speed advantage of knobs (Lanoix 2023). ([ux-patterns §2](./ux-patterns.md#2-entering-a-different-number-the-six-patterns))
3. **Superset-aware "next active set"**: after A1 → B1 with no rest; after the round → rest, then A2 (Hevy's Smart Superset Scrolling, applied to the active row). Put the ordering in `src/logic/` with a test. ([ux-patterns §5](./ux-patterns.md#5-supersets-and-warm-ups), [technical-research §5](./technical-research.md#5-component-architecture))
4. **Rest from an end timestamp**, in-module, no overlay, existing alarm/chime pipeline untouched. ([ux-patterns §4](./ux-patterns.md#4-rest-timer))
5. **Five tabs is the ceiling** (Android 3–5); profile as a trailing top-bar key like Google's own apps. ([ux-patterns §8](./ux-patterns.md#8-navigation-5-tabs--profile-in-the-top-bar))
6. **Adjustable a11y pattern** for all three dials (role, value text, increment/decrement/activate/longpress actions). ([accessibility-patterns §1](./accessibility-patterns.md#1-the-custom-dial-adjustable))
7. **Font packages by per-weight subpath imports**, U+00A0 in `num()`, `↳` only as an icon. ([technical-research §1](./technical-research.md#1-what-the-js-only-update-can-use-verified))
8. **Commit on release**, live value only on screen: one DB write and one sync per adjustment. ([technical-research §6](./technical-research.md#6-performance))

## Adapt (change for this project)

1. **Haptics.** The brand's interim `Vibration.vibrate(8)` per key/detent contradicts Android's guidance ("choose no haptics" over buzzy one-shots). In the JS update: **no vibration on keys or detents**; the visual snap + hero number are the detent. Either add `expo-haptics` now behind `requireOptionalNativeModule('ExpoHaptics')` (inert until the ~27 Dec APK, then `Segment_Tick` per detent, `Virtual_Key` on press, `Confirm` on done) or wait for the APK. ([technical-research §4](./technical-research.md#4-haptics))
2. **Dial drag inside the ScrollView.** Add `scrollEnabled` lock during the drag, `TerminationRequest: false`, page coordinates, 6 dp dead zone with mode pick (vertical vs angular). Expect most real use to be vertical drag. ([technical-research §3](./technical-research.md#3-the-dial-panresponder-inside-a-scrollview))
3. **Workout structure.** The brand frame is a focus model (one exercise, hero number); today's screen is a list of every exercise. Design phase must add an overview/jump (compact sequence with LEDs) and place the parity items: knee/lombar scores, notes, ± série, add exercise, exercise detail, coach reason/flags, Terminar/Apagar. ([ux-patterns §6](./ux-patterns.md#6-workout-screen-structure-list-vs-focus))
4. **LED "off" ring** in seam colour is 1,28:1: use ink 3 for an off ring that carries meaning, or always pair with text. **Rest fill** at 35 % ink 3 is ~1,4:1: decorative only; raise to 100 % if the bar must be readable on its own. ([accessibility-patterns §6](./accessibility-patterns.md#6-contrast-in-bright-light-computed-18-dec))
5. **Profile key state** (LED) is easy to miss in the top-right corner: keep a Today status row when signed out. ([ux-patterns §8](./ux-patterns.md#8-navigation-5-tabs--profile-in-the-top-bar))
6. **PhotoWell blend.** Wrap `expo-image` in a View that carries `mixBlendMode`/`filter` (forwarding by expo-image is unverified); `filter` clips (fine in a well). ([technical-research §1](./technical-research.md#1-what-the-js-only-update-can-use-verified))
7. **Live announcements** only at set done and rest 30 s / 10 s / end; no automatic focus moves. ([accessibility-patterns §3](./accessibility-patterns.md#3-live-announcements-not-too-many))

## Avoid

- System keyboard text fields as the primary set input (Hevy/Strong pattern; typos, covered rows, Strong's stuck-keyboard bugs). ([competitor-ux §2](./competitor-ux.md#2-strong))
- Inertia, fling or overshoot on the dial; wheel-picker behaviour. ([competitor-ux §6](./competitor-ux.md#6-outside-the-category-dial-references))
- Overloading the done key with a StrongLifts-style rep count-down (keeps done = pure check, the single orange). ([competitor-ux §4](./competitor-ux.md#4-stronglifts-55))
- Full-screen rest overlays, flashing or colour-changing timers. ([ux-patterns §4](./ux-patterns.md#4-rest-timer))
- Anything used mid-workout in the top bar (reach). ([accessibility-patterns §5](./accessibility-patterns.md#5-touch))
- Importing any native module (expo-haptics, gesture-handler, reanimated) unguarded: `runtimeVersion: appVersion` would deliver it to APKs without the code. ([technical-research §2](./technical-research.md#2-native-modules-what-is-in-the-installed-apk))
- U+202F, `fontWeight`, ink 3 text inside wells, boxShadow on every row of long lists. ([technical-research §1, §6](./technical-research.md))

## Key decisions

| Decision | Recommendation | Confidence |
|---|---|---|
| Weight/reps entry | Dial (vertical + angular drag, 6 dp dead zone, no inertia) + tap-to-type sheet + long-press reset; NumberField ± as the labelled fallback | High (research + brand spec agree) |
| Haptics in the JS update | None on keys/detents; optionally ship guarded `expo-haptics` so the APK lights it up | High on "no Vibration ticks"; the owner picks the option |
| Workout layout | Focus on the active exercise + one-tap overview; superset pair in one module | Medium: design phase to prototype on the Pixel |
| Rest | In-module RestBar, end-timestamp, ±15 s + Pular, existing alarm | High |
| Navigation | hoje · treino · comida · coach · corpo + profile key (top-right) with LED; signed-out row stays on Today | High |
| Gesture-handler/Reanimated | Don't use now; verify their presence in APK 0849c5ad's build log, then decide for a later dial upgrade | — |

## Technical blockers (need a new APK)

None block the rebuild. Native-only, waiting for the ~27 Dec APK: `expo-haptics` (real detent haptics), app icon/name/splash/`userInterfaceStyle: light`/notification colour (already scoped out). Gesture-handler/Reanimated are probably already in the installed APK (autolinked transitively) but unverified, so not used.
