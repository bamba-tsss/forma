# Screen 06 · Comida
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Files: `src/app/(tabs)/food.tsx`, `src/ui/DayTypeRow.tsx` · Unit U8
> Specs: [well.md (Meter, Field, PhotoWell)](../../../branding/forma/patterns/components/well.md) · [knob-led.md (food knob)](../../../branding/forma/patterns/components/knob-led.md) · [day-type-row.md](../../../branding/forma/patterns/components/day-type-row.md) · [key.md](../../../branding/forma/patterns/components/key.md)

## Purpose
See protein and kcal for the day against the (adjusted) target, add a meal by text or photo (the coach estimates), repeat a favourite, fix a number. Logic unchanged: `foodPlan`, `verdict`, `weekLine`, `estimateMeal`, `favourites`.

## Layout

```
 03 COMIDA                                          [person]◦
 Comida                                                        ← title: always "Comida" (the date lives in the hero's day nav)
 ── Hero module ──────────────────────────────────────────────
 ┌──────────────────────────────────────────────────────────┐
 │ [‹]          Quinta, 18 dez            [›]               │ ← icon keys 48 (› disabled on today)
 │ ──────────────────────────────────────────────────────── │
 │ Dia de treino · 2.500 kcal                      (◯───●)  │ ← DayTypeRow + Switch
 │ ↳ treino registrado hoje                                  │
 │ ──────────────────────────────────────────────────────── │
 │ PROTEÍNA                                                  │
 │ 112 / 170 G                                               │ ← type.stat 50 for 112, rest type.data ink
 │ [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░|░░░]                         │ ← Meter: the module's ONE yellow part (c.food), "now" tick signalInk
 │ CALORIAS                                1.680 / 2.500 KCAL│
 │ [▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░]                          │ ← Meter fill solid c.ink3 (not yellow)
 │ ● Faltam 58 g de proteína · bom ritmo                     │ ← verdict as LedLabel-like line (Hanken small ink)
 │ ↳ ontem passou 600 kcal: hoje −200                        │ ← plan.why (balance)
 │ ↳ semana: 14.200 de 16.700 kcal                           │ ← weekLine
 └──────────────────────────────────────────────────────────┘
 ┌ Add module ──────────────────────────────────────────────┐
 │ ADICIONAR                                                 │
 │ [ ex.: "2 ovos, abacate, 2 fatias de pão…"           ]   │ ← Field multiline (min 64)
 │ [photo well 72 · remover foto]                            │ ← only with a photo
 │ [ camera ] [ photo_library ]                    ( + )     │ ← icon keys 48 · FOOD KNOB 56 (yellow) = add
 │ ──────────────────────────────────────────────────────── │
 │ DE NOVO · MESMOS NÚMEROS, SEM O COACH                     │
 │ [ Iogurte e whey · 42 G ] [ Omelete · 30 G ] →            │ ← white keys md, horizontal scroll
 └──────────────────────────────────────────────────────────┘
 ┌ Meals module ────────────────────────────────────────────┐
 │ REFEIÇÕES                                       3         │
 │ [ph] 08:10  2 ovos, abacate, pão      420 KCAL · 28 G  ⌄ │ ← row 56+, thumb well 48
 │      ↳ boa base de proteína para a manhã                  │ ← meal.coach_note (plain, 1 line)
 │ ──────────────────────────────────────────────────────── │
 │ 12:40  Frango, arroz, salada          SEM ESTIMATIVA   ⌄ │ ← ink 3 ring LED + label
 │        [ ✎ Pedir estimativa ao coach ]                    │ ← icon edit_note (no AI sparkle)
 └──────────────────────────────────────────────────────────┘
```
Hero (day totals) + Add module + Meals module. One yellow part per module (fix I8): the hero's protein fill, the Add module's food knob. No orange.

## Components and rules

| Part | Rule |
|---|---|
| Day nav | inside the hero: `chevron_left` / `chevron_right` icon keys, date in `type.body`; the screen title is always `Comida` (so two screens aren't called "Hoje") |
| DayTypeRow | restyle per spec; locked (disabled) when a workout exists; why line says why |
| Meters | protein first and big (`type.stat` value), kcal second (readout only `type.label`); protein fill `c.food` (the hero's only coloured part), kcal fill solid `c.ink3` (4.56:1 on the well, like the rest track); over 108 %: 2 dp ink ring LED + `Passou 180 kcal` line, fill unchanged (deviation from well.md's `caution` LED, which is red: red is reserved for the body) |
| Verdict | `verdict()` text in `type.small` ink with an **ink** LED (one coloured part per module: the protein fill already says "food"): `good` = ink filled, `warn` = 2 dp ink ring, `bad` = ink filled + the words, `none` = ink 3 ring. Never `c.alert` (food is not a body red flag). Text carries the meaning; unknown-estimate count appended as today |
| Add | Field (labelled `Refeição`), camera/library icon keys (`Tirar foto`, `Escolher da galeria`), **food Knob 56** `add` (`Adicionar refeição`), disabled (white dome, ink 3) when empty; busy: knob sunk + line `O coach está estimando…` (ThinkingStates) |
| Favourites | white keys md, `Iogurte e whey · 42 G`; tap = `again()`. Horizontal ScrollView (no wrap: keeps module height fixed) |
| MealRow | collapsed: time `type.label`, text `type.body` 1–2 lines, readout `420 KCAL · 28 G` (`type.label` ink), optional photo thumb 48 (well, cover); coach note 1 line. Expanded (one at a time): NumberField kcal (step 50) and proteína g (step 5), carbs/fat line, `Estimar de novo` white key, `Apagar` ConfirmKey (`Toque de novo para apagar`) |

## States

| State | What shows |
|---|---|
| Default | as drawn |
| Empty day | meters at 0; Meals module replaced by line `Nada registrado hoje. Meta: 2.500 kcal · dia de treino.` |
| Past day | › key enabled; title stays `Comida`, the day nav shows the long date; DayTypeRow wording `neste dia` |
| Loading | hero with empty wells (meters), no numbers |
| Estimate error | `Salvo. <error>` ink line under the add row; meal row shows `SEM ESTIMATIVA` + key |
| Photo pick error | ink line under the add row |
| Offline | add works (saved locally); estimate error line `Sem conexão. A refeição fica salva; peça a estimativa depois.` |

## Interactions
Meter-fill 400 ms when totals change; knob key-sink; Switch slide; accordion cross-fade; KeyboardAvoidingView padding, `keyboardShouldPersistTaps="handled"`.

## Accessibility
Meters: `progressbar` with `112 de 170 gramas de proteína`; DayTypeRow switch per spec; food knob `Adicionar refeição` (disabled state announced); favourites `Repetir iogurte e whey, 42 gramas de proteína`; meal row `08:10, 2 ovos, abacate, pão, 420 quilocalorias, 28 gramas de proteína, recolhido`. Food yellow LED/fill is an accepted contrast exception: always beside printed numbers.

## Image resources
| Section | Type | Treatment |
|---|---|---|
| Meal photos | user's own photos (base64, private bucket) | well thumb 48 / preview 72, radius 10, `contentFit="cover"`, **no** desaturate (they are their food, colour is information here) |

## Brand techniques
Colour as a part (yellow knob in Add, yellow protein fill in the hero: one per module, one job: food), Plex stat for protein, wells for meters and fields, LEDs for verdict, no red for "over" (caution ring in ink + words).
