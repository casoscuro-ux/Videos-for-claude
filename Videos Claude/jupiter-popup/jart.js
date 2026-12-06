// Paper art for "LLAVES": page spreads (canvases) and cut-out pieces ({c,w,h,ax,ay} items for cutMesh)
import { mulberry, TAU, lerp } from './lib.js';
import { cv, sh, blob, crescent, paperFill, rr, INK, GRAIN } from './paper.js';
import { cut, PPM, star } from './art.js';
import { BW, BD } from './book.js';

const LW = 9, LW2 = 5;
export const PW = 2048, PH = Math.round(2048 * BD / BW);
const gx = xm => (xm / BW + .5) * PW, gz = zm => zm / BD * PH, sy = ym => (1 - ym / BD) * PH;
export const BRASS = '#d9a441', BRASS_S = '#a87322', ORANGE = '#f27a2e';

// ---------- pages ----------
function page(fn, seed) { const c = cv(PW, PH), x = c.getContext('2d'); fn(x, mulberry(seed)); x.save(); x.globalAlpha = .7; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, PW, PH); x.restore(); return c; }
function starDots(x, R, n, col = '#fff6d8', y0 = 0, y1 = PH) {
  for (let i = 0; i < n; i++) { const px = R() * PW, py = y0 + R() * (y1 - y0), r = 2 + R() * 5; x.globalAlpha = .4 + R() * .6; x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
  for (let i = 0; i < n / 12; i++) { const px = R() * PW, py = y0 + R() * (y1 - y0), r = 10 + R() * 10; x.strokeStyle = col; x.lineWidth = 4; x.beginPath(); x.moveTo(px - r, py); x.lineTo(px + r, py); x.moveTo(px, py - r); x.lineTo(px, py + r); x.stroke(); }
}
function dashedEllipse(x, cx, cy, rx, ry, col, w = 6, rot = 0) { x.save(); x.setLineDash([26, 20]); x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.stroke(); x.restore(); }
function bands(x, cx, cy, r, cols, R, swirl = 0) {
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
  const n = cols.length;
  for (let i = 0; i < n; i++) { const y0 = cy - r + (2 * r) * i / n; x.fillStyle = cols[i]; x.beginPath(); x.moveTo(cx - r, y0); for (let k = 0; k <= 24; k++) x.lineTo(cx - r + 2 * r * k / 24, y0 + Math.sin(k * .9 + i) * r * .015); x.lineTo(cx + r, y0 + 2 * r / n + 4); x.lineTo(cx - r, y0 + 2 * r / n + 4); x.fill(); }
  for (let i = 0; i < swirl; i++) { const px = cx + (R() - .5) * 1.6 * r, py = cy + (R() - .5) * 1.6 * r, s = r * (.03 + R() * .06); x.strokeStyle = `rgba(255,255,255,${.25 + R() * .3})`; x.lineWidth = s * .35; x.beginPath(); x.arc(px, py, s, R() * 3, R() * 3 + 4.2); x.stroke(); }
  const g = x.createRadialGradient(cx - r * .3, cy - r * .3, r * .2, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  x.restore(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
}
export function pages() {
  const P = {};
  // spread 0: the recording
  P.sky0 = page((x, R) => {
    paperFill(x, PW, PH, '#1f2c4f', 11, .08);
    for (let i = 1; i < 9; i++) { x.strokeStyle = `rgba(150,190,255,${.32 - i * .03})`; x.lineWidth = 12; x.beginPath(); x.arc(PW / 2, PH * 1.02, i * 150, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); }
    starDots(x, R, 120);
    x.strokeStyle = 'rgba(242,122,46,.5)'; x.lineWidth = 8; x.beginPath();
    for (let i = 0; i <= 200; i++) { const px = i / 200 * PW, a = Math.sin(i * .9) * Math.sin(i * .13) * (60 + 40 * Math.sin(i * .05)); x.lineTo(px, PH * .3 + a); } x.stroke();
  }, 1);
  P.ground0 = page((x, R) => {
    paperFill(x, PW, PH, '#2a3658', 12, .07);
    for (const [cx, cy, r] of [[gx(-.17), gz(.2), 170], [gx(.17), gz(.21), 150]]) { x.strokeStyle = 'rgba(255,240,210,.35)'; x.lineWidth = 8; for (const k of [1, .62, .22]) { x.beginPath(); x.arc(cx, cy, r * k, 0, TAU); x.stroke(); } }
    x.strokeStyle = 'rgba(242,122,46,.55)'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(gx(-.17), gz(.2) - 170); x.bezierCurveTo(gx(-.05), gz(.06), gx(.05), gz(.3), gx(.17), gz(.21) - 150); x.stroke();
    starDots(x, R, 60, '#ffe9c0');
  }, 2);
  // spread 1: space
  P.sky1 = page((x, R) => {
    const g = x.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#0d1530'); g.addColorStop(1, '#1d2b56'); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 6; i++) { const px = R() * PW, py = R() * PH, r = 200 + R() * 300, gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, `rgba(${R() < .5 ? '120,90,200' : '60,120,200'},.22)`); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(px - r, py - r, 2 * r, 2 * r); }
    starDots(x, R, 260);
    dashedEllipse(x, PW * .62, PH * .55, PW * .42, PH * .2, 'rgba(255,220,160,.45)', 6, -.12);
  }, 3);
  P.ground1 = page((x, R) => {
    paperFill(x, PW, PH, '#18244a', 13, .08); starDots(x, R, 140);
    dashedEllipse(x, PW * .5, PH * .45, PW * .45, PH * .28, 'rgba(255,220,160,.4)', 7);
    x.font = 'italic 64px "IM Fell English"'; x.fillStyle = 'rgba(255,226,170,.7)'; x.textAlign = 'center'; x.fillText('Odyssey 9 · 2011', PW * .5, PH * .93);
  }, 4);
  // spread 2: Callisto
  P.sky2 = page((x, R) => {
    const g = x.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#3b3170'); g.addColorStop(1, '#a898d6'); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    starDots(x, R, 90, '#fff6e0', 0, PH * .5);
    bands(x, PW * .78, PH * .26, 360, ['#efe0c4', '#d9a676', '#f3e6cc', '#c98a5a', '#e9d2ae', '#b87a52', '#f1e3c6', '#d6a47a'], R);
    x.fillStyle = '#c0533a'; x.beginPath(); x.ellipse(PW * .72, PH * .34, 60, 34, -.1, 0, TAU); x.fill();
  }, 5);
  P.ground2 = page((x, R) => {
    paperFill(x, PW, PH, '#cdbfe8', 14, .08);
    for (let i = 0; i < 26; i++) { const px = R() * PW, py = R() * PH, r = 30 + R() * 110; x.fillStyle = 'rgba(110,90,170,.22)'; x.beginPath(); x.ellipse(px, py, r, r * .55, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 6; x.beginPath(); x.ellipse(px, py + 4, r, r * .55, 0, .2, Math.PI - .2); x.stroke(); }
    x.strokeStyle = 'rgba(90,70,150,.4)'; x.lineWidth = 5; for (let i = 0; i < 18; i++) { let px = R() * PW, py = R() * PH; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (R() - .5) * 160; py += (R() - .3) * 70; x.lineTo(px, py); } x.stroke(); }
  }, 6);
  // spread 3: Juno at the real Jupiter
  P.sky3 = page((x, R) => {
    paperFill(x, PW, PH, '#0c1631', 15, .06); starDots(x, R, 120);
    // the planet as JunoCam saw it: blue storms over the pole
    const cx = PW * .5, cy = PH * 1.55, r = PH * 1.15;
    bands(x, cx, cy, r, ['#2b4f8f', '#5d86c2', '#c9b48e', '#3a63a3', '#e0cfa7', '#7b98c8', '#b58e66', '#4a72ad'], R, 70);
  }, 7);
  P.ground3 = page((x, R) => {
    paperFill(x, PW, PH, '#142246', 16, .07); starDots(x, R, 100);
    for (const k of [1, .75, .5]) dashedEllipse(x, PW * .5, PH * .4, PW * .46 * k, PH * .3 * k, 'rgba(240,200,110,.55)', 7, -.2);
  }, 8);
  return P;
}

// Cover: navy cloth, gold title, a key in a roundel. Same layout as book.coverCanvases (colour canvas + roughness/metal canvas).
export function coverCanvases() {
  const w = 2048, h = Math.round(2048 * BD / BW), c = cv(w, h), x = c.getContext('2d'), m = cv(w, h), y = m.getContext('2d');
  x.fillStyle = '#1b2a4c'; x.fillRect(0, 0, w, h);
  const R = mulberry(3);
  for (let i = 0; i < h; i += 3) { x.fillStyle = `rgba(0,0,0,${.05 + R() * .07})`; x.fillRect(0, i, w, 1.2); }
  for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(255,255,255,${.02 + R() * .04})`; x.fillRect(i, 0, 1.2, h); }
  y.fillStyle = 'rgb(0,235,0)'; y.fillRect(0, 0, w, h);
  const GOLD = '#e0b456';
  const both = fn => { x.save(); fn(x, GOLD); x.restore(); y.save(); fn(y, 'rgb(0,90,255)'); y.restore(); };
  both((k, col) => { k.strokeStyle = col; k.lineWidth = 10; k.strokeRect(90, 90, w - 180, h - 180); k.lineWidth = 4; k.strokeRect(120, 120, w - 240, h - 240); });
  both((k, col) => { k.fillStyle = col; k.textAlign = 'center'; k.font = '330px "Lilita One"'; k.fillText('LLAVES', w * .62, h * .55); k.font = 'italic 76px "IM Fell English"'; k.fillText('~ una leyenda de papel ~', w * .62, h * .72); });
  both((k, col) => { const cx = w * .2, cy = h * .5; k.strokeStyle = col; k.lineWidth = 16; k.beginPath(); k.arc(cx, cy, 250, 0, TAU); k.stroke(); k.lineWidth = 26; k.beginPath(); k.arc(cx, cy - 90, 70, 0, TAU); k.stroke(); k.beginPath(); k.moveTo(cx, cy - 20); k.lineTo(cx, cy + 170); k.moveTo(cx, cy + 110); k.lineTo(cx + 60, cy + 110); k.moveTo(cx, cy + 160); k.lineTo(cx + 45, cy + 160); k.stroke(); });
  return { c, m };
}

// ---------- pieces ----------
// The orange flight recorder ("caja negra"); the display window is left dark for the flip plate
export function blackBox(wm) {
  return cut(wm, wm * .78, (x, W, H) => {
    const body = () => { x.beginPath(); x.roundRect(W * .04, H * .12, W * .92, H * .84, 40); };
    crescent(x, body, '#c85a1c', 30, -26, ORANGE); body(); sh(x, null, LW);
    // handle and feet
    rr(x, W * .32, 0, W * .36, H * .16, 30); sh(x, null, LW);
    x.fillStyle = '#d9d2c4'; rr(x, W * .38, H * .04, W * .24, H * .07, 14); sh(x, '#d9d2c4', LW2);
    for (const fx of [.14, .78]) { rr(x, W * fx, H * .9, W * .08, H * .1, 8); sh(x, '#3a3a40', LW2); }
    // reflective stripes
    for (const sy0 of [.2, .82]) { x.fillStyle = '#f4f1ea'; x.fillRect(W * .06, H * sy0, W * .88, H * .05); for (let i = 0; i < 14; i++) { x.fillStyle = '#cfcac0'; x.fillRect(W * (.08 + i * .062), H * sy0, W * .025, H * .05); } }
    x.fillStyle = '#2a1e18'; x.font = `700 ${W * .055}px Fredoka`; x.textAlign = 'center'; x.fillText('GRABADOR DE VUELO · NO ABRIR', W / 2, H * .74);
    // display window
    rr(x, W * .22, H * .34, W * .56, H * .3, 18); sh(x, '#14181c', LW2 + 2);
    // speaker grille
    x.fillStyle = '#5a2a10'; for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { x.beginPath(); x.arc(W * (.1 + k * .04), H * (.38 + i * .07), 8, 0, TAU); x.arc(W * (.86 + k * .04), H * (.38 + i * .07), 8, 0, TAU); x.fill(); }
  });
}
export function display(text, wm, hm) {
  return cut(wm, hm, (x, W, H) => {
    rr(x, 0, 0, W, H, 14); sh(x, '#11161a', 0);
    x.fillStyle = 'rgba(255,170,80,.12)'; x.fillRect(8, 8, W - 16, H - 16);
    x.font = `${H * .78}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = '#ffb05a'; x.shadowBlur = 24; x.fillStyle = '#ffd08a'; x.fillText(text, W / 2, H * .55);
  }, { border: 0, ay: .5, pad: 4, grain: false });
}
export function mic(hm) {
  return cut(hm * .45, hm, (x, W, H) => {
    rr(x, W * .2, H * .93, W * .6, H * .07, 12); sh(x, '#3c3f46', LW2);
    x.beginPath(); x.moveTo(W / 2, H * .94); x.lineTo(W / 2, H * .45); x.lineWidth = 22; x.strokeStyle = INK; x.stroke(); x.lineWidth = 12; x.strokeStyle = '#8c929c'; x.stroke();
    const head = () => { x.beginPath(); x.roundRect(W * .2, H * .04, W * .6, H * .42, W * .3); };
    crescent(x, head, '#9aa0a8', 18, 0, '#d8dce2'); head(); sh(x, null, LW);
    x.strokeStyle = 'rgba(60,60,70,.55)'; x.lineWidth = 5; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(W * .24, H * (.04 + i * .055)); x.lineTo(W * .76, H * (.04 + i * .055)); x.stroke(); }
    rr(x, W * .16, H * .24, W * .68, H * .06, 6); sh(x, ORANGE, LW2);
  });
}
export function reel(wm) {
  return cut(wm, wm * .9, (x, W, H) => {
    const body = () => { x.beginPath(); x.roundRect(W * .04, H * .42, W * .92, H * .56, 24); };
    crescent(x, body, '#6c5a48', 20, -18, '#8e7860'); body(); sh(x, null, LW);
    for (const cx of [.3, .7]) { const r = W * .19; x.beginPath(); x.arc(W * cx, H * .3, r, 0, TAU); sh(x, '#3d3a44', LW); x.beginPath(); x.arc(W * cx, H * .3, r * .55, 0, TAU); sh(x, '#9a6a3a', LW2); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; x.beginPath(); x.arc(W * cx + Math.cos(a) * r * .32, H * .3 + Math.sin(a) * r * .32, r * .12, 0, TAU); sh(x, '#3d3a44', 0); } }
    x.beginPath(); x.moveTo(W * .3, H * .3 + W * .19); x.lineTo(W * .5, H * .6); x.lineTo(W * .7, H * .3 + W * .19); x.lineWidth = 6; x.strokeStyle = '#4a3020'; x.stroke();
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(W * (.2 + i * .2), H * .84, W * .04, 0, TAU); sh(x, i === 0 ? '#e8413a' : '#e9e0cc', LW2); }
    rr(x, W * .25, H * .62, W * .5, H * .1, 6); sh(x, '#1d1d22', LW2);
  });
}
export function dish(hm) {
  return cut(hm * .9, hm, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .5, H * .55); x.lineTo(W * .25, H); x.moveTo(W * .5, H * .55); x.lineTo(W * .75, H); x.moveTo(W * .5, H * .55); x.lineTo(W * .5, H); x.lineWidth = 16; x.strokeStyle = INK; x.stroke(); x.lineWidth = 8; x.strokeStyle = '#c7ccd4'; x.stroke();
    const d = () => { x.beginPath(); x.ellipse(W * .5, H * .32, W * .46, H * .26, -.5, 0, TAU); };
    crescent(x, d, '#b9c0ca', -26, 20, '#eef1f4'); d(); sh(x, null, LW);
    x.beginPath(); x.moveTo(W * .5, H * .32); x.lineTo(W * .78, H * .08); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(W * .78, H * .08, 14, 0, TAU); sh(x, ORANGE, LW2);
  });
}
export function planet(rm, cols, seed, spot) {
  return cut(rm * 2, rm * 2, (x, W, H) => {
    const R = mulberry(seed); bands(x, W / 2, H / 2, W * .48, cols, R);
    if (spot) { x.fillStyle = '#c0533a'; x.beginPath(); x.ellipse(W * .62, H * .6, W * .1, W * .055, -.1, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); }
  }, { ay: .5 });
}
export function callisto(rm) {
  return cut(rm * 2, rm * 2, (x, W, H) => {
    const R = mulberry(77), c = () => { x.beginPath(); x.arc(W / 2, H / 2, W * .48, 0, TAU); };
    crescent(x, c, '#7d6fa8', 30, 30, '#b8acd8'); x.save(); c(); x.clip();
    for (let i = 0; i < 40; i++) { const px = R() * W, py = R() * H, r = 8 + R() * 30; x.fillStyle = 'rgba(80,60,130,.35)'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(px - r * .2, py - r * .2, r * .45, 0, TAU); x.fill(); }
    x.restore(); c(); sh(x, null, LW);
  }, { ay: .5 });
}
export function ship(wm) {
  return cut(wm, wm * .42, (x, W, H) => {
    // thruster glow
    const g = x.createRadialGradient(W * .06, H * .55, 0, W * .06, H * .55, W * .12); g.addColorStop(0, 'rgba(255,200,90,1)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, H * .2, W * .2, H * .7);
    const hull = () => { x.beginPath(); x.moveTo(W * .12, H * .3); x.lineTo(W * .74, H * .26); x.quadraticCurveTo(W * .98, H * .4, W * .99, H * .56); x.quadraticCurveTo(W * .96, H * .74, W * .74, H * .82); x.lineTo(W * .12, H * .8); x.closePath(); };
    crescent(x, hull, '#c9ccd4', 0, -24, '#f4f5f7'); hull(); sh(x, null, LW);
    for (const [a, b] of [[.18, .06], [.18, .98]]) { x.beginPath(); x.moveTo(W * .2, H * (a > .5 ? .8 : .3)); x.lineTo(W * .1, H * b); x.lineTo(W * .34, H * (b < .5 ? .28 : .82)); x.closePath(); sh(x, '#c8cdd6', LW2 + 2); }
    x.fillStyle = ORANGE; x.fillRect(W * .14, H * .62, W * .66, H * .07);
    for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(W * (.4 + i * .08), H * .45, H * .055, 0, TAU); sh(x, '#7fc6ff', LW2); }
    rr(x, W * .02, H * .4, W * .1, H * .3, 10); sh(x, '#6d7280', LW2);
    x.font = `700 ${H * .13}px Fredoka`; x.fillStyle = '#2a2f3a'; x.textAlign = 'left'; x.fillText('ODYSSEY 9', W * .18, H * .58);
  }, { ay: 0 });
}
export function rocks(wm, hm, col, shade, seed) {
  return cut(wm, hm, (x, W, H) => {
    const R = mulberry(seed);
    for (let i = 0; i < 4; i++) { const cx = W * (.12 + i * .25 + (R() - .5) * .08), r = H * (.45 + R() * .45); const p = () => blob(x, cx, H - r * .55, r * .8, r * .6, .12, seed * 10 + i); crescent(x, p, shade, 16, -14, col); p(); sh(x, null, LW); }
  });
}
export function ridge(wm, hm, col, shade, seed) {
  return cut(wm, hm, (x, W, H) => {
    const R = mulberry(seed), pts = [[0, H]]; const n = 7;
    for (let i = 0; i <= n; i++) pts.push([W * i / n, H * (i % 2 ? .05 + R() * .3 : .45 + R() * .3)]);
    pts.push([W, H]);
    const p = () => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
    crescent(x, p, shade, 24, 0, col); p(); sh(x, null, LW);
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 7; for (let i = 1; i < n; i += 2) { x.beginPath(); x.moveTo(pts[i + 1][0], pts[i + 1][1] + 10); x.lineTo(pts[i + 1][0] - W * .04, pts[i + 1][1] + H * .25); x.stroke(); }
  });
}
export function crystals(wm, seed) {
  return cut(wm, wm * .7, (x, W, H) => {
    const R = mulberry(seed);
    for (let i = 0; i < 5; i++) { const cx = W * (.12 + i * .19), h = H * (.4 + R() * .55), w = W * .07, a = (R() - .5) * .5; x.save(); x.translate(cx, H); x.rotate(a); const p = () => { x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w, -h * .8); x.lineTo(0, -h); x.lineTo(w, -h * .8); x.lineTo(w, 0); x.closePath(); }; crescent(x, p, '#8fb8e6', 16, 0, '#d4ecff'); p(); sh(x, null, LW2 + 2); x.restore(); }
  });
}
export function lander(wm) {
  return cut(wm, wm * .9, (x, W, H) => {
    for (const [a, b] of [[.3, .08], [.7, .92]]) { x.beginPath(); x.moveTo(W * a, H * .6); x.lineTo(W * b, H * .97); x.lineWidth = 14; x.strokeStyle = INK; x.stroke(); x.lineWidth = 7; x.strokeStyle = '#c9a24a'; x.stroke(); rr(x, W * b - 30, H * .95, 60, 18, 6); sh(x, '#c9a24a', LW2); }
    const body = () => { x.beginPath(); x.moveTo(W * .22, H * .62); x.lineTo(W * .28, H * .3); x.lineTo(W * .72, H * .3); x.lineTo(W * .78, H * .62); x.closePath(); };
    crescent(x, body, '#c9a24a', 20, -16, '#f0d27a'); body(); sh(x, null, LW);
    const top = () => { x.beginPath(); x.moveTo(W * .32, H * .3); x.lineTo(W * .38, H * .06); x.lineTo(W * .62, H * .06); x.lineTo(W * .68, H * .3); x.closePath(); };
    crescent(x, top, '#b9bec8', 16, -12, '#eef0f4'); top(); sh(x, null, LW);
    x.beginPath(); x.arc(W * .5, H * .17, H * .06, 0, TAU); sh(x, '#7fc6ff', LW2);
    x.font = `700 ${H * .12}px Fredoka`; x.textAlign = 'center'; x.fillStyle = '#3a2a24'; x.fillText('O-9', W * .5, H * .52);
  });
}
// The key creature. eyes: 0 closed, 1 open. Its legs are separate pieces (keyLegs).
export function keyArt(hm, eyes, seed, tint = BRASS, shade = BRASS_S) {
  return cut(hm * .62, hm, (x, W, H) => {
    const cx = W / 2, r = W * .42, cy = r + 6;
    // bow: a scalloped ring with a face inside
    const bow = () => { x.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, k = r * (1 + .07 * Math.cos(a * 8)); x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.closePath(); };
    crescent(x, bow, shade, 22, 22, tint); bow(); sh(x, null, LW);
    x.beginPath(); x.arc(cx, cy, r * .66, 0, TAU); sh(x, '#3a2414', LW2);
    // face in the hole
    const ey = cy - r * .12;
    for (const s of [-1, 1]) {
      x.save(); x.translate(cx + s * r * .26, ey);
      if (eyes > .5) { x.beginPath(); x.ellipse(0, 0, r * .15, r * .19, 0, 0, TAU); sh(x, '#fff7d6', LW2); x.beginPath(); x.arc(s * r * .03, r * .03, r * .07, 0, TAU); x.fillStyle = '#e83a2a'; x.fill(); }
      else { x.beginPath(); x.moveTo(-r * .14, 0); x.quadraticCurveTo(0, r * .08, r * .14, 0); x.lineWidth = 8; x.strokeStyle = '#d9a441'; x.stroke(); }
      x.restore();
    }
    x.beginPath(); x.moveTo(cx - r * .28, cy + r * .28); for (let i = 0; i <= 6; i++) x.lineTo(cx - r * .28 + i * r * .093, cy + r * .28 + (i % 2 ? r * .1 : 0)); x.lineWidth = 6; x.strokeStyle = '#fff7d6'; x.stroke();
    // collar + shaft + bit
    const sw = W * .16, sTop = cy + r * .95;
    rr(x, cx - sw * .9, sTop, sw * 1.8, H * .05, 8); sh(x, tint, LW2 + 2);
    const shaft = () => { x.beginPath(); x.rect(cx - sw / 2, sTop + H * .05, sw, H - sTop - H * .05 - 6); };
    crescent(x, shaft, shade, 14, 0, tint); shaft(); sh(x, null, LW);
    const bit = () => { x.beginPath(); x.moveTo(cx + sw / 2, H * .8); x.lineTo(cx + sw / 2 + W * .3, H * .8); x.lineTo(cx + sw / 2 + W * .3, H * .87); x.lineTo(cx + sw / 2 + W * .2, H * .87); x.lineTo(cx + sw / 2 + W * .2, H * .93); x.lineTo(cx + sw / 2 + W * .3, H * .93); x.lineTo(cx + sw / 2 + W * .3, H - 6); x.lineTo(cx + sw / 2, H - 6); x.closePath(); };
    crescent(x, bit, shade, 10, -10, tint); bit(); sh(x, null, LW);
    const R = mulberry(seed); x.fillStyle = 'rgba(90,50,10,.25)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(cx + (R() - .5) * W * .8, R() * H, 3 + R() * 6, 0, TAU); x.fill(); }
  });
}
// Legs for one side of a key: a fan of jointed legs, pivot at the top-left (side 1) or top-right (side -1)
export function keyLegs(hm, side) {
  return cut(hm * .9, hm, (x, W, H) => {
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const y0 = H * (.05 + i * .12), kx = W * (.45 + i * .08), ky = y0 - H * .08, fx = W * (.7 + i * .07), fy = H * (.62 + i * .1);
      const px = s => side > 0 ? s : W - s;
      x.beginPath(); x.moveTo(px(8), y0); x.lineTo(px(kx), ky); x.lineTo(px(fx), Math.min(fy, H - 8)); x.lineWidth = 22; x.strokeStyle = INK; x.stroke(); x.lineWidth = 11; x.strokeStyle = BRASS; x.stroke();
    }
  }, { ax: side > 0 ? 0 : 1, ay: 0, border: 10 });
}
export function astronaut(hm, wave = 0) {
  return cut(hm * .62, hm, (x, W, H) => {
    const cx = W / 2;
    // legs + boots
    for (const s of [-1, 1]) { rr(x, cx + s * W * .14 - W * .1, H * .64, W * .2, H * .3, 30); sh(x, '#eef0f3', LW); rr(x, cx + s * W * .14 - W * .12, H * .9, W * .24, H * .09, 16); sh(x, '#8b8f99', LW); }
    // arms (right arm waves)
    rr(x, cx - W * .46, H * .36, W * .18, H * .3, 30); sh(x, '#eef0f3', LW);
    x.save(); x.translate(cx + W * .36, H * .38); x.rotate(-wave * 2.3); rr(x, -W * .09, 0, W * .18, H * .28, 30); sh(x, '#eef0f3', LW); x.beginPath(); x.arc(0, H * .28, W * .085, 0, TAU); sh(x, '#d7dae0', LW2); x.restore();
    // torso + pack
    const torso = () => { x.beginPath(); x.roundRect(cx - W * .3, H * .32, W * .6, H * .4, 50); };
    crescent(x, torso, '#c9ccd4', 22, -10, '#f6f7f9'); torso(); sh(x, null, LW);
    rr(x, cx - W * .12, H * .44, W * .24, H * .12, 10); sh(x, '#d8dce4', LW2); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx - W * .06 + i * W * .06, H * .5, 9, 0, TAU); x.fillStyle = ['#e8413a', '#ffd23f', '#3fa1ff'][i]; x.fill(); }
    rr(x, cx - W * .3, H * .6, W * .6, H * .05, 8); sh(x, ORANGE, LW2);
    // helmet
    const hel = () => { x.beginPath(); x.arc(cx, H * .19, W * .3, 0, TAU); };
    crescent(x, hel, '#c9ccd4', 18, 14, '#f6f7f9'); hel(); sh(x, null, LW);
    x.beginPath(); x.ellipse(cx, H * .2, W * .21, W * .16, 0, 0, TAU); const g = x.createLinearGradient(0, H * .1, 0, H * .3); g.addColorStop(0, '#ffb35a'); g.addColorStop(1, '#5a2f6a'); sh(x, g, LW2 + 1);
    x.beginPath(); x.ellipse(cx - W * .08, H * .16, W * .06, W * .025, -.4, 0, TAU); x.fillStyle = 'rgba(255,255,255,.75)'; x.fill();
  });
}
// The copy: the astronaut's shape, but its helmet is the key's bow and a seam runs down the middle. half: 'L' | 'R' | 'all'
export function copyArt(hm, half = 'all') {
  const it = astronaut(hm, 0), src = it.c, w = src.width, h = src.height, c = cv(w, h), x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  // brass tint + rivets: something is off
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(217,164,65,.38)'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  const cx = w / 2, hy = it.pad + (h - 2 * it.pad) * .2, hr = (w - 2 * it.pad) * .21;
  x.beginPath(); x.ellipse(cx, hy, hr, hr * .76, 0, 0, TAU); x.fillStyle = '#2a170c'; x.fill();
  for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * hr * .4, hy, hr * .17, 0, TAU); x.fillStyle = '#fff2c4'; x.fill(); x.beginPath(); x.arc(cx + s * hr * .4, hy + 3, hr * .08, 0, TAU); x.fillStyle = '#e83a2a'; x.fill(); }
  x.setLineDash([18, 12]); x.lineWidth = 6; x.strokeStyle = '#7a4a14'; x.beginPath(); x.moveTo(cx, it.pad + 10); x.lineTo(cx, h - it.pad); x.stroke(); x.setLineDash([]);
  if (half !== 'all') { x.globalCompositeOperation = 'destination-in'; x.beginPath(); const R = mulberry(5); x.moveTo(half === 'L' ? 0 : w, 0); x.lineTo(cx, 0); for (let i = 1; i <= 20; i++) x.lineTo(cx + (R() - .5) * 30, h * i / 20); x.lineTo(half === 'L' ? 0 : w, h); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over'; }
  return { ...it, c };
}
// The person trapped inside the copy: small, dark, hands against the inside
export function trapped(hm) {
  return cut(hm * .62, hm, (x, W, H) => {
    rr(x, W * .05, H * .02, W * .9, H * .96, 60); sh(x, '#2a1b33', 0);
    const cx = W / 2;
    x.beginPath(); x.arc(cx, H * .3, W * .2, 0, TAU); sh(x, '#f2d2b0', LW2 + 1);
    for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * W * .07, H * .29, 9, 0, TAU); x.fillStyle = INK; x.fill(); }
    x.beginPath(); x.ellipse(cx, H * .37, W * .04, W * .05, 0, 0, TAU); x.fillStyle = INK; x.fill();
    rr(x, cx - W * .2, H * .48, W * .4, H * .4, 30); sh(x, '#eef0f3', LW2 + 1);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * W * .18, H * .52); x.lineTo(cx + s * W * .36, H * .22); x.lineWidth = 30; x.strokeStyle = INK; x.stroke(); x.lineWidth = 20; x.strokeStyle = '#eef0f3'; x.stroke(); x.beginPath(); x.arc(cx + s * W * .37, H * .19, W * .06, 0, TAU); sh(x, '#f2d2b0', LW2); }
  }, { border: 8 });
}
export function bullet(wm) {
  return cut(wm, wm * .16, (x, W, H) => {
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, H * (.25 + i * .25)); x.lineTo(W * .35, H * (.25 + i * .25)); x.stroke(); }
    const p = () => { x.beginPath(); x.moveTo(W * .4, H * .2); x.lineTo(W * .85, H * .2); x.quadraticCurveTo(W, H * .5, W * .85, H * .8); x.lineTo(W * .4, H * .8); x.closePath(); };
    crescent(x, p, '#d89b1a', 0, -10, '#ffd23f'); p(); sh(x, null, LW2 + 1);
  }, { ay: .5, ax: 1 });
}
// A grey photocopy of a key: toner speckle, a doubled edge
export function photocopyKey(hm, seed) {
  const it = keyArt(hm, 1, seed, '#bdbab4', '#8a8782'), c = it.c, x = c.getContext('2d'), R = mulberry(seed * 7);
  const g = x.getImageData(0, 0, c.width, c.height), d = g.data;
  for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; const v = l > 150 ? 236 : l > 70 ? 150 : 40; d[i] = d[i + 1] = d[i + 2] = v; }
  x.putImageData(g, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(20,20,20,${R() * .6})`; x.fillRect(R() * c.width, R() * c.height, 2 + R() * 5, 2 + R() * 4); }
  x.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 6; i++) x.fillRect(0, R() * c.height, c.width, 3);
  return it;
}
export function juno(wm) {
  return cut(wm, wm * .55, (x, W, H) => {
    const cy = H * .55;
    // three solar wings: left, right and one foreshortened behind
    const wing = (x0, x1, y, h) => { rr(x, Math.min(x0, x1), y - h / 2, Math.abs(x1 - x0), h, 6); sh(x, '#1f3f8a', LW); x.strokeStyle = 'rgba(160,200,255,.6)'; x.lineWidth = 3; const n = 8; for (let i = 1; i < n; i++) { const px = x0 + (x1 - x0) * i / n; x.beginPath(); x.moveTo(px, y - h / 2); x.lineTo(px, y + h / 2); x.stroke(); } x.beginPath(); x.moveTo(Math.min(x0, x1), y); x.lineTo(Math.max(x0, x1), y); x.stroke(); };
    wing(W * .02, W * .38, cy, H * .2); wing(W * .62, W * .98, cy, H * .2); wing(W * .44, W * .56, H * .16, H * .1);
    // magnetometer boom on the end of the right wing
    rr(x, W * .955, cy - H * .06, W * .04, H * .12, 4); sh(x, '#d9d9d9', LW2);
    // hexagonal body
    const hex = () => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; x.lineTo(W * .5 + Math.cos(a) * W * .11, cy + Math.sin(a) * W * .1); } x.closePath(); };
    crescent(x, hex, '#b8902e', 16, -12, '#e6c25a'); hex(); sh(x, null, LW);
    // high-gain antenna on top
    const d = () => { x.beginPath(); x.ellipse(W * .5, cy - W * .1, W * .12, H * .07, 0, 0, TAU); };
    crescent(x, d, '#c9ccd4', 0, 14, '#f6f7f9'); d(); sh(x, null, LW);
    x.beginPath(); x.moveTo(W * .5, cy - W * .1); x.lineTo(W * .5, cy - W * .1 - H * .12); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    // empty: no window, no seat — a small label
    x.font = `700 ${H * .07}px Fredoka`; x.textAlign = 'center'; x.fillStyle = '#3a2a24'; x.fillText('JUNO', W * .5, cy + H * .03);
  });
}
export function signBoard(wm, text) {
  return cut(wm, wm * .55, (x, W, H) => {
    rr(x, W / 2 - 16, H * .4, 32, H * .6, 8); sh(x, '#8d5a31', LW2 + 1);
    const b = () => { x.beginPath(); x.roundRect(W * .03, H * .05, W * .94, H * .42, 20); };
    crescent(x, b, '#d9c38a', 0, 16, '#f6ecc9'); b(); sh(x, null, LW);
    x.font = `${H * .22}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#7a2a18';
    let fs = H * .22; while (x.measureText(text).width > W * .84) { fs -= 4; x.font = `${fs}px "Lilita One"`; } x.fillText(text, W / 2, H * .27);
  });
}
export { star };
