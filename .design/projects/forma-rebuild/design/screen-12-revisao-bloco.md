# Screen 12 · Revisão do bloco
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/block/[id].tsx` · Unit U11
> Specs: [coach-sphere.md](../../../branding/forma/patterns/components/coach-sphere.md) · [module.md](../../../branding/forma/patterns/components/module.md) · [knob-led.md (LedLabel)](../../../branding/forma/patterns/components/knob-led.md) · [well.md (Field, WellChip)](../../../branding/forma/patterns/components/well.md) · [key.md (signal, ConfirmKey)](../../../branding/forma/patterns/components/key.md)

## Purpose
Read the coach's proposal for the next block, see what changes per routine and why, then approve, rework with feedback, start today, or dismiss. Logic unchanged: `diffRoutine`, `diffSummary`, `applyProposal`, `setProposalStatus`, `askBlockProposal(feedback)`, `refreshNotifications`.

## Flow position
Treino (proposal row / plan key) · Hoje (coach row) · block notification → **Bloco** → approve/dismiss → `dismissTo('/')`; rework → `router.replace('/block/<new>')`.

## Layout

```
 [ ← ]
 02 TREINO · BLOCO
 Bloco 3 - Hipertrofia
 [A PARTIR DE 05 JAN] [4 CICLOS · DESCARGA NO 4] [PROPOSTO]   ← WellChips
 (24)
 ┌ Analysis module (hero) ──────────────────────────────────┐
 │ (◯48)  A ANÁLISE DO COACH                                 │
 │ Markdown summary (type.body)                              │
 └──────────────────────────────────────────────────────────┘
 ┌ Changes module ──────────────────────────────────────────┐
 │ Lower A - Hinge                         2 MUDAM · 1 NOVO  │ ← type.heading · diffSummary type.label
 │ ● Romanian Deadlift                                       │ ← LED ink on = changed
 │   3 × 8–10 · 72,5 KG  →  4 × 6–8 · 80 KG                  │ ← old ink 2 → new ink (type.small / type.label)
 │   ↳ força na base antes da hipertrofia                    │ ← it.why
 │ ● Nordic Curl                                    NOVO     │ ← LED ink on + NOVO label
 │ ○ Hip Thrust                                    MANTÉM    │ ← off ring ink 3, name ink 2
 │ ○ ~~Back Extension~~                              SAI     │ ← off ring, strikethrough, label SAI
 │ ──────────────────────────────────────────────────────── │
 │ Upper A - Push …                                          │
 └──────────────────────────────────────────────────────────┘
 ┌ Feedback module ─────────────────────────────────────────┐
 │ QUER ALGO DIFERENTE?                                      │
 │ [ ex.: "mantém o hip thrust, o Upper A está longo"   ]   │ ← Field multiline
 │ [ ✎ Pedir uma nova versão ]                               │ ← white key, icon edit_note, disabled while empty
 └──────────────────────────────────────────────────────────┘
 [ ✓ Aprovar · começa 05 jan ]                                  ← SIGNAL key lg full width (the one orange)
 [ ▶ Começar hoje mesmo ]                                        ← ConfirmKey white ("Toque de novo: as rotinas mudam agora")
       Descartar esta proposta                                  ← ConfirmKey quiet
 Exercícios sem mudança mantêm o progresso. Os alterados começam nos números novos.  ← type.small centred
```
Analysis module is the hero (sphere 48); + Changes + Feedback = 3 surfaces. One orange: Aprovar.

## Rules
- Diff state is told by **LED + word**, never colour: changed = ink LED on, new = ink LED on + `NOVO`, same = ink 3 ring + `MANTÉM` (name ink 2), removed = ink 3 ring + `SAI` + strikethrough. (Replaces tertiary/primary/error icon colours; red is not used: a removed exercise is not a body flag.)
- `otherChanges()` lines in `type.small` ink 2.
- Starts today: approve legend `Aprovar e começar hoje`; `Começar hoje mesmo` hidden.
- Status chip: `PROPOSTO` / `APROVADO` / `APLICADO` / `DESCARTADO`.

## States

| State | What shows |
|---|---|
| Default (proposed) | as drawn |
| Approved (not started) | no Aprovar; chip `APROVADO`; `Começar hoje mesmo` + Descartar remain; feedback module kept (rework still possible) |
| Applied / dismissed (`done`) | read-only: no feedback module, no keys; chip shows the status |
| Reworking (busy) | analysis sphere turns; feedback key replaced by ThinkingStates (`Lendo seu feedback…`, `Refazendo o bloco…`); Aprovar disabled |
| Rework error | ink line under the feedback key |
| Loading (`p` null) | header row with back key only |
| Proposal missing | `Esta proposta não existe mais.` + `Voltar` |

## Interactions
Signal key-sink → apply → `dismissTo('/')`; ConfirmKeys held 8 s (15 s with a screen reader); sphere light-turn while busy; KeyboardAvoidingView padding for the feedback field.

## Accessibility
Chips read as one line (`A partir de 5 de janeiro, 4 ciclos, descarga no ciclo 4, proposto`); each diff row one node (`Romanian Deadlift, muda: de 3 séries de 8 a 10 com 72,5 quilos para 4 séries de 6 a 8 com 80 quilos. Força na base antes da hipertrofia`); Aprovar `Aprovar o Bloco 3, começa 5 de janeiro`; feedback field labelled `O que mudar no bloco`.

## Image resources
None.

## Brand techniques
Coach sphere as the hero mark, LedLabels for diffs (state by light + word), well chips for codes, one signal key (approve), ConfirmKeys for the irreversible ones, no colour for "removed".
