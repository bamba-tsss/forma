import { Image } from 'expo-image';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, TextInput, View, type ColorValue, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { imageUrl } from '../library';
import { Icon, type IconName } from './Icon';
import { c, f, glow, line, m3, motion, r, sp, t } from './theme';

/**
 * UI kit in the GSP "minimal dark" style (.design/branding/_style-minimal-dark/patterns/STYLE.md):
 * layered slate surfaces with 1px low-opacity hairlines, soft 12–16 corners, one amber accent that
 * glows on the primary action, soft-press (scale 0.98) instead of bouncy morphs.
 */

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled().then((v) => (reduceMotion = v)).catch(() => {});

/** Press feedback shared by buttons: the corners tighten (pill → rounded square) and it shrinks a bit. */
function usePressMorph(from: number, to: number) {
  const [v] = useState(() => new Animated.Value(0));
  const go = (n: number) => {
    if (reduceMotion) return v.setValue(0);
    Animated.spring(v, { toValue: n, useNativeDriver: false, ...motion.spring }).start();
  };
  return {
    onPressIn: () => go(1),
    onPressOut: () => go(0),
    style: {
      borderRadius: v.interpolate({ inputRange: [0, 1], outputRange: [from, to] }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.98] }) }],
    },
  };
}

type CardKind = 'filled' | 'high' | 'hero' | 'outlined' | 'warn';
const cardBg: Record<CardKind, ColorValue> = {
  filled: m3.surfaceContainer,
  high: m3.surfaceContainerHigh,
  hero: m3.surfaceContainer,
  outlined: 'transparent',
  warn: m3.warnContainer,
};
const cardLine: Record<CardKind, string> = {
  filled: line.soft,
  high: line.mid,
  hero: line.amber,
  outlined: line.mid,
  warn: 'rgba(251,146,60,0.25)',
};
/** Hero cards: amber hairline, a faint warm wash from the top and an ambient glow. */
const heroStyle = {
  boxShadow: glow.card,
  backgroundImage: 'linear-gradient(180deg, rgba(245,158,11,0.10) 0%, rgba(245,158,11,0.02) 60%, rgba(245,158,11,0) 100%)',
};

export function Card({ children, style, kind = 'filled', onPress }: { children: ReactNode; style?: ViewStyle; kind?: CardKind; onPress?: () => void }) {
  const body = (
    <View style={[s.card, { backgroundColor: cardBg[kind], borderColor: cardLine[kind] }, kind === 'hero' && heroStyle, style]}>
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] }]}>
      {body}
    </Pressable>
  );
}

type ButtonKind = 'primary' | 'ghost' | 'outlined' | 'danger' | 'link';

export function Button({ title, onPress, kind = 'primary', small, large, disabled, icon }: {
  title: string; onPress: () => void; kind?: ButtonKind; small?: boolean; large?: boolean; disabled?: boolean; icon?: IconName;
}) {
  const height = large ? 64 : small ? 40 : 52;
  const radius = large ? r.lg : r.md;
  const morph = usePressMorph(radius, radius - 2);
  const bg = { primary: m3.primary, ghost: m3.surfaceContainerHigh, outlined: 'transparent', danger: m3.errorContainer, link: 'transparent' }[kind];
  const ink = { primary: m3.onPrimary, ghost: m3.onSurface, outlined: m3.primary, danger: m3.onErrorContainer, link: m3.primary }[kind];
  const edge = { primary: undefined, ghost: line.mid, outlined: line.strong, danger: 'rgba(248,113,113,0.22)', link: undefined }[kind];
  // Disabled primary turns slate (a 38% amber reads as muddy brown on the dark layers).
  const off = disabled && kind === 'primary';
  const fs = large ? 18 : small ? 14 : 16;
  return (
    <Pressable onPress={onPress} disabled={disabled} onPressIn={morph.onPressIn} onPressOut={morph.onPressOut} accessibilityRole="button" style={kind === 'link' ? { alignSelf: 'center' } : undefined}>
      <Animated.View
        style={[
          s.btn,
          { height, backgroundColor: off ? m3.surfaceContainerHigh : bg, paddingHorizontal: small ? 16 : 24 },
          off && { borderWidth: 1, borderColor: line.soft },
          edge && { borderWidth: 1, borderColor: edge },
          kind === 'primary' && !disabled && { boxShadow: glow.button },
          disabled && !off && { opacity: 0.38 },
          morph.style,
        ]}
      >
        {icon ? <Icon name={icon} size={large ? 24 : small ? 18 : 20} color={off ? m3.outline : ink} /> : null}
        <Text style={[t.label, { fontSize: fs, color: off ? m3.outline : ink, fontFamily: kind === 'primary' ? f.bold : f.semibold }]}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

/**
 * A button that asks for a second tap instead of a system pop-up (pop-ups don't work in every
 * browser, and a second tap is quicker with sweaty hands). Resets after 4 seconds.
 */
export function ConfirmButton({ title, confirmTitle, onConfirm, kind = 'danger', small, large, icon }: {
  title: string; confirmTitle: string; onConfirm: () => void | Promise<void>; kind?: ButtonKind; small?: boolean; large?: boolean; icon?: IconName;
}) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);
  const press = async () => {
    if (!armed) return setArmed(true);
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); setArmed(false); }
  };
  return <Button title={armed ? confirmTitle : title} kind={kind} small={small} large={large} icon={armed ? 'check' : icon} disabled={busy} onPress={press} />;
}

