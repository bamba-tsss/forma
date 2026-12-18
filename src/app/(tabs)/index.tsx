import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { nowIso, todayIso } from '../../db';
import { estimateMinutes } from '../../logic/progression';
import { dueWeek } from '../../logic/blocks';
import type { BackCheck, BlockProposal, CoachMessage, Measurement, Routine, Workout } from '../../logic/types';
import { fmtDuration, fmtWeight } from '../../logic/units';
import { backChecks, measurements, nextRoutine, openProposal, openWorkout, planFor, routines, startWorkout, lastFinishedWorkout, type Plan } from '../../data';
import { askBlockProposal, askWeeklyCheck, foodPlan, latestWorkoutComment, mealsOn, weeklyCheck } from '../../coach';
import { currentEmail, syncConfigured } from '../../sync';
import { totals, type DayPlan, type Totals } from '../../logic/food';
import { DayTypeRow } from '../../ui/DayTypeRow';
import { Avatar, Badge, Bar, Button, ButtonGroup, Card, Label, Row, ScreenHeader } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { BackCheckCard } from '../../ui/BackCheckCard';
import { plain } from '../../ui/Markdown';
import { c, m3, sp, t } from '../../ui/theme';
import { SwapText, ThinkingStates } from '../../ui/motion';
import { longDate, shortDate as niceDate } from '../../ui/dates';

/** One weekly check request at a time, even if Today is opened again meanwhile. */
const weeklyInFlight = new Set<string>();
const short = (title: string) => title.replace(/^\d+ - /, '');
/** "1 - Lower A - Hinge" → "Lower A" (fits a segment). */
const tag = (title: string) => short(title).split(' - ')[0];

