# Screen 01 · Frame and navigation
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Files: `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `src/app/settings.tsx` (moved), `src/ui/kit.tsx` (ScreenHeader, ProfileKey, Sheet), `src/ui/TabIcon.tsx` · Unit U1 + U4
> Specs: [tab-bar.md](../../../branding/forma/patterns/components/tab-bar.md) · [module.md](../../../branding/forma/patterns/components/module.md) · [key.md](../../../branding/forma/patterns/components/key.md) · [coach-sphere.md](../../../branding/forma/patterns/components/coach-sphere.md) · shared: [navigation.md](./shared/navigation.md)

## Purpose
The room every screen stands in: the ground, fonts, status bar, tab bar, the header language (kicker → title, profile key or back key) and the bottom sheet. Bold bet 1 ("white on white, told apart by light") starts here: one ground colour, no orb, no dark frames.

## Layout

### Root (`_layout.tsx`)
- `useFonts`: Hanken Grotesk 300/400/500, IBM Plex Sans Condensed 400/500, Material Symbols Rounded 300Light + 300Light_Filled (subpath imports). Splash stays until loaded.
- `StatusBar style="dark"`; root `View` `backgroundColor: c.ground`.
- Stack: `headerShown: false` for all screens (headers are drawn by `ScreenHeader`); `contentStyle: { backgroundColor: c.ground }`; `animation: 'slide_from_right'`.
- Register `settings` as a stack screen (moved from `(tabs)/settings.tsx` to `src/app/settings.tsx`, URL unchanged).
- Keep: `unstable_settings.initialRouteName = '(tabs)'`, seed loading, `NotificationTaps`, web focus-box hide rule, auto-sync listener.
- Remove: orb, dark theme colours, old font loads.

### Tabs (`(tabs)/_layout.tsx`)
```
 ─────────────────────────────────────────────────────────── 1 dp c.seam
   [today■]   [fitness_center]  [restaurant]   (◯24)   [straighten]
    hoje          treino          comida       coach       corpo
 ░░░░░░░░░░░░░░░░░░░ insets.bottom (c.object) ░░░░░░░░░░░░░░░░░░
```
`tabBarStyle` per tab-bar.md; `sceneStyle: { backgroundColor: c.ground }`; `tabBarIcon` → `TabIcon` (icon 24 ink 2 / filled ink; coach = CoachSphere 24, busy while any coach request runs, 8 dp ink LED when an unread coach message exists); custom `tabBarLabel` (Hanken 400 → 500 when focused, lowercase). `android_ripple` off.

### ScreenHeader (tab screens)
```
 insets.top + 8
 01 HOJE                                         [ person ]◦   ← kicker type.label ink 2 · ProfileKey 48 (+ LED)
 (8)
 Quinta, 18 dez                                                ← type.title (Hanken Light 38), ink
 (24)
 first object…
```
- Padding X 24. Kicker baseline and the key's centre align (kicker row height 48).
- Optional `lead` (CoachSphere 48 on Coach) sits left of the title, 12 dp gap.
- Optional second right key (max one, left of the profile key, 8 dp gap): supported by the component, unused by any tab screen (Comida's day navigation lives in its hero, not the header).

### ScreenHeader (stack screens, `back`)
```
 [ ← ]                                                          ← back Key icon 48, label "Voltar"
 02 TREINO · ROTINA                                             ← kicker (8 dp under the key row)
 Lower A - Hinge                                                ← title, numberOfLines 2
```

### ProfileKey
`Key variant="icon"` 48, icon `person`, LED 8 dp at top-right inside the key face (offset 6/6): states in [navigation.md](./shared/navigation.md#profile-key-led-deviation-from-target-adaptations). Press → `router.push('/settings')`. Reads sign-in on focus (same `currentEmail()` call Today uses) and sync state from `sync.ts` (last push error / pending count).

### Sheet (shared bottom sheet)
RN `Modal` (`transparent`, `statusBarTranslucent`, `navigationBarTranslucent`), scrim `c.scrim` (ink at 0.32, never black), sheet `c.object`, `depth.lifted`, top radius `r.sheet` 28, padding 24 / bottom `insets.bottom + 24`, grabber 32 × 4 `c.seam` centred 8 dp from the top, header row: `type.label` kicker + `Fechar` icon key 48 right (`icon lg` 56 on workout sheets). Wrapped in `KeyboardAvoidingView behavior="padding"`. Closes on scrim tap, swipe down on the grabber area, Android back. Prop `scrim="strong"` (`c.scrimStrong`, ink 0.5) when an orange object sits under the sheet (Hoje's plate hub), so one orange reads per view. **Workout exception** (screen-03 "Sheets on this screen"): there the sheet is an in-screen overlay that stops at the WorkoutStrip's top edge, so the rest countdown stays visible; one sheet at a time, closed before any navigation, kicker repeats a running rest.

## Components used
Module (header only), Key (icon), Led, CoachSphere 24, TabIcon, Sheet, ScreenHeader, ProfileKey.

## States

| State | Visual |
|---|---|
| Default | ground `#F2F2F0`, white tab strip, kickers ink 2 |
| Loading (fonts) | splash (dark until the next APK changes its colour: accepted, noted in scope); no flash of system font |
| Signed out | ProfileKey ink 3 ring LED; Hoje signed-out row (screen 02) |
| Sync failing | ProfileKey ink 2 dp ring; Perfil shows the error line |
| Coach busy | tab sphere turns (any coach call) |
| Coach unread | ink LED on the tab sphere; label `Coach, nova mensagem` |
| Error (route not found) | expo-router default restyled: ScreenHeader `Não encontrado` + key `Voltar para hoje` |
| Empty | n/a |

## Interactions
- Tab press: icon sinks 1 dp for 90 ms (key-sink), fills; no ripple.
- Back key / gesture: `router.back()`; on a deep-linked screen the stack still has `(tabs)` under it.
- Sheet: `sheet-rise` (open slide-up 250 ms smoothOut + scrim fade 150; close 200 ms; scrim only with reduce motion).
- Tab bar coach sphere: 1 dp `c.ink3` edge; selected = 1.5 dp ink ring (tab-bar.md).

## Accessibility
- Tab labels per navigation.md; inactive label ink 2 on object 6.9:1.
- ScreenHeader title `accessibilityRole="header"`; kicker is part of the header node: `accessibilityLabel="Hoje, quinta, 18 de dezembro"` (kicker number not read).
- ProfileKey: `accessibilityRole="button"`, label with state. Back key `Voltar`.
- Sheet: do not rely on `accessibilityViewIsModal` (iOS only); on open call `AccessibilityInfo.setAccessibilityFocus` on the title, on close return focus to the opener; content behind gets `importantForAccessibility="no-hide-descendants"` while open; scrim `accessible={false}`, `Fechar` key labelled.
- ModuleHeader `accessibilityRole="header"`. On every tab screen: kicker/title first, ProfileKey second in reading order.
- Status messages: result LedLabels (`Salvo para 18 dez`, `Adicionado a Lower A`, `BACKUP PRONTO`, `JÁ AJUSTEI …`) use `accessibilityLiveRegion="polite"`; error lines `accessibilityRole="alert"` + `assertive`. ThinkingStates announce only their first line.
- Focus ring (keyboard / web): 2 dp ink, 2 dp offset, radius + 2.

## Image resources
None. The frame is material only (ground, object, seam).

## Brand techniques
Bold bet 1 (ground/object/seam only), bold bet 3 (Plex caps kicker + Hanken Light title), bold bet 6 (coach tab = sphere). Constraints honoured: no dark screens, no orb, no pill indicator, no orange in the frame.
