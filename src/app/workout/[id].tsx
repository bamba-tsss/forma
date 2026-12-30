import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Keyboard, Pressable, ScrollView, Text, Vibration, View, type HostInstance, type ScrollViewInstance, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { askWorkoutComment, workoutComment } from '../../coach';
import { cancelRestEnd, scheduleRestEnd } from '../../notify';
import { playChimeNow } from '../../restSound';
import { kvGet, kvSet, newId, nowIso, one, softDelete, upsert } from '../../db';
import { exercisesById, finishWorkout, history, planFor, workoutNotes, workoutSets, type PlannedExercise } from '../../data';
import { suggest, type PlannedSet } from '../../logic/progression';
import { parseWarmup } from '../../logic/warmups';
import {
  firstActive, firstPending, groupCount, groupOf, groups, nextActive, restAfter, upNext,
  type SeqBlock, type SetRef,
} from '../../logic/sequence';
import { mmss, secondsLeft, spokenDuration } from '../../logic/clock';
import { remaining, stepKey, type WatchEvent, type WatchView } from '../../logic/watch';
import { attachWorkout, clearWatch, confirmWatch, publishWatch } from '../../watch/link';

import type { CoachMessage, Exercise, ExerciseNote, RoutineItem, Workout } from '../../logic/types';
import { fmtWeight, fromDisplay, LB, toDisplay } from '../../logic/units';
import { ConfirmKey, Field, Key, Kicker, Led, LedLabel, Module, NumberField, Seam, Sheet, Title } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { Markdown } from '../../ui/Markdown';
import { CoachSphere } from '../../ui/CoachSphere';
import { Dial } from '../../ui/Dial';
import { RestBar } from '../../ui/RestBar';
import { SetModule, WorkoutHero, type SetExercise, type SetRowData, type WorkoutHeroProps } from '../../ui/SetModule';
import { WorkoutStrip, type StripNext, type StripNow } from '../../ui/WorkoutStrip';
import { ThinkingStates, useReduceMotion } from '../../ui/motion';
import { withCoachBusy } from '../../ui/coachState';
import { useClock } from '../../ui/useClock';
import { dateTime } from '../../ui/dates';
import { c, num, space, type } from '../../ui/theme';

/** Whole minutes read as minutes ("5 min"), anything else in seconds ("45 s"). */
const dur = (sec: number) => (sec >= 60 && sec % 60 === 0 ? `${sec / 60} min` : `${sec} s`);

// =============================================================================================
// Types
// =============================================================================================

/** One set on screen. `pre` = what was pre-filled (the dial's tick 0 / long-press target). */
type Line = {
  id: string; weight_kg: number | null; reps: number | null; duration_s: number | null; done: boolean;
  pre?: { weight_kg: number | null; reps: number | null; duration_s: number | null };
};
/** Under the active set: today's goal (the pre-filled reps, kept when the user edits them) and the same set last time. */
type Goal = { target: number | null; prev: PlannedSet | null; first: boolean };
/** `warm`: the item's warm-up sets (saved as kind 'warmup', never counted in progression or volume). */
type Block = { key: string; item: RoutineItem; exercise: Exercise; reason: string; flags: string[]; lastSets: PlannedSet[]; warm: Line[]; lines: Line[]; goals: Goal[] };
/** A rest that was started. `over` once it ended (or was skipped); it stays until the next tick. `next` = notification text. */
type Rest = { endsAt: number; total: number; over: boolean; next: string };
/** A running hold timer: `prep` s to get in position (until `holdStart`), then the hold until `end`; at zero the set is ticked. */
type Hold = { ref: SetRef; holdStart: number; end: number; prep: number; total: number };
type SheetKind = { kind: 'seq' } | { kind: 'notes' } | { kind: 'in'; field: 'weight' | 'reps' | 'secs' };
type Stats = { sets: number; warm: number; vol: number; mins: number; skipped: string[] };

const DEFAULT_PREP_S = 5;
const PREP_KEY = 'iso_prep_s'; // saved by Perfil (5–15 s)

function adHocItem(workoutId: string, ex: Exercise, pos: number): RoutineItem {
  return {
    id: `adhoc_${workoutId}_${ex.id}`, routine_id: '', exercise_id: ex.id, position: pos, sets: 3, rep_min: 8, rep_max: 12,
    duration_s: null, rest_s: 90, weight_kg: null, warmups: [], superset: null, note: '', updated_at: '1970-01-01',
  };
}

// ---- pure helpers -------------------------------------------------------------------------

const toSeq = (blocks: Block[]): SeqBlock[] => blocks.map((b) => ({
  superset: b.item.superset, rest_s: b.item.rest_s,
  warm: b.warm.map((l) => ({ done: l.done })), sets: b.lines.map((l) => ({ done: l.done })),
}));
const lineAt = (blocks: Block[], r: SetRef): Line | undefined => (r.warm ? blocks[r.b]?.warm[r.i] : blocks[r.b]?.lines[r.i]);
const patchAt = (blocks: Block[], r: SetRef, patch: Partial<Line>): Block[] => blocks.map((b, bi) => {
  if (bi !== r.b) return b;
  const key = r.warm ? 'warm' : 'lines';
  return { ...b, [key]: b[key].map((l, j) => (j === r.i ? { ...l, ...patch } : l)) };
});
const isBodyweight = (b: Block) => !b.exercise.step_kg && !b.lines.some((l) => (l.weight_kg ?? 0) > 0);
const stepOf = (ex: Exercise) => (ex.unit === 'lb' ? Math.max(5, Math.round((ex.step_kg || 4.5) / LB / 5) * 5) : ex.step_kg || 2.5);
const letterOf = (b: Block) => (b.item.superset != null ? String.fromCharCode(65 + b.item.superset) : '');
const n2 = (v: number) => num(v, undefined, 2);
const short = (n: string) => n.replace(/\s*\(.*\)$/, '');

/** Does this line print a weight? (Warm-ups without a weight are "leve"; bodyweight exercises never.) */
const weighted = (b: Block, l: Line) => !isBodyweight(b) && l.weight_kg != null;

function valueOf(b: Block, l: Line, warm: boolean): string {
  if (l.duration_s != null) return dur(l.duration_s);
  const reps = l.reps ?? '—';
  if (weighted(b, l)) return `${n2(toDisplay(l.weight_kg, b.exercise.unit) ?? 0)} ${b.exercise.unit} × ${reps}`;
  return warm && l.weight_kg == null && !isBodyweight(b) ? `leve × ${reps}` : `× ${reps}`;
}
function spokenOf(b: Block, l: Line): string {
  if (l.duration_s != null) return spokenDuration(l.duration_s);
  const reps = `${l.reps ?? 0} repetições`;
  if (!weighted(b, l)) return reps;
  return `${n2(toDisplay(l.weight_kg, b.exercise.unit) ?? 0)} ${b.exercise.unit === 'kg' ? 'quilos' : 'libras'}, ${reps}`;
}
/** "Meta 10 reps · última vez 65 kg × 9": today's goal for this set and what was done in the same set last time. */
function goalText(l: Line, g: Goal | undefined, unit: Exercise['unit']): string | null {
  if (!g) return null;
  const parts: string[] = [];
  if (l.duration_s == null && g.target != null) parts.push(`Meta ${g.target} reps`);
  if (g.prev) {
    if (g.prev.duration_s && !g.prev.reps) parts.push(`última vez ${dur(g.prev.duration_s)}`);
    else if (g.prev.reps != null) parts.push(`última vez ${(g.prev.weight_kg ?? 0) > 0 ? `${fmtWeight(g.prev.weight_kg!, unit)} × ` : ''}${g.prev.reps}`);
  } else if (g.first && l.duration_s == null) {
    parts.push('primeira vez');
  }
  return parts.length ? parts.join(' · ') : null;
}
/** What comes at `r`, for the rest-over notification: "Hip Thrust, série 2". */
function describe(blocks: Block[], r: SetRef | null): string {
  if (!r) return 'terminar o treino';
  const b = blocks[r.b];
  return `${b.exercise.name}, ${r.warm ? 'aquecimento' : 'série'} ${r.i + 1}`;
}
/** Round rest of a group: the longest rest of its exercises (the first of a bi-set usually has 0). */
function groupRest(blocks: Block[], g: number[]): number {
  return Math.max(0, ...g.map((b) => blocks[b].item.rest_s));
}
function statsOf(blocks: Block[], startedAt: string, endedAt: string): Stats {
  const done = blocks.flatMap((b) => b.lines.filter((l) => l.done));
  return {
    sets: done.length,
    warm: blocks.reduce((a, b) => a + b.warm.filter((l) => l.done).length, 0),
    vol: done.reduce((a, l) => a + (l.weight_kg ?? 0) * (l.reps ?? 0), 0),
    mins: Math.max(0, Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000)),
    skipped: blocks.filter((b) => !b.lines.some((l) => l.done)).map((b) => b.exercise.name),
  };
}

