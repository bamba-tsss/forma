# Screen 04 · Treino (new tab)
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/(tabs)/treino.tsx` (new) · Units U4, U7
> Specs: [module.md](../../../branding/forma/patterns/components/module.md) · [status-row.md](../../../branding/forma/patterns/components/status-row.md) · [knob-led.md](../../../branding/forma/patterns/components/knob-led.md) · [well.md (WellChip)](../../../branding/forma/patterns/components/well.md) · [coach-sphere.md](../../../branding/forma/patterns/components/coach-sphere.md)

## Purpose
"What I train and how": the current block, the coach's next-block proposal, the routines in rotation, and the exercise library. Takes the block section and library card out of Mais (the owner, 18 Dec).

## Flow position
Tab 02 → `block/[id]` · `routine/[id]` · `exercises` → `exercise/[id]`. Also reached from Hoje's coach row (last cycle / proposal) and Hoje's empty hero.

## Layout

```
 02 TREINO                                          [person]◦
 Treino
 ── Hero: CycleTrack (on the ground, no module) ──────────────
 Bloco 2 - Força                                               ← type.heading
 2 / 4                                    CICLOS               ← type.stat 50 · type.label
 ┌well┐┌well┐┌well┐┌well┐                                      ← 4 segments, 12 high, radius 6, gap 4
 │████││▓▓··││    ││ D  │                                      ← done: ink fill · current: ink fill per session done + seam ticks · deload: "D" label
 └────┘└────┘└────┘└────┘
 TREINO 3 DE 4 NESTE CICLO · DESDE 01 DEZ     FIG. 4 · BLOCO   ← type.label ink 2 · caption ink 3
 (24)
 ┌ Block module ─────────────────────────────────────────────┐
 │ BLOCO                                                      │
 │ (◯32) Bloco 3 pronto para revisar.                     ›   │ ← StatusRow → block/[id]
 │ ──────────────────────────────────────────────────────── │
 │  ○    Ciclo de descarga: metade das séries, mesmo peso.    │ ← only in/before a deload cycle (term explained once)
 │ ──────────────────────────────────────────────────────── │
 │ [ ✎ Planejar o próximo bloco ]                             │ ← white key; hidden when a proposal exists
 └────────────────────────────────────────────────────────────┘
 ┌ Routines module ──────────────────────────────────────────┐
 │ ROTINAS                                                    │
 │  ●  Lower A - Hinge            PRÓXIMO  6 EX · ~60 MIN  ›  │ ← LED ink = next in rotation
 │ ──────────────────────────────────────────────────────── │
 │  ○  Upper A - Push                      7 EX · ~65 MIN  ›  │
 │  ○  Lower B - Squat                     6 EX · ~55 MIN  ›  │
 │  ○  Upper B - Pull                      7 EX · ~60 MIN  ›  │
 └────────────────────────────────────────────────────────────┘
 ┌ Library module ───────────────────────────────────────────┐
 │ [exercise] Biblioteca de exercícios        870 EXERCÍCIOS ›│ ← one 56 dp row
 └────────────────────────────────────────────────────────────┘
```
Hero + 3 modules. No orange object on Treino (approval happens on the block review screen; start happens on Hoje).

## Components

| Part | Component | Data |
|---|---|---|
| Header | ScreenHeader `02 Treino` / `Treino` + ProfileKey | |
| Hero | `CycleTrack` (new): block name, `type.stat` cycle, well segments per cycle (current one shows session ticks = `perCycle`, filled up to `inCycle`), `D` WellChip on deload cycles, caption `FIG. 4 · BLOCO` | `blockState()` (same as Mais today) |
| Block rows | StatusRow: proposal (sphere lead; `Bloco 3 pronto para revisar.` / `Bloco 3 aprovado · começa 05 jan`), deload explainer (ink 3 ring LED), last-cycle line (`Último ciclo · faltam 3 treinos`) | `openProposal()`, `blockState()` |
| Plan key | `Key white` icon `edit_note` (no AI sparkle: the coach's identity is the sphere) `Planejar o próximo bloco` → `askBlockProposal()` → `block/[id]`; busy = sphere 32 turning + ThinkingStates (`Lendo 4 semanas de treino…` …) replacing the key | as in settings.tsx |
| Routine rows | StatusRow variant with LED + name `type.body` + readout `type.label` + chevron | `routines()`, `nextRoutine()`, `planFor()` (count, `estimateMinutes`) |
| Library row | StatusRow with icon lead `exercise` 20 ink 2 (icon allowed in white/ink), readout = `getLibrary().length` | |

## States

| State | What shows |
|---|---|
| Default | as drawn |
| No block | hero replaced by `Nenhum bloco ainda.` (`type.heading`) + why `↳ o coach monta um bloco quando você pedir`; Block module shows only the plan key |
| Block over (all cycles done) | stat `4 / 4`, all segments ink; row `Bloco 2 concluído · peça o próximo` |
| Proposal approved | row `Bloco 3 aprovado · começa 05 jan`, sphere lead idle (no colour: approval is a state in words, not a green mark) |
| Plan busy | key replaced by sphere + ThinkingStates (polite live region) |
| Plan error | ink line `O coach não respondeu. Tudo fica salvo; tente de novo.` + the key again |
| Empty routines (fork) | Routines module: one line `Nenhuma rotina ainda. As rotinas chegam com o bloco ou pela sincronização.` (no create flow exists; not invented here) |
| Loading | hero with empty segments, modules with headers and seams, no text |

## Interactions
Rows: pressed `c.well`. Plan key: key-sink → busy state → push. On focus: reload (as other tabs).

## Accessibility
Order: header → hero as one node (`Bloco 2 - Força, ciclo 2 de 4, treino 3 de 4 neste ciclo, desde 1 de dezembro`) → block rows → plan key → `Rotinas` header → rows (`Lower A - Hinge, próxima da rotação, 6 exercícios, cerca de 60 minutos. Abrir rotina`) → library row (`Biblioteca de exercícios, 870 exercícios`). CycleTrack segments `accessible={false}`.

## Image resources
None (CycleTrack is drawn: wells + ink fills). A future render (disc stack) could replace the hero; not in scope.

## Brand techniques
Wells as the cycle track (recess = progress container), Plex stat number, `FIG. 4` caption, LEDs for state, sphere for the coach's proposal, no orange (screen has no "press next").
