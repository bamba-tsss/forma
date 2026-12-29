import { Image } from 'expo-image';
import { router, useFocusEffect, usePathname } from 'expo-router';
import { Children, isValidElement, useCallback, useEffect, useEffectEvent, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  AccessibilityInfo, Animated, BackHandler, KeyboardAvoidingView, Modal, PanResponder, PixelRatio, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View,
  type ColorValue, type HostInstance, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { imageUrl } from '../library';
import { currentEmail, syncConfigured } from '../sync';
import { Icon, type IconName } from './Icon';
import { tick, useReduceMotion, type TickKind } from './motion';
import { c, depth, dome, f, motion, num, r, space, sp, type } from './theme';

/**
 * Forma kit: "white objects on white" (.design/branding/forma/patterns/STYLE.md).
 * Modules rise, keys sink, wells recess; colour is a part (a knob, a key face, an LED), never a surface.
 * Every press is a key that sinks (shadow → keyDown, translateY 1, scale 0.98) with a haptic tick.
 * Paired keys (− / +) sit 12 dp apart and never shrink.
 */

const NATIVE = Platform.OS !== 'web';

// =============================================================================================
// Text helpers
// =============================================================================================

/** Plex caps kicker above a title: `01 HOJE`. Write it in natural case; the style uppercases it. */
export function Kicker({ children, color = c.ink2, style }: { children: ReactNode; color?: ColorValue; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.label, { color }, style]} maxFontSizeMultiplier={2}>{children}</Text>;
}

/** Screen title: Hanken Light 38, sentence case. */
export function Title({ children, numberOfLines, style }: { children: ReactNode; numberOfLines?: number; style?: StyleProp<TextStyle> }) {
  return <Text accessibilityRole="header" numberOfLines={numberOfLines} style={[type.title, style]} maxFontSizeMultiplier={2}>{children}</Text>;
}

// =============================================================================================
// LED
// =============================================================================================

export type LedState = 'off' | 'on' | 'caution' | 'notice' | 'flag';

/**
 * 8 dp light. off = ink-3 ring · on = function colour · notice = ink ring (non-body caution: over a target, etc.)
 * · caution = alert (red) ring, BODY warnings only · flag = alert filled, BODY red flags only. No glow.
 */
export function Led({ state = 'on', color = c.ink, size = 8, style }: { state?: LedState; color?: ColorValue; size?: number; style?: StyleProp<ViewStyle> }) {
  const filled = state === 'on' || state === 'flag';
  return (
    <View
      accessible={false}
      style={[{
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: filled ? (state === 'flag' ? c.alert : color) : 'transparent',
        borderWidth: filled ? 0 : 2, borderColor: state === 'caution' ? c.alert : state === 'notice' ? c.ink : c.ink3,
        boxShadow: filled ? depth.led : undefined,
      }, style]}
    />
  );
}

/** LED + its message printed in Plex caps beside it. The words carry the state, never the colour alone. */
export function LedLabel({ state = 'on', color, children, strong, live }: {
  state?: LedState; color?: ColorValue; children: ReactNode; strong?: boolean; live?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityLiveRegion={live ? 'polite' : undefined}>
      <Led state={state} color={color} />
      <Text style={[type.label, strong && { color: c.ink }]} maxFontSizeMultiplier={2}>{children}</Text>
    </View>
  );
}

// =============================================================================================
// Key
// =============================================================================================

export type KeyVariant = 'white' | 'signal' | 'code' | 'icon' | 'done' | 'quiet';

export type KeyProps = {
  title?: string;
  icon?: IconName;
  /** white (default) · signal (one per screen) · code (Plex caps) · icon (square) · done (fills green) · quiet (underlined link) */
  variant?: KeyVariant;
  /** md = 48 dp (default) · lg = 56 dp (workout screen and its sheets) */
  size?: 'md' | 'lg';
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  /** Spoken label; required when there is no title. */
  label?: string;
  hint?: string;
  /** done variant: the set is done (face fills #1A9558, icon becomes Filled). */
  done?: boolean;
  /** Sunk face + ink bar (a selected key). */
  selected?: boolean;
  /** Held down (armed ConfirmKey, busy). */
  held?: boolean;
  /** LED on the key's left (armed ConfirmKey uses a ring). */
  led?: LedState;
  /** Fill the row (alignSelf stretch); keys otherwise keep their natural width and never shrink. */
  wide?: boolean;
  /** Share a row equally with other `grow` keys. */
  grow?: boolean;
  iconFill?: boolean;
  haptic?: TickKind | false;
  style?: StyleProp<ViewStyle>;
};

