# Foundations build log
> Phase: build (foundations) | Project: forma-rebuild | Brand: forma | 2026-12-18
> Branch `forma-rebuild`, changes unstaged. Screens not touched (they run on compat aliases).

## Files

Created
- `src/ui/CoachSphere.tsx`: the coach sphere (inner light turns; shadow + gloss fixed).
- `src/ui/coachState.ts`: app-wide coach `busy` / `unread` for the frame (`withCoachBusy`, `setCoachUnread`, `useCoachBusy`, `useCoachUnread`). Not wired into screens yet.
- `src/app/(tabs)/treino.tsx`: placeholder Treino tab (ScreenHeader + one Module).

Modified
- `src/ui/theme.ts`: Forma tokens + deprecated compat names.
- `src/ui/kit.tsx`: new kit + compat components restyled in Forma.
- `src/ui/Icon.tsx`: Material Symbols Rounded 300Light / 300Light_Filled, default 24 dp ink.
- `src/ui/motion.tsx`: `tick(kind)` (expo-haptics, guarded), `useReduceMotion` exported, SwapText uses `motion.fast`.
- `src/ui/Markdown.tsx`: Hanken body 16/24, bold = Hanken Medium, italic = ink 2, code = Plex caps, bullets ink 2.
- `src/app/_layout.tsx`: loads Hanken 300/400/500, Plex Cond 400/500, Symbols 300 (+Filled); `GestureHandlerRootView`; StatusBar dark; ground background, no orb; stack `slide_from_right`. Kept initialRouteName, web focus fix, seed, foreground sync, NotificationTaps.
- `src/app/(tabs)/_layout.tsx`: custom tab bar (pill + coach button).
- `app.json`: `userInterfaceStyle` light, top-level `backgroundColor` #F2F2F0 (native: next APK). Adaptive-icon background left as is (icon art not redone yet).

Babel: no `babel.config.js` added. babel-preset-expo (SDK 58) adds `react-native-worklets/plugin` itself when the package is installed (`build/configs/expo.js`).

## Tokens (`src/ui/theme.ts`)
- `c`: ground, object, highlight, well, seam, ink, ink2, ink3, signal, signalInk, setGreen, setGreenMark, edge, food, back, alert, alertText, coachWarm, coachCool, coachDeep, coachPeach, coachBase, scrim, scrimStrong.
- `depth`: raised (module), key, keyDown, lifted (tab pill / coach button), sheet, well, led, dome. Values follow the approved prototype CSS (`--lifted` for modules, `--raised` for keys, `--sunk` for wells), not the slightly softer STYLE.md strings.
- `dome`: white, signal, food, back, green (prototype dome stops at 34% 28%).
- `r`: xs 4, well 10, key 14, module 20, sheet 28, full.
- `space`: margin 24, module 20, gap 16, keyGap 8, **pairGap 12**, row 12, touch 48, touchWorkout 56. `sp(n)` kept.
- `f`: light, text, medium (Hanken), num, label (Plex Cond). `type`: timer, hero, stat, data, title, heading, body, button, small, label, **code** (Plex 16 caps for key codes), nav. `fontScale` caps.
- `motion`: press 90, fast 150, normal 250, medium 350, slow 400, emphasis 500, coachTurn 4000, coachDrift 9000, coachBusy 2200, smoothOut, easeOut, linear, spring.
- `num(v, unit)`: pt-BR number + no-break space + unit.

Compat (all `@deprecated compat — removed after screen rebuild`): `m3` (all old roles → Forma), `t` (display/h1/h2/title/h3/body/small/label/tiny/num), old `c` keys (bg, card, cardHi, line, text, muted, faint, accent, accentInk, warn, bad, good), old `f` keys (display, displayBold, body, semibold, bold, mono → Hanken/Plex), old `r` keys (sm 10, md 14, lg/xl 20, xxl 28), `motion.quick`, `motion.verySlow`, `motion.bounce` (= smoothOut), `line` (→ seam; amber → ink 3), `glow` (→ depth), `dynamicColors`. `orb` removed (nothing imports it any more).
Note: `motion.fast` is now 150 ms (was 250); its only old user was the tab bar, rewritten.

