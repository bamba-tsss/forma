# Screen 10 · Biblioteca
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/exercises.tsx` · Unit U7
> Specs: [well.md (Field, PhotoWell)](../../../branding/forma/patterns/components/well.md) · [key.md (code keys, KeyGroup)](../../../branding/forma/patterns/components/key.md) · [knob-led.md (LedLabel)](../../../branding/forma/patterns/components/knob-led.md)

## Purpose
Find an exercise: their own first, then ~870 from free-exercise-db. Also the picker for "add to this workout" (`pickFor`) and "add to this routine" (`toRoutine`); params and search logic unchanged.

## Flow position
Treino → library row · Workout → `Adicionar exercício` · Rotina → `Adicionar exercício` → **Biblioteca** → `exercise/[id]` (params passed on).

## Layout

```
 [ ← ]
 02 TREINO · BIBLIOTECA
 Biblioteca
 ● ESCOLHA UM EXERCÍCIO PARA ESTE TREINO                       ← LedLabel (ink LED), picker mode only
 [ (search)  Buscar entre 870 exercícios                    ]        ← Field 56, search icon ink 3, clear key when text
 [Glúteos][Posterior][Quadríceps][Costas][Peito] →             ← code keys 48, horizontal scroll; selected = sunk (well face) + 2 dp ink bar under the legend
 (16)
 SEUS                                                           ← type.label section header (on the ground)
 [ph] Romanian Deadlift                                    ›    ← row 72: PhotoWell 56 · name type.body · sub type.small
      Posterior de coxa, glúteos                                
 ─────────────────────────────────────────────────────────────  ← seam
 [ph] Leg Curl …
 BIBLIOTECA
 [ph] Barbell Good Morning                                 ›
      Barra · posterior de coxa
 …
```
Rows lie **flat on the ground**, split by seams, no modules: a 200-row list must not carry 200 shadows (research: no boxShadow on every row of long lists). Header + search + filters + list: the list is the screen's one surface.

## Components and rules
- Search: `Field` (`Buscar exercício` label), height 56, leading `search` icon 20 ink 3, trailing `close` icon key 48 (`Limpar busca`) when text exists.
- Muscle filters: `Key variant="code"` md in a horizontal `FlatList`; one selected at a time, tap again clears (`KeyGroup` toggle mode logic, laid out as a scroll row, `radiogroup` a11y). Labels from `muscleLabel`.
- Row: `PhotoWell` 56 × 56 (radius 10, still image, desaturate + multiply wrapper), name `type.body` 1 line, sub `type.small` 1 line, chevron 16 ink 2; height 72; pressed `c.well` background.
- Section headers `SEUS` / `BIBLIOTECA` as `type.label`, sticky not needed.
- Picker LedLabel: `ESCOLHA UM EXERCÍCIO PARA ESTE TREINO` / `… PARA ESTA ROTINA`.

## States

| State | What shows |
|---|---|
| Default | their exercises then library |
| No results | line `Nada com "xyz". Tente o nome em inglês ou outro músculo.` (search matches both languages already) |
| Loading (mine not yet read) | library rows only; `SEUS` appears when ready |
| Image missing | empty well (it is the placeholder) |
| Offline (images not cached) | empty wells; names still listed |

## Interactions
Rows key-sink-free (pressed well background only, list rows don't lift); filter key-sink and held sink when selected; images fade in 150 ms; FlatList `initialNumToRender 20` kept.

## Accessibility
Search field labelled, with the 1 dp `c.edge` boundary; rows `minHeight` 72 (grow at 2.0 text); filter keys `radio` with `Glúteos, selecionado`; rows `Romanian Deadlift, posterior de coxa e glúteos, seu exercício. Abrir`; section headers `header`. Photos `accessible={false}`.

## Image resources
| Section | Type | Treatment |
|---|---|---|
| Row thumbs | free-exercise-db photos (Unlicense, GitHub raw, cached) | PhotoWell 56: `contentFit="contain"`, wrapper View `filter: 'saturate(0.2) contrast(1.05)'` + `mixBlendMode: 'multiply'` on the well (confirm on the Pixel; fallback: plain image in the well), first image only (still) |

## Brand techniques
Wells for search and photos (photos sit *in* the material), code keys for filters with sunk selection, seams on the ground for long lists, LedLabel for picker mode.