/** The raised button. Every press sinks; the face never darkens. Legends are always ink. */
export function Key({
  title, icon, variant = 'white', size = 'md', onPress, onLongPress, disabled, label, hint, done = false,
  selected, held, led, wide, grow, iconFill, haptic, style,
}: KeyProps) {
  const h = size === 'lg' ? space.touchWorkout : space.touch;
  const iconOnly = !title;
  const ink = disabled ? c.ink3 : c.ink;
  const [fill] = useState(() => new Animated.Value(done ? 1 : 0));
  const still = useReduceMotion();
  useEffect(() => {
    if (variant !== 'done') return;
    if (still) return fill.setValue(done ? 1 : 0);
    Animated.timing(fill, { toValue: done ? 1 : 0, duration: motion.normal, easing: motion.smoothOut, useNativeDriver: NATIVE }).start();
  }, [done, variant, fill, still]);

  if (variant === 'quiet') {
    return (
      <Pressable
        onPress={onPress} onLongPress={onLongPress} disabled={disabled} accessibilityRole="button"
        accessibilityLabel={label ?? title} accessibilityHint={hint} accessibilityState={{ disabled: !!disabled }}
        style={({ pressed }) => [{ minHeight: h, paddingHorizontal: 4, justifyContent: 'center', alignSelf: wide ? 'stretch' : 'flex-start', flexShrink: 0, opacity: pressed ? 0.6 : 1 }, style]}
      >
        <Text style={[type.button, { color: ink, textDecorationLine: 'underline' }]} maxFontSizeMultiplier={2}>{title}</Text>
      </Pressable>
    );
  }

  const face: ColorValue = selected ? c.well : variant === 'signal' && !disabled ? c.signal : c.object;
  const legend = variant === 'code' ? type.code : type.button;
  const tickKind: TickKind | false = haptic ?? (variant === 'done' && !done ? 'done' : 'press');
  return (
    <Pressable
      onPress={onPress} onLongPress={onLongPress} disabled={disabled}
      onPressIn={tickKind ? () => tick(tickKind) : undefined}
      accessibilityRole="button" accessibilityLabel={label ?? title} accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled, selected: !!selected, checked: variant === 'done' ? done : undefined }}
      hitSlop={size === 'md' ? 4 : 0}
      style={({ pressed }) => {
        const down = (pressed || held) && !disabled;
        return [{
          minHeight: h, minWidth: h, borderRadius: r.key, flexShrink: 0,
          paddingHorizontal: iconOnly ? 0 : size === 'lg' ? 24 : 20,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
          backgroundColor: face,
          backgroundImage: variant === 'signal' && !disabled && !selected ? dome.signal : undefined,
          boxShadow: selected ? depth.well : disabled ? undefined : down ? depth.keyDown : depth.key,
          transform: [{ translateY: down ? 1 : 0 }, { scale: pressed && !disabled ? 0.98 : 1 }],
        }, iconOnly && { width: h }, wide && { alignSelf: 'stretch' }, grow && { flex: 1, flexShrink: 1 }, style];
      }}
    >
      {variant === 'done' ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r.key, backgroundColor: c.setGreenMark, opacity: fill }]} />
      ) : null}
      {led ? <Led state={led} /> : null}
      {variant === 'done' ? (
        <Icon name="check_circle" size={size === 'lg' ? 26 : 24} color={ink} fill={done} />
      ) : icon ? (
        <Icon name={icon} size={size === 'lg' || iconOnly ? 24 : 20} color={ink} fill={iconFill} />
      ) : null}
      {title ? <Text style={[legend, { color: ink, flexShrink: 1 }]} maxFontSizeMultiplier={2}>{title}</Text> : null}
      {selected ? <View pointerEvents="none" style={s.selBar} /> : null}
    </Pressable>
  );
}

// =============================================================================================
// ConfirmKey (tap twice; never a system pop-up)
// =============================================================================================

/**
 * Destructive action: first tap arms it (legend swaps to `confirmTitle`, key stays sunk, ring LED,
 * announced), second tap within 8 s (15 s with a screen reader) fires `onConfirm`.
 */
