import type { Meal } from './types.ts';

export type Targets = { kcal: number; protein: number };

/** Default daily targets. Editable in Settings. */
export const DEFAULT_TARGETS: Targets = { kcal: 2300, protein: 170 };

/**
 * The goals from Settings: a rest-day and a training-day kcal target (the extra as carbs around the
 * session), and one protein target for every day.
 */
export type Goals = { rest: number; train: number; protein: number };
export const DEFAULT_GOALS: Goals = { rest: 2300, train: 2500, protein: 170 };
/** Settings stored `{ kcal, protein }` before 17 Dec: that kcal is the rest-day target. */
export function readGoals(raw: string | null): Goals {
  if (!raw) return DEFAULT_GOALS;
  const v = JSON.parse(raw);
  const rest = Number(v.rest ?? v.kcal ?? DEFAULT_GOALS.rest);
  return { rest, train: Number(v.train ?? rest + (DEFAULT_GOALS.train - DEFAULT_GOALS.rest)), protein: Number(v.protein ?? DEFAULT_GOALS.protein) };
}
/** A training day = a workout started or logged that day, or "Treino hoje" switched on (no weekday schedule: training follows a rotation). */
export const baseFor = (g: Goals, train: boolean): Targets => ({ kcal: train ? g.train : g.rest, protein: g.protein });

export type Totals = { kcal: number; protein: number; carbs: number; fat: number; meals: number; unknown: number };

export function totals(meals: Pick<Meal, 'kcal' | 'protein_g' | 'carbs_g' | 'fat_g'>[]): Totals {
  const t: Totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, meals: meals.length, unknown: 0 };
  for (const m of meals) {
    if (m.kcal == null) t.unknown++;
    t.kcal += m.kcal ?? 0;
    t.protein += m.protein_g ?? 0;
    t.carbs += m.carbs_g ?? 0;
    t.fat += m.fat_g ?? 0;
  }
  return t;
}

export type Verdict = { tone: 'good' | 'warn' | 'bad' | 'none'; text: string };

/**
 * Day verdict, plain app logic (no Claude): protein is the number that matters,
 * calories are the guard rail. `hour` = local hour now (only today's verdict is "so far").
 */
export function verdict(t: Totals, target: Targets, hour: number | null): Verdict {
  if (!t.meals) return { tone: 'none', text: 'Nada registrado ainda.' };
  if (t.unknown === t.meals) return { tone: 'none', text: 'Aguardando estimativas.' };
  const pLeft = Math.round(target.protein - t.protein);
  const kLeft = Math.round(target.kcal - t.kcal);
  const over = t.kcal > target.kcal * 1.08;
  const dayDone = hour == null || hour >= 21;
  if (over) return { tone: 'bad', text: `Passou ~${-kLeft} kcal.${pLeft > 0 ? ` Ainda faltam ${pLeft} g de proteína.` : ''}` };
  if (pLeft <= 10) return { tone: 'good', text: `Proteína batida.${kLeft > 0 ? ` Sobram ~${kLeft} kcal.` : ' Calorias na meta.'}` };
  if (dayDone) return { tone: 'warn', text: `Faltou proteína: ${pLeft} g abaixo.` };
  // during the day: are we behind on protein for the time?
  const expected = target.protein * Math.min(1, Math.max(0, (hour - 7) / 14));
  if (t.protein < expected - 30) return { tone: 'warn', text: `Faltam ${pLeft} g de proteína, um pouco atrasado. Monte a próxima refeição em cima de proteína.` };
  return { tone: 'good', text: `No caminho. Faltam ${pLeft} g de proteína e ~${Math.max(0, kLeft)} kcal.` };
}

/** Meals eaten more than once recently, most frequent first: one-tap "again" favourites. */
export function favourites<T extends Pick<Meal, 'text' | 'kcal'>>(meals: T[], max = 6): T[] {
  const byText = new Map<string, { n: number; m: T }>();
  for (const m of meals) {
    const k = m.text.trim().toLowerCase();
    if (!k || m.kcal == null) continue;
    const cur = byText.get(k);
    if (cur) cur.n++;
    else byText.set(k, { n: 1, m });
  }
  return [...byText.values()].filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.m);
}

