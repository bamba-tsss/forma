# Screen 02 · Hoje
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/(tabs)/index.tsx` · Unit U5
> Specs: [plate-hero.md](../../../branding/forma/patterns/components/plate-hero.md) · [key.md (KeyGroup)](../../../branding/forma/patterns/components/key.md) · [status-row.md](../../../branding/forma/patterns/components/status-row.md) · [knob-led.md](../../../branding/forma/patterns/components/knob-led.md) · [coach-sphere.md](../../../branding/forma/patterns/components/coach-sphere.md) · [module.md](../../../branding/forma/patterns/components/module.md)

## Purpose
Answer "what do I do today" in three seconds and start it with one press. The first screen anyone sees, so the lift is visible here: the plate.

## Flow position
App open → **Hoje** → `workout/[id]` (start / continue) · `routine/[id]` · `exercise/[id]` · back-check sheet · Coach / Comida / Treino / Perfil.

## Layout (412 × 915, top to bottom)

```
 01 HOJE                                           [person]◦
 Quinta, 18 dez
 ┌ PlateHero (no module, sits on the ground, 300 high) ─────────────┐
 │ Lower A - Hinge            ╭──────────── plate (330, right −110) ┤
 │ 6 EXERCÍCIOS · ~60 MIN    │      ╭────────╮                       │
 │ ↳ último: Upper B, 16 dez │      │   ▶    │  ← signal knob 80     │
 │ [CICLO 2/4]               │      │COMEÇAR │    on the hub         │
 │                            ╲     ╰────────╯                       │
 │                                          FIG. 1 · LOWER A         │
 └───────────────────────────────────────────────────────────────────┘
 (16)
 ┌ RoutineModule ─────────────────────────────────────────────┐
 │ ROTINA                                          [ edit ]   │ ← ModuleHeader + icon key 48 "Editar rotina"
 │ ┌ well ─────────────────────────────────────────────────┐  │
 │ │ [Lower A•] [Upper A] [Lower B] [Upper B]               │  │ ← KeyGroup, LED on next in rotation
 │ │  ▔▔▔▔                                                  │  │ ← selected: sunk + 2 × 20 dp ink bar under the legend
 │ └───────────────────────────────────────────────────────┘  │
 │ Próximo da rotação                                          │ ← type.small (SwapText) / "Trocado hoje · rotação diz Lower B"
 │ ─────────────────────────────────────────────────────────  │
 │ Romanian Deadlift                       3 × 8 · 72,5 KG  ›  │ ← preview rows minHeight 44 (+ hitSlop 2), name type.body, readout type.label ink
 │ ▏BI-SET A                                                   │ ← 2 dp ink 3 rail + label for supersets
 │ ▏Leg Curl                                3 × 12 · 40 KG  ›  │
 │ ▏Hip Thrust                              3 × 10 · 90 KG  ›  │
 │ …  (max 6 rows, then "+ 2 exercícios ›" → routine/[id])    │
 └─────────────────────────────────────────────────────────────┘
 (16)
 ┌ StatusModule (≤ 3 rows) ──────────────────────────────────┐
 │ (◯32) Rows: já ajustei, 75 kg na próxima.              ›   │
 │ ───────────────────────────────────────────────────────── │
 │  ●    Comida · faltam 820 kcal    1.680 / 2.500 KCAL    ›   │ ← line = what's left; readout = eaten / target
 │ ───────────────────────────────────────────────────────── │
 │  ○    Check das costas · 30 s                            ›   │
 └────────────────────────────────────────────────────────────┘
 (24 + tab bar)
