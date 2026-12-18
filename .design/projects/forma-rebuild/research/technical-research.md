# Technical Research
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · Stack checked in the repo on 18 Dec: `expo ~58.1.1`, `react-native 0.88.1`, `expo-router ~58.0.34`, React 19.3, `runtimeVersion.policy: appVersion`, APK channel `apk`.

---

## 1. What the JS-only update can use (verified)

| Feature | Status | Evidence | Notes for the build |
|---|---|---|---|
| `boxShadow` string, **multiple**, **inset** | Works | RN docs: New Architecture only; outset Android 9+, **inset Android 10+**; "can be composed together" (multiple). Already used today (`glow.*`) | Pixel 11 is far above. Not animatable with the native driver: switch strings in Pressable's `pressed` style, don't tween |
| `backgroundImage` `radial-gradient(...)` | Works | RN docs: web-like `linear-gradient()` / `radial-gradient()` string or object form. Already used (`orb`) | Fixed hex/rgba stops only; `PlatformColor` is allowed in the object form but irrelevant now (`dynamicColors` off) |
| `filter` | Works, Android has more | RN docs: `brightness`, `opacity` everywhere; **Android only:** `contrast`, `saturate`, `grayscale`, … ; `blur`/`dropShadow` Android 12+. **"`filter` implies `overflow: hidden`"** | The photo treatment `saturate(0.2) contrast(1.05)` is supported on Android. Clipping is fine inside a well. Not a blur substitute (brand bans blur anyway) |
| `mixBlendMode: 'multiply'` | Works on Views | RN docs: New Architecture, **Android 10+**; `isolation` controls the blend group | Whether `expo-image`'s `Image` forwards `mixBlendMode` to its native view is **unverified**: wrap the image in a `View` with the blend mode, check on the Pixel; fallback = no blend (brand already says so) |
| Pressable press feedback | Works | `style={({ pressed }) => …}` | Key-sink without Animated; `android_ripple` unset (no ripple) |
| `Animated` with `useNativeDriver: true` | Works for `transform`/`opacity` | RN Animated | Coach sphere rotate, notch follow. `backgroundColor`/`width` need `useNativeDriver: false` (done-key fill, rest track) |
| `PanResponder` | Works, no native deps | RN core | The dial gesture. See §3 for the ScrollView conflict |
| Fonts `@expo-google-fonts/hanken-grotesk` 0.4.3, `@expo-google-fonts/ibm-plex-sans-condensed` 0.4.1 | JS assets, OK for EAS Update | npm 18 Dec; exports `HankenGrotesk_300Light/400Regular/500Medium`, `IBMPlexSansCondensed_400Regular/500Medium`; per-weight subpaths exist (`/300Light`, `/500Medium`) | Import per weight subpath (as `Icon.tsx` does today) so only 5 files are bundled. Install with `npx expo install` |
| Material Symbols Rounded 300 | Already installed | `@expo-google-fonts/material-symbols-rounded/300Light` and `/300Light_Filled` exist in `node_modules` | `Icon.tsx` + `_layout.tsx` swap `500Medium` → `300Light` |
| `Intl.NumberFormat('pt-BR')` | Works (Hermes Intl) | App already formats pt-BR dates | `num()` helper |

**Glyph coverage** (checked in the TTF cmaps, 18 Dec): Hanken 400 and Plex Cond 400/500 all have `×` `−` `·` `→` `–` `ç` `ã` and **U+00A0** no-break space. **Neither has U+202F** (narrow no-break space): the `num()` helper must use U+00A0 only. **Hanken lacks `↳`** (Plex has it); STYLE already uses the `subdirectory_arrow_right` icon instead.

## 2. Native modules: what is in the installed APK

