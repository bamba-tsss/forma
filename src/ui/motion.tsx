/**
 * transitions.dev motions, ported to React Native Animated (the originals are CSS).
 * Same tokens (see `motion` in theme.ts); what RN can't do cheaply is dropped: the text blur, and
 * the gradient shimmer clipped to glyphs (replaced by a slow opacity sweep).
 */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View, type StyleProp, type TextStyle } from 'react-native';
import { motion } from './theme';

const NATIVE = Platform.OS !== 'web';
const inOut = Easing.inOut(Easing.ease); // --ease-in-out

function useReduceMotion() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => sub.remove();
  }, []);
  return still;
}

/**
 * Text states swap (04): when `text` changes, the old text exits up and fades, the new one rises
 * in from below. --text-swap-dur 150 ms, --text-swap-translate-y 4 px, ease-in-out.
 */
export function SwapText({ text, style, numberOfLines, distance = 4 }: {
  text: string; style?: StyleProp<TextStyle>; numberOfLines?: number; distance?: number;
}) {
  const still = useReduceMotion();
  const [shown, setShown] = useState(text);
  const [v] = useState(() => new Animated.Value(0)); // -1 exit up · 0 rest · 1 below
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (text === shown) return;
    if (still) return; // reduce motion: swapped during render below
    let exiting = true;
    const exit = Animated.timing(v, { toValue: -1, duration: motion.quick, easing: inOut, useNativeDriver: NATIVE });
    exit.start(({ finished }) => {
      exiting = false;
      if (!finished) return;
      setShown(text);
      v.setValue(1); // enter-start: jump below with no transition
      Animated.timing(v, { toValue: 0, duration: motion.quick, easing: inOut, useNativeDriver: NATIVE }).start();
    });
    // Only stop the exit: stopping after it ended would also stop the enter on the same value.
    return () => { if (exiting) exit.stop(); };
  }, [text, shown, still, v]);

  if (still && shown !== text) setShown(text);

  return (
    <Animated.Text numberOfLines={numberOfLines} style={[style, {
      opacity: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
      transform: [{ translateY: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [-distance, 0, distance] }) }],
    }]}>{shown}</Animated.Text>
  );
}

/**
 * Thinking states (28): an AI status line that narrates the steps. Each state holds 2000 ms
 * (--think-hold) while it softly pulses (stand-in for the 2000 ms shimmer), then swaps with the
 * text-swap motion (--think-swap 150 ms, --think-distance 8 px). Stays on the last state.
 */
export function ThinkingStates({ states, style, hold = 2000 }: { states: string[]; style?: StyleProp<TextStyle>; hold?: number }) {
  const still = useReduceMotion();
  const [i, setI] = useState(0);
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (i >= states.length - 1) return;
    const id = setTimeout(() => setI((x) => Math.min(x + 1, states.length - 1)), hold);
    return () => clearTimeout(id);
  }, [i, states.length, hold]);

  useEffect(() => {
    if (still) { pulse.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.45, duration: 1000, easing: Easing.linear, useNativeDriver: NATIVE }),
      Animated.timing(pulse, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [still, pulse]);

  return (
    <View accessibilityRole="text" accessibilityLiveRegion="polite" style={{ flexShrink: 1 }}>
      <Animated.View style={{ opacity: pulse }}>
        <SwapText text={states[Math.min(i, states.length - 1)]} style={style} distance={8} numberOfLines={1} />
      </Animated.View>
    </View>
  );
}