```

Surface count: hero (plate) + RoutineModule + StatusModule = within "one hero + ≤ 3 surfaces". One orange object: the hub knob.

## Components

| Part | Component | Notes |
|---|---|---|
| Header | ScreenHeader `kicker="01 Hoje"`, title = `longDate` short form (`Quinta, 18 dez`), ProfileKey | |
| Hero | PlateHero, **drawn mode** | See "Drawn plate" below |
| Hero text | `type.heading` routine name (SwapText), `type.label` meta, why line `type.small` + `subdirectory_arrow_right` 16 = the last session (`último: Upper B, 16 dez`), WellChip `CICLO 2/4` (or `DESCARGA` chip in a deload cycle). The cycle is said once, by the chip | width 180 (150 at 360 dp or font scale > 1.3; the plate's `right` offset is capped so the text never overlaps the rim ticks); chip text 12, never 11 |
| Routine choice | KeyGroup (code keys, `tag()` labels: `Lower A`), selected = sunk + 2 dp ink bar, rotation LED ink on next; at font scale > 1.3 the 4 keys go 2 × 2 | only when > 1 routine |
| Preview rows | Pressable rows (`minHeight` 44 + hitSlop 2), seams, `→ exercise/[id]`; at most 6 rows, then a `+ 2 exercícios ›` row → `routine/[id]` | readout from `suggestion.sets[0]`; holds `3 × 45 S`; no reason lines (they live on the workout screen) |
| Superset in preview | 2 dp `c.ink3` rail on the left of grouped rows + `BI-SET A` `type.label` | replaces amber outline |
| Status rows | StatusModule / StatusRow | rules below |

### Drawn plate (until the render exists)
Box 330 at `right: −110, top: −4` inside a 300 dp block with `marginRight: −24`:
1. Rim disc 330: `c.object`, `backgroundImage: dome.white`, `boxShadow: depth.raised` (the drawn version needs its own shadow; the future render brings a baked one and drops this).
2. Groove ring at 292: 1 dp `c.seam` circle (a seam, not a border between objects).
3. 24 rim ticks at radius 154, 1 × 6 dp `c.seam`; one notch at 30° (2 × 10 dp, ink).
4. Printed legend on the face at ~8 o'clock: `20 KG` `type.label` ink 3 (TE detail; decorative, `accessible={false}`).
5. Hub recess 104 at the hub centre (`HUB = 330 × 56/116`): `c.well` + `depth.well`.
6. Hub knob 80: `Knob color="signal" size="hero"`, icon `play_arrow` 20 + `COMEÇAR` `type.label` ink.
Same props as the render version, so swapping in `plate-hubless.webp` later changes only layers 1–5.

## Hero states

| State | Knob | Text block |
|---|---|---|
| Ready | signal, `play_arrow` + `COMEÇAR` → `startWorkout` → `workout/[id]` | name · `6 EXERCÍCIOS · ~60 MIN` · `↳ último: Upper B, 16 dez` · chip `CICLO 2/4` |
| Workout open | signal, `play_arrow` + `CONTINUAR` → `workout/<open.id>` | open routine name · `↳ em andamento desde 10:12` |
| Done today | white dome, `check` + `FEITO`, not pressable (opens the finished workout summary if tapped: `workout/<last.id>`) | `Treino feito · 58 min` · `↳ próximo: Lower B` |
| Deload cycle | as Ready | why `↳ ciclo de descarga: metade das séries, mesmo peso` + chip `DESCARGA` |
| Signed out | as Ready (**deviation**: plate-hero.md says `ENTRAR`; workouts work offline, so the start key stays) | unchanged; signed-out row in StatusModule |
| No routine | white dome, `add` + `ROTINAS` → Treino tab | `Nenhuma rotina ainda.` · `↳ as rotinas ficam em Treino` |

## Status rows (max 3, order and priority)

| Priority | Row | Lead | Line · readout | Opens |
|---|---|---|---|---|
| 0 (top, may take 2 lines) | Back red flag (`backTrend` tone bad) | filled `alert` LED | `Dor à noite em 2 dias. Marque o médico esta semana.` | back sheet |
| 1 | Signed out (replaces the coach row) | ink 3 ring LED | `Não conectado · tudo fica salvo no telefone.` · `ENTRAR` | Perfil |
| 1 | Coach (one row, most relevant first): proposal ready → weekly busy/ready/error → post-workout note (4 days) → last-cycle nudge → else hidden | CoachSphere 32 (busy while the weekly check writes) | `Bloco 3 pronto para revisar.` / ThinkingStates (`Lendo sua semana…`) / first sentence of `plain(weekly)` / `Último ciclo do Bloco 2 · faltam 3 treinos` | `block/[id]` / Coach / Coach / Treino |
| 2 | Comida | `food` LED (on if a meal today, off otherwise) | `Comida · faltam 820 kcal` · `1.680 / 2.500 KCAL` (eaten / today's target). Over: `Comida · passou 180 kcal` · `2.680 / 2.500 KCAL`. Nothing yet: `Nada registrado` · `META 2.500 KCAL` | Comida |
| 3 | Costas (only if today's check is missing, or caution) | off ring ink 3 (missing) / `caution` ring (pain ≥ 5 or stiffness ≥ 60) / `back` LED (done) | `Check das costas · 30 s` / `Rigidez 60 min hoje.` · `DOR 4` | back sheet |

If four would qualify, the lowest priority drops. When today's check is done and OK, the back row is hidden (the check lives on Corpo).
Weekly error: row line `O balanço não saiu.` + readout `TENTAR`; pressing retries `writeWeekly` (no navigation).
The DayTypeRow is **not** on Today (it lives on Comida); the food row's target already reflects the day type.

## Back check sheet
`Sheet` kicker `CHECK DAS COSTAS`, content = `BackCheck mode="sheet"` (screen 08). Saving closes the sheet and reloads Today. Scrim here is `c.scrimStrong` (ink 0.5) so the plate's orange hub underneath reads as covered and the sheet's `Salvar` is the only orange in view.

## States

| State | What shows |
|---|---|
| Default | as drawn |
| Loading (first focus) | header + plate (knob white, no legend) + RoutineModule with seams and empty well track, no text; StatusModule hidden. No spinner, no shimmer |
| Empty (fresh fork) | hero "No routine", RoutineModule replaced by one line on the ground `Nenhuma rotina ainda. As rotinas chegam com o bloco ou pela sincronização.`; StatusModule: signed-out row (+ food row) |
| Error (local DB read fails) | hero white knob `TENTAR` + line `Não deu para ler os dados do telefone.`; press reloads |
| Weekly busy | coach row sphere turns + ThinkingStates |

## Interactions
- Knob: key-sink, then navigate. `start()` unchanged.
- KeyGroup: picking another routine sets `picked` (as today); routine name, meta, why line and preview rows text-swap; the sub-line becomes `Trocado hoje · rotação diz Lower B`. Picking the next one clears `picked`.
- Edit icon key → `routine/<routine.id>`.
- Rows: pressed background `c.well`.

## Accessibility
Order: kicker + title → profile key → hub knob (`Começar treino Lower A - Hinge, 6 exercícios, cerca de 60 minutos`) → text block (one node: name, meta, last session, cycle) → RoutineModule header (`header` role) + edit key (`Editar rotina`) → KeyGroup (`radiogroup`, each `radio` with `checked`/`selected`, `Lower A, próximo da rotação`) → preview rows (`Romanian Deadlift, 3 séries de 8, 72,5 quilos. Abrir exercício`) → status rows. Each status-row label starts with its visible words (2.5.3): `Comida, faltam 820 quilocalorias: 1.680 de 2.500 hoje. Abrir comida`.
Plate drawing `accessible={false}`. LED states always in the words. Targets ≥ 48 (rows `minHeight` 44 + `hitSlop` 2 → 48). Status rows and preview rows grow to 2 lines at large font sizes (never clipped).

## Image resources
| Section | Type | Description | Treatment |
|---|---|---|---|
| Hero | Code-drawn object (later a Blender render, `assets/objects/plate-hubless.webp` @2x/@3x) | white tuned weight plate, hub empty for the live knob, notch at 30°, light from top-left | no frame, no extra shadow once rendered; bleeds off the right edge |

## Brand techniques
Bold bet 4/5 (plate whose hub is the start key, `FIG. 1` caption), bold bet 2 (one orange, food LED yellow, red LED only for the back flag), bold bet 6 (sphere in the coach row), key-sink, text-swap, led-on. Density 3: three status lines, no meters.
