# Component Plan
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Inventory: `.design/system/COMPONENTS.md` · Mapping: [target-adaptations.md](../../brief/target-adaptations.md) · System strategy: fresh kit (old kit not reused visually; behaviours kept)

## Reuse (as-is, re-tokened only)

| Component | Source | Change | Screens |
|---|---|---|---|
| `Icon` | `src/ui/Icon.tsx` | load `300Light(_Filled)`, default colour `c.ink` | all |
| `SwapText` | `src/ui/motion.tsx` | `motion.fast` + `smoothOut` | Hoje, Workout, ConfirmKey, Dial caption |
| `ThinkingStates` | `src/ui/motion.tsx` | `type.small` ink 2, live region polite (existing) | Hoje, Coach, Workout summary, Treino, Bloco |
| `Markdown` / `plain()` | `src/ui/Markdown.tsx` | `f.text` / `f.medium` for bold, italic → ink 2 | Coach, Bloco, Workout summary, Hoje row |
| `Row` | `src/ui/kit.tsx` | none | all |
| `dates.ts` | `src/ui/dates.ts` | none | all |

## Refactor (keep API/behaviour, new look)

| Component | Source | Changes | Screens |
|---|---|---|---|
| `ScreenHeader` | `kit.tsx` | kicker (`type.label`) → title (`type.title`); props `kicker`, `title`, `right` (defaults to `ProfileKey` on tab screens, `profile={false}` to hide), `back` (renders back key row), `lead` (e.g. CoachSphere 48 before the title) | all |
| `Switch` | `kit.tsx` | white knob in a well, track LED, `translateX` only ([day-type-row.md](../../../../branding/forma/patterns/components/day-type-row.md)) | Comida, Hoje, Perfil, back check |
| `DayTypeRow` | `src/ui/DayTypeRow.tsx` | row + why line + Switch; logic unchanged | Comida |
| `BackCheckCard` → `BackCheck` | `src/ui/BackCheckCard.tsx` | renders **content only** (no card): back Dial, rigidez KeyGroup, night-pain Switch row, Salvar key, trend line; `mode="inline" | "sheet"`; folded summary as a StatusRow | Corpo (inline), Hoje (sheet) |
| `ConfirmButton` → `ConfirmKey` | `kit.tsx` | white key, held sink, ink ring LED, armed 8 s (15 s with a screen reader, disarms on blur), announces the confirm text; icon-only keys swap the row text; `variant="quiet"` (ink, underlined) for link-style destructive actions | Workout, Rotina, Comida, Corpo, Perfil, Bloco |
| `ButtonGroup` → `KeyGroup` | `kit.tsx` | well track, sunk selection **+ 2 dp ink bar**, rotation LED, radiogroup a11y (`checked`/`selected`), wraps at font scale > 1.3; `toggle` mode (tap selected again = none) for filters | Hoje, Corpo, Biblioteca, back check |
| `Stepper` → `NumberField` | `kit.tsx` | well + 1 dp `c.edge`; `size="md"` keys 48, `size="workout"` keys **56**; comma parse kept; invalid text message; `accessibilityLabel` required; fixes setText-in-effect lint | Rotina, Perfil, Comida meal edit (md); Workout Notas sheet knee/lombar + type-in sheet (workout) |
| `ExerciseImage` → `PhotoWell` | `kit.tsx` | well backdrop, desaturate+multiply wrapper View, still start frame + `INÍCIO / FIM` key, tap plays 2 cycles (no loop), `FIG.` caption | Exercício, Biblioteca (still thumbs) |
| `Bar` → `Meter` | `kit.tsx` | well track, flat fill (`c.food` for protein, solid `c.ink3` for kcal: one yellow part per module), ink readout, 2 dp ink ring LED over target (never red) | Comida |

## New (shared, `src/ui`)

