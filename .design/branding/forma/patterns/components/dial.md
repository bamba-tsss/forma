# Dial
> Custom component (Tier 3) | Brand: forma | File: `src/ui/Dial.tsx` → `Dial`

A domed white knob inside a ring of tick marks, turned with the thumb. It is how weight and reps are set on the workout screen, and (blue variant) how pain is scored in the back check. Tap to type, always.

**Replaces (COMPONENTS.md):** `Stepper` on the workout screen (the −/+ keys survive only as the [NumberField](./well.md) fallback), `Score` (0–10 pain picker → `Dial variant="back"`).

## Anatomy
```
            ╷  ╷ ▌ ╷  ╷              ← ticks: 270° sweep, gap at the bottom
        ╷                 ╷             minor 6 dp · every 4th 10 dp · current 12 dp c.signalInk
      ╷      ╭───────╮      ╷
            │   ▎     │              ← knob: dome.white, depth.key, ink notch (3 × 14 dp)
      ╷      ╰───────╯      ╷             rotated to the current tick
        ╷                 ╷
     FIG. 2 · PESO · GIRE OU TOQUE    ← caption type.label, c.ink3
```

There is **no readout under the dial**: the screen's hero number (`type.hero`, 90 dp) is the dial's readout for the active set ([set-module.md](./set-module.md)). The back variant, which has no hero number, prints its value on the knob face (`type.data`, ink).

## Variants and sizes (dp)

| Variant | Ring | Knob | Ticks | Step | Caption | Where |
|---|---|---|---|---|---|---|
| `weight` | 120 | 88 | 17 (±8 steps around the prescription) | exercise `step_kg` (shown in its `unit`) | `FIG. 2 · PESO · GIRE OU TOQUE` | Set module |
| `reps` | 96 | 68 | 13 (±6) | 1 rep | `FIG. 3 · REPS` | Set module |
| `back` | 120 | 88, `dome.back` (the only coloured dial) | 11 (0–10), numbers 0 · 5 · 10 printed at the ends in `type.label` | 1 | `DOR 0–10` | Back check (Corpo / Today's back row sheet) |

The whole ring is the touch target (120 / 96 dp, above the 56 dp workout floor). Ticks stay ≥ 6° apart: if `step_kg` would need more than 17 ticks in view, the ring shows a window around the current value and re-centres when the thumb lifts.

## Interaction

| Input | Result |
|---|---|
| Drag around the knob | Angle from the centre (`atan2`), clamped to the 270° sweep, snapped to the nearest tick. Each new tick: haptic tick + hero number updates (`SwapText`, `motion.fast`). No inertia, no overshoot |
| Drag vertically | Up = more, 12 dp per step. For one-thumb use when the arc is awkward |
| **Tap** (movement < 4 dp, < 250 ms) | Opens the type-in fallback: a [NumberField](./well.md) `size="workout"` in a sheet (`depth.lifted`) with **−/+ keys 56 dp**, `decimal-pad`, prefilled, comma accepted. Done → dial jumps to the value (re-centres the window) |
| Long-press (500 ms) | Back to the prescribed value; one haptic tick (when available) + caption swaps to `Voltou para 72,5 kg · Desfazer` until the next dial interaction or 10 s (`Desfazer` is a 56 dp quiet key) |
| Sweaty thumb | Pan starts after 6 dp of movement so a wet tap is never read as a turn; the tap path always works |

## States

| State | Visual |
|---|---|
| Rest | knob `depth.key`, current tick `c.signalInk` |
| Dragging | knob `depth.keyDown` (pressed in), notch follows the thumb, the active set row is highlighted |
| Changed from prescription | current tick `c.signalInk` + the prescribed tick stays 10 dp `c.ink2` so the gap is visible |
| Disabled (set done) | ticks `c.seam`, knob flat (`depth.keyDown`), notch `c.ink3`; caption `S2 FEITA` |
| Reduce motion | notch snaps without the 90 ms ease |

### Haptic detents (18 Dec, critique loop 1)
The JS-only update has **no** haptic tick: RN `Vibration` one-shots are the buzzy kind Android advises against, so the visual snap + hero text-swap are the detent until `expo-haptics` is in an APK (guarded `requireOptionalNativeModule`; `Segment_Tick` per step). Recommendation to the owner: add it to the ~27 Dec APK so the dial ships with real detents. "Haptic tick" in this spec means "when the module exists".

## RN implementation

- No native dependency: ticks are absolutely positioned `View`s rotated around the centre (STYLE.md → Implementation → "Weight dial"). Gesture with `PanResponder` now; switch to `react-native-gesture-handler` `Gesture.Pan()` only when it is in an APK.
- Rotation of the notch: `transform: [{ rotate: \`${deg}deg\` }]` on the knob; for a smooth follow use an `Animated.Value` with `useNativeDriver: true` (transform only).
- Values are stored in **kg** (`step_kg`); the dial renders in the exercise's `unit` and converts on commit (same as `Stepper` today).
- Commit on release, not on every tick, to avoid a SQLite write per step; the hero number updates live.
- `onLongPress` delay 500 ms; `hitSlop` 0 (the ring is already large).

```tsx
<Dial
  variant="weight" value={kg} step={stepKg} unit={unit} prescribed={target.kg}
  onChange={setKg}            // live (hero number)
  onCommit={(v) => saveSet(v)} // on release / type-in
  caption="Fig. 2 · peso · gire ou toque"
  accessibilityLabel="Peso da série 2"
/>
```

## Accessibility

- `accessibilityRole="adjustable"`, `accessibilityLabel="Peso da série 2"`, `accessibilityValue={{ text: '72,5 quilos' }}`.
- `accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate', label: 'Digitar valor' }]}`; `onAccessibilityAction` steps by `step_kg` or opens the type-in sheet. TalkBack swipe up/down = one step.
- The type-in sheet's field is labelled (`Peso em quilos`) and gets focus on open.
- Ticks are decorative; the caption is read once as a hint (`accessibilityHint="Gire ou toque para digitar"`).
- Never colour-only: the current value is always the hero number in ink.

## Tokens
`c.object`, `c.back`, `c.ink`, `c.ink2`, `c.ink3`, `c.seam`, `c.signalInk`, `dome.white`, `dome.back`, `depth.key`, `depth.keyDown`, `depth.lifted`, `r.full`, `type.hero`, `type.data`, `type.label`, `motion.press`, `motion.fast`.