export function ConfirmKey({ title, confirmTitle, onConfirm, onArmedChange, icon = 'delete', variant = 'white', size = 'md', label, wide, style }: {
  title?: string; confirmTitle: string; onConfirm: () => void | Promise<void>; icon?: IconName;
  /** Fires when the key arms or disarms (tap, timeout, confirm), so a row can reword itself. */
  onArmedChange?: (armed: boolean) => void;
  variant?: 'white' | 'quiet'; size?: 'md' | 'lg'; label?: string; wide?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const [armed, setArmed] = useState(0); // armed window in ms, 0 = not armed
  const [busy, setBusy] = useState(false);
  const isArmed = armed > 0;
  const armedChanged = useEffectEvent((a: boolean) => onArmedChange?.(a));
  useEffect(() => { armedChanged(isArmed); }, [isArmed]);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(0), armed);
    return () => clearTimeout(id);
  }, [armed]);
  const press = async () => {
    if (!armed) {
      const reader = await AccessibilityInfo.isScreenReaderEnabled().catch(() => false);
      setArmed(reader ? 15000 : 8000);
      AccessibilityInfo.announceForAccessibility(confirmTitle);
      return;
    }
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); setArmed(0); }
  };
  if (variant === 'quiet') {
    return <Key variant="quiet" title={armed ? confirmTitle : title} label={armed ? confirmTitle : label ?? title} onPress={press} disabled={busy} size={size} wide={wide} style={style} />;
  }
  return (
    <Key
      title={title ? (armed ? confirmTitle : title) : undefined} icon={icon} iconFill={!!armed && !title}
      label={armed ? confirmTitle : label ?? title} onPress={press} disabled={busy} size={size}
      held={!!armed} led={armed && title ? 'off' : undefined} wide={wide} style={style}
    />
  );
}

// =============================================================================================
// KeyGroup (single select in one well)
// =============================================================================================

export type KeyOption<K extends string> = { key: K; label: string; sub?: string; a11y?: string };

/**
 * Connected keys sharing one well: the selected key is sunk (well face, flush with the track) and
 * carries a 2 × 20 dp ink bar; the others stay raised. `mark` = an 8 dp ink LED top-right
 * ("next in rotation"). `onClear` turns on toggle mode (tap the selected key again = none).
 * Wraps instead of shrinking at large text or on narrow phones.
 */
