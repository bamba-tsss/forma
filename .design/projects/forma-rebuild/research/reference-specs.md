# Reference Specs
> Phase: research | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18
> Brief: [../brief/scope.md](../brief/scope.md) · All URLs retrieved 2026-12-18 unless noted. "Via search" = content seen in search results, page itself not fetched (403 or JS-only).

---

## 1. React Native 0.88 (New Architecture)

| Reference | Key takeaways | Applies to |
|---|---|---|
| View style props — https://reactnative.dev/docs/view-style-props | `boxShadow`: New Arch only; string or `BoxShadowValue[]`; multiple shadows compose; **outset Android 9+, inset Android 10+**. `filter`: New Arch; `brightness`/`opacity` everywhere; `contrast`, `saturate`, `grayscale`, `hueRotate`, `invert`, `sepia`, `blur`*, `dropShadow`* Android only (*Android 12+); **implies `overflow: hidden`**. `mixBlendMode`: New Arch, Android 10+, 17 modes incl. `multiply`; `isolation` scopes it. `backgroundImage`: `linear-gradient()` / `radial-gradient()` string or object form | `depth.*`, `dome.*`, PhotoWell treatment, CoachSphere |
| Accessibility — https://reactnative.dev/docs/accessibility | `accessibilityRole="adjustable"` (or `role="slider"`, `role` wins); `accessibilityActions` + `onAccessibilityAction` (`event.nativeEvent.actionName`); standard `increment`/`decrement` (TalkBack 9.1+: swipe up/down on focus), `activate` (double tap), `longpress` (Android); `accessibilityValue` `{min,max,now}` or `{text}` (text overrides); `accessibilityLiveRegion` none/polite/assertive (Android); `accessibilityState` disabled/selected/checked/busy/expanded; `importantForAccessibility="no-hide-descendants"` | Dial, SetRow, RestBar, KeyGroup, Switch |
| AccessibilityInfo — https://reactnative.dev/docs/accessibilityinfo (not fetched; known API) | `announceForAccessibility`, `isReduceMotionEnabled` + `reduceMotionChanged`, `setAccessibilityFocus` | Set-done announcement, reduce motion hook, type-in focus return |
| PanResponder — https://reactnative.dev/docs/panresponder (not fetched; core API) | `onStartShouldSetPanResponder`, `onMoveShouldSetPanResponderCapture`, `onPanResponderTerminationRequest`, `gestureState.dx/dy/vx/vy` | Dial (with `scrollEnabled` lock, technical-research §3) |
| Animated — https://reactnative.dev/docs/animated (not fetched) | Native driver for `transform`/`opacity` only | Notch, sphere, RestBar `scaleX` |

## 2. Expo SDK 58

| Reference | Key takeaways | Applies to |
|---|---|---|
| Docs index for LLMs — https://docs.expo.dev/llms.txt | Haptics: `/versions/latest/sdk/haptics.md`; fonts: `/develop/user-interface/fonts.md`, `/versions/latest/sdk/font.md`; runtime versions: `/eas-update/runtime-versions.md`; gesture handler / reanimated SDK pages; system bars, safe areas, keyboard handling. Corrections: no more managed vs bare split; EAS services renamed "Expo services" but `eas` commands unchanged | Where to look before coding |
| expo-haptics v58 — https://docs.expo.dev/versions/v58.0.0/sdk/haptics/ | `npx expo install expo-haptics` (native module → needs an APK). Android: `impactAsync`, `notificationAsync`, `selectionAsync` (Vibrator-based); **`performAndroidHapticsAsync(AndroidHaptics.X)` uses the haptics engine, recommended, no `VIBRATE` needed**. Types: `Segment_Tick`, `Segment_Frequent_Tick` (may do nothing if the device can't go soft enough), `Clock_Tick`, `Virtual_Key`, `Keyboard_Tap`, `Confirm`, `Reject`, `Toggle_On/Off`, `Long_Press`, `Gesture_Start/End`. npm latest 58.0.8 | Dial detents, key press, set done (next APK) |
| Runtime versions — https://docs.expo.dev/eas-update/runtime-versions.md (not fetched) | Project uses `policy: appVersion`: updates are not fingerprint-matched to native code | Guard any new native import with `requireOptionalNativeModule` (as `restSound.ts`, `notify.ts`) |
| Fonts guide — https://docs.expo.dev/develop/user-interface/fonts.md (not fetched) | `useFonts` from `expo-font`; Google Fonts packages are JS assets (ship by update) | `_layout.tsx` |

## 3. Packages (npm / unpkg, 18 Dec)

| Package | Version | Exports used | Import path |
|---|---|---|---|
| `@expo-google-fonts/hanken-grotesk` | 0.4.3 | `HankenGrotesk_300Light`, `_400Regular`, `_500Medium` | `@expo-google-fonts/hanken-grotesk/300Light` etc. |
| `@expo-google-fonts/ibm-plex-sans-condensed` | 0.4.1 | `IBMPlexSansCondensed_400Regular`, `_500Medium` | `.../ibm-plex-sans-condensed/400Regular` |
| `@expo-google-fonts/material-symbols-rounded` | installed ^0.4.68 | `MaterialSymbolsRounded_300Light`, `_300Light_Filled` | `.../material-symbols-rounded/300Light` |
| `expo-haptics` | 58.0.8 (not installed) | `performAndroidHapticsAsync`, `AndroidHaptics` | native |
| `react-native-gesture-handler` / `react-native-reanimated` / `react-native-worklets` | 3.5.1 / 4.8.1 / 0.14.1, **in node_modules as peers of `react-native-drawer-layout` (expo-router dep), autolinked on Android** | not used | verify presence in APK 0849c5ad before any use |

