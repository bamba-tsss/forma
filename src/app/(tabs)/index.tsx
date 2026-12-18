import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { nowIso, todayIso } from '../../db';
import { estimateMinutes } from '../../logic/progression';
import { dueWeek } from '../../logic/blocks';
import { backTrend } from '../../logic/back';
import type { BackCheck, BlockProposal, CoachMessage, Measurement, Routine, Workout } from '../../logic/types';
import { fmtDuration, fmtWeight } from '../../logic/units';
import { backChecks, measurements, nextRoutine, openProposal, openWorkout, planFor, routines, startWorkout, lastFinishedWorkout, type Plan } from '../../data';
import { askBlockProposal, askWeeklyCheck, foodPlan, latestWorkoutComment, mealsOn, weeklyCheck } from '../../coach';
import { currentEmail, syncConfigured } from '../../sync';
import { totals, type DayPlan, type Totals } from '../../logic/food';
import { Key, KeyGroup, Led, Module, ModuleHeader, ScreenHeader, Seam, Sheet, StatusModule, StatusRow } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { BackCheckCard } from '../../ui/BackCheckCard';
import { CoachSphere } from '../../ui/CoachSphere';
import { PlateHero } from '../../ui/PlateHero';
import { plain } from '../../ui/Markdown';
import { c, num, space, type } from '../../ui/theme';
import { useTabBarSpace } from '../../ui/tabBar';
import { SwapText, ThinkingStates } from '../../ui/motion';
import { longDate } from '../../ui/dates';
import { setCoachUnread, withCoachBusy } from '../../ui/coachState';

/** One weekly check request at a time, even if Today is opened again meanwhile. */
const weeklyInFlight = new Set<string>();
const short = (title: string) => title.replace(/^\d+ - /, '');
/** "1 - Lower A - Hinge" → "Lower A" (fits a key). */
const tag = (title: string) => short(title).split(' - ')[0];
/** "Quinta-feira, 18 de dezembro" → "Quinta, 18 dez". */
const headerDate = (d: Date) => longDate(d).replace('-feira', '').replace(/ de (\S{3})\S*$/, ' $1');
/** "2026-12-16…" → "16 dez". */
const dm = (iso: string) => longDate(iso).split(', ')[1]?.replace(/ de (\S{3})\S*$/, ' $1') ?? iso.slice(0, 10);
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const thou = (v: number) => num(Math.round(v), undefined, 0);
/** First sentence of a coach text, for a one-line status row. */
const firstSentence = (md: string) => {
  const p = plain(md).replace(/\s+/g, ' ').trim();
  const m = p.match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : p).trim();
};
const PREVIEW_MAX = 6;

type Row = { key: string; lead: ReactNode; line: ReactNode; readout?: string; onPress?: () => void; a11y: string; lines?: number };

