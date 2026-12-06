// Procedural textures (Canvas2D), deterministic: ship wall panels, linoleum, ceiling, light panels, notices, bulkhead sign,
// the porthole (Jupiter), archive partitions, cardboard boxes, the Juno box label.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
function grain(x, w, h, n, a, R, cols) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = cols[Math.floor(R() * cols.length)]; x.globalAlpha = a * (0.3 + R() * 0.7);
    const s = 1 + R() * 2; x.fillRect(R() * w, R() * h, s, s);
  }
  x.globalAlpha = 1;
}

// Ship wall: institutional green laminate panels, 1.2 m wide × 1.2 m high per texture; seams, rivets, a darker kick band is in the shader
export function shipWall() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(11);
  x.fillStyle = '#a9b8a0'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 2) { x.fillStyle = `rgba(60,80,60,${0.02 + 0.02 * Math.sin(i * 0.03) ** 2})`; x.fillRect(0, i, S, 2); }
  grain(x, S, S, 22000, 0.07, R, ['#7f8f78', '#d2dccb', '#66745f']);
  // panel seams (one vertical, one horizontal per texture) with a highlight line
  x.fillStyle = 'rgba(40,52,40,.65)'; x.fillRect(0, 0, 4, S); x.fillRect(0, 0, S, 4);
  x.fillStyle = 'rgba(235,245,230,.35)'; x.fillRect(4, 0, 2, S); x.fillRect(0, 4, S, 2);
  // rivets along the seams
  for (let k = 0; k < 8; k++) for (const [px, py] of [[14, 32 + k * 64], [32 + k * 64, 14]]) {
    x.fillStyle = 'rgba(40,50,40,.5)'; x.beginPath(); x.arc(px + 1, py + 1, 4, 0, 7); x.fill();
    x.fillStyle = '#c3cfbd'; x.beginPath(); x.arc(px, py, 3.4, 0, 7); x.fill();
  }
  return tex(c);
}
// Archive partition: beige fabric panel with an aluminium edge
export function partition() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(12);
  x.fillStyle = '#b9ab8a'; x.fillRect(0, 0, S, S);
  grain(x, S, S, 60000, 0.12, R, ['#9b8d6c', '#cfc2a2', '#8a7c5c']);
  for (let j = 0; j < S; j += 3) { x.fillStyle = `rgba(80,70,50,${0.03 + R() * 0.03})`; x.fillRect(0, j, S, 1); }
  x.fillStyle = '#8f8d84'; x.fillRect(0, 0, 10, S); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(2, 0, 2, S);
  return tex(c);
}
// Linoleum tiles (ship): 0.6 m squares, two tones of the same green-grey family
export function lino() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(23);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#8e8f74' : '#82846b'; x.fillRect(i * 256, j * 256, 256, 256); }
  grain(x, S, S, 60000, 0.16, R, ['#6c6d55', '#a6a78b', '#77785f']);
  for (let k = 0; k < 40; k++) { x.strokeStyle = `rgba(230,230,210,${0.05 + R() * 0.06})`; x.lineWidth = 1 + R() * 3; x.beginPath(); const a = R() * S, b = R() * S; x.moveTo(a, b); x.bezierCurveTo(a + 30, b + 40 * R(), a + 60, b - 20, a + 90 * R(), b + 60 * R()); x.stroke(); }
  x.fillStyle = 'rgba(40,40,30,.5)'; x.fillRect(0, 0, S, 2); x.fillRect(0, 0, 2, S); x.fillRect(0, 256, S, 2); x.fillRect(256, 0, 2, S);
  return tex(c);
}
// Archive carpet tiles: grey-brown, low pile
export function carpet() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(24);
  x.fillStyle = '#7d7462'; x.fillRect(0, 0, S, S);
  grain(x, S, S, 90000, 0.22, R, ['#665e4e', '#958b76', '#70685a', '#5a5346']);
  for (let j = 0; j < S; j += 3) { x.fillStyle = `rgba(50,45,35,${0.05 + R() * 0.05})`; x.fillRect(0, j, S, 1); }
  return tex(c);
}
export function ceiling() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(31);
  x.fillStyle = '#d9d6c4'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(110,105,80,${0.18 + R() * 0.3})`; x.fillRect(R() * S, R() * S, 1 + R() * 2.5, 1 + R() * 1.2); }
  grain(x, S, S, 20000, 0.1, R, ['#a7a48f', '#eeebd8']);
  x.fillStyle = '#e6e3d4';
  x.fillRect(0, 0, S, 5); x.fillRect(0, S - 5, S, 5); x.fillRect(0, 0, 5, S); x.fillRect(S - 5, 0, 5, S); x.fillRect(S / 2 - 5, 0, 10, S);
  x.fillStyle = 'rgba(70,65,45,.6)';
  x.fillRect(0, 5, S, 1); x.fillRect(0, S - 6, S, 1); x.fillRect(5, 0, 1, S); x.fillRect(S - 6, 0, 1, S); x.fillRect(S / 2 - 6, 0, 1, S); x.fillRect(S / 2 + 5, 0, 1, S);
  return tex(c);
}
export function troffer() {
  const W = 128, H = 256, c = cv(W, H), x = c.getContext('2d'), R = mulberry(41);
  x.fillStyle = '#9a9786'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fbfaf0'; x.fillRect(7, 7, W - 14, H - 14);
  for (let i = 7; i < W - 7; i += 4) { x.fillStyle = 'rgba(180,180,160,.25)'; x.fillRect(i, 7, 1, H - 14); }
  for (let j = 7; j < H - 7; j += 4) { x.fillStyle = 'rgba(180,180,160,.25)'; x.fillRect(7, j, W - 14, 1); }
  const g1 = x.createLinearGradient(7, 0, W - 7, 0);
  g1.addColorStop(0, 'rgba(255,255,255,0)'); g1.addColorStop(.3, 'rgba(255,255,255,.5)'); g1.addColorStop(.36, 'rgba(255,255,255,0)');
  g1.addColorStop(.64, 'rgba(255,255,255,0)'); g1.addColorStop(.7, 'rgba(255,255,255,.5)'); g1.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g1; x.fillRect(7, 7, W - 14, H - 14);
  for (let i = 0; i < 3; i++) { x.fillStyle = 'rgba(60,55,40,.35)'; x.beginPath(); x.ellipse(15 + R() * (W - 30), 20 + R() * (H - 40), 2 + R() * 3, 1 + R() * 2, R() * 3, 0, 7); x.fill(); }
  return tex(c, { repeat: false });
}

// —— Printed matter ——
function wrap(x, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
// Notice sheet 0.34 × 0.46 m at 3 px/mm. spec = { head: [left, right], title: [lines], rules: [..], body: [..], stamp, foot, seed, age }
export function notice(spec) {
  const W = 1020, H = 1380, c = cv(W, H), x = c.getContext('2d'), R = mulberry(spec.seed || 5), age = spec.age ?? .6;
  x.fillStyle = age > .5 ? '#ece4c6' : '#f2eedd'; x.fillRect(0, 0, W, H);
  const eg = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, `rgba(150,120,50,${0.18 + age * 0.2})`);
  x.fillStyle = eg; x.fillRect(0, 0, W, H);
  grain(x, W, H, 30000, 0.06, R, ['#8c7c55', '#fff9e6']);
  const ink = '#1d1b17', M = 80; x.fillStyle = ink; x.textBaseline = 'alphabetic';
  x.font = "700 30px 'IBM Plex Sans Condensed'"; x.fillText(spec.head[0], M, 118);
  x.fillText(spec.head[1], W - M - x.measureText(spec.head[1]).width, 118);
  x.fillRect(M, 136, W - 2 * M, 5);
  let y = 250;
  x.font = "700 96px 'IBM Plex Sans Condensed'";
  for (const ln of spec.title) { x.fillText(ln, M, y); y += 96; }
  y += 10; x.fillRect(M, y - 40, W - 2 * M, 3); y += 60;
  if (spec.rules) spec.rules.forEach((r, i) => {
    x.font = "700 56px 'IBM Plex Sans'"; x.fillText(`${i + 1}.`, M, y);
    x.font = "600 56px 'IBM Plex Sans'";
    for (const ln of wrap(x, r, W - 2 * M - 80)) { x.fillText(ln, M + 80, y); y += 70; }
    y += 40;
  });
  if (spec.body) { x.font = "600 60px 'IBM Plex Sans'"; for (const p of spec.body) { for (const ln of wrap(x, p, W - 2 * M)) { x.fillText(ln, M, y); y += 76; } y += 30; } }
  if (spec.stamp) {   // a rubber stamp, slightly rotated, the one word that changes between copies
    x.save(); x.translate(W / 2, y + 120); x.rotate(-0.06 + (R() - .5) * .06);
    x.font = "700 150px 'IBM Plex Sans Condensed'"; const sw = x.measureText(spec.stamp).width;
    x.strokeStyle = 'rgba(40,36,30,.85)'; x.lineWidth = 12; x.strokeRect(-sw / 2 - 40, -140, sw + 80, 180);
    x.fillStyle = 'rgba(40,36,30,.88)'; x.textAlign = 'center'; x.fillText(spec.stamp, 0, 0); x.restore();
  }
  if (spec.foot) { x.fillStyle = ink; x.fillRect(M, H - 170, W - 2 * M, 2); x.font = "400 36px 'IBM Plex Sans'"; x.fillStyle = '#3a362d'; spec.foot.forEach((f, i) => x.fillText(f, M, H - 112 + i * 44)); }
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(30,30,30,${R() * 0.25})`; x.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 2); }
  x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, H * 0.52, W, 3); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, H * 0.52 + 3, W, 2);
  return tex(c, { repeat: false, aniso: 16 });
}
// Stencilled bulkhead sign (white on dark green), 1.6 × 0.3 m
export function bulkSign(l1, l2) {
  const W = 1600, H = 300, c = cv(W, H), x = c.getContext('2d'), R = mulberry(61);
  x.fillStyle = '#2f3b31'; x.fillRect(0, 0, W, H);
  grain(x, W, H, 20000, .12, R, ['#1d261f', '#4b5a4d']);
  x.fillStyle = '#e9ecdf'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = "700 132px 'IBM Plex Sans Condensed'"; x.fillText(l1, W / 2, 112);
  x.font = "600 64px 'IBM Plex Sans Condensed'"; x.fillText(l2, W / 2, 232);
  x.strokeStyle = 'rgba(233,236,223,.8)'; x.lineWidth = 6; x.strokeRect(14, 14, W - 28, H - 28);
  return tex(c, { repeat: false, aniso: 16 });
}
// Porthole view: Jupiter, banded, seen through thick glass (alpha unused)
export function jupiter() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(71);
  x.fillStyle = '#050403'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,240,210,${R() * .5})`; x.fillRect(R() * S, R() * S, 1.5, 1.5); }
  x.save(); x.beginPath(); x.arc(S * .58, S * .56, S * .36, 0, 7); x.clip();
  const bands = ['#f3c27a', '#d98c3e', '#f6d398', '#c06a2a', '#efb66a', '#d4823a', '#f7d9a4', '#b86028', '#eaa95c'];
  const y0 = S * .2, h = S * .72 / bands.length;
  bands.forEach((b, i) => { x.fillStyle = b; x.fillRect(0, y0 + i * h, S, h + 1); });
  for (let k = 0; k < 140; k++) { x.strokeStyle = `rgba(${R() < .5 ? '120,50,20' : '255,230,180'},${.08 + R() * .1})`; x.lineWidth = 1 + R() * 3; const yy = y0 + R() * S * .72; x.beginPath(); x.moveTo(0, yy); for (let u = 0; u <= S; u += 32) x.lineTo(u, yy + Math.sin(u * .02 + k) * 3); x.stroke(); }
  x.fillStyle = '#a5401c'; x.beginPath(); x.ellipse(S * .66, S * .66, 26, 14, 0, 0, 7); x.fill();
  const sh = x.createRadialGradient(S * .44, S * .42, S * .1, S * .58, S * .56, S * .38); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.75)');
  x.fillStyle = sh; x.fillRect(0, 0, S, S); x.restore();
  return tex(c, { repeat: false });
}
// Cardboard archive box (all faces); a handwritten-ish label block, a hand hole
export function box(seed) {
  const W = 256, H = 192, c = cv(W, H), x = c.getContext('2d'), R = mulberry(seed);
  x.fillStyle = '#c2a979'; x.fillRect(0, 0, W, H);
  grain(x, W, H, 6000, .18, R, ['#a38b5e', '#d8c095', '#8f784e']);
  x.fillStyle = '#efe8d4'; x.fillRect(40, 40, 120, 70);
  x.strokeStyle = 'rgba(40,36,30,.7)'; x.lineWidth = 3;
  for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(50, 60 + k * 18); x.lineTo(60 + 80 * R(), 60 + k * 18 + (R() - .5) * 3); x.stroke(); }
  x.fillStyle = 'rgba(40,30,20,.75)'; x.beginPath(); x.ellipse(205, 70, 22, 10, 0, 0, 7); x.fill();
  return tex(c, { repeat: false });
}
// The one box that matters: label front, 0.42 × 0.3 m
export function junoBox() {
  const W = 1260, H = 900, c = cv(W, H), x = c.getContext('2d'), R = mulberry(81);
  x.fillStyle = '#c2a979'; x.fillRect(0, 0, W, H);
  grain(x, W, H, 40000, .18, R, ['#a38b5e', '#d8c095', '#8f784e']);
  x.fillStyle = '#f1ead6'; x.fillRect(110, 110, W - 220, H - 300);
  x.fillStyle = '#1d1b17'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = "700 200px 'IBM Plex Sans Condensed'"; x.fillText('JUNO', W / 2, 330);
  x.font = "600 76px 'IBM Plex Sans Condensed'"; x.fillText('LANZAMIENTO 05.08.2011', W / 2, 450);
  x.font = "700 92px 'IBM Plex Sans Condensed'"; x.fillText('SIN TRIPULACIÓN', W / 2, 580);
  x.fillStyle = 'rgba(40,30,20,.75)'; x.beginPath(); x.ellipse(W / 2, 760, 90, 34, 0, 0, 7); x.fill();
  return tex(c, { repeat: false, aniso: 16 });
}

// Juno's solar cells: dark blue cells in a grid with silver gaps
export function solar() {
  const c = cv(256, 64), x = c.getContext('2d');
  x.fillStyle = '#b8bcc0'; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 3 ? '#1b2a4a' : '#22355a'; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
  return tex(c, { repeat: false });
}