- **`expo-haptics` is not installed.** npm `58.0.8` matches SDK 58. It is a native module: it only works on an APK built with it. `performAndroidHapticsAsync` (Android haptics engine: `Segment_Tick`, `Clock_Tick`, `Virtual_Key`, `Confirm`) needs no `VIBRATE` permission (Expo v58 docs).
- **Surprise: `react-native-gesture-handler` 3.5.1, `react-native-reanimated` 4.8.1 and `react-native-worklets` 0.14.1 are in `node_modules`** as peer installs (required by `react-native-drawer-layout`, a dependency of `expo-router`), and `npx expo-modules-autolinking react-native-config --platform android` **lists all three as autolinked**. So the 16 Dec APK (0849c5ad) very likely contains their native code. **Unverified**: confirm from that build's EAS log (or a guarded runtime probe) before relying on it. Until then the plan stays PanResponder + Animated, as scoped.
- **Update compatibility risk.** `runtimeVersion.policy = appVersion` means every APK with version 1.0.0 accepts every update; nothing stops a bundle that needs a missing native module from reaching an old APK (it would crash on import). The codebase's existing guard is the pattern to follow: `requireOptionalNativeModule('ExpoAudio')` in `restSound.ts`, `'ExpoNotificationScheduler'` in `notify.ts`.

## 3. The dial: PanResponder inside a ScrollView

The workout screen scrolls (`ScrollView`, `keyboardShouldPersistTaps="handled"`). On Android the native ScrollView intercepts vertical moves, which terminates a JS responder mid-drag; the dial's **vertical drag mode** makes this certain.

Recommended shape:
```ts
const pan = PanResponder.create({
  onStartShouldSetPanResponder: () => true,             // own the touch: tap / long-press / drag
  onMoveShouldSetPanResponderCapture: (_, g) => Math.hypot(g.dx, g.dy) > 6,
  onPanResponderTerminationRequest: () => false,       // don't hand over to the ScrollView
  onPanResponderGrant: () => { setScrollLocked(true); startLongPressTimer(); },
  onPanResponderMove: (e, g) => { /* > 6 dp: cancel long-press; angle or dy → step; snap; onChange */ },
  onPanResponderRelease: (_, g) => { setScrollLocked(false); isTap(g) ? openTypeIn() : onCommit(value); },
  onPanResponderTerminate: () => { setScrollLocked(false); onCommit(value); },
});
```
- `setScrollLocked` lifts `scrollEnabled={false}` to the screen's ScrollView for the drag (the reliable Android fix; `TerminationRequest: false` alone is not always honoured by a native scroller).
- Angle from the ring centre: measure with `onLayout` + `measureInWindow` once, use `pageX/pageY` (locationX is relative to the touched child and jumps between ticks).
- Choose the mode on the first 6 dp: mostly vertical → linear mode (12 dp/step); otherwise angular.
- State: keep the live value in a ref + `useState` for render; call `onChange` only when the step changes (not every move event).
- With gesture-handler confirmed in a future APK: `Gesture.Pan().activeOffsetY([-6, 6])` inside `GestureDetector`, plus `Gesture.Simultaneous` with the ScrollView's native gesture blocked. Not now.

## 4. Haptics

- RN `Vibration.vibrate(ms)` calls Android's legacy `Vibrator.vibrate(long)`. Android's haptics principles: **avoid legacy one-shot vibrations for touch feedback**; a keyclick should last 10–20 ms but the actuator rings for 20–50 ms more; "**Given the choice of buzzy haptics or no haptics for touch feedback, choose no haptics.**"
- So the brand's interim `Vibration.vibrate(8)` on every key and every detent is the wrong default. Recommendation: no vibration on key presses or detents in the JS update; keep `Vibration` only where it is today (rest end fallback, hold end).
- Path to real haptics (two options, the owner decides):
  1. **Add `expo-haptics` now, guarded** (`requireOptionalNativeModule('ExpoHaptics')`, no-op when absent), call `performAndroidHapticsAsync(Segment_Tick)` per detent, `Virtual_Key` on key press, `Confirm` on set done. Ships inert in the update, turns on with the ~27 Dec APK. Zero risk if the guard is right; package.json change goes into that APK automatically.
  2. Leave haptics until after the APK (as scoped). Simpler, loses nothing visible.

