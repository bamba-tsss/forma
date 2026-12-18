import { Fragment, useEffect, useState, type ReactNode, type Ref } from 'react';
import { Animated, PixelRatio, Platform, Pressable, Text, useWindowDimensions, View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import type { SetRef } from '../logic/sequence';
import { Icon } from './Icon';
import { Led, Module, Seam, Well } from './kit';
import { SwapText, tick, useReduceMotion } from './motion';
import { c, depth, dome, f, fontScale, motion, r, space, type } from './theme';

/**
 * SetModule (.design/branding/forma/patterns/components/set-module.md; prototype `scrWorkout`,
 * `activeExtra`). The workout's one module, plus the hero above it and the notes row below it.
 *
 * Binding layout (the user, 18 Dec): every exercise, single or in a superset, uses the same rows:
 *   active row (code · tag + value · orange done key)
 *   → goal line (`Meta 12 · última vez 40 kg × 12`, green LED when hit)
 *   → the two dials inside a well
 *   → the remaining rows
 * A superset only adds a left rail and a plain section name per exercise (`agora` on the active one).
 * The RestBar sits at the module bottom (`bottom` slot).
 *
 * Presentational: no DB. The screen maps its blocks onto `exercises` and handles the callbacks.
 */

// =============================================================================================
// Types
// =============================================================================================

export type SetRowData = {
  /** Stable React key (the line id). */
  key: string;
  /** Printed value in natural case, shown in caps: `72,5 kg × 8`, `× 12`, `45 s`. */
  value: string;
  done: boolean;
  /** Timed hold: the pending done key shows `timer` and starts the hold (`onHold`). */
  hold?: boolean;
  /** Spoken value, e.g. `72,5 quilos, 8 repetições`. Defaults to `value`. */
  spoken?: string;
};

export type SetExercise = {
  /** Block index in the workout (the `b` of `SetRef`). */
  b: number;
  name: string;
  warm: SetRowData[];
  sets: SetRowData[];
};

export type SetGoal = {
  /** `Meta 12 · última vez 40 kg × 12` / `Meta 8 · fez 6` / `Primeira vez`. */
  text: string;
  /** Goal hit: green LED; otherwise an ink-3 ring. */
  hit: boolean;
};

export type WorkoutHeroProps = {
  /** Above the title: `Bi-set A · rodada 2 de 3`, `Aquecimento` (natural case; shown in caps). */
  kicker?: string | null;
  /** One name, or the superset's names (drawn with an arrow between them). */
  title: string | string[];
  /** Single exercise: the title opens the exercise detail. */
  onTitlePress?: () => void;
  /** Superset only: `Leg Curl · série 2 de 3` (text-swap on each hop). */
  activeLine?: string | null;
  /** Single only: `S2 de 3 · no dial`. */
  position?: string | null;
  /** The big readout: `{ number: '72,5', unit: 'kg × 8' }`, `{ number: '× 12', unit: 'peso corporal' }`, `{ number: '45', unit: 's' }`. */
  hero?: { number: string; unit?: string; spoken?: string } | null;
  /** `+2,5 kg: bateu 3×8 na última` (max 2 lines). */
  why?: string | null;
  /** One-time hint under the why line. */
  hint?: string | null;
};

export type NotesRowProps = {
  /** First coach flag, or `Notas, dor e séries`. */
  text: string;
  /** A coach flag is shown (ink-3 ring LED). */
  flag?: boolean;
  /** `JOELHO 2 LOMBAR 1`. */
  readout?: string | null;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export type SetModuleProps = {
  /** One exercise, or every exercise of a superset in group order. */
  exercises: SetExercise[];
  /** The set the dials edit (null = every set done). */
  active: SetRef | null;
  /** Superset letter for the active tag (`A1 · S2 · no dial`). */
  supersetLetter?: string | null;
  /** The active key stays white: during the rest after an auto-advance, or when another orange is on screen. */
  calm?: boolean;
  /** Goal line under the active working row (not shown under warm-ups). */
  goal?: SetGoal | null;
  /** The dials (weight + reps), laid out side by side inside a well under the goal line. */
  dials?: ReactNode;
  /** Module bottom: the RestBar (or the hold timer). */
  bottom?: ReactNode;
  header?: WorkoutHeroProps | null;
  notes?: NotesRowProps | null;
  /** Below the notes row: add exercise, finish, discard. */
  footer?: ReactNode;
  /** Row tapped (not its done key): make it active. */
  onFocusRow: (ref: SetRef) => void;
  /** Done key: tick or untick. */
  onTick: (ref: SetRef) => void;
  /** Done key of a pending timed hold: start the hold. */
  onHold?: (ref: SetRef) => void;
  /** Superset section name tapped: open the exercise detail. */
  onOpenExercise?: (b: number) => void;
  /** Attached to the active block (row + goal + dials) for scroll-follow (`measureLayout`). */
  activeRef?: Ref<HostInstance>;
  style?: StyleProp<ViewStyle>;
};

const same = (a: SetRef | null, b: SetRef) => !!a && a.b === b.b && a.i === b.i && a.warm === b.warm;

// =============================================================================================
// SetModule
// =============================================================================================

export function SetModule({
  exercises, active, supersetLetter, calm, goal, dials, bottom, header, notes, footer,
  onFocusRow, onTick, onHold, onOpenExercise, activeRef, style,
}: SetModuleProps) {
  const isGroup = exercises.length > 1;
  return (
    <View style={style}>
      {header ? <WorkoutHero {...header} /> : null}
      <Module style={{ paddingTop: 12, marginTop: header ? 16 : 0 }}>
        {exercises.map((ex, k) => {
          const pos = k + 1;
          const isActiveEx = !!active && active.b === ex.b;
          const row = (s: SetRowData, i: number, warm: boolean) => {
            const ref: SetRef = { b: ex.b, i, warm };
            const isActive = same(active, ref);
            const code = `${warm ? 'W' : 'S'}${i + 1}`;
            const tag = `${isGroup && supersetLetter ? `${supersetLetter}${pos} · ` : ''}${code} · no dial`;
            const spokenSet = `${isGroup ? `${ex.name}, ` : ''}${warm ? 'aquecimento' : 'série'} ${i + 1}`;
            return (
              <View key={s.key} ref={isActive ? activeRef : undefined} collapsable={false}>
                <SetRow
                  code={code} tag={isActive ? tag : null} data={s} active={isActive} signal={isActive && !calm && !s.done}
                  spokenSet={spokenSet} goalSpoken={isActive && !warm && goal ? goal.text : null}
                  onFocus={() => onFocusRow(ref)}
                  onKey={() => (s.hold && !s.done && onHold ? onHold(ref) : onTick(ref))}
                />
                {isActive && !warm && goal ? <GoalLine goal={goal} /> : null}
                {isActive && dials ? (
                  <Well radius={16} style={{ marginTop: 2, marginBottom: 10 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', alignItems: 'flex-start', rowGap: 12, paddingTop: 10, paddingBottom: 8 }}>
                      {dials}
                    </View>
                  </Well>
                ) : null}
              </View>
            );
          };
          const body = (
            <>
              {isGroup ? (
                <SectionHeader name={ex.name} now={isActiveEx} onPress={onOpenExercise ? () => onOpenExercise(ex.b) : undefined} />
              ) : null}
              {ex.warm.length ? (
                <>
                  <Text style={[type.label, { marginTop: 6, marginBottom: 2 }]} maxFontSizeMultiplier={2}>Aquecimento · não conta na progressão</Text>
                  {ex.warm.map((s, i) => row(s, i, true))}
                  <Seam style={{ marginVertical: 4 }} />
                </>
              ) : null}
              {ex.sets.map((s, i) => row(s, i, false))}
            </>
          );
          return (
            <Fragment key={ex.b}>
              {k ? <Seam style={{ marginVertical: 8 }} /> : null}
              {isGroup ? <View style={{ borderLeftWidth: 2, borderLeftColor: c.ink3, paddingLeft: 10 }}>{body}</View> : body}
            </Fragment>
          );
        })}
        {bottom}
      </Module>
      {notes ? <NotesRow {...notes} style={[{ marginTop: 12 }, notes.style]} /> : null}
      {footer}
    </View>
  );
}

// =============================================================================================
// Hero (title + the big number above the module)
// =============================================================================================

export function WorkoutHero({ kicker, title, onTitlePress, activeLine, position, hero, why, hint }: WorkoutHeroProps) {
  const { height } = useWindowDimensions();
  const big = height < 760 ? type.stat : type.hero;
  const names = Array.isArray(title) ? title : [title];
  const titleText = (
    <Text style={[type.title, names.length > 1 && { fontSize: 32, lineHeight: 38 }, { flexShrink: 1 }]} numberOfLines={2} maxFontSizeMultiplier={fontScale.workoutTitle} accessibilityRole="header">
      {names.map((n, i) => (
        <Fragment key={i}>
          {i ? <Text style={{ color: c.ink2 }}> → </Text> : null}
          {n}
        </Fragment>
      ))}
    </Text>
  );
  return (
    <View>
      {kicker ? <Text style={[type.label, { color: c.ink, marginTop: 6 }]} maxFontSizeMultiplier={2}>{kicker}</Text> : null}
      {onTitlePress ? (
        <Pressable
          onPress={onTitlePress} accessibilityRole="button" accessibilityHint="Abre o exercício"
          style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}
        >
          {titleText}
          <Icon name="chevron_right" size={20} color={c.ink2} />
        </Pressable>
      ) : (
        <View style={{ minHeight: 56, justifyContent: 'center' }}>{titleText}</View>
      )}
      {activeLine ? (
        <View accessible accessibilityLabel={`Agora: ${activeLine}`} style={{ marginTop: 4 }}>
          <SwapText text={activeLine} style={[type.heading, { color: c.ink }]} numberOfLines={2} />
        </View>
      ) : null}
      {position ? <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{position}</Text> : null}
      {hero ? (
        // Grows with the font scale, no cap (the user). The unit drops to its own line when it doesn't fit;
        // a number wider than the screen shrinks to fit (never below type.stat).
        <View
          accessible accessibilityLabel={hero.spoken ?? `${hero.number} ${hero.unit ?? ''}`}
          style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8, marginTop: 4 }}
        >
          <Text
            style={[big, { maxWidth: '100%' }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={type.stat.fontSize / big.fontSize}
            maxFontSizeMultiplier={0}
          >{hero.number}</Text>
          {hero.unit ? <Text style={type.data} maxFontSizeMultiplier={fontScale.data}>{hero.unit}</Text> : null}
        </View>
      ) : null}
      {why ? (
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 6 }}>
          <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} />
          <Text style={[type.small, { flex: 1 }]} numberOfLines={2}>{why}</Text>
        </View>
      ) : null}
      {hint ? <Text style={[type.small, { marginTop: 4 }]}>{hint}</Text> : null}
    </View>
  );
}

