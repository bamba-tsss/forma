import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { all, kvGet, kvSet, one } from '../../db';
import { addItemToRoutine, history, libraryFor, myExerciseForLibrary, routines } from '../../data';
import { equipmentLabel, getLibrary, muscleLabel, stepsFor, type LibraryExercise } from '../../library';
import type { Exercise, ExerciseHistory, Routine } from '../../logic/types';
import { fmtDuration, fmtWeight } from '../../logic/units';
import { Button, Card, Chip, ExerciseImage, Label, Row } from '../../ui/kit';
import { c, sp, t } from '../../ui/theme';

export default function ExerciseCard() {
  const { id, pickFor, toRoutine } = useLocalSearchParams<{ id: string; pickFor?: string; toRoutine?: string }>();
  const [ex, setEx] = useState<Exercise | null>(null);
  const [lib, setLib] = useState<LibraryExercise | undefined>();
  const [hist, setHist] = useState<ExerciseHistory[]>([]);
  const [rs, setRs] = useState<Routine[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  useFocusEffect(useCallback(() => {
    (async () => {
      setRs(await routines());
      if (id.startsWith('lib:')) {
        const l = getLibrary().find((x) => x.id === id.slice(4));
        setLib(l);
        const m = l ? (await all<Exercise>('exercises', 'deleted = 0 AND library_id = ?', [l.id]))[0] ?? null : null;
        setEx(m);
        setHist(m ? await history(m.id, 10) : []);
      } else {
        const e = await one<Exercise>('exercises', id);
        setEx(e);
        setLib(libraryFor(e));
        setHist(e ? await history(e.id, 10) : []);
      }
    })();
  }, [id]));

  const ensureMine = async () => ex ?? (lib ? myExerciseForLibrary(lib) : null);

  const addToWorkout = async () => {
    const e = await ensureMine();
    if (!e || !pickFor) return;
    const key = `extra_${pickFor}`;
    const list: string[] = JSON.parse((await kvGet(key)) ?? '[]');
    if (!list.includes(e.id)) list.push(e.id);
    await kvSet(key, JSON.stringify(list));
    router.dismissTo(`/workout/${pickFor}`);
  };

  const addToRoutine = async (r: Routine) => {
    const e = await ensureMine();
    if (!e) return;
    await addItemToRoutine(r.id, e.id);
    setEx(e);
    setMsg(`Adicionado a ${r.title}. Ajuste séries e peso na rotina.`);
  };

  const addToThisRoutine = async () => {
    const e = await ensureMine();
    if (!e || !toRoutine) return;
    await addItemToRoutine(toRoutine, e.id);
    router.dismissTo(`/routine/${toRoutine}`);
  };

  const name = ex?.name ?? lib?.name ?? '';
  const muscles = lib ? [...lib.primary.map(muscleLabel), ...lib.secondary.map((m) => `(${muscleLabel(m)})`)] : [];
  const best = hist.flatMap((h) => h.sets).reduce((a, s) => Math.max(a, s.weight_kg ?? 0), 0);

  return (
    <ScrollView contentContainerStyle={{ padding: sp(4), gap: sp(3), paddingBottom: insets.bottom + sp(8) }}>
      <Stack.Screen options={{ title: '' }} />
      <ExerciseImage images={lib?.images ?? []} />
      <View style={{ gap: sp(1) }}>
        <Text style={t.h1}>{name}</Text>
        {lib && ex && lib.name !== ex.name ? <Text style={t.small}>Biblioteca: {lib.name}</Text> : null}
        <Text style={t.small}>{[lib ? equipmentLabel(lib.equipment) : null, ...muscles].filter(Boolean).join(' · ')}</Text>
      </View>

      {pickFor ? <Button title="Adicionar a este treino" icon="add" onPress={addToWorkout} /> : null}
      {toRoutine ? <Button title="Adicionar a esta rotina" icon="add" onPress={addToThisRoutine} /> : null}

      {ex?.cues?.length ? (
        <Card>
          <Label icon="sports">Dicas do coach</Label>
          {ex.cues.map((q) => <Text key={q} style={t.body}>• {q}</Text>)}
        </Card>
      ) : null}

      {lib?.steps?.length ? (
        <Card>
          <Label icon="menu_book">Como fazer</Label>
          {stepsFor(lib).map((s, i) => <Text key={i} style={[t.body, { color: c.muted }]}>{i + 1}. {s}</Text>)}
        </Card>
      ) : null}

      {hist.length ? (
        <Card>
          <Label icon="history">Seu histórico{best ? ` · recorde ${fmtWeight(best, ex!.unit)}` : ''}</Label>
          {hist.map((h) => (
            <Row key={h.workout_id} style={{ justifyContent: 'space-between' }}>
              <Text style={t.small}>{h.date.slice(0, 10)}</Text>
              <Text style={[t.body, { flex: 1, textAlign: 'right' }]} numberOfLines={1}>
                {h.sets.map((s) => (s.duration_s && !s.reps ? fmtDuration(s.duration_s) : `${fmtWeight(s.weight_kg, ex!.unit)}×${s.reps}`)).join('  ')}
                {h.knee != null ? `  · joelho ${h.knee}` : ''}
              </Text>
            </Row>
          ))}
        </Card>
      ) : null}

      {!pickFor && !toRoutine ? (
        <Card>
          <Label icon="playlist_add">Adicionar a uma rotina</Label>
          <Row style={{ flexWrap: 'wrap' }}>
            {rs.map((r) => <Chip key={r.id} label={r.title.replace(/^\d+ - /, '')} onPress={() => addToRoutine(r)} />)}
          </Row>
          {msg ? <Text style={[t.small, { color: c.good }]}>{msg}</Text> : null}
        </Card>
      ) : null}
    </ScrollView>
  );
}