// ---- The week is the unit, not the day ----

/** Totals of one day that has meals logged. */
export type Day = { date: string; kcal: number; protein: number };

/** No day goes below this, pay-back days included (17 Dec; was 2,000). */
export const KCAL_FLOOR = 2300;
/** kcal taken off each pay-back day (17 Dec; was 200–300). */
export const CUT = 200;
/** A day over (or under) the target by this much changes the next days. */
const BIG_DAY = 500;
/** Protein this far under the target is a low day. */
const LOW_PROTEIN = 30;

export const addDays = (date: string, n: number) => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekday = (date: string) => new Date(date + 'T12:00:00Z').getUTCDay();
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
/** 14200 → "14.200" (Hermes on Android doesn't always format pt-BR numbers). */
export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Enough logged to trust the day's protein (a day with only breakfast logged isn't a low-protein day). */
const complete = (d: Day, base: Targets) => d.kcal >= base.kcal * 0.6;

export type DayPlan = {
  /** What the bars, the verdict and the coach use on this date. */
  target: Targets;
  /** The targets from Settings for this kind of day. */
  base: Targets;
  /** Training day (workout logged/started or "Treino hoje" on) or rest day. */
  train: boolean;
  /** "Dia de treino · 2.500 kcal" / "Descanso · 2.300 kcal". */
  label: string;
  /** kcal taken off this date, and the last date of that pay-back. */
  cut: number;
  until: string | null;
  /** The big day being paid back. */
  from: Day | null;
  /** Protein added on this date. */
  bump: number;
  /** One or two short lines for the user (pt-BR), or null on a normal day. */
  why: string | null;
};

export const dayLabel = (train: boolean, kcal: number) => `${train ? 'Dia de treino' : 'Descanso'} · ${thousands(kcal)} kcal`;

/**
 * The target for `date`, from the days before it. `trainDays` = the dates that count as training days.
 * - each day is measured against its own target (rest or training day).
 * - a day over by 500+ kcal takes 200 kcal off each of the next 2–3 days, never below 2,300 kcal
 *   (so in practice only training days pay back); what that doesn't recover is let go.
 *   Two big days don't stack.
 * - a day under by 500+ gives no bonus.
 * - protein under ~140 g adds 20–30 g the next day (two days when it was very low), never the whole gap.
 */
export function dayPlan(goals: Goals, days: Day[], date: string, trainDays: string[] = []): DayPlan {
  const isTrain = (d: string) => trainDays.includes(d);
  const train = isTrain(date);
  const base = baseFor(goals, train);
  const on = (k: number) => days.find((d) => d.date === addDays(date, -k));
  let from: Day | null = null;
  let until: string | null = null;
  for (let k = 1; k <= 3; k++) {
    const d = on(k);
    const over = d ? d.kcal - baseFor(goals, isTrain(d.date)).kcal : 0;
    if (!d || over < BIG_DAY) continue;
    const n = over >= 900 ? 3 : 2;
    if (k > n) continue;
    // the most recent big day decides how long the pay-back runs (the cut per day is the same)
    if (!from || addDays(d.date, n) > until!) {
      from = d;
      until = addDays(d.date, n);
    }
  }
  const kcal = from ? Math.max(Math.min(base.kcal, KCAL_FLOOR), base.kcal - CUT) : base.kcal;
  const cut = base.kcal - kcal;
  if (!cut) {
    from = null;
    until = null;
  }

  let bump = 0;
  let low: Day | null = null;
  const y = on(1);
  const y2 = on(2);
  const lowLine = goals.protein - LOW_PROTEIN;
  const rest = baseFor(goals, false);
  if (y && complete(y, rest) && y.protein < lowLine) {
    bump = Math.min(30, Math.max(20, Math.round((goals.protein - y.protein) / 2 / 5) * 5));
    low = y;
  } else if (y2 && complete(y2, rest) && y2.protein < lowLine - 30 && (!y || y.protein < goals.protein)) {
    bump = 20;
    low = y2;
  }

  const when = (d: Day) => (d.date === addDays(date, -1) ? 'Ontem' : d.date === addDays(date, -2) ? 'Anteontem' : cap(WEEKDAYS[weekday(d.date)]));
  const lines: string[] = [];
  if (cut && from && until) {
    const protein = bump ? '' : ', proteína igual';
    const end = until === date ? 'hoje' : until === addDays(date, 1) ? 'amanhã' : WEEKDAYS[weekday(until)];
    const fromBase = baseFor(goals, isTrain(from.date)).kcal;
    lines.push(`Meta de hoje: ${thousands(kcal)} kcal. ${when(from)} ficou +${thousands(from.kcal - fromBase)}; compensando ${cut} nos dias de treino até ${end}${protein}.`);
  }
  if (bump && low) lines.push(`Proteína de hoje: ${goals.protein + bump} g. ${when(low)} ficou em ${Math.round(low.protein)} g.`);
  return {
    target: { kcal, protein: goals.protein + bump }, base, train, label: dayLabel(train, kcal),
    cut, until, from, bump, why: lines.length ? lines.join('\n') : null,
  };
}