export default function Today() {
  const tabSpace = useTabBarSpace();
  const [loaded, setLoaded] = useState(false);
  const [loadErr, setLoadErr] = useState(false);
  const [all, setAll] = useState<Routine[]>([]);
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  /** A routine was picked by hand: after today's workout is done, the hub becomes COMEÇAR again. */
  const [chosen, setChosen] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [nextId, setNextId] = useState<string | null>(null);
  const [open, setOpen] = useState<Workout | null>(null);
  const [last, setLast] = useState<Workout | null>(null);
  const [body, setBody] = useState<Measurement[]>([]);
  const [food, setFood] = useState<{ tot: Totals; plan: DayPlan; workout: boolean } | null>(null);
  const [note, setNote] = useState<CoachMessage | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [back, setBack] = useState<BackCheck[]>([]);
  const [backOpen, setBackOpen] = useState(false);
  const [weekly, setWeekly] = useState<{ week: string; msg: CoachMessage | null; busy: boolean; err: string | null } | null>(null);
  const [proposal, setProposal] = useState<BlockProposal | null>(null);
  const [blockBusy, setBlockBusy] = useState(false);
  const [blockErr, setBlockErr] = useState<string | null>(null);

  const writeWeekly = useCallback(async (week: string) => {
    if (weeklyInFlight.has(week)) return;
    weeklyInFlight.add(week);
    setWeekly({ week, msg: null, busy: true, err: null });
    try {
      const msg = await withCoachBusy(askWeeklyCheck(week));
      setWeekly({ week, msg, busy: false, err: null });
      setCoachUnread(true); // a fresh weekly check the user has not read yet
    } catch (e: any) {
      setWeekly({ week, msg: null, busy: false, err: e?.message ?? String(e) });
    } finally {
      weeklyInFlight.delete(week);
    }
  }, []);

  const load = useCallback(async (pick: string | null) => {
    try {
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
      setLoadErr(false);
      setLoaded(true);
      // Sunday evening (or Mon/Tue if missed): the weekly check writes itself when you open the app.
      const week = dueWeek(nowIso());
      if (week) {
        const msg = await weeklyCheck(week);
        if (msg) setWeekly({ week, msg, busy: false, err: null });
        else if (weeklyInFlight.has(week)) setWeekly({ week, msg: null, busy: true, err: null });
        else if (!out && syncConfigured) writeWeekly(week);
      } else setWeekly(null);
    } catch {
      setLoadErr(true);
      setLoaded(true);
    }
  }, [writeWeekly]);

  useFocusEffect(useCallback(() => { load(picked); }, [load, picked]));

  const start = async () => {
    if (!routine) return;
    const id = await startWorkout(routine.id);
    setChosen(false);
    router.push(`/workout/${id}`);
  };

  const askBlock = async () => {
    setBlockBusy(true);
    setBlockErr(null);
    try {
      const p = await withCoachBusy(askBlockProposal());
      router.push(`/block/${p.id}`);
    } catch (e: any) {
      setBlockErr(e?.message ?? String(e));
    } finally {
      setBlockBusy(false);
      load(picked);
    }
  };

  const pick = (id: string) => {
    setPicked(id === nextId ? null : id);
    setChosen(true);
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
  const doneToday = !open && !chosen && !!last?.ended_at && last.started_at.slice(0, 10) === today;
  const minutes = plan && routine ? estimateMinutes(plan.items.map((p) => p.item), plan.deload) : 0;

  // ---- hero (the plate; its hub is the start key) ----
  let hero: ReactNode = <PlateHero state="loading" />; // first focus: the plate without text or press, same height, no spinner
  if (loadErr) {
    hero = (
      <Module style={{ gap: space.row }}>
        <Text style={type.body} maxFontSizeMultiplier={2}>Não deu para ler os dados do telefone.</Text>
        <Key title="Tentar de novo" icon="refresh" onPress={() => load(picked)} />
      </Module>
    );
  } else if (open) {
    hero = (
      <PlateHero
        state="continue" title={short(open.title)} figLabel={tag(open.title)}
        lines={[{ text: `em andamento desde ${hhmm(open.started_at)}`, why: true }]}
        onPress={() => router.push(`/workout/${open.id}`)}
        a11y={`Continuar treino ${short(open.title)}, em andamento desde ${hhmm(open.started_at)}`}
      />
    );
  } else if (doneToday && last) {
    const mins = last.ended_at ? Math.max(1, Math.round((new Date(last.ended_at).getTime() - new Date(last.started_at).getTime()) / 60000)) : null;
    const done = mins ? `Treino feito · ${mins} min` : 'Treino feito';
    hero = (
      <PlateHero
        state="done" title={done} figLabel={tag(last.title)}
        lines={nextTitle ? [{ text: `próximo: ${tag(nextTitle)}`, why: true }] : []}
        onPress={() => router.push(`/workout/${last.id}`)}
        a11y={`${done}, ${short(last.title)}. Ver resumo`}
      />
    );
  } else if (routine && plan) {
    const meta = `${plan.items.length} exercícios · ~${minutes} min`;
    const lines: { text: string; why?: boolean }[] = [{ text: meta }];
    if (plan.deload) lines.push({ text: 'ciclo de descarga: metade das séries, mesmo peso', why: true });
    if (last) lines.push({ text: `último: ${tag(last.title)}, ${dm(last.started_at)}`, why: true });
    const chip = plan.deload ? 'Descarga' : block && st ? (st.over ? `${blockShort} concluído` : `Ciclo ${st.cycle}/${block.weeks}`) : undefined;
    const cycleWords = block && st && !st.over ? `, ${blockShort}, ciclo ${st.cycle} de ${block.weeks}, sessão ${st.inCycle + 1} de ${st.perCycle}` : '';
    hero = (
      <PlateHero
        state="start" title={short(routine.title)} lines={lines} chip={chip} figLabel={tag(routine.title)}
        onPress={start}
        a11y={`Começar treino ${short(routine.title)}, ${plan.items.length} exercícios, cerca de ${minutes} minutos${cycleWords}`}
      />
    );
  } else if (loaded) {
    // No routine: the plate with a white hub (ESCOLHA) that opens Treino.
    hero = (
      <PlateHero
        state="idle" title="Nenhuma rotina ainda" icon="fitness_center"
        lines={[{ text: 'as rotinas chegam com o bloco ou pela sincronização', why: true }]}
        onPress={() => router.push('/treino')} a11y="Nenhuma rotina ainda. Abrir Treino para escolher"
      />
    );
  }

  // ---- status rows, in priority order ----
  const rows: Row[] = [];
  const trend = backTrend(back, today);
  const mine = back.find((x) => x.date === today) ?? null;
  if (trend.tone === 'bad') {
    rows.push({ key: 'flag', lead: <Led state="flag" />, line: trend.text, lines: 3, onPress: () => setBackOpen(true), a11y: `${trend.text} Abrir check das costas` });
  }
  if (signedOut) {
    rows.push({
      key: 'out', lead: <Led state="off" color={c.ink3} />, line: 'Não conectado · tudo fica salvo no telefone.', readout: 'Entrar', lines: 2,
      onPress: () => router.push('/settings'), a11y: 'Não conectado: suas alterações ficam só neste telefone e o coach não as vê. Entrar',
    });
  }
  const coachBusy = !!weekly?.busy || blockBusy;
  const sphere = <CoachSphere size={32} busy={coachBusy} />;
  if (!signedOut) {
    if (proposal) {
      const line = proposal.status === 'approved'
        ? `${proposal.name} aprovado · começa ${dm(proposal.start_date)}.`
        : `${proposal.name} pronto para revisar · a partir de ${dm(proposal.start_date)}.`;
      rows.push({ key: 'coach', lead: sphere, line, lines: 2, onPress: () => router.push(`/block/${proposal.id}`), a11y: `${line} Abrir proposta do bloco` });
    } else if (weekly) {
      if (weekly.busy) {
        rows.push({ key: 'coach', lead: sphere, line: <ThinkingStates style={type.small} states={['Lendo sua semana…', 'Comparando com a semana anterior…', 'Escrevendo seu balanço…']} />, a11y: 'O coach está escrevendo o balanço da semana' });
      } else if (weekly.err) {
        rows.push({ key: 'coach', lead: sphere, line: 'O balanço da semana não saiu.', readout: 'Tentar', onPress: () => writeWeekly(weekly.week), a11y: `O balanço da semana não saiu: ${weekly.err}. Tentar de novo` });
      } else if (weekly.msg) {
        const line = `Balanço da semana: ${firstSentence(weekly.msg.text)}`;
        rows.push({ key: 'coach', lead: sphere, line, lines: 2, onPress: () => router.push('/coach'), a11y: `${line} Abrir coach` });
      }
    } else if (note) {
      const line = firstSentence(note.text);
      const when = note.created_at.slice(0, 10) === today ? 'Depois do treino de hoje' : 'Depois do seu último treino';
      rows.push({ key: 'coach', lead: sphere, line, lines: 2, onPress: () => router.push('/coach'), a11y: `Coach, ${when}: ${line} Abrir coach` });
    } else if (block && lastWeek) {
      const nudge = st?.over ? `${blockShort} concluído · o coach propõe o próximo.` : `Último ciclo do ${blockShort} · faltam ${st?.left ?? 0} sessões.`;
      if (blockBusy) {
        rows.push({ key: 'coach', lead: sphere, line: <ThinkingStates style={type.small} states={['Lendo 4 semanas de treino…', 'Checando joelho, lombar e estagnações…', 'Escrevendo o próximo bloco…', 'Quase lá, cerca de um minuto no total…']} />, a11y: 'O coach está planejando o próximo bloco' });
      } else if (blockErr) {
        rows.push({ key: 'coach', lead: sphere, line: `O plano do bloco não saiu. ${blockErr}`, lines: 2, readout: 'Tentar', onPress: askBlock, a11y: `O plano do próximo bloco não saiu: ${blockErr}. Tentar de novo` });
      } else {
        rows.push({ key: 'coach', lead: sphere, line: nudge, lines: 2, readout: 'Planejar', onPress: askBlock, a11y: `${nudge} Planejar meu próximo bloco` });
      }
    }
  }
  if (food) {
    const eaten = food.tot.kcal;
    const goal = food.plan.target.kcal;
    const left = goal - eaten;
    const line = food.tot.meals ? `Comida · ${left >= 0 ? `faltam ${thou(left)}` : `passou ${thou(-left)}`} kcal` : 'Comida · nada registrado';
    const readout = food.tot.meals ? `${thou(eaten)} / ${thou(goal)} kcal` : `Meta ${thou(goal)} kcal`;
    const words = food.tot.meals
      ? `${line.replace('kcal', 'quilocalorias')}: ${thou(eaten)} de ${thou(goal)} hoje, proteína ${Math.round(food.tot.protein)} de ${food.plan.target.protein} gramas. ${food.plan.label}. Abrir comida`
      : `Comida, nada registrado. Meta ${thou(goal)} quilocalorias. ${food.plan.label}. Abrir comida`;
    rows.push({ key: 'food', lead: <Led state={food.tot.meals ? 'on' : 'off'} color={food.tot.meals ? c.food : undefined} />, line, readout, onPress: () => router.push('/food'), a11y: words });
  }
  if (trend.tone !== 'bad') {
    const caution = !!mine && ((mine.pain ?? 0) >= 5 || (mine.stiffness_min ?? 0) >= 60);
    if (!mine) {
      rows.push({ key: 'back', lead: <Led state="off" color={c.ink3} />, line: 'Check das costas · 30 s', onPress: () => setBackOpen(true), a11y: 'Check das costas, 30 segundos. Abrir' });
    } else if (caution) {
      const line = (mine.stiffness_min ?? 0) >= 60 ? `Rigidez ${mine.stiffness_min} min hoje.` : `Dor ${mine.pain} hoje.`;
      rows.push({ key: 'back', lead: <Led state="caution" />, line, readout: mine.pain != null ? `Dor ${mine.pain}` : undefined, onPress: () => setBackOpen(true), a11y: `Costas, atenção: ${line} Abrir check das costas` });
    }
  }
  {
    const line = waist ? `Corpo · cintura ${num(waist.waist_cm ?? 0, 'cm')}, ${dm(waist.date)}` : 'Corpo · medidas';
    const readout = avg ? num(avg, 'kg') : undefined;
    rows.push({
      key: 'body', lead: null, line, readout, onPress: () => router.push('/body'),
      a11y: `${line}${avg ? `. Peso médio das últimas ${recent.length} pesagens: ${num(avg, 'quilos')}` : ''}. Abrir corpo`,
    });
  }
  const shownRows = rows.slice(0, 4);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: tabSpace, gap: space.gap }}>
        <ScreenHeader kicker="01 Hoje" title={headerDate(new Date())} />

        {hero}

        {routine && plan && !open && !loadErr ? (
          <Module style={{ gap: 8 }}>
            <ModuleHeader
              title="Rotina"
              right={<Key variant="icon" icon="edit" label="Editar rotina" onPress={() => router.push(`/routine/${routine.id}`)} />}
            />
            {all.length > 1 ? (
              <KeyGroup
                code label="Rotina de hoje"
                options={all.map((r) => ({ key: r.id, label: tag(r.title), a11y: `${short(r.title)}${r.id === nextId ? ', próximo da rotação' : ''}` }))}
                value={routine.id} mark={nextId} onChange={pick}
              />
            ) : null}
            <SwapText
              text={swapped ? `Trocado hoje · a rotação diz ${tag(nextTitle ?? '')}` : 'Próximo da rotação'}
              style={[type.small, { marginTop: 4 }]}
            />
            <Seam style={{ marginTop: 4 }} />
            <PreviewRows plan={plan} routineId={routine.id} />
          </Module>
        ) : null}

        {loaded && shownRows.length ? (
          <StatusModule>
            {shownRows.map((row) => (
              <StatusRow key={row.key} lead={row.lead} line={row.line} readout={row.readout} onPress={row.onPress} a11y={row.a11y} lines={row.lines} />
            ))}
          </StatusModule>
        ) : null}
      </ScrollView>

      <Sheet visible={backOpen} onClose={() => setBackOpen(false)} kicker="Check das costas" scrim="strong">
        <BackCheckCard mode="sheet" checks={back} onSaved={() => { setBackOpen(false); load(picked); }} />
      </Sheet>
    </View>
  );
}

