# TabBar
> Override spec (Tier 2) | Brand: forma | File: `src/app/(tabs)/_layout.tsx` (`tabBar` options + `NavIcon` → `src/ui/TabIcon.tsx`)

A quiet object-white strip with a seam on top: lowercase Hanken labels, Material Symbols Rounded 300, selected = ink + filled icon. No orange, no pill, no shadow. The coach tab's icon is the sphere.

**Replaces (COMPONENTS.md):** `NavIcon` (growing amber pill), the raw `#0E0E14` tab bar background, the amber `orb` `sceneStyle` behind every tab screen (removed).

## Anatomy (412 dp wide)
```
 ─────────────────────────────────────────────────────────────  ← 1 dp c.seam, top
   [today■]  [fitness_center]  [restaurant]    (◯)     [straighten]  ← icons 24 · coach = CoachSphere 24
    hoje        treino          comida       coach      corpo        ← type.nav, lowercase
 ░░░░░░░░░░░░░░░░░░ insets.bottom ░░░░░░░░░░░░░░░░░░░░░░░░░░░░  ← c.object, edge-to-edge
```

| Property | Value |
|---|---|
| Background | `c.object`; `borderTopWidth: 1`, `borderTopColor: c.seam`; no `boxShadow`, `elevation: 0` |
| Height | `minHeight` 64 + `insets.bottom` (padding top 10, never a fixed `height`); grows with label scale (nav capped at 2.0: 24 dp still fits an 82 dp tab) |
| Coach sphere icon | 24 dp sphere gets a 1 dp `c.ink3` edge (5.17:1 on object); selected = a 1.5 dp `c.ink` ring around it (the other tabs fill their icon) |
| Items | Five tabs, in this order (the owner, 18 Dec): `hoje` (`today`), `treino` (`fitness_center`), `comida` (`restaurant`), `coach` (CoachSphere 24), `corpo` (`straighten`). **No `mais` tab**: settings live behind the profile key (`person`, top-right of every tab screen's header, LED when signed out) |
| Icon | Material Symbols Rounded **300Light**, 24, `c.ink2`; selected `300Light_Filled`, `c.ink` |
| Label | `type.nav` (Hanken 400 12, lowercase), `c.ink2`; selected Hanken 500 (`f.medium`), `c.ink` |
| Gap icon → label | 4 |
| Badge | unread coach message: 8 dp `c.ink` LED at the sphere's top-right. No number badges |

## States
| State | Rule |
|---|---|
| Rest | icon outline, ink 2 |
| Selected | filled icon, ink, medium label. No indicator shape |
| Pressed | icon `translateY: 1` for `motion.press` + haptic tick once `expo-haptics` exists; no ripple colour (`android_ripple={null}` or `{ color: c.well }`) |
| Coach busy | the 24 dp sphere's light turns (CoachSphere `busy`) |

## RN notes
- `tabBarStyle: { backgroundColor: c.object, borderTopColor: c.seam, borderTopWidth: 1, minHeight: 64 + insets.bottom, paddingBottom: insets.bottom, paddingTop: 10, elevation: 0, boxShadow: undefined }`.
- `tabBarActiveTintColor: c.ink`, `tabBarInactiveTintColor: c.ink2`; `tabBarLabelStyle: type.nav` and switch the family to `f.medium` when focused (custom `tabBarLabel` render, since RN can't change weight via tint).
- Remove `sceneStyle.backgroundImage` (orb); `sceneStyle: { backgroundColor: c.ground }`.
- The workout screen (`workout/[id]`) is outside the tabs: no tab bar there.
- Gesture-bar inset: check on the Pixel (24 dp simulated in the web preview).

## Accessibility
- `tabBarAccessibilityLabel`: `Hoje`, `Treino`, `Comida`, `Coach`, `Corpo` (capitalised for TalkBack; visible labels stay lowercase). With an unread coach message: `Coach, nova mensagem`.
- Inactive label ink 2 on object = 6.91:1 (fixes the old 4.1:1 `outline` labels).

## Tokens
`c.object`, `c.seam`, `c.ink`, `c.ink2`, `c.ground`, `type.nav`, `f.medium`, `motion.press`.
