import type { PantryItem } from './types.ts';

/**
 * The pantry: what the receipts say is at home. Always approximate ("more or less").
 * This file is copied into the coach function (scripts/sync_logic.sh): no React Native imports here.
 */

/** Older purchases are left out of what the coach sees: nobody knows any more. */
export const PANTRY_DAYS = 90;

const day = (iso: string) => Date.parse(iso.slice(0, 10) + 'T12:00:00Z') / 864e5;

/** What was at home on `date`: not finished, bought by then and not too long ago. */
export function inStock<T extends PantryItem>(items: T[], date: string): T[] {
  return items.filter((i) => !i.deleted && i.left_pct > 0 && day(i.bought_on) <= day(date) && day(date) - day(i.bought_on) <= PANTRY_DAYS);
}

export const LEVELS = [
  { pct: 100, label: 'Cheio' },
  { pct: 50, label: 'Metade' },
  { pct: 20, label: 'Pouco' },
  { pct: 0, label: 'Acabou' },
] as const;

/** The closest of the four levels; only a real 0 is "Acabou". */
export function level(pct: number): (typeof LEVELS)[number] {
  if (pct <= 0) return LEVELS[3];
  return pct > 75 ? LEVELS[0] : pct > 35 ? LEVELS[1] : LEVELS[2];
}

/** The pantry in English for the coach's prompt. */
export function pantryNote(items: PantryItem[], date: string, withIds = false): string {
  const list = inStock(items, date);
  if (!list.length) return '';
  const lines = list.map((i) => {
    const per = i.kcal_100 != null ? ` | per 100 g/ml: ${i.kcal_100} kcal, ${i.protein_100 ?? '?'} P, ${i.carbs_100 ?? '?'} C, ${i.fat_100 ?? '?'} F` : '';
    return `- ${withIds ? i.id + ' | ' : ''}${i.name}${i.amount ? ` (bought ${i.amount})` : ''} | ~${i.left_pct}% left | bought ${i.bought_on.slice(0, 10)}${per}`;
  });
  return `## Food at home (from supermarket receipts; amounts left are rough guesses)\n${lines.join('\n')}`;
}

/** What a meal took from the pantry. The model can only lower a level, and only of items it was shown. */
export function applyUse(items: PantryItem[], used: { id: string; left_pct: number }[]): { id: string; left_pct: number }[] {
  const out = new Map<string, number>();
  for (const u of used) {
    const item = items.find((i) => i.id === u.id);
    if (!item || !Number.isFinite(u.left_pct)) continue;
    const left = Math.max(0, Math.round(u.left_pct));
    if (left < (out.get(u.id) ?? item.left_pct)) out.set(u.id, left);
  }
  return [...out].map(([id, left_pct]) => ({ id, left_pct }));
}

/** The same receipt photographed twice adds nothing the second time. */
export function notYetSaved<T extends { receipt_text: string }>(read: T[], boughtOn: string, saved: PantryItem[]): T[] {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const known = new Set(saved.filter((i) => !i.deleted && i.bought_on.slice(0, 10) === boughtOn).map((i) => norm(i.receipt_text)));
  return read.filter((i) => !known.has(norm(i.receipt_text)));
}