// =============================================================================================
// Screen
// =============================================================================================

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const still = useReduceMotion();

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [missing, setMissing] = useState(false);
  const [blocks, setBlocks] = useState<Block[]>([]);
  // The blocks on screen, for `load` to read (a reload must not drop numbers changed on unticked sets).
  const blocksRef = useRef<Block[]>([]);
  useEffect(() => { blocksRef.current = blocks; }, [blocks]);
  const [notes, setNotes] = useState<Record<string, ExerciseNote>>({});
  // The newest notes, for `setNote`: a letter and a pain score can change before the next render.
  const notesRef = useRef<Record<string, ExerciseNote>>({});
  const noteWrites = useRef<Promise<unknown>>(Promise.resolve());
  const [cycle, setCycle] = useState<string | null>(null);
  const [prepS, setPrepS] = useState(DEFAULT_PREP_S);

  const [active, setActive] = useState<SetRef | null>(null);
  const [rest, setRest] = useState<Rest | null>(null);
  const [calm, setCalm] = useState(false);
  const [hop, setHop] = useState<string | null>(null);
  const [feito, setFeito] = useState<SetRef | null>(null);
  const [feitoHidden, setFeitoHidden] = useState(false);
  const [hold, setHold] = useState<Hold | null>(null);
  const [firstAuto, setFirstAuto] = useState(false);
  const [seen, setSeen] = useState<{ auto: boolean; biset: boolean }>({ auto: true, biset: true });

  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [inVal, setInVal] = useState('');
  const [inErr, setInErr] = useState(false);

  const [summary, setSummary] = useState(false);
  const [comment, setComment] = useState<CoachMessage | null>(null);
  const [coachBusy, setCoachBusy] = useState(false);
  const [coachErr, setCoachErr] = useState<string | null>(null);

  /** True when the rest-end alarm notification is scheduled (an APK with notifications and permission). */
  const restAlarm = useRef(false);

  // ---- load ----------------------------------------------------------------------------------
  const load = useCallback(async () => {
    const w = await one<Workout>('workouts', id);
    setWorkout(w);
    setMissing(!w);
    if (!w) return;
    if (w.ended_at) workoutComment(w.id).then(setComment);
    const [plan, logged, ns, exs, prep, seenAuto, seenBi] = await Promise.all([
      w.routine_id ? planFor(w.routine_id, w.started_at, w.id) : Promise.resolve({ items: [] as PlannedExercise[], deload: false, block: null, status: null }),
      workoutSets(w.id),
      workoutNotes(w.id),
      exercisesById(),
      kvGet(PREP_KEY),
      kvGet('seen_autoadvance'),
      kvGet('seen_biset'),
    ]);
    const p = Number(prep);
    setPrepS(prep != null && p >= 5 && p <= 15 ? p : DEFAULT_PREP_S);
    setSeen({ auto: !!seenAuto, biset: !!seenBi });
    setCycle(plan.block && plan.status ? `ciclo ${Math.min(plan.status.cycle, plan.block.weeks)}/${plan.block.weeks}` : null);
    const extra: string[] = JSON.parse((await kvGet(`extra_${w.id}`)) ?? '[]');
    const planned: PlannedExercise[] = [...plan.items];
    // exercises added during the session, or logged but not in the routine
    const known = new Set(planned.map((x) => x.exercise.id));
    const extraIds = [...extra, ...logged.map((s) => s.exercise_id)].filter((x, i, a) => a.indexOf(x) === i && !known.has(x));
    for (const exId of extraIds) {
      const ex = exs[exId];
      if (!ex) continue;
      const item = adHocItem(w.id, ex, planned.length);
      const h = await history(ex.id, 3, w.id);
      planned.push({ item, exercise: ex, suggestion: suggest(item, ex, h, { deload: plan.deload, lastWasDeload: false }) });
    }
    const next: Block[] = planned.map(({ item, exercise, suggestion }) => {
      const mine = logged.filter((s) => s.exercise_id === exercise.id && s.kind === 'normal').sort((a, b) => a.set_index - b.set_index);
      const lines: Line[] = suggestion.sets.map((s) => ({
        id: newId(), weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s, done: false,
        pre: { weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s },
      }));
      mine.forEach((s, i) => {
        const l: Line = { id: s.id, weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s, done: true, pre: lines[i]?.pre };
        if (i < lines.length) lines[i] = l; else lines.push(l);
      });
      const goals: Goal[] = lines.map((_, i) => ({ target: suggestion.sets[i]?.reps ?? suggestion.sets[suggestion.sets.length - 1]?.reps ?? null, prev: suggestion.lastSets[i] ?? null, first: !suggestion.lastSets.length }));
      const warmLogged = logged.filter((s) => s.exercise_id === exercise.id && s.kind === 'warmup');
      const warm: Line[] = item.warmups.map((txt, i) => {
        const s = warmLogged.find((x) => x.set_index === i);
        const pw = parseWarmup(txt);
        const pre = { weight_kg: pw.weight_kg, reps: pw.reps, duration_s: pw.duration_s };
        if (s) return { id: s.id, weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s, done: true, pre };
        return { id: newId(), ...pre, done: false, pre };
      });
      return { key: item.id, item, exercise, reason: suggestion.reason, flags: suggestion.flags, lastSets: suggestion.lastSets, warm, lines, goals };
    });
    // Coming back (exercise detail, library) rebuilds the unticked sets from the plan: keep the numbers the
    // user already changed on them (dial, type-in), as long as the plan for that set is the same as before.
    const edited = (l: Line) => !!l.pre && (l.weight_kg !== l.pre.weight_kg || l.reps !== l.pre.reps || l.duration_s !== l.pre.duration_s);
    const samePre = (x: Line['pre'], y: Line['pre']) => !!x && !!y && x.weight_kg === y.weight_kg && x.reps === y.reps && x.duration_s === y.duration_s;
    const keep = (nl: Line, ol: Line | undefined): Line =>
      !nl.done && ol && !ol.done && edited(ol) && samePre(nl.pre, ol.pre)
        ? { ...nl, weight_kg: ol.weight_kg, reps: ol.reps, duration_s: ol.duration_s }
        : nl;
    const merged = next.map((nb) => {
      const ob = blocksRef.current.find((o) => o.key === nb.key);
      return ob ? { ...nb, lines: nb.lines.map((l, i) => keep(l, ob.lines[i])), warm: nb.warm.map((l, i) => keep(l, ob.warm[i])) } : nb;
    });
    setBlocks(merged);
    // Keep the set in focus when coming back (exercise detail, library); otherwise the first pending one.
    setActive((prev) => (prev && lineAt(merged, prev) ? prev : firstActive(toSeq(merged))));
    notesRef.current = Object.fromEntries(ns.map((n) => [n.exercise_id, n]));
    setNotes(notesRef.current);
    follow();
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Leaving the workout drops a pending rest alarm.
  useEffect(() => () => { cancelRestEnd(); }, []);

  // ---- scroll-follow ---------------------------------------------------------------------------
  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<HostInstance>(null);
  const heroRef = useRef<HostInstance>(null);
  const activeRowRef = useRef<HostInstance>(null);
  const restRef = useRef<HostInstance>(null);
  const scrollY = useRef(0);
  const viewH = useRef(0);
  const [followN, setFollowN] = useState(0);
  const followTop = useRef(false);
  const [dragging, setDragging] = useState(false);

  /** Bring the active row into view (after a tick, hop, auto-advance, row tap, correction, sheet close). */
  function follow(toTop = false) {
    if (toTop) followTop.current = true;
    setFollowN((n) => n + 1);
  }

  const measure = (node: HostInstance | null): Promise<{ y: number; h: number } | null> => new Promise((done) => {
    const content = contentRef.current;
    if (!node || !content) return done(null);
    try {
      node.measureLayout(content, (_x, y, _w, h) => done({ y, h }), () => done(null));
    } catch {
      done(null);
    }
  });

  const runFollow = useEffectEvent(async () => {
    const vh = viewH.current;
    const row = await measure(activeRowRef.current);
    const toTop = followTop.current;
    followTop.current = false;
    if (!vh) return;
    const sc = scrollRef.current;
    if (!row) { if (toTop) sc?.scrollTo({ y: 0, animated: !still }); return; }
    const hero = await measure(heroRef.current);
    const y0 = toTop ? 0 : scrollY.current;
    // The row's block holds the goal line and the dials too; when that is taller than the view, follow the row itself.
    const rowH = row.h > vh - 64 ? Math.min(row.h, 120) : row.h;
    const top = row.y;
    const bottom = row.y + rowH;
    let target = y0;
    if (hero && bottom - hero.y <= vh - 32) {
      // Hero + row together, with the least movement.
      if (bottom > y0 + vh - 24) target = bottom - vh + 24;
      if (hero.y < target + 8) target = Math.max(0, hero.y - 8);
    } else if (bottom > y0 + vh - 24) {
      target = bottom - vh + 24;
    } else if (top < y0 + 8) {
      target = Math.max(0, top - 24);
    }
    if (toTop || Math.abs(target - scrollY.current) > 1) sc?.scrollTo({ y: Math.max(0, target), animated: !still });
  });

  useEffect(() => {
    if (!followN || sheetOpen || dragging) return;
    const t = setTimeout(() => { runFollow(); }, 80);
    return () => clearTimeout(t);
  }, [followN, sheetOpen, dragging]);

  const scrollToRest = async () => {
    closeSheet();
    const m = await measure(restRef.current);
    if (m) scrollRef.current?.scrollTo({ y: Math.max(0, m.y + m.h - viewH.current + 24), animated: !still });
  };

  // ---- saving ----------------------------------------------------------------------------------
  const saveLine = async (b: Block, idx: number, l: Line, warm: boolean) => {
    if (l.done) {
      await upsert('sets', {
        id: l.id, workout_id: id, exercise_id: b.exercise.id, set_index: idx, kind: warm ? 'warmup' : 'normal',
        weight_kg: l.weight_kg, reps: l.reps, duration_s: l.duration_s, rpe: null,
      });
    } else {
      await softDelete('sets', l.id);
    }
  };

  /** Edit a set's numbers (dial, type-in). A set already done is saved again; a pending one is saved when ticked. */
  const editLine = (r: SetRef, patch: Partial<Line>, save: boolean) => {
    setBlocks((prev) => patchAt(prev, r, patch));
    // A dial changes one number at a time, so the rendered line + this patch is the saved line.
    const l = lineAt(blocks, r);
    if (save && l?.done) saveLine(blocks[r.b], r.i, { ...l, ...patch }, r.warm);
  };

  // ---- rest --------------------------------------------------------------------------------
  /** `from`: when the set was ticked (a set ticked on the watch can arrive a little later). */
  const startRest = (secs: number, nextText: string, from = Date.now()) => {
    const end = from + secs * 1000;
    setRest({ endsAt: end, total: secs, over: false, next: nextText });
    restAlarm.current = false;
    scheduleRestEnd(end, nextText).then((ok) => { restAlarm.current = ok; });
  };

  const skipRest = () => {
    cancelRestEnd();
    setRest((r) => (r && !r.over ? { ...r, endsAt: Date.now(), over: true } : r));
  };

  const adjustRest = (d: number) => {
    if (!rest || rest.over) return;
    const end = Math.max(Date.now() + 1000, rest.endsAt + d * 1000);
    setRest({ ...rest, endsAt: end, total: Math.max(1, rest.total + d) });
    restAlarm.current = false;
    scheduleRestEnd(end, rest.next).then((ok) => { restAlarm.current = ok; });
  };

  // Rest over with the app open: when the alarm notification is scheduled it rings (sound + vibration,
  // also on vibrate mode) in the foreground too; otherwise the app buzzes itself.
  useEffect(() => {
    if (!rest || rest.over) return;
    const endsAt = rest.endsAt;
    const t = setTimeout(() => {
      if (!restAlarm.current) Vibration.vibrate([0, 400, 200, 400, 200, 400]);
      setRest((r) => (r && r.endsAt === endsAt ? { ...r, over: true } : r));
    }, Math.max(0, endsAt - Date.now()));
    return () => clearTimeout(t);
  }, [rest]);

  // ---- ticking -------------------------------------------------------------------------------
  /** Tick set `r` done (with an optional patch, e.g. the seconds held). Starts the rest or the hop, moves focus. */
  const complete = (r: SetRef, patch: Partial<Line> = {}, at = Date.now()): Promise<void> => {
    const was = lineAt(blocks, r);
    if (!was) return Promise.resolve();
    const nb = patchAt(blocks, r, { ...patch, done: true });
    setBlocks(nb);
    const saved = saveLine(nb[r.b], r.i, lineAt(nb, r)!, r.warm);

    const seq = toSeq(nb);
    const G = groups(seq);
    const gi = groupOf(seq, r.b);
    const n = nextActive(seq, r);
    // Rest: a warm-up's short rest; a hop has none; the end of a round or an exercise takes the group's round rest.
    const secs = restAfter(seq, r, n);
    if (feito && groupOf(seq, feito.b) !== gi) setFeito(null);
    setHop(null);
    setCalm(false);
    let restNow = 0;
    if (n.hop && n.next) {
      setHop(short(nb[n.next.b].exercise.name));
      setRest(null);
      cancelRestEnd();
    } else if (secs > 0 && n.next && at + secs * 1000 > Date.now()) {
      startRest(secs, describe(nb, n.next), at);
      restNow = secs;
    } else {
      setRest(null);
      cancelRestEnd();
    }
    if (G[gi]?.length > 1 && !seen.biset) { setSeen((s) => ({ ...s, biset: true })); kvSet('seen_biset', '1'); }
    setFirstAuto(false);
    const ex = nb[r.b].exercise;
    let say = `${r.warm ? 'Aquecimento' : 'Série'} ${r.i + 1} feit${r.warm ? 'o' : 'a'}.`;
    if (n.hop && n.next) say += ` Sem descanso: emende em ${nb[n.next.b].exercise.name}, série ${n.next.i + 1}.`;
    if (n.left) {
      if (!r.warm) setFeito(r);
      if (n.next) {
        setCalm(restNow > 0);
        if (!seen.auto) { setFirstAuto(true); setSeen((s) => ({ ...s, auto: true })); kvSet('seen_autoadvance', '1'); }
        const nx = nb[n.next.b];
        say += ` Exercício concluído. Agora: ${nx.exercise.name}, ${n.next.warm ? 'aquecimento' : 'série'} ${n.next.i + 1} de ${n.next.warm ? nx.warm.length : nx.lines.length}.`;
        if (!r.warm) say += ` Feito: ${ex.name}, corrigir no rodapé.`;
      } else {
        say += ' Todas as séries feitas. Termine o treino quando quiser.';
      }
    }
    if (restNow) say += ` Descanso ${spokenDuration(restNow)}.`;
    AccessibilityInfo.announceForAccessibility(say);
    setActive(n.next);
    if (!sheetOpen) follow(n.left && !!n.next);
    return saved;
  };

  /** Done key: tick a pending set; untick a done one (the focus moves to it, nothing else changes). */
  const onTick = (r: SetRef) => {
    const l = lineAt(blocks, r);
    if (!l) return;
    if (!l.done) { complete(r); return; }
    const nb = patchAt(blocks, r, { done: false });
    setBlocks(nb);
    saveLine(nb[r.b], r.i, lineAt(nb, r)!, r.warm);
    setActive(r);
  };

  const onFocusRow = (r: SetRef) => {
    setActive(r);
    setFeito(null);
    follow();
  };

  /** FEITO · corrigir: back to that set, unticked, so the dials edit it; ticking it again moves on. */
  const correct = () => {
    const r = feito;
    if (!r) return;
    closeSheet();
    setFeito(null);
    const l = lineAt(blocks, r);
    if (l?.done) {
      const nb = patchAt(blocks, r, { done: false });
      setBlocks(nb);
      saveLine(nb[r.b], r.i, lineAt(nb, r)!, r.warm);
    }
    setActive(r);
    setCalm(false);
    follow(true);
  };

  const focusGroup = (gi: number) => {
    const seq = toSeq(blocks);
    const g = groups(seq)[gi];
    if (!g) return;
    setActive(firstPending(seq, gi) ?? { b: g[0], i: 0, warm: false });
    setFeito(null);
    setCalm(false);
    closeSheet();
    follow(true);
    const nb = blocks[g[0]];
    AccessibilityInfo.announceForAccessibility(`Agora: ${g.map((b) => blocks[b].exercise.name).join(' e ')}${g.length === 1 ? `, ${nb.lines.length} séries` : ''}`);
  };

  // ---- timed holds -------------------------------------------------------------------------
  const startHold = (r: SetRef) => {
    const secs = lineAt(blocks, r)?.duration_s ?? 0;
    if (!secs) return;
    setActive(r);
    setHop(null);
    setRest(null);
    cancelRestEnd();
    const holdStart = Date.now() + prepS * 1000;
    setHold({ ref: r, holdStart, end: holdStart + secs * 1000, prep: prepS, total: secs });
  };

  /** Ends the hold. `keep` saves the set: the full time at zero, or the seconds held so far on Feito. */
  const endHold = (keep: boolean) => {
    const h = hold;
    setHold(null);
    if (!h || !keep) return;
    const held = Math.round((Math.min(Date.now(), h.end) - h.holdStart) / 1000);
    if (held < 1) return;
    const planned = lineAt(blocks, h.ref)?.duration_s ?? held;
    complete(h.ref, { duration_s: Math.min(held, planned) });
  };

  const holdStarted = useEffectEvent(() => Vibration.vibrate(300));
  const holdOver = useEffectEvent(() => {
    Vibration.vibrate([0, 400, 200, 400, 200, 400]);
    playChimeNow();
    endHold(true);
  });
  useEffect(() => {
    if (!hold) return;
    const t1 = setTimeout(() => holdStarted(), Math.max(0, hold.holdStart - Date.now()));
    const t2 = setTimeout(() => holdOver(), Math.max(0, hold.end - Date.now()));
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [hold]);

  // ---- watch -------------------------------------------------------------------------------
  // The watch shows the same set and rest as this screen, and its done key ticks the set here.
  const live = !!workout && !workout.ended_at && !summary;
  const [fromWatch, setFromWatch] = useState<WatchEvent[]>([]);
  useEffect(() => (live ? attachWorkout(id, (ev) => setFromWatch((q) => [...q, ev])) : undefined), [live, id]);

  /** One at a time: each needs the blocks as the one before left them. */
  const applyWatch = useEffectEvent((ev: WatchEvent) => {
    let ref: SetRef | null = null;
    blocks.forEach((b, bi) => {
      b.warm.forEach((_, i) => { if (stepKey(b.key, { b: bi, i, warm: true }) === ev.key) ref = { b: bi, i, warm: true }; });
      b.lines.forEach((_, i) => { if (stepKey(b.key, { b: bi, i, warm: false }) === ev.key) ref = { b: bi, i, warm: false }; });
    });
    if (hold) setHold(null);
    // Already ticked here, or removed meanwhile: nothing to save, only tell the watch.
    if (!ref || lineAt(blocks, ref)?.done) { confirmWatch(ev); return; }
    const { weight_kg, reps, duration_s } = ev.row;
    complete(ref, { weight_kg, reps, duration_s }, ev.at).then(() => confirmWatch(ev), () => {});
  });
  useEffect(() => {
    if (!fromWatch.length || !blocks.length) return;
    // An outside event (the wrist), applied once the blocks from the one before are in place.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    applyWatch(fromWatch[0]);
    setFromWatch((q) => q.slice(1));
  }, [fromWatch, blocks]);

  useEffect(() => {
    if (!live || !blocks.length || fromWatch.length) return;
    const view: WatchView = {
      workoutId: id,
      queue: remaining(toSeq(blocks), active).map(({ ref, rest: secs }) => {
        const b = blocks[ref.b];
        const l = lineAt(blocks, ref)!;
        return {
          key: stepKey(b.key, ref),
          label: `${ref.warm ? 'aquecimento' : 'série'} ${ref.i + 1} de ${ref.warm ? b.warm.length : b.lines.length}`,
          name: b.exercise.name,
          value: valueOf(b, l, ref.warm),
          goal: ref.warm ? null : goalText(l, b.goals[ref.i], b.exercise.unit),
          rest: secs,
          prep: prepS,
          row: { exercise_id: b.exercise.id, set_index: ref.i, kind: ref.warm ? 'warmup' : 'normal', weight_kg: l.weight_kg, reps: l.reps, duration_s: l.duration_s },
        };
      }),
      // Kept after it ends by itself (the watch counts and vibrates on its own); skipping moves its end to now.
      rest: rest ? { endsAt: rest.endsAt, total: rest.total } : null,
    };
    publishWatch(view);
  }, [live, id, blocks, active, rest, fromWatch, prepS]);

  // ---- sets and notes ------------------------------------------------------------------------
  const addSet = (bi: number) => setBlocks((prev) => prev.map((b, i) => {
    if (i !== bi) return b;
    const last = b.lines[b.lines.length - 1];
    const goal: Goal = { target: b.goals[b.goals.length - 1]?.target ?? last?.reps ?? null, prev: b.lastSets[b.lines.length] ?? null, first: !b.lastSets.length };
    const vals = { weight_kg: last?.weight_kg ?? null, reps: last?.reps ?? null, duration_s: last?.duration_s ?? null };
    return { ...b, lines: [...b.lines, { id: newId(), ...vals, done: false, pre: vals }], goals: [...b.goals, goal] };
  }));

  const removeSet = (bi: number) => {
    const l = blocks[bi]?.lines[blocks[bi].lines.length - 1];
    if (!l) return;
    if (l.done) softDelete('sets', l.id);
    setBlocks((prev) => prev.map((b, i) => (i === bi ? { ...b, lines: b.lines.slice(0, -1), goals: b.goals.slice(0, -1) } : b)));
  };

  /** Saved on every change (each letter too), one write after the other: closing the sheet can't lose a note. */
  const setNote = (exId: string, patch: Partial<ExerciseNote>) => {
    const cur = notesRef.current[exId] ?? { id: `note_${id}_${exId}`, workout_id: id, exercise_id: exId, knee: null, back: null, note: '', updated_at: nowIso() };
    const n = { ...cur, ...patch };
    notesRef.current = { ...notesRef.current, [exId]: n };
    setNotes(notesRef.current);
    noteWrites.current = noteWrites.current.catch(() => {}).then(() => upsert('exercise_notes', n));
  };

  // ---- sheets --------------------------------------------------------------------------------
  const openSheet = (k: SheetKind) => {
    setSheet(k);
    setSheetOpen(true);
  };
  function closeSheet() {
    if (!sheetOpen) return;
    Keyboard.dismiss(); // blurs the field while it still exists, so a typed pain score is saved too
    setSheetOpen(false);
    // No auto-advance while a sheet is open: check the focus again now (Notas may have removed sets).
    setActive((a) => {
      if (a && lineAt(blocks, a)) return a;
      return firstActive(toSeq(blocks));
    });
    follow();
  }

  const openTypeIn = (field: 'weight' | 'reps' | 'secs') => {
    if (!active) return;
    const b = blocks[active.b];
    const l = lineAt(blocks, active);
    if (!b || !l) return;
    const v = field === 'weight' ? toDisplay(l.weight_kg ?? 0, b.exercise.unit) ?? 0 : field === 'reps' ? l.reps ?? 0 : l.duration_s ?? 0;
    setInVal(n2(v).replace(/\./g, ''));
    setInErr(false);
    openSheet({ kind: 'in', field });
  };

  const typeInStep = (d: number) => {
    if (sheet?.kind !== 'in' || !active) return;
    const b = blocks[active.b];
    const step = sheet.field === 'weight' ? stepOf(b.exercise) : sheet.field === 'secs' ? 5 : 1;
    const v = Number(inVal.replace(',', '.')) || 0;
    setInVal(n2(Math.max(0, Math.round((v + d * step) * 100) / 100)).replace(/\./g, ''));
    setInErr(false);
  };

  const applyTypeIn = () => {
    if (sheet?.kind !== 'in' || !active) return;
    const v = Number(inVal.trim().replace(',', '.'));
    if (!inVal.trim() || !Number.isFinite(v) || v < 0) { setInErr(true); return; }
    const b = blocks[active.b];
    const patch: Partial<Line> = sheet.field === 'weight' ? { weight_kg: fromDisplay(v, b.exercise.unit) }
      : sheet.field === 'reps' ? { reps: Math.round(v) } : { duration_s: Math.round(v) };
    editLine(active, patch, true);
    closeSheet();
  };

  // ---- finish / discard ----------------------------------------------------------------------
  const askCoach = async () => {
    setCoachBusy(true);
    setCoachErr(null);
    try {
      setComment(await withCoachBusy(askWorkoutComment(id)));
    } catch (e: any) {
      setCoachErr(e?.message ?? String(e));
    } finally {
      setCoachBusy(false);
    }
  };

  const finish = async () => {
    setHold(null);
    skipRest();
    await finishWorkout(id);
    clearWatch(id);
    setWorkout((w) => (w ? { ...w, ended_at: nowIso() } : w));
    setSummary(true);
    askCoach();
  };

  const discard = async () => {
    for (const b of blocks) for (const l of [...b.warm, ...b.lines]) if (l.done) await softDelete('sets', l.id);
    await softDelete('workouts', id);
    clearWatch(id);
    router.dismissTo('/');
  };

  const addExercise = () => {
    closeSheet();
    router.push({ pathname: '/exercises', params: { pickFor: id } });
  };

  // =============================================================================================
  // Render
  // =============================================================================================

  if (!workout) {
    return (
      <View style={{ flex: 1, backgroundColor: c.ground, paddingHorizontal: space.margin }}>
        <Stack.Screen options={{ headerShown: false }} />
        <TopKeys />
        {missing ? (
          <View style={{ gap: 16, marginTop: 16 }}>
            <Text style={type.body}>Este treino não existe mais.</Text>
            <Key size="lg" icon="home" title="Voltar para hoje" wide onPress={() => router.dismissTo('/')} />
          </View>
        ) : null}
      </View>
    );
  }

  const title = workout.title.replace(/^\d+ - /, '');

  if (summary || workout.ended_at) {
    return (
      <Summary
        title={title} stats={statsOf(blocks, workout.started_at, workout.ended_at ?? nowIso())} endedAt={summary ? null : workout.ended_at}
        comment={comment} busy={coachBusy} err={coachErr} onAsk={askCoach}
      />
    );
  }

  // ---- derived -------------------------------------------------------------------------------
  const seq = toSeq(blocks);
  const G = groups(seq);
  const gi = active ? groupOf(seq, active.b) : Math.max(0, G.length - 1);
  const g = G[gi] ?? [];
  const isBi = g.length > 1;
  const aBlock = active ? blocks[active.b] : null;
  const aLine = active ? lineAt(blocks, active) ?? null : null;
  const allDone = blocks.length > 0 && !active;
  const empty = blocks.length === 0;
  const lead = g.length ? blocks[g[0]] : null;
  const letter = lead ? letterOf(lead) : '';
  const rounds = Math.max(0, ...g.map((b) => blocks[b].lines.length));
  const restRunning = !!rest && !rest.over;

  // hero
  let hero: WorkoutHeroProps | null = null;
  if (aBlock && aLine && active) {
    const ex = aBlock.exercise;
    const count = active.warm ? aBlock.warm.length : aBlock.lines.length;
    const pos = `${active.warm ? 'aquecimento' : 'série'} ${active.i + 1} de ${count}`;
    const big = aLine.duration_s != null ? { number: String(aLine.duration_s >= 60 && aLine.duration_s % 60 === 0 ? aLine.duration_s / 60 : aLine.duration_s), unit: aLine.duration_s >= 60 && aLine.duration_s % 60 === 0 ? 'min' : 's', spoken: spokenDuration(aLine.duration_s) }
      : weighted(aBlock, aLine) ? { number: n2(toDisplay(aLine.weight_kg, ex.unit) ?? 0), unit: `${ex.unit} × ${aLine.reps ?? '—'}`, spoken: spokenOf(aBlock, aLine) }
        : { number: `× ${aLine.reps ?? '—'}`, unit: isBodyweight(aBlock) ? 'peso corporal' : 'leve', spoken: spokenOf(aBlock, aLine) };
    const hint = firstAuto ? 'Próximo exercício · a sequência fica em A SEGUIR'
      : isBi && !seen.biset ? `Rodadas: ${g.map((b) => blocks[b].exercise.name).join(' e ')} em sequência, descanso no fim` : null;
    hero = isBi ? {
      kicker: `Bi-set ${letter} · ${active.warm ? 'aquecimento' : `rodada ${active.i + 1} de ${rounds}`}`,
      title: g.map((b) => blocks[b].exercise.name),
      activeLine: `${ex.name} · ${pos}`,
      hero: { ...big, spoken: `${ex.name}, ${pos}, ${big.spoken}` },
      why: active.warm ? 'aquecimento: não conta na progressão' : aBlock.reason,
      hint,
    } : {
      kicker: ex.tags.includes('warmup') ? 'Aquecimento' : null,
      title: ex.name,
      onTitlePress: () => router.push(`/exercise/${ex.id}`),
      position: `${active.warm ? 'W' : 'S'}${active.i + 1} de ${count}`,
      hero: { ...big, spoken: `${active.warm ? 'Aquecimento' : 'Série'} ${active.i + 1} de ${count}, ${big.spoken}` },
      why: active.warm ? 'aquecimento: não conta na progressão' : aBlock.reason,
      hint,
    };
  }

  // set module
  const exercises: SetExercise[] = g.map((b) => {
    const blk = blocks[b];
    const row = (warm: boolean) => (l: Line): SetRowData => ({ key: l.id, done: l.done, hold: l.duration_s != null, value: valueOf(blk, l, warm), spoken: spokenOf(blk, l) });
    return { b, name: blk.exercise.name, warm: blk.warm.map(row(true)), sets: blk.lines.map(row(false)) };
  });
  const goal = aBlock && aLine && active && !active.warm ? (() => {
    const gl = aBlock.goals[active.i];
    const text = goalText(aLine, gl, aBlock.exercise.unit);
    if (!text) return null;
    return { text, hit: aLine.done && gl?.target != null && aLine.reps != null && aLine.reps >= gl.target };
  })() : null;

  // dials
  let dials: ReactNode = null;
  if (aBlock && aLine && active && !hold) {
    const ex = aBlock.exercise;
    const where = `${isBi ? `${ex.name}, ` : ''}${active.warm ? 'aquecimento' : 'série'} ${active.i + 1}`;
    const k = `${active.b}-${active.i}-${active.warm}`;
    const lock = { onDragStart: () => setDragging(true), onDragEnd: () => setDragging(false) };
    if (aLine.duration_s != null) {
      dials = (
        <Dial key={`s-${k}`} variant="reps" value={aLine.duration_s} step={5} min={5} prescribed={aLine.pre?.duration_s ?? null}
          onChange={(v) => editLine(active, { duration_s: v }, false)} onCommit={(v) => editLine(active, { duration_s: v }, true)}
          onTapType={() => openTypeIn('secs')} {...lock}
          caption="Fig. 3 · segundos · gire ou toque" label={`Segundos, ${where}`}
          format={(v) => `${v} s`} spoken={(v) => spokenDuration(v)} />
      );
    } else {
      const unit = ex.unit;
      const showWeight = weighted(aBlock, aLine) || (!isBodyweight(aBlock) && !active.warm);
      const pw = aLine.pre?.weight_kg;
      dials = (
        <>
          {showWeight ? (
            <Dial key={`w-${k}`} variant="weight" value={toDisplay(aLine.weight_kg ?? 0, unit) ?? 0} step={stepOf(ex)} min={0}
              prescribed={pw != null ? toDisplay(pw, unit) : null}
              onChange={(v) => editLine(active, { weight_kg: fromDisplay(v, unit) }, false)}
              onCommit={(v) => editLine(active, { weight_kg: fromDisplay(v, unit) }, true)}
              onTapType={() => openTypeIn('weight')} {...lock}
              caption="Fig. 2 · peso · gire ou toque" label={`Peso, ${where}`}
              format={(v) => `${n2(v)} ${unit}`} spoken={(v) => `${n2(v)} ${unit === 'kg' ? 'quilos' : 'libras'}`} />
          ) : null}
          <Dial key={`r-${k}`} variant="reps" value={aLine.reps ?? 0} step={1} min={0} prescribed={aLine.pre?.reps ?? null}
            onChange={(v) => editLine(active, { reps: v }, false)} onCommit={(v) => editLine(active, { reps: v }, true)}
            onTapType={() => openTypeIn('reps')} {...lock}
            caption="Fig. 3 · reps · gire ou toque" label={`Repetições, ${where}`}
            format={(v) => `${v} reps`} spoken={(v) => `${v} repetições`} />
        </>
      );
    }
  }

  const restBar = (
    <View ref={restRef} collapsable={false}>
      <RestBar
        rest={rest ? { endsAt: rest.endsAt, total: rest.total } : null}
        hold={hold ? { prepEndsAt: hold.holdStart, endsAt: hold.end, prep: hold.prep, total: hold.total } : null}
        idleSeconds={lead ? groupRest(blocks, g) : 0} superset={isBi}
        onAdjust={adjustRest} onSkip={skipRest} onHoldCancel={() => endHold(false)} onHoldDone={() => endHold(true)}
      />
    </View>
  );

  // notes row
  const flagged = g.map((b) => blocks[b]).find((b) => b.flags.length);
  const scores = g.map((b) => notes[blocks[b].exercise.id]).filter((n) => n && (n.knee != null || n.back != null))
    .map((n) => [n!.knee != null ? `joelho ${n!.knee}` : '', n!.back != null ? `lombar ${n!.back}` : ''].filter(Boolean).join(' ')).join(' ');
  const notesText = `${flagged ? flagged.flags[0] : 'Notas, dor e séries'}${isBi ? ` · ${g.map((b) => short(blocks[b].exercise.name)).join(', ')}` : ''}`;

  // strip
  const feitoBlock = feito ? blocks[feito.b] : null;
  const feitoLine = feito ? lineAt(blocks, feito) : null;
  const feitoGroup = feito ? groups(seq)[groupOf(seq, feito.b)] ?? [] : [];
  const feitoCode = feito && feitoBlock ? `${feitoGroup.length > 1 ? `${letterOf(feitoBlock)}${feitoGroup.indexOf(feito.b) + 1} ` : ''}S${feito.i + 1}` : '';
  const strip = {
    feito: feito && feitoBlock && feitoLine ? {
      key: feitoLine.id, code: feitoCode, name: feitoBlock.exercise.name,
      value: valueOf(feitoBlock, feitoLine, false).replace(/ (kg|lb) ×/, ' ×'),
      spoken: `Feito: série ${feito.i + 1} de ${feitoBlock.exercise.name}, ${spokenOf(feitoBlock, feitoLine)}. Corrigir`,
      onPress: correct,
    } : null,
    now: (hold ? { kind: 'hold', prepEndsAt: hold.holdStart, endsAt: hold.end, prep: hold.prep, total: hold.total }
      : rest ? { kind: 'rest', endsAt: rest.endsAt, total: rest.total }
        : hop ? { kind: 'hop', target: hop } : null) as StripNow | null,
    next: ((): StripNext => {
      if (empty) return { kind: 'add', onPress: addExercise };
      const un = active ? upNext(seq, gi) : null;
      if (un == null) return { kind: 'end', onPress: () => { closeSheet(); scrollRef.current?.scrollToEnd({ animated: !still }); } };
      const ng = G[un];
      const nb = blocks[ng[0]];
      const name = ng.length > 1 ? `Bi-set ${letterOf(nb)} · ${ng.map((b) => blocks[b].exercise.name).join(' → ')}` : nb.exercise.name;
      const nRounds = Math.max(...ng.map((b) => blocks[b].lines.length));
      const first = nb.lines[0];
      const readout = ng.length > 1 ? `${nRounds} rodadas` : first?.duration_s != null ? `${nb.lines.length} × ${dur(first.duration_s)}` : `${nb.lines.length} × ${first?.reps ?? '—'}`;
      const spokenReadout = ng.length > 1 ? `${nRounds} rodadas` : first?.duration_s != null ? `${nb.lines.length} séries de ${spokenDuration(first.duration_s)}` : `${nb.lines.length} séries de ${first?.reps ?? 0}`;
      return { kind: 'next', name, readout, spokenReadout, onPress: () => openSheet({ kind: 'seq' }) };
    })(),
  };

  // footer
  const footer = (
    <View style={{ gap: space.pairGap, marginTop: 12 }}>
      <Key size="lg" icon="add" title="Adicionar exercício" wide onPress={addExercise} />
      {allDone ? (
        <SignalConfirm title="Terminar treino" confirmTitle="Toque de novo para terminar" onConfirm={finish} />
      ) : (
        <ConfirmKey size="lg" icon="flag" title="Terminar treino" confirmTitle="Toque de novo para terminar" onConfirm={finish} wide />
      )}
      <View style={{ alignItems: 'center' }}>
        <ConfirmKey variant="quiet" size="lg" title="Apagar treino" confirmTitle="Toque de novo para apagar, nada é salvo" onConfirm={discard} />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.ground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          scrollEnabled={!dragging}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={32}
          onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => { scrollY.current = e.nativeEvent.contentOffset.y; }}
          onLayout={(e) => { viewH.current = e.nativeEvent.layout.height; }}
          importantForAccessibility={sheetOpen ? 'no-hide-descendants' : 'auto'}
          contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: 24 }}
        >
          <View ref={contentRef} collapsable={false}>
            <TopKeys
              seq={G.length ? { label: `${gi + 1} de ${G.length}`, a11y: `Ver sequência, exercício ${gi + 1} de ${G.length}`, onPress: () => openSheet({ kind: 'seq' }) } : null}
            />
            <ElapsedKicker startedAt={workout.started_at} cycle={cycle} />

            <View ref={heroRef} collapsable={false}>
              {hero ? <WorkoutHero {...hero} /> : null}
              {allDone ? (
                <View style={{ gap: 8, marginTop: 6 }}>
                  <Title>Tudo feito</Title>
                  <Text style={type.small}>Todas as séries estão marcadas. Termine o treino para o coach comentar.</Text>
                </View>
              ) : null}
              {empty ? (
                <View style={{ gap: 12, marginTop: 6 }}>
                  <Title>{title}</Title>
                  <Text style={type.body}>Nenhum exercício ainda.</Text>
                  <Key size="lg" variant="signal" icon="add" title="Adicionar exercício" wide onPress={addExercise} />
                </View>
              ) : null}
            </View>

            {exercises.length && !allDone ? (
              <SetModule
                style={{ marginTop: 16 }}
                exercises={exercises}
                active={active}
                supersetLetter={isBi ? letter : null}
                calm={calm && restRunning}
                goal={goal}
                dials={dials}
                bottom={restBar}
                notes={{ text: notesText, flag: !!flagged, readout: scores || null, onPress: () => openSheet({ kind: 'notes' }) }}
                onFocusRow={onFocusRow}
                onTick={onTick}
                onHold={startHold}
                onOpenExercise={(b) => router.push(`/exercise/${blocks[b].exercise.id}`)}
                activeRef={activeRowRef}
              />
            ) : null}
            {!empty ? footer : null}
          </View>
        </ScrollView>

        <WorkoutSheet
          open={sheetOpen} onClose={closeSheet} rest={rest}
          kicker={sheet?.kind === 'seq' ? `Sequência · ${gi + 1} de ${G.length}`
            : sheet?.kind === 'notes' ? `Notas · ${g.map((b) => blocks[b].exercise.name).join(' · ')}`
              : sheet?.kind === 'in' && aBlock && active ? `${sheet.field === 'weight' ? 'Peso' : sheet.field === 'reps' ? 'Reps' : 'Segundos'}${isBi ? ` · ${aBlock.exercise.name} ·` : ' da'} ${active.warm ? 'aquecimento' : 'série'} ${active.i + 1}`
                : ''}
          title={sheet?.kind === 'seq' ? title : sheet?.kind === 'notes' ? 'Notas, dor e séries' : aBlock?.exercise.name}
          footer={sheet?.kind === 'notes' ? <Key size="lg" wide icon="check" title="Salvar" onPress={closeSheet} /> : undefined}
        >
          {sheet?.kind === 'seq' ? (
            <View>
              {feito && feitoHidden && feitoBlock ? (
                <>
                  <SheetRow onPress={correct} label={`Corrigir: série ${feito.i + 1} de ${feitoBlock.exercise.name}`}>
                    <Text style={[type.body, { flex: 1 }]}>Corrigir: {feitoCode} · {feitoBlock.exercise.name}</Text>
                    <Icon name="chevron_right" size={20} color={c.ink2} />
                  </SheetRow>
                  <Seam />
                </>
              ) : null}
              {G.map((grp, j) => {
                const [d, t] = groupCount(seq, grp);
                const b0 = blocks[grp[0]];
                const name = grp.length > 1 ? `Bi-set ${letterOf(b0)} · ${grp.map((b) => blocks[b].exercise.name).join(' → ')}` : b0.exercise.name;
                const state = t > 0 && d === t ? 'concluído' : d ? 'em andamento' : 'não iniciado';
                const here = j === gi && !allDone;
                return (
                  <View key={b0.key}>
                    {j ? <Seam /> : null}
                    <SheetRow
                      onPress={() => (here ? closeSheet() : focusGroup(j))}
                      label={`${name}, ${state}, ${d} de ${t} séries${here ? ', agora' : '. Ir para este exercício'}`}
                      rail={grp.length > 1}
                    >
                      <Led state={t > 0 && d === t ? 'on' : d ? 'notice' : 'off'} color={c.setGreenMark} />
                      <Text style={[type.body, { flex: 1 }]} numberOfLines={2}>{name}</Text>
                      {here ? <Text style={[type.label, { color: c.ink }]}>agora</Text> : null}
                      <Text style={[type.label, { color: c.ink }]}>{d}/{t}</Text>
                    </SheetRow>
                  </View>
                );
              })}
              <Key size="lg" icon="add" title="Adicionar exercício" wide onPress={addExercise} style={{ marginTop: 12 }} />
            </View>
          ) : sheet?.kind === 'notes' ? (
            <View style={{ gap: 16 }}>
              {g.map((b, k) => {
                const blk = blocks[b];
                const ex = blk.exercise;
                const note = notes[ex.id];
                return (
                  <View key={blk.key} style={{ gap: 12 }}>
                    {k ? <Seam /> : null}
                    {isBi ? <Text style={type.heading}>{ex.name}</Text> : null}
                    {blk.flags.map((f) => <LedLabel key={f} state="off">{f}</LedLabel>)}
                    {blk.item.note ? <Text style={type.small}>{blk.item.note}</Text> : null}
                    {ex.tags.includes('knee') ? (
                      <ScoreRow label="Joelho · dor 0–10" name="Joelho" value={note?.knee ?? null} onChange={(v) => setNote(ex.id, { knee: v })} />
                    ) : null}
                    {ex.tags.includes('hinge') ? (
                      <ScoreRow label="Lombar · dor 0–10" name="Lombar" value={note?.back ?? null} onChange={(v) => setNote(ex.id, { back: v })} />
                    ) : null}
                    <Field
                      key={`note-${ex.id}`}
                      workout multiline
                      label="Nota"
                      placeholder="como foi, ajuste da máquina…"
                      defaultValue={note?.note ?? ''}
                      onChangeText={(v) => setNote(ex.id, { note: v })}
                    />
                    <View style={{ flexDirection: 'row', gap: space.pairGap }}>
                      <Key size="lg" icon="remove" title="Série" label={`Remover uma série de ${ex.name}`} grow onPress={() => removeSet(b)} />
                      <Key size="lg" icon="add" title="Série" label={`Adicionar uma série a ${ex.name}`} grow onPress={() => addSet(b)} />
                    </View>
                  </View>
                );
              })}
            </View>
          ) : sheet?.kind === 'in' ? (
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.pairGap }}>
                <Key variant="icon" size="lg" icon="remove" label="Menos" onPress={() => typeInStep(-1)} haptic="select" />
                <Field
                  style={{ flex: 1 }}
                  workout
                  value={inVal}
                  onChangeText={(v) => { setInVal(v); setInErr(false); }}
                  onSubmitEditing={applyTypeIn}
                  keyboardType="decimal-pad"
                  autoFocus
                  selectTextOnFocus
                  accessibilityLabel={sheet.field === 'weight' ? `Peso em ${aBlock?.exercise.unit === 'lb' ? 'libras' : 'quilos'}` : sheet.field === 'reps' ? 'Repetições' : 'Segundos'}
                  inputStyle={[type.data, { textAlign: 'center' }]}
                />
                <Key variant="icon" size="lg" icon="add" label="Mais" onPress={() => typeInStep(1)} haptic="select" />
              </View>
              {inErr ? <Text style={[type.small, { color: c.ink }]} accessibilityLiveRegion="polite">Digite um número, ex.: 72,5</Text> : null}
              <Key size="lg" wide title={`Usar ${inVal || '—'} ${sheet.field === 'weight' ? aBlock?.exercise.unit ?? 'kg' : sheet.field === 'reps' ? 'reps' : 's'}`} onPress={applyTypeIn} />
              <Key size="lg" wide title="Cancelar" onPress={closeSheet} />
            </View>
          ) : null}
        </WorkoutSheet>
      </View>

      <View onLayout={() => { if (!sheetOpen) follow(); }}>
        <WorkoutStrip
          feito={strip.feito}
          now={strip.now}
          onNowPress={hold || rest ? scrollToRest : undefined}
          next={strip.next}
          inGroup={isBi && !allDone}
          onFeitoHidden={setFeitoHidden}
        />
      </View>
    </View>
  );
}

