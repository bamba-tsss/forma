# Key
> Custom component (Tier 3) | Brand: forma | File: `src/ui/kit.tsx` → `Key`, `KeyGroup`, `ConfirmKey`

The raised button. Every press in Forma is a key that sinks. One variant is orange (the signal key, one per screen); everything else is white.

**Replaces (COMPONENTS.md):** `Button` (primary · ghost · outlined · danger · link), `IconButton` (standard · tonal · filled), `ConfirmButton` (behaviour kept), `ButtonGroup` (→ `KeyGroup`, behaviour kept), `Chip` (→ `Key variant="code"` / selectable `KeyGroup`).

## Anatomy

```
 ┌───────────────────────────────┐  ← 1 dp highlight #FFFFFF on the top edge (inside depth.key)
 │  [icon 20]  Legend (Hanken 500) │  ← face: c.object (white) or c.signal (orange), flat
 └───────────────────────────────┘
   ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   ← soft shadow down-right (depth.key)
```

## Variants

| Variant | Face | Legend | Use |
|---|---|---|---|
| `white` (default) | `c.object` | `type.button`, ink | Most actions: Editar rotina, Adicionar, Salvar |
| `signal` | `c.signal` | `type.button`, **ink** | The one "press this next" action on the screen (approve block, finish workout, the next set's done key) |
| `code` | `c.object` | `type.label` at 16 (Plex Medium caps, tracking 0.04 em), ink | Short codes: `S3`, `W1`, `+2,5 KG`, `0 15 30 60 120 MIN` |
| `icon` | `c.object` | Icon 24 (20 inside 48), ink | Back, close, edit, search. Square |
| `done` | `c.object` → `c.setGreenMark` `#1A9558` after tick | `check_circle` **outline** (300Light) while pending, **Filled** when done; ink | Set rows (see [set-module.md](./set-module.md)) |
| `quiet` | none (no face, no shadow) | `type.button` in **`c.ink`**, underline **always on** (1 dp, offset 2) | Inline text links (`Ver regras`, `Desfazer`, `corrigir`, `Apagar treino`). Replaces `Button kind="link"`. Min hit area 48 (56 on the workout screen) |

`c.signalInk` is no longer a link colour (18 Dec): it stays only for the dial's current tick and the meter's "now" tick, so the orange family means "press this next" and nothing else.

No `danger` variant: destructive = `ConfirmKey` (white, ink). No outlined or ghost keys: a key either is an object or it is a text link.

## Sizes (dp)

| Size | Height | Min width | Padding X | Radius | Icon | Where |
|---|---|---|---|---|---|---|
| `md` | 48 | 48 | 20 | `r.key` 14 | 20 | Default |
| `lg` | 56 | 56 | 24 | 14 | 24 | Workout screen and its sheets (**every** key there, including back, `2 DE 6`, `Pular`, NumberField −/+), primary actions |
| `icon md / lg` | 48 / 56 square | — | 0 | 14 | 24 | |

Gap between keys `space.keyGap` 8. Icon-to-legend gap 8.

## States

| State | Face | Shadow | Transform | Other |
|---|---|---|---|---|
| Rest | variant face | `depth.key` | — | |
| Pressed | same (never darkens) | `depth.keyDown` | `translateY: 1` | Haptic tick on press-in when `expo-haptics` exists (no-op before); 90 ms in / 150 ms out, `motion.smoothOut` |
| Selected (in `KeyGroup`) | `c.well` | `depth.well` | — | The key stays sunk **and** shows a 2 × 20 dp `c.ink` bar (radius 1) centred 6 dp above its bottom edge; legend ink (unselected legends ink 2) |
| Disabled | `c.object` | none | — | Legend `c.ink3`, `opacity` untouched (keeps AA); `accessibilityState.disabled` |
| Busy | variant face | `depth.keyDown` | `translateY: 1` | Legend swapped with `SwapText` to the busy verb (`Salvando`), no spinner on keys < 56 |
| Focused (keyboard/a11y) | — | — | — | 2 dp ink ring, 2 dp offset, radius 16 |

## KeyGroup (replaces ButtonGroup)

A row of `code` or `white` keys that share one well: `c.well` track, radius 14, padding 4, gap 4; each key radius 10, `minHeight` 48. The selected key is sunk (face `c.well`, no shadow, flush with the track) and the others stay raised, so "selected" reads as a pushed-in key. Because the sunk face is the same colour as the track (invisible in glare, WCAG 1.4.11/1.4.1), the selected key also carries a **2 dp ink bar under its legend** (2 × 20 dp, `c.ink`, radius 1, centred 6 dp above the key bottom; 15.1:1 on the well) and its legend switches ink 2 → ink. The bar is not the 8 dp LED, which keeps meaning "next in rotation". Large text: when `PixelRatio.getFontScale() > 1.3` or the width is < 380 dp, a group of 4–5 keys wraps (2 × 2, or 3 + 2) instead of shrinking. **Keeps:** single-select, `accessibilityRole="radiogroup"` / `"radio"`, the rotation mark: an 8 dp **LED** (`c.ink3` ring, filled `c.ink` for "next in rotation") in the key's top-right corner, replacing the old dot. Sub-line under the group in `type.small`: `Trocado hoje · rotação diz Lower B`.

## ConfirmKey (replaces ConfirmButton)

White key, ink legend, ink icon (`delete`). First tap: legend swaps to `confirmTitle` (`Toque de novo para apagar`), an ink 2 dp ring LED appears on the left, the key stays **sunk** (`depth.keyDown`), its `accessibilityLabel` becomes the confirm text and `announceForAccessibility('Toque de novo para apagar')` runs. Second tap within the armed window fires `onConfirm`. **Armed window: 8 s**, **15 s while a screen reader is on** (`AccessibilityInfo.isScreenReaderEnabled()`; use `max(8 s, getRecommendedTimeoutMillis)` if RN exposes it); it also disarms on screen blur or a tap elsewhere. No red. Never `Alert` / `window.confirm`.

Icon-only ConfirmKey (e.g. Corpo history `[ × ]`): on the first tap the **row's text** swaps (SwapText) to `Toque de novo para apagar` and the key's icon becomes `delete` Filled with the ink ring LED; the key itself does not widen.

## RN implementation

```tsx
export function Key({ variant = 'white', size = 'md', icon, title, onPress, disabled, label }: KeyProps) {
  const h = size === 'lg' ? 56 : 48;
  return (
    <Pressable
      onPress={onPress} onPressIn={tick} disabled={disabled}
      accessibilityRole="button" accessibilityLabel={label ?? title} accessibilityState={{ disabled }}
      hitSlop={size === 'md' ? 4 : 0}
      style={({ pressed }) => ({
        minHeight: h, minWidth: h, borderRadius: r.key, paddingHorizontal: title ? (size === 'lg' ? 24 : 20) : 0,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: variant === 'signal' ? c.signal : c.object,
        boxShadow: disabled ? undefined : pressed ? depth.keyDown : depth.key,
        transform: [{ translateY: pressed && !disabled ? 1 : 0 }],
      })}>
      {icon && <Icon name={icon} size={size === 'lg' ? 24 : 20} color={disabled ? c.ink3 : c.ink} />}
      {title && <Text style={[variant === 'code' ? type.label : type.button, { color: disabled ? c.ink3 : c.ink }]}>{title}</Text>}
    </Pressable>
  );
}
```

- The `pressed` style callback gives the sink with no `Animated`. For the 150 ms release, wrap in `Animated` only if the instant release looks abrupt on the Pixel.
- `tick` = `Haptics.performAndroidHapticsAsync(Virtual_Key)` / `impactAsync(Light)` once `expo-haptics` is in an APK (guarded with `requireOptionalNativeModule`); until then a **no-op** (no `Vibration.vibrate(8)`: buzzy one-shots are what Android advises against). Press feedback in the JS update is visual only (key-sink). Respect a future "haptics off" pref.
- Selected bar in a KeyGroup: an absolutely positioned `View` (`width: 20, height: 2, borderRadius: 1, backgroundColor: c.ink, bottom: 6, alignSelf: 'center'`); `accessibilityState={{ checked, selected }}` on each `radio`.
- Never set `fontWeight`; never put a `borderWidth` on a key.
- `boxShadow` inset needs Android 10+ (Pixel OK).

## Accessibility

- `accessibilityRole="button"` always; label = legend, or a verb for icon keys (`Voltar`, `Editar rotina`, `Fechar`). Required prop when `title` is absent (as `IconButton` today).
- Code keys get a spoken label: `S3` → `Série 3`, `+2,5 KG` → `Mais 2,5 quilos`.
- Signal legend on orange is ink: 5.90:1. White legends are forbidden (3.12:1).
- Targets: ≥ 48 dp; ≥ 56 dp on the workout screen.

## Tokens
`c.object`, `c.signal`, `c.well`, `c.ink`, `c.ink2`, `c.ink3`, `c.setGreenMark`, `depth.key`, `depth.keyDown`, `depth.well`, `r.key`, `type.button`, `type.label`, `motion.press`, `motion.fast`, `motion.smoothOut`.
