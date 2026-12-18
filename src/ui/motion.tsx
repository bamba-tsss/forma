/**
 * transitions.dev motions, ported to React Native Animated (the originals are CSS).
 * Same tokens (see `motion` in theme.ts); what RN can't do cheaply is dropped: the text blur, and
 * the gradient shimmer clipped to glyphs (replaced by a slow opacity sweep).
 */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import { motion } from './theme';

const NATIVE = Platform.OS !== 'web';
const inOut = Easing.inOut(Easing.ease); // --ease-in-out

/**
 * Haptic ticks (expo-haptics). Guarded: the native module only exists in an APK built with it
 * (1.1.0+); on web, or a build without it, `tick` does nothing. Never `Vibration` one-shots.
 * - `select`: one dial step (detent)
 * - `press`: a key press-in
 * - `done`: a done key ticked (light impact)
 */
type Haptics = typeof import('expo-haptics');
let haptics: Haptics | null | undefined;
function loadHaptics(): Haptics | null {
  if (haptics !== undefined) return haptics;
  haptics = null;
  if (Platform.OS === 'web') return haptics;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requireOptionalNativeModule } = require('expo') as typeof import('expo');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    if (requireOptionalNativeModule('ExpoHaptics')) haptics = require('expo-haptics') as Haptics;
  } catch {
    haptics = null;
  }
  return haptics;
}

export type TickKind = 'select' | 'press' | 'done';
export function tick(kind: TickKind = 'press') {
  const h = loadHaptics();
  if (!h) return;
  const run = () => {
    if (kind === 'done') return h.impactAsync(h.ImpactFeedbackStyle.Light);
    if (Platform.OS === 'android') {
      return h.performAndroidHapticsAsync(kind === 'select' ? h.AndroidHaptics.Segment_Tick : h.AndroidHaptics.Virtual_Key);
    }
    if (kind === 'select') return h.selectionAsync();
    return h.impactAsync(h.ImpactFeedbackStyle.Light);
  };
  run().catch(() => {});
}

/** True while the phone asks for reduced motion (Android "Remove animations"). */
export function useReduceMotion() {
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
    const exit = Animated.timing(v, { toValue: -1, duration: motion.fast, easing: inOut, useNativeDriver: NATIVE });
    exit.start(({ finished }) => {
      exiting = false;
      if (!finished) return;
      setShown(text);
      v.setValue(1); // enter-start: jump below with no transition
      Animated.timing(v, { toValue: 0, duration: motion.fast, easing: inOut, useNativeDriver: NATIVE }).start();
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

/** Number subtle change (36): recipe values (--subtle-dur 455 ms, --subtle-distance 0.14 em, smooth-out). */
const SUBTLE_MS = 455;
const SUBTLE_EM = 0.14;

/**
 * Number subtle change (36), ported to RN Animated: when `text` changes, only the characters that
 * changed move. The old digit slides out and fades while the new one slides in from the other
 * side; a falling number (a countdown) comes in from above, a rising one from below. Same-length
 * strings only; a length change (1:00 → 59) just swaps. The blur is dropped (RN can't blur text).
 * Reduce motion: plain text. The whole number is one accessibility element.
 */
export function SubtleNumber({ text, style, maxFontSizeMultiplier }: {
  text: string; style?: StyleProp<TextStyle>; maxFontSizeMultiplier?: number;
}) {
  const still = useReduceMotion();
  const [state, setState] = useState({ prev: text, cur: text, gen: 0, dir: 1 });
  if (text !== state.cur) {
    const num = (s: string) => Number(s.replace(/\D/g, '')) || 0;
    setState({ prev: state.cur, cur: text, gen: state.gen + 1, dir: num(text) >= num(state.cur) ? 1 : -1 });
  }
  const [p] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (still || state.gen === 0) { p.setValue(1); return; }
    p.setValue(0);
    const a = Animated.timing(p, { toValue: 1, duration: SUBTLE_MS, easing: motion.smoothOut, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [state.gen, still, p]);

  const flat = StyleSheet.flatten(style) ?? {};
  const dist = (typeof flat.fontSize === 'number' ? flat.fontSize : 16) * SUBTLE_EM * state.dir;
  const text0 = { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] };
  if (still || state.gen === 0) {
    return <Text style={[style, text0]} maxFontSizeMultiplier={maxFontSizeMultiplier}>{text}</Text>;
  }
  const same = state.prev.length === state.cur.length;
  const enter = { opacity: p, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] }) }] };
  const leave = {
    opacity: p.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -dist] }) }],
  };
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={text} style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      {[...state.cur].map((ch, i) => {
        if (same && state.prev[i] === ch) {
          return <Text key={`${state.gen}-${i}`} style={[style, text0]} maxFontSizeMultiplier={maxFontSizeMultiplier}>{ch}</Text>;
        }
        return (
          <View key={`${state.gen}-${i}`}>
            {same ? (
              <Animated.Text aria-hidden style={[style, text0, { position: 'absolute', left: 0, right: 0, textAlign: 'center' }, leave]} maxFontSizeMultiplier={maxFontSizeMultiplier}>
                {state.prev[i]}
              </Animated.Text>
            ) : null}
            <Animated.Text style={[style, text0, enter]} maxFontSizeMultiplier={maxFontSizeMultiplier}>{ch}</Animated.Text>
          </View>
        );
      })}
    </View>
  );
}