## Kit exports (`src/ui/kit.tsx`)
New
- `Kicker` — Plex caps kicker (`01 HOJE`).
- `Title` — Hanken Light 38 screen title, role header.
- `Led` (`state` off|on|caution|flag, `color`, `size`) — 8 dp light, no glow.
- `LedLabel` (`state`, `color`, `strong`, `live`) — LED + Plex caps message.
- `Key` (`title`, `icon`, `variant` white|signal|code|icon|done|quiet, `size` md 48|lg 56, `onPress`, `onLongPress`, `disabled`, `label`, `hint`, `done`, `selected`, `held`, `led`, `wide`, `grow`, `iconFill`, `haptic`, `style`) — sinks on press (keyDown + translateY 1 + scale 0.98), haptic tick, never shrinks (`flexShrink: 0`); done variant fills #1A9558 via an opacity overlay (no colour interpolation) and switches check_circle to Filled.
- `ConfirmKey` (`title?`, `confirmTitle`, `onConfirm`, `icon`, `variant` white|quiet, `size`, `label`, `wide`) — tap twice, armed 8 s / 15 s with a screen reader, announces, stays sunk with a ring LED.
- `KeyGroup` (`options[{key,label,sub,a11y}]`, `value`, `onChange`, `onClear` (toggle mode), `mark`, `code`, `size`, `label`) — keys in one well, selected sunk + 2 × 20 ink bar, rotation LED, radiogroup a11y, wraps at font scale > 1.3 or width < 380.
- `Knob` (`color` white|signal|food|back, `size` sm 48|md 56|lg 64|hero 80, `icon`, `legend`, `onPress`, `label`, `disabled`) — domed round key; display-only without `onPress`.
- `Well` (`radius`, `edge`) — recess.
- `Field` (TextInput props + `label`, `helper`, `workout`, `inputStyle`) — well with 1 dp edge, label above, 2 dp ink focus ring that never moves the layout.
- `WellChip` (`label`, `led`, `ledColor`) — read-only code chip.
- `Meter` (`value`, `target`, `label`, `unit`, `fill` food|ink, `height`) — well track, flat fill, ink end cap, ink readout, caution LED over 108 %.
- `Module` (`onPress`, `label`, `flat`, `style`), `Seam` (`inset`), `ModuleHeader` (`title`, `right`, `icon`).
- `StatusRow` (`lead`, `line`, `readout`, `onPress`, `a11y`, `lines`), `StatusModule` — 56 dp rows split by seams.
- `ProfileKey` — `person` icon key → `/settings`; ink-3 ring LED when signed out (`currentEmail()` on focus, as Today/settings do); hidden on `/settings` itself.
- `ScreenHeader` (`title`, `kicker`, `sub` (old name), `right`, `profile` default true, `back` (true or handler), `lead`, `titleLines`) — kicker → title; tab screens get the ProfileKey automatically.
- `Sheet` (`visible`, `onClose`, `kicker`, `title`, `children`, `host` modal|inline, `scrim` normal|strong, `workout` (56 dp close key), `footer`, `maxHeight`) — sheet-rise 250 ms + scrim 150 ms (scrim only with reduce motion), grabber swipe-down, scrim tap, Android back (Modal `onRequestClose`; inline host uses BackHandler), KeyboardAvoidingView padding, scrolling content, a11y focus to the title after opening.
- `Switch` (`value`, `onChange`, `label`, `disabled`) — white dome knob sliding in an edged well, ink LED on the track when on, `translateX` only.
- `NumberField` (`value`, `onChange`, `step`, `unit`, `size` md|workout, `label`, `min`, `width`) — − well + with **12 dp gaps**, keys never shrink, comma parse, invalid text → helper line, nothing saved. Draft text only while focused (fixes the old setText-in-effect lint error).
- `Row` — kept.