/** M3 icon button: standard (no container), tonal or filled. */
export function IconButton({ name, onPress, color, bg, size = 40, disabled, label, kind = 'tonal' }: {
  name: IconName; onPress: () => void; color?: ColorValue; bg?: ColorValue; size?: number; disabled?: boolean; label: string; kind?: 'standard' | 'tonal' | 'filled';
}) {
  const morph = usePressMorph(size / 2, size / 2.4);
  const off = disabled && kind === 'filled' && !bg;
  const back = off ? m3.surfaceContainerHigh : bg ?? { standard: 'transparent', tonal: m3.surfaceContainerHigh, filled: m3.primary }[kind];
  const ink = off ? m3.outline : color ?? { standard: m3.onSurfaceVariant, tonal: m3.onSurface, filled: m3.onPrimary }[kind];
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} onPressIn={morph.onPressIn} onPressOut={morph.onPressOut}>
      <Animated.View style={[{ width: size, height: size, backgroundColor: back, alignItems: 'center', justifyContent: 'center', opacity: disabled && !off ? 0.38 : 1 },
        (kind === 'tonal' || off) && !bg && { borderWidth: 1, borderColor: line.soft }, kind === 'filled' && !disabled && { boxShadow: glow.buttonPressed }, morph.style]}>
        <Icon name={name} size={Math.round(size * 0.55)} color={ink} />
      </Animated.View>
    </Pressable>
  );
}

/** Section title inside a card: icon + title, optional trailing element (chevron, edit). */
export function Label({ icon, children, right, color = m3.onSurfaceVariant }: { icon?: IconName; children: ReactNode; right?: ReactNode; color?: ColorValue }) {
  return (
    <Row style={{ gap: 8 }}>
      {icon ? <Icon name={icon} size={18} color={color} /> : null}
      <Text style={[t.label, { color, flex: 1 }]}>{children}</Text>
      {right}
    </Row>
  );
}

/** Big round icon on a tonal disc: the leading visual of a card or empty state. */
export function Avatar({ icon, bg = m3.surfaceContainerHigh, color = m3.onSurface, size = 40 }: { icon: IconName; bg?: ColorValue; color?: ColorValue; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: line.soft }}>
      <Icon name={icon} size={Math.round(size * 0.55)} color={color} />
    </View>
  );
}

/** Large screen title for the tab screens: a small amber mono kicker above a Space Grotesk headline. */
export function ScreenHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Row style={{ paddingTop: insets.top + sp(8), paddingBottom: sp(3), alignItems: 'flex-end' }}>
      <View style={{ flex: 1, gap: 6 }}>
        {sub ? <Text style={[t.tiny, { color: m3.primary, textTransform: 'uppercase' }]}>{sub}</Text> : null}
        <Text style={[t.h1, { fontSize: 36, lineHeight: 40, letterSpacing: -1 }]}>{title}</Text>
      </View>
      {right}
    </Row>
  );
}

/** Filter chip (pill): amber tint when selected, with a leading check. */
export function Chip({ label, on, onPress, color, icon }: { label: string; on?: boolean; onPress?: () => void; color?: ColorValue; icon?: IconName }) {
  const selBg = color ? color : 'rgba(245,158,11,0.14)';
  const selInk = color ? m3.surface : m3.primary;
  const selEdge = color ? color : line.amber;
  const lead = on ? 'check' : icon;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}
      style={({ pressed }) => [s.chip, on && { backgroundColor: selBg, borderColor: selEdge }, lead && { paddingLeft: 10 }, pressed && { opacity: 0.85 }]}>
      {lead ? <Icon name={lead} size={18} color={on ? selInk : m3.onSurfaceVariant} /> : null}
      <Text style={[t.label, { color: on ? selInk : m3.onSurfaceVariant }]} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

