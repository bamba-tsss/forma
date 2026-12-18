# Icon System

> Phase: identity | Brand: forma | Generated: 2026-12-18

**Decision: keep Material Symbols Rounded, drop the weight from Medium 500 to Light 300.** One family, one weight, ink by default, colour only when the icon is printed on a coloured knob. Enriches section 4 of [imagery-style.md](./imagery-style.md) (thin line, softened corners, unfilled, labelled) with the exact library, sizes and containers.

---

## 1. Library

| | |
|---|---|
| Family | Material Symbols **Rounded** (Apache 2.0, ships in an open-source repo) |
| Package | `@expo-google-fonts/material-symbols-rounded` (already installed) |
| Imports | `.../300Light` (default) and `.../300Light_Filled` (selected nav only) |
| Renderer | `expo-symbols` `SymbolView` in `src/ui/Icon.tsx` (unchanged API: `name`, `size`, `color`, `fill`) |
| Names | fonts.google.com/icons, style Rounded |

**Why keep it, not switch.**
- **Fit.** Rounded at Light is a thin, geometric line with softened corners: the same "moulded part" edge as the white keys, and its stroke sits next to Hanken Light/Regular without looking heavier than the type. Outlined is too square for rounded keys; Sharp reads technical/cold (Sage without the warmth).
- **No native change.** Lucide or Phosphor (`phosphor-react-native`) need `react-native-svg`, which is not in the current APK. The icon font is a JS asset: the switch ships as an EAS Update.
- **Coverage.** 3,000+ glyphs with pt-BR-neutral metaphors; forks find any icon they need by name.

**Rejected:** Lucide (2 px stroke too heavy next to Hanken Light, needs SVG), Phosphor Light (closest look, but a native dependency for a marginal gain; reconsider only if a future APK adds `react-native-svg` anyway), Outlined/Sharp (corners fight the keys).

## 2. Weight, fill, grade

- **Weight 300 everywhere.** Never mix weights; Medium 500 (today's) is retired.
- **Fill:** outline by default. Filled (`300Light_Filled`) **only** for the selected bottom-nav item and the done key's `check_circle` (done = Filled, pending = outline: a11y C2, state not by colour alone). Not for emphasis.
- **Grade 0, optical size 24** (the static font files fix both; nothing to set). No negative grade: the white ground is light, so no halation to compensate.
- If Light proves faint on the Pixel in gym light, the whole app moves to `400Regular` together (same rule as the type: legibility beats elegance).

## 3. Size system (dp)

| Use | Size | Example |
|---|---|---|
| Inline | 16 | Chevron in a list row, `↳` why line marker, LED-row metadata |
| Default UI | 20 | Icons inside keys with a label, stepper `add` / `remove`, field icons |
| Nav / feature | 24 | Bottom nav, module header icon, icon-only key |
| Hero | 32–40 | Empty states (only when no render exists), large knob legend |

Touch target is never the icon: every tappable icon sits in a key or knob of **≥ 48 dp** (≥ 56 dp on the workout screen). Icon-to-label gap 8 dp; label in Hanken Medium (keys) or Plex Cond Medium caps (codes).

## 4. Containers (icons are printed on objects)

| Container | Shape | Surface | Icon colour | Use |
|---|---|---|---|---|
| **Bare** | none | ground / object | ink 2 (inline), ink (nav) | List chevrons, nav, inline metadata |
| **Key** | rounded square, radius 12, 48–56 dp | object `#F7F7F5`, 1 px highlight top, soft shadow; pressed = sinks | ink | Steppers, edit, close, skip, search |
| **Knob** | circle, 48 / 56 / 64 dp | one function colour | **ink, never white** | Start workout (orange), add meal (yellow), back dial (blue) |
| **Well** | recess, radius 10 | well `#E9E9E6`, inner top shadow | ink 3 | Search field, input prefixes |

```ts
// key (RN), values to be tuned in patterns
{ width: 48, height: 48, borderRadius: 12, backgroundColor: '#F7F7F5',
  borderTopWidth: 1, borderTopColor: '#FFFFFF',
  boxShadow: '0 2px 4px rgba(20,20,22,0.10), 0 1px 1px rgba(20,20,22,0.06)' }
```

No tinted-background containers (colour at low opacity is a surface, and colour is never a surface).

## 5. Colour rules

- **Ink `#141416`** default; **ink 2** for inline/secondary; **ink 3** inside wells. Never lighter than ink 3.
- An icon is coloured **only by its container**: on a function knob it stays ink, the knob carries the colour. A bare icon is never orange, green, yellow, blue or red.
- One exception: a **signal-ink `#B4400F`** inline icon beside a signal-ink text link.
- Red is an LED dot, never a red icon. Destructive actions use an ink icon + `ConfirmButton`.

## 6. Glyph map (replace in the app)

| Meaning | Glyph | Note |
|---|---|---|
| Hoje / Treino / Comida / Corpo (tabs; Coach = sphere) · Perfil key | `today`, `fitness_center`, `restaurant`, `straighten` · `person` | Nav, always with lowercase label; Corpo is a ruler, not a figure (no bodies on display) |
| Coach | **no glyph**: the white sphere | Replaces `sports` (whistle = gym-bro coach) |
| Set done | `check_circle` on the done key | Pending = outline (300Light); done = face `#1A9558` + **Filled** icon, ink |
| Rest / timer | `timer` | |
| Food kcal | `restaurant` | **Remove `local_fire_department`**: flames are banned |
| Up / down trend | `arrow_upward` / `arrow_downward` | Ink; meaning comes from the LED, not the arrow colour |

## 7. Custom SVG (only where Material has no honest glyph)

Weight plate (the Today object; the logo is now the two-arc f in `logo/`), back-check discs, the cycle key-cap row. Spec: 24 × 24 grid, 2 dp padding, stroke 1.5 (matches Light 300 at opsz 24), round caps and joins, corner radius 2, outline only, single colour `currentColor`. Shipped as PNG/vector assets until `react-native-svg` lands in an APK.

**Never:** emoji, text glyphs as icons, mascots, hearts, flames, trophies, medical crosses, duotone, two weights on one screen.

---

## Related

- [Imagery Style](./imagery-style.md)
- [Color System](./color-system.md)
- [Typography](./typography.md)
- [Brand Applications](./brand-applications.md)