Compat aliases (deprecated, restyled in Forma, same props as before): `Card` → Module · `Button` (primary → signal, link → quiet, others → white) · `ConfirmButton` → ConfirmKey · `IconButton` (standard no face, tonal white, filled signal; hitSlop to 48) · `Label` → Plex caps header · `Avatar` → white dome · `Chip` → sunk-when-selected key · `ExerciseImage` → still photo in a well, tap flips start/end (no endless loop) · `Score` → 0–10 keys in a well · `Bar` → Meter · `Badge` → WellChip (+ caution LED for warn) · `ListItem` · `inputStyle` (well + edge) · `ButtonGroup` → KeyGroup (colour props ignored) · `Stepper` → NumberField.

## Other shared pieces
- `src/ui/motion.tsx`: `tick(kind: 'select' | 'press' | 'done')` — Android: Segment_Tick / Virtual_Key, done = light impact; iOS selection / light impact; web and builds without `ExpoHaptics` (checked with `requireOptionalNativeModule`) do nothing. `useReduceMotion()` exported.
- `src/ui/CoachSphere.tsx`: `CoachSphere({ size, busy, drift = true, style })`. Base + fixed shadow; clipped inner light layer (three radial blobs, 160 % of the sphere) rotates 9 s/turn at rest, 2.2 s/turn busy, speed changes continue from the current angle; fixed gloss + 1 dp rim on top. Still with reduce motion.

## Navigation frame
`src/app/(tabs)/_layout.tsx` draws its own `tabBar`: a flex row on the ground under the scene (not absolute, so screens never sit under it): white pill (`depth.lifted`, radius 32) with `hoje` (today) · `treino` (fitness_center) · `comida` (restaurant) · `corpo` (straighten), icons 24 outline ink 2 / Filled ink when selected, Hanken 12 labels (Medium when selected), icon sinks 1 dp on press, haptic tick; plus a separate 64 dp round coach button (`depth.lifted`, 1.5 dp ink ring when on the coach screen, scale 0.96 on press) holding `CoachSphere` 40 (busy from `useCoachBusy`, ink LED for `useCoachUnread`). Bottom padding `insets.bottom + 10`.
Routes: index, treino, food, body, coach, settings. Coach and settings are declared as normal (visible) tab routes but the bar only draws the pill + coach button: in this expo-router a tab with `href: null` is `hidden`, and a focused hidden tab is redirected to the first visible tab, so `/settings` and `/coach` would be unreachable.

## Checks
- `npm test`: 54 pass, 0 fail.
- `npm run typecheck`: passes.
- `npx expo lint`: 4 errors, all `Date.now` during render in `src/app/workout/[id].tsx` (pre-existing, known). The old Stepper setText-in-effect error is gone. 7 warnings, none in the files of this pass (unused imports in food/workout, the `require('@seed')` in `_layout.tsx`, a hook dep in workout).
- Greps in the new foundations (`src/ui` minus BorderBeam, both layouts): no `245,158,11`, `JetBrains`, `SpaceGrotesk`, `Inter_`, `fontWeight`, `bounce` use, `Alert`, `window.confirm`.

## Not done / for later agents
- Screens still import compat names (`m3`, `t`, `Card`, `Button`, …) and will show several orange keys (every old `primary` button maps to signal) until rebuilt.
- `BorderBeam.tsx` still exists (coach screen uses it); delete with the coach screen rebuild.
- Old font packages (`@expo-google-fonts/space-grotesk`, `inter`, `jetbrains-mono`) are no longer imported but still in package.json; remove in U12.
- `settings` stays at `src/app/(tabs)/settings.tsx` (a hidden-from-bar tab route); moving it to a stack screen `src/app/settings.tsx` is for the Perfil screen agent (ProfileKey already pushes `/settings`).
- Stack screens still use the native header (restyled to ground/ink); they switch to `ScreenHeader back` when rebuilt.
- `coachState` is not wired: coach calls should be wrapped in `withCoachBusy(...)` and unread set by the Coach/Hoje screens.
- `Dial`, `PlateHero`, `SetModule`, `RestBar`, `WorkoutStrip`, `PhotoWell`, `TabIcon`, `CycleTrack`, `TrendStrip` not built (component pass).
- Not checked on a device: boxShadow insets, radial-gradient domes, the sphere rotation, Modal `navigationBarTranslucent`, haptics (need the new APK).
