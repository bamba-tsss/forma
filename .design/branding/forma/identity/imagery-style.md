# Imagery Style
> Phase: identity | Brand: forma | Generated: 2026-12-18 | Enriched: 2026-12-18 (`/gsp-visuals --imagery --enrich`)

**One rule: objects, not people.** Forma's imagery is white training objects rendered in the same white as the screen, lit like product photography of hardware (teenage.engineering: clean, but fun; white on white, colour appears without breaking the calm). No athletes, no stock photos, no bodies on display. Diagrams stay a secondary layer.

Traces to strategy: *Creator* (made objects you could hold), *Sage* (exact, calm, nothing decorative), *positioning* (the training cue is always visible: plate, dumbbell, kettlebell), *never gym-bro, clinical, gamified or SaaS-dark* (no sweat, no muscles, no hospital, no trophies, no glowing dashboard).

**Target:** React Native 0.88 / Expo SDK 58, new architecture, Android first (Pixel 11, ~412 × 915 dp, density ≈ 2.6 → loads `@3x`). Everything below is plain RN style props: `boxShadow`, `backgroundImage`, `filter`, `mixBlendMode`. No blur, no Skia, no runtime 3D.

---

## 1. The shared light (one rule for renders and UI)

One key light **from the top, slightly left** (about 15° left of vertical in screen space). So every shadow, rendered or drawn, falls **down and a little right**: `offsetX ≈ offsetY / 4`. Raised = white highlight on the top edge + soft shadow below. Pressed = shadow shrinks, object moves 1 dp down. Sunken = darker well, faint inner shadow at the top edge. Shadow colour is ink `#141416` at low opacity, never grey-blue or brown.

## 2. Hero objects (pre-rendered 3D)

**Style.** Matte white plastic / powder coat, albedo = object white `#F7F7F5`, so objects look moulded out of the screen. Highlight on top bevels, no shiny specular, no reflections, no environment, no visible floor line.

**Colour.** Entirely white **except at most one small part** in its function colour, and only if that part means something. Many objects carry no colour.

**Composition.** One object, three-quarter view from slightly above (an object on a table), centred or slightly off-axis, generous white around it. On Today the plate may bleed off the right edge.

| Where | Object | Coloured part | Size in UI (dp) |
|---|---|---|---|
| Today hero, splash, README | Weight plate with knob hub | Orange knob `#FF5A1F` | 280 × 280, bleeds ~25% off the right |
| App icon | Same plate, centred | Orange knob | adaptive foreground, see §6 |
| Workout / routine header | Dumbbell or barbell end with collar | None, or orange collar on "start" | 160 × 160 |
| Food | White bowl, one yellow element in it | Yellow `#FFC21A` | 160 × 160 |
| Back check | Three stacked soft white discs (abstract, never anatomical) | Blue dot `#2E7CF6` on top disc | 120 × 120 |
| Empty states, block proposal | Kettlebell, a single white key, a block of modules | None | 120 × 120 |
| Coach | White sphere, warm-to-cool inner light | Inner tint only | built in code, §5 |

Food and back-check objects must stay abstract enough not to read as a recipe app or a medical model: check them at their real size on the phone.

## 3. Producing the renders for free (Blender 4.x, Cycles)

One shared scene file for every object (commit it, e.g. `design/renders/forma-objects.blend`, under the project licence), so all renders match and forks can add their own objects.

**Modelling.** Primitives, no downloaded models needed: the plate is a lathe (Screw modifier) of a profile; dumbbell from cylinders; kettlebell from a sphere + torus. Bevel modifier on every object (width ≈ 2% of object size, 3 segments, harden normals) so the top edges catch a highlight like a moulded part. Shade Auto Smooth.

**Materials (Principled BSDF, enter hex in the sRGB hex field).**
- White: base `#F7F7F5`, roughness 0.55, specular IOR level 0.3, subsurface weight 0.03 (soft plastic), coat 0.
- Coloured part: base = the function colour hex, roughness 0.45, same specular. One per object.

**Camera.** Perspective, focal length 85 mm (product lens, little distortion). Elevation ~28° above the object's centre, azimuth ~35° (three-quarter). Frame so the object fills ~70% of the square canvas, shadow included.

**Lighting rig (gives the §1 light).**
- Key: Area light, square, size 3 m, power ~500 W, placed **behind the object (away from camera), slightly left and high** (e.g. camera at `(0, −6, 3.2)`, light at `(−1.5, 2.5, 5)`, pointed at the object). Its shadow falls toward the camera and a little right = down-right on screen, matching the UI.
- Fill: World colour `#F2F2F0` (the ground white), strength ~0.8. It lifts front faces and sets shadow density: higher strength = lighter shadow.
- No rim light, no HDRI, no coloured lights.

