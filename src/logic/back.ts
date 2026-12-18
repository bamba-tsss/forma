import type { BackCheck } from './types';

/** Morning stiffness choices. Minutes are the upper end of each answer; 120 means "over 1 h". */
export const STIFFNESS = [
  { min: 0, label: 'Nenhuma' },
  { min: 15, label: '≤ 15 min' },
  { min: 30, label: '≤ 30 min' },
  { min: 60, label: '≤ 1 h' },
  { min: 120, label: '> 1 h' },
] as const;

export const stiffnessLabel = (m: number | null) => (m == null ? '—' : STIFFNESS.find((s) => s.min === m)?.label ?? `${m} min`);

export type BackTrend = {
  days: number; // checks in the last 7 days
  pain: number | null; // average pain, last 7 days
  prevPain: number | null; // average pain, the 7 days before
  stiffness: number | null; // average stiffness minutes, last 7 days
  nights: number; // nights with pain, last 7 days
  tone: 'good' | 'warn' | 'bad' | 'none';
  text: string;
};

const dayNum = (d: string) => Math.floor(Date.parse(d.slice(0, 10) + 'T12:00:00Z') / 864e5);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/**
 * Last 7 days vs the 7 before. Flags what to watch:
 * pain that wakes you at night, and pain getting worse week over week → see the doctor sooner.
 */
export function backTrend(checks: BackCheck[], today: string): BackTrend {
  const t = dayNum(today);
  const last = checks.filter((c) => t - dayNum(c.date) >= 0 && t - dayNum(c.date) < 7);
  const prev = checks.filter((c) => t - dayNum(c.date) >= 7 && t - dayNum(c.date) < 14);
  const nums = (xs: BackCheck[], k: 'pain' | 'stiffness_min') => xs.map((c) => c[k]).filter((v): v is number => v != null);
  const pain = avg(nums(last, 'pain'));
  const prevPain = avg(nums(prev, 'pain'));
  const stiffness = avg(nums(last, 'stiffness_min'));
  const nights = last.filter((c) => !!c.night_pain).length;
  const base = { days: last.length, pain, prevPain, stiffness, nights };

  if (!last.length) return { ...base, tone: 'none', text: 'Nenhum check da lombar esta semana ainda.' };
  const p = pain == null ? '' : `dor ${pain.toFixed(1)}/10`;
  const s = stiffness == null ? '' : `rigidez ~${Math.round(stiffness)} min`;
  const summary = [p, s].filter(Boolean).join(', ');
  if (nights >= 2) return { ...base, tone: 'bad', text: `A dor na lombar te acordou ${nights} noites esta semana. Avise seu médico.` };
  if (pain != null && prevPain != null && pain - prevPain >= 1) {
    return { ...base, tone: 'bad', text: `Pior que na semana passada (${prevPain.toFixed(1)} → ${pain.toFixed(1)}). Se continuar subindo, vá ao médico antes.` };
  }
  if ((pain ?? 0) >= 5 || (stiffness ?? 0) >= 60) return { ...base, tone: 'warn', text: `7 dias: ${summary}. Pegue leve nos exercícios de hinge.` };
  if (pain != null && prevPain != null && prevPain - pain >= 1) return { ...base, tone: 'good', text: `Melhor que na semana passada: ${summary}.` };
  return { ...base, tone: 'good', text: `7 dias: ${summary}.` };
}
