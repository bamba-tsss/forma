# Micro-interactions
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Only techniques from STYLE.md's effects vocabulary: **key-sink, knob-dome, dial-turn, face-fill, led-on, light-turn, text-swap, cross-fade, meter-fill, sheet-rise, scroll-to** (the last two added 18 Dec, critique loop 1). Tokens: `motion.*` in [token-mapping.md](../../../../branding/forma/patterns/components/token-mapping.md). Easing `smoothOut` = `cubic-bezier(0.22, 1, 0.36, 1)`. No bounce, no overshoot, no pulse, no glow.

## Table

| Trigger | Technique | Animation | Duration | Easing | Where |
|---|---|---|---|---|---|
| Press-in on any key / knob | key-sink | `depth.key → depth.keyDown`, `translateY 0 → 1` (pressed style callback) | 90 ms in (instant in practice) | — | everywhere |
| Release | key-sink | back to `depth.key`, `translateY 0` | 150 ms (wrap in Animated only if the instant release looks abrupt on the Pixel) | smoothOut | everywhere |
| Selected key in a KeyGroup | key-sink (held) + led-on | face `c.well`, no shadow, flush with the track; 2 × 20 dp ink bar appears under the legend; legend ink 2 → ink | instant | — | Hoje swap, Corpo rigidez, Corpo peso/cintura, Biblioteca filters |
| Tick a set | face-fill → led-on | done key face `#F7F7F5 → #1A9558` (Animated, fixed hex), icon `check_circle` outline → Filled at the end; then goal LED opacity 0 → 1 | 250 ms, then 150 ms | smoothOut | Workout |
| Untick a set | face-fill (reverse) | green → white, icon back to outline | 150 ms | smoothOut | Workout |
| Active row moves to the next set | text-swap | hero number swaps (SwapText); row styles switch instantly (no LayoutAnimation) | 150 ms | smoothOut | Workout |
| Auto-advance (exercise/group done) | text-swap + led-on | title, label and hero swap to the next exercise; `FEITO … corrigir` row appears at the top of the strip (cross-fade; the page does not move); strip A SEGUIR text-swaps | 150 ms | smoothOut | Workout |
| Active row out of view (below or above) | scroll-to | scroll-follow both ways: prefer hero + active row together, else the row (ends 24 dp above the strip, or starts 24 dp below the top); never while a finger is down or a sheet is open (re-runs on close) | 250 ms (0 with reduce motion) | smoothOut | Workout |
| Superset hop | text-swap | strip now line shows `SEM DESCANSO · emende em Hip Thrust`; active-exercise line swaps (`Hip Thrust · série 2 de 3`); no row changes height | 150 ms | smoothOut | Workout |
| Drag the dial | dial-turn | notch follows the thumb, snaps to each detent; hero number text-swaps per detent; knob sunk while dragging | 90 ms snap (0 with reduce motion) | smoothOut | Workout, Corpo back check |
| Tap the dial / A SEGUIR / `2 DE 6` / Notas row | sheet-rise | type-in, Sequência or Notas sheet slides up, scrim fades | 250 / 150 ms (scrim only with reduce motion) | smoothOut | Workout |
| Long-press the dial (500 ms) | dial-turn + text-swap | notch returns to the prescribed tick; caption swaps to `Voltou para 72,5 kg · Desfazer` until the next dial interaction or 10 s | 250 ms | smoothOut | Workout |
| Rest running | meter-fill | remaining fill (solid ink 3) shrinks once per second (`scaleX`, native driver); strip time counts down | 1000 ms steps | linear | Workout RestBar + strip |
| Rest ends | (none visual besides text) | label swaps to `DESCANSO ACABOU` (RestBar and strip); chime / alarm as today; next done key turns orange (it does not move); the `FEITO` row stays until the next exercise's first tick | 150 ms text-swap | smoothOut | Workout |
| Coach busy | light-turn | inner light rotates 360° / 4 s; layer fades in 500 ms, out 350 ms | 4000 ms loop | linear | Coach header, tab icon, Hoje coach row, block review, workout summary |
| Coach answer arrives | cross-fade | new message module opacity 0 → 1 | 150 ms | smoothOut | Coach |
| Thinking lines | text-swap | ThinkingStates cycles lines (existing) | existing | existing | every coach wait |
| LED turns on | led-on | opacity 0 → 1 | 150 ms | smoothOut | everywhere |
| Meter value changes | meter-fill | fill width to new % | 400 ms | smoothOut | Comida |
| Switch | key-sink (thumb sinks while pressed; the 20 dp `translateX` travel is part of the same key-sink, not a separate technique) | thumb `translateX 0 ↔ 20` (native driver) | 250 ms | smoothOut | Comida DayTypeRow, Perfil reminders, back sheet night pain |
| ConfirmKey first tap | key-sink (held) + text-swap | key stays sunk, legend (icon-only keys: the row text) swaps to the confirm text, ink ring LED appears, announced | 150 ms | smoothOut | all destructive actions |
| ConfirmKey timeout (8 s; 15 s with a screen reader; or blur / tap elsewhere) | key-sink release + text-swap | rises, legend back | 150 ms | smoothOut | |
| Routine title swap (Hoje) | text-swap | routine name + why line swap when another routine is picked | 150 ms | smoothOut | Hoje |
| Exercise photo frame | cross-fade | still start image by default; `INÍCIO / FIM` key swaps frames; tapping the photo plays 2 cycles (1.1 s each frame, 4.4 s) then rests on the start frame. Never loops; reduce motion = no play, instant swap | 150 ms fade | smoothOut | Exercício only (not on the workout screen) |
| Accordion row (Rotina item, meal) | cross-fade | editor area opacity 0 → 1, height jumps (no height animation on Android) | 150 ms | smoothOut | Rotina, Comida |
| Pull to refresh | — | not added (data reloads on focus, as today) | — | — | — |