**Ground.** A large plane under the object with *Object › Visibility › Shadow Catcher* on. *Render › Film › Transparent* on. The PNG then holds the object plus its own soft contact and cast shadow as alpha, and no floor.

**Render settings.** Cycles, 256 samples, denoise (OpenImageDenoise), filter 1.5 px. *Colour Management › View Transform: Standard* (not AgX/Filmic, which grey the whites), Look: None, Exposure tuned once (see calibration). Output: PNG, RGBA, 8-bit, square canvas at **4×** the dp size (e.g. plate 1120 × 1120), then downscale for crisp edges.

**Calibration (once, with a test cube).** Composite the render over `#F2F2F0` and eyedrop: lit top face ≈ `#FCFCFA`–`#FFFFFF`, front faces ≈ `#F0F0EE`–`#F5F5F3`, darkest contact shadow ≈ `#D9D9D6`, cast shadow ≤ `#E6E6E3`. Adjust exposure (whites) and world strength (shadow) until it matches; then never touch the rig again.

**Export.** From the 4× PNG make `@3x` and `@2x` (and `@1x` for completeness) by area-downscaling (ImageMagick `magick in.png -filter Lanczos -resize 75% out@3x.png`), then WebP with alpha (`cwebp -q 90 -alpha_q 100 -exact`). Name `assets/objects/plate.webp`, `plate@2x.webp`, `plate@3x.webp`; `require('../assets/objects/plate.webp')` picks the density. Show with `expo-image` (`contentFit="contain"`), never with a border, background or extra shadow: **the shadow is baked in**.

**Spline (alternative).** Fine for quick drafts in the browser (free plan; check its export limits and watermark at the time). Use the same light direction and white values, but Blender stays the source of truth because the scene file can live in the repo and anyone can re-render.

### How the baked shadow matches the UI shadow
- Same direction: the rig's cast shadow falls down-right at about the UI's `offsetX = offsetY/4` angle.
- Same colour family: Blender's shadow is neutral black alpha; over `#F2F2F0` it reads the same as the UI's `rgba(20,20,22,α)`.
- Same strength: the render's darkest contact shadow (≈ 12% darker than ground) equals the UI `raised` token's near shadow; the cast part fades like the token's far shadow.
- Check side by side in the web preview: a 160 dp render next to a raised key on the ground white; the two shadows should look like one light.

## 4. UI depth recipes (the same light in code)

Shadow and highlight strings for RN `boxShadow` (new architecture; inset shadows render on Android 10+, fine on the Pixel). Put them in `theme.ts` as tokens.

```ts
export const depth = {
  // Module (card): object white, rounded 20
  raised: 'inset 0 1px 0 #FFFFFF, 1px 2px 4px rgba(20,20,22,0.06), 4px 14px 24px -8px rgba(20,20,22,0.12)',
  // Key (button): smaller, a bit crisper; radius 14
  key: 'inset 0 1px 0 #FFFFFF, 1px 2px 3px rgba(20,20,22,0.10), 2px 8px 14px -6px rgba(20,20,22,0.14)',
  // Key while pressed: shadow nearly gone, add transform translateY: 1
  keyDown: 'inset 0 1px 0 rgba(255,255,255,0.6), 0px 1px 1px rgba(20,20,22,0.10)',
  // Well (inputs, meter tracks, photo windows): background #E9E9E6
  well: 'inset 0 2px 3px rgba(20,20,22,0.08), inset 0 -1px 0 rgba(255,255,255,0.7)',
};
```

**Knobs (round keys: start, food, back dial).** A radial face gradient gives the dome; colour knobs use the same recipe on their colour.

```ts
// white knob
{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#F7F7F5', boxShadow: depth.key,
  backgroundImage: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #F7F7F5 45%, #ECECE9 100%)' }
// signal orange knob (ink legend on it, never white)
backgroundImage: 'radial-gradient(circle at 35% 30%, #FF8A5C 0%, #FF5A1F 50%, #E64A12 100%)'
```

Gradient stops are pure functions of light: lighter toward the top-left, darker toward the bottom-right. The same pattern goes for green, yellow and blue knobs (≈ +18% lightness / base / −8%).

**LEDs.** 8 dp dot, `backgroundColor` = function colour, `boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.5)'`. Caution = ring only (`borderWidth: 2`, transparent fill). No outer glow.

## 5. The coach sphere (built in code, it moves)

The only object not pre-rendered, because it turns while the coach thinks. Three stacked layers in a square `View` (`borderRadius: size/2`, `overflow: 'hidden'`, `boxShadow: depth.raised`):

