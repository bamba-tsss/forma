# StatusRow
> Custom component (Tier 3) | Brand: forma | File: `src/ui/kit.tsx` → `StatusRow`, `StatusModule`

Secondary information folded into one 56 dp line: a light (LED or the coach sphere), one sentence, a Plex readout, a chevron. Today's coach, food and back summaries share one module of these rows, so the plate stays the only hero.

**Replaces (COMPONENTS.md):** `ListItem`, Today's coach card (coach note), Today's food `Bar`s (stacked meters move to the Food screen), the `BackCheckCard` summary on Today (the full check opens in a sheet / on Corpo), `Card kind="warn"` alerts.

## Anatomy
```
 ┌───────────────────────────────────────────────────────┐
 │ (◯32)  Rows: já ajustei, 75 kg na próxima.          ›  │  ← sphere · type.small ink · chevron 16 ink2
 │ ─────────────────────────────────────────────────────  │
 │   ●    Comida · faltam           820 KCAL · 58 G    ›  │  ← LED food · text · type.label ink · chevron
 │ ─────────────────────────────────────────────────────  │
 │   ◎    Rigidez 60 min hoje.                          ›  │  ← caution ring LED (only when it applies)
 └───────────────────────────────────────────────────────┘
```

| Part | Spec |
|---|---|
| Lead (32 dp slot) | `CoachSphere` 32, or an 8 dp `Led` centred in the slot. Never an icon in colour |
| Line | `type.small` in ink (14/20), one line, `numberOfLines={1}`, ellipsis. Content follows the voice: number first, one reason |
| Readout (optional) | `type.label` ink, right-aligned (`820 KCAL · 58 G`, `DOR 2`) |
| Trailing | `chevron_right` 16 ink 2 when the row navigates |
| Height | min 56; padding 0 × 20 inside the module; rows split by `Seam` |

## Rows on Today (order fixed, at most 3)
| Row | Lead | Example | Opens |
|---|---|---|---|
| Coach | sphere (busy while the weekly check is being written) | `Rows: já ajustei, 75 kg na próxima.` | Coach tab |
| Food | LED `food` (on when a meal is logged today) | `Comida · faltam` · `820 KCAL · 58 G` | Comida |
| Back (only if today's check is missing or flagged) | LED `back` (done, OK) / ring `alert` (caution) / filled `alert` (flag) | `Check das costas · 30 s` / `Dor à noite em 2 dias. Marque o médico esta semana.` | Back check sheet |

A red-flag back row may take two lines (the only exception) and moves to the top of the module.

## States
| State | Rule |
|---|---|
| Rest | flat inside the module |
| Pressed | row background `c.well` while pressed (no shadow change inside a module) |
| Busy | sphere turns; line uses `ThinkingStates` |
| Empty | line in ink 2: `Nenhuma refeição hoje.`; LED `off` |

## RN
```tsx
<Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
  style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: -20, paddingHorizontal: 20, backgroundColor: pressed ? c.well : 'transparent' })}>
  <View style={{ width: 32, alignItems: 'center' }}>{lead}</View>
  <Text style={[type.small, { color: c.ink, flex: 1 }]} numberOfLines={1}>{line}</Text>
  {readout && <Text style={[type.label, { color: c.ink }]}>{readout}</Text>}
  {onPress && <Icon name="chevron_right" size={16} color={c.ink2} />}
</Pressable>
```

## Accessibility
- One label per row combining all parts: `Comida: faltam 820 quilocalorias e 58 gramas de proteína. Abrir comida.`
- LED state is in the words (`Atenção`, `Alerta`), never colour-only.
- `accessibilityRole="button"` only when it navigates; otherwise `text`.

## Tokens
`c.ink`, `c.ink2`, `c.well`, `c.seam`, `c.food`, `c.back`, `c.alert`, `type.small`, `type.label`, `space.module`.
