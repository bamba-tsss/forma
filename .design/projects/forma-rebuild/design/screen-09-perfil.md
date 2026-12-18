# Screen 09 · Perfil (was Mais)
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> File: `src/app/(tabs)/settings.tsx` → `src/app/settings.tsx` (stack screen, URL `/settings` unchanged) · Units U4, U11
> Specs: [module.md](../../../branding/forma/patterns/components/module.md) · [day-type-row.md (Switch)](../../../branding/forma/patterns/components/day-type-row.md) · [well.md](../../../branding/forma/patterns/components/well.md) · [key.md](../../../branding/forma/patterns/components/key.md) · [status-row.md](../../../branding/forma/patterns/components/status-row.md)

## Purpose
Rare settings: sign-in and sync, what's on this phone + backup, daily food goals, reminders. Block and library moved to Treino.

## Flow position
ProfileKey (any tab, top-right) / Hoje signed-out row / Coach signed-out key → **Perfil** → back.

## Layout

```
 [ ← ]
 PERFIL
 Perfil
 ┌ Account module ──────────────────────────────────────────┐
 │ CONTA E SINCRONIZAÇÃO                                     │
 │ ● breno@…                                                 │ ← LED ink on = signed in
 │ ↳ tudo enviado · última sincronização 18 dez, 09:12       │ ← or "4 alterações esperando envio"
 │ [ ⟳ Sincronizar agora ]                         Sair      │ ← white key · ConfirmKey quiet
 │ ──────────────────────────────────────────────────────── │
 │ NESTE CELULAR                                             │
 │ 212 TREINOS · 4.380 SÉRIES · 96 MEDIDAS · 41 EXERCÍCIOS   │ ← type.label ink
 │ [ ⤓ Exportar um arquivo de backup ]                       │
 └──────────────────────────────────────────────────────────┘
 ┌ Food goals module ───────────────────────────────────────┐
 │ METAS DE COMIDA                                           │
 │ Calorias · descanso              [ − [ 2.300 ] + ] KCAL   │ ← NumberField step 50
 │ Calorias · dia de treino         [ − [ 2.500 ] + ] KCAL   │
 │ Proteína · todo dia              [ − [ 170 ]   + ] G      │ ← step 5
 │ ↳ o dia vira dia de treino sozinho quando você começa um  │
 │   treino. Nenhum dia fica abaixo de 2.300 kcal.           │
 │ ──────────────────────────────────────────────────────── │
 │ Preparo do isométrico            [ − [ 5 ]     + ] S      │ ← NumberField step 5, 5–15 (was a fixed 5 s, WCAG 2.2.1); kv, phone only
 └──────────────────────────────────────────────────────────┘
 ┌ Reminders module ────────────────────────────────────────┐
 │ LEMBRETES                                                 │
 │ Check da lombar de manhã                        (◯───●)  │ ← row 56: title type.body + sub type.small · Switch
 │ 8:30, só se ainda não tiver feito                         │
 │ ──────────────────────────────────────────────────────── │
 │ Dia de treino de manhã · Proteína à noite · Balanço de    │
 │ domingo · Fim do bloco (same rows)                        │
 └──────────────────────────────────────────────────────────┘
 Fotos dos exercícios: free-exercise-db (domínio público)     ← type.small centred, ink 2
```
3 modules. No orange (nothing here is "next"), except the signed-out state below.

## Signed out / not configured

| Case | Account module |
|---|---|
| Sync not configured (fork) | line `O banco online ainda não está conectado. Tudo fica salvo neste celular.` |
| Signed out | `Entre com o e-mail e a senha da sua conta.` + Field `E-mail` (email keyboard, no autocap, `autoComplete="email"`, `textContentType="emailAddress"`, `importantForAutofill="yes"`) + Field `Senha` (secure, `autoComplete="current-password"`, `textContentType="password"`; paste allowed) + **`Entrar` signal key lg** (the one press-next on this screen) |
| Working | key busy legend `Entrando` (SwapText); line `Trabalhando… a primeira sincronização envia tudo e pode levar um minuto.` |
| Error | ink line under the key (message from `sync.ts`) |
| Sync failing (signed in) | LED becomes 2 dp ink ring, line `Sincronização falhou · nova tentativa em 1 min. Tudo fica salvo no telefone.` |

Sign-out stays `scope: 'local'` (rule in CLAUDE.md). `Sair` is a ConfirmKey quiet (`Toque de novo para sair deste celular`).

## Reminders states

| Case | Shows |
|---|---|
| `!notificationsAvailable` (web / old APK) | module line `Os lembretes precisam da próxima versão do app (um APK novo). O resto já funciona.` (web: `Os lembretes só funcionam no app Android.`); switches hidden |
| Not allowed | line `O Android pergunta uma vez se o Forma pode enviar notificações.` + white key `Permitir notificações` |
| Allowed | switch rows (`REMINDERS` list unchanged) |

## Components
ScreenHeader `back`, Module ×3, Seam, Led, Field, NumberField, Key (white/signal/quiet), ConfirmKey, Switch, ThinkingStates not needed.

## States
Default / signed out / working / error as above. Loading: modules with headers, no values. Backup done: LedLabel `● BACKUP PRONTO` (web: `BACKUP BAIXADO`).

## Interactions
Switch slide 250 ms; key-sink; KeyboardAvoidingView padding (sign-in, goals); `keyboardShouldPersistTaps="handled"`.

## Accessibility
Fields labelled `E-mail`, `Senha`; NumberFields `Calorias em dia de descanso` etc. with −/+ `Diminuir` / `Aumentar`; each reminder row is one switch node (`Check da lombar de manhã, 8:30, só se ainda não tiver feito`, role switch, checked). Status messages via polite live region.

## Image resources
None.

## Brand techniques
Modules + seams instead of 5 cards, wells for inputs, white-knob switches (position + track LED, no colour), LED for sync state (no red), Plex readouts for counts.
