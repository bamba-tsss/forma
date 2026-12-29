// The order of a workout: which set comes next, how long to rest before it, and what is "up next".
// Pure: the workout screen, the bottom strip and the rest notification all read the same answer.
//
// Blocks are the workout's exercises in order. Consecutive blocks with the same `superset` number form
// one group (a bi-set / tri-set), worked as rounds: A1 S1 → A2 S1 → rest → A1 S2 → A2 S2 → rest …
// Each exercise's warm-ups come right before its own first set (A1 W → A1 S1 → A2 W → A2 S1), and
// moving from one exercise to the next inside the same round has no rest (a "hop").

export type SeqSet = { done: boolean };
export type SeqBlock = {
  superset: number | null;
  rest_s: number;
  warm: SeqSet[];
  sets: SeqSet[];
};
export type SetRef = { b: number; i: number; warm: boolean };
export type Next = {
  /** The next set to do, or null when every set of the workout is done. */
  next: SetRef | null;
  /** Seconds to rest before `next`. 0 on a hop inside a superset round. */
  rest_s: number;
  /** True when `next` is the other exercise of the same superset round (no rest). */
  hop: boolean;
  /** True when `next` is in another group: this exercise (or superset) is finished. */
  left: boolean;
};

/** Rest after a warm-up set. */
export const WARMUP_REST_S = 60;

/** Groups of block indexes: a single exercise, or every exercise of one superset in a row. */
export function groups(blocks: SeqBlock[]): number[][] {
  const out: number[][] = [];
  blocks.forEach((b, i) => {
    const last = out[out.length - 1];
    if (last && b.superset != null && blocks[last[0]].superset === b.superset) last.push(i);
    else out.push([i]);
  });
  return out;
}

export function groupOf(blocks: SeqBlock[], b: number): number {
  return groups(blocks).findIndex((g) => g.includes(b));
}

/** Every set of one group in the order it is done. */
export function orderOf(blocks: SeqBlock[], group: number[]): SetRef[] {
  const out: SetRef[] = [];
  const max = Math.max(0, ...group.map((b) => blocks[b].sets.length));
  for (let i = 0; i < max; i++) {
    for (const b of group) {
      if (i === 0) blocks[b].warm.forEach((_, j) => out.push({ b, i: j, warm: true }));
      if (blocks[b].sets[i]) out.push({ b, i, warm: false });
    }
  }
  // An exercise with warm-ups but no working sets still shows its warm-ups.
  if (max === 0) for (const b of group) blocks[b].warm.forEach((_, j) => out.push({ b, i: j, warm: true }));
  return out;
}

export function setAt(blocks: SeqBlock[], r: SetRef): SeqSet | undefined {
  return r.warm ? blocks[r.b]?.warm[r.i] : blocks[r.b]?.sets[r.i];
}

export function firstPending(blocks: SeqBlock[], gi: number): SetRef | null {
  const g = groups(blocks)[gi];
  if (!g) return null;
  return orderOf(blocks, g).find((r) => !setAt(blocks, r)?.done) ?? null;
}

/** The first set to show when a workout opens: the first pending set of the first group that has one. */
export function firstActive(blocks: SeqBlock[]): SetRef | null {
  const G = groups(blocks);
  for (let gi = 0; gi < G.length; gi++) {
    const r = firstPending(blocks, gi);
    if (r) return r;
  }
  return null;
}

/** What comes after `ref` was just ticked done. */
export function nextActive(blocks: SeqBlock[], ref: SetRef): Next {
  const G = groups(blocks);
  const gi = groupOf(blocks, ref.b);
  const after = ref.warm ? WARMUP_REST_S : blocks[ref.b].rest_s;
  const inGroup = gi >= 0 ? orderOf(blocks, G[gi]).find((r) => !setAt(blocks, r)?.done) : undefined;
  if (inGroup) {
    // Hop: same round, other exercise. A warm-up of the next exercise belongs to round 1.
    const hop = !ref.warm && inGroup.b !== ref.b && (inGroup.warm ? ref.i === 0 : inGroup.i === ref.i);
    return { next: inGroup, rest_s: hop ? 0 : after, hop, left: false };
  }
  for (let k = 1; k < G.length; k++) {
    const n = firstPending(blocks, (gi + k) % G.length);
    if (n) return { next: n, rest_s: after, hop: false, left: true };
  }
  return { next: null, rest_s: after, hop: false, left: true };
}

/**
 * Seconds to rest after `ref`, given what comes next (`nextActive`): none on a hop or at the end of the
 * workout, a warm-up's short rest, else the longest rest of the group (the first of a bi-set usually has 0).
 */
export function restAfter(blocks: SeqBlock[], ref: SetRef, n: Next): number {
  if (n.hop || !n.next) return 0;
  if (ref.warm) return WARMUP_REST_S;
  return Math.max(0, ...(groups(blocks)[groupOf(blocks, ref.b)] ?? [ref.b]).map((b) => blocks[b].rest_s));
}

/** The group shown in "A SEGUIR": the next group after `gi` that still has a pending set. */
export function upNext(blocks: SeqBlock[], gi: number): number | null {
  const G = groups(blocks);
  for (let k = 1; k < G.length; k++) {
    const j = (gi + k) % G.length;
    if (firstPending(blocks, j)) return j;
  }
  return null;
}

/** Working sets done / total in one group (warm-ups not counted). */
export function groupCount(blocks: SeqBlock[], group: number[]): [number, number] {
  let done = 0;
  let total = 0;
  for (const b of group) for (const s of blocks[b].sets) { total++; if (s.done) done++; }
  return [done, total];
}

/** 1-based round of a set inside its superset (the set index + 1); warm-ups are round 1. */
export function roundOf(r: SetRef): number {
  return r.warm ? 1 : r.i + 1;
}
