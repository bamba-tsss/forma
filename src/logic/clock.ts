// Countdown text for the workout screen (rest bar, bottom strip, hold timer). Pure, pt-BR.

/** Whole seconds left until `endsAt` (ms timestamp) at `now`, never below 0. Rounds up: 89.2 s left shows 1:30. */
export function secondsLeft(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/** 90 → "1:30", 5 → "0:05", 0 → "0:00". */
export function mmss(s: number): string {
  const t = Math.max(0, Math.round(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

/** Spoken duration for TalkBack: 84 → "1 minuto e 24 segundos", 60 → "1 minuto", 1 → "1 segundo". */
export function spokenDuration(s: number): string {
  const t = Math.max(0, Math.round(s));
  const m = Math.floor(t / 60);
  const r = t % 60;
  const min = m ? `${m} ${m === 1 ? 'minuto' : 'minutos'}` : '';
  const sec = r || !m ? `${r} ${r === 1 ? 'segundo' : 'segundos'}` : '';
  return [min, sec].filter(Boolean).join(' e ');
}

/**
 * The moments a running rest is announced to a screen reader: 30 s, 10 s and the end. Returns the
 * spoken seconds of the last moment passed (`null` above 30 s), so a label built from it only
 * changes at those moments, never every second.
 */
export function announceMark(left: number): 30 | 10 | 0 | null {
  if (left <= 0) return 0;
  if (left <= 10) return 10;
  if (left <= 30) return 30;
  return null;
}

/** Share of `total` seconds already gone (0–1), for a track that fills as time passes. */
export function elapsedShare(left: number, total: number): number {
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, 1 - left / total));
}