export function KeyGroup<K extends string>({ options, value, onChange, onClear, mark, code, size = 'md', label }: {
  options: KeyOption<K>[]; value: K | null; onChange: (k: K) => void; onClear?: () => void;
  mark?: K | null; code?: boolean; size?: 'md' | 'lg'; label?: string;
}) {
  const { width } = useWindowDimensions();
  const wrap = options.length >= 4 && (PixelRatio.getFontScale() > 1.3 || width < 380);
  return (
    <View
      accessibilityRole="radiogroup" accessibilityLabel={label}
      style={{ flexDirection: 'row', flexWrap: wrap ? 'wrap' : 'nowrap', gap: 4, padding: 4, borderRadius: r.key, backgroundColor: c.well, boxShadow: depth.well }}
    >
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPressIn={() => tick('select')}
            onPress={() => (on && onClear ? onClear() : onChange(o.key))}
            accessibilityRole="radio" accessibilityState={{ checked: on, selected: on }}
            accessibilityLabel={o.a11y ?? o.label + (o.sub ? `, ${o.sub}` : '') + (o.key === mark ? ', próximo na rotação' : '')}
            style={({ pressed }) => ({
              flexGrow: 1, flexBasis: wrap ? '45%' : 0, minHeight: size === 'lg' ? space.touchWorkout : space.touch,
              borderRadius: r.well, paddingHorizontal: 4, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', gap: 2,
              backgroundColor: on ? c.well : c.object,
              boxShadow: on ? undefined : pressed ? depth.keyDown : depth.key,
              transform: [{ translateY: pressed && !on ? 1 : 0 }],
            })}
          >
            <Text numberOfLines={2} style={[code ? type.code : type.button, { color: on ? c.ink : c.ink2, textAlign: 'center' }]} maxFontSizeMultiplier={2}>{o.label}</Text>
            {o.sub ? <Text numberOfLines={1} style={[type.label, { color: on ? c.ink : c.ink2 }]} maxFontSizeMultiplier={2}>{o.sub}</Text> : null}
            {o.key === mark ? <Led state="on" color={c.ink} style={{ position: 'absolute', top: 6, right: 6 }} /> : null}
            {on ? <View pointerEvents="none" style={s.selBar} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

// =============================================================================================
// Knob (domed round key: the only place colour lives besides LEDs)
// =============================================================================================

export type KnobColor = 'white' | 'signal' | 'food' | 'back';
const knobSize = { sm: 48, md: 56, lg: 64, hero: 80 } as const;
const knobBase: Record<KnobColor, ColorValue> = { white: c.object, signal: c.signal, food: c.food, back: c.back };

/** Round domed key. Orange = press next (one per screen), yellow = add meal, blue = back, white = the rest. */
export function Knob({ color = 'white', size = 'md', icon, legend, onPress, label, disabled, style }: {
  color?: KnobColor; size?: keyof typeof knobSize; icon?: IconName; legend?: string; onPress?: () => void;
  label?: string; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const d = knobSize[size];
  const col: KnobColor = disabled ? 'white' : color;
  const ink = disabled ? c.ink3 : c.ink;
  const body = (pressed: boolean) => [{
    width: d, height: d, borderRadius: d / 2, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 2,
    backgroundColor: knobBase[col], backgroundImage: dome[col === 'white' ? 'white' : col],
    boxShadow: pressed ? depth.keyDown : d >= 64 ? depth.dome : depth.key,
    transform: [{ translateY: pressed ? 1 : 0 }, { scale: pressed ? 0.98 : 1 }],
  }, style];
  const inner = (
    <>
      {icon ? <Icon name={icon} size={d >= 56 && !legend ? 24 : 20} color={ink} /> : null}
      {legend ? <Text style={[type.label, { color: ink }]} maxFontSizeMultiplier={1.3}>{legend}</Text> : null}
    </>
  );
  if (!onPress) return <View accessible={!!label} accessibilityLabel={label} style={body(false)}>{inner}</View>;
  return (
    <Pressable onPress={onPress} onPressIn={() => tick('press')} disabled={disabled} accessibilityRole="button"
      accessibilityLabel={label ?? legend} accessibilityState={{ disabled: !!disabled }} style={({ pressed }) => body(pressed && !disabled)}>
      {inner}
    </Pressable>
  );
}

// =============================================================================================
// Well, Field, WellChip, Meter
// =============================================================================================

/** A recess in the material: inputs, tracks, photo windows. */
export function Well({ children, style, radius = r.well, edge }: { children?: ReactNode; style?: StyleProp<ViewStyle>; radius?: number; edge?: boolean }) {
  return (
    <View style={[{ backgroundColor: c.well, borderRadius: radius, boxShadow: depth.well }, edge && { borderWidth: 1, borderColor: c.edge }, style]}>
      {children}
    </View>
  );
}

/** 2 dp ink focus ring, 2 dp outside the element (keyboard / text focus). Layout never moves. */
function FocusRing({ on, radius, children, style }: { on: boolean; radius: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ margin: -4, padding: 2, borderWidth: 2, borderRadius: radius + 4, borderColor: on ? c.ink : 'transparent' }, style]}>
      {children}
    </View>
  );
}

/** Text input in a well with a 1 dp edge; persistent label above, optional helper line under. */
export function Field({ label, helper, workout, style, inputStyle: inStyle, onFocus, onBlur, multiline, ...rest }: TextInputProps & {
  label?: string; helper?: string; workout?: boolean; style?: StyleProp<ViewStyle>; inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text style={type.label} maxFontSizeMultiplier={2}>{label}</Text> : null}
      <FocusRing on={focused} radius={r.well}>
        <TextInput
          accessibilityLabel={rest.accessibilityLabel ?? label}
          placeholderTextColor={c.ink3}
          cursorColor={c.ink}
          selectionColor={c.signalInk}
          multiline={multiline}
          maxFontSizeMultiplier={2}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={[s.field, { minHeight: workout ? space.touchWorkout : space.touch }, multiline && { paddingVertical: 12, textAlignVertical: 'top' }, inStyle]}
          {...rest}
        />
      </FocusRing>
      {helper ? <Text style={type.small} accessibilityLiveRegion="polite">{helper}</Text> : null}
    </View>
  );
}

/** Read-only code in a small well: `CICLO 2/4`, `DESCARGA`. Optional LED before it. */
export function WellChip({ label, led, ledColor }: { label: string; led?: LedState; ledColor?: ColorValue }) {
  return (
    <View style={s.chip}>
      {led ? <Led state={led} color={ledColor} /> : null}
      <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{label}</Text>
    </View>
  );
}

