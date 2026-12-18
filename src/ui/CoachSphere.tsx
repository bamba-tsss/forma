import { useEffect, useState } from 'react';
import { Animated, Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReduceMotion } from './motion';
import { c, motion } from './theme';

const NATIVE = Platform.OS !== 'web';

/**
 * The coach: a white sphere with a faint peach-to-lilac light inside. Only the inner light turns;
 * the sphere's shadow and its gloss highlight never move (the light in the room is fixed).
 * - `drift`: the light drifts slowly at rest (one turn per 9 s), the coach button in the frame
 * - `busy`: the light turns faster (one turn per 2.2 s) while the coach is answering
 * Reduce motion: still. Sizes used: 24 · 32 · 40 · 48 · 96 dp.
 */
export function CoachSphere({ size = 32, busy = false, drift = true, style }: {
  size?: number; busy?: boolean; drift?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const still = useReduceMotion();
  const [turn] = useState(() => new Animated.Value(0));
  const moving = !still && (busy || drift);
  const period = busy ? motion.coachBusy : motion.coachDrift;

  useEffect(() => {
    if (!moving) {
      turn.stopAnimation();
      return;
    }
    let alive = true;
    let anim: Animated.CompositeAnimation | null = null;
    // Continue from where the light is, so a speed change never jumps.
    const run = (from: number) => {
      if (!alive) return;
      turn.setValue(from);
      anim = Animated.timing(turn, { toValue: 1, duration: Math.max(1, (1 - from) * period), easing: motion.linear, useNativeDriver: NATIVE });
      anim.start(({ finished }) => { if (finished) run(0); });
    };
    turn.stopAnimation((v) => run(v % 1));
    return () => {
      alive = false;
      anim?.stop();
    };
  }, [moving, period, turn]);

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const pad = size * 0.3;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.coachBase, boxShadow: size <= 24 ? '0px 1px 2px rgba(20,20,22,0.25)' : '0px 3px 6px -2px rgba(20,20,22,0.35)' }, style]}
    >
      <View style={{ flex: 1, borderRadius: size / 2, overflow: 'hidden' }}>
        {/* inner light: the only part that turns */}
        <Animated.View
          style={{
            position: 'absolute', left: -pad, top: -pad, width: size + 2 * pad, height: size + 2 * pad,
            backgroundColor: c.coachBase,
            backgroundImage:
              'radial-gradient(circle at 30% 35%, #FFD9C7 0%, rgba(255,217,199,0) 45%), ' +
              'radial-gradient(circle at 72% 60%, #C9C6F0 0%, rgba(201,198,240,0) 50%), ' +
              'radial-gradient(circle at 45% 80%, #FFB896 0%, rgba(255,184,150,0) 40%)',
            transform: [{ rotate }],
          }}
        />
        {/* gloss + rim: fixed, light from the top-left */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: size / 2,
            backgroundImage: 'radial-gradient(circle at 34% 26%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 42%)',
            boxShadow: 'inset 0px 0px 0px 1px rgba(104,104,109,0.3)',
          }}
        />
      </View>
    </View>
  );
}