Glyph check (TTF cmap): Hanken 400, Plex Cond 400/500 contain `× − · → –` and U+00A0; none contain U+202F; `↳` only in Plex.

## 4. Platform guidelines (Android / Material)

| Reference | Key takeaways | Applies to |
|---|---|---|
| Layout and nav patterns — https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns | Navigation bar: **3–5 destinations, same hierarchy level**; drawer for more but worse (reach to the top bar); secondary actions in the top bar or inline near content; overflow for rare actions; nav rail on large screens | 5 tabs + profile key in the top bar |
| Compose navigation bar — https://developer.android.com/develop/ui/compose/components/navigation-bar (via search) | Same 3–5 recommendation for equal-importance destinations on compact windows | TabBar |
| Haptics design principles — https://developer.android.com/develop/ui/views/haptics/haptics-principles | Prefer clear/rich haptics; use `HapticFeedbackConstants`/predefined effects; **avoid legacy one-shot `Vibrator.vibrate(long)` for touch feedback** (rings 20–50 ms after a 10–20 ms click); "choose no haptics" over buzzy; frequent events (scroll, ticks) very subtle; be consistent; sync with visuals | Do not use RN `Vibration` for key/detent feedback |
| Material 3 navigation bar — https://m3.material.io/components/navigation-bar/guidelines | JS-rendered, not fetched. Brand overrides M3 visuals anyway (no pill indicator) | — |

## 5. UX evidence

| Reference | Key takeaways |
|---|---|
| NN/g, Sliders and knobs — https://www.nngroup.com/articles/sliders-knobs/ | Coarse controls for approximate values; pair with a **continuously linked** text field; typing is simplest for exact values; mark the default with a tick and offer reset; need immediate feedback |
| Lanoix 2023, touchscreen widgets vs mechanical devices — https://publications.polymtl.ca/56777/1/2023_Lanoix_Mechanical_Device_Touchscreen_Widget_Effects.pdf (via search) | Rotary knobs fastest for small changes; virtual keypads lower workload/discomfort than knobs and drag widgets |
| Bierkandt et al. 2009 (via search, cited in the result set) | Rotary "disc" concept significantly better for wide-range numeric input |
| Colley et al. 2019 — https://www.medien.ifi.lmu.de/pubdb/publications/pub/colley2019investigatingthe/colley2019investigatingthe.pdf (via search) | Slider style and orientation change precision; systematic error across the range |

## 6. Competitor references

| Reference | Takeaway |
|---|---|
| Hevy tutorial / features — https://www.hevyapp.com/hevy-tutorial/, https://www.hevyapp.com/features/track-workouts/, https://www.hevyapp.com/features/what-are-supersets/ (via search; 403 on fetch) | Tick to complete starts rest; per-exercise default rest; set type via set number; warm-up calculator; Smart Superset Scrolling |
| Liftosaur — https://liftosaur.com/ ; Liftoscript — https://www.liftosaur.com/doc/liftoscript | One-tap done; on-the-fly changes "clunky"; built-in Linear/Double/Rep Sum progressions; loadable-weight rounding + plates per side |
| StrongLifts support — https://support.stronglifts.com/ (article 23 via search; direct URL 404) | Tap circle = target reps, further taps count down; plate calculator uses your plates |
| Strong — https://apps.apple.com/app/id464254577 (via search) | Auto countdown; RPE keyboard; lock-screen notification reliability complaints |

## 7. WCAG 2.2 AA criteria most relevant (detail in the gsp-accessibility skill)

| Criterion | Implementation in this project |
|---|---|
| 1.4.3 Contrast (text) | ink/ink 2 for anything read mid-set; ink 3 only ≥ 4,5 contexts (see accessibility-patterns §6) |
| 1.4.11 Non-text contrast | done face + check icon; LED never alone; rest fill decorative unless raised to ink 3 100 % |
| 2.5.7 Dragging movements | Dial tap-to-type + NumberField −/+ |
| 2.5.8 Target size | 48 dp app-wide, 56 dp workout |
| 4.1.2 Name, role, value | adjustable role + value text on dials; checkbox role on done keys |
| 4.1.3 Status messages | polite live region for rest milestones, set done announcement |

## 8. Project files execution needs

`.design/branding/forma/patterns/STYLE.md` (recipes), `components/dial.md`, `set-module.md`, `rest-bar.md`, `key.md`, `tab-bar.md`, `token-mapping.md`; `../brief/target-adaptations.md` (tab order, profile key, Treino screen); `../brief/file-references.md` (calls to keep); `trainer-app/CLAUDE.md` (no `fontWeight`, no Alert, `update.sh` only).
