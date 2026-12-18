import { useState } from 'react';
import { Text, View } from 'react-native';
import { saveBackCheck } from '../data';
import { todayIso } from '../db';
import { backTrend, STIFFNESS, stiffnessLabel } from '../logic/back';
import type { BackCheck } from '../logic/types';
import { Icon } from './Icon';
import { Avatar, Button, Card, Chip, Row, Score } from './kit';
import { c, m3, sp, t } from './theme';

const toneColor = { good: c.good, warn: c.warn, bad: c.bad, none: c.muted };

/**
 * Morning back check (inflammatory back pain): pain 0–10, how long the stiffness lasted, and whether
 * pain woke you at night. Three taps. Once done it folds into one line with the 7-day trend.
 */
export function BackCheckCard({ checks, onSaved }: { checks: BackCheck[]; onSaved: () => void }) {
  const today = todayIso();
  const mine = checks.find((x) => x.date === today) ?? null;
  const [editing, setEditing] = useState(false);
  const [pain, setPain] = useState<number | null>(null);
  const [stiff, setStiff] = useState<number | null>(null);
  const [night, setNight] = useState(false);

  // Editing today's check starts from what was saved.
  const startEdit = () => {
    setPain(mine?.pain ?? null);
    setStiff(mine?.stiffness_min ?? null);
    setNight(!!mine?.night_pain);
    setEditing(true);
  };

  const trend = backTrend(checks, today);

  if (mine && !editing) {
    return (
      <Card onPress={startEdit}>
        <Row>
          <Avatar icon="accessibility_new" />
          <View style={{ flex: 1 }}>
            <Text style={t.h3}>Lombar hoje de manhã · {mine.pain ?? '—'}/10</Text>
            <Text style={t.small}>Rigidez {stiffnessLabel(mine.stiffness_min)}{mine.night_pain ? ' · te acordou à noite' : ''}</Text>
          </View>
          <Icon name="edit" size={20} color={m3.onSurfaceVariant} />
        </Row>
        <Text style={[t.small, { color: toneColor[trend.tone] }]}>{trend.text}</Text>
      </Card>
    );
  }

  const save = async () => {
    await saveBackCheck({ date: today, pain, stiffness_min: stiff, night_pain: night });
    setEditing(false);
    onSaved();
  };

  return (
    <Card kind="high">
      <Row>
        <Avatar icon="accessibility_new" />
        <View style={{ flex: 1 }}>
          <Text style={t.h3}>Lombar hoje de manhã</Text>
          <Text style={t.small}>Três toques, dez segundos</Text>
        </View>
      </Row>
      <Score label="Dor na lombar agora" value={pain} onChange={setPain} />
      <View style={{ gap: 6 }}>
        <Text style={t.small}>A rigidez da manhã durou</Text>
        <Row style={{ flexWrap: 'wrap' }}>
          {STIFFNESS.map((s) => <Chip key={s.min} label={s.label} on={stiff === s.min} onPress={() => setStiff(stiff === s.min ? null : s.min)} />)}
        </Row>
      </View>
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip label="A dor me acordou esta noite" on={night} color={c.warn} onPress={() => setNight(!night)} />
      </Row>
      <Button title="Salvar" icon="check" disabled={pain == null && stiff == null && !night} onPress={save} />
      {checks.length ? <Text style={[t.small, { color: toneColor[trend.tone] }]}>{trend.text}</Text> : null}
      <Text style={[t.small, { fontSize: 12, marginTop: -sp(1) }]}>O coach acompanha isso ao longo das semanas; bons dados para o seu médico também.</Text>
    </Card>
  );
}