/**
 * M3 Expressive connected button group (single select): segments touch with a 2 dp gap, outer
 * corners fully round, inner corners small; the selected one morphs to a full pill.
 * `mark` puts a small dot on one option (e.g. "next in your rotation").
 */
export function ButtonGroup<K extends string>({ options, value, onChange, mark, selBg = m3.primary, selInk = m3.onPrimary, bg = m3.surfaceContainerHigh, ink = m3.onSurface }: {
  options: { key: K; label: string; sub?: string }[]; value: K | null; onChange: (k: K) => void; mark?: K | null;
  selBg?: ColorValue; selInk?: ColorValue; bg?: ColorValue; ink?: ColorValue;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }} accessibilityRole="radiogroup">
      {options.map((o, i) => (
        <GroupSegment key={o.key} first={i === 0} last={i === options.length - 1} on={o.key === value} marked={o.key === mark}
          label={o.label} sub={o.sub} onPress={() => onChange(o.key)} selBg={selBg} selInk={selInk} bg={bg} ink={ink} />
      ))}
    </View>
  );
}

function GroupSegment({ first, last, on, marked, label, sub, onPress, selBg, selInk, bg, ink }: {
  first: boolean; last: boolean; on: boolean; marked: boolean; label: string; sub?: string; onPress: () => void;
  selBg: ColorValue; selInk: ColorValue; bg: ColorValue; ink: ColorValue;
}) {
  const [v] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    if (reduceMotion) v.setValue(on ? 1 : 0);
    else Animated.spring(v, { toValue: on ? 1 : 0, useNativeDriver: false, ...motion.spring }).start();
  }, [on, v]);
  const inner = v.interpolate({ inputRange: [0, 1], outputRange: [4, 12] });
  return (
    <Pressable onPress={onPress} style={{ flex: 1 }} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={label + (sub ? `, ${sub}` : '')}>
      {({ pressed }) => (
        <Animated.View style={{
          minHeight: 56, paddingHorizontal: 6, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', gap: 2,
          backgroundColor: on ? selBg : bg, opacity: pressed ? 0.85 : 1,
          borderWidth: 1, borderColor: on ? 'transparent' : line.soft, boxShadow: on ? glow.buttonPressed : undefined,
          borderTopLeftRadius: first ? 14 : inner, borderBottomLeftRadius: first ? 14 : inner,
          borderTopRightRadius: last ? 14 : inner, borderBottomRightRadius: last ? 14 : inner,
        }}>
          {marked ? <View style={{ position: 'absolute', top: 7, right: 9, width: 6, height: 6, borderRadius: 3, backgroundColor: on ? selInk : m3.primary }} /> : null}
          <Text style={[t.label, { color: on ? selInk : ink, fontFamily: on ? f.bold : f.semibold }]} numberOfLines={1}>{label}</Text>
          {sub ? <Text style={[t.tiny, { color: on ? selInk : m3.onSurfaceVariant, opacity: 0.85 }]} numberOfLines={1}>{sub}</Text> : null}
        </Animated.View>
      )}
    </Pressable>
  );
}

/**
 * M3 switch: 52 × 32 track; the off thumb is small and outlined, it grows and slides over with a
 * spring when on (with a check), and widens while pressed. Colors swap, size and position move.
 */
