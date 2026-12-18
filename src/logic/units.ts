export const LB = 0.45359237;

export type Unit = 'kg' | 'lb';

/** Weights are stored in kg. Machines that show pounds are displayed in lb. */
export function toDisplay(kg: number | null | undefined, unit: Unit): number | null {
  if (kg == null) return null;
  if (unit === 'lb') return Math.round(kg / LB);
  return Math.round(kg * 100) / 100;
}

export function fromDisplay(value: number, unit: Unit): number {
  return unit === 'lb' ? Math.round(value * LB * 100) / 100 : value;
}

export function fmtWeight(kg: number | null | undefined, unit: Unit): string {
  const v = toDisplay(kg, unit);
  if (v == null || v === 0) return 'PC';
  return `${String(v).replace('.', ',')} ${unit}`; // pt-BR decimal comma (72,5 kg)
}

/** Round a kg weight to the nearest multiple of the exercise's step, in the machine's unit. */
export function roundToStep(kg: number, unit: Unit, stepKg: number): number {
  if (!stepKg) return kg;
  if (unit === 'lb') {
    const stepLb = Math.max(5, Math.round(stepKg / LB / 5) * 5);
    const lb = Math.round(kg / LB / stepLb) * stepLb;
    return Math.round(lb * LB * 100) / 100;
  }
  return Math.round((Math.round(kg / stepKg) * stepKg) * 100) / 100;
}

export function fmtDuration(s: number | null | undefined): string {
  if (!s) return '';
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m}:${String(r).padStart(2, '0')}` : `${m} min`;
}
