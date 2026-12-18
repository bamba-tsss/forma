import { useEffect, useState } from 'react';
import { Keyboard, PixelRatio, Pressable, Text, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { announceMark, mmss, secondsLeft, spokenDuration } from '../logic/clock';
import { SubtleNumber } from './motion';
import { Icon } from './Icon';
import { Led } from './kit';
import { c, fontScale, type } from './theme';
import { useClock } from './useClock';

/**
 * WorkoutStrip (.design/branding/forma/patterns/components/rest-bar.md#workoutstrip; prototype `.strip`).
 * The workout screen's bottom strip: frame, not a module. A flex sibling BELOW the ScrollView
 * (never absolute), so the scroll viewport ends at its top seam. Up to three rows:
 *   FEITO (after an exercise ends, until the next exercise's first tick) · now line (rest / hold /
 *   superset hop) · A SEGUIR (always).
 * No colour: it reports; the next key to press is in the module. Text capped at 1.5×; above font
 * scale 1.3 the compact stacked layout; never taller than 25 % of the window (FEITO, then the
 * readout, leave first). Renders nothing while the keyboard is up.
 * All strings come from the screen, which reads `nextActive` / `upNext` (src/logic/sequence.ts).
 */

export type StripFeito = {
  /** Stable id of the finished set (resets the overflow check when it changes). */
  key: string;
  /** `S3` / `A2 S3`. */
  code: string;
  name: string;
  /** `72,5 × 8`. */
  value: string;
  /** Spoken: `Feito: série 3 de Romanian Deadlift, 72,5 quilos vezes 8. Corrigir`. */
  spoken?: string;
  onPress: () => void;
};

export type StripNow =
  | { kind: 'rest'; endsAt: number; total: number }
  | { kind: 'hold'; prepEndsAt: number; endsAt: number; prep: number; total: number }
  | { kind: 'hop'; target: string };

export type StripNext =
  | {
      kind: 'next';
      /** `Back Extension` / `Bi-set B · Leg Curl → Hip Thrust`. */
      name: string;
      /** `3 × 12` / `3 rodadas`. Never truncated. */
      readout?: string;
      /** Spoken readout: `3 séries de 12`. */
      spokenReadout?: string;
      onPress: () => void;
    }
  | {
      /** Last position: `A SEGUIR · FIM DA SEQUÊNCIA` / `Terminar treino` (scrolls to the key, does not finish). */
      kind: 'end';
      onPress: () => void;
    }
  | {
      /** Ad-hoc workout with no exercises. */
      kind: 'add';
      onPress: () => void;
    };

export type WorkoutStripProps = {
  feito?: StripFeito | null;
  now?: StripNow | null;
  /** Rest / hold line tapped: scroll the RestBar into view (close a sheet first). */
  onNowPress?: () => void;
  next: StripNext;
  /** A superset is focused: the kicker reads `A SEGUIR · DEPOIS DO BI-SET`. */
  inGroup?: boolean;
  /** FEITO left the strip (too tall): show `Corrigir: …` at the top of the Sequência sheet instead. */
  onFeitoHidden?: (hidden: boolean) => void;
};

const CAP = fontScale.strip;

/** True while the software keyboard is on screen. */
function useKeyboardVisible() {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setUp(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setUp(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return up;
}

export function WorkoutStrip({ feito, now: nowLine, onNowPress, next, inGroup, onFeitoHidden }: WorkoutStripProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const keyboard = useKeyboardVisible();
  const counting = nowLine?.kind === 'rest' || nowLine?.kind === 'hold';
  const now = useClock(counting && !keyboard);
  const compact = PixelRatio.getFontScale() > 1.3;

  // ---- 25 % cap: drop FEITO, then the readout. Keyed by what is shown, so new content re-checks. ----
  const sig = `${feito?.key ?? ''}|${next.kind === 'next' ? next.name : next.kind}|${nowLine?.kind ?? ''}|${compact}`;
  const [shed, setShed] = useState<{ sig: string; level: number }>({ sig: '', level: 0 });
  const level = shed.sig === sig ? shed.level : 0;
  const maxH = height * 0.25;
  const onLayout = (e: LayoutChangeEvent) => {
    if (e.nativeEvent.layout.height <= maxH + 0.5 || level >= 2) return;
    setShed({ sig, level: level === 0 && feito ? 1 : 2 });
  };
  const showFeito = !!feito && level === 0;
  const showReadout = level < 2;
  const feitoHidden = !!feito && !showFeito;
  useEffect(() => { onFeitoHidden?.(feitoHidden); }, [feitoHidden, onFeitoHidden]);

  if (keyboard) return null;

  // ---- now line ----
  let nowLabel: string | null = null;
  let nowTime: string | null = null;
  let nowSpoken = '';
  let hopTarget: string | null = null;
  if (nowLine?.kind === 'rest') {
    const left = now ? Math.min(nowLine.total, secondsLeft(nowLine.endsAt, now)) : nowLine.total;
    nowLabel = left > 0 ? 'Descanso' : 'Descanso acabou';
    nowTime = mmss(left);
    // Spoken label changes only at 30 s / 10 s / end, never every second (RestBar owns the live region).
    const mark = announceMark(left);
    nowSpoken = mark === 0 ? 'Descanso acabou' : mark ? `Descanso, ${spokenDuration(mark)}` : `Descanso, mais de 30 segundos`;
  } else if (nowLine?.kind === 'hold') {
    const prep = !now || now < nowLine.prepEndsAt;
    const left = now ? Math.min(prep ? nowLine.prep : nowLine.total, secondsLeft(prep ? nowLine.prepEndsAt : nowLine.endsAt, now)) : nowLine.prep;
    nowLabel = prep ? 'Posicione-se' : 'Segure';
    nowTime = mmss(left);
    nowSpoken = prep ? 'Posicione-se' : 'Segure';
  } else if (nowLine?.kind === 'hop') {
    hopTarget = nowLine.target;
    nowSpoken = `Sem descanso: emende em ${hopTarget}`;
  }
  const nowHint = 'Mostra o cronômetro e os botões de descanso';

  // ---- A SEGUIR ----
  const kicker = next.kind === 'end' ? 'A seguir · fim da sequência' : inGroup ? 'A seguir · depois do bi-set' : 'A seguir';
  const nextName = next.kind === 'next' ? next.name : next.kind === 'end' ? 'Terminar treino' : 'Adicionar exercício';
  const readout = next.kind === 'next' && showReadout ? next.readout : undefined;
  const nextSpoken = next.kind === 'next'
    ? `${inGroup ? 'A seguir, depois do bi-set' : 'A seguir'}: ${next.name}${next.spokenReadout ?? next.readout ? `, ${next.spokenReadout ?? next.readout}` : ''}. Ver sequência`
    : next.kind === 'end' ? 'A seguir: fim da sequência. Ir para terminar treino' : 'A seguir: adicionar exercício';

  const feitoSpoken = feito ? feito.spoken ?? `Feito: ${feito.code} de ${feito.name}, ${feito.value}. Corrigir` : '';

  return (
    <View
      onLayout={onLayout}
      accessibilityRole="summary" accessibilityLabel="Agora e a seguir"
      style={{ backgroundColor: c.object, borderTopWidth: 1, borderTopColor: c.seam, paddingHorizontal: 24, paddingBottom: insets.bottom }}
    >
      {showFeito && feito ? (
        <Pressable onPress={feito.onPress} accessibilityRole="button" accessibilityLabel={feitoSpoken} style={({ pressed }) => [st.row, pressed && st.pressed]}>
          <Led state="off" />
          <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={CAP}>Feito · {feito.code}</Text>
          {compact ? <View style={{ flex: 1 }} /> : (
            <Text style={[type.small, { flex: 1 }]} numberOfLines={1} maxFontSizeMultiplier={CAP}>
              {feito.name} · {feito.value}
            </Text>
          )}
          <Text style={[type.button, { textDecorationLine: 'underline' }]} maxFontSizeMultiplier={CAP}>corrigir</Text>
        </Pressable>
      ) : null}

      {compact ? (
        // One stacked block: `1:24 · A SEGUIR` / name on its own line / readout.
        <Pressable
          onPress={next.onPress} accessibilityRole="button"
          accessibilityLabel={`${nowSpoken ? `${nowSpoken}. ` : ''}${nextSpoken}`}
          style={({ pressed }) => [{ minHeight: 56, paddingVertical: 8, borderTopWidth: showFeito ? 1 : 0, borderTopColor: c.seam, flexDirection: 'row', alignItems: 'center', gap: 8 }, pressed && st.pressed]}
        >
          <View style={{ flex: 1 }}>
            <Text style={type.label} maxFontSizeMultiplier={CAP}>
              {hopTarget ? 'Sem descanso · ' : nowTime ? `${nowLabel === 'Descanso' ? '' : `${nowLabel} `}${nowTime} · ` : ''}{kicker}
            </Text>
            <Text style={[type.heading, { color: c.ink }]} numberOfLines={2} maxFontSizeMultiplier={CAP}>
              {hopTarget ? `emende em ${hopTarget}` : nextName}
            </Text>
            {hopTarget && next.kind === 'next' ? (
              <Text style={[type.label, { color: c.ink }]} numberOfLines={2} maxFontSizeMultiplier={CAP}>Depois: {next.name}</Text>
            ) : readout ? (
              <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={CAP}>{readout}</Text>
            ) : null}
          </View>
          <Icon name="chevron_right" size={20} color={c.ink2} />
        </Pressable>
      ) : (
        <>
          {nowTime != null ? (
            <Pressable
              onPress={onNowPress} disabled={!onNowPress} accessibilityRole="button" accessibilityLabel={nowSpoken} accessibilityHint={nowHint}
              style={({ pressed }) => [st.row, showFeito && st.seamTop, pressed && st.pressed]}
            >
              <Text style={[type.label, { flex: 1 }]} maxFontSizeMultiplier={CAP}>{nowLabel}</Text>
              <SubtleNumber text={nowTime} style={[type.data, { fontSize: 22, lineHeight: 26 }]} maxFontSizeMultiplier={CAP} />
            </Pressable>
          ) : hopTarget ? (
            <View accessible accessibilityLabel={nowSpoken} style={[st.row, showFeito && st.seamTop]}>
              <Text style={type.label} maxFontSizeMultiplier={CAP}>Sem descanso</Text>
              <Text style={[type.heading, { flex: 1, fontSize: 18, lineHeight: 24 }]} numberOfLines={2} maxFontSizeMultiplier={CAP}>emende em {hopTarget}</Text>
            </View>
          ) : null}
          <Pressable
            onPress={next.onPress} accessibilityRole="button" accessibilityLabel={nextSpoken}
            style={({ pressed }) => [st.row, (showFeito || nowTime != null || hopTarget) && st.seamTop, pressed && st.pressed]}
          >
            <View style={{ flex: 1, paddingVertical: 6 }}>
              <Text style={type.label} maxFontSizeMultiplier={CAP}>{kicker}</Text>
              <Text style={[type.heading, { fontSize: 18, lineHeight: 24 }]} numberOfLines={2} maxFontSizeMultiplier={CAP}>{nextName}</Text>
            </View>
            {readout ? <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={CAP}>{readout}</Text> : null}
            <Icon name="chevron_right" size={20} color={c.ink2} />
          </Pressable>
        </>
      )}
    </View>
  );
}

const st = {
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10 } as const,
  seamTop: { borderTopWidth: 1, borderTopColor: c.seam } as const,
  pressed: { opacity: 0.6 } as const,
};
