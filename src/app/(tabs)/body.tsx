import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { newId, softDelete, todayIso, upsert } from '../../db';
import { backChecks, measurements } from '../../data';
import type { BackCheck, Measurement } from '../../logic/types';
import { BackCheckCard } from '../../ui/BackCheckCard';
import { dayMonth } from '../../ui/dates';
import { ConfirmKey, Field, Key, KeyGroup, LedLabel, Module, ModuleHeader, ScreenHeader, Seam } from '../../ui/kit';
import { c, num, space, type } from '../../ui/theme';
import { useTabBarSpace } from '../../ui/tabBar';
import { TrendStrip } from '../../ui/TrendStrip';

type Metric = 'weight' | 'waist' | 'chest';
const META: Record<Metric, { label: string; unit: string; spoken: string; fig: string; pick: (m: Measurement) => number | null }> = {
  weight: { label: 'Peso', unit: 'kg', spoken: 'quilos', fig: 'FIG. 5 · PESO', pick: (m) => m.weight_kg },
  waist: { label: 'Cintura', unit: 'cm', spoken: 'centímetros', fig: 'FIG. 5 · CINTURA', pick: (m) => m.waist_cm },
  chest: { label: 'Peitoral', unit: 'cm', spoken: 'centímetros', fig: 'FIG. 5 · PEITORAL', pick: (m) => m.chest_cm },
};