export default function Today() {
  const [all, setAll] = useState<Routine[]>([]);
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [nextId, setNextId] = useState<string | null>(null);
  const [open, setOpen] = useState<Workout | null>(null);
  const [last, setLast] = useState<Workout | null>(null);
  const [body, setBody] = useState<Measurement[]>([]);
  const [food, setFood] = useState<{ tot: Totals; plan: DayPlan; workout: boolean } | null>(null);
  const [note, setNote] = useState<CoachMessage | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [back, setBack] = useState<BackCheck[]>([]);
  const [weekly, setWeekly] = useState<{ week: string; msg: CoachMessage | null; busy: boolean; err: string | null } | null>(null);
  const [proposal, setProposal] = useState<BlockProposal | null>(null);
  const [blockBusy, setBlockBusy] = useState(false);
  const [blockErr, setBlockErr] = useState<string | null>(null);

  const writeWeekly = useCallback(async (week: string) => {
    if (weeklyInFlight.has(week)) return;
    weeklyInFlight.add(week);
    setWeekly({ week, msg: null, busy: true, err: null });
    try {
      setWeekly({ week, msg: await askWeeklyCheck(week), busy: false, err: null });
    } catch (e: any) {
      setWeekly({ week, msg: null, busy: false, err: e?.message ?? String(e) });
    } finally {
      weeklyInFlight.delete(week);
    }
  }, []);

  const load = useCallback(async (pick: string | null) => {
    const [rs, next, ow, lw, ms] = await Promise.all([routines(), nextRoutine(), openWorkout(), lastFinishedWorkout(), measurements()]);
    setAll(rs);
    setNextId(next?.id ?? null);
    const r = rs.find((x) => x.id === pick) ?? next;
    setRoutine(r);
    setOpen(ow);
    setLast(lw);
    setBody(ms);
    const [meals, fp, lastNote, prop] = await Promise.all([mealsOn(todayIso()), foodPlan(), latestWorkoutComment(), openProposal()]);
    setFood({ tot: totals(meals), plan: fp.plan, workout: fp.workoutToday });
    setProposal(prop);
    const out = syncConfigured && !(await currentEmail());
    setSignedOut(out);
    setBack(await backChecks(14));
    // the coach's last post-workout comment stays on top for 4 days
    setNote(lastNote && Date.now() - new Date(lastNote.created_at).getTime() < 4 * 864e5 ? lastNote : null);
    setPlan(r ? await planFor(r.id) : null);
    // Sunday evening (or Mon/Tue if missed): the weekly check writes itself when you open the app.
    const week = dueWeek(nowIso());
    if (week) {
      const msg = await weeklyCheck(week);
      if (msg) setWeekly({ week, msg, busy: false, err: null });
      else if (weeklyInFlight.has(week)) setWeekly({ week, msg: null, busy: true, err: null });
      else if (!out && syncConfigured) writeWeekly(week);
    } else setWeekly(null);
  }, [writeWeekly]);

  useFocusEffect(useCallback(() => { load(picked); }, [load, picked]));

  const start = async () => {
    if (!routine) return;
    const id = await startWorkout(routine.id);
    router.push(`/workout/${id}`);
  };

  const askBlock = async () => {
    setBlockBusy(true);
    setBlockErr(null);
    try {
      const p = await askBlockProposal();
      router.push(`/block/${p.id}`);
    } catch (e: any) {
      setBlockErr(e?.message ?? String(e));
    } finally {
      setBlockBusy(false);
      load(picked);
    }
  };

  const block = plan?.block;
  const today = todayIso();
  const st = plan?.status;
  const lastWeek = !!(block && st && st.cycle >= block.weeks);
  const blockShort = block?.name.replace(/ - .*/, '') ?? '';
  const swapped = !!(routine && nextId && routine.id !== nextId);
  const nextTitle = all.find((r) => r.id === nextId)?.title;
  const w = body.filter((m) => m.weight_kg != null);
  const recent = w.slice(0, 4);
  const avg = recent.length ? recent.reduce((a, m) => a + (m.weight_kg ?? 0), 0) / recent.length : null;
  const waist = body.find((m) => m.waist_cm != null);
  const dateLine = longDate(new Date());

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: sp(5), paddingBottom: sp(10), gap: sp(4) }}>
      <ScreenHeader title="Hoje" sub={dateLine} />

      {block ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Badge icon="calendar_month" tone="neutral" label={st?.over ? `${blockShort} · os ${block.weeks} ciclos concluídos` : `${blockShort} · ciclo ${st?.cycle ?? 1} de ${block.weeks}`} />
          {st && !st.over ? <Badge icon="repeat" tone="neutral" label={`sessão ${st.inCycle + 1} de ${st.perCycle}`} /> : null}
          {plan?.deload ? <Badge icon="battery_charging_full" tone="warn" label="Ciclo de deload" /> : null}
        </Row>
      ) : null}

      {signedOut ? (
        <Card kind="warn" onPress={() => router.push('/settings')}>
          <Label icon="cloud_off" color={m3.onWarnContainer} right={<Icon name="chevron_right" size={20} color={m3.onWarnContainer} />}>Você não está conectado</Label>
          <Text style={[t.small, { color: m3.onWarnContainer }]}>Suas alterações ficam só neste celular e o coach não as vê. Toque para entrar uma vez; o app lembra de você.</Text>
        </Card>
      ) : null}

      {open ? (
        <Card kind="hero">
          <Label icon="timer" color={m3.onPrimaryContainer}>Treino em andamento</Label>
          <Text style={[t.h2, { color: m3.onPrimaryContainer }]}>{short(open.title)}</Text>
          <Button title="Continuar" icon="play_arrow" large onPress={() => router.push(`/workout/${open.id}`)} />
        </Card>
      ) : null}

      {routine && plan ? (
        <Card kind={open ? 'filled' : 'hero'}>
          <Row style={{ justifyContent: 'space-between' }}>
            <SwapText text={swapped ? `Trocado só hoje · a rotação indica ${tag(nextTitle ?? '')}` : 'Próximo da sua rotação'}
              style={[t.label, { color: open ? m3.onSurfaceVariant : m3.onPrimaryContainer, flex: 1 }]} />
            <Pressable onPress={() => router.push(`/routine/${routine.id}`)} hitSlop={10} accessibilityLabel="Editar esta rotina">
              <Icon name="edit" size={20} color={open ? m3.onSurfaceVariant : m3.onPrimaryContainer} />
            </Pressable>
          </Row>
          {all.length > 1 ? (
            <ButtonGroup
              options={all.map((r, i) => ({ key: r.id, label: tag(r.title), sub: r.id === nextId ? 'próximo' : `${i + 1}` }))}
              value={routine.id} mark={nextId} onChange={(id) => setPicked(id === nextId ? null : id)}
              bg={open ? m3.surfaceContainerHigh : m3.surfaceContainerLow} />
          ) : null}
          <SwapText text={short(routine.title)} style={[t.h1, { color: open ? m3.onSurface : m3.onPrimaryContainer }]} />
          <Row style={{ gap: sp(4) }}>
            <Row style={{ gap: 4 }}><Icon name="schedule" size={16} color={open ? m3.onSurfaceVariant : m3.onPrimaryContainer} /><Text style={[t.small, { color: open ? m3.onSurfaceVariant : m3.onPrimaryContainer }]}>~{estimateMinutes(plan.items.map((p) => p.item), plan.deload)} min</Text></Row>
            <Row style={{ gap: 4 }}><Icon name="format_list_bulleted" size={16} color={open ? m3.onSurfaceVariant : m3.onPrimaryContainer} /><Text style={[t.small, { color: open ? m3.onSurfaceVariant : m3.onPrimaryContainer }]}>{plan.items.length} exercícios</Text></Row>
          </Row>
          {plan.deload ? <Text style={[t.small, { color: open ? m3.onSurfaceVariant : m3.onPrimaryContainer }]}>Ciclo de deload: metade das séries, mesmos pesos, leve.</Text> : null}
          <View style={{ backgroundColor: m3.surfaceContainerLow, borderRadius: 20, paddingHorizontal: sp(4), paddingVertical: sp(2), marginTop: sp(1) }}>
            {plan.items.map(({ item, exercise, suggestion }, i) => {
              const s0 = suggestion.sets[0];
              const what = s0?.duration_s
                ? `${suggestion.sets.length} × ${fmtDuration(s0.duration_s)}`
                : `${suggestion.sets.length} × ${s0?.reps ?? '?'} · ${fmtWeight(s0?.weight_kg, exercise.unit)}`;
              // Supersets: one amber outline around the pair and a "BI-SET A" label, not just a small icon.
              const bi = item.superset != null && plan.items.filter((x) => x.item.superset === item.superset).length > 1;
              const joined = bi && i > 0 && plan.items[i - 1].item.superset === item.superset;
              const lastOfPair = bi && plan.items[i + 1]?.item.superset !== item.superset;
              return (
                <Pressable key={item.id} onPress={() => router.push(`/exercise/${exercise.id}`)}
                  style={({ pressed }) => [{ paddingVertical: sp(2), borderTopWidth: i && !joined ? 1 : 0, borderColor: m3.outlineVariant }, bi && {
                    // one amber outline around the whole pair (same as the workout screen)
                    borderColor: 'rgba(245,158,11,0.65)', borderLeftWidth: 1, borderRightWidth: 1, borderTopWidth: joined ? 0 : 1, borderBottomWidth: lastOfPair ? 1 : 0,
                    paddingHorizontal: sp(3), marginHorizontal: -sp(2),
                    borderTopLeftRadius: joined ? 0 : 12, borderTopRightRadius: joined ? 0 : 12,
                    borderBottomLeftRadius: lastOfPair ? 12 : 0, borderBottomRightRadius: lastOfPair ? 12 : 0,
                    marginTop: joined ? 0 : sp(1), marginBottom: lastOfPair ? sp(1) : 0,
                  }, pressed && { opacity: 0.7 }]}>
                  {bi && !joined ? <Row style={{ gap: 4 }}><Icon name="link" size={16} color={m3.primary} /><Text style={[t.tiny, { color: m3.primary }]}>BI-SET {String.fromCharCode(65 + item.superset!)} · sem descanso entre os dois</Text></Row> : null}
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Text style={[t.body, { flex: 1 }]} numberOfLines={1}>{exercise.name}</Text>
                    <Text style={[t.label, { color: m3.primary }]}>{what}</Text>
                  </Row>
                  <Text style={[t.small, { fontSize: 13, lineHeight: 18 }]} numberOfLines={2}>{suggestion.reason}</Text>
                </Pressable>
              );
            })}
          </View>
          {!open ? <Button title="Começar treino" icon="play_arrow" large onPress={start} /> : null}
          {last ? <Text style={[t.small, { textAlign: 'center', color: open ? m3.onSurfaceVariant : m3.onPrimaryContainer, opacity: 0.8 }]}>Última sessão: {short(last.title)}, {niceDate(last.started_at.slice(0, 10))}</Text> : null}
        </Card>
      ) : (
        <Card><Text style={t.body}>Nenhuma rotina ainda.</Text></Card>
      )}

      {weekly ? (
        <Card kind="high" onPress={weekly.msg ? () => router.push('/coach') : undefined}>
          <Row>
            <Avatar icon="insights" bg={m3.tertiaryContainer} color={m3.onTertiaryContainer} />
            <View style={{ flex: 1 }}>
              <Text style={t.h3}>Balanço da semana</Text>
              <Text style={t.small}>Semana até {niceDate(weekly.week)}</Text>
            </View>
            {weekly.msg ? <Icon name="chevron_right" size={22} color={m3.onSurfaceVariant} /> : null}
          </Row>
          {weekly.msg ? <Text style={[t.body, { fontSize: 15, lineHeight: 22 }]} numberOfLines={8}>{plain(weekly.msg.text)}</Text> : null}
          {weekly.busy ? <Row><ActivityIndicator color={m3.primary} /><ThinkingStates style={t.small} states={['Lendo sua semana…', 'Comparando com a semana anterior…', 'Escrevendo seu balanço…']} /></Row> : null}
          {weekly.err ? (
            <>
              <Text style={[t.small, { color: c.warn }]}>{weekly.err}</Text>
              <Button title="Tentar de novo" icon="refresh" kind="ghost" small onPress={() => writeWeekly(weekly.week)} />
            </>
          ) : null}
        </Card>
      ) : null}

      {proposal ? (
        <Card kind="high" onPress={() => router.push(`/block/${proposal.id}`)}>
          <Row>
            <Avatar icon="event_upcoming" />
            <View style={{ flex: 1 }}>
              <Text style={t.h3}>{proposal.status === 'approved' ? `${proposal.name} aprovado` : 'Seu próximo bloco está pronto'}</Text>
              <Text style={t.small}>{proposal.status === 'approved' ? `Começa ${niceDate(proposal.start_date)}; as rotinas mudam nessa manhã` : `${proposal.name} · a partir de ${niceDate(proposal.start_date)} · toque para revisar`}</Text>
            </View>
            <Icon name="chevron_right" size={22} color={m3.onSurfaceVariant} />
          </Row>
        </Card>
      ) : block && lastWeek ? (
        <Card kind="high">
          <Row>
            <Avatar icon="event_upcoming" />
            <View style={{ flex: 1 }}>
              <Text style={t.h3}>{st?.over ? `${blockShort} concluído` : `Último ciclo do ${blockShort} · faltam ${st?.left ?? 0} sessões`}</Text>
              <Text style={t.small}>O coach revisa o bloco e propõe o próximo. Você aprova aqui.</Text>
            </View>
          </Row>
          {blockBusy ? <Row><ActivityIndicator color={m3.primary} /><ThinkingStates style={t.small} states={['Lendo 4 semanas de treino…', 'Checando joelho, lombar e estagnações…', 'Escrevendo o próximo bloco…', 'Quase lá, cerca de um minuto no total…']} /></Row>
            : <Button title="Planejar meu próximo bloco" icon="auto_awesome" kind="ghost" onPress={askBlock} />}
          {blockErr ? <Text style={[t.small, { color: c.warn }]}>{blockErr}</Text> : null}
        </Card>
      ) : null}

      {note ? (
        <Card onPress={() => router.push('/coach')}>
          <Row>
            <Avatar icon="sports" />
            <View style={{ flex: 1 }}>
              <Text style={t.h3}>Coach</Text>
              <Text style={t.small}>{note.created_at.slice(0, 10) === today ? 'Depois do treino de hoje' : 'Depois do seu último treino'}</Text>
            </View>
            <Icon name="chevron_right" size={22} color={m3.onSurfaceVariant} />
          </Row>
          <Text style={[t.body, { fontSize: 15, lineHeight: 22 }]} numberOfLines={6}>{plain(note.text)}</Text>
        </Card>
      ) : null}

      <BackCheckCard checks={back} onSaved={() => load(picked)} />

      {food ? (
        <Card onPress={() => router.push('/food')}>
          <Label icon="nutrition" right={<Icon name="chevron_right" size={22} color={m3.onSurfaceVariant} />}>Comida hoje</Label>
          <DayTypeRow plan={food.plan} date={todayIso()} workout={food.workout} today onChange={() => load(picked)} />
          <Bar label="Proteína" value={food.tot.protein} target={food.plan.target.protein} unit="g" big />
          <Bar label="Calorias" value={food.tot.kcal} target={food.plan.target.kcal} unit="kcal" />
          {food.plan.why ? <Text style={t.small}>{food.plan.why}</Text> : null}
          <Text style={t.small}>{food.tot.meals ? `${food.tot.meals} ${food.tot.meals > 1 ? 'refeições registradas' : 'refeição registrada'} · toque para adicionar` : 'Nada registrado ainda · toque para adicionar uma refeição'}</Text>
        </Card>
      ) : null}

      <Card onPress={() => router.push('/body')}>
        <Label icon="body_system" right={<Icon name="chevron_right" size={22} color={m3.onSurfaceVariant} />}>Corpo</Label>
        <Row style={{ gap: sp(3) }}>
          <View style={{ flex: 1, backgroundColor: m3.surfaceContainerHigh, borderRadius: 20, padding: sp(4) }}>
            <Text style={t.h2}>{avg ? avg.toFixed(1) : '—'}<Text style={t.small}> kg</Text></Text>
            <Text style={t.small}>média das últimas {recent.length} pesagens</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: m3.surfaceContainerHigh, borderRadius: 20, padding: sp(4) }}>
            <Text style={t.h2}>{waist ? waist.waist_cm : '—'}<Text style={t.small}> cm</Text></Text>
            <Text style={t.small}>cintura{waist ? `, ${niceDate(waist.date)}` : ''}</Text>
          </View>
        </Row>
      </Card>
    </ScrollView>
  );
}
