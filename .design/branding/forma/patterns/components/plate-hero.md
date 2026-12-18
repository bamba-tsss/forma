# PlateHero
> Custom component (Tier 3) | Brand: forma | File: `src/ui/PlateHero.tsx` → `PlateHero`

Today's hero object: the white tuned plate render, bleeding off the right edge, whose orange hub **is** the start key with `COMEÇAR` printed on it. The only orange object on Today.

**Replaces (COMPONENTS.md):** Today's `Card kind="hero"` (amber hairline + wash + glow) and its "Começar" `Button kind="primary"`. The routine choice (`ButtonGroup` with the rotation dot) moves into the routine module below as a `KeyGroup` ([key.md](./key.md)).

## Anatomy
```
 Lower A - Hinge                ╭───────────────╮
 6 EXERCÍCIOS · ~60 MIN       ╱   plate render    ╲      ← assets/objects/plate.webp (hubless), 330 dp,
 ↳ ciclo 2 de 4              │     ╭───────╮      │ ──    right −110 dp (bleeds ~1/3 off screen)
                             │     │  ▶    │      │      ← hero key: Knob signal 80 dp, centred on the hub
                             │     │COMEÇAR│      │        (legend icon 20 + type.label, ink)
                              ╲    ╰───────╯     ╱
                                ╰───────────────╯
                                      FIG. 1 · LOWER A    ← type.label, c.ink3, bottom-right
```

## Sizes (dp, Pixel 412 wide)

| Part | Value |
|---|---|
| Hero block | full width (margin right −24 to reach the screen edge), height 300 |
| Plate render | 330 × 330, `right: −110`, `top: −4`; shadow baked in |
| Hub centre | 56/116 of the render box on both axes (render viewBox −6…110, hub at 50): **centre the key by construction**, not by measured offsets |
| Hero key | 80 dp signal knob, `left/top = box × 56/116 − 40` |
| Text block | left 0, top 96, width 180: routine name `type.heading`, meta `type.label`, why line `type.small` with `subdirectory_arrow_right` 16 |
| Caption | `FIG. 1 · <ROUTINE CODE>` `type.label` `c.ink3`, right 24, bottom 2 |

## States

| State | Hero key | Text |
|---|---|---|
| Ready (routine chosen) | signal knob `COMEÇAR`, `depth.key` | routine name, cycle why line |
| Pressed | `depth.keyDown`, `translateY: 1`, haptic tick → navigates to `workout/[id]` | — |
| Workout in progress | legend `CONTINUAR`, icon `play_arrow` | `S2 de 3 · Romanian Deadlift` |
| Done today | knob turns **white** (`dome.white`), legend `FEITO`, icon `check`; no orange on the screen | `Treino feito · 58 min` |
| Rest day | white knob, legend `MOBILIDADE` or hidden; the plate stays (it is the object, not a button) | `Descanso · próximo: Lower B` |
| Deload cycle | signal knob as Ready | why line `ciclo de descarga · metade das séries` |
| Not signed in | white knob `ENTRAR` → Mais | `Sem sessão. Tudo fica no telefone.` |

## RN implementation

```tsx
const BOX = 330, HUB = (BOX * 56) / 116; // 159.3
<View style={{ height: 300, marginRight: -space.margin }}>
  <View style={{ position: 'absolute', right: -110, top: -4, width: BOX, height: BOX }}>
    <Image source={require('../../assets/objects/plate-hubless.webp')} style={{ width: BOX, height: BOX }} contentFit="contain" />
    <Knob color="signal" size={80} icon="play_arrow" legend="Começar"
      style={{ position: 'absolute', left: HUB - 40, top: HUB - 40 }}
      accessibilityLabel={`Começar treino ${routine.name}`} onPress={start} />
  </View>
  {/* text block, caption */}
</View>
```

- The render must be the **hubless** plate (no orange knob baked in): the hub is the live key. Until the Blender render exists, draw the plate with the same circles as a static PNG/WebP (logo-directions.md, flat stand-in) at @2x/@3x.
- No extra shadow, border or background on the image (the shadow is baked).
- Check at 360 dp width and font scale 1.3: the text block may wrap to two lines; the plate never moves.

## Accessibility
- The hero key is the first focusable element after the header. Label `Começar treino Lower A - Hinge, 6 exercícios, cerca de 60 minutos`.
- The render is `accessible={false}`; the caption is decorative.
- Legend on orange: ink 5.90:1; `COMEÇAR` at 12 dp is `type.label` (Plex Medium), the floor for labels.

## Tokens
`c.signal`, `c.ink`, `c.ink2`, `c.ink3`, `dome.signal`, `dome.white`, `depth.key`, `depth.keyDown`, `type.heading`, `type.label`, `type.small`, `space.margin`.
