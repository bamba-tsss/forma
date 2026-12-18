import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, TextInput, Vibration, View } from 'react-native';
import { askWorkoutComment, workoutComment } from '../../coach';
import { cancelRestEnd, scheduleRestEnd } from '../../notify';
import { playChimeNow } from '../../restSound';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { kvGet, newId, nowIso, one, softDelete, upsert } from '../../db';
import { exercisesById, finishWorkout, history, libraryFor, planFor, workoutNotes, workoutSets, type PlannedExercise } from '../../data';
import { suggest, type PlannedSet } from '../../logic/progression';
import { parseWarmup, WARMUP_REST_S } from '../../logic/warmups';
import type { CoachMessage, Exercise, ExerciseNote, RoutineItem, SetRow, Workout } from '../../logic/types';
import { fmtDuration, fmtWeight, fromDisplay, LB, toDisplay } from '../../logic/units';
import { Button, Card, ConfirmButton, ExerciseImage, Label, Row, Score, Stepper } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { Markdown } from '../../ui/Markdown';
import { c, line, m3, r, sp, t } from '../../ui/theme';
import { ThinkingStates } from '../../ui/motion';
import { dateTime } from '../../ui/dates';

/** Outline around the exercises of a bi-set (amber, a bit stronger than the hero hairline). */
const SUPERSET_LINE = 'rgba(245,158,11,0.65)';

type Line = { id: string; weight_kg: number | null; reps: number | null; duration_s: number | null; done: boolean };
/** Under each set: today's goal (the pre-filled reps, kept when the user edits them) and the same set last time. */
type Ref = { target: number | null; prev: PlannedSet | null; first: boolean };
/** A running hold timer: 5 s to get in position, then the hold counts down; at zero the set is ticked. */
type Hold = { bi: number; li: number; warm: boolean; holdStart: number; end: number };
const PREP_MS = 5000;

/** `warm`: the item's warm-up sets (saved as kind 'warmup', never counted in progression or volume). */
type Block = { key: string; item: RoutineItem; exercise: Exercise; reason: string; flags: string[]; last: string | null; lastSets: PlannedSet[]; warm: Line[]; lines: Line[]; refs: Ref[] };

