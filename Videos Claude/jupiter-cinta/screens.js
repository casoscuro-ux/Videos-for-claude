// 2026: the clip on a phone, then on every screen in the archive. Vertical videos drawn on Canvas2D each frame:
// the corridor with a key flying at the lens, the black box's waveform, a park where keys chase a running man, a melting face (the AI versions).
import * as THREE from 'three';
import { paint } from './world.js';
import { clamp, seg, hash } from '/core/lib.js';

const SW = 216, SH = 432;
function face2d(x, cx, cy, r, o = {}) {   // a brass key whose bow is a face; o.mouth 0..1, o.warp 0..1 (AI melting), o.t
  const w = o.warp || 0, t = o.t || 0, m = o.mouth ?? .7;
  x.save(); x.translate(cx, cy);
  x.fillStyle = '#a86e18'; x.fillRect(-r * .12, r * .9, r * .24, r * 2.2);                 // shaft
  x.fillRect(0, r * 2.6, r * .7, r * .35); x.fillRect(0, r * 2.2, r * .45, r * .25);          // bit
  x.strokeStyle = '#d49a2c'; x.lineWidth = r * .14; x.beginPath(); x.arc(0, -r * 1.25, r * .32, 0, 7); x.stroke();   // loop
  const g = x.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * 1.1);
  g.addColorStop(0, '#fff1b0'); g.addColorStop(.35, '#f0b640'); g.addColorStop(1, '#7a4a0c');
  x.fillStyle = g; x.beginPath();
  for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.283, rr = r * (1 + w * .18 * Math.sin(a * 3 + t * 4)); x.lineTo(Math.cos(a) * rr * .86, Math.sin(a) * rr * 1.05); }
  x.fill();
  x.fillStyle = 'rgba(60,30,0,.55)';
  const eye = (ex, ey, s) => { x.beginPath(); x.ellipse(ex, ey, r * .17 * s, r * .12 * s, 0, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(ex + r * .02, ey, r * .045 * s, 0, 7); x.fill(); x.fillStyle = 'rgba(60,30,0,.55)'; };
  eye(-r * .32 + w * Math.sin(t * 3) * r * .15, -r * .2, 1); eye(r * .32, -r * .2 + w * Math.sin(t * 2.3) * r * .2, 1 + w * .4);
  if (w > .5) eye(0, -r * .55 + Math.sin(t * 5) * r * .05, .7);                              // a third eye: the AI versions
  x.fillStyle = 'rgba(90,50,5,.7)'; x.beginPath(); x.moveTo(0, -r * .15); x.lineTo(-r * .1, r * .15); x.lineTo(r * .1, r * .15); x.fill();
  x.fillStyle = '#1a0a02'; x.beginPath(); x.ellipse(0, r * .5 + w * r * .1 * Math.sin(t * 6), r * .28 * (1 + w * .3), r * (.08 + .26 * m) * (1 + w * .5 * Math.abs(Math.sin(t * 3))), 0, 0, 7); x.fill();
  x.restore();
}
function ui(x, t, likes) {   // a generic vertical-video feed: icons on the right, a progress bar, floating hearts
  const heart = (hx, hy, s, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(hx, hy + s * .3); x.bezierCurveTo(hx - s, hy - s * .4, hx - s * .4, hy - s, hx, hy - s * .35); x.bezierCurveTo(hx + s * .4, hy - s, hx + s, hy - s * .4, hx, hy + s * .3); x.fill(); };
  heart(SW - 22, 230, 14, '#ff2d55');
  x.fillStyle = '#fff'; x.font = '600 11px "IBM Plex Sans"'; x.textAlign = 'center';
  x.fillText(likes, SW - 22, 252);
  x.beginPath(); x.ellipse(SW - 22, 280, 12, 10, 0, 0, 7); x.fill(); x.fillText(String(Math.floor(likes.length * 731 % 90 + 10)) + ' mil', SW - 22, 304);
  x.beginPath(); x.moveTo(SW - 32, 335); x.lineTo(SW - 12, 325); x.lineTo(SW - 32, 315); x.fill();
  for (let k = 0; k < 6; k++) { const p = (t * .7 + k / 6) % 1; heart(SW - 26 + Math.sin(p * 9 + k) * 8, 220 - p * 140, 7, `rgba(255,45,85,${1 - p})`); }
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(8, SH - 10, SW - 16, 3); x.fillStyle = '#fff'; x.fillRect(8, SH - 10, (SW - 16) * ((t * .35) % 1), 3);
  x.textAlign = 'left'; x.font = '600 12px "IBM Plex Sans"'; x.fillText('@odyssey9.caja', 10, SH - 44);
  x.font = '400 11px "IBM Plex Sans"'; x.fillText('#llaves #jupiter #cajanegra', 10, SH - 26);
}
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e3 ? Math.floor(n / 1e3) + ' mil' : String(Math.floor(n));
// the videos
function vCorridor(x, t) {
  x.fillStyle = '#0d150f'; x.fillRect(0, 0, SW, SH);
  x.strokeStyle = '#3b5a44'; x.lineWidth = 2;
  for (const [a, b] of [[0, 0], [SW, 0], [0, SH], [SW, SH]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(SW / 2, SH * .45); x.stroke(); }
  for (let k = 0; k < 5; k++) { const p = ((k / 5) + t * .3) % 1, s = p * p; x.strokeStyle = `rgba(90,130,100,${s})`; x.strokeRect(SW / 2 - SW * s / 2, SH * .45 - SH * .45 * s, SW * s, SH * s); }
  const p = (t % 1.7) / 1.7, r = 8 + 150 * p ** 3;
  face2d(x, SW / 2 + Math.sin(t * 9) * 6 * p, SH * .42, r, { mouth: .4 + .6 * p, t });
  if (p > .9) { x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 0, SW, SH); }
}
function vBlackbox(x, t) {
  x.fillStyle = '#121212'; x.fillRect(0, 0, SW, SH);
  x.save(); x.translate(SW / 2, 150); x.rotate(-.12 + Math.sin(t) * .03);
  x.fillStyle = '#f26a10'; x.fillRect(-70, -50, 140, 100); x.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { x.fillRect(-70, -50 + k * 30, 140, 6); }
  x.fillStyle = '#111'; x.font = '700 13px "IBM Plex Sans Condensed"'; x.textAlign = 'center'; x.fillText('CAJA NEGRA', 0, 6); x.restore();
  x.strokeStyle = '#ff3b30'; x.lineWidth = 2; x.beginPath();
  for (let i = 0; i < SW; i += 2) { const u = i / SW + t * .5, spike = Math.exp(-(((u % 1) - .6) ** 2) * 400) * 60; x.lineTo(i, 300 + (Math.sin(u * 90) * Math.sin(u * 13) * 12 + (hash(Math.floor(u * 200)) - .5) * 14) * (1 + spike / 15)); }
  x.stroke();
  x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(20, 30, 6, 0, 7); x.fill();
}
function vPark(x, t, seed = 0) {   // the AI version: sunny park, a man running, keys with faces flying after him
  const sky = x.createLinearGradient(0, 0, 0, SH * .5); sky.addColorStop(0, '#6fa8e8'); sky.addColorStop(1, '#cfe4f2'); x.fillStyle = sky; x.fillRect(0, 0, SW, SH);
  x.fillStyle = '#3e7a2e'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(k * 45 + 10, SH * .42, 34 + 8 * Math.sin(k * 3 + seed), 0, 7); x.fill(); }
  x.fillStyle = '#6aa83c'; x.fillRect(0, SH * .46, SW, SH); x.fillStyle = '#c9a874'; x.beginPath(); x.moveTo(SW * .35, SH * .46); x.lineTo(SW * .55, SH * .46); x.lineTo(SW * 1.1, SH); x.lineTo(-SW * .1, SH); x.fill();
  const run = t * 9, bx = SW * .62, by = SH * .62 + Math.abs(Math.sin(run)) * 6;
  x.strokeStyle = '#222'; x.lineWidth = 11; x.lineCap = 'round';
  for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(bx, by + 50); x.lineTo(bx + Math.sin(run) * sd * 22, by + 95); x.stroke(); }
  x.strokeStyle = '#f2f2f2'; x.lineWidth = 34; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, by + 45); x.stroke();
  x.lineWidth = 10; x.strokeStyle = '#a5714f'; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(bx, by + 5); x.lineTo(bx - Math.sin(run) * sd * 26, by + 34); x.stroke(); }
  x.fillStyle = '#a5714f'; x.beginPath(); x.arc(bx, by - 22, 17, 0, 7); x.fill(); x.fillStyle = '#300'; x.beginPath(); x.ellipse(bx - 6, by - 16, 5, 7, 0, 0, 7); x.fill();
  for (let k = 0; k < 3; k++) face2d(x, SW * (.12 + k * .17) + Math.sin(t * 3 + k) * 5, SH * (.33 + .04 * Math.sin(t * 4 + k * 2)), 16 + k * 4, { mouth: .8, t: t + k, warp: .2 });
  // AI smear: a band of the picture slides sideways
  const yb = (t * 140 + seed * 50) % SH; x.drawImage(x.canvas, 0, yb, SW, 18, 7 * Math.sin(t * 20), yb, SW, 18);
}
function vMelt(x, t, seed = 0) {
  x.fillStyle = '#1b1410'; x.fillRect(0, 0, SW, SH);
  face2d(x, SW / 2, SH * .4, 70 + 10 * Math.sin(t * 2 + seed), { mouth: .5 + .5 * Math.sin(t * 3), t: t + seed, warp: 1 });
  face2d(x, SW * .25, SH * .72, 26, { mouth: 1, t: t * 1.3 + seed, warp: 1 }); face2d(x, SW * .78, SH * .7, 22, { mouth: 1, t: t * .8, warp: 1 });
}
const VIDEOS = [vCorridor, vPark, vMelt, vBlackbox];

