# File references
> Phase: brief | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Paths relative to `trainer-app/`. Unit = work unit in [scope.md](./scope.md).

## Tokens, fonts, frame

| File | Lines | What changes | Unit |
|---|---|---|---|
| `src/ui/theme.ts` | 121 | Rewritten from token-mapping §1 (`c`, `depth`, `dome`, `r`, `sp`, `space`, `f`, `type`, `fontScale`, `motion`, `num`); temporary `m3`/`t` shim until U12 | U1, U12 |
| `src/app/_layout.tsx` | 107 | `useFonts`: drop Inter ×4, Space Grotesk ×2, JetBrains Mono; load Hanken 300/400/500, Plex Condensed 400/500, Material Symbols Rounded 300Light(+Filled). `StatusBar style="dark"`. Stack header styled with Forma tokens; `settings` registered as a stack screen (title `Perfil`). Keep `unstable_settings.initialRouteName`, seed loading, `NotificationTaps`, web focus-box style | U1, U4 |
| `src/app/(tabs)/_layout.tsx` | 50 | Tab order hoje·treino·comida·coach·corpo; `settings` tab removed; `NavIcon` → `TabIcon`; `#0E0E14` → `c.object` + seam; `orb` sceneStyle removed; lowercase labels, a11y labels | U4 |
| `src/ui/Icon.tsx` | 26 | `500Medium(_Filled)` → `300Light(_Filled)`; default colour `c.ink` | U1 |
| `package.json` | — | add Hanken Grotesk + IBM Plex Sans Condensed font packages; remove inter, space-grotesk, jetbrains-mono in U12 | U1, U12 |
| `app.json` | — | **Not in this update**: `userInterfaceStyle`, splash/icon bg `#F2F2F0`, notification colour `#FF5A1F`, icon, name: next APK | — |

## Kit

| File | Lines | What changes | Unit |
|---|---|---|---|
| `src/ui/kit.tsx` | 437 | Add Module/Seam/ModuleHeader, Key/KeyGroup/ConfirmKey, Knob/Led/LedLabel, Well/Field/NumberField/Meter/PhotoWell, StatusRow/StatusModule; restyle ScreenHeader (kicker + profile slot) and Switch; old exports (Card, Button, IconButton, Label, Avatar, Chip, ButtonGroup, Stepper, ExerciseImage, Score, Bar, Badge, ListItem, inputStyle) deleted in U12. Fix the `setText`-in-effect lint in Stepper's replacement | U2, U12 |
| `src/ui/Dial.tsx` | new | Dial (weight/reps/back) | U3 |
| `src/ui/PlateHero.tsx` | new | Drawn plate + hub key | U3 |
| `src/ui/SetModule.tsx` | new | SetModule/SetRow extracted from the workout screen | U3, U6 |
| `src/ui/RestBar.tsx` | new | Rest track; calls stay in the screen or pass through props | U3, U6 |
| `src/ui/CoachSphere.tsx` | new | Sphere + turning light | U3 |
| `src/ui/TabIcon.tsx` | new | Tab icon (sphere for coach, unread LED) | U3 |
| `src/ui/DayTypeRow.tsx` | 37 | Restyle to row + new Switch, why-line | U8 |
| `src/ui/BackCheckCard.tsx` | 81 | Score → back Dial, Chip → well chips, Card → Module, LED red flags | U10 |
| `src/ui/BorderBeam.tsx` | 98 | **Deleted** (coach sphere replaces it) | U9 |
| `src/ui/motion.tsx` | 95 | Keep SwapText/ThinkingStates; re-token to `motion.fast` etc. (old `quick`/`fast` names shift) | U1 |
| `src/ui/Markdown.tsx` | 62 | Fonts `f.text`/`f.medium`, italic → ink 2 (no italic files) | U9 |
| `src/ui/dates.ts` | 17 | No change | — |

## Screens

| File | Lines | What changes | Unit |
|---|---|---|---|
| `src/app/(tabs)/index.tsx` | 296 | PlateHero (start/continue/done/not signed in), KeyGroup routine swap with SwapText, StatusModule (coach, food, back) replacing 5 Cards and Bars; weekly/block cards → status rows; "não conectado" card → profile key LED + status row | U5 |
| `src/app/workout/[id].tsx` | 524 | Header keys + hero number + SetModule (dials, RestBar, warm-ups, supersets, holds); remove `SUPERSET_LINE`, unused `Alert` import, raw sizes; keep every call to `scheduleRestEnd`, `cancelRestEnd`, `playChimeNow`, `suggest`, `parseWarmup`, `finishWorkout`, `askWorkoutComment`, `PREP_MS`. Fix `Date.now` in render lint | U6 |
| `src/app/(tabs)/treino.tsx` | new | Treino tab: block status + proposal (from settings), routines list, library row | U4, U7 |
| `src/app/routine/[id].tsx` | 115 | Module rows, NumberField, ConfirmKey, coach-change undo as LedLabel | U7 |
| `src/app/exercises.tsx` | 97 | Search Field, well chips, PhotoWell thumbs, a11y on rows; keep `pickFor`/`toRoutine` params | U7 |
| `src/app/exercise/[id].tsx` | 124 | PhotoWell large, Module, Key; keep `dismissTo('/routine/<id>')` | U7 |
| `src/app/(tabs)/food.tsx` | 210 | Meters, food knob, PhotoWell, DayTypeRow, ConfirmKey; local `MealRow` restyled | U8 |
| `src/app/(tabs)/coach.tsx` | 150 | CoachSphere header, Module/Well messages, Field + send Key; BorderBeam out; keep `KeyboardAvoidingView` + scroll-to-end | U9 |
| `src/app/(tabs)/body.tsx` | 170 | Local `Field`/`Trend`/`BackHistory` → kit Field, Meter/ticks, LED history | U10 |
| `src/app/(tabs)/settings.tsx` → `src/app/settings.tsx` | 204 | Moved out of tabs (stack, `Perfil`); block section and library card move to Treino; reminders, food goals, sync/sign-in, backup stay | U4, U11 |
| `src/app/block/[id].tsx` | 166 | Module diffs with LedLabels, feedback Field, ConfirmKey, sphere while reworking | U11 |

## Strings and docs pointing to Mais
| File | What changes | Unit |
|---|---|---|
| `src/coach.ts:63` | `Entre (na aba Mais)…` → points to the profile key (`Entre pelo Perfil, no canto de cima…`) | U4 |
| `src/app/(tabs)/index.tsx:135` | not-signed-in card `router.push('/settings')`: path unchanged, copy updated | U5 |
| `CLAUDE.md` (trainer-app) | Design section (minimal dark → Forma), "aba Mais" mentions, tab list, superset colour line | U12 |

Not touched: `src/logic/*`, `src/db.ts`, `src/data.ts`, `src/sync.ts`, `src/notify.ts`, `src/restSound.ts`, `supabase/**`, `scripts/**`, `assets/data/**`.