function adHocItem(workoutId: string, ex: Exercise, pos: number): RoutineItem {
  return {
    id: `adhoc_${workoutId}_${ex.id}`, routine_id: '', exercise_id: ex.id, position: pos, sets: 3, rep_min: 8, rep_max: 12,
    duration_s: null, rest_s: 90, weight_kg: null, warmups: [], superset: null, note: '', updated_at: '1970-01-01',
  };
}

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [notes, setNotes] = useState<Record<string, ExerciseNote>>({});
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [hold, setHold] = useState<Hold | null>(null);
  const holdPhase = useRef<'prep' | 'hold' | null>(null);
  const [now, setNow] = useState(Date.now());
  const [summary, setSummary] = useState<string | null>(null);
  const [comment, setComment] = useState<CoachMessage | null>(null);
  const [coachBusy, setCoachBusy] = useState(false);
  const [coachErr, setCoachErr] = useState<string | null>(null);
  const loaded = useRef(false);
  /** True when the rest-end alarm notification is scheduled (an APK with notifications and permission). */
  const restAlarm = useRef(false);

  const load = useCallback(async () => {
    const w = await one<Workout>('workouts', id);
    setWorkout(w);
    if (!w) return;
    if (w.ended_at) workoutComment(w.id).then(setComment);
    const [plan, logged, ns, exs] = await Promise.all([
      w.routine_id ? planFor(w.routine_id, w.started_at, w.id) : Promise.resolve({ items: [] as PlannedExercise[], deload: false, block: null, status: null }),
      workoutSets(w.id),
      workoutNotes(w.id),
      exercisesById(),
    ]);
    const extra: string[] = JSON.parse((await kvGet(`extra_${w.id}`)) ?? '[]');
    const planned: PlannedExercise[] = [...plan.items];
    // exercises added during the session, or logged but not in the routine
    const known = new Set(planned.map((p) => p.exercise.id));
    const extraIds = [...extra, ...logged.map((s) => s.exercise_id)].filter((x, i, a) => a.indexOf(x) === i && !known.has(x));
    for (const exId of extraIds) {
      const ex = exs[exId];
      if (!ex) continue;
      const item = adHocItem(w.id, ex, planned.length);
      const h = await history(ex.id, 3, w.id);
      planned.push({ item, exercise: ex, suggestion: suggest(item, ex, h, { deload: plan.deload, lastWasDeload: false }) });
    }
    setBlocks(planned.map(({ item, exercise, suggestion }) => {
      const mine = logged.filter((s) => s.exercise_id === exercise.id && s.kind === 'normal').sort((a, b) => a.set_index - b.set_index);
      const lines: Line[] = suggestion.sets.map((p, i) => ({ id: newId(), weight_kg: p.weight_kg, reps: p.reps, duration_s: p.duration_s, done: false }));
      mine.forEach((s, i) => {
        const l = { id: s.id, weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s, done: true };
        if (i < lines.length) lines[i] = l; else lines.push(l);
      });
      const refs: Ref[] = lines.map((_, i) => ({ target: suggestion.sets[i]?.reps ?? suggestion.sets[suggestion.sets.length - 1]?.reps ?? null, prev: suggestion.lastSets[i] ?? null, first: !suggestion.lastSets.length }));
      const warmLogged = logged.filter((s) => s.exercise_id === exercise.id && s.kind === 'warmup');
      const warm: Line[] = item.warmups.map((txt, i) => {
        const s = warmLogged.find((x) => x.set_index === i);
        if (s) return { id: s.id, weight_kg: s.weight_kg, reps: s.reps, duration_s: s.duration_s, done: true };
        const p = parseWarmup(txt);
        return { id: newId(), weight_kg: p.weight_kg, reps: p.reps, duration_s: p.duration_s, done: false };
      });
      return { key: item.id, item, exercise, reason: suggestion.reason, flags: suggestion.flags, last: suggestion.last, lastSets: suggestion.lastSets, warm, lines, refs };
    }));
    setNotes(Object.fromEntries(ns.map((n) => [n.exercise_id, n])));
    loaded.current = true;
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useEffect(() => {
    // tick faster while a hold runs, so the countdown and the buzz land on time
    const iv = setInterval(() => setNow(Date.now()), hold ? 200 : 1000);
    return () => clearInterval(iv);
  }, [hold]);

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

  /** Edit set `li` of block `bi` (a warm-up set when `warm`). Ticking it starts the rest timer. */
  const update = (bi: number, li: number, patch: Partial<Line>, warm = false) => {
    const b = blocks[bi];
    const key = warm ? 'warm' : 'lines';
    const was = b[key][li];
    const l = { ...was, ...patch };
    setBlocks((prev) => prev.map((x, i) => (i === bi ? { ...x, [key]: x[key].map((y, j) => (j === li ? l : y)) } : x)));
    if (patch.done !== undefined || l.done) saveLine(b, li, l, warm);
    if (patch.done === true && !was.done) {
      // rest 0 = first exercise of a superset: go straight to the next one. Warm-ups: a short rest.
      const secs = warm ? WARMUP_REST_S : b.item.rest_s;
      const end = secs > 0 ? Date.now() + secs * 1000 : null;
      setRestEnd(end);
      restAlarm.current = false;
      if (end) scheduleRestEnd(end, nextUp(bi, li, warm)).then((ok) => { restAlarm.current = ok; });
      else cancelRestEnd();
    }
  };

  /** What comes after set `li` of block `bi`, for the rest-over notification. */
  const nextUp = (bi: number, li: number, warm = false) => {
    const b = blocks[bi];
    if (warm) {
      const w = b.warm.findIndex((l, j) => j > li && !l.done);
      if (w >= 0) return `${b.exercise.name}, aquecimento ${w + 1}`;
      const first = b.lines.findIndex((l) => !l.done);
      if (first >= 0) return `${b.exercise.name}, série ${first + 1}`;
    }
    const k = warm ? -1 : b.lines.findIndex((l, j) => j > li && !l.done);
    if (k >= 0) return `${b.exercise.name}, série ${k + 1}`;
    const nb = blocks.slice(bi + 1).find((x) => x.lines.some((l) => !l.done));
    return nb ? nb.exercise.name : 'terminar o treino';
  };

  const skipRest = () => {
    setRestEnd(null);
    cancelRestEnd();
  };

  // Leaving the workout drops a pending rest alarm.
  useEffect(() => () => { cancelRestEnd(); }, []);

  const startHold = (bi: number, li: number, warm = false) => {
    const secs = blocks[bi]?.[warm ? 'warm' : 'lines'][li]?.duration_s ?? 0;
    if (!secs) return;
    const holdStart = Date.now() + PREP_MS;
    holdPhase.current = 'prep';
    skipRest();
    setHold({ bi, li, warm, holdStart, end: holdStart + secs * 1000 });
  };

  /** Ends the hold. `keep` saves the set: the full time at zero, or the seconds held so far on Done. */
  const endHold = (keep: boolean) => {
    const h = hold;
    holdPhase.current = null;
    setHold(null);
    if (!h || !keep) return;
    const held = Math.round((Math.min(Date.now(), h.end) - h.holdStart) / 1000);
    if (held < 1) return;
    const planned = blocks[h.bi]?.[h.warm ? 'warm' : 'lines'][h.li]?.duration_s ?? held;
    update(h.bi, h.li, { duration_s: Math.min(held, planned), done: true }, h.warm);
  };

  // Rest over with the app open: when the alarm notification is scheduled it rings (sound on the alarm
  // stream + vibration, also on vibrate mode) in the foreground too; otherwise the app buzzes itself.
  useEffect(() => {
    if (!restEnd) return;
    const id = setTimeout(() => {
      if (!restAlarm.current) Vibration.vibrate([0, 400, 200, 400, 200, 400]);
      setRestEnd(null);
    }, Math.max(0, restEnd - Date.now()));
    return () => clearTimeout(id);
  }, [restEnd]);

  useEffect(() => {
    if (!hold) return;
    if (holdPhase.current === 'prep' && now >= hold.holdStart) {
      holdPhase.current = 'hold';
      Vibration.vibrate(300);
    }
    if (holdPhase.current === 'hold' && now >= hold.end) {
      Vibration.vibrate([0, 400, 200, 400, 200, 400]);
      playChimeNow();
      endHold(true);
    }
  }, [now, hold]);

  const addSet = (bi: number) => setBlocks((prev) => prev.map((b, i) => {
    if (i !== bi) return b;
    const lastLine = b.lines[b.lines.length - 1];
    const ref: Ref = { target: b.refs[b.refs.length - 1]?.target ?? lastLine?.reps ?? null, prev: b.lastSets[b.lines.length] ?? null, first: !b.lastSets.length };
    return {
      ...b,
      lines: [...b.lines, { id: newId(), weight_kg: lastLine?.weight_kg ?? null, reps: lastLine?.reps ?? null, duration_s: lastLine?.duration_s ?? null, done: false }],
      refs: [...b.refs, ref],
    };
  }));

  const removeSet = (bi: number) => {
    const l = blocks[bi]?.lines[blocks[bi].lines.length - 1];
    if (!l) return;
    if (l.done) softDelete('sets', l.id);
    setBlocks((prev) => prev.map((b, i) => (i === bi ? { ...b, lines: b.lines.slice(0, -1), refs: b.refs.slice(0, -1) } : b)));
  };

  const setNote = async (exId: string, patch: Partial<ExerciseNote>) => {
    const cur = notes[exId] ?? { id: `note_${id}_${exId}`, workout_id: id, exercise_id: exId, knee: null, back: null, note: '', updated_at: nowIso() };
    const n = { ...cur, ...patch };
    setNotes((p) => ({ ...p, [exId]: n }));
    await upsert('exercise_notes', n);
  };

  const finish = async () => {
    skipRest();
    await finishWorkout(id);
    const done = blocks.flatMap((b) => b.lines.filter((l) => l.done).map((l) => ({ b, l })));
    const vol = done.reduce((a, { l }) => a + (l.weight_kg ?? 0) * (l.reps ?? 0), 0);
    const mins = workout ? Math.round((Date.now() - new Date(workout.started_at).getTime()) / 60000) : 0;
    const skipped = blocks.filter((b) => !b.lines.some((l) => l.done)).map((b) => b.exercise.name);
    const warmDone = blocks.reduce((a, b) => a + b.warm.filter((l) => l.done).length, 0);
    setSummary(
      `${done.length} séries${warmDone ? ` (+${warmDone} de aquecimento)` : ''} · ${Math.round(vol)} kg levantados · ${mins} min` +
        (skipped.length ? `\nPulados: ${skipped.join(', ')}` : ''),
    );
    askCoach();
  };

  const askCoach = async () => {
    setCoachBusy(true);
    setCoachErr(null);
    try {
      setComment(await askWorkoutComment(id));
    } catch (e: any) {
      setCoachErr(e?.message ?? String(e));
    } finally {
      setCoachBusy(false);
    }
  };

  const discard = async () => {
    for (const b of blocks) for (const l of [...b.warm, ...b.lines]) if (l.done) await softDelete('sets', l.id);
    await softDelete('workouts', id);
    router.dismissTo('/');
  };

  if (!workout) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  const elapsed = Math.max(0, Math.floor((now - new Date(workout.started_at).getTime()) / 1000));
  const restLeft = restEnd ? Math.ceil((restEnd - now) / 1000) : 0;

  if (summary || workout.ended_at) {
    return (
      <ScrollView contentContainerStyle={{ padding: sp(4), gap: sp(3), paddingBottom: insets.bottom + sp(8) }}>
        <Stack.Screen options={{ title: workout.title.replace(/^\d+ - /, '') }} />
        <Card kind="hero">
          <Row><Icon name="check_circle" size={40} color={m3.onPrimaryContainer} fill /><Text style={[t.h1, { color: m3.onPrimaryContainer }]}>Concluído</Text></Row>
          <Text style={[t.body, { color: m3.onPrimaryContainer }]}>{summary ?? `Terminado em ${dateTime(workout.ended_at!)}`}</Text>
        </Card>
        <Card>
          <Label icon="sports" color={m3.primary}>Coach</Label>
          {comment ? (
            <Markdown text={comment.text} />
          ) : coachBusy ? (
            <Row><ActivityIndicator color={c.accent} /><ThinkingStates style={t.small} states={['Lendo sua sessão…', 'Comparando com a última vez…', 'Escrevendo seu comentário…']} /></Row>
          ) : (
            <>
              {coachErr ? <Text style={[t.small, { color: c.warn }]}>{coachErr}</Text> : <Text style={t.small}>Nenhum comentário ainda.</Text>}
              <Button title="Perguntar ao coach" icon="auto_awesome" kind="ghost" small onPress={askCoach} />
            </>
          )}
        </Card>
        <Button title="Voltar para Hoje" icon="home" large onPress={() => router.dismissTo('/')} />
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: `${workout.title.replace(/^\d+ - /, '')} · ${fmtDuration(Math.floor(elapsed / 60) * 60) || '0 min'}` }} />
      <ScrollView contentContainerStyle={{ padding: sp(4), gap: sp(3), paddingBottom: insets.bottom + 140 }} keyboardShouldPersistTaps="handled">
        {blocks.map((b, bi) => {
          const ex = b.exercise;
          const lib = libraryFor(ex);
          const bodyweight = !ex.step_kg && !b.lines.some((l) => (l.weight_kg ?? 0) > 0);
          const stepDisplay = ex.unit === 'lb' ? Math.max(5, Math.round((ex.step_kg || 4.5) / LB / 5) * 5) : ex.step_kg || 2.5;
          const prevSuperset = bi > 0 && b.item.superset != null && blocks[bi - 1].item.superset === b.item.superset;
          // A superset (bi-set): its exercises share a coloured rail and a badge that says the position
          // in the pair and what comes next, so it can't be mistaken for a normal exercise.
          const group = b.item.superset != null ? blocks.filter((x) => x.item.superset === b.item.superset) : [];
          const inSuperset = group.length > 1;
          const pos = group.indexOf(b);
          const letter = b.item.superset != null ? String.fromCharCode(65 + b.item.superset) : '';
          const short = (n: string) => n.replace(/\s*\(.*\)$/, '');
          const note = notes[ex.id];
          return (
            // The exercises of a bi-set touch and share one amber outline, so the pair reads as a single block;
            // a faint hairline separates them inside it.
            <Card key={b.key} style={{
              ...(inSuperset ? { borderColor: SUPERSET_LINE } : null),
              ...(prevSuperset ? { marginTop: -sp(3), borderTopWidth: 1, borderTopColor: line.soft, borderTopLeftRadius: 0, borderTopRightRadius: 0 } : null),
              ...(inSuperset && pos < group.length - 1 ? { borderBottomWidth: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } : null),
            }}>
              {inSuperset ? (
                <Row style={{ gap: sp(2), alignItems: 'center', backgroundColor: m3.primaryContainer, borderRadius: r.lg, paddingHorizontal: sp(3), paddingVertical: sp(2) }}>
                  <Icon name="link" size={20} color={m3.onPrimaryContainer} />
                  <View style={{ flex: 1 }}>
                    <Text style={[t.label, { color: m3.onPrimaryContainer }]}>BI-SET {letter} · {pos + 1} de {group.length}</Text>
                    <Text style={[t.small, { fontSize: 12, color: m3.onPrimaryContainer }]}>
                      {pos < group.length - 1
                        ? `Sem descanso: emende em ${short(group[pos + 1].exercise.name)}`
                        : `Depois descanse ${fmtDuration(b.item.rest_s) || 'um pouco'} e volte para ${short(group[0].exercise.name)}`}
                    </Text>
                  </View>
                </Row>
              ) : null}
              <Pressable onPress={() => router.push(`/exercise/${ex.id}`)}>
                <Row>
                  <ExerciseImage images={lib?.images ?? []} size="thumb" />
                  <View style={{ flex: 1 }}>
                    {/* Warm-up exercises (bike, wall sit, mobility) keep kind 'normal' so their own history ("última vez") still works. */}
                    {ex.tags.includes('warmup') ? <Text style={[t.tiny, { color: m3.tertiary }]}>AQUECIMENTO</Text> : null}
                    <Text style={t.h3}>{ex.name}</Text>
                    <Text style={t.small}>
                      {b.item.rep_min != null ? `faixa ${b.item.rep_min}–${b.item.rep_max} reps · ` : ''}descanso {fmtDuration(b.item.rest_s) || '—'}
                      {b.last ? ` · última ${b.last}` : ''}
                    </Text>
                  </View>
                  <Icon name="chevron_right" size={22} color={m3.onSurfaceVariant} />
                </Row>
              </Pressable>
              <View style={{ backgroundColor: m3.surfaceContainerHigh, borderRadius: r.lg, padding: sp(3), gap: 2 }}>
                <Row style={{ alignItems: 'flex-start', gap: 6 }}><Icon name="sports" size={18} color={m3.primary} /><Text style={[t.small, { color: m3.onSurface, flex: 1 }]}>{b.reason}</Text></Row>
                {b.flags.map((f) => <Text key={f} style={[t.small, { fontSize: 12 }]}>• {f}</Text>)}
                {b.item.note ? <Text style={[t.small, { fontSize: 12 }]}>• {b.item.note}</Text> : null}
              </View>

              {b.warm.length ? (
                <View style={{ backgroundColor: m3.surfaceContainerLow, borderRadius: r.lg, paddingHorizontal: sp(2), paddingVertical: sp(1), gap: 2 }}>
                  <Row style={{ gap: 6, paddingTop: 2 }}><Icon name="local_fire_department" size={16} color={m3.tertiary} /><Text style={[t.tiny, { color: m3.tertiary }]}>AQUECIMENTO · não conta na progressão</Text></Row>
                  {b.warm.map((l, wi) => (
                    <WarmRow key={l.id} line={l} unit={ex.unit} bodyweight={bodyweight} step={stepDisplay}
                      onChange={(patch) => update(bi, wi, patch, true)} onHold={() => startHold(bi, wi, true)} />
                  ))}
                </View>
              ) : null}
              {b.warm.length ? <Text style={[t.tiny, { color: m3.primary, paddingTop: sp(1) }]}>SÉRIES DE TRABALHO</Text> : null}
              {b.lines.map((l, li) => (
                <View key={l.id}>
                <Row style={{ justifyContent: 'space-between', paddingVertical: 2, opacity: l.done ? 1 : 0.85 }}>
                  <Text style={[t.small, { width: 18 }]}>{li + 1}</Text>
                  {l.duration_s != null ? (
                    <Row style={{ gap: sp(2) }}>
                      <Stepper value={l.duration_s} step={5} suffix="s" onChange={(v) => update(bi, li, { duration_s: v })} />
                      {!l.done ? (
                        <Pressable onPress={() => startHold(bi, li)} hitSlop={8} accessibilityLabel="Iniciar o timer"
                          style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: m3.secondaryContainer }}>
                          <Icon name="timer" size={24} color={m3.onSecondaryContainer} />
                        </Pressable>
                      ) : null}
                    </Row>
                  ) : (
                    <>
                      {bodyweight ? (
                        <Text style={[t.body, { width: 140, textAlign: 'center', color: c.muted }]}>peso corporal</Text>
                      ) : (
                        <Stepper value={toDisplay(l.weight_kg, ex.unit)} step={stepDisplay} suffix={ex.unit}
                          onChange={(v) => update(bi, li, { weight_kg: v == null ? null : fromDisplay(v, ex.unit) })} />
                      )}
                      <Stepper value={l.reps} step={1} suffix="reps" width={40} onChange={(v) => update(bi, li, { reps: v })} />
                    </>
                  )}
                  <Pressable onPress={() => update(bi, li, { done: !l.done })} hitSlop={8}
                    accessibilityLabel={l.done ? 'Série feita' : 'Marcar série como feita'}
                    style={{ width: 48, height: 48, borderRadius: l.done ? 24 : 14, alignItems: 'center', justifyContent: 'center', backgroundColor: l.done ? m3.primary : m3.surfaceContainerHighest }}>
                    <Icon name="check" size={26} color={l.done ? m3.onPrimary : m3.outline} />
                  </Pressable>
                </Row>
                <SetRef line={l} ref_={b.refs[li]} unit={ex.unit} />
                </View>
              ))}
              <Row style={{ justifyContent: 'center', gap: sp(2) }}>
                <Button title="Série" icon="remove" kind="outlined" small onPress={() => removeSet(bi)} />
                <Button title="Série" icon="add" kind="outlined" small onPress={() => addSet(bi)} />
              </Row>

              {ex.tags.includes('knee') ? <Score label="Joelho" value={note?.knee ?? null} onChange={(v) => setNote(ex.id, { knee: v })} /> : null}
              {ex.tags.includes('hinge') ? <Score label="Lombar" value={note?.back ?? null} onChange={(v) => setNote(ex.id, { back: v })} /> : null}
              <TextInput
                placeholder="Nota (como foi, ajuste da máquina…)"
                placeholderTextColor={m3.outline}
                defaultValue={note?.note ?? ''}
                onEndEditing={(e) => setNote(ex.id, { note: e.nativeEvent.text })}
                onBlur={(e: any) => { const v = e?.nativeEvent?.text ?? e?.target?.value; if (typeof v === 'string' && v !== (note?.note ?? '')) setNote(ex.id, { note: v }); }}
                style={{ color: m3.onSurface, backgroundColor: m3.surfaceContainerHigh, borderRadius: r.lg, paddingHorizontal: sp(4), paddingVertical: sp(3), fontSize: 15 }}
              />
            </Card>
          );
        })}

        <Button title="Adicionar um exercício" icon="add" kind="ghost" onPress={() => router.push({ pathname: '/exercises', params: { pickFor: id } })} />
        <ConfirmButton title="Terminar treino" confirmTitle="Toque de novo para terminar" icon="flag" kind="primary" large onConfirm={finish} />
        <ConfirmButton title="Apagar treino" confirmTitle="Toque de novo para apagar, nada é salvo" icon="delete" kind="link" onConfirm={discard} />
      </ScrollView>

      {hold ? (() => {
        const prep = now < hold.holdStart;
        const left = Math.max(0, Math.ceil(((prep ? hold.holdStart : hold.end) - now) / 1000));
        const total = (hold.end - hold.holdStart) / 1000;
        const pct = prep ? 0 : Math.min(1, (now - hold.holdStart) / 1000 / total);
        const b = blocks[hold.bi];
        return (
          <View style={{ position: 'absolute', left: sp(4), right: sp(4), bottom: insets.bottom + sp(4), backgroundColor: m3.surfaceContainerHigh, borderWidth: 1, borderColor: prep ? line.mid : line.amber, boxShadow: prep ? '0px 12px 32px 0px rgba(0,0,0,0.5)' : '0px 0px 32px 0px rgba(245,158,11,0.18), 0px 12px 32px 0px rgba(0,0,0,0.5)', borderRadius: r.xl, padding: sp(5), gap: sp(3) }}>
            <Text style={[t.tiny, { color: prep ? m3.onSurfaceVariant : m3.primary, textTransform: 'uppercase' }]} numberOfLines={1}>
              {prep ? 'Posicione-se' : 'Segure'} · {b?.exercise.name} · {hold.warm ? 'aquecimento' : 'série'} {hold.li + 1}
            </Text>
            <Text style={[t.num, { color: prep ? m3.onSurface : m3.primary, fontSize: 72, lineHeight: 78, letterSpacing: -2, textAlign: 'center' }]}>
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
            </Text>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: m3.surfaceContainerHighest, overflow: 'hidden' }}>
              <View style={{ width: `${pct * 100}%`, height: 6, borderRadius: 3, backgroundColor: m3.primary }} />
            </View>
            <Row style={{ justifyContent: 'space-between' }}>
              <Button title="Cancelar" icon="close" kind="link" small onPress={() => endHold(false)} />
              {!prep ? <Button title="Feito" icon="check" small onPress={() => endHold(true)} /> : null}
            </Row>
          </View>
        );
      })() : restLeft > 0 ? (
        <Pressable onPress={skipRest}
          style={{ position: 'absolute', left: sp(4), right: sp(4), bottom: insets.bottom + sp(4), backgroundColor: m3.surfaceContainerHigh, borderWidth: 1, borderColor: line.amber, boxShadow: '0px 0px 32px 0px rgba(245,158,11,0.18), 0px 12px 32px 0px rgba(0,0,0,0.5)', borderRadius: r.xl, paddingHorizontal: sp(5), paddingVertical: sp(4), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={[t.tiny, { color: m3.primary, textTransform: 'uppercase' }]}>Descanso</Text>
            <Text style={[t.num, { color: m3.onSurface, fontSize: 40, lineHeight: 44, letterSpacing: -1 }]}>
              {Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, '0')}
            </Text>
          </View>
          <Row style={{ gap: 4, backgroundColor: m3.primary, borderRadius: r.md, paddingHorizontal: 16, height: 40, boxShadow: '0px 0px 20px 0px rgba(245,158,11,0.28)' }}>
            <Icon name="skip_next" size={20} color={m3.onPrimary} fill />
            <Text style={[t.label, { color: m3.onPrimary }]}>Pular</Text>
          </Row>
        </Pressable>
      ) : null}
    </View>
  );
}

