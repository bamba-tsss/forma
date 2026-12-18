# Screens 05 rotina, 10 biblioteca, 11 exercício
Branch forma-rebuild, unstaged.

## Files
- src/app/routine/[id].tsx, src/app/exercises.tsx, src/app/exercise/[id].tsx

## What changed
All three hide the native header (`Stack.Screen headerShown:false`) and use `ScreenHeader back` with kickers `02 TREINO · ROTINA / BIBLIOTECA / EXERCÍCIO`. Off all deprecated kit names except `ExerciseImage` (thumbs in the library list; no PhotoWell exists).
- Rotina: one Module of items split by seams, accordion (one open), readout `3 × 8–10 · 72,5 KG · 2:00`, editor in a Well with NumberField rows (12 dp −/+ gaps), up/down icon keys, quiet "Ver exercício", ConfirmKey "Tirar da rotina" (was a one-tap delete). Coach change: green LedLabel + quiet Desfazer + coach text. Bi-set rail + `BI-SET A` label (letter from `superset`, same as Hoje/workout). Missing routine and empty states. KeyboardAvoidingView padding. All data wiring kept (save, undo on weight edit, move, soft delete, `toRoutine` param).
- Biblioteca: flat rows on the ground split by seams (no per-row shadows), Field 56 with search icon and clear key, code-key muscle filters (toggle), SEUS/BIBLIOTECA headers, picker LedLabel, empty-search line, same search logic and params. Picker mode keeps the chevron.
- Exercício: local PhotoWell hero (still start frame, tap plays 2 cycles then rests, skipped with reduce motion), FIG. caption + `INÍCIO / FIM` code key, meta line, signal key only in picker mode, How module (cues with dot bullets, steps with Plex numerals), history module (pt-BR numbers, `RECORDE`), add-to-routine keys + LedLabel confirmation, not-found state. `ensureMine`, `addToWorkout`, `addToThisRoutine`, `addToRoutine` unchanged.

## Deferred / notes
- ExerciseImage (compat) still used for library thumbs; swap when PhotoWell exists. Hero PhotoWell is local to the exercise screen: promote to the kit if another screen needs it.
- Spec's saturate/contrast wrapper on photos not applied (RN `filter` unverified); multiply blend only.
- Not checked on a device.

## Checks
npm run typecheck clean; expo lint on the three files clean; npm test passes.
