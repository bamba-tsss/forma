# Navigation
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Specs: [tab-bar.md](../../../../branding/forma/patterns/components/tab-bar.md), [module.md → ScreenHeader](../../../../branding/forma/patterns/components/module.md), [key.md](../../../../branding/forma/patterns/components/key.md) · Frame chunk: [../screen-01-frame-navigation.md](../screen-01-frame-navigation.md)

## Type
Bottom tab bar (5 destinations, Android's ceiling) + a stack for detail screens + one profile key in every tab screen's header.

## Primary navigation (tab bar)

| Pos | Label (visible) | Spoken | Route | Icon (Material Symbols Rounded 300) |
|---|---|---|---|---|
| 1 | `hoje` | Hoje | `(tabs)/index` | `today` |
| 2 | `treino` | Treino | `(tabs)/treino` (new) | `fitness_center` |
| 3 | `comida` | Comida | `(tabs)/food` | `restaurant` |
| 4 | `coach` | Coach (`Coach, nova mensagem` when unread) | `(tabs)/coach` | CoachSphere 24 (turns while busy) |
| 5 | `corpo` | Corpo | `(tabs)/body` | `straighten` |

Matches tab-bar.md (brought in line in critique loop 2): BRIEF, 18 Dec. Visual spec: `c.object` strip, 1 dp seam on top, no pill, selected = ink + `300Light_Filled` + Hanken Medium label, `minHeight` 64 + `insets.bottom`.

## Secondary navigation

| Element | Where | Behaviour |
|---|---|---|
| **Profile key** | ScreenHeader right slot on all five tab screens | `Key icon md` 48, icon `person`, label `Perfil` → `router.push('/settings')`. Carries an 8 dp LED at its top-right (see below) |
| **Back key** | StackHeader left slot on every stack screen | `Key icon md` 48, `arrow_back`, label `Voltar` → `router.back()`. `unstable_settings.initialRouteName = '(tabs)'` keeps it working after deep links |
| Android back gesture / button | everywhere | Same as the back key; on the workout screen it leaves the session open (Today shows `CONTINUAR`) |
| Status rows (Hoje) | in content | Each row navigates (coach → Coach tab, comida → Comida tab, costas → sheet, signed out → Perfil) |
| Treino rows | in content | → `routine/[id]`, `block/[id]`, `exercises` |
| Pickers | `exercises?toRoutine=<id>` / `?pickFor=<workoutId>` | `exercise/[id]` "Adicionar…" → `router.dismissTo(...)` (unchanged) |

### Profile key LED (deviation from target-adaptations)

target-adaptations.md asked for an `alert` (red) ring when sync fails. STYLE.md forbids red for anything not about the body, so:

| State | LED | Spoken label |
|---|---|---|
| Signed in, synced | none | `Perfil` |
| Signed out (sync configured) | 1.5 dp **ink 3** ring (off-ring that carries meaning: research §6 says seam is 1.28:1, too faint) | `Perfil, não conectado` |
| Last sync failed / offline with pending changes | 2 dp **ink** ring | `Perfil, sincronização pendente` |
| Sync not configured (fork) | none | `Perfil` |

The LED is never alone: Hoje shows a signed-out status row, Perfil prints the sync state in words.

## Stack header (new, replaces the native stack header)

All stack screens use `headerShown: false` and render `ScreenHeader` with `back`: row of [back key] … [optional one right key], then kicker → 8 → title → 24 → content. Same rhythm as tab screens, so the whole app has one header language. Status bar `dark`, content starts below `insets.top + 8`.

Right-key use per stack screen: Workout = the `≡ 2 DE 6` code key (56 dp) that opens the Sequência sheet (rare actions still live at the bottom of the scroll; the back key is `icon lg` 56 there); Rotina = none; Biblioteca = none; Exercício = none; Bloco = none; Perfil = none.

## Transitions

| Move | Animation |
|---|---|
| Tab switch | none (instant, as today); tab icon fills, label switches family |
| Push stack screen | expo-router default `slide_from_right` on Android, 250 ms (`motion.normal`) |
| Sheet (back check from Hoje, dial type-in, workout Sequência and Notas, food meal edit) | `sheet-rise`: slides up 250 ms `smoothOut`, scrim `c.scrim` fades 150 ms (`c.scrimStrong` over Hoje's plate); down 200 ms |
| `dismissTo` after pickers / block approval | default stack pop |

## Responsive
Phone portrait only (`orientation: portrait` in app.json). See [responsive.md](./responsive.md).

## Accessibility
- Tab items: `tabBarAccessibilityLabel` capitalised (table above); selected state announced by the navigator.
- Profile key label includes its state; header order: back/kicker/title/profile, so TalkBack reads the screen name before the profile key.
- Focus after push: the navigator focuses the new screen's first element (back key); titles have `accessibilityRole="header"`.
