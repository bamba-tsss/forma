# Style

## Brand: Coach (trainer-app)
**Style:** minimal-dark | **Generated:** 2026-12-16

> Quick path (`/gsp-style`): tokens from `_style-minimal-dark.yml`, rules from the preset's companion,
> adapted to React Native 0.88 / Expo SDK 58. Code lives in `src/ui/theme.ts` and `src/ui/kit.tsx`.

---

## Intensity

| Dial | Value | Meaning |
|------|-------|---------|
| Variance | 2 | calm, predictable layouts — floating in dark space |
| Motion | 4 | smooth subtle interactions, ambient glow shifts |
| Density | 2→4 | spacious, but a gym logger needs sets on one screen: density raised to 4 on the workout screen |

---

## Philosophy

Atmospheric depth: interest comes from layers of darkness, not saturation. Three slate tones stack
(#0A0A0F → #12121A → #1A1A24) and one warm amber accent glows like an ember. It should feel like a
premium tool you open at 6 am in a dark gym: calm, focused, nothing straining the eyes.

---

## Patterns

### Card
| Property | Rule |
|----------|------|
| background | `surfaceContainer` #12121A (base layer); `high` cards #1A1A24 (elevated) |
| border | 1px `rgba(255,255,255,0.06)` |
| radius | 16 |
| shadow | none on the phone (dark on dark is invisible); hero cards get the amber border glow |
| hero | amber 20% border + `0 0 24px rgba(245,158,11,0.12)` glow, warm-tinted fill |

### Button (primary)
| Property | Rule |
|----------|------|
| background | amber #F59E0B |
| text | #0A0A0F, Inter SemiBold, sentence case |
| radius | 12 (not a pill) |
| glow | `0 0 20px rgba(245,158,11,0.25)` resting |
| press | soft-press: scale 0.98, glow dims |

### Button (secondary / tonal / outlined)
| Property | Rule |
|----------|------|
| background | tonal #1A1A24, outlined transparent |
| border | 1px `rgba(255,255,255,0.12)` |
| text | #FAFAFA (tonal) / amber (outlined, link) |
| radius | 12 |

### Input
| Property | Rule |
|----------|------|
| background | #1A1A24 |
| border | 1px `rgba(255,255,255,0.06)` |
| radius | 12 |
| focus | no browser outline (web); caret amber |

### Badge
| Property | Rule |
|----------|------|
| shape | full pill |
| text | JetBrains Mono 11, uppercase, tracking 0.6 |
| tone | amber 15% fill + amber text |

### Navigation
| Property | Rule |
|----------|------|
| style | glass-tinted bar #0E0E14 with a 1px top hairline |
| active | amber icon (filled) in a soft amber 14% pill; label #FAFAFA |
| inactive | zinc #71717A |

### Layout
| Property | Rule |
|----------|------|
| archetype | **floating-dark-space** |
| screen padding | 20 |
| gap between cards | 16 |
| decoration | one amber ambient orb (radial gradient, 7% → 0) behind the top of each tab screen |

---

## Constraints

**Never**
- pure black backgrounds — slate #0A0A0F is the deepest
- borders thicker than 1px or brighter than 15% white
- a second saturated accent: amber is the only accent (status colors are the exception: green good, red bad, orange warn)
- bouncy springs on surfaces (M3 Expressive's bounce is gone; springs stay critically damped)

**Always**
- 3 visible dark layers (screen, card, elevated control)
- amber glow on the primary action of a screen
- numbers (weights, reps, timers, kcal) in Space Grotesk with tabular figures

---

## Effects

| State | Treatment |
|-------|-----------|
| press (button) | soft-press: scale 0.98, 200 ms ease-out |
| press (card) | alpha-step: opacity 0.92, scale 0.99 |
| selected (nav, chip, segment) | amber tint fill, amber ink |
| ambient | amber orb behind the header, coach border beam stays amber |

---

## Bold Bets

1. **Ember accent** — amber #F59E0B is the only colour that glows; everything else is slate and zinc.
2. **Instrument numbers** — Space Grotesk for every figure on the workout screen, big and tabular.
3. **Mono micro-labels** — JetBrains Mono uppercase for section labels ("AQUECIMENTO", "BI-SET A").
4. **Ambient orb** — a soft amber radial glow at the top of each tab, as if lit from above.

---

## Implementation (React Native)

- Fonts: `@expo-google-fonts/space-grotesk` (600, 700), `inter` (400, 500, 600, 700), `jetbrains-mono` (500),
  loaded in `src/app/_layout.tsx`. Custom fonts carry their weight in the family name: use `f.*` from
  `theme.ts`, never `fontWeight` (Android would fake-bold the regular file).
- Glow: RN `boxShadow` string (works on Android with the new architecture). Orb: RN `backgroundImage`
  `radial-gradient(...)` on a View (no native module, so it ships by `eas update`).
- Not possible without a new APK: real backdrop blur (expo-blur) and the 2% noise grain. Cards use
  solid layered slate instead of blurred glass.
- Material You wallpaper colours are turned off: the palette is fixed.
