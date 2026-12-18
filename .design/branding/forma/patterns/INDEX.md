# Guidelines
> Phase: guidelines | Brand: forma | Generated: 2026-12-18 | Pass 1: core · Pass 2: components

## Core

| File | Description |
|------|-------------|
| [forma.yml](./forma.yml) | Style preset — single source of truth (tokens, intensity, patterns, constraints, effects; dark mode as unshipped direction) |
| [STYLE.md](./STYLE.md) | Agent contract rendered from the .yml, with React Native recipes (theme tokens, depth/dome strings, type table, key-sink, dial, coach sphere) |
| [guidelines.html](./guidelines.html) | Visual brand guide (open in browser): logo, positioning, colour, type, material, components, Today + workout mocks, icons, personas, voice |

## Components

No UI library: the kit is `src/ui` (React Native, Expo SDK 58). The mapping targets `src/ui/theme.ts`.

| File | Type | Description | Replaces (COMPONENTS.md) |
|------|------|-------------|---|
| [token-mapping.md](./components/token-mapping.md) | mapping | forma.yml → new `theme.ts` exports (`c`, `depth`, `dome`, `r`, `space`, `f`, `type`, `motion`), native values, old → new table for every current token, temporary `m3` shim, verification greps | `theme.ts` (`m3`, `c`, `line`, `glow`, `orb`, `r`, `f`, `t`, `motion`) |
| [module.md](./components/module.md) | override | Raised white card, seams inside, ScreenHeader restyle | Card, Label, ScreenHeader, ListItem-in-card |
| [key.md](./components/key.md) | custom | Raised button: white / signal / code / icon / done / quiet; KeyGroup (rotation LED); ConfirmKey (tap twice) | Button, IconButton, ConfirmButton, ButtonGroup, Chip |
| [knob-led.md](./components/knob-led.md) | custom | Domed colour knobs (one job each) and 8 dp LEDs, LedLabel | Avatar, Badge, coloured Score/Bar states |
| [well.md](./components/well.md) | custom | Sunken inputs, NumberField (dial fallback), Meter, PhotoWell, well chip | inputStyle, Stepper, Bar, ExerciseImage backdrop, Body Field |
| [dial.md](./components/dial.md) | custom | Weight / reps / back dials with tick ring, tap-to-type, adjustable a11y | Stepper (workout), Score |
| [plate-hero.md](./components/plate-hero.md) | custom | Today's plate render; hub = the COMEÇAR key, centred by construction | Card kind="hero" + primary Button on Today |
| [set-module.md](./components/set-module.md) | custom | The workout screen's one module: set rows (active row sunk), dials, rest bar, supersets | inline set rows, SetRef, WarmRow, SUPERSET_LINE |
| [rest-bar.md](./components/rest-bar.md) | custom | Rest countdown as a ticked well track inside the set module | inline rest-timer sheet |
| [coach-sphere.md](./components/coach-sphere.md) | custom | White sphere with turning warm-cool inner light | coach Avatar/icon, BorderBeam |
| [status-row.md](./components/status-row.md) | custom | 56 dp LED/sphere rows folding coach, food, back on Today | ListItem, Today coach card, Today Bars, BackCheckCard summary, Card kind="warn" |
| [day-type-row.md](./components/day-type-row.md) | override | Training/rest day row and the white-knob Switch | DayTypeRow, Switch |
| [tab-bar.md](./components/tab-bar.md) | override | Object-white tab bar, seam on top, sphere for coach, no pill | NavIcon, tab bar `#0E0E14`, orb |

Kept as they are (behaviour, restyled by tokens only): `Icon` (weight 300), `Markdown`, `SwapText`, `ThinkingStates`, `Row`.