## 5. Component architecture

- Split per the brief: `kit.tsx` (or `kit/`), `Dial.tsx`, `SetModule.tsx`, `RestBar.tsx`, `PlateHero.tsx`, `CoachSphere.tsx`, `TabIcon.tsx`. Each pure-presentational with typed props; screens keep data and side effects (`scheduleRestEnd`, `saveSet`, `suggest`).
- **Controlled dial**: `value`, `onChange` (live), `onCommit` (persist). The hero number reads the same live value from the screen's state, so dial and number can't disagree (NN/g "continuously linked").
- **Active set** is screen state (`{ block, line }`), derived default = first not-done row in superset order; tapping a row sets it. Next-active after done is a pure function → put it in `src/logic/` with a test (superset order A1→B1→A2, warm-ups first, holds).
- Workout screen is 524 lines: extract first, restyle second (brief U3/U6). Keep every call listed in file-references.md.

## 6. Performance

- ≤ 10 set rows: plain Views, `memo` rows keyed by line id; no FlatList.
- Dial: rotate the notch via `Animated.Value.setValue` (native driver transform) during drag; React re-render only on step change. 17 tick Views are static; re-render only the current/prescribed tick colours.
- RestBar: one `setInterval(1000)` reading `Date.now()` against `restEndsAt`; fill as `transform: scaleX` with `transformOrigin: 'left'` and the native driver (avoids layout per second).
- Fonts: 5 text files + 2 icon files; keep the splash until `useFonts` resolves (as today).
- `boxShadow` with 3 layers on ~15 objects per screen: fine on new-arch Android; avoid boxShadow on items inside long lists (library: 870 rows) — put depth on the module, not on each row.

## 7. Animation

| Effect | Implementation | Driver |
|---|---|---|
| Key-sink | `pressed` style: `depth.key → depth.keyDown`, `translateY 1` | none (instant); wrap in Animated only if release feels abrupt |
| Done face fill | `Animated.timing` 250 ms, interpolate `#F7F7F5 → #1FA463` (fixed hex) | JS |
| Notch snap | `Animated.timing` 90 ms to the step angle (`setValue` when reduce-motion) | native |
| Coach light turn | `Animated.loop` 4 s linear rotate; opacity fade 500/350 ms | native |
| Hero number change | existing `SwapText` | — |
| Reduce motion | `AccessibilityInfo.isReduceMotionEnabled()` + `reduceMotionChanged` listener in one hook | — |

## 8. Integration and offline (unchanged, protect)

Sync (`dirty` rows, `scheduleSync` ~3 s), progression pre-fill (`suggest`, `coach_changes` overrides), rest alarm (`scheduleRestEnd`, `restSound.ts` chime, `doRefresh` keeps the alarm), notifications, coach calls: the rebuild only re-renders them. Commit dial values on release so the sync debounce sees one change per adjustment.

## 9. Web preview caveats

react-native-web renders `boxShadow`/`backgroundImage` as CSS (the current orb and glows show), but `filter`/`mixBlendMode` on images, `includeFontPadding`, haptics, TalkBack, the gesture inset and ScrollView interception differ. Check the dial's scroll lock and the photo treatment on the Pixel, not only in the preview.

---

Sources (retrieved 2026-12-18): reactnative.dev/docs/view-style-props, reactnative.dev/docs/accessibility, docs.expo.dev/llms.txt, docs.expo.dev/versions/v58.0.0/sdk/haptics, developer.android.com haptics-principles, npm registry + unpkg for the font packages, local `node_modules`, `package-lock.json` and `expo-modules-autolinking` output. URLs in [reference-specs.md](./reference-specs.md).
