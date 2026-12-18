# Logo Directions
> Phase: identity | Brand: forma | Generated: 2026-12-18 | Enriched: 2026-12-18 (`/gsp-logo --enrich`)

**Visual language (binding, the owner 18 Dec): direction D, "white objects on white".** The logo follows it: a white object, lit like hardware, sitting on a white ground, with one small coloured part. No letter-in-a-circle, no gradient badge, no glow. The old amber "C" weight-plate icon is retired.

**Shared wordmark (all three directions):** `forma`, lowercase, Hanken Grotesk Light, tracking tightened slightly, ink on white. Lowercase because the strategy sets lowercase for the wordmark and nav (voice-and-tone, "Case"), and because a quiet lowercase name next to a precise object is exactly how TE signs its products. Never `FORMA`, never "Forma App". The plain descriptor travels with it in outward contexts: `forma · instrumento de treino` (app) / *forma, a training instrument for one body* (GitHub).

**Strategic filter every direction must pass** (from positioning.md, "risk of the bold play"):
1. It carries **one training cue**, so the home-screen glyph is not read as an audio tool.
2. It expresses **"tuned to one body, and you hold the screwdriver"**: something set, adjustable, made.
3. It stays **white-on-white with one colour dose**: the colour is a part you would press or turn, never the whole mark.

**Tokens used below** (from color-system.md): ground `#F2F2F0`, object `#F7F7F5`, highlight `#FFFFFF`, well `#E9E9E6`, seam `#DCDCD8`, ink `#141416`, signal orange `#FF5A1F`. Light: one source, top, slightly left (azimuth 315°, elevation ~55°).

---

## Final mark: the two-arc f (the owner, 18 Dec) · replaces Direction A

The owner found the plate too generic and drew a new symbol: a lowercase **f built from one form, a quarter circle, used twice**, around the plate's orange knob. Claude made their construction exact (version **C**). Files, previews and the generator: [`logo/`](./logo/index.html), drawn by [`logo/build_symbol.py`](./logo/build_symbol.py), so nothing is placed by eye.

**Construction** (unit r = arc radius, to the middle of the stroke; knob centre = origin):

| Part | Rule | × r |
|---|---|---|
| Arc | quarter circle, square ends | 1 |
| Stroke | a third of r | 0.333 |
| Hook | centred on the knob, from 9 o'clock to 12 | |
| Stem + crossbar | the hook moved down by exactly r; its end is centred on the knob and drawn over it (half its stroke "enters" the hook) | |
| Disc | centred on the knob, edge through the stem's outer bottom corner | 1.537 |
| Gap | hook → disc edge = knob → hook | 0.370 |
| Knob | what the equal gaps leave; knob : gap = 5 : 4 | 0.463 |
| One-colour cut | where the stem crosses the knob, a gap of a third of the stroke | 0.111 |

Rejected on the way (see `identity/logo-*.html`): the Rim f (one f stroke with the knob as hub), A (knob radius = stroke, 0.427 r) and B (stroke r/2, the arcs lock in a 3-4-5 triangle: too heavy). A knob exactly equal to the gap needs a stroke of 2/3 r, heavier than B, hence 5 : 4.

**Colour:** the knob is the only colour (signal orange). Arcs: ink on light grounds, object white `#F7F7F5` on dark. One colour (themed icon, notifications, print): all ink or all white, knob cut free of the stem. A fork recolours the knob; the arcs stay.

**Versions:** symbol (no disc) for lockups and documents; badge (object-white disc) as the app icon; reversed and badge-dark for dark grounds; mono ink / mono white.

**Lockup:** symbol left of the wordmark, wordmark rules above unchanged. The symbol stands about a third taller than the wordmark's tall letters.

**App icon (next APK):** `logo/android-icon-foreground.png`, `-background.png` (`#F7F7F5`), `-monochrome.png`, plus `icon.png`, `splash-icon.png`, `favicon.png`, 1024 px. The disc = the 66 dp safe circle, so on a round launcher the launcher's own circle plays the disc. In `app.json`, `adaptiveIcon.backgroundColor` must change from `#0A0A0F` to `#F7F7F5`. The mark sits left of centre in the icon because the disc is centred on the knob; that is the rule, check it on the Pixel.

