import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { one, softDelete, upsert } from '../../db';
import { exercisesById, pendingAdjustments, routineItems, undoAdjustment } from '../../data';
import type { CoachChange, Exercise, Routine, RoutineItem } from '../../logic/types';
import { fmtWeight, fromDisplay, toDisplay } from '../../logic/units';
import { dayMonth } from '../../ui/dates';
import { Icon } from '../../ui/Icon';
import { Button, Card, IconButton, Row, Stepper } from '../../ui/kit';
import { m3, sp, t } from '../../ui/theme';

/**
 * Change what the coach prescribed. Editing an item marks it as a "new prescription":
 * the next workout uses these numbers instead of last session's.
 */
export default function RoutineEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [items, setItems] = useState<RoutineItem[]>([]);
  const [exs, setExs] = useState<Record<string, Exercise>>({});
  // What the coach set for the next session after a workout (not yet done): shown per exercise, with undo.
  const [adj, setAdj] = useState<Record<string, CoachChange>>({});
  const insets = useSafeAreaInsets();

  const load = useCallback(async () => {
    setRoutine(await one<Routine>('routines', id));
    setItems(await routineItems(id));
    setExs(await exercisesById());
    setAdj(await pendingAdjustments(id));
  }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async (it: RoutineItem, patch: Partial<RoutineItem>) => {
    const n = { ...it, ...patch };
    setItems((p) => p.map((x) => (x.id === it.id ? n : x)));
    await upsert('routine_items', n);
    // The user's own weight replaces the coach's adjustment.
    if ('weight_kg' in patch && adj[it.id]) await undo(adj[it.id]);
  };

  const undo = async (a: CoachChange) => {
    await undoAdjustment(a);
    setAdj(await pendingAdjustments(id));
  };

  const move = async (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const a = items[i];
    const b = items[j];
    await upsert('routine_items', { ...a, position: b.position });
    await upsert('routine_items', { ...b, position: a.position });
    load();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: sp(4), gap: sp(3), paddingBottom: insets.bottom + sp(8) }}>
      <Stack.Screen options={{ title: routine?.title.replace(/^\d+ - /, '') ?? 'Rotina' }} />
      {routine?.notes ? <Text style={t.small}>{routine.notes}</Text> : null}
      {items.map((it, i) => {
        const ex = exs[it.exercise_id];
        if (!ex) return null;
        const unit = ex.unit;
        const step = unit === 'lb' ? 5 : ex.step_kg || 2.5;
        return (
          <Card key={it.id}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Pressable style={{ flex: 1 }} onPress={() => router.push(`/exercise/${ex.id}`)}>
                <Text style={t.h3}>{ex.name}</Text>
              </Pressable>
              <IconButton name="arrow_upward" label="Subir" size={36} disabled={i === 0} onPress={() => move(i, -1)} />
              <IconButton name="arrow_downward" label="Descer" size={36} disabled={i === items.length - 1} onPress={() => move(i, 1)} />
            </Row>
            <Row style={{ flexWrap: 'wrap', justifyContent: 'space-between', rowGap: sp(2) }}>
              <View><Text style={t.small}>séries</Text><Stepper value={it.sets} step={1} width={36} onChange={(v) => save(it, { sets: Math.max(1, v ?? 1) })} /></View>
              {it.duration_s != null ? (
                <View><Text style={t.small}>segundos</Text><Stepper value={it.duration_s} step={5} width={44} onChange={(v) => save(it, { duration_s: v })} /></View>
              ) : (
                <>
                  <View><Text style={t.small}>reps de</Text><Stepper value={it.rep_min} step={1} width={36} onChange={(v) => save(it, { rep_min: v })} /></View>
                  <View><Text style={t.small}>até</Text><Stepper value={it.rep_max} step={1} width={36} onChange={(v) => save(it, { rep_max: v })} /></View>
                </>
              )}
              {it.duration_s == null ? (
                <View><Text style={t.small}>peso ({unit})</Text>
                  <Stepper value={toDisplay(it.weight_kg, unit)} step={step} width={56} onChange={(v) => save(it, { weight_kg: v == null ? null : fromDisplay(v, unit) })} />
                </View>
              ) : null}
              <View><Text style={t.small}>descanso (s)</Text><Stepper value={it.rest_s} step={15} width={44} onChange={(v) => save(it, { rest_s: v ?? 0 })} /></View>
            </Row>
            {adj[it.id] ? (
              <Row style={{ alignItems: 'flex-start', gap: sp(2) }}>
                <Icon name="sports" size={18} color={m3.primary} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[t.small, { color: m3.onSurface }]}>
                    Ajustado pelo coach em {dayMonth(adj[it.id].created_at)}: {adj[it.id].from_kg === adj[it.id].to_kg
                      ? `fica em ${fmtWeight(adj[it.id].to_kg, unit)}`
                      : `${fmtWeight(adj[it.id].from_kg, unit)} → ${fmtWeight(adj[it.id].to_kg, unit)}`} no próximo treino.
                  </Text>
                  {adj[it.id].text ? <Text style={t.small}>{adj[it.id].text}</Text> : null}
                </View>
                <Button title="Desfazer" kind="ghost" small onPress={() => undo(adj[it.id])} />
              </Row>
            ) : null}
            <Button title="Tirar da rotina" kind="link" icon="delete" onPress={async () => { await softDelete('routine_items', it.id); load(); }} />
          </Card>
        );
      })}
      <Button title="Adicionar um exercício" icon="add" kind="ghost" onPress={() => router.push({ pathname: '/exercises', params: { toRoutine: id } })} />
      <Text style={[t.small, { textAlign: 'center' }]}>As mudanças aqui viram a nova prescrição do próximo treino.</Text>
    </ScrollView>
  );
}