const parseNum = (s: string) => (s.trim() === '' ? null : Number(s.replace(',', '.')));
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shiftDay = (iso: string, by: number) => {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + by);
  return isoOf(d);
};
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export default function Body() {
  const tabSpace = useTabBarSpace();
  const [list, setList] = useState<Measurement[]>([]);
  const [date, setDate] = useState(todayIso());
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const [metric, setMetric] = useState<Metric>('weight');
  const [loaded, setLoaded] = useState(false);
  const [back, setBack] = useState<BackCheck[]>([]);

  const load = useCallback(() => {
    measurements().then((l) => { setList(l); setLoaded(true); });
    backChecks(60).then(setBack);
  }, []);
  useFocusEffect(load);

  const today = todayIso();
  const save = async () => {
    if (!weight && !waist && !chest) return;
    const existing = list.find((m) => m.date === date);
    await upsert('measurements', {
      id: existing?.id ?? newId(), date,
      weight_kg: parseNum(weight) ?? existing?.weight_kg ?? null,
      waist_cm: parseNum(waist) ?? existing?.waist_cm ?? null,
      chest_cm: parseNum(chest) ?? existing?.chest_cm ?? null,
      note: existing?.note ?? '',
    });
    setWeight(''); setWaist(''); setChest('');
    setSaved(`Salvo para ${dayMonth(date)}`);
    load();
  };

  const m = META[metric];
  const hero = useMemo(() => {
    const pts = list.filter((x) => m.pick(x) != null).slice(0, 20).reverse().map((x) => ({ date: x.date, v: m.pick(x)! }));
    const since = shiftDay(today, -6);
    const week = pts.filter((p) => p.date >= since).map((p) => p.v);
    const current = avg(week) ?? (pts.length ? pts[pts.length - 1].v : null);
    const d = new Date(today + 'T12:00:00'); d.setDate(1); d.setMonth(d.getMonth() - 1);
    const prefix = isoOf(d).slice(0, 7);
    const prev = avg(list.filter((x) => x.date.startsWith(prefix) && m.pick(x) != null).map((x) => m.pick(x)!));
    return { pts, current, prev, prevName: MONTHS[d.getMonth()], isAvg: week.length > 1 };
  }, [list, m, today]);

  const vals = hero.pts.map((p) => p.v);
  const lo = vals.length ? Math.min(...vals) : 0;
  const hi = vals.length ? Math.max(...vals) : 0;
  const why = hero.current == null
    ? (metric === 'weight' ? 'pese-se de manhã, antes de comer' : 'meça de manhã, antes de comer')
    : `${hero.isAvg ? 'média de 7 dias' : 'último registro'}${hero.prev != null ? ` · ${hero.prevName} ${num(hero.prev, m.unit)}` : ''}`;
  const heroLabel = hero.current == null ? `${m.label}, sem registros` : `${m.label}, ${hero.isAvg ? 'média de 7 dias' : 'último registro'} ${num(hero.current, m.spoken)}${hero.prev != null ? `, ${hero.prevName} ${num(hero.prev, m.spoken)}` : ''}`;

  // Back check strip: pain per day for 3 weeks on a fixed 0–10 scale.
  const days = Array.from({ length: 21 }, (_, i) => {
    const iso = shiftDay(today, i - 20);
    return back.find((x) => x.date === iso) ?? null;
  });
  const pains = days.map((x) => x?.pain ?? null);
  const nights = days.flatMap((x, i) => (x?.night_pain ? [i] : []));

  const canSave = Boolean(weight || waist || chest);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: tabSpace, gap: space.gap }} keyboardShouldPersistTaps="handled">
        <ScreenHeader kicker="04 Corpo" title="Corpo" />

        <View style={{ gap: 12 }}>
          <KeyGroup
            label="Medida"
            options={[{ key: 'weight', label: 'Peso' }, { key: 'waist', label: 'Cintura' }, { key: 'chest', label: 'Peitoral' }]}
            value={metric} onChange={(k) => setMetric(k as Metric)}
          />
          <View accessible accessibilityLabel={heroLabel} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Text style={type.stat} maxFontSizeMultiplier={1.3}>{hero.current != null ? num(hero.current, undefined) : '—'}</Text>
              <Text style={type.data} maxFontSizeMultiplier={1.5}>{m.unit.toUpperCase()}</Text>
            </View>
            <Text style={type.small}>{why}</Text>
          </View>
          {hero.pts.length ? (
            <TrendStrip
              values={vals}
              startLabel={dayMonth(hero.pts[0].date).toUpperCase()}
              middleLabel={hero.pts.length > 1 ? `${num(lo, undefined)}–${num(hi, undefined)} ${m.unit.toUpperCase()}` : undefined}
              endLabel={hero.pts[hero.pts.length - 1].date === today ? 'HOJE' : dayMonth(hero.pts[hero.pts.length - 1].date).toUpperCase()}
              caption={m.fig}
            />
          ) : null}
        </View>

        <Module style={{ gap: 16 }}>
          <ModuleHeader title="Registro · de manhã, antes de comer" />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.pairGap }}>
            <Key variant="icon" icon="chevron_left" label="Dia anterior" onPress={() => setDate(shiftDay(date, -1))} />
            <Text style={[type.body, { flex: 1, textAlign: 'center' }]} maxFontSizeMultiplier={2}>
              {date === today ? `Hoje, ${dayMonth(date)}` : dayMonth(date)}
            </Text>
            <Key variant="icon" icon="chevron_right" label="Próximo dia" disabled={date >= today} onPress={() => setDate(shiftDay(date, 1))} />
          </View>
          <View style={{ flexDirection: 'row', gap: space.pairGap }}>
            <Field style={{ flex: 1 }} label="PESO (KG)" accessibilityLabel="Peso em quilos" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="—" inputStyle={type.data} />
            <Field style={{ flex: 1 }} label="CINTURA (CM)" accessibilityLabel="Cintura em centímetros" value={waist} onChangeText={setWaist} keyboardType="decimal-pad" placeholder="—" inputStyle={type.data} />
            <Field style={{ flex: 1 }} label="PEITORAL (CM)" accessibilityLabel="Peitoral em centímetros" value={chest} onChangeText={setChest} keyboardType="decimal-pad" placeholder="—" inputStyle={type.data} />
          </View>
          <Key title="Salvar" icon="check" disabled={!canSave} onPress={save} wide />
          {saved ? <LedLabel state="on" live>{saved}</LedLabel> : null}
        </Module>

        <BackCheckCard checks={back} onSaved={load} />

        {back.length ? (
          <Module style={{ gap: 12 }}>
            <ModuleHeader title="Costas · últimas 3 semanas" />
            <TrendStrip
              values={pains} min={0} max={10} highlight={5} color={c.back} marks={nights} height={64}
              startLabel="HÁ 3 SEMANAS" middleLabel="DOR 0–10 · PONTO VERMELHO = ACORDOU À NOITE" endLabel="HOJE"
            />
          </Module>
        ) : null}

        {loaded && list.length ? (
          <Module style={{ gap: 4 }}>
            <ModuleHeader title="Todos os registros" />
            {list.map((x, i) => (
              <View key={x.id}>
                {i ? <Seam /> : null}
                <RecordRow m={x} onDelete={async () => { await softDelete('measurements', x.id); load(); }} />
              </View>
            ))}
          </Module>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function RecordRow({ m, onDelete }: { m: Measurement; onDelete: () => void | Promise<void> }) {
  const [armed, setArmed] = useState(false);
  const values = [m.weight_kg != null ? num(m.weight_kg, 'kg') : null, m.waist_cm != null ? `cintura ${num(m.waist_cm, 'cm')}` : null, m.chest_cm != null ? `peitoral ${num(m.chest_cm, 'cm')}` : null].filter(Boolean).join(' · ');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 4 }}>
      <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{dayMonth(m.date).toUpperCase()}</Text>
      <Text style={[type.small, { flex: 1, color: c.ink, textAlign: 'right' }]} maxFontSizeMultiplier={2} accessibilityLiveRegion="polite">
        {armed ? 'Toque de novo para apagar' : values}
      </Text>
      <ConfirmKey icon="close" label="Apagar registro" confirmTitle="Toque de novo para apagar" onArmedChange={setArmed} onConfirm={onDelete} />
    </View>
  );
}