/** The routine's exercises: name · today's first set. Supersets get an ink-3 rail and a BI-SET label. */
function PreviewRows({ plan, routineId }: { plan: Plan; routineId: string }) {
  const items = plan.items;
  const shown = items.slice(0, PREVIEW_MAX);
  const rail = { borderLeftWidth: 2, borderColor: c.ink3, paddingLeft: 10 } as const;
  return (
    <View>
      {shown.map(({ item, exercise, suggestion }, i) => {
        const s0 = suggestion.sets[0];
        const n = suggestion.sets.length;
        const what = s0?.duration_s
          ? `${n} × ${fmtDuration(s0.duration_s)}`
          : `${n} × ${s0?.reps ?? '?'} · ${fmtWeight(s0?.weight_kg, exercise.unit)}`;
        const spoken = s0?.duration_s
          ? `${n} séries de ${fmtDuration(s0.duration_s)}`
          : `${n} séries de ${s0?.reps ?? '?'}, ${fmtWeight(s0?.weight_kg, exercise.unit)}`;
        const bi = item.superset != null && items.filter((x) => x.item.superset === item.superset).length > 1;
        const joined = bi && i > 0 && items[i - 1].item.superset === item.superset;
        const letter = bi ? String.fromCharCode(65 + item.superset!) : '';
        return (
          <View key={item.id}>
            {i ? <Seam /> : null}
            {bi && !joined ? (
              <View style={[rail, { paddingTop: 8 }]}>
                <Text style={type.label} maxFontSizeMultiplier={2}>Bi-set {letter}</Text>
              </View>
            ) : null}
            <Pressable
              onPress={() => router.push(`/exercise/${exercise.id}`)} hitSlop={2}
              accessibilityRole="button" accessibilityLabel={`${exercise.name}, ${spoken}${bi ? `, bi-set ${letter}` : ''}. Abrir exercício`}
              style={({ pressed }) => [{
                minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6,
                backgroundColor: pressed ? c.well : 'transparent',
              }, bi && rail]}
            >
              <Text style={[type.body, { flex: 1 }]} numberOfLines={2} maxFontSizeMultiplier={2}>{exercise.name}</Text>
              <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{what}</Text>
              <Icon name="chevron_right" size={20} color={c.ink2} />
            </Pressable>
          </View>
        );
      })}
      {items.length > PREVIEW_MAX ? (
        <View>
          <Seam />
          <Pressable
            onPress={() => router.push(`/routine/${routineId}`)} hitSlop={2}
            accessibilityRole="button" accessibilityLabel={`Mais ${items.length - PREVIEW_MAX} exercícios. Abrir rotina`}
            style={({ pressed }) => ({ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: pressed ? c.well : 'transparent' })}
          >
            <Text style={[type.small, { flex: 1 }]} maxFontSizeMultiplier={2}>+ {items.length - PREVIEW_MAX} exercícios</Text>
            <Icon name="chevron_right" size={20} color={c.ink2} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