**Clear space:** one gap outside the disc. **Smallest:** 16 px (the stroke gets thin there; never smaller).

**Don't:** rotate or mirror it; colour the arcs or blacken the knob; change the stroke, knob or gaps by eye; draw the knob over the stem; set the wordmark in caps, Plex or orange.

The white plate stays as the **Today hero object** (its hub is the COMEÇAR key, see `patterns/components/plate-hero.md`); it is no longer the logo.

---

## Shared wordmark: construction

- **Font:** Hanken Grotesk Light 300, static file. Tracking **−10/1000 em** (−1%). Kerning on; check the `fo` and `rm` pairs by eye at 96 pt, adjust `r`–`m` by at most +10 if the join clogs.
- **The `a`:** Hanken's default is double-storey. If a stylistic set (`ss01`/`salt`) gives a single-storey `a`, use it; if not, keep the double-storey. **Never draw a custom `a`**: a fork must be able to rebuild the wordmark by typing it.
- **Weight floor:** Light is not used under 20 sp (typography.md). Below 20 sp the wordmark switches to **Hanken Grotesk Regular**, same tracking. Absolute minimum 14 sp.
- **Colour:** ink `#141416` only. Never orange, never grey, never outlined.
- **Clear space:** the height of the `f` ascender on all sides.
- **Descriptor:** `forma · instrumento de treino` in Hanken Regular at 40% of the wordmark size, ink 2 `#55555A`, on the same baseline after one word-space, or stacked below at a gap of one x-height.

---

## Direction A: "Tuned plate" (superseded 18 Dec by the two-arc f above)

**Concept.** A white weight plate seen front-on, rendered in the same white as the ground: a raised outer rim, a shallow recessed face, a centre hub. The hub is a **signal-orange knob** with a single ink indicator notch, turned a few degrees off vertical, as if someone has just set it. The plate is lifting; the knob is tuning. Read together: *a training load, tuned by hand.*

**Strategic rationale.**
- *Creator (70%):* the mark is an object that was made and can be adjusted. The off-vertical notch is the screwdriver moment: a setting chosen by its owner, not a default.
- *Sage (30%):* the notch is a readout. It points at a value, like every number in the app points at a reason.
- *Positioning:* the plate is the one training cue the positioning demands; the knob is what moves it out of the logbook category into "instrument". Hevy and Strong use flat glyphs on blue; a white physical plate with an orange knob owns new ground.
- *Personality "precise, playful, industrial":* precise (the notch), playful (a knob where you expect a hole), industrial (the rim, the machined hub).
- *Distinct from the old icon:* no letter, no amber, no dark slate. The plate is a lit object, not a glyph.

**Mark type:** symbol (rendered object) + separate wordmark; combination lockup.

### Construction geometry

Built on concentric circles from one centre. Unit: **R = plate radius** (the mark height is 2R; all ratios below hold at every size).

| Part | Radius / size | Relationship | Material |
|---|---|---|---|
| Plate outer edge | 1.00 R | Defines the mark | Object `#F7F7F5` |
| Rim (raised band) | 1.00 → 0.82 R | Rim width 0.18 R, about the knob's radius minus a hair, so rim and hub feel related | Object, highlight on the top-left bevel |
| Face (recessed) | 0.82 → 0.36 R | Sunk 0.04 R below the rim; a soft inner shadow on the top edge of the step | Object, a touch darker toward the well |
| Collar (seam ring) | 0.36 R | One seam line `#DCDCD8`, the machined groove around the hub | Seam |
| Knob | 0.28 R (diameter 0.56 R) | Knob diameter = **clear-space unit** for the whole system | Signal orange `#FF5A1F`, matte, soft top-left highlight |
| Notch | width 0.05 R (≈ 0.18 × knob r); runs from 0.25 to 0.85 of knob r | A rounded-end slot; **30° clockwise from 12 o'clock** (1 o'clock) | Ink `#141416` |

