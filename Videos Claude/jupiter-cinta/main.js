// LLAVES — Liminal Found Footage. three.js scene (720×540, 4:3) → GTAO + depth of field (autofocus hunting) + bloom → VHS camcorder pass,
// letterboxed at full width into a 1080×1920 frame; closed captions in the band under the picture.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clamp, seg, ss, lerp, hash, vnoise, env } from '/core/lib.js';
import { DUR, T, CHIMES, POS, YAW, PITCH, CAMH, FOV, FOCUS, APER, FEAR, STILL, clock, date, battery, counter } from './story.js';
import { buildWorld, buildProps, updateLights, U, ZEND } from './world.js';
import { makeLegs, makeThing } from './figures.js';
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
const thing = makeThing(scene); thing.visible = false;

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
  return g;
}
function darkMem(t) { let s = 0, w = 0; for (let k = 0; k < 40; k++) { const d = k * .03, e = Math.exp(-d / .45); s += (1 - gLight(t - d)) * e; w += e; } return s / w; }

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
const SHEET_TEXT = {
  proc: 'PROCEDIMIENTO NOCTURNO 1. Si oye su voz desde el fondo, no conteste. 2. Somos seis. Si cuenta siete, no dispare.',
  A: 'ODYSSEY 9 Sin registros. NO EXISTE', B: '«CAJA NEGRA» Las grabaciones publicadas son: FALSAS',
};
window.TEXTS = t => {
  if (Math.abs(t - curT) > 1e-6) render(t);
  const out = [];
  if (t >= T.title[0] && t < T.title[1]) out.push({ id: 'title', text: 'ODYSSEY 9', x0: 200, y0: PIC.y + 250, x1: 880, y1: PIC.y + 330 });
  const live = ARCH(t) ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['proc'];
  for (const k of live) {
    const s = props.sheets[k]; s.updateMatrixWorld(true);
    const b = boxOf(s, s.userData.w, s.userData.h, s.userData.y);
    if (b) out.push({ id: k, text: SHEET_TEXT[k] || 'AVISO (copia)', ...b, pass: !SHEET_TEXT[k] });
  }
  if (!ARCH(t)) { const m = props.signM; m.updateMatrixWorld(true); const b = boxOf(m, 1.6, .3, 0); if (b && (b.y1 - b.y0) > 0) out.push({ id: 'sign', text: 'MÓDULO C ÓRBITA DE CALISTO', ...b }); }
  else { const m = props.junoFace; m.updateMatrixWorld(true); const b = boxOf(m, .42, .3, 0); if (b) out.push({ id: 'juno', text: 'JUNO LANZAMIENTO 05.08.2011 SIN TRIPULACIÓN', ...b }); }
  return out;
};

// —— Picture ——
function render(t) {
  curT = t;
  const tv = Math.min(t, T.recOff + .02);
  const arch = ARCH(tv);
  world.look(arch); props.ship.visible = !arch; props.arch.visible = arch;
  const cp = camPose(tv);
  camera.position.set(cp.x, cp.y, cp.z); camera.rotation.set(cp.pitch, cp.yaw, cp.roll);
  const hf = FOV(tv) * Math.PI / 180; camera.fov = 2 * Math.atan(Math.tan(hf / 2) / (4 / 3)) * 180 / Math.PI; camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  legs.visible = false;   // never looking down in this film
  // The presence: the key while zoomed, the copy while backing away; nothing after the tear
  const onK = tv >= T.keyOn[0] && tv < T.keyOn[1], onC = tv >= T.copyOn[0] && tv < T.tear[0];
  thing.visible = (onK || onC) && !arch;
  if (onK) { thing.position.set(0.05, 0, -31.0); thing.pose('key', tv * .9, ss(seg(tv, 18.2, 18.6))); }
  if (onC) { thing.position.set(0.15, 0, -21.5); thing.pose('copy', tv * .6, 1); }
  thing.rotation.y = Math.atan2(cp.x - thing.position.x, cp.z - thing.position.z);
  // Lights
  const g = gLight(tv);
  updateLights(tv, g, arch);
  U.uSigPos.value.set(arch ? 4.4 : 0.05, arch ? 2.2 : 1.5, arch ? -16.0 : ZEND + .4);
  U.uSigI.value = (arch ? .5 : .45) * (g > .5 ? 1 : .7);
  U.uFogCol.value.setRGB(...(arch ? [.18, .16, .11] : [.13, .17, .12]));
  U.uFogG.value = .35 + .65 * g;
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
  if (t > T.tear[0] && t < T.tear[1]) roll = (hash(Math.floor(t * 30) * .7) - .5) * .12 * (1 - seg(t, T.tear[1] - .2, T.tear[1]));
  if (t > T.recOff) { const k = seg(t, T.recOff, T.end - .25); track = Math.max(track, .3 + .7 * k); roll = -k * k * 1.6; }   // rewind: the picture rolls back
  u.track.value = track; u.roll.value = roll;
  u.off.value = t < T.rollIn - .25 || t > T.end - .2 ? 1 : 0;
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
for (const a of [16.5, 17.1, 18.0, 19.6, 19.88, 21.3, 35.1, 40.1, 51.1, 56.3]) EV.push({ t: a, type: 'af' });
for (const [t, v] of [[6.3, .9], [7.7, .5], [20.5, .7], [21.1, .6], [27.0, .8], [34.0, .5], [38.9, .6], [44.0, .6], [48.2, .7], [54.5, .8]]) EV.push({ t, type: 'rustle', v });
EV.push({ t: T.setDown[1] - .12, type: 'setdown' });
EV.push({ t: T.hold[0], type: 'breathHold' });
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.CAPS = CAPS;
window.dbg = { camera, scene, post, vhs, U, thing, props, camPose };
render(0);
window.READY = true;
