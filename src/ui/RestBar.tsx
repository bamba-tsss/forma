import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PixelRatio, Platform, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { announceMark, elapsedShare, mmss, secondsLeft, spokenDuration } from '../logic/clock';
import { Key, Seam } from './kit';
import { useReduceMotion, SubtleNumber } from './motion';
import { c, depth, fontScale, motion, type } from './theme';
import { useClock } from './useClock';

/**
 * RestBar (.design/branding/forma/patterns/components/rest-bar.md; prototype `rb` in scrWorkout).
 * The bottom of the SetModule: the rest countdown, or the timed-hold timer, as a label, a Plex time
 * and a sunk track with a tick every 15 s. Calm: no orange, no flashing, no colour in the last 10 s.
 *
 * Driven by end timestamps (`restEndsAt`, hold `prepEndsAt` / `endsAt`), never by a counter, so a
 * backgrounded app resumes correctly. The alarm, chime and auto-tick at the end stay in the screen.
 */

export type RestBarRest = { endsAt: number; total: number };
/** A timed hold: `prep` s to get in position (ends at `prepEndsAt`), then `total` s of hold (ends at `endsAt`). */
export type RestBarHold = { prepEndsAt: number; endsAt: number; prep: number; total: number };

export type RestBarProps = {
  /** A rest that was started (running, or ended when `endsAt` has passed). null = idle. */
  rest?: RestBarRest | null;
  /** A timed hold in progress (takes the place of the rest). */
  hold?: RestBarHold | null;
  /** Idle: the rest this exercise will use, printed in ink 3. */
  idleSeconds: number;
  /** Superset: idle label `DESCANSO · DEPOIS DE CADA RODADA`. */
  superset?: boolean;
  onAdjust?: (deltaSeconds: number) => void;
  onSkip?: () => void;
  onHoldCancel?: () => void;
  onHoldDone?: () => void;
  /** Announce `Descanso acabou` globally at the end (heard while a sheet is open). Default true. */
  announceEnd?: boolean;
  /** A seam above the bar (it sits under the set rows). Default true. */
  seam?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function RestBar({
  rest, hold, idleSeconds, superset, onAdjust, onSkip, onHoldCancel, onHoldDone, announceEnd = true, seam = true, style,
}: RestBarProps) {
  const counting = !!hold || !!rest;
  const now = useClock(counting);
  const { width } = useWindowDimensions();
  const scale = PixelRatio.getFontScale();

  // ---- state from the clock ----
  let label: string;
  let left: number;
  let total: number;
  let mode: 'idle' | 'running' | 'ended' | 'prep' | 'hold';
  if (hold) {
    const prep = !now || now < hold.prepEndsAt;
    mode = prep ? 'prep' : 'hold';
    label = prep ? 'Posicione-se' : 'Segure';
    left = now ? secondsLeft(prep ? hold.prepEndsAt : hold.endsAt, now) : prep ? hold.prep : hold.total;
    if (!prep) left = Math.min(left, hold.total);
    total = prep ? hold.prep : hold.total;
  } else if (rest) {
    left = now ? Math.min(rest.total, secondsLeft(rest.endsAt, now)) : rest.total;
    total = rest.total;
    mode = left > 0 ? 'running' : 'ended';
    label = mode === 'ended' ? 'Descanso acabou' : 'Descanso';
  } else {
    mode = 'idle';
    left = idleSeconds;
    total = idleSeconds;
    label = superset ? 'Descanso · depois de cada rodada' : 'Descanso';
  }
  const share = mode === 'idle' || mode === 'prep' ? 0 : mode === 'ended' ? 1 : elapsedShare(left, total);

  // ---- track fill (scaleX, native driver) ----
  const still = useReduceMotion();
  const [fill] = useState(() => new Animated.Value(share));
  useEffect(() => {
    if (still) { fill.setValue(share); return; }
    const a = Animated.timing(fill, { toValue: share, duration: 250, easing: motion.linear, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [share, still, fill]);

  // ---- screen reader: polite at 30 s, 10 s and the end; the end also globally ----
  const mark = mode === 'running' || mode === 'ended' ? announceMark(left) : null;
  const liveText = mark === 0 ? 'Descanso acabou' : mark ? `Descanso, ${spokenDuration(mark)}` : '';
  const announced = useRef(false);
  useEffect(() => {
    if (mode !== 'ended') { announced.current = false; return; }
    if (announced.current || !announceEnd) return;
    announced.current = true;
    AccessibilityInfo.announceForAccessibility('Descanso acabou');
  }, [mode, announceEnd]);

  const timeStacked = scale > 1.5;
  const keysStacked = scale > 1.5 || width < 360;
  const timeColor = mode === 'idle' ? c.ink3 : c.ink;
  const a11yLabel = mode === 'idle'
    ? `${label}, ${spokenDuration(idleSeconds)}`
    : mode === 'ended' ? 'Descanso acabou'
      : `${label}, ${spokenDuration(left)} restantes`;

  return (
    <View style={style}>
      {seam ? <Seam style={{ marginVertical: 12 }} /> : null}
      <View
        accessible accessibilityLabel={a11yLabel}
        style={{ minHeight: 32, flexDirection: timeStacked ? 'column' : 'row', alignItems: timeStacked ? 'flex-start' : 'center', gap: timeStacked ? 2 : 8 }}
      >
        <Text style={[type.label, { flex: timeStacked ? undefined : 1 }]} maxFontSizeMultiplier={2}>{label}</Text>
        <SubtleNumber text={mmss(left)} style={[type.data, { color: timeColor }]} maxFontSizeMultiplier={fontScale.restTime} />
      </View>
      {/* hidden live region: changes only at 30 s / 10 s / end */}
      <Text accessibilityLiveRegion="polite" style={s.hidden}>{liveText}</Text>

      <View style={s.track}>
        <Animated.View style={[s.fill, { transform: [{ scaleX: fill }] }]} />
        {total > 15 && mode !== 'idle' ? <TrackTicks total={total} /> : null}
      </View>

      {mode === 'running' ? (
        keysStacked ? (
          <View style={{ gap: 12 }}>
            <Key variant="code" size="lg" title="Pular" label="Pular descanso" onPress={onSkip} wide />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Key variant="code" size="lg" title="−15 s" label="Menos 15 segundos" onPress={() => onAdjust?.(-15)} grow />
              <Key variant="code" size="lg" title="+15 s" label="Mais 15 segundos" onPress={() => onAdjust?.(15)} grow />
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Key variant="code" size="lg" title="−15 s" label="Menos 15 segundos" onPress={() => onAdjust?.(-15)} grow />
            <Key variant="code" size="lg" title="Pular" label="Pular descanso" onPress={onSkip} grow />
            <Key variant="code" size="lg" title="+15 s" label="Mais 15 segundos" onPress={() => onAdjust?.(15)} grow />
          </View>
        )
      ) : mode === 'prep' || mode === 'hold' ? (
        <View style={{ flexDirection: keysStacked ? 'column' : 'row', gap: 12 }}>
          <Key size="lg" title="Cancelar" label="Cancelar o timer" onPress={onHoldCancel} grow={!keysStacked} wide={keysStacked} />
          <Key size="lg" title="Feito" label="Feito, salvar o tempo segurado" onPress={onHoldDone} grow={!keysStacked} wide={keysStacked} />
        </View>
      ) : null}
    </View>
  );
}

/** 1 dp seam every 15 s, 2 dp ink 2 every minute. Decorative. */
function TrackTicks({ total }: { total: number }) {
  const marks: number[] = [];
  for (let t = 15; t < total; t += 15) marks.push(t);
  return (
    <>
      {marks.map((t) => (
        <View
          key={t} pointerEvents="none"
          style={{ position: 'absolute', top: 0, bottom: 0, left: `${(t / total) * 100}%`, width: t % 60 === 0 ? 2 : 1, backgroundColor: t % 60 === 0 ? c.ink2 : c.seam }}
        />
      ))}
    </>
  );
}

const s = {
  track: { height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: c.well, boxShadow: depth.well, marginVertical: 8 } as const,
  fill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: c.ink, transformOrigin: 'left' } as const,
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 } as const,
};
