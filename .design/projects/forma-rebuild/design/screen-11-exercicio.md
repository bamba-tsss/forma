# Screen 11 · Exercício
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/exercise/[id].tsx` · Unit U7
> Specs: [well.md (PhotoWell)](../../../branding/forma/patterns/components/well.md) · [module.md](../../../branding/forma/patterns/components/module.md) · [key.md](../../../branding/forma/patterns/components/key.md) · [knob-led.md (LedLabel)](../../../branding/forma/patterns/components/knob-led.md)

## Purpose
One exercise: how it looks, how to do it, coach cues, their history and record; add it to a routine, or (picker mode) to the current workout / routine. Logic unchanged: `ensureMine`, `addToWorkout` (`extra_<id>` kv → `dismissTo('/workout/<id>')`), `addToThisRoutine` (→ `dismissTo('/routine/<id>')`), `addToRoutine`.

## Layout

```
 [ ← ]
 02 TREINO · EXERCÍCIO
 ┌ PhotoWell 3:2 (364 × 243, radius 14) ───────────────────┐   ← hero object; still start image; tap = play 2 cycles, then rest
 │                       (photo)                            │
 └──────────────────────────────────────────────────────────┘
 FIG. · ROMANIAN DEADLIFT                       [ INÍCIO / FIM ]  ← caption type.label ink 3 · code key 48 swaps the frame
 Romanian Deadlift                                              ← type.title, 2 lines max
 BARRA · POSTERIOR DE COXA · (GLÚTEOS)                          ← type.label ink 2
 ↳ biblioteca: Stiff-Legged Barbell Deadlift                    ← only when names differ
 [ + Adicionar a este treino ]                                  ← picker mode: SIGNAL key lg (the one orange)
 (24)
 ┌ How module ──────────────────────────────────────────────┐
 │ DICAS DO COACH                                            │
 │ • Quadril para trás, canela vertical.                     │ ← cues (English for now), type.body
 │ ──────────────────────────────────────────────────────── │
 │ COMO FAZER                                                │
 │ 1  Segure a barra na largura dos ombros…                  │ ← Plex numerals type.label + type.body ink 2
 └──────────────────────────────────────────────────────────┘
 ┌ History module ──────────────────────────────────────────┐
 │ SEU HISTÓRICO                          RECORDE 140 KG     │
 │ 16 DEZ   72,5×8  72,5×8  72,5×7  · JOELHO 2               │ ← date type.label ink 2 · sets one type.label ink readout
 │ ──────────────────────────────────────────────────────── │
 │ 09 DEZ   70×8  70×8  70×8                                 │
 └──────────────────────────────────────────────────────────┘
 ┌ Add-to-routine module (not in picker mode) ──────────────┐
 │ ADICIONAR A UMA ROTINA                                    │
 │ [ Lower A ] [ Upper A ] [ Lower B ] [ Upper B ]           │ ← white keys md, wrap
 │ ● Adicionado a Lower A. Ajuste séries e peso na rotina.   │ ← LedLabel (setGreenMark LED) after add
 └──────────────────────────────────────────────────────────┘
```
Hero (photo) + ≤ 3 modules. One orange only in picker mode.

## Rules
- History rows: date `type.label` ink 2, sets as one `type.label` ink readout (`72,5×8 · 72,5×8 · 72,5×7`), knee score appended; holds `45 S`. Record in the module header right (`RECORDE 140 KG`, `type.label` ink).
- "Como fazer": `stepsFor()` (pt for their 32, English otherwise), numbered with Plex numerals.
- Cues stay English (CLAUDE.md); bullets are 4 dp ink 3 dot Views (no glyph bullets).

## States

| State | What shows |
|---|---|
| Default | as drawn |
| Library exercise not yet their | no history module; add-to-routine creates their copy (`ensureMine`) |
| No images | empty PhotoWell (well is the placeholder), caption kept |
| No cues / no steps | that half of the How module hidden; module hidden if both missing |
| Picker mode | signal key under the title; add-to-routine module hidden |
| Loading | PhotoWell empty, title blank line height reserved |
| Error (id not found) | `Exercício não encontrado.` + `Voltar` |

## Interactions
Photo: opens on the still start image (no endless loop, WCAG 2.2.2). The `INÍCIO / FIM` code key cross-fades to the other frame (150 ms). Tapping the photo plays 2 cycles (4.4 s) then rests on the start frame. Reduce motion: no play, the key swaps instantly. Key-sink; after a routine add, the LedLabel fades in (led-on 150 ms) and is announced (polite live region).

## Accessibility
Photo `accessible={false}` (caption decorative); frame key `Mostrar posição final` / `Mostrar posição inicial`; title header; meta line read as words (`Equipamento: barra. Músculos: posterior de coxa; secundário: glúteos`); history rows one node each (`16 de dezembro: 72,5 quilos vezes 8, …, joelho 2`); routine keys `Adicionar a Lower A - Hinge`.

## Image resources
| Section | Type | Treatment |
|---|---|---|
| Hero | free-exercise-db start/end photos | PhotoWell 3:2, radius 14, contain, desaturate 0.2 + contrast 1.05 + multiply on a wrapper View, inset shadow on an overlay View (`pointerEvents="none"`), `FIG. ·` caption. People appear here (library photos): the treatment folds them into the white material, consistent with "objects, not people" as far as the source allows |

## Brand techniques
`FIG.` caption, photo recessed into a well, Plex readouts for history, one signal key only when picking, LedLabel confirmation instead of a coloured toast.