1. Base: `backgroundColor: '#F7F7F5'`.
2. Inner light (an `Animated.View`, absolute fill, rotates 360° every 4 s while `busy`, `Easing.linear`, native driver):
   `backgroundImage: 'radial-gradient(circle at 30% 30%, #FFD9C7 0%, rgba(255,217,199,0) 55%), radial-gradient(circle at 75% 75%, #E4E3F2 0%, rgba(228,227,242,0) 60%)'`, `opacity: 0.7`.
3. Fixed specular on top (does not rotate, so the light stays top-left): `backgroundImage: 'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 28%)'`.

Sizes: 32 dp (coach card on Today), 48 dp (Coach header), 96 dp (empty coach). Rotation eases in/out over 500/350 ms when `busy` changes (existing motion tokens). No scale pulse, no glow outside the sphere. The sphere must still read white: if it looks peach, lower layer 2's opacity. A Blender render of the same sphere (same rig, emission-free, tint added as a faint inner gradient in compositing) is used only for README/marketing.

## 6. App icon and splash

- **Adaptive icon:** foreground = the plate render on transparent, 432 × 432 px (108 dp @4x), object inside the central 66 dp safe zone (≈ 264 px circle); background = solid `#F2F2F0`; monochrome = flat ink silhouette of the plate. Shadow baked in, kept short so it isn't clipped by the mask.
- **Splash:** `expo-splash-screen` image = the plate render (no shadow crop), `imageWidth: 200`, `backgroundColor: '#F2F2F0'`. Notification colour becomes `#FF5A1F`. Native: only the next APK shows them.

## 7. Diagrams (secondary layer)

Manual-style line drawings, like TE's manuals, for explaining how something works: onboarding, README "how it works", a block proposal, a lifter silhouette with cue callouts. Thin ink lines (1.5 dp at display size), one signal-ink `#B4400F` callout, captions in IBM Plex Sans Condensed caps (`FIG. 1 · CICLO`). Flat, never shaded. Delivered as transparent PNG/WebP `@2x/@3x` (the app has no `react-native-svg`; add it only if diagrams need to animate). The renders are the objects; diagrams are the manual next to them.

## 8. Exercise library photos (free-exercise-db)

Real photos can't join the white world, so they are **contained in a well**:

```tsx
<View style={{ aspectRatio: 3 / 2, borderRadius: 14, overflow: 'hidden', backgroundColor: '#E9E9E6' }}>
  <Image source={uri} contentFit="contain" transition={150}
    style={{ flex: 1, filter: 'saturate(0.2) contrast(1.05)', mixBlendMode: 'multiply' }} />
  <View pointerEvents="none" style={{ ...StyleSheet.absoluteFillObject, borderRadius: 14, boxShadow: depth.well }} />
</View>
```

- `multiply` lets the photos' white studio backgrounds melt into the well colour; `saturate(0.2)` pulls them toward the white world. Both are Android new-arch props: confirm on the Pixel; if either fails, keep the photo small and framed as is.
- The inset shadow sits on an overlay `View`, because an inset shadow paints under children.
- Caption under the well: `FIG. · Romanian Deadlift` (label in Plex Cond caps, name in Hanken).
- Never full-bleed, never on Today, never larger than the screen width minus margins.

## 9. Textures, gradients, loading

- **Texture: none.** No grain, no noise, no halftone, no grid paper. The material is smooth plastic; depth comes only from light (§4).
- **Gradients:** radial only, and only as light on an object (knob domes, the coach sphere). No background gradients, no linear washes; the current amber `orb` behind screens goes.
- **Loading:** renders are bundled, so they never load. Remote exercise photos show the empty well (its own colour is the placeholder), then a 150 ms cross-fade. No blur-up, no shimmer skeletons; a waiting list shows empty wells and seams.
- **Aspect ratios:** objects 1:1 canvas; exercise photos 3:2 well; README hero 2:1 (plate off-centre on ground white).

## 10. Iconography

Owned by `/gsp-icons` (icon-system file). From imagery only: icons are ink line icons, labelled; an icon takes a function colour only when it sits on that colour's knob. Empty states use an object render, not an icon.

## 11. Anti-patterns

- Photographic gyms, athletes, before/after bodies, sweat, chrome, black rubber plates.
- More than one coloured part per object, or a coloured object body.
- A second drop shadow on top of a render, a card or border behind a render, or renders lit from any other side.
- Glow, glass, blur, neon, outer halos (including on the coach sphere and LEDs).
- AgX/Filmic grey whites; renders whose top face is darker than the UI's object white.
- Motion blur, text baked into images, emoji, mascots, trophies, streak flames, medical crosses.
- Anatomical spines or recipe-style food photos.

---

## Related
- [color-system.md](./color-system.md)
- [typography.md](./typography.md)
- [logo-directions.md](./logo-directions.md)
- [brand-applications.md](./brand-applications.md)
