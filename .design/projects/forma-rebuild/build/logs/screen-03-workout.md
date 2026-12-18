# Screen 03 · Workout (build log)
> Phase: build (screen) | Project: forma-rebuild | 2026-12-18 | branch forma-rebuild, unstaged

## Files
- `src/app/workout/[id].tsx` (rewritten). No kit/component/logic file touched.

## What changed
- Frame: column = page area (`ScrollView` + inline `Sheet`) above `WorkoutStrip` (flex sibling, never absolute). Native header off; own top row: back `Key icon lg` + `≡ N DE M` code key (→ Sequência). Kicker `TREINO · CICLO c/C · N MIN` from a small `ElapsedKicker` on `useClock` (no `Date.now` in render: the 4 old lint errors are gone).
- Focus = one exercise or one superset group (`groups`/`groupOf` from `src/logic/sequence.ts`, blocks mapped with `toSeq`). Start on `firstActive`; reload on focus keeps the active set if it still exists.
- Tick → `complete()`: save (kind warmup/normal, set_index as before) → `nextActive()` → hop (no rest, strip `SEM DESCANSO · emende em X`, alarm cancelled) / rest (warm-up `WARMUP_REST_S`, otherwise the group's round rest = max `rest_s`) via `scheduleRestEnd(end, describe(next))` / nothing when all done → FEITO row when the exercise/group is left (working sets) → calm (white) next done key while that rest runs → one queued `announceForAccessibility` → scroll-follow (to the top on auto-advance). Untick moves focus to that set only.
- Scroll-follow (both directions): measures the active block (`activeRef` of SetModule) and the hero relative to the content; hero + row together when they fit, else the row; never during a dial drag or with a sheet open (re-runs on close); also on strip height change. Instant with reduce motion.
- FEITO `corrigir`: closes sheets, unticks that set (soft-delete as before), focuses it; ticking it again re-runs auto-advance. When the strip hides FEITO (`onFeitoHidden`), `Corrigir: S3 · name` sits at the top of Sequência.
- Dials inside the active set (SetModule): weight (step = `step_kg` in the display unit, lb rounded to 5) + reps; holds: one seconds dial (step 5); bodyweight / light warm-ups: reps only. `prescribed` = the pre-filled value; `key` per active set; ScrollView locked while dragging; commit saves a done set.
- Type-in sheet (dial tap): `− Field +` (12 dp gaps, 56 dp keys, decimal-pad, comma accepted, selected), error `Digite um número, ex.: 72,5`, `Usar X kg` / `Cancelar`. Strip collapses with the keyboard (WorkoutStrip does it); the Sheet's KeyboardAvoidingView padding puts the sheet on the keyboard.
- Sequência sheet: every exercise / bi-set as one row (LED green all done · ink ring some · ink-3 ring none, rail for bi-sets, `agora`, done/total), tap = focus that group + scroll to top; `Adicionar exercício` closes then pushes `/exercises?pickFor=`.
- Notas sheet: per exercise of the group: coach flags (LedLabel), item note, Joelho/Lombar NumberField 0–10 (only for `knee` / `hinge` tags, as before), note Field (saves on end editing / blur, as before), `− Série` / `+ Série` keys lg, 12 dp gap. Sheet kickers repeat a running rest (`· DESCANSO 1:24`).
- Hold timer: prep from kv `iso_prep_s` (5–15, default 5; replaces PREP_MS), RestBar hold mode (Cancelar · Feito), vibration 300 ms at hold start, vibration + `playChimeNow()` + auto-tick with the held seconds at zero (timeouts + `useEffectEvent`, no render clock).
- Rest: `rest` keeps `endsAt` and stays as "acabou" until the next tick (polish 4); ±15 s reschedules the alarm; Pular cancels it. Vibration fallback at the end only when no alarm was scheduled (as before). Leaving the screen cancels the alarm (as before).
- Footer: `Adicionar exercício`, `Terminar treino` (ConfirmKey; signal once every set is done, see below), `Apagar treino` (ConfirmKey quiet). All-done state: title `Tudo feito` + line, no module (prototype). Empty ad-hoc workout: `Nenhum exercício ainda.` + signal `Adicionar exercício`, strip `add`. Missing workout row: `Este treino não existe mais.` + `Voltar para hoje`.
- Summary (same route): back → `dismissTo('/')`, kicker `Treino · concluído`, title, `18 SÉRIES · 12.450 KG · 58 MIN` (stat), warm-ups / skipped / `Terminado em` line, coach Module with CoachSphere 48 (busy while asking), Markdown comment (it already carries the `renderLines` "Na próxima vez" lines), ThinkingStates, error + `Perguntar ao coach`. Coach call wrapped in `withCoachBusy`. Stats come from the blocks (also for a finished workout reopened later).
- One-time hints: `seen_autoadvance`, `seen_biset` (kv).

## Kept
Sets save/delete, warm-up parsing, `coach_changes` overrides (via `planFor`), goal/última vez text, ad-hoc exercises (`extra_<id>`), ± série (removing a done set soft-deletes), knee/lombar, notes, `scheduleRestEnd`/`cancelRestEnd`/chime rules (in notify/restSound, untouched), vibration fallback, discard, post-workout coach action.

## Deviations / for the kit
- `ConfirmKey` has no signal face; a local `SignalConfirm` (Key signal, tap twice, 8 s, announced) is used for `Terminar treino` when every set is done. Suggest a `variant="signal"` on ConfirmKey later.
- The exercise photo is no longer on the workout screen (spec: title opens the exercise detail).
- Rest after the very last set is not started (prototype); the old screen started one ending in "terminar o treino".
- Dial edits on a pending set are not saved until ticked (as before); a reload on focus (coming back from exercise detail) still resets unsaved edits of pending sets, as the old screen did.
- Sequência a11y focus-return/announce order is simplified (announce on row pick).
- Hero text-swap not used (SetModule's plain hero, per component log).

## Checks
- `npm test`: 59 pass, 0 fail.
- `npm run typecheck`: clean.
- `npx expo lint src/app/workout/[id].tsx`: clean (0 errors, 0 warnings).
- Not run in a browser or on the Pixel (brief: no dev server). Verify on the phone: Dial gestures (need the new APK with gesture-handler/reanimated), scroll-follow, keyboard over the type-in sheet, alarm/chime, font scale 2.0.