export function Switch({ value, onChange, label, disabled }: { value: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  const [pos] = useState(() => new Animated.Value(value ? 1 : 0));
  const [press] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.spring(pos, { toValue: value ? 1 : 0, useNativeDriver: false, ...motion.spring });
    if (reduceMotion) pos.setValue(value ? 1 : 0);
    else anim.start();
    return () => anim.stop();
  }, [value, pos]);
  const pressTo = (to: number) => Animated.timing(press, { toValue: to, duration: motion.quick, easing: motion.smoothOut, useNativeDriver: false }).start();
  const base = pos.interpolate({ inputRange: [0, 1], outputRange: [16, 24] });
  const size = Animated.add(base, press.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }));
  const center = pos.interpolate({ inputRange: [0, 1], outputRange: [16, 36] });
  return (
    <Pressable onPress={() => onChange(!value)} onPressIn={() => pressTo(1)} onPressOut={() => pressTo(0)} disabled={disabled} hitSlop={8}
      accessibilityRole="switch" accessibilityState={{ checked: value, disabled }} accessibilityLabel={label}
      style={{ opacity: disabled ? 0.38 : 1 }}>
      <View style={{
        width: 52, height: 32, borderRadius: 16, borderWidth: 2,
        backgroundColor: value ? m3.primary : m3.surfaceContainerHigh, borderColor: value ? m3.primary : m3.outline,
        boxShadow: value ? glow.buttonPressed : undefined,
      }}>
        <Animated.View style={{
          position: 'absolute', top: 14, left: Animated.subtract(center, 2), width: 0, height: 0,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Animated.View style={{
            width: size, height: size, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
            backgroundColor: value ? m3.onPrimary : m3.outline,
          }}>
            {value ? <Icon name="check" size={16} color={m3.primary} /> : null}
          </Animated.View>
        </Animated.View>
      </View>
    </Pressable>
  );
}

/** Number with − / + buttons and direct typing. */
export function Stepper({ value, onChange, step, suffix, width = 64 }: {
  value: number | null; onChange: (v: number | null) => void; step: number; suffix?: string; width?: number;
}) {
  const [text, setText] = useState(value == null ? '' : String(value));
  useEffect(() => setText(value == null ? '' : String(value)), [value]);
  const bump = (d: number) => onChange(Math.max(0, Math.round(((value ?? 0) + d) * 100) / 100));
  return (
    <View style={s.stepper}>
      <IconButton name="remove" label="menos" size={36} onPress={() => bump(-step)} />
      <View style={{ alignItems: 'center' }}>
        <TextInput
          value={text}
          onChangeText={setText}
          onEndEditing={() => onChange(text === '' ? null : Number(text.replace(',', '.')))}
          onBlur={() => onChange(text === '' ? null : Number(text.replace(',', '.')))}
          keyboardType="decimal-pad"
          selectTextOnFocus
          style={[s.stepInput, { width }]}
        />
        {suffix ? <Text style={s.stepSuffix}>{suffix}</Text> : null}
      </View>
      <IconButton name="add" label="mais" size={36} onPress={() => bump(step)} />
    </View>
  );
}

/** Start ↔ end photo, flipping like a slow GIF, so you remember the movement. */
export function ExerciseImage({ images, size = 'large', still }: { images: string[]; size?: 'large' | 'thumb'; still?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still || images.length < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % images.length), 1100);
    return () => clearInterval(id);
  }, [images.length, still]);
  const dim = size === 'thumb' ? { width: 56, height: 56, borderRadius: r.lg } : { width: '100%' as const, aspectRatio: 4 / 3, borderRadius: r.xl };
  if (!images.length) {
    return <View style={[dim, s.noImg]}><Icon name="fitness_center" size={size === 'thumb' ? 22 : 40} color={m3.outline} /></View>;
  }
  return (
    <View style={[dim, { overflow: 'hidden', backgroundColor: '#fff' }]}>
      {images.map((p, k) => (
        <Image key={p} source={imageUrl(p)} style={[StyleSheet.absoluteFill, { opacity: k === i ? 1 : 0 }]} contentFit="contain" cachePolicy="disk" />
      ))}
      {size === 'large' && images.length > 1 ? (
        <View style={s.imgTag}><Text style={s.imgTagText}>{i === 0 ? 'Início' : 'Fim'}</Text></View>
      ) : null}
    </View>
  );
}

