import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { one, softDelete, upsert } from '../../db';
import { exercisesById, pendingAdjustments, routineItems, undoAdjustment } from '../../data';
import type { CoachChange, Exercise, Routine, RoutineItem } from '../../logic/types';
import { fromDisplay, toDisplay } from '../../logic/units';
import { Icon } from '../../ui/Icon';
import { ConfirmKey, Key, LedLabel, Module, ModuleHeader, NumberField, ScreenHeader, Seam, Well } from '../../ui/kit';
import { c, space, type } from '../../ui/theme';

/** pt-BR number: 72,5. */
const n2 = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** `3 × 8–10 · 72,5 KG · 2:00` (holds: `3 × 45 S · 1:00`; bodyweight: `· PESO CORPORAL`). */
function readout(it: RoutineItem, unit: 'kg' | 'lb') {
  const parts: string[] = [];
  if (it.duration_s != null) parts.push(`${it.sets} × ${it.duration_s} S`);
  else {
    const reps = it.rep_min != null && it.rep_max != null && it.rep_min !== it.rep_max ? `${it.rep_min}–${it.rep_max}` : `${it.rep_max ?? it.rep_min ?? ''}`;
    parts.push(`${it.sets} × ${reps}`);
    const w = toDisplay(it.weight_kg, unit);
    parts.push(w ? `${n2(w)} ${unit.toUpperCase()}` : 'PESO CORPORAL');
  }
  parts.push(mmss(it.rest_s));
  return parts.join(' · ');
}
const wtxt = (kg: number | null, unit: 'kg' | 'lb') => `${n2(toDisplay(kg, unit) ?? 0)} ${unit.toUpperCase()}`;

/**
 * Change what the coach prescribed. Editing an item marks it as a "new prescription":
 * the next workout uses these numbers instead of last session's.
 */
