import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { askBlockProposal } from '../../coach';
import { applyProposal, exercisesById, routineItems, setProposalStatus } from '../../data';
import { one, todayIso } from '../../db';
import { diffRoutine, diffSummary, otherChanges, type RoutineDiff } from '../../logic/blocks';
import type { BlockProposal, Exercise, ProposedItem, RoutineItem } from '../../logic/types';
import { fmtDuration, fmtWeight } from '../../logic/units';
import { refreshNotifications } from '../../notify';
import { CoachSphere } from '../../ui/CoachSphere';
import { withCoachBusy } from '../../ui/coachState';
import { ConfirmKey, Field, Key, Led, Module, ModuleHeader, ScreenHeader, Seam, WellChip } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { Markdown } from '../../ui/Markdown';
import { c, space, type } from '../../ui/theme';
import { ThinkingStates } from '../../ui/motion';
import { longDate as niceDate, shortDate } from '../../ui/dates';

type View_ = { routine_id: string; title: string; diff: RoutineDiff; items: ProposedItem[] };

const STATUS: Record<string, string> = { proposed: 'proposto', approved: 'aprovado', applied: 'aplicado', dismissed: 'descartado' };
const short = (title: string) => title.replace(/^\d+ - /, '');

function presc(x: Pick<ProposedItem, 'sets' | 'rep_min' | 'rep_max' | 'duration_s' | 'weight_kg'>, unit: 'kg' | 'lb') {
  const reps = x.duration_s ? fmtDuration(x.duration_s) : x.rep_min === x.rep_max || x.rep_max == null ? `${x.rep_min ?? '?'}` : `${x.rep_min}–${x.rep_max}`;
  return `${x.sets} × ${reps}${x.weight_kg != null && !x.duration_s ? ` · ${fmtWeight(x.weight_kg, unit)}` : ''}`;
}