- **Ratios to remember:** rim : face : hub ≈ 0.18 : 0.46 : 0.36. The knob is just over a quarter of the plate's diameter: big enough to be the first thing seen at 48 dp, small enough that the plate stays the object.
- **Angle:** exactly 30°. Not 15° (reads as an error), not 45° (reads as "half"). The notch never animates in the static mark; in the app it may turn to show progress (a motion idea, not a logo rule).
- **Light rig (render):** key light top-left (315°, ~55° elevation), large soft source; fill at 20% from the right; no rim light. Contact shadow: ink `#141416`, ellipse 0.9 R wide under the plate, offset +0.06 R down, +0.02 R right, blur 0.12 R, opacity 18–22%. One rig for the icon, the Today hero, the splash and the README hero (model once, Blender, own CC0 geometry).
- **Edge definition:** on ground white the plate is separated only by light, so every version keeps a **seam-colour edge** (`#DCDCD8`, 1 dp at icon size, 0.01 R in renders) on the lower-right half of the outer edge. Without it the plate dissolves on light home screens.

Construction sketch (flat, master grid 100 × 100, R = 50; renders follow the same circles):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">
  <rect width="100" height="100" fill="#F2F2F0"/>
  <!-- contact shadow -->
  <ellipse cx="51" cy="53" rx="45" ry="45" fill="#141416" opacity="0.10"/>
  <!-- plate + rim -->
  <circle cx="50" cy="50" r="50" fill="#F7F7F5" stroke="#DCDCD8" stroke-width="0.6"/>
  <!-- recessed face (rim inner edge at 0.82R) -->
  <circle cx="50" cy="50" r="41" fill="#F1F1EF" stroke="#DCDCD8" stroke-width="0.5"/>
  <!-- collar groove at 0.36R -->
  <circle cx="50" cy="50" r="18" fill="none" stroke="#DCDCD8" stroke-width="0.6"/>
  <!-- knob 0.28R -->
  <circle cx="50" cy="50" r="14" fill="#FF5A1F"/>
  <!-- notch: 0.05R wide, 0.25 to 0.85 of knob r, rotated 30deg -->
  <rect x="48.75" y="38" width="2.5" height="8.5" rx="1.25" fill="#141416" transform="rotate(30 50 50)"/>
  <!-- construction guides (not part of the mark) -->
  <g fill="none" stroke="#2E7CF6" stroke-width="0.2" stroke-dasharray="1 1">
    <line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/>
    <line x1="50" y1="50" x2="75" y2="6.7"/>
  </g>
</svg>
```

### Variations

| Variation | Spec | Use |
|---|---|---|
| **Primary (rendered icon)** | Full render with the rig above, on ground `#F2F2F0` | App icon (adaptive foreground), splash, Today hero, README hero, ≥ 64 px |
| **Lockup (horizontal)** | Icon height H. Wordmark x-height = knob diameter (0.28 H); x-height band **centred on the knob's centre line** (refines the earlier "baseline on the knob centre", which sat the word too high). Gap icon → `f` = 0.28 H. Total width ≈ 2.9 H | README header, GitHub social card, portfolio |
| **Lockup (stacked)** | Wordmark centred under the icon, gap 0.28 H, x-height 0.22 H; tagline *Train the body you have.* in Hanken Regular at 0.5 × wordmark size, gap one x-height | Splash, about screen, square social posts |
| **Flat icon** | No render. Disc `#F7F7F5` + 1-unit seam edge, rim line at 0.82 R in seam, **no collar line**, knob and notch as master. Contact shadow becomes a single flat crescent (ink 8%) offset +0.04 R down | 24–63 px, favicon 32, in-app "about", legacy launcher icon |
| **Micro (16–23 px)** | Disc + seam edge + knob scaled up to **0.36 R**; **notch dropped** (it would be < 1 px) | 16 px favicon, browser tab |
| **Wordmark only** | Shared wordmark | Inside the app (headers), text contexts, where the icon is already present |
| **Monochrome (ink)** | Line drawing, one stroke weight = 0.06 R: outer circle, rim circle at 0.82 R, solid knob disc with the notch cut out as a gap | Print, engraving, single-colour docs |
| **Themed Android icon** | Monochrome layer, see Android spec below | Android 13+ themed icons |
| **Notification icon** | Solid alpha silhouette, see Android spec | Status bar |
| **Reversed** | **There is no reversed plate.** On a dark surface (GitHub dark mode, a dark slide) place the flat icon on a ground-white rounded tile (corner 0.22 × tile), or use the monochrome version in `#F7F7F5`. Never invert the render | Dark contexts that Forma does not control |
| **Fork accent** | Only the knob colour changes, to the fork's accent token. Plate, notch, angle stay | Forks (brand-platform value "Yours to open") |