export default function RoutineEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [items, setItems] = useState<RoutineItem[]>([]);
  const [exs, setExs] = useState<Record<string, Exercise>>({});
  // What the coach set for the next session after a workout (not yet done): shown per exercise, with undo.
  const [adj, setAdj] = useState<Record<string, CoachChange>>({});
  const [open, setOpen] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const load = useCallback(async () => {
    setRoutine(await one<Routine>('routines', id));
    setItems(await routineItems(id));
    setExs(await exercisesById());
    setAdj(await pendingAdjustments(id));
    setLoaded(true);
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
    const list = items.filter((x) => exs[x.exercise_id]);
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const a = list[i];
    const b = list[j];
    await upsert('routine_items', { ...a, position: b.position });
    await upsert('routine_items', { ...b, position: a.position });
    load();
  };

  const title = routine?.title.replace(/^\d+ - /, '') ?? '';
  const visible = items.filter((it) => exs[it.exercise_id]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.gap, paddingBottom: insets.bottom + 40 }}>
        <ScreenHeader back kicker="02 TREINO · ROTINA" title={title || 'Rotina'} titleLines={2} />

        {loaded && !routine ? (
          <View style={{ gap: space.gap, alignItems: 'flex-start' }}>
            <Text style={type.body}>Esta rotina não existe mais.</Text>
            <Key title="Voltar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          </View>
        ) : (
          <>
            {routine?.notes ? <Text style={type.small}>{routine.notes}</Text> : null}
            <Module>
              <ModuleHeader title="EXERCÍCIOS" right={<Text style={[type.label, { color: c.ink }]}>{visible.length}</Text>} />
              {loaded && visible.length === 0 ? (
                <Text style={[type.small, { paddingVertical: 12 }]}>Nenhum exercício nesta rotina.</Text>
              ) : null}
              {visible.map((it, i) => {
                const ex = exs[it.exercise_id];
                const unit = ex.unit;
                const step = unit === 'lb' ? 5 : ex.step_kg || 2.5;
                const expanded = open === it.id;
                const a = adj[it.id];
                const prev = visible[i - 1];
                const next = visible[i + 1];
                const sup = it.superset != null;
                const supStart = sup && prev?.superset !== it.superset;
                const letter = sup ? String.fromCharCode(65 + it.superset!) : '';
                const spoken = `${ex.name}, ${it.sets} séries${it.duration_s != null ? ` de ${it.duration_s} segundos` : ` de ${it.rep_min ?? ''} a ${it.rep_max ?? ''}`}${it.weight_kg && it.duration_s == null ? `, ${n2(toDisplay(it.weight_kg, unit) ?? 0)} ${unit === 'lb' ? 'libras' : 'quilos'}` : ''}, descanso ${it.rest_s} segundos, ${expanded ? 'expandido' : 'recolhido'}`;
                return (
                  <View key={it.id}>
                    <Seam />
                    {supStart ? (
                      <Text style={[type.label, { paddingTop: 12, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: c.ink3 }]}>{`BI-SET ${letter}`}</Text>
                    ) : null}
                    <View style={sup ? { borderLeftWidth: 2, borderLeftColor: c.ink3, paddingLeft: 10 } : undefined}>
                      <Pressable
                        onPress={() => setOpen(expanded ? null : it.id)}
                        accessibilityRole="button"
                        accessibilityLabel={spoken}
                        accessibilityState={{ expanded }}
                        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, marginRight: -space.module, paddingRight: space.module, backgroundColor: pressed ? c.well : 'transparent' })}>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text style={type.body}>{ex.name}</Text>
                          <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{readout(it, unit)}</Text>
                        </View>
                        <Icon name={expanded ? 'expand_less' : 'expand_more'} size={24} color={c.ink2} />
                      </Pressable>

                      {a ? (
                        <View
                          accessible
                          accessibilityLabel={`Coach ajustou: ${wtxt(a.to_kg, unit)} no próximo treino.`}
                          style={{ paddingBottom: 8, gap: 4 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View style={{ flex: 1 }}>
                              <LedLabel color={c.setGreenMark}>
                                {a.from_kg === a.to_kg ? `JÁ AJUSTEI · FICA EM ${wtxt(a.to_kg, unit)}` : `JÁ AJUSTEI · ${n2(toDisplay(a.from_kg, unit) ?? 0)} → ${wtxt(a.to_kg, unit)} NO PRÓXIMO`}
                              </LedLabel>
                            </View>
                            <Key variant="quiet" title="Desfazer" label={`Desfazer ajuste de ${ex.name}`} onPress={() => undo(a)} />
                          </View>
                          {a.text ? <Text style={type.small}>{a.text}</Text> : null}
                        </View>
                      ) : null}

                      {expanded ? (
                        <Well style={{ padding: 12, marginTop: 4, marginBottom: 12, gap: 12 }}>
                          <EditRow label="SÉRIES">
                            <NumberField label={`Séries de ${ex.name}`} value={it.sets} step={1} min={1} width={56} onChange={(v) => save(it, { sets: Math.max(1, v ?? 1) })} />
                          </EditRow>
                          {it.duration_s != null ? (
                            <EditRow label="SEGUNDOS">
                              <NumberField label={`Segundos de ${ex.name}`} value={it.duration_s} step={5} width={56} onChange={(v) => save(it, { duration_s: v })} />
                            </EditRow>
                          ) : (
                            <>
                              <EditRow label="REPS DE">
                                <NumberField label={`Reps mínimas de ${ex.name}`} value={it.rep_min} step={1} width={56} onChange={(v) => save(it, { rep_min: v })} />
                              </EditRow>
                              <EditRow label="ATÉ">
                                <NumberField label={`Reps máximas de ${ex.name}`} value={it.rep_max} step={1} width={56} onChange={(v) => save(it, { rep_max: v })} />
                              </EditRow>
                              <EditRow label={`PESO (${unit.toUpperCase()})`}>
                                <NumberField label={`Peso de ${ex.name}`} value={toDisplay(it.weight_kg, unit)} step={step} width={64} onChange={(v) => save(it, { weight_kg: v == null ? null : fromDisplay(v, unit) })} />
                              </EditRow>
                            </>
                          )}
                          <EditRow label="DESCANSO (S)">
                            <NumberField label={`Descanso de ${ex.name}`} value={it.rest_s} step={15} width={56} onChange={(v) => save(it, { rest_s: v ?? 0 })} />
                          </EditRow>
                          <Seam />
                          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.keyGap }}>
                            <Key variant="icon" icon="arrow_upward" label={`Subir ${ex.name}`} disabled={i === 0} onPress={() => move(i, -1)} />
                            <Key variant="icon" icon="arrow_downward" label={`Descer ${ex.name}`} disabled={!next} onPress={() => move(i, 1)} />
                            <Key variant="quiet" title="Ver exercício" onPress={() => router.push(`/exercise/${ex.id}`)} />
                            <View style={{ flex: 1 }} />
                            <ConfirmKey
                              title="Tirar da rotina"
                              confirmTitle="Toque de novo para tirar"
                              label={`Tirar ${ex.name} da rotina`}
                              onConfirm={async () => { await softDelete('routine_items', it.id); setOpen(null); load(); }}
                            />
                          </View>
                        </Well>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </Module>

            <Key
              size="lg" wide icon="add" title="Adicionar exercício"
              onPress={() => router.push({ pathname: '/exercises', params: { toRoutine: id } })}
            />
            <Text style={[type.small, { textAlign: 'center' }]}>As mudanças aqui viram a prescrição do próximo treino.</Text>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Label on the left, field on the right; wraps under the label at large text. */
function EditRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
      <Text style={type.label} maxFontSizeMultiplier={2}>{label}</Text>
      {children}
    </View>
  );
}