/** 0–10 score as a row of small shapes; the chosen one fills and turns round. */
export function Score({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  const col = (n: number) => (n <= 3 ? c.good : n <= 5 ? c.warn : c.bad);
  return (
    <View style={{ gap: 8 }}>
      <Text style={t.small}>{label}{value != null ? <Text style={{ color: col(value), fontFamily: f.displayBold }}>{`  ${value}/10`}</Text> : ''}</Text>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: 11 }, (_, n) => {
          const on = value === n;
          return (
            <Pressable key={n} onPress={() => onChange(on ? null : n)} accessibilityLabel={`${label} ${n}`}
              style={[s.score, on && { backgroundColor: col(n), borderRadius: 999 }]}>
              <Text style={[s.scoreText, on && { color: m3.surface }]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Progress toward a daily target (protein, calories): M3 Expressive linear indicator. */
export function Bar({ label, value, target, unit, big }: { label: string; value: number; target: number; unit: string; big?: boolean }) {
  const pct = target ? Math.min(1, value / target) : 0;
  const over = value > target * 1.08;
  const [w] = useState(() => new Animated.Value(pct));
  useEffect(() => {
    if (reduceMotion) return w.setValue(pct);
    Animated.timing(w, { toValue: pct, duration: motion.slow, easing: motion.smoothOut, useNativeDriver: false }).start();
  }, [pct, w]);
  const h = big ? 16 : 10;
  const fill = over ? m3.error : m3.primary;
  return (
    <View style={{ gap: 6 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Text style={t.small}>{label}</Text>
        <Text style={[t.small, { color: m3.onSurface }]}>
          <Text style={[t.num, { fontSize: big ? 20 : 15 }]}>{Math.round(value)}</Text> / {target} {unit}
        </Text>
      </Row>
      <View style={{ height: h, flexDirection: 'row', alignItems: 'center' }}>
        <Animated.View style={{ width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), height: h, backgroundColor: fill, borderRadius: h / 2, boxShadow: over ? undefined : '0px 0px 10px 0px rgba(245,158,11,0.35)' }} />
        {pct < 1 ? (
          <View style={{ flex: 1, height: h, marginLeft: pct > 0 ? 4 : 0, backgroundColor: m3.surfaceContainerHighest, borderRadius: h / 2, justifyContent: 'center', alignItems: 'flex-end', paddingRight: (h - 4) / 2 }}>
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: fill }} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** Small rounded label (e.g. "Deload", "Week 2 of 4"). */
export function Badge({ label, icon, tone = 'primary' }: { label: string; icon?: IconName; tone?: 'primary' | 'warn' | 'neutral' }) {
  const bg = { primary: 'rgba(245,158,11,0.14)', warn: m3.warnContainer, neutral: m3.surfaceContainerHigh }[tone];
  const ink = { primary: m3.primary, warn: m3.onWarnContainer, neutral: m3.onSurfaceVariant }[tone];
  const edge = { primary: line.amber, warn: 'rgba(251,146,60,0.25)', neutral: line.soft }[tone];
  return (
    <Row style={{ gap: 5, backgroundColor: bg, borderRadius: r.full, borderWidth: 1, borderColor: edge, paddingHorizontal: 10, height: 24, alignSelf: 'flex-start' }}>
      {icon ? <Icon name={icon} size={13} color={ink} /> : null}
      <Text style={[t.tiny, { color: ink, textTransform: 'uppercase' }]}>{label}</Text>
    </Row>
  );
}

/** One line of a list: leading icon, text, trailing element. */
export function ListItem({ icon, title, sub, right, onPress }: { icon?: IconName; title: string; sub?: string; right?: ReactNode; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [{ paddingVertical: sp(2) }, pressed && { opacity: 0.7 }]}>
      <Row style={{ gap: sp(3) }}>
        {icon ? <Avatar icon={icon} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={t.body} numberOfLines={1}>{title}</Text>
          {sub ? <Text style={t.small} numberOfLines={2}>{sub}</Text> : null}
        </View>
        {right}
      </Row>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: sp(2) }, style]}>{children}</View>;
}

/** Text field: elevated slate with a hairline. */
export const inputStyle = {
  backgroundColor: m3.surfaceContainerHigh, color: m3.onSurface, borderRadius: r.md, borderWidth: 1, borderColor: line.soft,
  paddingHorizontal: sp(4), paddingVertical: sp(3), fontSize: 16, fontFamily: f.body,
} as const;

const s = StyleSheet.create({
  card: { borderRadius: r.lg, padding: sp(5), gap: sp(3), borderWidth: 1 },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 14, borderRadius: r.full, borderWidth: 1, borderColor: line.mid },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepInput: { color: m3.onSurface, fontSize: 22, fontFamily: f.displayBold, fontVariant: ['tabular-nums'], textAlign: 'center', paddingVertical: 2 },
  stepSuffix: { color: m3.outline, fontSize: 10, fontFamily: f.mono, letterSpacing: 0.6, marginTop: -2 },
  noImg: { backgroundColor: m3.surfaceContainerHigh, alignItems: 'center', justifyContent: 'center' },
  imgTag: { position: 'absolute', left: 12, top: 12, backgroundColor: m3.inverseSurface, borderRadius: r.sm, paddingHorizontal: 8, paddingVertical: 2 },
  imgTagText: { color: m3.inverseOnSurface, fontSize: 11, fontFamily: f.mono, letterSpacing: 0.6 },
  score: { flex: 1, maxWidth: 40, aspectRatio: 1, borderRadius: r.sm, backgroundColor: m3.surfaceContainerHigh, borderWidth: 1, borderColor: line.soft, alignItems: 'center', justifyContent: 'center' },
  scoreText: { color: m3.onSurfaceVariant, fontSize: 13, fontFamily: f.display },
});