### Android app icon (next APK; replaces `assets/icon.png` and the adaptive set)

Android adaptive icons are **two 108 × 108 dp layers**; the launcher masks them (circle, squircle, rounded square) and may move them up to 18 dp per side for parallax. Only the **centre 66 dp circle** is guaranteed visible; the 72 dp centre area is visible on most masks.

**Layer map (108 dp canvas, centre 54/54):**

| Layer | Content | Size on canvas |
|---|---|---|
| **Background** (`backgroundColor` or `backgroundImage`) | Flat ground `#F2F2F0`, full bleed 108 × 108. Optional: a very soft top-left → bottom-right light falloff (`#F5F5F3` → `#EEEEEC`) as a 1024 px PNG; never a pattern | 108 dp full |
| **Foreground** (`foregroundImage`, transparent PNG) | The rendered plate + its contact shadow | Plate **diameter 60 dp** (R = 30). Plate + shadow stay inside the 66 dp safe circle (shadow reaches ~64 dp). Knob 16.8 dp, collar 21.6 dp, rim inner 49.2 dp |
| **Monochrome** (`monochromeImage`, alpha only) | Line version: outer ring + knob disc with the notch as a gap; Android tints it from the wallpaper | Same geometry; stroke **2.5 dp** (thicker than the master's 0.06 R = 1.8 dp, so it survives tinting at 48 dp) |

**Icon-size adjustments to the master** (because 48 dp is small): notch width raised to **2.5 dp on the canvas** (≥ 1.1 dp on screen at 48 dp), seam edge 1 dp, collar line dropped in the foreground (it merges with the knob edge below ~64 px; the render's shading alone suggests the collar).

**Export:** foreground, background and monochrome as **1024 × 1024 px PNG** (Expo resizes per density; 108 dp = 432 px at xxxhdpi, so 1024 is ample). In `app.json`: `android.adaptiveIcon.foregroundImage`, `.backgroundColor: "#F2F2F0"` (or `.backgroundImage`), `.monochromeImage`. `icon` (legacy / iOS / web) = the **flat icon** on ground, 1024 px, full-bleed square (no pre-rounded corners). Splash: the rendered plate at 200 dp on `#F2F2F0`. Notification colour stays signal orange `#FF5A1F`. All native: only the next APK shows them (EAS Update cannot change icons).

Adaptive foreground and monochrome sketches (108 dp canvas; the dashed circle is the 66 dp safe zone, not part of the art):

```svg
<!-- foreground layer (flat stand-in for the render) -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="432" height="432">
  <circle cx="54" cy="54" r="33" fill="none" stroke="#2E7CF6" stroke-width="0.3" stroke-dasharray="1.5 1.5"/>
  <ellipse cx="55" cy="56.5" rx="28" ry="28" fill="#141416" opacity="0.18" filter="blur(2px)"/>
  <circle cx="54" cy="54" r="30" fill="#F7F7F5" stroke="#DCDCD8" stroke-width="1"/>
  <circle cx="54" cy="54" r="24.6" fill="#F1F1EF" stroke="#DCDCD8" stroke-width="0.8"/>
  <circle cx="54" cy="54" r="8.4" fill="#FF5A1F"/>
  <rect x="52.75" y="46.8" width="2.5" height="5.2" rx="1.25" fill="#141416" transform="rotate(30 54 54)"/>
</svg>

<!-- monochrome layer (alpha only; the notch is a gap in the knob) -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="432" height="432">
  <mask id="notch"><rect width="108" height="108" fill="#fff"/>
    <rect x="52.5" y="46" width="3" height="6.5" rx="1.5" fill="#000" transform="rotate(30 54 54)"/></mask>
  <circle cx="54" cy="54" r="28.75" fill="none" stroke="#000" stroke-width="2.5"/>
  <circle cx="54" cy="54" r="22" fill="none" stroke="#000" stroke-width="1.5" opacity="0.6"/>
  <circle cx="54" cy="54" r="9" fill="#000" mask="url(#notch)"/>
</svg>
```

**Notification icon (24 dp, white on transparent, alpha only):** ring of outer diameter 20 dp, stroke 2 dp; centre disc 8 dp with the notch as a 1.5 dp gap at 30°. No rim, no shading. Android tints it orange via the notification colour.

**How it reads at 48 dp** (launcher size on the Pixel; check on the phone, not the web preview):
- The plate is ~26.7 dp across, the knob ~7.5 dp, the notch ~1.1 × 2.3 dp. **First read: an orange dot centred on a light disc; second read: a plate (rim ring + shadow); third: the notch's direction.** The notch is a detail for people who look, which is right: the training cue (plate) and the colour (knob) must carry it alone.
- Risk: a light icon on a light wallpaper. The seam edge, the contact shadow at ≥ 18% and the orange knob keep it findable; verify with a squint test (blur 2 px) and a greyscale screenshot: the knob must stay the strongest contrast point. Orange on `#F7F7F5` is about 2.9 : 1, just under the 3 : 1 used for UI graphics (a launcher icon is not held to it, and the ink notch adds contrast), so never lighten the orange.
- Themed (monochrome) at 48 dp: ring + solid dot with a slit. Reads as "a plate with a hub", not a power button, because of the rim ring; if it reads as a power symbol in testing, thicken the outer ring to 3 dp before changing anything else.
- Masks: the circle mask shows roughly the centre 72 dp, so the 60 dp plate keeps ~6 dp of ground around it on every mask. Squircle and rounded square show more ground; the plate stays centred, never scaled to fill.

### Usage rules

- **Clear space:** one knob diameter (**0.28 × mark height**) on all sides of the icon; for lockups, measured from the plate edge and from the wordmark's outer letters.
- **Minimum size:** rendered icon ≥ 64 px; flat icon 24–63 px; micro (no notch) 16–23 px; nothing below 16 px. Horizontal lockup ≥ 120 px wide (icon ≥ 41 px, flat); wordmark ≥ 14 sp (Regular under 20 sp).
- The knob is the only colour. Signal orange in the canonical mark; a fork may recolour it with its own accent token.
- The notch always points up-and-right, 30° (about 1 o'clock): "set, and moving forward".
- Always on ground white or a photo-free white surface.

**Don'ts (specific):**
- Don't point the notch at 12, 3, or anywhere below the horizontal; don't add a second notch or tick marks around the rim (it becomes a dial or a clock).
- Don't colour the plate, rim or face (no orange plate, no grey plate, no "metal" plate). Don't make the knob any colour other than the accent token, and never white.
- Don't add a letter, a barbell, a flame, a tick, a number (`20 KG`) or a hole through the knob.
- Don't place the render on dark, on a gradient, on a photo, or add a drop shadow, glow or outer stroke on top of the render.
- Don't use the render below 64 px, and don't scale the master's thin notch and collar down to 48 dp: use the icon-size adjustments.
- Don't fill the adaptive canvas with the plate (plate edge past the 66 dp circle gets clipped by circular masks).
- Don't stretch, tilt into perspective, or show the plate at an angle in the logo. Angled plates belong to imagery (imagery-style.md), never to the mark.
- Don't set the wordmark in caps, in Plex Condensed, in orange, or closer to the icon than 0.28 H.

---

## Direction B: "Legend key"

**Concept.** A raised white square key, like one key lifted out of a TE keypad, with a lowercase `f` printed on its face as a key legend (Hanken Grotesk Light) and a small orange LED dot in its top-right corner. The app is a single key you press to start training.

**Strategic rationale.** Strongest link to the TE keypad and to the "keys and modules" UI language: the icon literally is the app's primary component. The lowercase `f` echoes the wordmark. The LED says "on, ready". *Creator:* a made object; *Sage:* a labelled control.
**Weakness.** No training cue: on a home screen it reads as a synth or a keyboard app, the exact risk positioning.md flags. It also leans on a letter, which TE itself rarely does. Usable as a secondary mark (README section headers, splash detail), not as the app icon.

**Mark type:** symbol with a letter legend (lettermark on an object).
**Construction.** Key = square of side K, corner radius **0.18 K** (must equal the app's key radius ratio so icon and UI are one set). Raised 0.06 K: top-left highlight bevel, contact shadow as Direction A's rig. Legend `f`: Hanken Light, cap height ≈ 0.42 K, optical centre at (0.45 K, 0.55 K) (slightly low-left, like a printed legend). LED: diameter **0.10 K**, centre at (0.80 K, 0.20 K), orange `#FF5A1F` with a 0.02 K highlight.
**Variations.** Primary: rendered key. Flat: rounded-square outline (seam, 0.03 K) + `f` + orange dot. Monochrome: outline + `f` + dot as ring. Reversed: none (same rule as A). Wordmark: shared.
**Clear space / minimum.** Clear space = 3 × LED diameter (0.30 K). Rendered ≥ 48 px; flat ≥ 32 px (the legend fills in below).
**Don'ts.** No uppercase `F`; legend never orange; no second LED; no icon instead of the `f`; never used as the launcher icon.

---

## Direction C: "Knob o" (wordmark-led)

**Concept.** The wordmark carries the object. In `forma`, the `o` is replaced by a small knob seen from above: a white disc with a soft shadow and an orange indicator notch. The icon is that knob alone, enlarged on a white key.

**Strategic rationale.** The most typographic option: the name is the instrument, the `o` is the control you turn. Fits "you hold the screwdriver" and the README/GitHub world, where the wordmark is seen more than the icon. *Sage:* the notch as a pointer. *Creator:* the name has been modified, the way a fork modifies the app.
**Weakness.** A knob from above is a weak training cue (it can read as a dial or a volume control). Putting colour inside the wordmark also spends the colour dose on the name instead of on an action. And a custom letter swap fails at small sizes.

**Mark type:** wordmark with a letter swap.
**Construction.** Knob diameter = **1.05 × the x-height** (overshoots like a round letter), sitting on the baseline with the `o`'s overshoot. Sidebearings = the `o`'s own sidebearings in Hanken Light. Knob: object white disc, seam edge, notch in **orange** (here the colour is the notch, not the knob, so the name stays mostly white), 30°, width 0.08 × knob diameter.
**Variations.** Primary: `f[knob]rma`. Icon: knob on a white key (Direction B's key geometry, no legend). Monochrome: knob as ring + notch. Small sizes: plain `forma` (swap dropped under 20 sp). Reversed: none.
**Clear space / minimum.** Clear space = x-height. Knob-o version ≥ 20 sp (≈ 28 px).
**Don'ts.** Never in running UI or body text; never swap any other letter; never animate the notch inside the name.

---

## Recommendation

**Superseded 18 Dec: the mark is the two-arc f (top of this file).** The text below was the recommendation before that.

**Direction A, "Tuned plate", with the shared lowercase wordmark.** It is the only direction that passes all three filters: a real training cue (plate), the tuning idea (knob with a set notch), and white-on-white with a single orange part. It also becomes the app's hero object (the white plate on the Today screen, see imagery-style.md), so the icon, the first screen and the README hero are the same object: the brand is one thing you can hold.

Keep B's LED dot and key legend as UI vocabulary, and C's knob-o as an optional README flourish, not as marks.

**Production checklist (A):** model the plate once (Blender, CC0/own geometry) with the rig above → render foreground 1024 px (transparent) and the hero → draw flat, micro, monochrome and notification from the same circles → check at 16, 24, 32, 48 px and on the Pixel launcher (circle mask, light and dark wallpaper, themed icons on) → ship with the next APK.

---

## Related
- [color-system.md](./color-system.md)
- [typography.md](./typography.md)
- [imagery-style.md](./imagery-style.md)
- [brand-applications.md](./brand-applications.md)
