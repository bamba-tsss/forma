import { useEffect, useState } from 'react';
import { Text, View, type AccessibilityActionEvent, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, useExclusiveGestures, useLongPressGesture, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Key } from './kit';
import { tick } from './motion';
import { c, depth, dome, f, motion, type } from './theme';

/**
 * Dial (.design/branding/forma/patterns/components/dial.md; prototype `dialH` / `bindDials`).
 * A domed knob in a ring of ticks, turned with the thumb: weight and reps on the workout screen,
 * pain 0–10 (blue) in the back check.
 *
 * The light is fixed (the user, 18 Dec): the knob body, its dome gradient and its shadow never rotate.
 * Only the indicator layer (a transparent disc carrying the ink notch) turns, 15° per step.
 *
 * - Drag around the knob: angle from the centre, one step per 15° (24° on `back`). Starting the drag
 *   near the centre switches to a vertical drag instead: up = more, 12 dp per step.
 * - Pan starts after 6 dp, so a sweaty tap is never read as a turn. Tap → `onTapType` (type-in sheet).
 * - Long-press (500 ms) → back to `prescribed`, with "Desfazer" for 10 s.
 * - `onChange` fires on every step (live: hero number, row value); `onCommit` once on release.
 * - Values are in the unit shown (kg or lb); the screen converts to kg on commit.
 */

export type DialVariant = 'weight' | 'reps' | 'back';

const GEOMETRY: Record<DialVariant, { ring: number; knob: number; deg: number }> = {
  weight: { ring: 120, knob: 88, deg: 15 },
  reps: { ring: 96, knob: 68, deg: 15 },
  back: { ring: 120, knob: 88, deg: 24 },
};

/** Vertical drag: dp per step. */
const V_STEP = 12;
/** Movement before a touch becomes a turn. */
const DEAD_ZONE = 6;
const LONG_PRESS_MS = 500;
/** A touch shorter than this (and under the dead zone) is a tap: opens the type-in. */
const TAP_MS = 450;
const UNDO_MS = 10_000;

const round2 = (v: number) => Math.round(v * 100) / 100;
const defaultFormat = (v: number) => String(round2(v)).replace('.', ',');

export type DialProps = {
  variant?: DialVariant;
  /** Current value, in the unit shown. */
  value: number;
  /** One step (weight: `step_kg` shown in the exercise's unit; reps: 1; hold seconds: 5; back: 1). */
  step?: number;
  min?: number;
  max?: number;
  /** The prescription: tick 0 (top) of the ring, long-press target. Defaults to the value at mount. */
  prescribed?: number | null;
  /** Live, on every step. */
  onChange: (v: number) => void;
  /** Once, when the thumb lifts (or after a long-press reset / undo / screen-reader step). */
  onCommit?: (v: number) => void;
  /** Tap: open the type-in sheet. */
  onTapType?: () => void;
  /** The screen locks its ScrollView while a dial turns. */
  onDragStart?: () => void;
  onDragEnd?: () => void;
  /** `Fig. 2 · peso · gire ou toque` (written in natural case; shown in caps). */
  caption?: string;
  /** Spoken name: `Peso da série 2` / `Peso, Leg Curl, série 2`. */
  label: string;
  /** Spoken value for a number: `72,5 quilos`. Defaults to `format(value)`. */
  spoken?: (v: number) => string;
  /** Printed value (undo caption, back face): `72,5 kg`. */
  format?: (v: number) => string;
  /** Set done / not editable: flat knob, seam ticks, `disabledCaption` (`S2 feita`). */
  disabled?: boolean;
  disabledCaption?: string;
  style?: StyleProp<ViewStyle>;
};

