import { useState } from 'react';
import { Text, View } from 'react-native';
import { saveBackCheck } from '../data';
import { todayIso } from '../db';
import { backTrend, STIFFNESS, stiffnessLabel, type BackTrend } from '../logic/back';
import type { BackCheck } from '../logic/types';
import { Key, KeyGroup, Led, Module, ModuleHeader, StatusRow, Switch, type LedState } from './kit';
import { Dial } from './Dial';
import { Icon } from './Icon';
import { c, type } from './theme';

const trendLed = (tone: BackTrend['tone']): { state: LedState; color?: string } =>
  tone === 'bad' ? { state: 'flag' } : tone === 'warn' ? { state: 'caution' } : tone === 'good' ? { state: 'on', color: c.back } : { state: 'off' };

/**
 * Morning back check (inflammatory back pain): pain 0–10, how long the stiffness lasted, and whether
 * pain woke you at night. Three taps. Once done it folds into one status row with the 7-day trend.
 * Forma: one module, blue back LED, red only for the flags (words always beside the light).
 * Pain is picked with the blue back Dial (0–10) with −/+ keys beside it.
 * `mode="card"` (Corpo) = a module with header; `mode="sheet"` (Hoje's sheet) = bare content: no card, no header,
 * one signal-orange "Salvar" key at the bottom, always the form (the sheet is the edit).
 */
export function BackCheckCard({ checks, onSaved, mode = 'card' }: { checks: BackCheck[]; onSaved: () => void; mode?: 'card' | 'sheet' }) {
  const sheet = mode === 'sheet';
  const today = todayIso();
  const mine = checks.find((x) => x.date === today) ?? null;
  const [editing, setEditing] = useState(sheet);
  const [pain, setPain] = useState<number | null>(sheet ? mine?.pain ?? null : null);
  const [stiff, setStiff] = useState<number | null>(sheet ? mine?.stiffness_min ?? null : null);
  const [night, setNight] = useState(sheet ? !!mine?.night_pain : false);

  // Editing today's check starts from what was saved.
  const startEdit = () => {
    setPain(mine?.pain ?? null);
    setStiff(mine?.stiffness_min ?? null);
    setNight(!!mine?.night_pain);
    setEditing(true);
  };

  const trend = backTrend(checks, today);
  const led = trendLed(trend.tone);
  const trendLine = checks.length ? (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <View style={{ paddingTop: 6 }}><Led state={led.state} color={led.color} /></View>
      <Text style={[type.small, { flex: 1, color: c.ink }]} accessibilityLiveRegion="polite">{trend.text}</Text>
    </View>
  ) : null;

  if (mine && !editing && !sheet) {
    const line = `Hoje · dor ${mine.pain ?? '—'} · rigidez ${stiffnessLabel(mine.stiffness_min)}${mine.night_pain ? ' · acordou à noite' : ''}`;
    return (
      <Module style={{ gap: 4 }}>
        <ModuleHeader title="Costas · check da manhã" />
        <StatusRow
          lead={<Led state="on" color={c.back} />}
          line={line} lines={2}
          a11y={`${line}. Editar`}
          onPress={startEdit}
          readout="Editar"
        />
        {trendLine}
      </Module>
    );
  }

  const save = async () => {
    await saveBackCheck({ date: today, pain, stiffness_min: stiff, night_pain: night });
    if (!sheet) setEditing(false);
    onSaved();
  };

  const form = (
    <>
      <View style={{ gap: 8 }}>
        <Text style={type.label} maxFontSizeMultiplier={2}>Dor na lombar agora</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Key variant="icon" icon="remove" label="Menos dor" disabled={pain == null || pain <= 0} onPress={() => setPain(Math.max(0, (pain ?? 0) - 1))} />
          <Dial
            variant="back" value={pain ?? 0} min={0} max={10} step={1} label="Dor na lombar, de 0 a 10"
            format={(v) => (pain == null ? '—' : String(v))} spoken={(v) => `${v} de 10`}
            caption="dor 0–10 · gire"
            onChange={setPain}
          />
          <Key variant="icon" icon="add" label="Mais dor" disabled={pain != null && pain >= 10} onPress={() => setPain(Math.min(10, (pain ?? 0) + 1))} />
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Text style={type.label} maxFontSizeMultiplier={2}>A rigidez da manhã durou (min)</Text>
        <KeyGroup
          code label="Rigidez da manhã"
          options={STIFFNESS.map((x) => ({ key: String(x.min), label: String(x.min), a11y: x.label }))}
          value={stiff == null ? null : String(stiff)}
          onChange={(k) => setStiff(Number(k))}
          onClear={() => setStiff(null)}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
        {night ? <Led state="flag" /> : null}
        <Text style={[type.body, { flex: 1 }]} maxFontSizeMultiplier={2}>A dor me acordou esta noite</Text>
        <Switch value={night} onChange={setNight} label="A dor me acordou esta noite" />
      </View>
      <Key title="Salvar" icon="check" variant={sheet ? 'signal' : 'white'} size={sheet ? 'lg' : 'md'} disabled={pain == null && stiff == null && !night} onPress={save} wide />
      {sheet ? null : trendLine}
      <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-start' }}>
        <Icon name="subdirectory_arrow_right" size={16} color={c.ink2} />
        <Text style={[type.small, { flex: 1 }]}>O coach acompanha isso ao longo das semanas; bons dados para o seu médico também.</Text>
      </View>
    </>
  );

  if (sheet) return <View style={{ gap: 16 }}>{form}</View>;
  return (
    <Module style={{ gap: 16 }}>
      <ModuleHeader title="Costas · check da manhã" />
      {form}
    </Module>
  );
}