// =============================================================================================
// Pieces
// =============================================================================================

/** Back key (left) and the `≡ 2 DE 6` sequence key (right). */
function TopKeys({ seq }: { seq?: { label: string; a11y: string; onPress: () => void } | null }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 }}>
      <Key variant="icon" size="lg" icon="arrow_back" label="Voltar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      {seq ? <Key variant="code" size="lg" icon="format_list_numbered" title={seq.label} label={seq.a11y} onPress={seq.onPress} /> : null}
    </View>
  );
}

/** `TREINO · CICLO 2/4 · 24 MIN`: the elapsed time reads the shared clock (never `Date.now` in render). */
function ElapsedKicker({ startedAt, cycle }: { startedAt: string; cycle: string | null }) {
  const now = useClock(true);
  const mins = now ? Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 60000)) : 0;
  const text = ['Treino', cycle, `${mins} min`].filter(Boolean).join(' · ');
  return (
    <View accessible accessibilityLabel={text.replace(/(\d+)\/(\d+)/, '$1 de $2').replace('min', 'minutos')} style={{ marginTop: 10 }}>
      <Kicker>{text}</Kicker>
    </View>
  );
}

/** Inline sheet over the page (the strip stays visible below it); the kicker repeats a running rest. */
function WorkoutSheet({ open, onClose, kicker, title, rest, footer, children }: {
  open: boolean; onClose: () => void; kicker: string; title?: string; rest: Rest | null; footer?: ReactNode; children: ReactNode;
}) {
  const running = !!rest && !rest.over;
  const now = useClock(open && running);
  const left = running && now ? secondsLeft(rest!.endsAt, now) : 0;
  return (
    <Sheet host="inline" workout visible={open} onClose={onClose} kicker={left ? `${kicker} · descanso ${mmss(left)}` : kicker} title={title} footer={footer}>
      {children}
    </Sheet>
  );
}

