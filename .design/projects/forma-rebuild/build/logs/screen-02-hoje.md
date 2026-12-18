# Screen 02 · Hoje build log
> Phase: build (screen) | Project: forma-rebuild | 2026-12-18 | Branch forma-rebuild, unstaged

## Files
- `src/app/(tabs)/index.tsx` (rewritten). No kit/component/logic files touched.

## What changed
- Off the compat API: no `m3`, `t`, `Card`, `Button`, `Badge`, `Bar`, `Avatar`, `Label`, `ButtonGroup`; uses `type`, `c`, `space`, `num`, Module, ModuleHeader, Key, KeyGroup, Led, Seam, StatusModule, StatusRow, Sheet, ScreenHeader, PlateHero, CoachSphere.
- Header: `ScreenHeader kicker="01 Hoje"`, title "Quinta, 18 dez" (derived from `longDate`), ProfileKey automatic.
- Hero = PlateHero: start (COMEÇAR → `startWorkout` → workout) · continue (open workout, "em andamento desde HH:MM") · done (finished workout started today → green FEITO, "próximo: X", press → `workout/<last.id>`). Start lines: meta, deload why-line, "último: Upper B, 16 dez"; chip `Ciclo 2/4` / `Descarga` / "<bloco> concluído". Block name + session-in-cycle are in the hub's spoken label (the old badges).
- Routine module (hidden while a workout is open, as in the prototype): ModuleHeader "Rotina" + edit icon key → `routine/[id]`; KeyGroup (code keys, `tag()` labels, LED on the rotation's next one); SwapText "Próximo da rotação" / "Trocado hoje · a rotação diz X"; preview rows (max 6, then "+ N exercícios" → routine), readout from `suggestion.sets[0]`, supersets = 2 dp ink-3 rail + "BI-SET A" label.
- After today's workout is done, picking any routine in the KeyGroup turns the hub back into COMEÇAR (so a second workout can still start from Hoje; the prototype hid the module there).
- StatusModule rows in priority order (max 4): back red flag (`backTrend` bad, flag LED, opens sheet) → signed out ("Não conectado…", ENTRAR → /settings; replaces the coach row as specced) → one coach row with CoachSphere 32 (proposal → weekly busy ThinkingStates / error TENTAR retries `writeWeekly` / first sentence of the weekly → post-workout note (4 days) → last-cycle nudge, PLANEJAR runs `askBlockProposal` with ThinkingStates, error TENTAR) → Comida (food LED when meals logged; "faltam / passou X kcal" · "eaten / target KCAL" or "nada registrado" · "META X KCAL") → back check (missing: off LED "Check das costas · 30 s"; caution pain ≥ 5 or stiffness ≥ 60) → Corpo (waist + date, readout avg of last 4 weights).
- Back check opens a `Sheet` (kicker "Check das costas", strong scrim) holding `BackCheckCard`; save closes and reloads.
- Coach calls wrapped with `withCoachBusy` (weekly, block); `setCoachUnread(true)` after a freshly written weekly check.
- Load errors → module "Não deu para ler os dados do telefone." + "Tentar de novo" key. First focus keeps an empty 308 dp space (no spinner).
- All queries, the weekly in-flight guard, `dueWeek`, the 4-day note window, signed-out logic and navigation targets kept.

## Deviations / dropped / deferred
- **Corpo row added** (spec has max 3 rows and no body row): the old screen had a Corpo card; the brief says keep every card. Lowest priority, so it is the one that drops when 5 rows qualify.
- Food row drops the protein bar, `plan.why` and the DayTypeRow (spec: DayTypeRow lives on Comida). Protein and the day type are in the row's spoken label.
- Preview rows drop the per-exercise `suggestion.reason` lines (spec: they live on the workout screen).
- Coach row shows one item only (spec); when a proposal or weekly check exists, the post-workout note is reachable via Coach.
- No-routine and error heroes are Modules, not the plate: PlateHero has no white-hub variant (`add ROTINAS` / `TENTAR`) nor a loading (white, no legend) state. Kit ask: `PlateHero state="idle"` with white Knob + custom icon/legend.
- Back sheet holds `BackCheckCard` as is, so it is a Module (with its own header) inside the sheet; pain is still the compat `Score`. Kit ask: `BackCheckCard mode="sheet"` (bare, no module, Dial variant="back", signal Salvar) — screen 08 owns it.
- Done detection compares `started_at.slice(0,10)` with `todayIso()` (same assumption the old note check made).

## Checks
- `npm run typecheck`: pass. `npx expo lint src/app/(tabs)/index.tsx`: clean. `npm test`: 59 pass, 0 fail.
- Not checked on a device or in the web preview (no dev server per brief).
