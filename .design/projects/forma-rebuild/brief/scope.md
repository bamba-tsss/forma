# Scope
> Phase: brief | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Source: [../BRIEF.md](../BRIEF.md) (binding) · brand: `.design/branding/forma/patterns/`

Rebuild **every** screen of the app in the Forma brand (white objects on white, raised keys, dials, plate hero, coach sphere, Hanken Grotesk + IBM Plex Sans Condensed caps, no monospace), add a **treino** tab, and move **Mais** out of the tab bar into a **profile key in the top navigation**. Behaviour stays; the old minimal-dark kit is not reused. Ships as **one** phone update (`scripts/update.sh`, the owner's OK) once everything is rebuilt and checked.

## Navigation after the rebuild

| Tab (position = kicker number) | Route | Icon |
|---|---|---|
| 01 hoje | `(tabs)/index` | `today` |
| 02 treino (**new**) | `(tabs)/treino` | `fitness_center` |
| 03 comida | `(tabs)/food` | `restaurant` |
| 04 coach | `(tabs)/coach` | CoachSphere 24 |
| 05 corpo | `(tabs)/body` | `straighten` |
| Profile key (top nav, every tab screen) → **Perfil** | `settings` (moved out of `(tabs)`, stack screen, URL stays `/settings`) | `person` |

## Screen list (priority = build order)

| # | Screen | Route file | Why this rank | Brand components |
|---|---|---|---|---|
| 0 | Frame: root + tabs layout, profile key | `_layout.tsx`, `(tabs)/_layout.tsx` | Every screen sits in it; fonts, status bar, tab bar | [tab-bar](../../../branding/forma/patterns/components/tab-bar.md), [module](../../../branding/forma/patterns/components/module.md) (ScreenHeader), [key](../../../branding/forma/patterns/components/key.md) (icon key), [coach-sphere](../../../branding/forma/patterns/components/coach-sphere.md) (tab icon) |
| 1 | Hoje | `(tabs)/index.tsx` | Opened daily; carries the brand's hero | plate-hero, key (KeyGroup for routine swap), status-row, knob-led, module |
| 2 | Workout | `workout/[id].tsx` | Used every session; highest regression risk | set-module, dial, rest-bar, key (done/code/ConfirmKey), well (NumberField fallback, PhotoWell), knob-led, module |
| 3 | Treino (**new**) | `(tabs)/treino.tsx` | New tab; gateway to routines, block and library | module, status-row (block cycle, proposal), key, knob-led (LED on next routine) |
| 4 | Rotina | `routine/[id].tsx` | Reached from Treino; edits prescriptions | module, well (NumberField), key, ConfirmKey, LedLabel (undo of coach changes) |
| 5 | Comida | `(tabs)/food.tsx` | Daily | well (Field, Meter, PhotoWell), knob-led (food knob), day-type-row, key, module |
| 6 | Coach | `(tabs)/coach.tsx` | Daily | coach-sphere (48 header, busy), module (coach msgs), well (own msgs, input), key icon (send), LedLabel |
| 7 | Corpo | `(tabs)/body.tsx` + `BackCheckCard` | Weekly; back check daily | dial (`back` variant replaces Score), well (Field), Meter/ticks for Trend, knob-led (back knob, red-flag LED), module |
| 8 | Perfil (was Mais) | `settings.tsx` | Rare; sync and reminders | module + seams, day-type-row Switch, well (Field), NumberField, key, ConfirmKey |
| 9 | Biblioteca | `exercises.tsx` | From Treino and pickers | well (search Field, PhotoWell thumbs), key (filter chips → well chips), module rows |
| 10 | Exercício | `exercise/[id].tsx` | From many places | PhotoWell (large), module, LedLabel, key ("Adicionar a esta rotina") |
| 11 | Revisão do bloco | `block/[id].tsx` | Monthly | module, LedLabel (diffs), well (feedback Field), key, ConfirmKey, coach-sphere (busy) |

Not a route but rebuilt with its host: `BackCheckCard` (Corpo/Hoje sheet), `DayTypeRow` (Comida, Hoje), `Markdown` (restyle only).

## Component scope
All 12 brand specs are used: Module/Seam/ModuleHeader/ScreenHeader, Key/KeyGroup/ConfirmKey, Knob/Led/LedLabel, Well/Field/NumberField/Meter/PhotoWell, Dial, PlateHero, SetModule/SetRow, RestBar, CoachSphere, StatusRow/StatusModule, DayTypeRow + Switch, TabBar. Tokens from [token-mapping.md](../../../branding/forma/patterns/components/token-mapping.md). Kept and only re-tokened: `Icon` (weight 300), `Markdown`, `SwapText`, `ThinkingStates`, `Row`.

## In scope
- New `theme.ts` (Forma tokens), new kit in `src/ui`, every route file above restyled to the kit.
- Treino tab (block status + proposal review moved from Mais, routine list, library entry).
- Profile key in the top nav; `settings` becomes a stack screen titled Perfil; every "aba Mais" string reworded.
- Fonts swapped (Hanken Grotesk 300/400/500, IBM Plex Sans Condensed 400/500), icons to Material Symbols Rounded 300.
- `StatusBar` dark; orb removed; BorderBeam removed (coach sphere replaces it).
- Accessibility fixes the rebuild touches anyway: roles/labels on pressables and inputs, ≥ 11 sp text, 48 dp targets (56 on workout).
- Code-drawn plate on Today (Views + `dome`/`depth` tokens) until renders exist.

## Out of scope
- 3D renders (plate, objects): placeholders drawn in code.
- Native pieces that need the next APK (~27 Dec): app icon, app name "Forma", splash and adaptive-icon colours, notification colour, `userInterfaceStyle: light`, haptics module (`expo-haptics` is not installed: press feedback is visual only, `Vibration` stays where it is today).
- Skia/Reanimated effects (thinking orbs, gesture-handler dials): Dial uses RN `PanResponder`.
- Marketing, open-source README/site, dark mode, tablet layouts.
- Any change to existing logic (`src/logic/*`), sync, DB schema, coach function or its prompts. **One exception (critique loop 1, 18 Dec):** a new pure module `src/logic/sequence.ts` (`nextActive`, `upNext`, `groupOf`, `describeNext`) with `sequence.test.ts`, so auto-advance, the workout strip (rest / superset hop / `A SEGUIR`) and the lock-screen rest notification share one "what's next". It replaces the local `nextUp()` in `workout/[id].tsx`, adds no data, and is not copied into the coach function.

## Success criteria
1. The owner is happy with the look on their Pixel 11 (~412 × 915 dp).
2. A full workout (warm-ups, supersets, timed holds, rest chime/alarm, add exercise, finish + coach comment) logs with no friction and no regression.
3. `npm test` and `npm run typecheck` pass after every work unit; `npx expo lint` adds no new errors.
4. Verification greps return 0: `245,158,11` · `JetBrains` · `SpaceGrotesk` · `Inter_` · `fontWeight` · `m3\.` · `orb` · `bounce` · `Alert` · `window.confirm` · `BorderBeam`.
5. Each screen: one hero + at most 3 surfaces, at most one `c.signal` object, no text under 11 sp, every pressable/input has a role + label.
6. Sync, progression pre-fills, coach chat/meal/workout comments, back check, food plan and notifications behave as before (spot-check list in the review phase).

## Dependencies
- Packages (JS only, OK for an EAS Update): `@expo-google-fonts/hanken-grotesk`, `@expo-google-fonts/ibm-plex-sans-condensed` via `npx expo install`. Material Symbols `300Light(_Filled)` already ship in the installed package.
- RN 0.88 new architecture: `boxShadow` and `backgroundImage` radial gradients (already used today, so they work on the installed APK).
- Web preview for checking (launch.json `web` 8100 / `web-2` 8101), **signed out** when testing workouts. Final check on the Pixel.
- The owner away for a while and training daily: nothing ships to the phone until the whole rebuild is done and the owner says OK. The ~27 Dec APK must be built from a commit whose JS is either fully old or fully Forma (not mid-rebuild).

## Issue framing (bounded units, one shipment)
Work on a branch (`forma-rebuild`); `main` stays shippable for hotfixes while the owner trains. Each unit ends with `npm run typecheck` + `npm test` + a web-preview look, and a commit. The old `m3`/`t` shim keeps untouched screens rendering between units.

| Unit | Content | Done when |
|---|---|---|
| U1 Theme + fonts | New `theme.ts` with the shim, fonts in `_layout.tsx`, Icon 300, StatusBar dark, orb removed | App renders light everywhere on the shim |
| U2 Base kit | Module/Seam/ModuleHeader/ScreenHeader (+ profile slot), Key/KeyGroup/ConfirmKey, Knob/Led/LedLabel, Well/Field/NumberField/Meter/PhotoWell, Switch, StatusRow | Kit exports typed; old exports untouched |
| U3 Instrument parts | Dial, CoachSphere, PlateHero, RestBar, SetModule/SetRow (extracted from workout), TabIcon | Each renders in isolation on a scratch route (removed after) |
| U4 Navigation | Tabs (hoje·treino·comida·coach·corpo), `settings` → stack Perfil, profile key, Treino screen, "aba Mais" strings | Every route reachable, back works |
| U5 Hoje | PlateHero, routine swap, status rows | |
| U6 Workout | `src/logic/sequence.ts` + tests first; SetModule + RestBar + WorkoutStrip + dials + Sequência/Notas sheets; behaviour parity checklist (warm-ups, supersets, holds, rest alarm, add/finish, coach comment) | Full signed-out test workout in the preview, incl. a bi-set |
| U7 Treino stack | Rotina, Biblioteca, Exercício | Picker flows (`toRoutine`, `pickFor`) still return |
| U8 Comida | | |
| U9 Coach | Sphere, BorderBeam removed, keyboard padding kept | |
| U10 Corpo | Back Dial, BackCheckCard, Trend | |
| U11 Perfil + Bloco | settings, `block/[id]` | |
| U12 Cleanup + ship | Delete shim + old kit exports + BorderBeam + old font packages, greps = 0, CLAUDE.md design section, `update.sh` with the owner's OK | Success criteria 1–6 |
