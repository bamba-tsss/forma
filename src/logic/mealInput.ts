import type { PantryItem } from './types.ts';

/**
 * While a meal is typed: which products at home the last words could mean ("pão" → both breads).
 * Only a shortcut to an exact name: the coach still matches free text against the pantry by itself.
 */

/** Without accents, plural and the usual spelling doubts (muzarela / mussarela / muçarela). */
const stem = (w: string) => {
  const s = w.toLowerCase().replace(/ç/g, 's').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/z/g, 's').replace(/(.)\1/g, '$1');
  return s.length > 3 ? s.replace(/(o|a)es$/, 'ao').replace(/s$/, '') : s;
};

/** Amounts and glue words say nothing about the product. */
const SKIP = new Set(['de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'com', 'sem', 'um', 'uma', 'dois', 'duas', 'três', 'meio', 'meia', 'mais', 'pouco',
  'fatia', 'copo', 'xícara', 'colher', 'grama', 'unidade', 'pedaço', 'porção', 'prato', 'pote', 'lata', 'bola', 'grande', 'pequeno', 'pequena'].map(stem));

/** Where the food being typed starts: after the last comma (not 1,5), line, "+", "e" or "com". */
const SPLIT = /[;+\n]|(?<!\d),|,(?!\d)|\s(?:e|com)\s/giu;

type Word = { stem: string; at: number; end: number };
const words = (s: string, from = 0): Word[] =>
  [...s.slice(from).matchAll(/\p{L}+/gu)].map((m) => ({ stem: stem(m[0]), at: from + m.index, end: from + m.index + m[0].length }))
    .filter((w) => w.stem.length >= 3 && !SKIP.has(w.stem));

const fits = (typed: string, word: string) => word.startsWith(typed) || (typed.length >= 4 && word.includes(typed));

export type MealHint = { item: PantryItem; /** The whole text with the product's name in place. */ text: string };

export function mealHints(text: string, items: PantryItem[], max = 3): MealHint[] {
  let from = 0;
  for (const m of text.matchAll(SPLIT)) from = m.index + m[0].length;
  const typed = words(text, from);
  if (!typed.length) return [];
  const all = text.toLowerCase();
  const seen = new Set<string>();
  const hits = items.flatMap((item) => {
    const name = item.name.toLowerCase();
    if (all.includes(name) || seen.has(name)) return []; // already written, or the same product bought twice
    const own = words(item.name);
    const hit = typed.filter((t) => own.some((o) => fits(t.stem, o.stem)));
    if (!hit.length) return [];
    seen.add(name);
    const put = item.name[0].toLowerCase() + item.name.slice(1);
    // From the first to the last word that matched; an amount written before or after stays.
    return [{ item, n: hit.length, text: `${text.slice(0, hit[0].at)}${put}${text.slice(hit[hit.length - 1].end).trimEnd()}, ` }];
  });
  const best = Math.max(0, ...hits.map((h) => h.n));
  return hits.filter((h) => h.n === best).slice(0, max).map(({ item, text: t }) => ({ item, text: t }));
}

/** The comma a hint leaves for the next food is not part of the meal. */
export const mealText = (text: string) => text.replace(/[\s,]+$/, '').trimStart();