// =============================================================================================
// Rows
// =============================================================================================

function SectionHeader({ name, now, onPress }: { name: string; now: boolean; onPress?: () => void }) {
  const inner = (
    <>
      <Text style={[type.heading, { flex: 1 }]} numberOfLines={2} maxFontSizeMultiplier={2}>{name}</Text>
      {now ? <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>Agora</Text> : null}
      {onPress ? <Icon name="chevron_right" size={20} color={c.ink2} /> : null}
    </>
  );
  const row: ViewStyle = { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8 };
  if (!onPress) return <View accessibilityRole="header" style={row}>{inner}</View>;
  return (
    <Pressable
      onPress={onPress} accessibilityRole="header" accessibilityLabel={`${name}${now ? ', agora' : ''}`} accessibilityHint="Abre o exercício"
      style={({ pressed }) => [row, { opacity: pressed ? 0.6 : 1 }]}
    >
      {inner}
    </Pressable>
  );
}

function SetRow({ code, tag, data, active, signal, spokenSet, goalSpoken, onFocus, onKey }: {
  code: string; tag: string | null; data: SetRowData; active: boolean; signal: boolean;
  spokenSet: string; goalSpoken: string | null; onFocus: () => void; onKey: () => void;
}) {
  const stacked = PixelRatio.getFontScale() > 1.3;
  const pending = !data.done && !active;
  const said = `${spokenSet[0].toUpperCase()}${spokenSet.slice(1)}, ${data.spoken ?? data.value}${active ? ', atual' : data.done ? ', feita' : ''}${goalSpoken ? `. ${goalSpoken}` : ''}`;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 68 }}>
      <Pressable
        onPress={onFocus} accessibilityRole="button" accessibilityLabel={said} accessibilityHint={active ? undefined : 'Torna esta a série no dial'}
        accessibilityState={{ selected: active }}
        style={{
          flex: 1, minHeight: 52, marginLeft: -8, marginRight: 8, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
          flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'flex-start' : 'center', gap: stacked ? 0 : 10,
          backgroundColor: active ? c.well : 'transparent', boxShadow: active ? depth.well : undefined,
        }}
      >
        <Text style={[s.code, { color: active ? c.ink : c.ink2 }]} maxFontSizeMultiplier={fontScale.data}>{code}</Text>
        <View style={{ flexShrink: 1 }}>
          {tag ? <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={fontScale.data}>{tag}</Text> : null}
          <Text style={[s.value, { color: pending ? c.ink3 : c.ink }]} maxFontSizeMultiplier={fontScale.data}>{data.value}</Text>
        </View>
      </Pressable>
      <DoneKey
        done={data.done} signal={signal} hold={!!data.hold} onPress={onKey}
        label={data.hold && !data.done ? `Iniciar o timer, ${spokenSet}` : `Marcar ${spokenSet} como feita`}
      />
    </View>
  );
}

