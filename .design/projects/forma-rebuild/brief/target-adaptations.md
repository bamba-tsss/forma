# Target adaptations
> Phase: brief | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Target: existing codebase, own RN kit in `src/ui` (Expo SDK 58, RN 0.88, Android first, Pixel ~412 × 915 dp)

## Token overrides
None to values: `theme.ts` is copied from [token-mapping.md §1](../../../branding/forma/patterns/components/token-mapping.md). Project additions only:

| Addition | Value | Why |
|---|---|---|
| Migration shim `m3` / `t` (token-mapping §3) | old names → Forma values | Lets screens migrate one unit at a time; **deleted in U12**, never shipped |
| `space.header` | 48 (profile key size in the ScreenHeader right slot) | Same size on all five tab screens |
| Tab order | hoje · treino · comida · coach · corpo | BRIEF (18 Dec) overrides STYLE.md's list (which still has `mais` and puts corpo before coach) and tab-bar.md "keep today's set" |
| Kickers | `01 HOJE` `02 TREINO` `03 COMIDA` `04 COACH` `05 CORPO`; Perfil uses `PERFIL` without a number; stack screens use their parent's number (`02 TREINO · ROTINA`) | Number = tab position (module.md) |

## Component adaptations (project variants)

| Brand component | Project variant | Notes |
|---|---|---|
| [ScreenHeader](../../../branding/forma/patterns/components/module.md) | `profile` right slot by default on tab screens: `Key variant="icon"` 48, icon `person`, label `Perfil`; an 8 dp LED on it: `off` ring when signed out, `alert` ring when the last sync failed | Replaces the Mais tab and the Today "não conectado" card's pointer to Mais. Screens can pass a second key left of it (max one) |
| [TabBar](../../../branding/forma/patterns/components/tab-bar.md) | 5 items as above; `treino` = `fitness_center`; no `mais` | Accessibility labels `Hoje`, `Treino`, `Comida`, `Coach`, `Corpo` |
| [PlateHero](../../../branding/forma/patterns/components/plate-hero.md) | `drawn` mode: concentric Views with `dome.white` + `depth.raised` + tick seams; same props as the future render version | Swap to the image when renders exist; hub key unchanged |
| [StatusRow](../../../branding/forma/patterns/components/status-row.md) | Treino uses it for block status (`CICLO 2/4`, deload LED) and the block proposal row (moved from Mais) | Same component, new rows |
| [Dial](../../../branding/forma/patterns/components/dial.md) | `PanResponder` drag (no gesture-handler/Reanimated); tick ring from absolutely placed Views (no SVG); `back` variant replaces `Score` in BackCheckCard | Tap-to-type into `NumberField` always available |
| [CoachSphere](../../../branding/forma/patterns/components/coach-sphere.md) | Inner light turns with `Animated` (`useNativeDriver: true` on rotate) | Replaces BorderBeam on the Coach input |
| [Key](../../../branding/forma/patterns/components/key.md) | Press feedback visual only (`depth.keyDown`, `translateY 1`); no haptics until an APK with `expo-haptics` | Workout keys 56 dp |
| [SetModule](../../../branding/forma/patterns/components/set-module.md) | Warm-up rows: W code keys + `AQUECIMENTO` label (no tertiary colour); superset = shared module + ink-3 rail + `BI-SET A · 1 DE 2` label | Keeps `sets.kind = 'warmup'`, `WARMUP_REST_S`, hold timer |
| [RestBar](../../../branding/forma/patterns/components/rest-bar.md) | Wraps the existing `scheduleRestEnd` / `cancelRestEnd` / `playChimeNow` calls; UI only | Rest alarm behaviour must not change |
| [Well](../../../branding/forma/patterns/components/well.md) | `Field` accepts comma decimals (as `Stepper` does); `PhotoWell` keeps ExerciseImage's start/end flip, paused when reduce-motion is on | |
| [DayTypeRow](../../../branding/forma/patterns/components/day-type-row.md) | Unchanged spec; on Comida and in Today's food status row | |

New screen, no brand spec of its own: **Treino** = ScreenHeader (`02 TREINO`, title `Treino`) → StatusModule (block: cycle, deload, proposal → `block/[id]`, "Planejar o próximo bloco") → Module of routine rows (name, exercise count, LED on the next in rotation, chevron → `routine/[id]`) → Module row "Biblioteca de exercícios" → `/exercises`. No signal key here (the orange start key lives on Hoje); design phase may revisit.

## Android considerations
- One font family per weight (`f.*`), never `fontWeight`; `includeFontPadding: false` in every `type.*`; Plex styles carry `textTransform: 'uppercase'`.
- `maxFontSizeMultiplier` from `fontScale` (body 1.5, labels 1.3, numbers 1.1) so the 90/120 dp numbers don't break the layout.
- Edge-to-edge: tab bar height 64 + `insets.bottom`; stack screens pad `insets.bottom + 24`; check the 24 dp gesture inset in the preview, then on the Pixel.
- `KeyboardAvoidingView behavior="padding"` on both platforms (Coach, Comida, Perfil sign-in, block feedback, workout notes).
- `boxShadow` strings with `inset` and `backgroundImage` radial gradients need the new architecture (on). `android_ripple` off (or `c.well`) on keys so no grey ripple fights the sink.
- `StatusBar style="dark"` ships with the JS update; `userInterfaceStyle`, splash and icon colours wait for the APK (the first frames before JS loads stay dark until then).
- Reduce motion: honour it in CoachSphere, PhotoWell flip, TabIcon, Meter fill.

## Implementation mapping (brand → code)

| Brand component | New code | Replaces |
|---|---|---|
| tokens | `src/ui/theme.ts` (rewrite) | `m3`, `c`, `line`, `glow`, `orb`, `t`, `dynamicColors` |
| Module, Seam, ModuleHeader, ScreenHeader | `src/ui/kit.tsx` | Card, Label, ScreenHeader, ListItem |
| Key, KeyGroup, ConfirmKey | `src/ui/kit.tsx` | Button, IconButton, ButtonGroup, ConfirmButton, Chip |
| Knob, Led, LedLabel | `src/ui/kit.tsx` | Avatar, Badge |
| Well, Field, NumberField, Meter, PhotoWell | `src/ui/kit.tsx` | inputStyle, Stepper, Bar, ExerciseImage |
| Switch | `src/ui/kit.tsx` (rewrite) | M3 Switch |
| StatusRow, StatusModule | `src/ui/kit.tsx` | Today coach/food/warn cards |
| Dial | `src/ui/Dial.tsx` (new) | Stepper on workout, Score |
| PlateHero | `src/ui/PlateHero.tsx` (new) | Card kind="hero" on Today |
| SetModule, SetRow | `src/ui/SetModule.tsx` (new) | inline rows, SetRef, WarmRow, SUPERSET_LINE |
| RestBar | `src/ui/RestBar.tsx` (new) | inline rest sheet |
| CoachSphere | `src/ui/CoachSphere.tsx` (new) | coach Avatar, BorderBeam |
| TabIcon | `src/ui/TabIcon.tsx` (new) | NavIcon in `(tabs)/_layout.tsx` |
| DayTypeRow | `src/ui/DayTypeRow.tsx` (restyle) | same |
| BackCheckCard | `src/ui/BackCheckCard.tsx` (restyle, back Dial) | same |

If `kit.tsx` passes ~500 lines, split into `src/ui/kit/` (`module.tsx`, `key.tsx`, `knob.tsx`, `well.tsx`) with `kit.tsx` re-exporting, so imports don't change.