function SheetRow({ children, onPress, label, rail }: { children: ReactNode; onPress: () => void; label: string; rail?: boolean }) {
  return (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => [{
        minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, opacity: pressed ? 0.6 : 1,
      }, rail && { borderLeftWidth: 2, borderLeftColor: c.ink3, paddingLeft: 10 }]}
    >
      {children}
    </Pressable>
  );
}

/** Knee / lower-back pain 0–10 for one exercise (empty = not scored). Keys 56, 12 dp apart. */
function ScoreRow({ label, name, value, onChange }: { label: string; name: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={type.label} maxFontSizeMultiplier={2}>{label}</Text>
      <NumberField size="workout" label={name} value={value} step={1} min={0}
        onChange={(v) => onChange(v == null ? null : Math.min(10, Math.max(0, Math.round(v))))} />
    </View>
  );
}

/**
 * `Terminar treino` once every set is done: the screen's one orange. Tap twice, like ConfirmKey
 * (which has no signal face): the first tap arms it for 8 s and says so.
 */
function SignalConfirm({ title, confirmTitle, onConfirm }: { title: string; confirmTitle: string; onConfirm: () => void | Promise<void> }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 8000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <Key
      size="lg" variant="signal" icon="flag" wide held={armed} led={armed ? 'off' : undefined}
      title={armed ? confirmTitle : title}
      onPress={() => {
        if (!armed) { setArmed(true); AccessibilityInfo.announceForAccessibility(confirmTitle); return; }
        setArmed(false);
        onConfirm();
      }}
    />
  );
}