## Gestures

| Gesture | Where | Rule |
|---|---|---|
| Tap | everywhere | Primary input. Every action reachable by tap |
| Drag (angular or vertical) | Dial | 6 dp dead zone; mode picked by the first movement (vertical if |dy| > |dx|·1.5, else angular); parent ScrollView `scrollEnabled=false` while dragging; `onPanResponderTerminationRequest → false`; 12 dp per step vertical; no inertia |
| Long-press 500 ms | Dial | reset to prescription |
| Swipe down on sheet | sheets | closes (also the scrim and a `Fechar` key) |
| Horizontal swipe | — | **not used** (would fight the dial and Android's back edge gesture) |
| Edge back gesture | system | never overridden; dials sit ≥ 24 dp from screen edges |

## Haptics (decision)
No haptics in the JS update: RN `Vibration` one-shots are the "buzzy" feedback Android's guidance says to avoid (research recommendations, Adapt 1). The visual snap + number swap are the detent feedback. Existing vibrations stay where they are today and do not change: rest end fallback (no alarm scheduled), hold start (300 ms) and hold end. Add guarded `expo-haptics` (`Segment_Tick` per detent, `Virtual_Key` on press, `Confirm` on done) only with an APK; the code hook is a no-op `tick()` in the kit so the call sites exist already. STYLE.md and forma.yml now say the same (no `Vibration.vibrate(8)` interim).
**Recommendation (critique I2, for the owner):** the rebuild can't ship before 28 Dec anyway, so put `npx expo install expo-haptics` into the ~27 Dec APK; the dial then arrives with real detents on day one. Needs their Expo login; if the APK slips, the rebuild ships on the same build.

## Reduce motion
`AccessibilityInfo.isReduceMotionEnabled` in one hook (`useReduceMotion`): coach light still (busy = one opacity cross-fade 0.7 ↔ 0.45), dial snaps without ease, photo never auto-plays, meters set without animation, switch thumb jumps, sheets appear without slide (scrim fade only), scroll-to instant, stack `animation: 'none'`, SwapText instant, accordion and done-key fill instant.
