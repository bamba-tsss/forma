# Module
> Override spec (Tier 2) | Brand: forma | File: `src/ui/kit.tsx` → `Module`, `ModuleHeader`, `Seam`, `ScreenHeader`

The raised white card. Parts inside one module are split by seams, never by nested cards. Budget: one hero + at most 3 surfaces per screen, so a screen rarely shows more than three modules.

**Replaces (COMPONENTS.md):** `Card` (filled · high · hero · outlined · warn), `Label` (→ `ModuleHeader`), `ListItem` rows inside cards (→ rows split by `Seam`), `ScreenHeader` (restyled), `Row` (kept as a helper).

## Anatomy
```
 ┌─────────────────────────────────────┐  ← 1 dp highlight top, radius 20
 │ LABEL · PLEX CAPS            [right] │  ← ModuleHeader (optional)
 │ row                                  │
 │ ───────────────────────────────────  │  ← Seam: 1 dp c.seam
 │ row                                  │
 └─────────────────────────────────────┘
   ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░    ← depth.raised
```

| Property | Value |
|---|---|
| Background | `c.object` |
| Shadow | `depth.raised` (sheets: `depth.lifted`) |
| Radius | `r.module` 20 (sheet: 28 top corners) |
| Padding | 20 (`space.module`); list modules 8 × 20 with 44–56 dp rows |
| Between modules | 16 (`space.gap`) |
| Colour dose | at most **one** coloured part (a knob, an LED, a meter fill) |

The old `Card` kinds collapse: `filled`/`high`/`outlined` → `Module`; `hero` → the screen's hero object ([plate-hero.md](./plate-hero.md)), never a tinted card; `warn` → `Module` + `caution`/`flag` LED row ([status-row.md](./status-row.md)).

## ScreenHeader (restyled)
Kicker `type.label` (`01 HOJE`, `03 COMIDA`: the number is the tab's position) → 8 dp → title `type.title` (Hanken Light 38, sentence case) → 24 dp → first module. Right slot: one `Key icon` 48. Handles the top inset as today. The kicker is no longer amber or mono.

## States
- Pressable module (`onPress`): whole module sinks like a key (`depth.raised` → `depth.keyDown`, `translateY: 1`), `accessibilityRole="button"` + label (fixes the CONCERNS.md gap). Prefer a row with a chevron over a pressable module.
- Loading: empty wells and seams in place, no shimmer.

## RN
```tsx
export const Module = ({ children, style, onPress, label }: ModuleProps) => onPress ? (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
    style={({ pressed }) => [s.module, pressed && { boxShadow: depth.keyDown, transform: [{ translateY: 1 }] }, style]}>{children}</Pressable>
) : <View style={[s.module, style]}>{children}</View>;
const s = StyleSheet.create({ module: { backgroundColor: c.object, borderRadius: r.module, padding: space.module, boxShadow: depth.raised } });
export const Seam = () => <View style={{ height: 1, backgroundColor: c.seam }} />;
```
Never add `borderWidth` to a module. Never put a module inside a module.

## Accessibility
`ModuleHeader` text gets `accessibilityRole="header"`. Seams are decorative.

## Tokens
`c.object`, `c.seam`, `depth.raised`, `depth.lifted`, `depth.keyDown`, `r.module`, `r.sheet`, `space.module`, `space.gap`, `type.label`, `type.title`.
