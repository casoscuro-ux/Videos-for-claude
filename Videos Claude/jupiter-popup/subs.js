// Subtitles: short blocks (2–5 words, ≤ 2 lines of ≤ 26 characters), Fredoka, cream with a thick dark-brown outline, low centre.
const COLS = 26;
export function wrap(s) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (t.length > COLS && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
export function buildCaps(words) {
  // clauses end at punctuation; a clause is cut into blocks of at most 5 words that fit two rows
  const CL = []; let cur = [];
  for (const w of words) { cur.push(w); if (/[.,:;]$/.test(w.w)) { CL.push(cur); cur = []; } }
  if (cur.length) CL.push(cur);
  const C = [];
  for (const cl of CL) {
    const n = Math.max(Math.ceil(cl.length / 5), Math.ceil(cl.map(w => w.w).join(' ').length / (COLS * 2)));
    const per = Math.ceil(cl.length / n);
    for (let i = 0; i < cl.length; i += per) { const ch = cl.slice(i, i + per); C.push({ t0: ch[0].s, t1: ch[ch.length - 1].e, text: ch.map(w => w.w).join(' ') }); }
  }
  // hold: at least max(1.2 s, spoken + 0.4 s), never past the next block
  for (let k = 0; k < C.length; k++) {
    const nx = k < C.length - 1 ? C[k + 1].t0 : 1e9;
    C[k].t1 = Math.min(nx, Math.max(C[k].t1 + .4, C[k].t0 + 1.2));
    C[k].rows = wrap(C[k].text);
  }
  return C;
}
export function drawCaps(x, caps, t) {
  const c = caps.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const a = Math.min(1, (t - c.t0) / .08, (c.t1 - t) / .08);
  x.save(); x.globalAlpha = Math.max(0, a); x.font = "600 60px Fredoka"; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const y0 = 1600 - (c.rows.length - 1) * 74;
  c.rows.forEach((r, i) => {
    const y = y0 + i * 74;
    x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 18; x.lineWidth = 14; x.strokeStyle = '#2a1a10'; x.strokeText(r, 540, y);
    x.shadowBlur = 0; x.fillStyle = '#fff6e2'; x.fillText(r, 540, y);
  });
  x.restore();
}
