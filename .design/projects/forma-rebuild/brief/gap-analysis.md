# Gap analysis
> Phase: brief | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brand: `.design/branding/forma/patterns/` · Codebase scan: `.design/system/`

## Components in the brand, missing in code

| Brand component | Code name(s) to create | Spec | Closest existing piece |
|---|---|---|---|
| Module | `Module`, `Seam`, `ModuleHeader` | [module.md](../../../branding/forma/patterns/components/module.md) | `Card`, `Label` |
| Key | `Key` (white · signal · code · icon · done · quiet), `KeyGroup`, `ConfirmKey` | [key.md](../../../branding/forma/patterns/components/key.md) | `Button`, `IconButton`, `ButtonGroup`, `ConfirmButton` |
| Knob / LED | `Knob`, `Led` (on · off ring · flag · caution), `LedLabel` | [knob-led.md](../../../branding/forma/patterns/components/knob-led.md) | `Avatar`, `Badge` |
| Well | `Well`, `Field`, `NumberField`, `Meter`, `PhotoWell` | [well.md](../../../branding/forma/patterns/components/well.md) | `inputStyle`, `Stepper`, `Bar`, `ExerciseImage` |
| Dial | `Dial` (weight · reps · back) | [dial.md](../../../branding/forma/patterns/components/dial.md) | `Stepper`, `Score` |
| PlateHero | `PlateHero` (drawn mode) | [plate-hero.md](../../../branding/forma/patterns/components/plate-hero.md) | `Card kind="hero"` + primary `Button` |
| SetModule | `SetModule`, `SetRow` | [set-module.md](../../../branding/forma/patterns/components/set-module.md) | inline in `workout/[id].tsx`, `SetRef`, `WarmRow` |
| RestBar | `RestBar` | [rest-bar.md](../../../branding/forma/patterns/components/rest-bar.md) | inline rest-timer sheet |
| CoachSphere | `CoachSphere` | [coach-sphere.md](../../../branding/forma/patterns/components/coach-sphere.md) | `BorderBeam`, coach `Avatar` |
| StatusRow | `StatusRow`, `StatusModule` | [status-row.md](../../../branding/forma/patterns/components/status-row.md) | `ListItem`, Today cards |
| TabBar icon | `TabIcon` | [tab-bar.md](../../../branding/forma/patterns/components/tab-bar.md) | `NavIcon` (local) |
| Profile key (project) | `ProfileKey` (or `ScreenHeader` default right slot) | [target-adaptations.md](./target-adaptations.md) | Mais tab |
| Treino screen (project) | `src/app/(tabs)/treino.tsx` | [scope.md](./scope.md) | parts of `settings.tsx` (block card, library card) |

Restyle only (exist, keep the API): `Switch`, `DayTypeRow`, `BackCheckCard`, `ScreenHeader`, `Icon`, `Markdown`, `SwapText`, `ThinkingStates`, `Row`.

## Tokens in the brand, missing in code

| Group | Missing names | Notes |
|---|---|---|
| colour: material | `c.ground`, `c.object`, `c.highlight`, `c.well`, `c.seam` | Replace `m3.surface*`, `c.bg/card/cardHi/line` |
| colour: ink | `c.ink`, `c.ink2`, `c.ink3` | Replace `onSurface`, `onSurfaceVariant`, `outline` |
| colour: function | `c.signal`, `c.signalInk`, `c.setGreen`, `c.setGreenMark`, `c.food`, `c.back`, `c.alert`, `c.alertText`, `c.coachWarm`, `c.coachCool`, `c.scrim` | Amber `#F59E0B` goes away entirely |
| depth | `depth.raised`, `depth.key`, `depth.keyDown`, `depth.lifted`, `depth.well`, `depth.led` | Replace amber `glow.*`; nothing neutral exists today |
| domes | `dome.white`, `dome.signal`, `dome.food`, `dome.back`, `dome.green` | Replace `orb` (deleted) |
| shape | `r.well` 10, `r.key` 14, `r.module` 20, `r.sheet` 28 | Old `r.sm/md/lg/xl/xxl` go |
| spacing | `space.margin/module/gap/keyGap/row/touch/touchWorkout` (+ project `space.header`) | `sp()` kept |
| fonts | `f.light`, `f.text`, `f.medium`, `f.num`, `f.label` | Hanken Grotesk + IBM Plex Sans Condensed; packages not installed |
| type | `type.timer/hero/stat/data/title/heading/body/button/small/label/nav`, `fontScale` | Replace `t.*` and ~25 raw sizes |
| motion | `motion.press` 90, `motion.normal`, `motion.emphasis`, `motion.coachTurn`, `motion.linear` | `motion.bounce` deleted; old `quick/fast/verySlow` renamed |
| helpers | `num()` (pt-BR number + no-break space + unit) | Today `fmtWeight` etc. in `logic/units.ts` stay for logic |

## Packages and assets missing
- `@expo-google-fonts/hanken-grotesk` (300Light, 400Regular, 500Medium), `@expo-google-fonts/ibm-plex-sans-condensed` (400Regular, 500Medium): not installed.
- Material Symbols Rounded `300Light` / `300Light_Filled`: present in the installed package, not loaded.
- Plate renders / 3D objects: do not exist (drawn in code for now).
- `expo-haptics`, gesture-handler, Reanimated, SVG, Skia: not installed and native; the rebuild does without them.

## In code, not in the brand (to remove in U12)
`m3` roles, `c` aliases, `line.*`, `glow.*`, `orb`, `dynamicColors`, `motion.bounce`, `f.display/displayBold/semibold/bold/mono`, `t.*`, `BorderBeam.tsx`, `NavIcon`, the 17 `rgba(245,158,11,…)` literals, tab bar `#0E0E14`, `SUPERSET_LINE`, unused `Alert` import in `workout/[id].tsx`, packages `@expo-google-fonts/inter`, `/space-grotesk`, `/jetbrains-mono`.