| Component | File | Purpose | Screens |
|---|---|---|---|
| `Module`, `Seam`, `ModuleHeader` | `kit.tsx` (or `kit/module.tsx`) | raised white card, seams, Plex header | all |
| `Key` (white · signal · code · icon · done · quiet) | `kit.tsx` | every button | all |
| `Knob` (white · signal · food · back) | `kit.tsx` | domed round key | Hoje (hub), Comida (add meal) |
| `Led`, `LedLabel` | `kit.tsx` | state lights with printed message | all |
| `Well`, `Field`, `WellChip` | `kit.tsx` | inputs, read-only codes | all |
| `StatusRow`, `StatusModule` | `kit.tsx` | 56 dp folded info rows | Hoje, Treino, Corpo, Perfil |
| `ProfileKey` | `kit.tsx` | icon key `person` + state LED, reads `currentEmail()` + sync state | 5 tab screens |
| `Sheet` | `kit.tsx` | bottom sheet: RN `Modal` transparent, scrim `c.scrim` (`c.scrimStrong` over Hoje's plate), `r.sheet` top corners, `depth.lifted`, grabber 32 × 4 `c.seam`, `Fechar` icon key (56 on workout sheets), KeyboardAvoidingView, `sheet-rise`; two host modes: `host="modal"` (RN `Modal`, default) and `host="inline"` (workout: in-screen overlay inside the column, bottom = strip top, `BackHandler` closes it, ScrollView `importantForAccessibility="no-hide-descendants"` while open, strip stays live; while the keyboard is up the strip collapses and the sheet sits on the keyboard via KeyboardAvoidingView padding, content scrolls); a11y focus to the title on open (`setAccessibilityFocus`), back to the opener on close | Hoje (back check), Workout (type-in, **Sequência**, **Notas**), Comida (meal edit) |
| `Dial` | `Dial.tsx` | weight · reps · back | Workout, back check |
| `PlateHero` | `PlateHero.tsx` | drawn plate + hub knob + text block + `FIG. 1` | Hoje |
| `SetModule`, `SetRow` | `SetModule.tsx` | the workout's one module | Workout |
| `RestBar` | `RestBar.tsx` | rest + hold track, `−15 S` · `PULAR` · `+15 S` keys 56 | Workout |
| `WorkoutStrip` | `WorkoutStrip.tsx` | bottom strip, a flex sibling under the ScrollView (never absolute): `FEITO` row (after an exercise ends) + now line (rest / hold / superset hop) + `A SEGUIR` row → Sequência sheet; compact stacked layout above font scale 1.3, max 25 % of the window; workout sheets open above it ([rest-bar.md](../../../../branding/forma/patterns/components/rest-bar.md#workoutstrip)) | Workout |
| `nextActive`, `upNext`, `describeNext` | `src/logic/sequence.ts` (+ `sequence.test.ts`) | the one "what's next" for auto-advance, the strip and the rest notification (pure, tested; the only logic addition, see scope.md) | Workout |
| `CoachSphere` | `CoachSphere.tsx` | coach identity + busy | Coach, Hoje, tab bar, Bloco, Workout summary, Treino |
| `TabIcon` | `TabIcon.tsx` | icon/sphere + unread LED | tab bar |
| `CycleTrack` | `CycleTrack.tsx` | block cycles as well segments with session ticks | Treino hero |
| `TrendStrip` | `TrendStrip.tsx` | ink bars in a well (weight, waist, back pain) + LED marks | Corpo |
| `useReduceMotion`, `tick()` | `src/ui/motion.tsx` | reduce-motion hook; haptic tick via expo-haptics (APK 1.1.0; no-op on web) | kit-wide |

## New (local to one screen)

| Component | Screen | Purpose |
|---|---|---|
| `RoutineModule` | Hoje | KeyGroup swap + preview rows + last session line |
| `SequenceSheet` | Workout | content of the Sequência sheet: every exercise (a bi-set = one row) with LEDs, tap to focus |
| `NotesRow` + `NotesSheet` | Workout | one 56 dp row on the page (first coach flag or `Notas, dor e séries`) → sheet with coach flags, item note, knee/lombar NumberFields, note Field, ± série |
| `DoneLine` | Workout | flat 56 dp row at the top of `WorkoutStrip` (one button `FEITO · S3 · … · corrigir`), from the last set of an exercise until the next exercise's first tick |
| `WorkoutSummary` | Workout (finished) | stat row + coach module |
| `RoutineItemRow` | Rotina | collapsed readout row, expands to editor |
| `MealRow` | Comida | restyled, expands inline |
| `MessageModule` / `MessageWell` | Coach | coach on Module, user on Well |
| `DiffRow` | Bloco | LedLabel per exercise change |
| `LibraryRow` | Biblioteca | flat row + PhotoWell thumb |

## Delete (U12)
`Card`, `Button`, `IconButton`, `Label`, `Avatar`, `Chip`, `Score`, `Badge`, `ListItem`, `inputStyle`, `BorderBeam.tsx`, `NavIcon`, `SUPERSET_LINE`, `m3`/`t` shim, old font packages.

## Build order
U2 kit primitives → U3 instrument parts (Dial, PlateHero, RestBar, WorkoutStrip, SetModule, CoachSphere, TabIcon, CycleTrack, TrendStrip, Sheet; plus `src/logic/sequence.ts` with its tests before U6). In U3, look at Key / Module / Well on the Pixel at full brightness under strong light first; if `+ Série` reads as plain text, deepen `depth.key`'s second shadow 0.14 → 0.20 before the screens are built on it → U4 navigation (tabs, ProfileKey, StackHeader, Treino) → screens U5–U11 as in [scope.md](../../brief/scope.md).