/** After finishing (same route): the numbers, then the coach's comment (Markdown, with its "Na próxima vez" lines). */
function Summary({ title, stats, endedAt, comment, busy, err, onAsk }: {
  title: string; stats: Stats; endedAt: string | null; comment: CoachMessage | null; busy: boolean; err: string | null; onAsk: () => void;
}) {
  const insets = useSafeAreaInsets();
  const extra = [stats.warm ? `+${stats.warm} de aquecimento` : '', stats.skipped.length ? `pulados: ${stats.skipped.join(', ')}` : ''].filter(Boolean).join(' · ');
  return (
    <View style={{ flex: 1, backgroundColor: c.ground }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + 32 }}>
        <View style={{ paddingTop: insets.top + 8, minHeight: 56, justifyContent: 'center' }}>
          <Key variant="icon" size="lg" icon="arrow_back" label="Voltar para hoje" onPress={() => router.dismissTo('/')} />
        </View>
        <View style={{ gap: 8, marginTop: 10 }}>
          <Kicker>Treino · concluído</Kicker>
          <Title numberOfLines={2}>{title}</Title>
        </View>
        <View
          accessible accessibilityLabel={`${stats.sets} séries, ${num(Math.round(stats.vol), undefined, 0)} quilos, ${stats.mins} minutos`}
          style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8, marginTop: 12 }}
        >
          <Text style={type.stat} maxFontSizeMultiplier={1.3}>{stats.sets}</Text>
          <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>séries · {num(Math.round(stats.vol), 'kg', 0)} · {stats.mins} min</Text>
        </View>
        {extra || endedAt ? (
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 6 }}>
            <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} />
            <Text style={[type.small, { flex: 1 }]}>{[endedAt ? `Terminado em ${dateTime(endedAt)}` : '', extra].filter(Boolean).join(' · ')}</Text>
          </View>
        ) : null}

        <Module style={{ marginTop: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <CoachSphere size={48} busy={busy} />
            <Text style={type.label}>Coach</Text>
          </View>
          {comment ? (
            <View accessibilityLiveRegion="polite"><Markdown text={comment.text} /></View>
          ) : busy ? (
            <ThinkingStates style={type.small} states={['Lendo sua sessão…', 'Comparando com a última vez…', 'Escrevendo seu comentário…']} />
          ) : (
            <View style={{ gap: 12 }}>
              {err ? (
                <Text style={[type.small, { color: c.ink }]} accessibilityRole="alert" accessibilityLiveRegion="assertive">{err}</Text>
              ) : (
                <Text style={type.small}>Nenhum comentário ainda.</Text>
              )}
              <Key size="lg" icon="auto_awesome" title="Perguntar ao coach" onPress={onAsk} />
            </View>
          )}
        </Module>

        <Key size="lg" icon="home" title="Voltar para hoje" wide onPress={() => router.dismissTo('/')} style={{ marginTop: 16 }} />
      </ScrollView>
    </View>
  );
}
