import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { newId, softDelete, todayIso, upsert } from '../../db';
import { backChecks, measurements } from '../../data';
import { backTrend, stiffnessLabel } from '../../logic/back';
import type { BackCheck, Measurement } from '../../logic/types';
import { Button, Card, IconButton, Label, Row, ScreenHeader } from '../../ui/kit';
import { c, m3, r, sp, t } from '../../ui/theme';

function Field({ label, value, onChange, unit }: { label: string; value: string; onChange: (v: string) => void; unit: string }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={t.small}>{label}</Text>
      <Row style={{ backgroundColor: m3.surfaceContainerHighest, borderRadius: r.lg, paddingHorizontal: sp(3) }}>
        <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" placeholder="—" placeholderTextColor={c.faint}
          style={{ flex: 1, color: c.text, fontSize: 22, fontFamily: t.num.fontFamily, paddingVertical: sp(2) }} />
        <Text style={t.small}>{unit}</Text>
      </Row>
    </View>
  );
}

/** Tiny bar chart, no library needed. */
function Trend({ points, unit }: { points: { label: string; v: number }[]; unit: string }) {
  if (points.length < 2) return null;
  const vals = points.map((p) => p.v);
  const min = Math.min(...vals) - 0.5;
  const max = Math.max(...vals) + 0.5;
  return (
    <View style={{ gap: 4 }}>
      <Row style={{ alignItems: 'flex-end', height: 80, gap: 3 }}>
        {points.map((p, i) => (
          <View key={i} style={{ flex: 1, height: `${((p.v - min) / (max - min)) * 100}%`, minHeight: 4, backgroundColor: i === points.length - 1 ? m3.primary : m3.surfaceContainerHighest, borderRadius: 6, boxShadow: i === points.length - 1 ? '0px 0px 14px 0px rgba(245,158,11,0.35)' : undefined }} />
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={t.small}>{points[0].label}</Text>
        <Text style={t.small}>{min.toFixed(1)}–{max.toFixed(1)} {unit}</Text>
        <Text style={t.small}>{points[points.length - 1].label}</Text>
      </Row>
    </View>
  );
}

/** Back checks: the 7-day verdict, pain per day for 3 weeks (fixed 0–10 scale), then the list. */
function BackHistory({ checks }: { checks: BackCheck[] }) {
  if (!checks.length) return null;
  const today = todayIso();
  const tr = backTrend(checks, today);
  const days = Array.from({ length: 21 }, (_, i) => {
    const d = new Date(today + 'T12:00:00');
    d.setDate(d.getDate() - (20 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return checks.find((x) => x.date === iso) ?? null;
  });
  const col = (p: number) => (p <= 3 ? c.good : p <= 5 ? c.warn : c.bad);
  return (
    <Card>
      <Label icon="accessibility_new">Lombar (EA) · últimas 3 semanas</Label>
      <Text style={[t.small, { color: { good: c.good, warn: c.warn, bad: c.bad, none: c.muted }[tr.tone] }]}>{tr.text}</Text>
      <Row style={{ alignItems: 'flex-end', height: 64, gap: 3 }}>
        {days.map((x, i) => (
          <View key={i} style={{ flex: 1, height: '100%', justifyContent: 'flex-end' }}>
            {x?.pain != null ? <View style={{ height: `${Math.max(6, x.pain * 10)}%`, backgroundColor: col(x.pain), borderRadius: 3 }} /> : <View style={{ height: 2, backgroundColor: c.line }} />}
            {x?.night_pain ? <View style={{ position: 'absolute', top: 0, alignSelf: 'center', width: 5, height: 5, borderRadius: 3, backgroundColor: c.bad }} /> : null}
          </View>
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={t.small}>há 3 semanas</Text>
        <Text style={t.small}>dor 0–10 · ponto vermelho = acordou à noite</Text>
        <Text style={t.small}>hoje</Text>
      </Row>
      {checks.slice(0, 7).map((x) => (
        <Row key={x.id} style={{ justifyContent: 'space-between' }}>
          <Text style={t.small}>{x.date}</Text>
          <Text style={[t.body, { flex: 1, textAlign: 'right' }]}>
            {x.pain != null ? `${x.pain}/10` : '—'} · rigidez {stiffnessLabel(x.stiffness_min)}{x.night_pain ? ' · noite' : ''}
          </Text>
        </Row>
      ))}
    </Card>
  );
}

const num = (s: string) => (s.trim() === '' ? null : Number(s.replace(',', '.')));

export default function Body() {
  const [list, setList] = useState<Measurement[]>([]);
  const [date, setDate] = useState(todayIso());
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [chest, setChest] = useState('');
  const [saved, setSaved] = useState<string | null>(null);

  const [back, setBack] = useState<BackCheck[]>([]);
  const load = useCallback(() => { measurements().then(setList); backChecks(60).then(setBack); }, []);
  useFocusEffect(load);

  const save = async () => {
    if (!weight && !waist && !chest) return;
    const existing = list.find((m) => m.date === date);
    await upsert('measurements', {
      id: existing?.id ?? newId(), date,
      weight_kg: num(weight) ?? existing?.weight_kg ?? null,
      waist_cm: num(waist) ?? existing?.waist_cm ?? null,
      chest_cm: num(chest) ?? existing?.chest_cm ?? null,
      note: existing?.note ?? '',
    });
    setWeight(''); setWaist(''); setChest('');
    setSaved(`Salvo para ${date}`);
    load();
  };

  const weights = list.filter((m) => m.weight_kg != null).slice(0, 20).reverse().map((m) => ({ label: m.date.slice(5), v: m.weight_kg! }));
  const waists = list.filter((m) => m.waist_cm != null).slice(0, 20).reverse().map((m) => ({ label: m.date.slice(5), v: m.waist_cm! }));
  const month = (prefix: string) => {
    const ws = list.filter((m) => m.date.startsWith(prefix) && m.weight_kg != null).map((m) => m.weight_kg!);
    return ws.length ? (ws.reduce((a, b) => a + b, 0) / ws.length).toFixed(1) : null;
  };
  const thisMonth = todayIso().slice(0, 7);
  const d = new Date(); d.setMonth(d.getMonth() - 1);
  const lastMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: sp(5), paddingBottom: sp(10), gap: sp(4) }} keyboardShouldPersistTaps="handled">
      <ScreenHeader title="Corpo" sub="Peso, cintura e sua lombar" />
      <Card kind="high">
        <Label icon="edit_note">Registro · de manhã, depois do banheiro, antes de comer</Label>
        <Row>
          <Text style={t.small}>Data</Text>
          <TextInput value={date} onChangeText={setDate} style={{ color: c.text, fontSize: 16, flex: 1 }} />
        </Row>
        <Row>
          <Field label="Peso" value={weight} onChange={setWeight} unit="kg" />
          <Field label="Cintura (umbigo)" value={waist} onChange={setWaist} unit="cm" />
          <Field label="Peito" value={chest} onChange={setChest} unit="cm" />
        </Row>
        <Button title="Salvar" icon="check" onPress={save} />
        {saved ? <Text style={[t.small, { color: c.good }]}>{saved}</Text> : null}
      </Card>

      <Card>
        <Label icon="scale">Peso</Label>
        <Text style={t.small}>Média do mês: {month(thisMonth) ?? '—'} kg (mês passado {month(lastMonth) ?? '—'} kg)</Text>
        <Trend points={weights} unit="kg" />
      </Card>
      <Card>
        <Label icon="straighten">Cintura</Label>
        <Trend points={waists} unit="cm" />
      </Card>

      <BackHistory checks={back} />

      <Card>
        <Label icon="history">Todos os registros</Label>
        {list.map((m) => (
          <Row key={m.id} style={{ justifyContent: 'space-between' }}>
            <Text style={t.small}>{m.date}</Text>
            <Text style={[t.body, { flex: 1, textAlign: 'right' }]}>
              {[m.weight_kg != null ? `${m.weight_kg} kg` : null, m.waist_cm != null ? `cintura ${m.waist_cm}` : null, m.chest_cm != null ? `peito ${m.chest_cm}` : null].filter(Boolean).join(' · ')}
            </Text>
            <IconButton name="close" label="Apagar registro" size={32} kind="standard" onPress={async () => { await softDelete('measurements', m.id); load(); }} />
          </Row>
        ))}
      </Card>
    </ScrollView>
  );
}
