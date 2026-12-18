import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View, type ColorValue, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { m3, motion } from './theme';

/**
 * A light that travels around an element's border while something is working (the libraries.dev
 * "Border beam", md type, rebuilt with React Native's own Animated so it needs no new native
 * module: Skia/Reanimated would need a new APK).
 *
 * How it works: the wrapper clips to a rounded ring `thickness` wide around the child. Behind the
 * child a square as big as the wrapper's diagonal spins; it holds a comet (a head and a fading
 * tail of thin rays from the centre), so where a ray crosses the ring the border lights up.
 * The child must be opaque and rounded with `radius`.
 *
 * `active` fades it in (500 ms) and out faster (350 ms). Reduce motion: no travel,
 * the ring just glows in the primary color while active.
 */
const NATIVE = Platform.OS !== 'web';
const LAP_MS = 2400;
const RAY = 30; // ray thickness: how long the lit stretch of border is at the head
const STEP = 6; // degrees between tail rays

export function BorderBeam({ active, children, radius = 24, thickness = 2, style }: {
  active: boolean; children: ReactNode; radius?: number; thickness?: number; style?: ViewStyle;
}) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [spin] = useState(() => new Animated.Value(0));
  const [show] = useState(() => new Animated.Value(active ? 1 : 0));
  const [mounted, setMounted] = useState(active);
  const [still, setStill] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => sub.remove();
  }, []);

  // Mount as soon as it turns on (state adjusted during render, not in an effect).
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (active) setMounted(true);
  }

  // Fade in and out; the layers stay mounted until the fade-out ends.
  useEffect(() => {
    const anim = Animated.timing(show, {
      // transitions.dev tokens: emphasis appear 500 ms, a quicker 350 ms close; smooth-out both ways.
      toValue: active ? 1 : 0, duration: active ? motion.verySlow : motion.medium, easing: motion.smoothOut, useNativeDriver: NATIVE,
    });
    anim.start(({ finished }) => { if (finished && !active) setMounted(false); });
    return () => anim.stop();
  }, [active, show]);

  // One lap every LAP_MS while visible.
  useEffect(() => {
    if (!mounted || still) return;
    spin.setValue(0);
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: LAP_MS, easing: Easing.linear, useNativeDriver: NATIVE }));
    loop.start();
    return () => loop.stop();
  }, [mounted, still, spin]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (w !== box.w || h !== box.h) setBox({ w, h });
  };

  const d = Math.ceil(Math.hypot(box.w, box.h));
  // Head to tail: primary, then tertiary, then secondary, fading out.
  const tail: { color: ColorValue; o: number }[] = [
    { color: m3.primaryFixed, o: 1 }, { color: m3.primary, o: 0.9 }, { color: m3.primary, o: 0.7 },
    { color: m3.tertiary, o: 0.55 }, { color: m3.tertiary, o: 0.42 }, { color: m3.tertiary, o: 0.3 },
    { color: m3.secondary, o: 0.2 }, { color: m3.secondary, o: 0.12 }, { color: m3.secondary, o: 0.06 },
  ];

  return (
    <View onLayout={onLayout} style={[{ borderRadius: radius + thickness, padding: thickness, overflow: 'hidden' }, style]}>
      {mounted && d > 0 ? (
        still ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: m3.primary, opacity: show }} />
        ) : (
          <Animated.View pointerEvents="none" style={{
            position: 'absolute', width: d, height: d, left: (box.w - d) / 2, top: (box.h - d) / 2, opacity: show,
            transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
          }}>
            {tail.map((x, i) => (
              <View key={i} style={{ position: 'absolute', width: d, height: d, transform: [{ rotate: `${-i * STEP}deg` }] }}>
                <View style={{ position: 'absolute', left: d / 2, top: d / 2 - RAY / 2, width: d / 2, height: RAY, backgroundColor: x.color, opacity: x.o }} />
              </View>
            ))}
          </Animated.View>
        )
      ) : null}
      <View style={{ zIndex: 1, borderRadius: radius }}>{children}</View>
    </View>
  );
}
