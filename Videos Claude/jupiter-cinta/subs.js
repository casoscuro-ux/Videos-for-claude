// Closed captions in the CEA-608 manner: monospace white on one black box per row, ≤ 32 characters a row, two rows at most.
// Built from the narration's word timings. In the vertical frame they sit in the black band under the 4:3 picture, so they never cover it.
import { T } from './story.js';

const COLS = 32;
export function wrap(s) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (t.length > COLS && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
export function buildCaps(words) {
  // 1) clauses end at punctuation; a clause longer than two rows is cut into balanced chunks
  const CL = []; let cur = [];
  for (const w of words) { cur.push(w); if (/[.,:;]$/.test(w.w)) { CL.push(cur); cur = []; } }
  if (cur.length) CL.push(cur);
  const P = [];
  for (const cl of CL) {
    const n = Math.ceil(cl.map(w => w.w).join(' ').length / 58);
    const per = Math.ceil(cl.length / n);
    for (let i = 0; i < cl.length; i += per) { const ch = cl.slice(i, i + per); P.push({ t0: ch[0].s, t1: ch[ch.length - 1].e, text: ch.map(w => w.w).join(' ') }); }
  }
  // short clauses join the next one when both fit in two rows and the gap is small
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1];
    if (a.t1 - a.t0 < 1.2 && b.t0 - a.t1 < .5 && wrap(a.text + ' ' + b.text).length <= 2) { a.text += ' ' + b.text; a.t1 = b.t1; P.splice(i + 1, 1); i--; }
  }
  // 2) mark who speaks: the PA, at the start and after each silence
  const C = P.map(p => ({ ...p }));
  const pa = [0, ...C.map((c, i) => i).filter(i => i && C[i].t0 - C[i - 1].t1 > 1.0)];
  pa.forEach(i => { C[i].text = '[MEGAFONÍA] ' + C[i].text; });
  // 3) sound descriptions
  C.push({ t0: T.hush[0], t1: T.tear[0], text: '[SILENCIO]' });
  C.push({ t0: T.tear[0], t1: T.tear[1] + .25, text: '[RUIDO DE CINTA]' });
  C.push({ t0: T.hush2[0], t1: T.hush2[1], text: '[SILENCIO]' });
  C.push({ t0: T.recOff, t1: T.end, text: '[REBOBINADO]' });
  C.sort((a, b) => a.t0 - b.t0);
  // 4) hold: ≥ max(1.8 s, spoken + 0.6 s), never past the next caption
  for (let k = 0; k < C.length; k++) {
    const nx = k < C.length - 1 ? C[k + 1].t0 : T.end;
    C[k].t1 = Math.min(nx, Math.max(C[k].t1 + .6, C[k].t0 + 1.8));
    C[k].rows = wrap(C[k].text);
  }
  return C;
}
// 1080×1920 overlay; the picture spans y ∈ [460, 1270]
export function drawCaps(x, caps, t) {
  const c = caps.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const fs = 44, cw = fs * .6, rh = 60, cx = 540;
  x.font = `600 ${fs}px 'IBM Plex Mono'`; x.textBaseline = 'middle';
  const y0 = 1352;
  c.rows.forEach((r, i) => {
    const y = y0 + i * rh, w = (r.length + 2) * cw, x0 = Math.round(cx - w / 2);
    x.fillStyle = '#000'; x.fillRect(x0, y - rh / 2, w, rh);
    x.fillStyle = '#f2f2f2'; x.fillText(r, x0 + cw, y + 2);
  });
}
