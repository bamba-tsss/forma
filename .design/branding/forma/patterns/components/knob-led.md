# Knob and LED
> Custom component (Tier 3) | Brand: forma | File: `src/ui/kit.tsx` → `Knob`, `Led`, `LedLabel`

The two places colour is allowed to live. A **knob** is a round domed key that carries one function colour; an **LED** is an 8 dp light that shows state, always with its message printed in ink beside it.

**Replaces (COMPONENTS.md):** `Avatar` (→ white `Knob`, non-pressable), `Badge` (→ `LedLabel`), the coloured parts of `Score` (→ blue back `Dial`, see [dial.md](./dial.md)), the coloured `Bar` overflow state (red > 108% → LED ring).

## Knob

### Anatomy
```
      ╭──────╮      ← dome: backgroundImage dome.* (light top-left → shade bottom-right)
     │ [icon] │     ← legend: icon 24 (or icon 20 + Plex label), INK
      ╰──────╯
       ░░░░░        ← depth.key
```

| Colour | Job (only this) | Legend example | Screen |
|---|---|---|---|
| `white` | Everything without a function colour; avatars; persona marks | `person`, `add` | any |
| `signal` | Press this next (one per screen) | `play_arrow` + `COMEÇAR` | Today (on the plate, see [plate-hero.md](./plate-hero.md)), Block review (Aprovar) |
| `food` | Add a meal | `add` / `photo_camera` | Comida |
| `back` | Back-check dial knob | notch only | Corpo (see dial.md) |

There is no green or red knob: green is a key face after a tick, red is an LED.

### Sizes (dp)
| Size | Diameter | Icon | Use |
|---|---|---|---|
| `sm` | 48 | 20 | Inline (avatar, small add) |
| `md` | 56 | 24 | Default (food add) |
| `lg` | 64 | 24 + label | Primary knob off the plate |
| `hero` | 80 | 20 + `COMEÇAR` label | Plate hub only |

### States
| State | Rule |
|---|---|
| Rest | dome + `depth.key` |
| Pressed | `depth.keyDown`, `translateY: 1`, haptic tick; the colour **never** darkens (blue's ink legend is the tightest AA pair, 4.67:1) |
| Disabled | dome becomes `dome.white`, legend `c.ink3`; a coloured knob without its job has no colour |
| Display-only (Avatar) | no press states, `accessible={false}` unless it carries meaning |

### RN
```tsx
<Pressable onPressIn={tick} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
  style={({ pressed }) => ({ width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: base[color], backgroundImage: dome[color],
    boxShadow: pressed ? depth.keyDown : depth.key, transform: [{ translateY: pressed ? 1 : 0 }] })}>
  <Icon name={icon} size={d >= 56 ? 24 : 20} color={c.ink} />
</Pressable>
```
`backgroundColor` stays set under the gradient so the knob still reads if `backgroundImage` fails on an older build.

## LED

### Anatomy and states (8 dp circle)
| State | Fill | Border | Meaning |
|---|---|---|---|
| `off` | transparent | 2 dp `c.ink3` ring (was 1 dp `c.seam`, 1.13:1: too faint for 1.4.11) | Nothing yet (a pending set, an unread item) |
| `on` | function colour | — | Done (`c.setGreenMark`), food logged (`c.food`), back OK (`c.back`), next in rotation (`c.ink`) |
| `caution` | transparent | 2 dp `c.alert` | Pain ≥ 5 or stiffness ≥ 60 min |
| `flag` | `c.alert` | — | Night pain ≥ 2 days, rising week-over-week trend |

On-state adds `boxShadow: depth.led` (inner highlight). **No glow, no blink, no pulse.** Turning on: opacity 0 → 1 over `motion.fast`.

### LedLabel (replaces Badge)
Row: LED + 8 dp gap + `type.label` text (ink 2; ink when the state matters). Examples: `● JÁ AJUSTEI`, `○ ANOTEI`, `◎ RIGIDEZ 60 MIN`. Never a coloured pill.

## Accessibility
- LEDs are never the only carrier: the text beside them says the state. Give the row one label, e.g. `accessibilityLabel="Atenção: rigidez 60 minutos"`; the LED itself is `accessible={false}`.
- Knob labels are verbs: `Começar treino Lower A - Hinge`, `Adicionar refeição`.
- Non-text contrast: LEDs ≥ 3:1 against the surface they sit on (green mark 3.42 on ground, alert 4.48, blue 3.51). Yellow LED (1.44) is allowed only beside its printed number.

## Tokens
`c.object`, `c.signal`, `c.food`, `c.back`, `c.alert`, `c.setGreenMark`, `c.seam`, `c.ink`, `c.ink3`, `dome.*`, `depth.key`, `depth.keyDown`, `depth.led`, `r.full`, `type.label`, `motion.fast`.
