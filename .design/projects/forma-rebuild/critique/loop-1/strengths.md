# Strengths to preserve
> Phase: critique | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Keep these when fixing anything in [prioritized-fixes.md](./prioritized-fixes.md).

## Brand and taste
1. **One orange per screen, counted screen by screen.** [../design/INDEX.md](../design/INDEX.md) lists where the single signal object lives on each screen (hub, active done key, Aprovar, Entrar, picker key) and which screens have none (Treino, Comida, Coach, Corpo). That discipline is what makes orange mean "press this next".
2. **"No red outside the body" won over two specs.** The profile-key sync failure and food-over-target use ink rings, not alert red ([../design/shared/navigation.md](../design/shared/navigation.md), screen 06). Red keeps its full weight for night pain and the doctor flag.
3. **Raised vs sunk voices on Coach.** The coach speaks on raised modules, the owner on sunk wells: depth, not colour, with no bubble tails ([../design/screen-07-coach.md](../design/screen-07-coach.md)). It's original and fully on-brand.
4. **The plate's hub *is* the start key**, with states for ready / continue / done / no routine / deload ([../design/screen-02-hoje.md](../design/screen-02-hoje.md)). The drawn version takes the same props as the future render, so swapping it in is cheap.
5. **`NO DIAL ↑` in the active row** means the number appears once, as the 90 dp hero. It is a TE-grade detail and also a good accessibility decision (not read aloud).
6. **CycleTrack on Treino** shows "cycles, not weeks" with recessed segments and session ticks. It makes the app's own block logic visible for the first time ([../design/screen-04-treino.md](../design/screen-04-treino.md)).

## Usability
7. **Behaviour parity is a checklist, not a hope.** Screen 03 ends with every fragile behaviour (warm-up `kind`, 60 s rest, holds, `scheduleRestEnd`, `doRefresh`, `extra_<id>`, soft deletes). Keep it as the U6 acceptance test.
8. **Signed out doesn't block training.** The deviation from plate-hero.md (`COMEÇAR` stays) fits "offline first" and the gym reality.
9. **Two one-tap deletes became ConfirmKeys** (`Tirar da rotina`, Corpo records), and no system pop-ups anywhere.
10. **Hoje is cut to three status rows with a priority order** (back red flag > signed out/coach > food > back check). Meters, body summary and the DayTypeRow moved to their own tabs. "Read Today in 3 s" is designed, not hoped for.
11. **Errors say what is safe.** `Tudo fica salvo no telefone`, `A refeição fica salva; peça a estimativa depois`. Exactly what someone who has lost data before needs to read.

## Engineering judgement
12. **No buzzy haptics.** Dropping `Vibration` ticks on Android guidance and leaving a no-op `tick()` hook for `expo-haptics` is the right call (only STYLE needs to catch up).
13. **No native module sneaks into a JS update.** Tick rings from Views, PanResponder, guarded optional modules, and old-JS-or-new-JS rules for the ~27 Dec APK ([../brief/scope.md](../brief/scope.md)).
14. **Long lists lie flat.** Biblioteca rows sit on the ground with seams, not 870 shadows: a performance call that also reads calmer.
15. **States everywhere.** Every chunk has loading / empty / error / special states, each with its own copy. That is rare at the design stage.