function GoalLine({ goal }: { goal: SetGoal }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 40, paddingBottom: 8 }}>
      <Led state={goal.hit ? 'on' : 'off'} color={c.setGreenMark} />
      <Text style={[type.small, { flex: 1 }]}>{goal.text}</Text>
    </View>
  );
}

/**
 * The set's done key, 56 dp. Pending: white, outline `check_circle`. Active: signal orange (the
 * screen's one orange). Done: face fills #1A9558 (opacity overlay, no colour interpolation) and the
 * icon becomes Filled. Timed hold pending: `timer`. Role checkbox.
 */
function DoneKey({ done, signal, hold, onPress, label }: { done: boolean; signal: boolean; hold: boolean; onPress: () => void; label: string }) {
  const still = useReduceMotion();
  const [fill] = useState(() => new Animated.Value(done ? 1 : 0));
  // Play the check only when this key turns done, not for sets already done when the screen opens.
  // (React's "adjust state when a prop changes" pattern: no ref read during render.)
  const [prevDone, setPrevDone] = useState(done);
  const [play, setPlay] = useState(false);
  if (done !== prevDone) { setPrevDone(done); setPlay(done); }
  useEffect(() => {
    if (still) { fill.setValue(done ? 1 : 0); return; }
    const a = Animated.timing(fill, { toValue: done ? 1 : 0, duration: motion.normal, easing: motion.smoothOut, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [done, still, fill]);
  const orange = signal && !done;
  const startsHold = hold && !done;
  return (
    <Pressable
      onPress={onPress} onPressIn={() => tick(done || startsHold ? 'press' : 'done')}
      accessibilityRole={startsHold ? 'button' : 'checkbox'} accessibilityLabel={label}
      accessibilityState={startsHold ? undefined : { checked: done }}
      style={({ pressed }) => ({
        width: space.touchWorkout, height: space.touchWorkout, borderRadius: r.key, flexShrink: 0,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: orange ? c.signal : c.object,
        backgroundImage: orange ? dome.signal : undefined,
        boxShadow: pressed ? depth.keyDown : depth.key,
        transform: [{ translateY: pressed ? 1 : 0 }, { scale: pressed ? 0.97 : 1 }],
      })}
    >
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: r.key, backgroundColor: c.setGreenMark, opacity: fill }} />
      {done ? <SuccessCheck play={play} /> : <Icon name={startsHold ? 'timer' : 'check_circle'} size={26} color={c.ink} />}
    </Pressable>
  );
}

const CHECK = 26;
/**
 * Success check (transitions.dev 10), ported to RN Animated: the filled check fades in, turns
 * upright from 80°, rises into place and "draws" left to right (a clip that opens 80 ms later,
 * standing in for the SVG stroke-draw: the icon is a font glyph). Blur is dropped (RN can't blur
 * text) and the rise uses smooth-out instead of the recipe's overshoot (the brand has no bounce).
 * `play` is true only on the render where the set turns done; a set that was already done shows
 * the check at rest. Reduce motion: always at rest.
 */
function SuccessCheck({ play }: { play: boolean }) {
  const reduce = useReduceMotion();
  // Decided once, at mount: later re-renders (the rest clock ticks every second) must not cut it short.
  const [still] = useState(() => !play || reduce);
  const [p] = useState(() => new Animated.Value(still ? 1 : 0));
  const [draw] = useState(() => new Animated.Value(still ? CHECK : 0));
  useEffect(() => {
    if (still) { p.setValue(1); draw.setValue(CHECK); return; }
    const a = Animated.parallel([
      Animated.timing(p, { toValue: 1, duration: motion.emphasis, easing: motion.smoothOut, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(draw, { toValue: CHECK, duration: motion.emphasis, delay: 80, easing: motion.smoothOut, useNativeDriver: false }),
    ]);
    a.start();
    return () => a.stop();
  }, [still, p, draw]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        opacity: p,
        transform: [
          { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
          { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['80deg', '0deg'] }) },
        ],
      }}
    >
      <Animated.View style={{ width: draw, height: CHECK, overflow: 'hidden' }}>
        <Icon name="check_circle" size={CHECK} color={c.ink} fill />
      </Animated.View>
    </Animated.View>
  );
}

