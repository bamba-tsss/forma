import { LB } from './units.ts';

/** Rest after a warm-up set (also the gap before the first working set). */
export const WARMUP_REST_S = 60;

export type WarmupSet = { weight_kg: number | null; reps: number | null; duration_s: number | null; text: string };

/**
 * Reads a routine item's warm-up text ("40 kg x 8", "90 lb x 12", "x 10", "45 s", "5 min") into a set
 * that can be ticked. Pounds become kg (weights are stored in kg). Unknown text stays a reps-less row
 * with the original text, so nothing in the routine is lost.
 */
export function parseWarmup(text: string): WarmupSet {
  const s = text.trim().toLowerCase().replace(',', '.');
  const time = s.match(/^(\d+(?:\.\d+)?)\s*(s|sec|seg|min)\b/);
  if (time && !/[x×]/.test(s)) {
    const n = Number(time[1]);
    return { weight_kg: null, reps: null, duration_s: Math.round(time[2] === 'min' ? n * 60 : n), text };
  }
  const w = s.match(/(\d+(?:\.\d+)?)\s*(kg|lb|lbs)\b/);
  const r = s.match(/[x×]\s*(\d+)/) ?? s.match(/(\d+)\s*reps?\b/);
  const weight_kg = w ? (w[2] === 'kg' ? Number(w[1]) : Math.round(Number(w[1]) * LB * 100) / 100) : null;
  return { weight_kg, reps: r ? Number(r[1]) : null, duration_s: null, text };
}
