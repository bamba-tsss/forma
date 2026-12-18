# Screen 05 · Rotina
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/routine/[id].tsx` · Unit U7
> Specs: [module.md](../../../branding/forma/patterns/components/module.md) · [well.md (NumberField)](../../../branding/forma/patterns/components/well.md) · [key.md (ConfirmKey)](../../../branding/forma/patterns/components/key.md) · [knob-led.md (LedLabel)](../../../branding/forma/patterns/components/knob-led.md)

## Purpose
Change the prescription of a routine: sets, reps, weight, rest, order; undo a coach adjustment; add or remove exercises. Edits become the next session's prescription (rule unchanged).

## Flow position
Treino → routine row · Hoje → edit key → **Rotina** → `exercise/[id]` (name) · `exercises?toRoutine=<id>` → `exercise/[id]` → `dismissTo('/routine/<id>')`.

## Layout

```
 [ ← ]
 02 TREINO · ROTINA
 Lower A - Hinge
 Foco em hinge e posterior; joelho leve.                    ← routine.notes type.small (if any)
 (24)
 ┌ Items module (one module, items split by seams) ─────────┐
 │ EXERCÍCIOS                                    6           │
 │ Romanian Deadlift                                   ⌄     │ ← collapsed row 56: name type.body
 │ 3 × 8–10 · 72,5 KG · 2:00                                 │   readout type.label ink
 │ ● JÁ AJUSTEI · 72,5 → 75 KG NO PRÓXIMO       Desfazer     │   coach change LedLabel + quiet key
 │ ──────────────────────────────────────────────────────── │
 │ Leg Curl                                            ⌃     │ ← expanded (one at a time)
 │ ┌ editor ─────────────────────────────────────────────┐  │
 │ │ SÉRIES        [ − [ 3 ] + ]                          │  │ ← NumberField rows, label left, field right
 │ │ REPS DE       [ − [ 10 ] + ]                         │  │
 │ │ ATÉ           [ − [ 12 ] + ]                         │  │
 │ │ PESO (KG)     [ − [ 40 ] + ]                         │  │
 │ │ DESCANSO (S)  [ − [ 90 ] + ]                         │  │
 │ │ [↑] [↓]   Ver exercício ›        [ Tirar da rotina ] │  │ ← icon keys · quiet link · ConfirmKey
 │ └─────────────────────────────────────────────────────┘  │
 │ ──────────────────────────────────────────────────────── │
 │ ▏Hip Thrust                      BI-SET A          ⌄      │ ← superset rail + label
 │ …                                                          │
 └────────────────────────────────────────────────────────────┘
 [ + Adicionar exercício ]                                      ← white key, full width
 As mudanças aqui viram a prescrição do próximo treino.         ← type.small, centred
```
One module (+ title). Expanded editor content sits inside the row area (no nested card: the editor is a group of wells separated by a seam).

## Components and rules
- Collapsed row: whole row toggles expansion (`accessibilityState.expanded`). Readout: `3 × 8–10 · 72,5 KG · 2:00` (holds: `3 × 45 S · 1:00`; bodyweight: `3 × 12 · PESO CORPORAL`).
- Editor NumberFields: séries step 1 (min 1), reps de / até step 1, peso step `step_kg` in display unit (stored kg; `fromDisplay`), descanso step 15; duration items show `SEGUNDOS` step 5 instead of reps + weight. Save on each change (as today); editing the weight undoes a pending coach change (as today).
- Move: `arrow_upward` / `arrow_downward` icon keys 48 (disabled at ends; `accessibilityState.disabled`).
- `Tirar da rotina`: **ConfirmKey** (`Toque de novo para tirar`); today it deletes on one tap: fixed.
- Coach change: LedLabel (`setGreenMark` LED on = applied) `JÁ AJUSTEI · 72,5 → 75 KG NO PRÓXIMO` (or `FICA EM 72,5 KG`), coach `text` as `type.small`, `Desfazer` quiet key (48 hit).

## States

| State | What shows |
|---|---|
| Default | all collapsed except none; coach-changed rows show their LedLabel collapsed |
| Empty routine | module line `Nenhum exercício nesta rotina.` + Adicionar key |
| Loading | module header + seams |
| Error (routine missing) | `Esta rotina não existe mais.` + `Voltar` |
| Saving | instant (local); no spinner |

## Interactions
Accordion cross-fade 150 ms; key-sink; ConfirmKey held state 8 s (15 s with a screen reader); NumberField −/+ repeat on long press is **not** added (not in today's Stepper).

## Accessibility
Row label `Leg Curl, 3 séries de 10 a 12, 40 quilos, descanso 90 segundos, recolhido`; NumberFields labelled (`Séries de Leg Curl`), −/+ keys `Diminuir séries` / `Aumentar séries`; move keys `Subir Leg Curl` / `Descer Leg Curl`; LedLabel + Desfazer read as `Coach ajustou: 75 quilos no próximo treino. Desfazer`. KeyboardAvoidingView padding.

## Image resources
None.

## Brand techniques
Module + seams for a long list (no nested cards), wells for every editable number, LedLabel for coach outcomes, ConfirmKey for the destructive action, Plex readouts.