// =============================================================================================
// Notes row (below the module)
// =============================================================================================

/** One 56 dp white key row → the Notas sheet: first coach flag (ink-3 ring LED) or `Notas, dor e séries`. */
export function NotesRow({ text, flag, readout, onPress, style }: NotesRowProps) {
  return (
    <Pressable
      onPress={onPress} onPressIn={() => tick('press')} accessibilityRole="button"
      accessibilityLabel={`${text}${readout ? `, ${readout}` : ''}`} accessibilityHint="Abre notas, dor e séries"
      style={({ pressed }) => [{
        minHeight: space.touchWorkout, borderRadius: r.key, paddingHorizontal: 16, paddingVertical: 8,
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.object,
        boxShadow: pressed ? depth.keyDown : depth.key, transform: [{ translateY: pressed ? 1 : 0 }],
      }, style]}
    >
      {flag ? <Led state="off" /> : null}
      <Text style={[type.button, { flex: 1 }]} numberOfLines={2} maxFontSizeMultiplier={2}>{text}</Text>
      {readout ? <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{readout}</Text> : null}
      <Icon name="chevron_right" size={20} color={c.ink2} />
    </Pressable>
  );
}

const s = {
  code: { fontFamily: f.label, fontSize: 14, lineHeight: 18, letterSpacing: 0.6, textTransform: 'uppercase', includeFontPadding: false, minWidth: 30 } as const,
  value: { fontFamily: f.label, fontSize: 20, lineHeight: 24, letterSpacing: 0.2, textTransform: 'uppercase', includeFontPadding: false } as const,
};
