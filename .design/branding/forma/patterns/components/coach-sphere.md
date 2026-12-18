# CoachSphere
> Custom component (Tier 3) | Brand: forma | File: `src/ui/CoachSphere.tsx` → `CoachSphere`

The coach has no face, name or glyph: it is a white sphere of the same material as everything else, with a faint peach-to-lilac light inside that turns while it thinks. The only tint in the app.

**Replaces (COMPONENTS.md):** the coach `Avatar` / `sports` whistle icon, `BorderBeam` on the Coach input (removed: it glows), the coach tab icon. `ThinkingStates` stays (beside the sphere), as do `Markdown` for coach text and `SwapText`.

## Anatomy (three stacked layers in one square View)
```
   ╭─────────╮
  │ ◜specular │   3. fixed specular, top-left: radial white 0.95 → 0 at 28% (never rotates)
  │   peach    │   2. inner light (Animated, rotates): peach #FFD9C7 at 30%/30%, lilac #E4E3F2 at 75%/75%, opacity 0.7
  │     lilac  │   1. base: c.object, borderRadius = size/2, overflow hidden, depth.raised
   ╰─────────╯
```

## Sizes (dp)
| Size | Where |
|---|---|
| 24 | Tab bar item (`coach`), shadow `depth.key` |
| 32 | Status row on Today, coach message author mark |
| 48 | Coach screen header |
| 96 | Empty coach screen, onboarding |

## States
| State | Inner light | Timing |
|---|---|---|
| Idle | still, at its rest angle | — |
| Busy (chat answer, post-workout comment, weekly check, block review) | rotates 360° every 4 s, `Easing.linear`, native driver | fades in over `motion.emphasis` (500 ms), out over `motion.medium` (350 ms) |
| New message unread | idle sphere + an 8 dp `c.ink` LED at its top-right (tab bar / status row only) | — |
| Error (no connection) | idle; the message line says it in ink (`Sem conexão. Tudo fica salvo no telefone.`) | — |
| Reduce motion | no rotation; busy = layer 2 opacity 0.7 ↔ 0.45 cross-fade once, then still | — |

No scale pulse, no glow outside the sphere, no orbiting dots. If the sphere reads peach on the Pixel, lower layer 2's opacity (never raise it).

## RN implementation
```tsx
export function CoachSphere({ size = 32, busy = false }: { size?: number; busy?: boolean }) {
  const spin = useRef(new Animated.Value(0)).current;
  const on = useRef(new Animated.Value(busy ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(on, { toValue: busy ? 1 : 0, duration: busy ? motion.emphasis : motion.medium, easing: motion.smoothOut, useNativeDriver: true }).start();
    if (!busy || reduceMotion) return;
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: motion.coachTurn, easing: motion.linear, useNativeDriver: true }));
    loop.start(); return () => loop.stop();
  }, [busy]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View accessible={false} style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: c.object, boxShadow: size <= 24 ? depth.key : depth.raised }}>
      <Animated.View style={{ ...StyleSheet.absoluteFillObject, opacity: 0.7, transform: [{ rotate }],
        backgroundImage: `radial-gradient(circle at 30% 30%, ${c.coachWarm} 0%, rgba(255,217,199,0) 55%), radial-gradient(circle at 75% 75%, ${c.coachCool} 0%, rgba(228,227,242,0) 60%)` }} />
      <View pointerEvents="none" style={{ ...StyleSheet.absoluteFillObject,
        backgroundImage: 'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 28%)' }} />
    </View>
  );
}
```
- The gradient strings use fixed hex/rgba (never platform colours or interpolated colours).
- "Busy" comes from the same flags that drive `ThinkingStates` today (`busy` in `coach.tsx`, weekly/block cards, workout comment).

## Coach screen (context)
Header: 48 dp sphere + `coach` title; messages: coach on `Module`s (Hanken body, `Markdown`), user's own on `Well`s (two voices differ by depth, not colour); outcome lines `Já ajustei` / `Sobe sozinho` / `Anotei` as `LedLabel`s (green LED = applied, `off` ring = noted). Input = `Field` with `KeyboardAvoidingView behavior="padding"` on both platforms; send = `Key icon lg`.

## Accessibility
- Decorative: `accessible={false}`. Busy state is announced by `ThinkingStates` (live region polite), not by the sphere.
- In the tab bar the label `coach` carries the meaning.

## Tokens
`c.object`, `c.coachWarm`, `c.coachCool`, `c.ink`, `depth.raised`, `depth.key`, `r.full`, `motion.emphasis`, `motion.medium`, `motion.coachTurn`, `motion.linear`, `motion.smoothOut`.
