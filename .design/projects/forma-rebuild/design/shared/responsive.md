# Responsive
> Phase: design | Project: forma-rebuild | Brand: forma | Generated: 2026-12-18

Forma is a phone app: Android, portrait only (`app.json orientation: portrait`). "Responsive" here means phone widths, font scale and insets, not tablet or desktop.

## Mobile (the only target)

| Condition | Rule |
|---|---|
| Reference | Pixel 11, 412 × 915 dp: content width 364 (margins 24) |
| Small phone check | 360 dp wide (content 312). Plate hero text block wraps to 2 lines; plate never moves; KeyGroup of 4 routines stays one row (78 dp keys); workout dials row: weight 120 + reps 96 + gap fit in 312 |
| Large font (font scale up to 2.0 / "Largest") | `maxFontSizeMultiplier`: body/heading/small/button/label/nav **2.0**, **hero and timer 2.0, no cap** (the owner, 18 Dec), RestBar time 2.0, data 1.5, stat 1.3; workout title 1.3, workout strip 1.5. **Every fixed height is a `minHeight`**: tab bar 64 (+ inset), StatusRow 56, SetRow 68 / 56, strip rows 56, Sequência row 56, LibraryRow 72, preview row 44, ScreenHeader kicker row 48, Field 48/56, NumberField 56/64; containers `flexGrow`, never clipped. Set rows: value and done key stay on one line; the code (`S2`) moves above the value at > 1.3. Status rows allow 2 lines at ≥ 1.3. KeyGroups wrap (Hoje 2 × 2, stiffness 3 + 2) at > 1.3 or < 380 dp. Test matrix on the Pixel: font scale 1.0 / 1.3 / 2.0 × display size default / largest (Workout SetRow + strip, Hoje status rows, Comida meters, Corpo entry) |
| Display size large | Same as 360 dp check |
| Edge-to-edge | Top: `insets.top + 8` before the header row. Bottom: tab screens pad `24` above the tab bar (tab bar adds `insets.bottom`); stack screens pad `insets.bottom + 24`; the workout screen is a column (ScrollView `flex: 1`, then the strip as a normal sibling that pads `insets.bottom` itself): the viewport ends at the strip, the ScrollView pads a plain 24, and nothing (no key, no focus ring) can ever sit under the strip |
| Workout strip at large text | strip text capped 1.5; above 1.3 the compact stacked layout (rest-bar.md: `1:24 · A SEGUIR` kicker, next name on its own full-width line up to 2 lines, readout under it, FEITO row one line); max height 25 % of the window, beyond it FEITO moves to the Sequência sheet. RestBar `−15 S / PULAR / +15 S` wrap to two rows (`PULAR` full width on top) at scale > 1.5 or width < 360 |
| Gesture bar | Simulate a 24 dp bottom inset in the web preview, final check on the Pixel |
| Keyboard | `KeyboardAvoidingView behavior="padding"` on both platforms: Coach (input bar), Comida (meal field), Perfil (sign-in, goals), Bloco (feedback), Workout (note field, type-in sheet), Corpo (entry fields), Rotina (NumberFields). ScrollViews keep `keyboardShouldPersistTaps="handled"` |
| Short screens (< 760 dp tall) | Workout: hero number drops to `type.stat` (50) when `height < 760`, so the active set row and done key stay above the strip |
| Hero overflow (hero grows to 2.0, no cap) | Workout: measure the hero line. (1) Wider than the content width → ` KG × 12` drops to its own line (`type.data`). (2) The number alone still wider (e.g. `102,5` at scale ≥ ≈ 1.5, `72,5` at ≈ 1.7 on 364 dp) → drawn at the largest size that fits the width, never below `type.stat`: the screen is the limit, not a cap. (3) The hero takes the height it needs and pushes the set module down; the active row always prints the weight and scroll-follow keeps it visible. Test matrix adds: Workout single and bi-set at 2.0 + display size Largest, `102,5 KG × 12` |

## Tablet
Not designed (out of scope). If it runs on one, content keeps a max width of 412 dp centred on the ground; tab bar full width.

## Desktop / web preview
Only for checking (`npx expo start --web`, ports 8100/8101). Render inside a 412 dp column. Known differences: no `boxShadow inset` differences (supported), Chrome's focus box hidden by the web-only rule in `_layout.tsx` (kit draws its own 2 dp ink ring), no notifications, no media-stream chime, `mixBlendMode`/`filter` on photos may differ from the phone: judge PhotoWell on the Pixel.

## Breakpoint table

| Block | 360 dp | 412 dp (target) |
|---|---|---|
| Plate hero | text block 150 wide, plate still 330; its `right` offset is capped so the text never overlaps the rim ticks (also at font scale > 1.3) | text block 180 |
| Routine KeyGroup | 4 keys × 72 | 4 keys × 84 |
| Workout dials row | 120 + 96, `space-around` | same, more air |
| Comida day nav | ‹ date › fits | same |
| Status row readout | truncates the line first, readout never truncates | — |