/** Progress to a target: well track, flat fill (food yellow or ink 3), ink end cap, readout in ink. */
export function Meter({ value, target, label, unit, fill = 'food', height = 10, hideReadout }: {
  value: number; target: number; label?: string; unit?: string; fill?: 'food' | 'ink'; height?: number;
  /** Hide the label row (the screen already prints the number big); the spoken value stays. */
  hideReadout?: boolean;
}) {
  const pct = target ? Math.min(1, Math.max(0, value / target)) : 0;
  const over = value > target * 1.08;
  const still = useReduceMotion();
  const [w] = useState(() => new Animated.Value(pct));
  useEffect(() => {
    if (still) return w.setValue(pct);
    Animated.timing(w, { toValue: pct, duration: motion.slow, easing: motion.smoothOut, useNativeDriver: false }).start();
  }, [pct, w, still]);
  const readout = `${num(Math.round(value), undefined, 0)} / ${num(Math.round(target), undefined, 0)}${unit ? '\u00A0' + unit : ''}`;
  return (
    <View
      style={{ gap: 6 }} accessibilityRole="progressbar"
      accessibilityLabel={label} accessibilityValue={{ min: 0, max: Math.round(target), now: Math.round(value), text: readout }}
    >
      {hideReadout ? null : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          {label ? <Text style={[type.small, { flexShrink: 1 }]}>{label}</Text> : <View />}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {over ? <Led state="notice" /> : null}
            <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{readout}</Text>
          </View>
        </View>
      )}
      <View style={{ height, borderRadius: height / 2, backgroundColor: c.well, boxShadow: depth.well, overflow: 'hidden' }}>
        <Animated.View style={{
          height, borderRadius: height / 2, backgroundColor: fill === 'food' ? c.food : c.ink3,
          borderRightWidth: pct > 0 ? 2 : 0, borderRightColor: c.ink,
          width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }} />
      </View>
    </View>
  );
}

// =============================================================================================
// Module, Seam, ModuleHeader
// =============================================================================================

/** The raised white card. Parts inside are split by seams, never by nested cards. */
export function Module({ children, style, onPress, label, flat }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string; flat?: boolean;
}) {
  if (!onPress) return <View style={[s.module, flat && { boxShadow: undefined }, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} onPressIn={() => tick('press')} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => [s.module, pressed && { boxShadow: depth.keyDown, transform: [{ translateY: 1 }] }, style]}>
      {children}
    </Pressable>
  );
}

/** 1 dp seam inside a module. */
export function Seam({ inset = 0, style }: { inset?: number; style?: StyleProp<ViewStyle> }) {
  return <View accessible={false} style={[{ height: 1, backgroundColor: c.seam, marginHorizontal: inset }, style]} />;
}

/** Plex caps header inside a module, optional element on the right. */
export function ModuleHeader({ title, right, icon }: { title: string; right?: ReactNode; icon?: IconName }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 }}>
      {icon ? <Icon name={icon} size={16} color={c.ink2} /> : null}
      <Text accessibilityRole="header" style={[type.label, { flex: 1 }]} maxFontSizeMultiplier={2}>{title}</Text>
      {right}
    </View>
  );
}

// =============================================================================================
// StatusRow, StatusModule
// =============================================================================================

/** One 56 dp line of secondary info: light (LED or 32 dp sphere) · one sentence · Plex readout · chevron. */
export function StatusRow({ lead, line, readout, onPress, a11y, lines = 1 }: {
  lead?: ReactNode; line: ReactNode; readout?: string; onPress?: () => void; a11y?: string; lines?: number;
}) {
  const body = (
    <>
      <View style={{ width: 32, alignItems: 'center', justifyContent: 'center' }}>{lead}</View>
      {typeof line === 'string'
        ? <Text style={[type.small, { color: c.ink, flex: 1 }]} numberOfLines={lines}>{line}</Text>
        : <View style={{ flex: 1 }}>{line}</View>}
      {readout ? <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{readout}</Text> : null}
      {onPress ? <Icon name="chevron_right" size={20} color={c.ink2} /> : null}
    </>
  );
  const row: ViewStyle = { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: -space.module, paddingHorizontal: space.module, paddingVertical: 8 };
  if (!onPress) return <View accessible accessibilityLabel={a11y} style={row}>{body}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
      style={({ pressed }) => [row, { backgroundColor: pressed ? c.well : 'transparent' }]}>
      {body}
    </Pressable>
  );
}

/** A module of StatusRows split by seams. */
export function StatusModule({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={[s.module, { paddingVertical: 0, overflow: 'hidden' }, style]}>
      {rows.map((row, i) => (
        <View key={i}>
          {i ? <Seam /> : null}
          {row}
        </View>
      ))}
    </View>
  );
}

// =============================================================================================
// ProfileKey, ScreenHeader
// =============================================================================================

/** `person` key at the top-right of the tab screens → Perfil (settings). Ink-3 ring LED when signed out. */
export function ProfileKey() {
  const path = usePathname();
  const [signedOut, setSignedOut] = useState(false);
  useFocusEffect(useCallback(() => {
    let live = true;
    if (syncConfigured) currentEmail().then((e) => { if (live) setSignedOut(!e); }).catch(() => {});
    return () => { live = false; };
  }, []));
  if (path === '/settings') return null;
  return (
    <View>
      <Key variant="icon" icon="person" label={signedOut ? 'Perfil, não conectado' : 'Perfil'} onPress={() => router.push('/settings')} />
      {signedOut ? <Led state="off" style={{ position: 'absolute', top: 6, right: 6 }} /> : null}
    </View>
  );
}

