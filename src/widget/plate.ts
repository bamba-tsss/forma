import type { WidgetState } from '../logic/widget';
import { c } from '../ui/theme';

const PLAY = 'M-7 -10.5 L11 0 L-7 10.5 Z';
const CHECK = 'M-10 0 L-3 7 L10 -7';
const PLUS = 'M-9 0 H9 M0 -9 V9';

/**
 * Hoje's weight plate as an SVG for the widget: one slot per exercise (ink once done) around the hub key.
 * `w` × `h` is the picture; `cx`, `cy`, `R` place the plate in it, so it can bleed off an edge.
 */
export function plateSvg({ w, h, cx, cy, R, state, slots }: { w: number; h: number; cx: number; cy: number; R: number; state: WidgetState; slots: boolean[] }): string {
  const n = (v: number) => Math.round(v * 100) / 100;
  const hub = R * 0.36;
  const at = (r: number, deg: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`; };
  const sw = R * 0.12;
  const rs = R * 0.7;
  const step = 360 / Math.max(1, slots.length);
  const cap = ((sw / 2 / rs) * 180) / Math.PI;
  const half = Math.max(1, Math.min(step, 60) * 0.36 - cap);
  const arcs = slots.map((done, i) => {
    const mid = (i + 0.5) * step;
    return `<path d="M${at(rs, mid - half)} A${n(rs)} ${n(rs)} 0 0 1 ${at(rs, mid + half)}" fill="none" stroke="${done ? c.ink : c.seam}" stroke-width="${n(sw)}" stroke-linecap="round"/>`;
  }).join('');
  const [a, b, d] = state === 'done' ? ['#5AC285', '#1FA463', '#048D52'] : state === 'idle' ? ['#FFFFFF', '#F7F7F5', '#E6E6E2'] : ['#FF8E5C', '#FF5A1F', '#E04B12'];
  const icon = state === 'done'
    ? `<path d="${CHECK}" fill="none" stroke="${c.ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
    : state === 'idle'
      ? `<path d="${PLUS}" fill="none" stroke="${c.ink}" stroke-width="2.6" stroke-linecap="round"/>`
      : `<path d="${PLAY}" fill="${c.ink}" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round"/>`;
  const grad = (id: string, r: number, s1: string, s2: string, s3: string, mid: number) =>
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(cx - r * 0.32)}" cy="${n(cy - r * 0.44)}" r="${n(r * 1.6)}"><stop offset="0" stop-color="${s1}"/><stop offset="${mid}" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/></radialGradient>`;
  const shade = (id: string, y: number, r: number, from: number, alpha: number) =>
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(cy + y)}" r="${n(r)}"><stop offset="${from}" stop-color="#141416" stop-opacity="${alpha}"/><stop offset="1" stop-color="#141416" stop-opacity="0"/></radialGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${n(w)} ${n(h)}"><defs>`
    + grad('plate', R, '#FFFFFF', '#F7F7F5', '#E6E6E2', 0.38) + grad('knob', hub, a, b, d, 0.52)
    + shade('drop', R * 0.09, R * 1.06, 0.84, 0.2) + shade('under', hub * 0.12, hub * 1.18, 0.7, 0.34) + '</defs>'
    + `<circle cx="${n(cx)}" cy="${n(cy + R * 0.09)}" r="${n(R * 1.06)}" fill="url(#drop)"/>`
    + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" fill="url(#plate)"/>`
    + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 0.88)}" fill="none" stroke="${c.seam}" stroke-width="1"/>`
    + arcs
    + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(hub * 1.24)}" fill="${c.well}"/>`
    + `<circle cx="${n(cx)}" cy="${n(cy + hub * 0.12)}" r="${n(hub * 1.18)}" fill="url(#under)"/>`
    + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(hub)}" fill="url(#knob)"/>`
    + `<g transform="translate(${n(cx)} ${n(cy)}) scale(${n(hub / 30)})">${icon}</g></svg>`;
}
