// LLAVES — Liminal Found Footage. three.js scene (720×540, 4:3) → GTAO + depth of field (autofocus hunting) + bloom → VHS camcorder pass,
// letterboxed at full width into a 1080×1920 frame; closed captions in the band under the picture.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clamp, seg, ss, lerp, hash, vnoise, env } from '/core/lib.js';
import { DUR, T, CHIMES, POS, YAW, PITCH, CAMH, FOV, FOCUS, APER, FEAR, STILL, clock, date, battery, counter } from './story.js';
import { buildWorld, buildProps, updateLights, U, ZEND } from './world.js';
import { makeLegs } from './figures.js';
import { makeKey, makeCopy, makeShards } from './keys3d.js';
import { buildScreens, updateScreens } from './screens.js';
import { VHS } from './vhs.js';
import { drawOSD } from './osd.js';
import { buildCaps, drawCaps } from './subs.js';

const Q = new URLSearchParams(location.search);
const NOSUB = Q.has('nosub');
for (const f of ["700 30px 'IBM Plex Sans Condensed'", "600 30px 'IBM Plex Sans Condensed'", "400 30px 'IBM Plex Sans'", "600 30px 'IBM Plex Sans'", "700 30px 'IBM Plex Sans'", "600 30px 'IBM Plex Mono'"]) await document.fonts.load(f);

const W = 1080, H = 1920, SW = 720, SH = 540, PIC = { y: 460, h: 810 };   // picture box in page pixels
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.85;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0, 0, 0);
const camera = new THREE.PerspectiveCamera(40, 4 / 3, .03, 120); camera.rotation.order = 'YXZ';
const post = makePost(renderer, scene, camera, SW, SH, { ssaa: 1, ao: true, aoRadius: .55, aoThickness: 1.2, aoScale: 1.6, aoAmt: .75 });
post.bloom.strength = .55; post.bloom.radius = .55; post.bloom.threshold = 1.1;
post.vig.uniforms.amt.value = 0; post.vig.uniforms.contrast.value = 0; post.vig.uniforms.sat.value = 1;
post.dof.maxCoc = 14;
const osdCv = document.createElement('canvas'); osdCv.width = SW; osdCv.height = SH;
const osdTex = new THREE.CanvasTexture(osdCv); osdTex.minFilter = osdTex.magFilter = THREE.LinearFilter; osdTex.generateMipmaps = false;
const vhs = new ShaderPass(VHS);
vhs.uniforms.tOSD.value = osdTex; vhs.uniforms.res.value = [W, H]; vhs.uniforms.src.value = [SW, SH]; vhs.uniforms.y0.value = H - PIC.y - PIC.h;
post.composer.addPass(vhs);

const world = buildWorld(scene);
const props = buildProps(scene);
const legs = makeLegs(scene);
const keys = [0, 1, 2, 3, 4].map(() => makeKey(scene));
const copies = [0, 1, 2, 3, 4, 5].map(() => makeCopy(scene));
const shards = makeShards(scene);
const screens = buildScreens(props.arch);

const ov = document.getElementById('ov'), ox = ov.getContext('2d');
const WORDS = await (await fetch('voice/words.json')).json();
const CAPS = buildCaps(WORDS.words);