/**
 * Screen header: kicker (`01 HOJE`) → 8 → title (Hanken Light 38). Right: optional key + ProfileKey.
 * `back` draws a back key row above the kicker (stack screens; hides the profile key).
 * `lead` sits left of the title (e.g. CoachSphere 48). `sub` is the old name of `kicker`.
 */
export function ScreenHeader({ title, kicker, sub, right, profile = true, back, lead, titleLines }: {
  title: string; kicker?: string; sub?: string; right?: ReactNode; profile?: boolean;
  back?: boolean | (() => void); lead?: ReactNode; titleLines?: number;
}) {
  const insets = useSafeAreaInsets();
  const k = kicker ?? sub;
  const goBack = typeof back === 'function' ? back : () => (router.canGoBack() ? router.back() : router.replace('/'));
  const showProfile = profile && !back;
  const keys = right || showProfile ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.keyGap }}>
      {right}
      {showProfile ? <ProfileKey /> : null}
    </View>
  ) : null;
  return (
    <View style={{ paddingTop: insets.top + 8, paddingBottom: 16, gap: 8 }}>
      {back ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
          <Key variant="icon" icon="arrow_back" label="Voltar" onPress={goBack} />
          {keys}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: back ? undefined : 48, gap: 12 }}>
        <View style={{ flex: 1 }}>{k ? <Kicker>{k}</Kicker> : null}</View>
        {back ? null : keys}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {lead}
        <Title numberOfLines={titleLines} style={{ flex: 1 }}>{title}</Title>
      </View>
    </View>
  );
}

// =============================================================================================
// Sheet
// =============================================================================================

/**
 * Bottom sheet. `host="modal"` (default): RN Modal over everything. `host="inline"`: an overlay
 * inside its parent (the workout column, so it stops at the strip's top edge); place it last in
 * a `position: relative` parent. Scrim tap, swipe down on the grabber, Android back all close it.
 * Content scrolls; KeyboardAvoidingView padding on both platforms.
 */
export function Sheet({ visible, onClose, kicker, title, children, host = 'modal', scrim = 'normal', workout, footer, maxHeight = 0.88 }: {
  visible: boolean; onClose: () => void; kicker?: string; title?: string; children: ReactNode;
  host?: 'modal' | 'inline'; scrim?: 'normal' | 'strong'; workout?: boolean; footer?: ReactNode; maxHeight?: number;
}) {
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const still = useReduceMotion();
  const [shown, setShown] = useState(visible);
  if (visible && !shown) setShown(true);
  const [rise] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(0));
  const [drag] = useState(() => new Animated.Value(0));
  const [h, setH] = useState(winH);
  const titleRef = useRef<HostInstance>(null);
  const close = useEffectEvent(() => onClose()); // newest onClose for the back key and the swipe
  const [swipes, setSwipes] = useState(0);
  useEffect(() => { if (swipes) close(); }, [swipes]);

  useEffect(() => {
    if (!shown) return;
    if (visible) {
      drag.setValue(0);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: motion.fast, easing: motion.smoothOut, useNativeDriver: NATIVE }),
        still ? Animated.timing(rise, { toValue: 1, duration: 0, useNativeDriver: NATIVE })
          : Animated.timing(rise, { toValue: 1, duration: motion.normal, easing: motion.smoothOut, useNativeDriver: NATIVE }),
      ]).start(() => {
        if (titleRef.current && typeof AccessibilityInfo.sendAccessibilityEvent === 'function') AccessibilityInfo.sendAccessibilityEvent(titleRef.current, 'focus');
      });
    } else {
      Animated.parallel([
        // Close is quicker than the open (250 ms), same smooth-out curve (transitions.dev: modal close).
        Animated.timing(fade, { toValue: 0, duration: motion.fast, easing: motion.smoothOut, useNativeDriver: NATIVE }),
        Animated.timing(rise, { toValue: 0, duration: still ? 0 : motion.fast, easing: motion.smoothOut, useNativeDriver: NATIVE }),
      ]).start(({ finished }) => { if (finished) setShown(false); });
    }
  }, [visible, shown, still, rise, fade, drag]);

  useEffect(() => {
    if (host !== 'inline' || !visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [host, visible]);

  const [pan] = useState(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 80 || g.vy > 0.8) setSwipes((n) => n + 1);
      else Animated.timing(drag, { toValue: 0, duration: motion.fast, easing: motion.smoothOut, useNativeDriver: NATIVE }).start();
    },
  }));

  if (!shown) return null;
  const keySize = workout ? 'lg' : 'md';
  const translateY = Animated.add(rise.interpolate({ inputRange: [0, 1], outputRange: [h, 0] }), drag);
  const bottomPad = host === 'modal' ? insets.bottom + 24 : 24;

  const body = (
    <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: scrim === 'strong' ? c.scrimStrong : c.scrim, opacity: fade }]}>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none">
        <Animated.View
          onLayout={(e) => setH(e.nativeEvent.layout.height)}
          style={{
            maxHeight: winH * maxHeight, backgroundColor: c.object, borderTopLeftRadius: r.sheet, borderTopRightRadius: r.sheet,
            boxShadow: depth.sheet, transform: [{ translateY }],
          }}
        >
          <View {...pan.panHandlers} style={{ paddingHorizontal: 24, paddingTop: 8 }}>
            <View style={s.grabber} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: workout ? 56 : 48 }}>
              <View style={{ flex: 1, gap: 2 }}>
                {kicker ? <Kicker>{kicker}</Kicker> : null}
                {title ? <Text ref={titleRef} accessibilityRole="header" style={type.heading} maxFontSizeMultiplier={2}>{title}</Text> : null}
              </View>
              <Key variant="icon" icon="close" label="Fechar" size={keySize} onPress={onClose} />
            </View>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: footer ? 12 : bottomPad, gap: space.row }}>
            {children}
          </ScrollView>
          {footer ? <View style={{ paddingHorizontal: 24, paddingBottom: bottomPad, gap: space.keyGap }}>{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );

  if (host === 'inline') return <View style={[StyleSheet.absoluteFill, { zIndex: 20 }]} pointerEvents="box-none">{body}</View>;
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      {body}
    </Modal>
  );
}