/** "Meta 10 reps · última vez 65 kg × 9": today's goal for this set and what was done in the same set last time. */
function SetRef({ line, ref_, unit }: { line: Line; ref_: Ref | undefined; unit: Exercise['unit'] }) {
  if (!ref_) return null;
  const { target, prev, first } = ref_;
  const parts: string[] = [];
  if (line.duration_s == null && target != null) parts.push(`Meta ${target} reps`);
  if (prev) {
    if (prev.duration_s && !prev.reps) parts.push(`última vez ${prev.duration_s}s`);
    else if (prev.reps != null) parts.push(`última vez ${(prev.weight_kg ?? 0) > 0 ? `${fmtWeight(prev.weight_kg!, unit)} × ` : ''}${prev.reps}`);
  } else if (first && line.duration_s == null) {
    parts.push('primeira vez');
  }
  if (!parts.length) return null;
  const hit = line.done && target != null && line.reps != null && line.reps >= target;
  return (
    <Text style={[t.small, { fontSize: 12, paddingLeft: 18 + sp(2), marginTop: -2, color: hit ? m3.primary : m3.onSurfaceVariant }]}>
      {parts.join(' · ')}
    </Text>
  );
}

/** One warm-up set: a muted "W" row, same controls as a working set, tertiary check so it reads as warm-up. */
function WarmRow({ line: l, unit, bodyweight, step, onChange, onHold }: {
  line: Line; unit: Exercise['unit']; bodyweight: boolean; step: number; onChange: (p: Partial<Line>) => void; onHold: () => void;
}) {
  return (
    <Row style={{ justifyContent: 'space-between', paddingVertical: 2, opacity: l.done ? 0.75 : 1 }}>
      <Text style={[t.label, { width: 18, color: m3.tertiary }]}>W</Text>
      {l.duration_s != null ? (
        <Row style={{ gap: sp(2) }}>
          <Stepper value={l.duration_s} step={5} suffix="s" onChange={(v) => onChange({ duration_s: v })} />
          {!l.done ? (
            <Pressable onPress={onHold} hitSlop={8} accessibilityLabel="Iniciar o timer do aquecimento"
              style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: m3.tertiaryContainer }}>
              <Icon name="timer" size={24} color={m3.onTertiaryContainer} />
            </Pressable>
          ) : null}
        </Row>
      ) : (
        <>
          {bodyweight || l.weight_kg == null ? (
            <Text style={[t.body, { width: 140, textAlign: 'center', color: c.muted }]}>{l.weight_kg == null ? 'leve' : 'peso corporal'}</Text>
          ) : (
            <Stepper value={toDisplay(l.weight_kg, unit)} step={step} suffix={unit}
              onChange={(v) => onChange({ weight_kg: v == null ? null : fromDisplay(v, unit) })} />
          )}
          <Stepper value={l.reps} step={1} suffix="reps" width={40} onChange={(v) => onChange({ reps: v })} />
        </>
      )}
      <Pressable onPress={() => onChange({ done: !l.done })} hitSlop={8}
        accessibilityLabel={l.done ? 'Aquecimento feito' : 'Marcar aquecimento como feito'}
        style={{ width: 48, height: 48, borderRadius: l.done ? 24 : 14, alignItems: 'center', justifyContent: 'center', backgroundColor: l.done ? m3.tertiaryContainer : m3.surfaceContainerHighest }}>
        <Icon name="check" size={26} color={l.done ? m3.onTertiaryContainer : m3.outline} />
      </Pressable>
    </Row>
  );
}
