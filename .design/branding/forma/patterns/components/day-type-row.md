# DayTypeRow and Switch
> Override spec (Tier 2) | Brand: forma | File: `src/ui/DayTypeRow.tsx` (feature), `src/ui/kit.tsx` → `Switch`

The training-vs-rest day line on Comida (and in the food sheet from Today): `Dia de treino · 2.500 kcal` with a switch, locked on when a workout exists. The switch is a white knob sliding in a well: on/off is shown by **position**, not colour.

**Replaces (COMPONENTS.md):** `DayTypeRow` (restyled, logic unchanged: `trainDays()`, kv `train_days`, `foodNote`), `Switch` (M3 52 × 32 with growing thumb and check).

## DayTypeRow anatomy
```
 Dia de treino · 2.500 kcal                       ╭──────●╮   ← type.body ink · Switch (on)
 ↳ treino registrado hoje                          ╰──────╯   ← why line type.small ink 2 (lock reason)
```

| State | Line | Why line | Switch |
|---|---|---|---|
| Training day (switched) | `Dia de treino · 2.500 kcal` | `↳ marcado por você` | on |
| Training day (workout exists) | same | `↳ treino registrado hoje` | on, **locked** (disabled) |
| Rest day | `Descanso · 2.300 kcal` | `↳ sem treino hoje` | off |

Numbers in the line are pt-BR (`2.500`); kcal stays lowercase in prose (Plex caps only in readouts).

## Switch anatomy and sizes (dp)
```
 off:  ╭●──────╮     on:  ╭──────●╮
       ╰───────╯          ╰───────╯
```
| Part | Spec |
|---|---|
| Track | 52 × 32 well: `c.well`, radius 16, `depth.well`, 1 dp `c.edge` `#75757A` boundary (input well rule, 3.76:1; the bare well is 1.13:1 on the module) |
| Thumb | 24 dp white knob: `dome.white`, `depth.key`, inset 4; slides left ↔ right over `motion.normal`, `motion.smoothOut` |
| On indicator | an 8 dp LED **printed on the track** at the left end, `c.ink` when on, `off` ring (2 dp `c.ink3`) when off (second, non-colour cue besides position) |
| Touch target | 56 × 48 (hitSlop) |

### States
| State | Rule |
|---|---|
| Off | thumb left, track LED off |
| On | thumb right, track LED ink |
| Pressed | thumb `depth.keyDown` (sinks) |
| Disabled / locked | thumb flat (`depth.keyDown`), track LED `c.ink3`; reason in the why line |
| Reduce motion | thumb jumps |

No green or orange track. (The old M3 switch filled amber when on.)

## RN notes
- Thumb position: `Animated.Value` 0→1 → `translateX` 0→20 (native driver). No colour interpolation.
- Keep the "Vai treinar hoje?" 9:00 reminder pref and `readGoals` logic as they are.

## Accessibility
- `accessibilityRole="switch"`, `accessibilityState={{ checked, disabled }}`, label `Dia de treino`; when locked, `accessibilityHint="Treino registrado hoje"`.
- The whole row is the touch target for the switch (tap anywhere on it).

## Tokens
`c.well`, `c.object`, `c.ink`, `c.ink2`, `c.ink3`, `dome.white`, `depth.well`, `depth.key`, `depth.keyDown`, `type.body`, `type.small`, `motion.normal`, `motion.smoothOut`.