export function Dial({
  variant = 'weight', value, step = 1, min = 0, max = Number.MAX_SAFE_INTEGER, prescribed, onChange, onCommit, onTapType,
  onDragStart, onDragEnd, caption, label, spoken, format = defaultFormat, disabled, disabledCaption, style,
}: DialProps) {
  const g = GEOMETRY[variant];
  const isBack = variant === 'back';
  // Tick 0 sits at the top: the prescription (or the value the dial opened with).
  const [mountValue] = useState(value);
  const anchor = isBack ? 5 : prescribed ?? mountValue;
  const rotFor = (v: number) => ((v - anchor) / step) * g.deg;

  const [dragging, setDragging] = useState(false);
  const [undo, setUndo] = useState<number | null>(null);

  // ---- shared values: everything the UI-thread gesture needs ----
  const rot = useSharedValue(rotFor(value));
  const live = useSharedValue({ value, step, min, max, deg: g.deg, ring: g.ring });
  const drag = useSharedValue({ startRot: 0, startValue: 0, lastAngle: 0, acc: 0, steps: 0, vertical: false, active: false });

  useEffect(() => {
    live.set({ value, step, min, max, deg: g.deg, ring: g.ring });
  }, [live, value, step, min, max, g.deg, g.ring]);

  // Outside a drag the notch follows the value (type-in, long-press reset, another set becomes active).
  const target = rotFor(value);
  useEffect(() => {
    if (dragging) return;
    rot.set(withTiming(target, { duration: motion.press, reduceMotion: ReduceMotion.System }));
  }, [rot, target, dragging]);

  // Undo offer disappears after 10 s.
  useEffect(() => {
    if (undo == null) return;
    const id = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(id);
  }, [undo]);

  // ---- JS side of the gesture ----
  const valueAt = (startValue: number, steps: number) => Math.min(max, Math.max(min, round2(startValue + steps * step)));
  const begin = () => {
    setDragging(true);
    setUndo(null);
    onDragStart?.();
  };
  const stepTo = (startValue: number, steps: number) => {
    tick('select');
    onChange(valueAt(startValue, steps));
  };
  const end = (startValue: number, steps: number) => {
    setDragging(false);
    onDragEnd?.();
    if (steps) onCommit?.(valueAt(startValue, steps));
  };
  const tapType = () => {
    setUndo(null);
    onTapType?.();
  };
  const resetToPrescribed = () => {
    if (prescribed == null || prescribed === value) return;
    tick('select');
    setUndo(value);
    onChange(prescribed);
    onCommit?.(prescribed);
  };

  // ---- gestures (UI thread) ----
  const pan = usePanGesture({
    enabled: !disabled,
    minDistance: DEAD_ZONE,
    onBegin: (e) => {
      'worklet';
      const L = live.get();
      const half = L.ring / 2;
      const dx = e.x - half;
      const dy = e.y - half;
      drag.set({
        startRot: rot.get(), startValue: L.value, lastAngle: Math.atan2(dy, dx), acc: 0, steps: 0,
        // Near the centre the angle is unstable: drag up/down instead.
        vertical: Math.sqrt(dx * dx + dy * dy) < L.ring * 0.22, active: false,
      });
    },
    onActivate: () => {
      'worklet';
      drag.set({ ...drag.get(), active: true });
      scheduleOnRN(begin);
    },
    onUpdate: (e) => {
      'worklet';
      const L = live.get();
      const d = drag.get();
      const half = L.ring / 2;
      let acc = d.acc;
      let lastAngle = d.lastAngle;
      let steps: number;
      if (d.vertical) {
        steps = Math.round(-e.translationY / V_STEP);
      } else {
        const a = Math.atan2(e.y - half, e.x - half);
        let da = a - lastAngle;
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        lastAngle = a;
        acc += (da * 180) / Math.PI;
        steps = Math.round(acc / L.deg);
      }
      // Clamp to min/max: the notch stops where the value stops.
      const lo = Math.ceil((L.min - d.startValue) / L.step - 1e-9);
      const hi = Math.floor((L.max - d.startValue) / L.step + 1e-9);
      steps = Math.min(hi, Math.max(lo, steps));
      if (steps !== d.steps) {
        rot.set(withTiming(d.startRot + steps * L.deg, { duration: motion.press, reduceMotion: ReduceMotion.System }));
        scheduleOnRN(stepTo, d.startValue, steps);
      }
      drag.set({ ...d, acc, lastAngle, steps });
    },
    onFinalize: () => {
      'worklet';
      const d = drag.get();
      if (!d.active) return;
      drag.set({ ...d, active: false });
      scheduleOnRN(end, d.startValue, d.steps);
    },
  });
  const tap = useTapGesture({
    enabled: !disabled && !!onTapType,
    maxDistance: DEAD_ZONE - 2,
    maxDuration: TAP_MS,
    runOnJS: true,
    onActivate: () => tapType(),
  });
  const hold = useLongPressGesture({
    enabled: !disabled && prescribed != null,
    minDuration: LONG_PRESS_MS,
    maxDistance: DEAD_ZONE - 2,
    runOnJS: true,
    onActivate: () => resetToPrescribed(),
  });
  const gesture = useExclusiveGestures(pan, hold, tap);

  const notch = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.get()}deg` }] }));

  // ---- screen reader ----
  const say = spoken ?? format;
  const onA11y = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    if (name === 'activate') return tapType();
    if (name !== 'increment' && name !== 'decrement') return;
    const v = Math.min(max, Math.max(min, round2(value + (name === 'increment' ? step : -step))));
    if (v === value) return;
    onChange(v);
    onCommit?.(v);
  };

  // ---- ticks (decorative, fixed) ----
  const ticks = isBack
    ? Array.from({ length: 11 }, (_, i) => ({ deg: (i - 5) * g.deg, major: i % 5 === 0, i }))
    : Array.from({ length: 360 / g.deg }, (_, i) => ({ deg: i * g.deg, major: i % 4 === 0, i }));
  const currentIdx = isBack
    ? Math.round(value)
    : ((Math.round(target / g.deg) % ticks.length) + ticks.length) % ticks.length;
  const changed = !isBack && prescribed != null && value !== prescribed;

  const knobShadow = disabled || dragging ? depth.keyDown : '0px 8px 14px -6px rgba(20,20,22,0.45), inset 0px -2px 6px rgba(20,20,22,0.06)';
  const shownCaption = disabled ? disabledCaption ?? caption : caption;

  return (
    <View style={[{ alignItems: 'center', gap: 6 }, style]}>
      <GestureDetector gesture={gesture}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityHint={disabled ? undefined : 'Gire ou toque para digitar'}
          accessibilityValue={{ text: say(value), ...(isBack ? { min: 0, max: 10, now: value } : null) }}
          accessibilityState={{ disabled: !!disabled }}
          accessibilityActions={disabled ? [] : [{ name: 'increment' }, { name: 'decrement' }, { name: 'activate', label: 'Digitar valor' }]}
          onAccessibilityAction={onA11y}
          style={{ width: g.ring, height: g.ring, alignItems: 'center', justifyContent: 'center' }}
        >
          {/* ring of ticks: fixed */}
          {ticks.map((t) => {
            const isCur = t.i === currentIdx && !disabled;
            const isPres = changed && t.i === 0;
            const len = isCur ? 12 : isPres ? 10 : t.major ? 10 : 6;
            return (
              <View key={t.i} pointerEvents="none" style={{ position: 'absolute', left: g.ring / 2 - 1, top: 0, width: 2, height: g.ring, alignItems: 'center', transform: [{ rotate: `${t.deg}deg` }] }}>
                <View style={{ width: isCur ? 2 : 1.5, height: len, borderRadius: 1, backgroundColor: disabled ? c.seam : isCur ? c.signalInk : isPres ? c.ink2 : c.ink3 }} />
              </View>
            );
          })}
          {isBack ? (
            <>
              <Text style={[s.endNum, { left: 10, bottom: 4 }]} maxFontSizeMultiplier={1.3}>0</Text>
              <Text style={[s.endNum, { right: 6, bottom: 4 }]} maxFontSizeMultiplier={1.3}>10</Text>
            </>
          ) : null}
          {/* knob: dome + shadow fixed (the light never moves) */}
          <View
            pointerEvents="none"
            style={{
              width: g.knob, height: g.knob, borderRadius: g.knob / 2, alignItems: 'center', justifyContent: 'center',
              backgroundColor: isBack && !disabled ? c.back : c.object,
              backgroundImage: isBack && !disabled ? dome.back : dome.white,
              boxShadow: knobShadow,
            }}
          >
            {isBack ? <Text style={[type.data, { color: c.ink }]} maxFontSizeMultiplier={1.3}>{format(value)}</Text> : null}
            {/* the only layer that turns: transparent disc with the notch */}
            <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: g.knob, height: g.knob, borderRadius: g.knob / 2 }, notch]}>
              <View style={{ position: 'absolute', left: g.knob / 2 - 1.5, top: 7, width: 3, height: 14, borderRadius: 1.5, backgroundColor: disabled ? c.ink3 : c.ink }} />
            </Animated.View>
          </View>
        </View>
      </GestureDetector>
      {undo != null ? (
        <View style={{ alignItems: 'center' }} accessibilityLiveRegion="polite">
          <Text style={s.caption} maxFontSizeMultiplier={2}>Voltou para {format(prescribed ?? value)}</Text>
          <Key
            variant="quiet" size="lg" title="Desfazer" label={`Desfazer, voltar para ${say(undo)}`}
            onPress={() => { const v = undo; setUndo(null); onChange(v); onCommit?.(v); }}
          />
        </View>
      ) : shownCaption ? (
        <Text accessible={false} style={s.caption} maxFontSizeMultiplier={2}>{shownCaption}</Text>
      ) : null}
    </View>
  );
}

const s = {
  caption: { fontFamily: f.num, fontSize: 11, lineHeight: 14, letterSpacing: 0.6, color: c.ink3, textTransform: 'uppercase', textAlign: 'center', includeFontPadding: false } as const,
  endNum: { ...type.label, position: 'absolute', color: c.ink2 } as const,
};
