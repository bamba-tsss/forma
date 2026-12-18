# Screens 04 Treino + 12 Revisão do bloco
Files: src/app/(tabs)/treino.tsx (rebuilt), src/app/block/[id].tsx (rebuilt). Unstaged.

## Treino
CycleTrack hero (or "Nenhum bloco ainda."), Block module (proposal row with sphere lead -> /block/<id>, concluded / last-cycle / deload rows, plan key "Planejar o próximo bloco" with sphere + ThinkingStates while busy, error line), Routines module (LED on = next in rotation, "próximo" label, count + ~min readout, -> /routine/<id>), Library row (-> /exercises, count from getLibrary()). Reloads on focus. askBlockProposal wrapped in withCoachBusy. No orange. No history list (not in spec).

## Moved from settings.tsx (settings.tsx NOT edited)
The whole "Bloco de treino" Card: state `bs` (blockState), `proposal` (openProposal), `blockBusy`, `blockErr`, `planBlock()` (askBlockProposal -> router.push /block/<id>), the proposal button ("Revisar X" / "X: aprovado, começa ..."), the ThinkingStates lines, and the "Normalmente isso aparece em Hoje..." hint. Also the library card (`router.push('/exercises')`, "Biblioteca de exercícios"). The Perfil agent should delete these plus the now-unused imports (blockState, openProposal, BlockState, BlockProposal, askBlockProposal, ThinkingStates, ActivityIndicator, niceDate if unused).

## Block review
All logic kept (diffRoutine, diffSummary, otherChanges, applyProposal, setProposalStatus, askBlockProposal(feedback) now in withCoachBusy, refreshNotifications, dismissTo('/'), replace on rework). New: ScreenHeader back, WellChips (dates/cycles/status), sphere hero module (turns while reworking), changes module with LED + word (novo / mantém / sai strikethrough, no colour), Field + white key for feedback, signal Key for Aprovar (the one orange; disabled while busy), ConfirmKeys for "Começar hoje mesmo" and "Descartar", KeyboardAvoidingView padding. Missing-proposal state added ("Esta proposta não existe mais." + Voltar). Rework error shown in ink.

## Differences
- Sections for Upper A etc. are all expanded (prototype collapses them); no expand/collapse added.
- "Aprovado" status shows only via chip (no extra LED line as in prototype).
- The "Plano" hint line under the plan key shows only when a block exists.

## Checks
npm test pass; typecheck: only errors in src/app/routine/[id].tsx (another agent's file); lint on both files clean. Not seen on device.