// =============================================================================================
// Switch
// =============================================================================================

/** A white knob sliding in a well (52 × 32): on/off told by position, plus an ink LED on the track. */
export function Switch({ value, onChange, label, disabled }: { value: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  const still = useReduceMotion();
  const [x] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    if (still) return x.setValue(value ? 1 : 0);
    const a = Animated.timing(x, { toValue: value ? 1 : 0, duration: motion.normal, easing: motion.smoothOut, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [value, x, still]);
  return (
    <Pressable
      onPress={() => onChange(!value)} onPressIn={() => tick('select')} disabled={disabled} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      accessibilityRole="switch" accessibilityState={{ checked: value, disabled: !!disabled }} accessibilityLabel={label}
    >
      {({ pressed }) => (
        <View style={{ width: 52, height: 32, borderRadius: 16, backgroundColor: c.well, boxShadow: depth.well, borderWidth: 1, borderColor: c.edge, justifyContent: 'center' }}>
          <Led state={value ? 'on' : 'off'} color={disabled ? c.ink3 : c.ink} style={{ position: 'absolute', left: 9 }} />
          <Animated.View style={{
            position: 'absolute', left: 3, width: 24, height: 24, borderRadius: 12,
            backgroundColor: c.object, backgroundImage: dome.white,
            boxShadow: pressed || disabled ? depth.keyDown : depth.key,
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }],
          }} />
        </View>
      )}
    </Pressable>
  );
}

// =============================================================================================
// NumberField (− value +): keys 12 dp apart, never shrink
// =============================================================================================

const fmt = (v: number | null) => (v == null ? '' : String(v).replace('.', ','));
const parse = (s: string): number | null | 'bad' => {
  const tx = s.trim().replace(',', '.');
  if (tx === '') return null;
  const n = Number(tx);
  return Number.isFinite(n) ? n : 'bad';
};

/**
 * Number with − / + keys and direct typing (comma accepted). `size="workout"` = 56 dp keys and
 * the 28 dp data type. Invalid text is not saved; a helper line says how to write it.
 */