function makeScreen(group, w, h) {
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = paint({ map: tx, color: '#ffffff', emit: 0 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); group.add(mesh);
  return { c, x: c.getContext('2d'), tx, m, mesh };
}
// phone on a box by the east wall; the screens on the shelves along both walls
export function buildScreens(arch) {
  const out = { list: [] };
  const crate = new THREE.Mesh(new THREE.BoxGeometry(.3, .9, .42), paint({ color: '#b39b74' })); crate.position.set(.97, .45, -10.55); arch.add(crate);
  const ph = new THREE.Group(); ph.position.set(.97, .9 + .085, -10.55); ph.rotation.set(0, -Math.PI / 2, 0); ph.rotateX(-.12); arch.add(ph);
  const body = new THREE.Mesh(new THREE.BoxGeometry(.084, .172, .009), paint({ color: '#0b0b0c', shin: 80, spec: .6 })); body.position.z = -.005; ph.add(body);
  out.phone = makeScreen(ph, .076, .162); out.phone.mesh.position.z = .0001;
  const spots = [[.73, .96, -11.9, -1], [.73, 1.4, -12.7, -1], [.73, .52, -13.3, -1], [.73, 1.84, -13.9, -1], [-.73, 1.4, -11.3, 1], [-.73, .96, -11.95, 1], [-.73, 1.84, -10.6, 1], [.73, 1.4, -14.3, -1], [-.73, .52, -10.0, 1], [.73, .96, -13.0, -1]];
  spots.forEach(([x, y, z, d], k) => {
    const g = new THREE.Group(); g.position.set(x, y + .14, z); g.rotation.y = d * (Math.PI / 2 - .75); g.rotateX(-.1); arch.add(g);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(.15, .29, .012), paint({ color: '#0b0b0c', shin: 60, spec: .4 })); fr.position.z = -.007; g.add(fr);
    const s = makeScreen(g, .135, .27); s.on = 42.92 + k * .13; s.v = [1, 2, 0, 1, 2, 1, 0, 2, 1, 2][k]; out.list.push(s);
  });
  return out;
}
// draw the screens at film time t; returns the total glow (for the room light)
export function updateScreens(S, t, T) {
  let glow = 0;
  const p = S.phone, tt = t - T.phone[0];
  if (t < T.phone[0]) { p.m.uniforms.emit.value = 0; p.m.uniforms.color.value.setRGB(.03, .03, .03); }
  else {
    const x = p.x; let likes;
    if (t < T.blackbox) { vCorridor(x, tt); likes = fmt(1200 * Math.exp(tt * 2.6)); }
    else if (t < T.spread) { vBlackbox(x, t - T.blackbox); likes = fmt(2.4e6 + (t - T.blackbox) * 4e5); }
    else {   // doomscroll: the feed swipes up to the next version faster and faster
      const u = t - T.spread, k = Math.floor(u * 1.2 + u * u * .9), f = (u * 1.2 + u * u * .9) % 1, sl = f < .25 ? 1 - ss01(f / .25) : 0;
      x.save(); x.translate(0, -sl * SH); VIDEOS[(k + 1) % 3](x, u + k, k);
      x.translate(0, SH); VIDEOS[(k + 2) % 3](x, u + k + 1, k + 1); x.restore();
      likes = fmt(3e6 + u * 2e6);
    }
    ui(x, tt, likes);
    p.tx.needsUpdate = true; p.m.uniforms.color.value.setRGB(1, 1, 1); p.m.uniforms.emit.value = 1.6 * clamp(tt / .15); glow += 1;
  }
  for (const s of S.list) {
    if (t < s.on) { s.m.uniforms.emit.value = 0; s.m.uniforms.color.value.setRGB(.03, .03, .03); continue; }
    const u = t - s.on;
    if (u < .08) { s.x.fillStyle = '#fff'; s.x.fillRect(0, 0, SW, SH); }
    else VIDEOS[s.v](s.x, u, s.v * 3 + s.on);
    if (t >= T.ai) { s.x.globalAlpha = .5 * seg(t, T.ai, T.ai + 1); vMelt(s.x, u, s.on); s.x.globalAlpha = 1; }
    s.tx.needsUpdate = true; s.m.uniforms.color.value.setRGB(1, 1, 1); s.m.uniforms.emit.value = 1.5; glow += .25;
  }
  return glow;
}
const ss01 = v => v * v * (3 - 2 * v);
