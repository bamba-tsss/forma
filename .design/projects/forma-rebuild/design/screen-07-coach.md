# Screen 07 · Coach
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Files: `src/app/(tabs)/coach.tsx`, `src/ui/Markdown.tsx`; `src/ui/BorderBeam.tsx` deleted · Unit U9
> Specs: [coach-sphere.md](../../../branding/forma/patterns/components/coach-sphere.md) · [module.md](../../../branding/forma/patterns/components/module.md) · [well.md (Field)](../../../branding/forma/patterns/components/well.md) · [knob-led.md (LedLabel)](../../../branding/forma/patterns/components/knob-led.md)

## Purpose
Talk to the coach (Claude, with their training, food and body data). Also where weekly checks, block notes and post-workout comments land. Behaviour unchanged: `chatMessages`, `sendChat`, `retryChat`, scroll-to-end on focus (retries) and on `keyboardDidShow`, `KeyboardAvoidingView behavior="padding"`.

## Layout

```
 04 COACH                                           [person]◦
 (◯48) Coach                                                   ← lead CoachSphere 48 (turns while busy) + title
 Claude, com seus treinos, comida e corpo.                     ← type.small ink 2
 ── stream (ScrollView) ──────────────────────────────────────
                            QUA 17 DEZ                         ← day separator type.label ink 2, centred
 ┌ Module (coach) ─────────────────────────────┐
 │ DEPOIS DO TREINO                             │              ← kind label (non-chat only)
 │ Rows: **já ajustei**, 75 kg na próxima.       │              ← Markdown, type.body
 │ ● JÁ AJUSTEI · ROWS 75 KG                    │              ← outcome LedLabels when present
 │                                       19:42  │              ← type.label ink 2
 └──────────────────────────────────────────────┘
                 ┌ Well (mine) ──────────────────────────────┐
                 │ Posso trocar o hip thrust por glute bridge?│   ← type.body ink, right-aligned block, max 88 %
                 │                                      19:50 │
                 └────────────────────────────────────────────┘
 (◯32) Lendo seu treino e sua comida…                          ← busy row: sphere turning + ThinkingStates
 Ainda sem resposta · perguntar de novo                        ← quiet key when the last message is the user's
 ── input bar (on c.object strip, seam on top) ───────────────
 [ Mensagem para o coach                         ] [ ➤ ]       ← Field (grows to 4 lines) · Key icon lg 56 "Enviar"
```

The two voices differ by **depth, not colour**: coach = raised Module (left, full width minus 24), the owner = sunk Well (right, max 88 %). Radius: module 20 / well 14 (no speech-bubble tails).

## Components and rules
- Header: ScreenHeader with `lead={<CoachSphere size={48} busy={busy} />}`, sub line `type.small`.
- Kind labels (`type.label`): `weekly` → `BALANÇO DA SEMANA`, `block` → `PRÓXIMO BLOCO`, `workout` → `DEPOIS DO TREINO` (replaces the icon + Label).
- Coach text: `Markdown` (Hanken; bold = `f.medium`; italic = ink 2). Selectable.
- Timestamps `type.label` ink 2, 12 dp (old 10 dp text removed: floor is 12).
- Input bar: `c.object` strip with 1 dp seam on top, padding 12, `insets.bottom` handled by the tab bar. Field: placeholder `Mensagem para o coach` / busy `O coach está escrevendo…`, `accessibilityState.busy`. Send: `Key icon size lg` `send`, disabled when empty or busy. **BorderBeam removed**: the sphere in the header (and on the tab) shows "thinking".
- Error: ink line + ink 3 ring LED (`Sem conexão. Tudo fica salvo no telefone.` or the error message). No red.
- No orange on Coach (send is white: chat has no single "next press").

### Surface budget note
A conversation is a stream of the same object repeated; it counts as one surface type (messages), plus the input bar. Long histories scroll; nothing else is added to the screen.

## States

| State | What shows |
|---|---|
| Default | stream, scrolled to the last message |
| Empty | centred column: CoachSphere 96 (idle), `type.heading` `Seu coach`, `type.small` `Pergunte sobre treino, comida, joelho ou lombar. O coach vê seus treinos, medidas e refeições, e comenta aqui depois de cada treino.` |
| Loading | header + input; stream empty (no skeleton) |
| Busy | header sphere + tab sphere turn; busy row with sphere 32 + ThinkingStates (polite) |
| Waiting (user last, not busy) | quiet key `Ainda sem resposta · perguntar de novo` → `retryChat` |
| Error | ink line under the stream |
| Signed out | error from `coach.ts` reworded: `Entre pelo Perfil, no canto de cima, para falar com o coach.` + quiet key `Abrir Perfil` |

## Interactions
New message cross-fades in (150 ms); sphere light-turn while busy (500 ms in / 350 ms out); send key-sink; keyboard opening scrolls to end (kept).

## Accessibility
Message nodes: `Coach, quarta 17, 19:42: …` / `Você, 19:50: …`; kind label part of the node. Busy announced by ThinkingStates (polite), answer arrival announced `O coach respondeu` (polite region on the last item). Field labelled `Mensagem para o coach`; send `Enviar`. Sphere decorative.

## Image resources
None (the sphere is drawn: three layers in one View).

## Brand techniques
Bold bet 6 (white sphere with turning peach-lilac light, 48 / 96 / 32 / 24), raised vs sunk voices, Plex labels for kinds and times, LedLabels for outcomes, no glow (BorderBeam gone).