/** The coach's proposal for the next block: what changes per routine and why. Approve, rework or dismiss. */
export default function BlockReview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [loaded, setLoaded] = useState(false);
  const [p, setP] = useState<BlockProposal | null>(null);
  const [views, setViews] = useState<View_[]>([]);
  const [exs, setExs] = useState<Record<string, Exercise>>({});
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const prop = await one<BlockProposal>('block_proposals', id);
    setP(prop);
    setExs(await exercisesById());
    if (!prop) { setLoaded(true); return; }
    const out: View_[] = [];
    for (const r of prop.plan.routines ?? []) {
      const cur: RoutineItem[] = await routineItems(r.routine_id);
      out.push({ routine_id: r.routine_id, title: r.title, diff: diffRoutine(cur, r.items), items: r.items });
    }
    setViews(out);
    setLoaded(true);
  }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!p) {
    return (
      <View style={{ flex: 1, backgroundColor: c.ground, paddingHorizontal: space.margin }}>
        <ScreenHeader back title={loaded ? 'Bloco' : ''} />
        {loaded ? <Text style={[type.body, { color: c.ink }]}>Esta proposta não existe mais.</Text> : null}
        {loaded ? <View style={{ marginTop: 16 }}><Key variant="white" title="Voltar" icon="arrow_back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /></View> : null}
      </View>
    );
  }

  const startsToday = p.start_date <= todayIso();
  const unitOf = (exId: string | null) => (exId && exs[exId]?.unit) || 'kg';

  const approve = async () => {
    if (startsToday) await applyProposal(p);
    else await setProposalStatus(p, 'approved');
    await refreshNotifications();
    router.dismissTo('/');
  };
  const startNow = async () => {
    await applyProposal({ ...p, start_date: todayIso() });
    await refreshNotifications();
    router.dismissTo('/');
  };
  const rework = async () => {
    setBusy(true);
    setErr(null);
    try {
      const next = await withCoachBusy(askBlockProposal(feedback.trim() || undefined));
      setFeedback('');
      router.replace(`/block/${next.id}`);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };
  const dismiss = async () => {
    await setProposalStatus(p, 'dismissed');
    await refreshNotifications();
    router.dismissTo('/');
  };

  const done = p.status === 'applied' || p.status === 'dismissed';
  const deloadTxt = p.deload_weeks.length ? `descarga no ${p.deload_weeks.join(', ')}` : 'sem descarga';
  const approveTitle = startsToday ? 'Aprovar e começar hoje' : `Aprovar · começa ${shortDate(p.start_date)}`;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.ground }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.gap, paddingBottom: insets.bottom + 32 }} keyboardShouldPersistTaps="handled">
        <ScreenHeader back kicker="02 Treino · Bloco" title={p.name} />

        <View accessible accessibilityLabel={`${niceDate(p.start_date)}, ${p.weeks} ciclos, ${deloadTxt}, ${STATUS[p.status] ?? p.status}`}
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <WellChip label={`A partir de ${niceDate(p.start_date)}`} />
          <WellChip label={`${p.weeks} ciclos · ${deloadTxt}`} />
          <WellChip label={STATUS[p.status] ?? p.status} led={p.status === 'proposed' || p.status === 'approved' ? 'on' : 'off'} />
        </View>

        <Module style={{ marginTop: 8, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <CoachSphere size={48} busy={busy} drift={false} />
            <Text style={[type.label, { flex: 1 }]} accessibilityRole="header">A análise do coach</Text>
          </View>
          <Markdown text={p.summary} />
        </Module>

        <Module style={{ gap: 4 }}>
          {views.map((v, vi) => (
            <View key={v.routine_id}>
              {vi ? <Seam inset={-space.module} style={{ marginVertical: 12 }} /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
                <Text style={[type.heading, { flex: 1, color: c.ink }]}>{short(v.title)}</Text>
                <Text style={type.label} maxFontSizeMultiplier={2}>{diffSummary(v.diff)}</Text>
              </View>
              {v.items.map((it, i) => {
                const upd = v.diff.update.find((u) => u.next === it);
                const isNew = v.diff.add.some((a) => a.next === it);
                const changed = !!(isNew || upd);
                const unit = unitOf(it.exercise_id);
                const name = exs[it.exercise_id ?? '']?.name ?? it.name;
                const oldP = upd && presc(upd.item, unit) !== presc(it, unit) ? presc(upd.item, unit) : null;
                const word = isNew ? 'novo' : changed ? '' : 'mantém';
                return (
                  <View key={i} accessible style={{ paddingVertical: 6, flexDirection: 'row', gap: 12 }}
                    accessibilityLabel={`${name}, ${isNew ? 'novo' : changed ? 'muda' : 'sem mudança'}${changed ? `: ${oldP ? `de ${oldP} para ` : ''}${presc(it, unit)}` : ''}${it.why ? `. ${it.why}` : ''}`}>
                    <View style={{ width: 8, minHeight: 24, justifyContent: 'center' }}><Led state={changed ? 'on' : 'off'} color={changed ? c.ink : c.ink3} /></View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <Text style={[type.body, { flex: 1, color: changed ? c.ink : c.ink2 }]}>{name}</Text>
                        {word ? <Text style={[type.label, changed && { color: c.ink }]} maxFontSizeMultiplier={2}>{word}</Text> : null}
                      </View>
                      {changed ? (
                        <Text style={type.label} maxFontSizeMultiplier={2}>
                          {oldP ? `${oldP}  →  ` : ''}<Text style={{ color: c.ink }}>{presc(it, unit)}</Text>
                        </Text>
                      ) : null}
                      {upd ? otherChanges(upd.item, it).map((x) => <Text key={x} style={type.small}>{x}</Text>) : null}
                      {it.why ? (
                        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-start' }}>
                          <Icon name="subdirectory_arrow_right" size={16} color={c.ink3} />
                          <Text style={[type.small, { flex: 1 }]}>{it.why}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                );
              })}
              {v.diff.remove.map((x) => (
                <View key={x.id} accessible accessibilityLabel={`${exs[x.exercise_id]?.name ?? x.exercise_id}, sai da rotina`} style={{ paddingVertical: 6, flexDirection: 'row', gap: 12 }}>
                  <View style={{ width: 8, minHeight: 24, justifyContent: 'center' }}><Led state="off" color={c.ink3} /></View>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Text style={[type.body, { flex: 1, color: c.ink2, textDecorationLine: 'line-through' }]}>{exs[x.exercise_id]?.name ?? x.exercise_id}</Text>
                    <Text style={type.label} maxFontSizeMultiplier={2}>sai</Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </Module>

        {!done ? (
          <>
            <Module style={{ gap: 12 }}>
              <ModuleHeader title="Quer algo diferente?" />
              <Field label="O que mudar no bloco" value={feedback} onChangeText={setFeedback} multiline
                placeholder='ex.: "mantém o hip thrust, o Upper A está longo demais"' inputStyle={{ minHeight: 64 }} />
              {busy ? (
                <View accessibilityLiveRegion="polite" style={{ minHeight: 48, justifyContent: 'center' }}>
                  <ThinkingStates style={type.small} states={['Lendo seu feedback…', 'Refazendo o bloco…', 'Escrevendo a nova versão…', 'Quase lá, cerca de um minuto no total…']} />
                </View>
              ) : (
                <Key variant="white" icon="edit_note" title="Pedir uma nova versão" onPress={rework} disabled={!feedback.trim()} wide />
              )}
              {err ? <Text style={[type.small, { color: c.ink }]}>{err}</Text> : null}
            </Module>

            {p.status === 'proposed' ? (
              <Key variant="signal" size="lg" icon="check" title={approveTitle} onPress={approve} disabled={busy} wide
                label={`Aprovar o ${p.name}, ${startsToday ? 'começa hoje' : `começa ${niceDate(p.start_date)}`}`} />
            ) : null}
            {!startsToday ? <ConfirmKey title="Começar hoje mesmo" confirmTitle="Toque de novo: as rotinas mudam agora" icon="play_arrow" size="lg" variant="white" wide onConfirm={startNow} /> : null}
            <View style={{ alignItems: 'center' }}>
              <ConfirmKey title="Descartar esta proposta" confirmTitle="Toque de novo para descartar" icon="close" variant="quiet" onConfirm={dismiss} />
            </View>
            <Text style={[type.small, { textAlign: 'center' }]}>
              Exercícios sem mudança mantêm o progresso. Os alterados começam nos números novos. Você ainda pode editar qualquer rotina à mão.
            </Text>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
