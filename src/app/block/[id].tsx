import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { askBlockProposal } from '../../coach';
import { applyProposal, exercisesById, routineItems, setProposalStatus } from '../../data';
import { one, todayIso } from '../../db';
import { diffRoutine, diffSummary, otherChanges, type RoutineDiff } from '../../logic/blocks';
import type { BlockProposal, Exercise, ProposedItem, RoutineItem } from '../../logic/types';
import { fmtDuration, fmtWeight } from '../../logic/units';
import { refreshNotifications } from '../../notify';
import { Badge, Button, Card, ConfirmButton, inputStyle, Label, Row } from '../../ui/kit';
import { Icon } from '../../ui/Icon';
import { Markdown } from '../../ui/Markdown';
import { f, m3, sp, t } from '../../ui/theme';
import { ThinkingStates } from '../../ui/motion';
import { longDate as niceDate, shortDate } from '../../ui/dates';

type View_ = { routine_id: string; title: string; diff: RoutineDiff; items: ProposedItem[] };

const STATUS: Record<string, string> = { proposed: 'proposto', approved: 'aprovado', applied: 'aplicado', dismissed: 'descartado' };

function presc(x: Pick<ProposedItem, 'sets' | 'rep_min' | 'rep_max' | 'duration_s' | 'weight_kg'>, unit: 'kg' | 'lb') {
  const reps = x.duration_s ? fmtDuration(x.duration_s) : x.rep_min === x.rep_max || x.rep_max == null ? `${x.rep_min ?? '?'}` : `${x.rep_min}–${x.rep_max}`;
  return `${x.sets} × ${reps}${x.weight_kg != null && !x.duration_s ? ` · ${fmtWeight(x.weight_kg, unit)}` : ''}`;
}

/** The coach's proposal for the next block: what changes per routine and why. Approve, rework or dismiss. */
export default function BlockReview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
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
    if (!prop) return;
    const out: View_[] = [];
    for (const r of prop.plan.routines ?? []) {
      const cur: RoutineItem[] = await routineItems(r.routine_id);
      out.push({ routine_id: r.routine_id, title: r.title, diff: diffRoutine(cur, r.items), items: r.items });
    }
    setViews(out);
  }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!p) return <View style={{ flex: 1, backgroundColor: m3.surface }} />;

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
      const next = await askBlockProposal(feedback.trim() || undefined);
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

  return (
    <ScrollView contentContainerStyle={{ padding: sp(4), gap: sp(3), paddingBottom: insets.bottom + sp(8) }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: p.name }} />
      <View style={{ gap: sp(2) }}>
        <Row style={{ flexWrap: 'wrap' }}>
          <Badge icon="calendar_month" label={`A partir de ${niceDate(p.start_date)}`} />
          <Badge icon="date_range" tone="neutral" label={`${p.weeks} ciclos · deload no ${p.deload_weeks.join(', ') || 'nenhum'}`} />
          {p.status !== 'proposed' ? <Badge icon={p.status === 'dismissed' ? 'close' : 'check'} tone="neutral" label={STATUS[p.status] ?? p.status} /> : null}
        </Row>
      </View>

      <Card kind="hero">
        <Label icon="sports" color={m3.onPrimaryContainer}>A análise do coach</Label>
        <Markdown text={p.summary} color={m3.onPrimaryContainer} />
      </Card>

      {views.map((v) => (
        <Card key={v.routine_id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={[t.h3, { flex: 1 }]}>{v.title.replace(/^\d+ - /, '')}</Text>
            <Text style={[t.tiny, { color: m3.primary }]}>{diffSummary(v.diff)}</Text>
          </Row>
          {v.items.map((it, i) => {
            const upd = v.diff.update.find((u) => u.next === it);
            const isNew = v.diff.add.some((a) => a.next === it);
            const unit = unitOf(it.exercise_id);
            const icon = isNew ? 'add_circle' : upd ? 'change_circle' : 'check_circle';
            const col = isNew ? m3.tertiary : upd ? m3.primary : m3.outline;
            return (
              <Row key={i} style={{ alignItems: 'flex-start', gap: sp(3) }}>
                <Icon name={icon} size={20} color={col} fill={!!(isNew || upd)} />
                <View style={{ flex: 1 }}>
                  <Text style={[t.body, !isNew && !upd && { color: m3.onSurfaceVariant }]}>{exs[it.exercise_id ?? '']?.name ?? it.name}</Text>
                  <Text style={t.small}>
                    {upd && presc(upd.item, unit) !== presc(it, unit) ? `${presc(upd.item, unit)}  →  ` : ''}<Text style={{ color: isNew || upd ? m3.onSurface : m3.onSurfaceVariant, fontFamily: isNew || upd ? f.bold : f.body }}>{presc(it, unit)}</Text>
                  </Text>
                  {upd ? otherChanges(upd.item, it).map((x) => <Text key={x} style={[t.small, { fontSize: 13 }]}>{x}</Text>) : null}
                  {it.why ? <Text style={[t.small, { fontSize: 13, color: col }]}>{it.why}</Text> : null}
                </View>
              </Row>
            );
          })}
          {v.diff.remove.map((x) => (
            <Row key={x.id} style={{ alignItems: 'flex-start', gap: sp(3) }}>
              <Icon name="remove_circle" size={20} color={m3.error} fill />
              <View style={{ flex: 1 }}>
                <Text style={[t.body, { textDecorationLine: 'line-through', color: m3.onSurfaceVariant }]}>{exs[x.exercise_id]?.name ?? x.exercise_id}</Text>
                <Text style={[t.small, { fontSize: 13, color: m3.error }]}>Removido</Text>
              </View>
            </Row>
          ))}
        </Card>
      ))}

      {!done ? (
        <>
          <Card kind="high">
            <Label icon="edit_note">Quer algo diferente?</Label>
            <TextInput value={feedback} onChangeText={setFeedback} multiline placeholder='ex.: "mantém o hip thrust, o Upper A está longo demais"'
              placeholderTextColor={m3.outline} style={[inputStyle, { minHeight: 64 }]} />
            {busy ? <Row><ActivityIndicator color={m3.primary} /><ThinkingStates style={t.small} states={['Lendo seu feedback…', 'Refazendo o bloco…', 'Escrevendo a nova versão…', 'Quase lá, cerca de um minuto no total…']} /></Row>
              : <Button title="Pedir uma nova versão" icon="auto_awesome" kind="ghost" onPress={rework} disabled={!feedback.trim()} />}
            {err ? <Text style={[t.small, { color: m3.warn }]}>{err}</Text> : null}
          </Card>
          {p.status === 'proposed' ? (
            <Button title={startsToday ? 'Aprovar e começar hoje' : `Aprovar · começa ${shortDate(p.start_date)}`} icon="check" large onPress={approve} />
          ) : null}
          {!startsToday ? <ConfirmButton title="Começar hoje mesmo" confirmTitle="Toque de novo: as rotinas mudam agora" kind="outlined" icon="bolt" onConfirm={startNow} /> : null}
          <ConfirmButton title="Descartar esta proposta" confirmTitle="Toque de novo para descartar" kind="link" icon="close" onConfirm={dismiss} />
          <Text style={[t.small, { textAlign: 'center' }]}>
            Exercícios sem mudança mantêm o progresso. Os alterados começam nos números novos. Você ainda pode editar qualquer rotina à mão.
          </Text>
        </>
      ) : null}
    </ScrollView>
  );
}