// —— Gait: phase from distance walked ——
const DT = 1 / 240, NS = Math.ceil(DUR / DT) + 2, DIST = new Float32Array(NS);
for (let k = 1; k < NS; k++) { const a = POS((k - 1) * DT), b = POS(k * DT); DIST[k] = DIST[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
const distAt = t => { const f = clamp(t / DT, 0, NS - 1.001), i = Math.floor(f); return lerp(DIST[i], DIST[i + 1], f - i); };
const speedAt = t => (distAt(t + .15) - distAt(t - .15)) / .3;
const STRIDE = .7;
const ARCH = t => t >= T.tear[0] + .35;

// —— Light: blackouts (the word "llaves", the shots) ——
function gLight(t) {
  let g = 1;
  T.flick.forEach((f, i) => {
    const d = i ? .1 : .12;
    if (t > f - .03 && t < f + d) g = .02;
    else if (t >= f + d && t < f + d + .1) g = Math.min(g, .55 + .45 * seg(t, f + d, f + d + .1));
  });
  // while the copy is in the corridor the tubes stutter and sag
  if (t > T.twist[0] + .1 && t < T.tear[0]) { const s = Math.floor(t * 20); g *= hash(s * .37) < .22 ? .12 : .5 + .25 * hash(s * .91); }
  if (t >= T.turn[0] + .2 && t < T.tear[0]) g = Math.min(g, .3);
  // muzzle flashes: two frames of white, then the eyes are blind
  T.shots.forEach(s => { if (t >= s && t < s + .067) g = 2.3; else if (t >= s + .067 && t < s + .3) g = Math.min(g, .04); });
  if (t >= T.crowd[1] - .35 && t < T.crowd[1]) g = .02;   // the archive goes dark: the copies are gone after it
  return g;
}
const FLASH = t => T.shots.some(s => t >= s && t < s + .067);
function darkMem(t) { let s = 0, w = 0; for (let k = 0; k < 40; k++) { const d = k * .03, e = Math.exp(-d / .45); s += (1 - Math.min(1, gLight(t - d))) * e; w += e; } return s / w; }
// picture glitches: frozen frames (the tape skips) and dropped signal
const STUTTER = [[29.62, 29.82], [30.45, 30.62], [46.62, 46.8]];
const NOSIG = [[6.4, 6.45], [46.55, 46.62], [57.62, 57.7]];
const inW = (t, W) => W.some(([a, b]) => t >= a && t < b);

// —— The presences: what is in the corridor at time t ——
// keys: {x, y, z, yaw, pitch, roll, s, mouth, ph, fly, floor}; copies: {x, z, yaw, head, tilt, roll, ph, amp, mouth, arms, hits}
const HITS = [[.3, .42, .15], [-.34, .17, .19], [.04, .66, .13], [.36, .1, .17], [-.3, -.3, .15]];
const faceTo = (p, cp) => Math.atan2(cp.x - p.x, cp.z - p.z);
function presence(t, cp, arch) {
  const K = [], C = [], fwd = (d, side = 0) => ({ x: cp.bx - Math.sin(cp.yaw) * d + Math.cos(cp.yaw) * side, z: cp.bz - Math.cos(cp.yaw) * d - Math.sin(cp.yaw) * side });
  const keyAt = (o) => { o.yaw = o.yaw ?? faceTo(o, cp); K.push(o); };
  if (!arch) {
    if (t >= T.scuttle[0] && t < T.scuttle[1]) keyAt({ x: lerp(-1.4, 1.4, seg(t, T.scuttle[0], T.scuttle[1])), y: .95, z: -21, ph: t * 22, s: 1, mouth: .5, yaw: -Math.PI / 2 + .5 });
    if (t >= T.jump[0] && t < T.jump[1] + .25) { const p = fwd(.5, .04); keyAt({ x: p.x, y: 1.5, z: p.z, ph: t * 30, s: 1, fly: 1, mouth: 1, pitch: .15 }); }
    if (t >= T.glass && t < T.window[1]) {   // pressed on the porthole from outside, legs splayed on the glass
      const W = props.winAt, k = seg(t, T.glass, T.glass + .12), kn = T.knock.reduce((m, a) => Math.max(m, env(t, a - .06, a + .12, .06, .12)), 0);
      const look = ss(seg(t, T.cara - .2, T.cara + .3));
      keyAt({ x: W.x + .025 + kn * .03 - .02 * (1 - k), y: W.y + .08, z: W.z + .08 + Math.sin(t * 1.3) * .02, yaw: Math.PI / 2 + (1 - look) * .25, pitch: 0, roll: .45 + Math.sin(t * .9) * .05,
        s: .85, mouth: lerp(.25, 1, look) + .1 * Math.sin(t * 7), ph: t * (t > T.unzoom[0] ? 26 : 9), fly: .35, glass: 1 });
    }
    if (t >= T.crew[0] && t < T.tear[0]) {
      const o = { x: .05, z: -15.2, yaw: Math.PI, head: 0, tilt: 0, roll: 0, ph: 0, amp: 0, mouth: .15, arms: 0, hits: [] };
      if (t >= T.voz) { const j = env(t, T.voz, T.voz + 1.4, .05, .4); o.roll = .35 * j; o.tilt = -.1 * j; }
      const tw = ss(seg(t, T.twist[0], T.twist[1])), bt = ss(seg(t, T.bodyTurn[0], T.bodyTurn[1]));
      o.yaw = Math.PI + Math.PI * bt; o.head = Math.PI * tw - Math.PI * bt;
      o.mouth = lerp(.15, .8, ss(seg(t, T.twist[1], T.twist[1] + 1)));
      if (t >= T.bodyTurn[1]) { o.z = lerp(-15.2, -14.6, seg(t, T.bodyTurn[1], T.shots[0])); o.amp = .5; o.ph = t * 6; o.arms = .25; }
      T.shots.forEach((s, i) => { if (t >= s) { o.z = T.shotZ[i] + .4 * seg(t, s + .3, (T.shots[i + 1] ?? T.run[0])); o.hits.push(HITS[i]); o.arms = .4 + i * .1; } });
      if (t >= T.run[0]) { o.z = Math.min(o.z, cp.bz - lerp(2.0, 3.6, seg(t, T.run[0], T.turn[0]))); o.amp = 1; o.ph = t * 11; }
      if (t >= T.turn[0]) { o.z = cp.bz - .82; o.amp = 0; o.arms = .95; o.mouth = 1; o.x = .1; }
      o.yaw = t >= T.bodyTurn[1] ? 0 : o.yaw; if (t >= T.bodyTurn[1]) o.head = Math.sin(t * 13) * .03;
      C.push(o);
    }
    if (t >= T.run[0] + .2 && t < T.turn[1]) {   // the keys fly after the camera at head height, screaming
      [[1.15, -.4, 1.45, 0], [1.7, .42, 1.7, 2], [2.3, -.15, 1.25, 4], [2.9, .5, 1.55, 1]].forEach(([dz, x, y, ph]) => keyAt({
        x: x + Math.sin(t * 6 + ph) * .07, y: y + Math.sin(t * 9 + ph) * .06, z: cp.bz - dz - Math.sin(t * 3 + ph) * .15, ph: t * 30 + ph, s: .95, fly: 1, mouth: .85 + .15 * Math.sin(t * 11 + ph), pitch: .25, roll: Math.sin(t * 5 + ph) * .2 }));
    }
  } else {
    if (t >= T.crowd[0] && t < T.crowd[1]) {   // identical versions: same pose, same phase
      const z0 = t < T.crowdJump ? -21.5 : -18.2;
      [[-.8, 0], [-.27, 0], [.27, 0], [.8, 0], [-.5, -1.6], [.5, -1.6]].forEach(([x, dz]) => C.push({ x, z: z0 + dz, yaw: 0, head: .0, tilt: -.05, roll: .12, mouth: t < T.crowdJump ? .3 : 1, arms: t < T.crowdJump ? 0 : .9 }));
    }
    if (t >= T.climb[0]) {   // the camera is resting on the shelf, facing west
      const k = ss(seg(t, T.climb[0], T.climb[0] + 1.1)), lunge = ss(seg(t, 57.4, 57.75)), p = fwd(lerp(1.0, .3, lunge), lerp(.15, 0, k));
      keyAt({ x: p.x, z: p.z, y: lerp(.75, 1.12, k) + lunge * .06, floor: .985, ph: t * 14, s: .5, mouth: lerp(.4, 1, lunge), fly: lunge, pitch: -.1 });
    }
  }
  return { K, C };
}
// —— Handheld rig ——
const nz = (t, f, s) => vnoise(t * f + s * 17.3) - .5;
function camPose(t) {
  const [x, z] = POS(t); let yaw = YAW(t), pitch = PITCH(t), roll = 0;
  const sp = speedAt(t), amp = clamp(sp / 1.2), ph = distAt(t) / STRIDE * Math.PI, fear = FEAR(t);
  let hold = 1 - env(t, T.hold[0] - .12, T.tear[0] + .05, .12, .05);
  if (STILL(t)) hold = 0;
  const lay = seg(t, T.setDown[0] + .6, T.setDown[1]);   // the hand lets go: shake fades as it is set down
  hold *= 1 - lay;
  let y = 1.56 + CAMH(t);
  y += .03 * amp * (Math.abs(Math.sin(ph)) - .6) * hold;
  const sway = .018 * amp * Math.sin(ph);
  const br = Math.sin(t * Math.PI * 2 * .27);
  pitch += (nz(t, 1.1, 1) * .016 + nz(t, 3.7, 2) * .005 * (1 + 2 * fear) + nz(t, 9.5, 3) * .0024 * fear + br * .006) * hold;
  yaw += (nz(t, .9, 4) * .018 + nz(t, 3.3, 5) * .005 * (1 + 2 * fear) + .011 * amp * Math.sin(ph)) * hold;
  roll = (nz(t, .6, 6) * .035 + .014 * amp * Math.sin(ph) + nz(t, 7, 7) * .003 * fear) * hold + .012 * (1 - lay) + .03 * lay;
  y += br * .006 * hold;
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  return { x: x + rx * sway * hold, y, z: z + rz * sway * hold, yaw, pitch, roll, amp, ph, bx: x, bz: z };
}

// —— What can be read on screen (for readcheck): project a sheet's corners into the picture box ——
const V3 = new THREE.Vector3();
function boxOf(obj, w, h, y) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [a, b] of [[-w / 2, y - h / 2], [w / 2, y - h / 2], [-w / 2, y + h / 2], [w / 2, y + h / 2]]) {
    V3.set(a, b, 0).applyMatrix4(obj.matrixWorld).project(camera);
    if (V3.z > 1) return null;
    const sx = (V3.x + 1) / 2 * W, sy = PIC.y + (1 - V3.y) / 2 * PIC.h;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  if (x0 < 0 || x1 > W || y0 < PIC.y || y1 > PIC.y + PIC.h || (y1 - y0) < PIC.h * .3) return null;   // only when fully in frame and big enough to read
  return { x0, y0, x1, y1 };
}
let curT = 0;
window.TEXTS = t => {
  if (Math.abs(t - curT) > 1e-6) render(t);
  const out = [];
  if (t >= T.title[0] && t < T.title[1]) out.push({ id: 'title', text: 'ODYSSEY 9', x0: 200, y0: PIC.y + 250, x1: 880, y1: PIC.y + 330 });
  if (!ARCH(t)) { const m = props.signM; m.updateMatrixWorld(true); const b = boxOf(m, 1.6, .3, 0); if (b && (b.y1 - b.y0) > 0) out.push({ id: 'sign', text: 'MÓDULO C ÓRBITA DE CALISTO', ...b, pass: true }); }
  return out;
};

// —— Picture ——
function render(t) {
  curT = t;
  let tv = Math.min(t, T.recOff + .02);
  for (const [a, b] of STUTTER) if (tv >= a && tv < b) tv = a + Math.floor((tv - a) * 8) / 8;
  const arch = ARCH(tv);
  world.look(arch); props.ship.visible = !arch; props.arch.visible = arch;
  const cp = camPose(tv);
  camera.position.set(cp.x, cp.y, cp.z); camera.rotation.set(cp.pitch, cp.yaw, cp.roll);
  const hf = FOV(tv) * Math.PI / 180; camera.fov = 2 * Math.atan(Math.tan(hf / 2) / (4 / 3)) * 180 / Math.PI; camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  legs.visible = false;   // never looking down in this film
  const PR = presence(tv, cp, arch);
  keys.forEach((m, i) => { const p = PR.K[i]; if (p) m.pose(p); else m.visible = false; });
  copies.forEach((m, i) => { const p = PR.C[i]; if (p) m.pose(p); else m.visible = false; });
  shards(tv, arch ? [] : T.shots.map((s, i) => ({ t: s, x: .05, y: 1.78, z: T.shotZ[i] + .1, dir: [0, 1] })));
  const glow = arch ? updateScreens(screens, tv, T) : 0;
  if (props.juno) props.juno.rotation.y = tv * .25;
  props.win.material.uniforms.cc.value.set(-40, 2.6, lerp(-24, -15, seg(tv, 11.8, 14.4)));
  // Lights
  const g = gLight(tv);
  updateLights(tv, g, arch);
  U.uSigPos.value.set(arch ? 4.4 : 0.05, arch ? 2.2 : 1.5, arch ? -16.0 : ZEND + .4);
  U.uSigI.value = (arch ? .5 : .45) * (g > .5 ? 1 : .7);
  U.uFogCol.value.setRGB(...(arch ? [.18, .16, .11] : [.13, .17, .12]));
  U.uFogG.value = .35 + .65 * g;
  U.uCamI.value = (arch ? .25 : .45) + .9 * (1 - Math.min(1, g)) + (tv > T.window[0] && tv < T.window[1] ? .3 : 0) + .4 * glow * 0;
  scene.background.copy(U.uFogCol.value).multiplyScalar(U.uFogG.value * .15);
  post.dof.focus = FOCUS(tv); post.dof.aper = APER(tv);
  // VHS
  const u = vhs.uniforms, dm = darkMem(tv);
  const f = Math.floor(t * 30); u.frame.value = f;
  const awb = ss(seg(t, T.rollIn, T.rollIn + 1.6));
  const after = arch ? 1 : 0;
  u.tint.value = [lerp(.8, 1.0, awb) * (1 + .03 * after), lerp(.93, 1.0, awb), lerp(1.4, .95, awb) * (1 + .04 * Math.sin(t * .31)) * (1 - .05 * after)];
  u.expo.value = (1 + .45 * dm) * (0.97 + .03 * Math.sin(t * .47));
  u.gain.value = .032 + .08 * dm + .02 * seg(FOV(tv), 52, 20) + .012 * FEAR(tv);
  let track = 0, roll = 0;
  if (t < T.rollIn + .5) { const k = 1 - seg(t, T.rollIn - .1, T.rollIn + .5); track = k; roll = k * k * .4; }
  track = Math.max(track, env(t, T.tear[0], T.tear[1], .08, .2));
  const chaos = env(t, T.twist[0], T.tear[0], .1, .05) + env(t, T.crowd[0] + 2, T.crowd[1], .2, .1) * .6 + env(t, 57.3, T.recOff, .2, .02);
  if (chaos > 0) { const fr = Math.floor(t * 30); track = Math.max(track, chaos * (.04 + (hash(fr * .13) > .86 ? .35 * hash(fr * .7) : 0))); if (hash(fr * .29) > .93) roll = (hash(fr * .51) - .5) * .06 * chaos; }
  if (FLASH(t)) { u.expo.value *= 1.15; u.gain.value += .05; }
  if (t > T.tear[0] && t < T.tear[1]) roll = (hash(Math.floor(t * 30) * .7) - .5) * .12 * (1 - seg(t, T.tear[1] - .2, T.tear[1]));
  if (t > T.recOff) { const k = seg(t, T.recOff, T.end - .25); track = Math.max(track, .3 + .7 * k); roll = -k * k * 1.6; }   // rewind: the picture rolls back
  u.track.value = track; u.roll.value = roll;
  u.off.value = t < T.rollIn - .25 || t > T.end - .2 || inW(t, NOSIG) ? 1 : 0;
  const rec = t >= T.rollIn && t < T.recOff;
  drawOSD(osdCv, {
    hide: t < T.rollIn - .2 || t > T.end - .2, t, rec,
    clock: clock(t), date: date(t), bat: battery(t), batBlink: battery(t) <= 1, counter: counter(t),
    title: t >= T.title[0] && t < T.title[1] ? ['ODYSSEY 9'] : null, titleN: Math.floor((t - T.title[0]) * 14),
  });
  osdTex.needsUpdate = true;
  U.uTime.value = t;
  post.composer.render();
  ox.clearRect(0, 0, W, H);
  if (!NOSUB) drawCaps(ox, CAPS, t);
}

// —— Events (sound) → events.json ——
const EV = [];
EV.push({ t: 0, type: 'voice' });
CHIMES.forEach((c, i) => EV.push({ t: c, type: 'chime', flat: i > 0 }));
T.flick.forEach(f => EV.push({ t: f - .03, type: 'flick' }));
{ let last = 0; for (let t = 0; t < T.setDown[0]; t += 1 / 120) { const n = Math.floor(distAt(t) / STRIDE); if (n > last) { last = n; EV.push({ t, type: 'step', v: clamp(speedAt(t) / 1.2, .4, 1.1), arch: ARCH(t) }); } } }
EV.push({ t: T.rollIn - .4, type: 'recOn' }, { t: T.recOff, type: 'rewind', d: T.end - T.recOff });
EV.push({ t: T.tear[0], type: 'tear', d: T.tear[1] - T.tear[0] });
EV.push({ t: T.hush[0], type: 'hush', d: T.hush[1] - T.hush[0] }, { t: T.hush2[0], type: 'hush', d: T.hush2[1] - T.hush2[0] });
EV.push({ t: T.zoom[0], type: 'zoom', d: T.zoom[1] - T.zoom[0] }, { t: T.unzoom[0], type: 'zoom', d: T.unzoom[1] - T.unzoom[0] });
for (const a of [10.4, 14.6, 16.5, 17.1, 21.6, 25.6, 31.3, 38.3, 43.6, 51.1, 56.3]) EV.push({ t: a, type: 'af' });
for (const [t, v] of [[6.3, .9], [7.7, .5], [10.2, .6], [20.5, .7], [21.1, .8], [27.0, .8], [34.0, .5], [38.4, .6], [42.9, .6], [48.2, .7], [54.5, .8]]) EV.push({ t, type: 'rustle', v });
EV.push({ t: T.setDown[1] - .12, type: 'setdown' });
EV.push({ t: T.hold[0], type: 'breathHold' });
T.shots.forEach(s => EV.push({ t: s, type: 'shot' }));
EV.push({ t: T.scuttle[0], type: 'scuttle', d: T.scuttle[1] - T.scuttle[0], v: .35 }, { t: T.glass + .1, type: 'scuttle', d: T.unzoom[0] - T.glass, v: .25 }, { t: T.unzoom[0], type: 'scuttle', d: 1.0, v: .8 },
  { t: T.run[0] + .2, type: 'scuttle', d: T.turn[0] - T.run[0], v: .7 }, { t: T.climb[0] + .3, type: 'scuttle', d: 1.5, v: .55 });
EV.push({ t: T.glass, type: 'thud', v: 1 }); T.knock.forEach(a => EV.push({ t: a, type: 'thud', v: .55 }));
EV.push({ t: T.twist[0], type: 'crunch', d: T.twist[1] - T.twist[0] }, { t: T.bodyTurn[0], type: 'crunch', d: .3 });
EV.push({ t: T.phone[0], type: 'blip', v: 1 }, { t: T.blackbox, type: 'blip', v: .6 }); screens.list.forEach(s => EV.push({ t: s.on, type: 'blip', v: .4 }));
for (const [t, v] of [[T.jump[0], 1], [T.glass, 1], [T.cara, .6], [T.twist[0] + .05, 1], [T.look[0] + .15, 1], [T.turn[1] - .08, 1], [T.crowd[0] + .4, .5], [T.crowdJump, .9], [57.42, 1]]) EV.push({ t, type: 'stinger', v });
for (const [a] of NOSIG) EV.push({ t: a, type: 'glitch' });
for (const t of [T.twist[0], T.run[0], T.look[0], T.look[1] + .1, T.turn[0]]) EV.push({ t, type: 'rustle', v: 1 });
EV.push({ t: T.run[0], type: 'run', d: T.turn[0] - T.run[0] });
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.CAPS = CAPS;
window.dbg = { camera, scene, post, vhs, U, keys, copies, props, camPose };
render(0);
window.READY = true;