export type Week = {
  monday: string;
  sunday: string;
  /** kcal logged from Monday up to the date, against the week's budget: 7 × the rest-day target, plus the extra of each training day so far. */
  kcal: number;
  budget: number;
  trainDays: number;
  /** Average protein over the logged days among the 7 before the date (null = none logged). */
  proteinAvg: number | null;
  days: number;
};

export function weekSummary(goals: Goals, days: Day[], date: string, trainDays: string[] = []): Week {
  const monday = addDays(date, -((weekday(date) + 6) % 7));
  const kcal = days.filter((d) => d.date >= monday && d.date <= date).reduce((a, d) => a + d.kcal, 0);
  const rest = baseFor(goals, false);
  const past = days.filter((d) => d.date >= addDays(date, -7) && d.date < date && complete(d, rest));
  const trained = new Set(trainDays.filter((d) => d >= monday && d <= date)).size;
  return {
    monday, sunday: addDays(monday, 6), kcal, budget: goals.rest * 7 + (goals.train - goals.rest) * trained, trainDays: trained,
    proteinAvg: past.length ? Math.round(past.reduce((a, d) => a + d.protein, 0) / past.length) : null, days: past.length,
  };
}

export const weekLine = (w: Week) =>
  `Semana: ${thousands(w.kcal)} / ${thousands(w.budget)} kcal${w.proteinAvg != null ? ` · proteína média (${w.days} ${w.days > 1 ? 'dias' : 'dia'}): ${w.proteinAvg} g` : ''}`;

/** The same picture in English, for the coach function (its rules and data are in English). */
export function foodNote(p: DayPlan, w: Week, date: string): string {
  const out = [`Food targets for ${date} (${p.train ? 'a training day: workout logged or planned' : 'a rest day'}): ${p.target.kcal} kcal, ${p.target.protein} g protein (set by the app; use these numbers).`];
  out.push(`The user's normal targets: ${p.train ? `${p.base.kcal} kcal on training days (the extra ~200 kcal as carbs around the session)` : `${p.base.kcal} kcal on rest days`}, protein ${p.base.protein} g every day; no day below ${KCAL_FLOOR} kcal.`);
  if (p.cut && p.from) out.push(`Today is ${p.base.kcal} kcal minus ${p.cut}: ${p.from.date} was a big day, paid back at ${p.cut}/day (training days only, the floor stops it on rest days) until ${p.until}; the rest is let go.`);
  if (p.bump) out.push(`Protein is the normal ${p.base.protein} g plus ${p.bump} g after a low day.`);
  if (!p.cut && !p.bump) out.push('No adjustment today: these are the normal daily targets.');
  out.push(`Week ${w.monday} to ${w.sunday} so far: ${Math.round(w.kcal)} of ${w.budget} kcal budget (7 rest days plus the extra of ${w.trainDays} training day(s) so far).${w.proteinAvg != null ? ` Protein average of the last ${w.days} logged day(s): ${w.proteinAvg} g (goal ${p.base.protein}+).` : ''}`);
  return out.join(' ');
}