export function NumberField({ value, onChange, step, unit, size = 'md', label, min = 0, width = 72 }: {
  value: number | null; onChange: (v: number | null) => void; step: number; unit?: string;
  size?: 'md' | 'workout'; label?: string; min?: number; width?: number;
}) {
  const [draft, setDraft] = useState<string | null>(null); // text while typing
  const [bad, setBad] = useState(false);
  const [focused, setFocused] = useState(false);
  const big = size === 'workout';
  const keySize = big ? 'lg' : 'md';
  const bump = (d: number) => {
    setBad(false);
    onChange(Math.max(min, Math.round(((value ?? 0) + d) * 100) / 100));
  };
  const commit = () => {
    if (draft == null) return;
    const v = parse(draft);
    setDraft(null);
    if (v === 'bad') return setBad(true);
    setBad(false);
    if (v !== value) onChange(v == null ? null : Math.max(min, v));
  };
  return (
    <View style={{ gap: 6, flexShrink: 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.pairGap }}>
        <Key variant="icon" icon="remove" size={keySize} label={label ? `Diminuir ${label.toLowerCase()}` : 'Diminuir'} onPress={() => bump(-step)} haptic="select" />
        <FocusRing on={focused} radius={r.well}>
          <View style={[s.numWell, { minWidth: width, minHeight: big ? 64 : space.touch }]}>
            <TextInput
              value={draft ?? fmt(value)}
              onChangeText={setDraft}
              onFocus={() => { setFocused(true); setDraft(fmt(value)); }}
              onBlur={() => { setFocused(false); commit(); }}
              onSubmitEditing={commit}
              keyboardType="decimal-pad"
              selectTextOnFocus
              accessibilityLabel={label}
              cursorColor={c.ink}
              selectionColor={c.signalInk}
              maxFontSizeMultiplier={1.5}
              style={[big ? type.data : s.numText, { textAlign: 'center', padding: 0, minWidth: 40, textAlignVertical: 'center' }]}
            />
            {unit ? <Text style={type.label} maxFontSizeMultiplier={2}>{unit}</Text> : null}
          </View>
        </FocusRing>
        <Key variant="icon" icon="add" size={keySize} label={label ? `Aumentar ${label.toLowerCase()}` : 'Aumentar'} onPress={() => bump(step)} haptic="select" />
      </View>
      {bad ? <Text style={[type.small, { color: c.ink }]} accessibilityLiveRegion="polite">Digite um número, ex.: 72,5</Text> : null}
    </View>
  );
}

// =============================================================================================
// Row (layout helper)
// =============================================================================================

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: sp(2) }, style]}>{children}</View>;
}

/** Still start frame in a well; tap flips start ↔ end. */
export function ExerciseImage({ images, size = 'large' }: { images: string[]; size?: 'large' | 'thumb'; still?: boolean }) {
  const [i, setI] = useState(0);
  const dim: ViewStyle = size === 'thumb' ? { width: 56, height: 56, borderRadius: r.well } : { width: '100%', aspectRatio: 3 / 2, borderRadius: r.key };
  if (!images.length) {
    return <Well radius={dim.borderRadius as number} style={[dim, { alignItems: 'center', justifyContent: 'center' }]}><Icon name="fitness_center" size={size === 'thumb' ? 22 : 40} color={c.ink3} /></Well>;
  }
  const flip = size === 'large' && images.length > 1;
  return (
    <Pressable disabled={!flip} onPress={() => setI((x) => (x + 1) % images.length)} accessibilityRole={flip ? 'button' : 'image'}
      accessibilityLabel={flip ? (i === 0 ? 'Mostrar posição final' : 'Mostrar posição inicial') : undefined}
      style={[dim, { overflow: 'hidden', backgroundColor: c.well }]}>
      <Image source={imageUrl(images[i])} style={[StyleSheet.absoluteFill, { mixBlendMode: 'multiply' }]} contentFit="contain" cachePolicy="disk" transition={motion.fast} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: dim.borderRadius as number, boxShadow: depth.well }]} />
      {flip ? <View style={{ position: 'absolute', left: 12, top: 12 }}><WellChip label={i === 0 ? 'Início' : 'Fim'} /></View> : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  module: { backgroundColor: c.object, borderRadius: r.module, padding: space.module, boxShadow: depth.raised },
  selBar: { position: 'absolute', bottom: 6, alignSelf: 'center', width: 20, height: 2, borderRadius: 1, backgroundColor: c.ink },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 24, paddingHorizontal: 10, borderRadius: r.well, backgroundColor: c.well, boxShadow: depth.well },
  field: { ...type.body, backgroundColor: c.well, borderRadius: r.well, borderWidth: 1, borderColor: c.edge, boxShadow: depth.well, paddingHorizontal: 16 },
  grabber: { width: 32, height: 4, borderRadius: 2, backgroundColor: c.seam, alignSelf: 'center', marginBottom: 8 },
  numWell: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 10, borderRadius: r.well, backgroundColor: c.well, boxShadow: depth.well, borderWidth: 1, borderColor: c.edge },
  numText: { fontFamily: f.label, fontSize: 22, lineHeight: 28, color: c.ink, includeFontPadding: false },
});
