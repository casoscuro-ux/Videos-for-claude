// LLAVES — pop-up book version. Scene, pieces, timeline, render(t). 1080×1920.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, TAU, mulberry, track } from './lib.js';
import { cv, INK } from './paper.js';
import { makeBook, texOf, BW, BD, PG } from './book.js';
import { cutMesh, thread, particles } from './cutmesh.js';
import { makePost } from './post.js';
import * as J from './jart.js';
import { DUR, TURN, RISE, FOLD, T, BUB } from './story.js';
import { buildCaps, drawCaps } from './subs.js';

const W = 1080, H = 1920, Q = new URLSearchParams(location.search), NOSUB = Q.has('nosub');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'), OX = ov.getContext('2d');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, W / H, .004, 30);
const post = makePost(renderer, scene, cam, W, H);
post.dof.gat.material.uniforms.res.value.set(W, H);

// ---------- assets ----------
await Promise.all(['600 40px Fredoka', '700 40px Fredoka', '40px "Lilita One"', 'italic 40px "IM Fell English"'].map(f => document.fonts.load(f, 'Aá¿ÑÓ')));
const WORDS = await (await fetch('voice/words.json')).json();
const CAPS = buildCaps(WORDS.words);
const AS = '/core/assets/polyhaven/';
const hdr = await new RGBELoader().loadAsync(AS + 'lythwood_lounge_2k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr; scene.background = hdr; scene.backgroundBlurriness = .25;
scene.backgroundRotation.set(0, 2.3, 0); scene.environmentRotation.set(0, 2.3, 0);
const tl = new THREE.TextureLoader();
const wt = n => { const t = tl.load(AS + `walnut_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4); t.anisotropy = 8; return t; };
const wdiff = wt('diff'); wdiff.colorSpace = THREE.SRGBColorSpace;
const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, .04, 1.7), new THREE.MeshStandardMaterial({ map: wdiff, normalMap: wt('nor'), roughnessMap: wt('rough'), color: '#c9a88a', envMapIntensity: .8 }));
desk.position.set(0, -.02, .25); desk.receiveShadow = true; scene.add(desk);
const gl = new GLTFLoader();
async function prop(name, x, z, s, ry) {
  const m = (await gl.loadAsync(`${AS}${name}/${name}.gltf`)).scene;
  m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry;
  m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(m); return m;
}
const lamp = await prop('desk_lamp_arm_01', -.347, .51, .55, -.76);
lamp.traverse(o => { if (o.isMesh && o.material.name.includes('light')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 6; } });
const tea = await prop('tea_set_01', 0, 0, 1, 0);
{ const keep = { tea_set_01_teapot_01: [.42, .05, .5], tea_set_01_teapot_01_lid: [.42, .05, .5], tea_set_01_cup_small_01: [.3, .42, 2.2], tea_set_01_saucer_circular_04: [.3, .42, 0] }, dead = [];
  tea.traverse(o => { if (!o.name.startsWith('tea_set_01_')) return; const k = keep[o.name]; if (!k) dead.push(o); else { o.position.x = k[0]; o.position.z = k[1]; o.rotation.y = k[2]; } });
  dead.forEach(o => o.parent && o.parent.remove(o)); }

// ---------- the phone on the desk ----------
const PHONE = { w: .074, h: .156, cw: 540, ch: 1138 };
const phoneCv = cv(PHONE.cw, PHONE.ch), PX = phoneCv.getContext('2d'), phoneTex = texOf(phoneCv);
const phone = new THREE.Group();
{ const body = new THREE.Mesh(new THREE.BoxGeometry(PHONE.w + .006, PHONE.h + .006, .008), new THREE.MeshStandardMaterial({ color: '#1a1b1f', roughness: .35, metalness: .3 }));
  body.castShadow = body.receiveShadow = true; phone.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(PHONE.w, PHONE.h), new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false })); scr.position.z = .0042; phone.add(scr); phone.userData.scr = scr;
  const stand = new THREE.Mesh(new THREE.BoxGeometry(.06, .012, .05), new THREE.MeshStandardMaterial({ color: '#8a6440', roughness: .7 })); stand.position.set(0, -PHONE.h / 2 + .002, -.02); stand.rotation.x = .35; stand.castShadow = true; phone.add(stand); }
phone.rotation.set(-.38, -.12, 0); phone.position.set(.13, PHONE.h / 2 * Math.cos(.38) + .004, .5); scene.add(phone);

// ---------- book ----------
const book = makeBook(J.coverCanvases()); scene.add(book.root);
const PG_ = J.pages(), PT = {}; for (const k in PG_) PT[k] = texOf(PG_[k]);
const SPREAD = [{ sky: PT.sky0, ground: PT.ground0 }, { sky: PT.sky1, ground: PT.ground1 }, { sky: PT.sky2, ground: PT.ground2 }, { sky: PT.sky3, ground: PT.ground3 }];
const S = book.stage, K = book.sky;

// Graphite drain: every piece and page of the Callisto spread loses its colour, back to front, as uSweep passes its world z
const U = { sweep: { value: -1 } }, ON = { piece: { value: 1 }, ground: { value: 0 }, back: { value: 0 }, leaf: { value: 0 } };
function drainify(mat, on) {
  if (mat.userData.drained) return; mat.userData.drained = true;   // materials are shared between meshes of one cut-out
  const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (s, r) => {
    prev.call(mat, s, r);
    s.uniforms.uSweep = U.sweep; s.uniforms.uOn = on;
    s.vertexShader = 'varying float vDz;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDz = (modelMatrix * vec4(transformed, 1.0)).z;');
    s.fragmentShader = 'uniform float uSweep, uOn; varying float vDz;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float dr = uOn * clamp((uSweep - vDz) / .05, 0., 1.); float l = dot(diffuseColor.rgb, vec3(.3, .59, .11));
        vec3 gr = mix(vec3(.13, .13, .14), vec3(.84, .81, .75), smoothstep(.12, .85, l));
        diffuseColor.rgb = mix(diffuseColor.rgb, gr, dr); }`);
  };
  mat.customProgramCacheKey = () => key() + '|drain';
}
drainify(book.groundMat, ON.ground); drainify(book.backMat, ON.back); drainify(book.leafFront.material, ON.leaf);

// pieces: a group on the stage (or the backdrop) that rises from flat on its spread's cue and folds before the next turn
const POPS = [];
function pop(spread, item, x, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, o.y || 0, z);
  const m = cutMesh(item, o); g.add(m); (o.parent || S).add(g);
  const r = { g, m, spread, at: o.at ?? (RISE[spread] + (o.d ?? (.3 - z) * .9)), foldAt: o.foldAt, dir: o.dir ?? (z > .15 ? -1 : 1), z, sway: o.sway || 0, ph: x * 40 };
  if (spread === 2) m.traverse(k => { if (k.isMesh) drainify(k.material, ON.piece); });
  POPS.push(r); return r;
}
function riseOf(r, t) {
  const tf = r.foldAt ?? (FOLD[r.spread] + (.3 - r.z) * .5);
  const up = back(seg(t, r.at, r.at + .5), 1.7), dn = 1 - ss(seg(t, tf, tf + .4));
  return Math.min(up, dn);
}
function hang(spread, item, x, y, z, len, o = {}) {   // pieces on threads from the top of the backdrop
  const g = new THREE.Group(); const m = cutMesh(item); g.add(m);
  const th = thread(len); th.position.set(0, 0, -.0004); g.add(th);
  g.position.set(x, BD + .05, z); K.add(g);
  const r = { g, spread, x, y, at: o.at ?? RISE[spread] + .3 + Math.random() * 0, ph: x * 30 + y * 50 };
  HANG.push(r); return r;
}
const HANG = [];

// ===== spread 0: the recording =====
const R0 = mulberry(3);
pop(0, J.dish(.12), -.15, .03, { sway: .01 });
pop(0, J.rocks(.42, .03, '#39446a', '#28304f', 2), 0, .02);
const box = pop(0, J.blackBox(.12), 0, .09, { at: T.boxUp });
const DISP = ['0:00', '2:30', '5:00', '7:30'].map(s => J.display(s, .068, .036));
const disp = DISP.map(it => { const m = cutMesh(it); m.position.set(0, .12 * .78 * .51, .0012); m.visible = false; box.g.add(m); return m; });
pop(0, J.mic(.1), -.13, .16);
pop(0, J.reel(.1), .14, .15);
pop(0, J.rocks(.44, .02, '#46527c', '#323b5e', 5), 0, .27);
for (let i = 0; i < 7; i++) hang(0, J.star(.006 + R0() * .005, '#ffd36a'), -.2 + i * .065, .17 + R0() * .08, .02 + R0() * .03, .3);

// ===== spread 1: space =====
const jup = pop(1, J.planet(.075, ['#efe0c4', '#d9a676', '#f3e6cc', '#c98a5a', '#e9d2ae', '#b87a52', '#f1e3c6', '#d6a47a'], 4, true), .07, .02, { y: .085 });
const cal = pop(1, J.callisto(.03), .115, .15, { y: .03, at: T.cal });
pop(1, J.rocks(.18, .025, '#7a6a8f', '#574a6b', 8), -.13, .2);
pop(1, J.rocks(.2, .02, '#6c5f84', '#4d4263', 9), .1, .26);
pop(1, J.planet(.012, ['#c9d6e8', '#9fb0cc', '#d8e2f0'], 7), -.15, .08, { y: .05 });
const shipR = (() => { const g = new THREE.Group(); const m = cutMesh(J.ship(.13)); g.add(m); for (const dx of [-.03, .03]) { const th = thread(.4); th.position.set(dx, -.004, -.0004); g.add(th); } K.add(g); return g; })();
for (let i = 0; i < 9; i++) hang(1, J.star(.005 + R0() * .005, '#fff0b0'), -.2 + i * .05, .14 + R0() * .12, .015 + R0() * .03, .3);

// ===== spread 2: Callisto =====
pop(2, J.ridge(.44, .07, '#8f7fc4', '#6c5ca3', 3), 0, .012);
pop(2, J.ridge(.4, .05, '#b2a4de', '#8f7fc4', 4), .03, .035);
pop(2, J.lander(.075), .155, .05);
pop(2, J.crystals(.06, 2), -.17, .06);
pop(2, J.crystals(.05, 3), .18, .22);
pop(2, J.rocks(.12, .022, '#a596cf', '#7f70b0', 11), -.14, .27);
pop(2, J.rocks(.1, .018, '#a596cf', '#7f70b0', 12), .12, .285);
// the keys: [x, z, height, seed]; the last one is the one that copies
const KEYS = [[.1, .075, .1, 1, T.keys[0]], [-.12, .105, .105, 2, T.keys[1]], [-.035, .16, .11, 3, T.keys[2]]].map(([x, z, h, sd, at]) => {
  const r = pop(2, J.keyArt(h, 0, sd), x, z, { at, d: 0 });
  const flip = new THREE.Group(); r.g.add(flip); flip.add(r.m);   // the card turns over on this group
  const open = cutMesh(J.keyArt(h, 1, sd)); open.visible = false; flip.add(open);
  const legs = [1, -1].map(s => { const L = cutMesh(J.keyLegs(h * .34, s)); L.position.set(s * h * .62 * .07, h * .42, -.0008); L.scale.x = .02; flip.add(L); return L; });
  [r.m, open, ...legs].forEach(m => m.traverse(k => k.isMesh && drainify(k.material, ON.piece)));
  return { r, flip, open, legs, h };
});
const astroH = .1, astro = pop(2, J.astronaut(astroH, 0), .05, .17, { d: .15 });
const astroWave = cutMesh(J.astronaut(astroH, 1)); astroWave.visible = false; astro.g.add(astroWave); astroWave.traverse(k => k.isMesh && drainify(k.material, ON.piece));
// the copy, on the back of the front key's card, and the person inside it
const KF = KEYS[2], copy = new THREE.Group(); copy.rotation.y = Math.PI; copy.visible = false; KF.flip.add(copy);
const copyL = cutMesh(J.copyArt(.1, 'L')), copyR = cutMesh(J.copyArt(.1, 'R')), inside = cutMesh(J.trapped(.075));
inside.position.z = -.003; copy.add(copyL, copyR, inside);
[copyL, copyR, inside].forEach(m => m.traverse(k => k.isMesh && drainify(k.material, ON.piece)));
// paper-strip bullets on sliders, fired from the left
const BUL = T.shots.map((t0, i) => { const m = cutMesh(J.bullet(.05)); m.visible = false; S.add(m); m.traverse(k => k.isMesh && drainify(k.material, ON.piece)); return { m, t0, y: .035 + (i % 3) * .018, z: .185 + (i % 2) * .006 }; });
for (let i = 0; i < 6; i++) hang(2, J.star(.004 + R0() * .003, '#fff6dc'), -.2 + i * .08, .16 + R0() * .08, .02, .3);
// grey photocopies that jump from the phone into the book
const COPIES = [[-.17, .2], [-.08, .24], [.12, .23], [.19, .13], [.0, .27]].map(([x, z], i) => {
  const m = cutMesh(J.photocopyKey(.07 + (i % 2) * .01, 20 + i)); const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g);
  return { g, x, z, t0: T.jump[0] + i * .18 };
});

// ===== spread 3: Juno =====
const junoR = pop(3, J.juno(.2), 0, .12, { at: T.juno, foldAt: T.close[0] + .55 });
const signR = pop(3, J.signBoard(.085, 'SIN TRIPULACIÓN'), .055, .25, { at: T.sign - .25, foldAt: T.close[0] + .3 });
pop(3, J.rocks(.44, .018, '#2d3c6a', '#1f2a4f', 21), 0, .02, { foldAt: T.still + .1 });
for (let i = 0; i < 8; i++) hang(3, J.star(.005 + R0() * .005, '#ffd36a'), -.2 + i * .057, .16 + R0() * .1, .02 + R0() * .02, .3);

// ---------- lights ----------
const lampHead = new THREE.Vector3(-.28, .375, .44);
const spot = new THREE.SpotLight('#fff0dc', 0, 3, .75, .55, 2); spot.position.copy(lampHead); spot.target.position.set(.02, 0, .2);
spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.00006; spot.shadow.normalBias = .0004; spot.shadow.radius = 5; spot.shadow.camera.near = .05; spot.shadow.camera.far = 2;
scene.add(spot, spot.target);
const sun = new THREE.DirectionalLight('#fff3e0', 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.00008; sun.shadow.normalBias = .0003; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -.3, right: .3, top: .3, bottom: -.3, near: .1, far: 3 }); sun.target.position.set(0, .05, .12); sun.position.set(-.35, .55, .75); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#cfe6ff', '#caa27a', .5); scene.add(hemi);

// dust in the lamp beam
function spriteTex(n = 64) { const c = cv(n, n), x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const camQ = new THREE.Quaternion();
const dust = particles(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: spriteTex(), color: new THREE.Color(1.2, 1, .75), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 70, (i, t) => {
  const R = mulberry(i * 7 + 1), sp = .004 + R() * .006, e = new THREE.Euler().setFromQuaternion(camQ);
  return { x: lerp(-.3, .25, R()) + Math.sin(t * .3 + i) * .02, y: .02 + ((R() * .38 + t * sp) % .38), z: lerp(.05, .6, R()), rx: e.x, ry: e.y, rz: e.z, s: (.0014 + R() * .002) * (.5 + .5 * Math.sin(t * 1.3 + i * 2)) };
});
scene.add(dust);

// ---------- camera ----------
// keys: [t, px,py,pz, tx,ty,tz, fov, aper, focus(0 = target distance)]; a new list is a cut
const SH = [
  [[0, 0, .05, .4, 0, .075, .06, 40, 2.2], [5.9, 0, .06, .33, 0, .08, .06, 40, 2.2], [7.5, 0, .2, .6, 0, .1, .1, 42, 2.6], [8.6, 0, .26, .7, 0, .1, .1, 42, 2.8],
   [9.6, -.06, .22, .62, -.05, .13, .06, 40, 2.6], [11.6, .02, .2, .6, .03, .13, .06, 40, 2.6], [13.3, .06, .15, .46, .09, .08, .1, 40, 2.4], [14.0, .03, .2, .5, .04, .1, .1, 42, 2.6],
   [15.0, 0, .2, .62, 0, .09, .1, 42, 2.6], [17.6, 0, .08, .5, 0, .07, .12, 42, 2.4], [18.7, -.03, .1, .44, -.035, .09, .15, 32, 2.4], [20.3, .005, .08, .5, .005, .07, .15, 40, 2.4],
   [24.2, .005, .08, .48, .005, .07, .15, 40, 2.4], [25.5, -.07, .07, .48, -.03, .06, .15, 42, 2.4], [29.6, .04, .07, .48, -.01, .06, .15, 42, 2.4],
   [31.6, -.03, .07, .38, -.035, .065, .16, 32, 2.6], [33.88, -.035, .07, .37, -.035, .065, .16, 32, 2.6], [37.6, 0, .3, .74, 0, .08, .12, 42, 3]],
  [[38.0, .16, .19, .88, .08, .08, .38, 38, 3.2, .6], [38.7, .16, .185, .86, .11, .08, .45, 38, 3.2, .36], [43.2, .15, .15, .8, .125, .07, .53, 30, 3.2, .28],
   [45.3, .15, .15, .8, .12, .07, .51, 30, 3.2, .28], [46.4, .1, .24, .88, .02, .06, .26, 40, 3.2, .66], [48.1, .1, .24, .88, .02, .06, .26, 40, 3.2, .66]],
  [[48.1, 0, .22, .64, 0, .1, .1, 42, 2.6], [50.9, 0, .13, .64, 0, .08, .12, 40, 2.4], [52.6, -.06, .12, .7, .01, .07, .15, 40, 2.4], [54.5, .06, .13, .7, .01, .07, .15, 40, 2.4],
   [56.2, .04, .42, .78, .02, .03, .3, 42, 3.5], [DUR, .03, .58, .84, .02, .0, .33, 42, 3.8]],
];
const SHOTS = SH.map(k => ({ t0: k[0][0], f: track(k.map(q => [q[0], [...q.slice(1, 9), q[9] || 0]])) }));
function camAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; const v = s.f(t); return { pos: new THREE.Vector3(v[0], v[1], v[2]), tgt: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], aper: v[7], focus: v[8] }; }

// ---------- phone screen ----------
const keyIcons = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => J.keyArt(.05, 1, 40 + i, ['#d9a441', '#c9b26a', '#e0a050', '#bfa070', '#d8b048', '#c49a5a', '#e2b860', '#b89850', '#d6aa66'][i], '#8a6a2a').c);
const boxIcon = J.blackBox(.05).c;
function drawPhone(t) {
  const x = PX, w = PHONE.cw, h = PHONE.ch;
  x.fillStyle = '#050507'; x.fillRect(0, 0, w, h);
  if (t < T.phoneOn) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return; }
  const on = ss(seg(t, T.phoneOn, T.phoneOn + .3));
  x.globalAlpha = on;
  // a vertical video feed (generic, no brand): dark footage, side icons, progress bar
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d2230'); g.addColorStop(1, '#0b0d14'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (t < T.still) {
    if (t < T.grid) {
      // the black box in the "leaked" video, with a waveform
      const k = ss(seg(t, T.box - .2, T.box + .3)), bw = 330, bh = bw * boxIcon.height / boxIcon.width;
      x.globalAlpha = on * (.25 + .75 * k); x.drawImage(boxIcon, (w - bw) / 2, 330, bw, bh); x.globalAlpha = on;
      x.strokeStyle = '#ffb05a'; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 80; i++) { const px = 40 + i * (w - 80) / 80, a = Math.sin(i * .8 + t * 9) * Math.sin(i * .21 + t * 3) * 50; x.lineTo(px, 760 + a); } x.stroke();
      x.font = '600 34px Fredoka'; x.fillStyle = 'rgba(255,255,255,.75)'; x.textAlign = 'left'; x.fillText('grabación "real" · caja negra', 36, 230);
    } else {
      // a grid of almost-identical keys: versions made with AI
      for (let i = 0; i < 9; i++) {
        const gone = T.jump[0] + [0, .18, .36, .54, .72, 9, 9, 9, 9][i]; if (t > gone) continue;
        const cx = 40 + (i % 3) * 160, cy = 220 + ((i / 3) | 0) * 220, a = ss(seg(t, T.grid + i * .07, T.grid + i * .07 + .25));
        x.globalAlpha = on * a; x.fillStyle = '#2a3042'; x.fillRect(cx, cy, 140, 200); x.drawImage(keyIcons[i], cx + 30, cy + 15, 80, 80 * keyIcons[i].height / keyIcons[i].width);
        x.font = '700 26px Fredoka'; x.fillStyle = '#ffd36a'; x.textAlign = 'left'; x.fillText('IA', cx + 8, cy + 28);
      }
      x.globalAlpha = on;
    }
    // the date chip
    const dk = ss(seg(t, T.date - .1, T.date + .25));
    if (dk > 0) { x.globalAlpha = on * dk; x.fillStyle = '#f27a2e'; x.beginPath(); x.roundRect(40, 50, w - 80, 120, 24); x.fill(); x.fillStyle = '#fff'; x.font = '700 78px Fredoka'; x.textAlign = 'center'; x.fillText('21 NOV 2026', w / 2, 137); x.globalAlpha = on; }
    for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w - 50, 470 + i * 110, 28, 0, TAU); x.fillStyle = 'rgba(255,255,255,.8)'; x.fill(); }
  } else {
    // at the end: the recording keeps playing
    x.fillStyle = '#ffd36a'; x.font = '700 64px Fredoka'; x.textAlign = 'center'; x.fillText('▶ 7:30', w / 2, 300);
    x.strokeStyle = '#ffb05a'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= 60; i++) { const px = 40 + i * (w - 80) / 60, a = Math.sin(i * .9 + t * 11) * Math.sin(i * .17 + t * 4) * 120 * ss(seg(t, T.still, T.wave)); x.lineTo(px, 600 + a); } x.stroke();
  }
  x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(30, h - 60, w - 60, 8); x.fillStyle = '#fff'; x.fillRect(30, h - 60, (w - 60) * ((t * .07) % 1), 8);
  x.globalAlpha = 1;
}

// ---------- sound events ----------
const EV = [];
for (const r of POPS) if (r.at > 0) EV.push({ t: r.at + .08, type: 'pop', s: r.spread, z: r.z });
for (const [a, b] of TURN) EV.push({ t: a, type: 'page', d: b - a });
T.clicks.forEach(t => EV.push({ t, type: 'click' }));
EV.push({ t: T.llaves, type: 'thump' }, { t: T.ship[0], type: 'whoosh' }, { t: T.jup, type: 'tab', d: 1.2 }, { t: T.eyes, type: 'blink' }, { t: T.legs, type: 'legs', d: 1.4 });
EV.push({ t: T.flip[0], type: 'flip' }, { t: T.tear[0], type: 'tear', d: .7 }, { t: T.drain[0], type: 'pencil', d: T.drain[1] - T.drain[0] }, { t: T.phoneOn, type: 'buzz' });
T.shots.forEach(t => EV.push({ t, type: 'slide' }));
COPIES.forEach(c => EV.push({ t: c.t0, type: 'hop' }, { t: c.t0 + .55, type: 'land' }));
EV.push({ t: T.close[0] + .2, type: 'fold', d: 1 }, { t: T.close[1] - .05, type: 'close' }, { t: T.still, type: 'foldsmall' });
for (const [who, t0, , text] of BUB) EV.push({ t: t0, type: 'bubble', n: text.length });
EV.push({ t: T.hush[0], type: 'hush', d: T.hush[1] - T.hush[0] }, { t: T.hush2[0], type: 'hush', d: T.hush2[1] - T.hush2[0] });
for (const c of CAPS) EV.push({ t: c.t0, t1: c.t1, type: 'cap', text: c.text });
EV.sort((a, b) => a.t - b.t);
window.EV = EV; window.DUR = DUR;

// ---------- render ----------
const tv = new THREE.Vector3();
function toScreen(v) { const p = v.clone().project(cam); if (p.z > 1) return null; return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; }
let curT = -1, AN = {};
function render(t) {
  curT = t;
  // book open, closing at the end
  const cl = eio(seg(t, T.close[0], T.close[1]));
  book.setOpen(Math.PI / 2 * (1 - cl));
  let spread = 0; for (let i = 0; i < 3; i++) if (t >= TURN[i][0]) spread = i + 1;
  let turning = -1; for (let i = 0; i < 3; i++) if (t >= TURN[i][0] && t < TURN[i][1]) turning = i;
  book.groundMat.map = SPREAD[spread].ground; book.groundMat.needsUpdate = true;
  const skyIdx = turning >= 0 ? turning : spread; book.backMat.map = SPREAD[skyIdx].sky; book.backMat.needsUpdate = true;
  if (turning >= 0) {
    book.leafFront.material.map = SPREAD[turning].ground; book.leafBack.material.map = SPREAD[turning + 1].sky;
    book.leafFront.material.emissiveMap = book.leafFront.material.map; book.leafBack.material.emissiveMap = book.leafBack.material.map;
    book.leafFront.material.needsUpdate = book.leafBack.material.needsUpdate = true;
    book.setLeaf(eio(seg(t, TURN[turning][0], TURN[turning][1])));
  } else book.setLeaf(0);
  // graphite: the sweep runs front-ward across the Callisto spread and stays
  U.sweep.value = lerp(-.06, .62, seg(t, T.drain[0], T.drain[1]));
  ON.ground.value = spread === 2 ? 1 : 0; ON.back.value = skyIdx === 2 ? 1 : 0; ON.leaf.value = turning === 2 ? 1 : 0;

  for (const r of POPS) {
    const k = riseOf(r, t); r.g.visible = k > .002; if (!r.g.visible) continue;
    r.g.rotation.x = r.dir * (Math.PI / 2) * (1 - k);
    if (r.sway) r.m.rotation.z = Math.sin(t * 1.6 + r.ph) * r.sway * k;
  }
  for (const h of HANG) {
    const tf = h.spread === 3 ? T.still + .2 : FOLD[h.spread], vis = t > RISE[h.spread] - .2 && t < tf + .8;
    h.g.visible = vis; if (!vis) continue;
    const dropT = Math.max(h.at, RISE[h.spread] + .2), k = t > dropT ? 1 - Math.exp(-(t - dropT) * 4) * Math.cos((t - dropT) * 9) : 0;
    h.g.position.y = lerp(BD + .06, h.y, k) + ss(seg(t, tf, tf + .5)) * .2 + Math.sin(t * 1.1 + h.ph) * .002;
    h.g.rotation.z = Math.sin(t * 1.4 + h.ph) * .07;
  }
  // spread 0: display flips to 7:30 in three clicks
  const di = T.clicks.filter(c => t >= c + .08).length;
  const nxt = T.clicks[di], c0 = T.clicks[di - 1];
  disp.forEach((m, i) => { m.visible = i === di; if (i !== di) return; let k = c0 === undefined ? 1 : ss(seg(t, c0 + .08, c0 + .2)); if (nxt !== undefined) k *= 1 - seg(t, nxt, nxt + .08); m.scale.y = Math.max(.04, k); });
  box.m.position.y = t > T.llaves && t < T.llaves + .4 ? Math.sin(seg(t, T.llaves, T.llaves + .4) * Math.PI * 3) * .002 * (1 - seg(t, T.llaves, T.llaves + .4)) : 0;
  // spread 1: Jupiter turns on its tab, the ship crosses on its threads, Callisto rises
  jup.m.rotation.z = -back(seg(t, T.jup, T.jup + 1.2), 1.3) * .5;
  const sk = seg(t, T.ship[0] - .3, T.ship[1]);
  shipR.visible = t > T.ship[0] - .4 && t < FOLD[1] + .6;
  shipR.position.set(lerp(-.22, .06, eio(sk)), lerp(.2, .15, sk) + Math.sin(t * 2) * .003 + ss(seg(t, FOLD[1], FOLD[1] + .5)) * .2, .045); shipR.rotation.z = Math.sin(t * 1.7) * .04 - .05;
  // spread 2: keys open their eyes, unfold their legs, scuttle
  KEYS.forEach((k, i) => {
    const eo_ = t > T.eyes + i * .12; k.open.visible = eo_; k.r.m.visible = !eo_;
    const lk = back(seg(t, T.legs + i * .15, T.legs + i * .15 + .45), 2);
    k.legs.forEach((L, s) => { L.scale.x = Math.max(.02, lk); L.rotation.z = (s ? -1 : 1) * Math.sin(t * 14 + i) * .06 * lk; });
    k.flip.position.y = lk > .5 ? Math.abs(Math.sin(t * 9 + i * 2)) * .0015 : 0;
  });
  // astronaut says hello
  const wav = t > BUB[1][1] && t < BUB[1][2]; astroWave.visible = wav; astro.m.visible = !wav;
  // the front key turns over and is the astronaut
  const fk = eio(seg(t, T.flip[0], T.flip[1]));
  KF.flip.rotation.y = Math.PI * fk; copy.visible = fk > .5; KF.open.visible = KF.open.visible && fk <= .5; KF.r.m.visible = KF.r.m.visible && fk <= .5; KF.legs.forEach(L => L.visible = fk <= .5);
  const tk = eo(seg(t, T.tear[0], T.tear[1]));
  copyL.rotation.z = .42 * tk; copyL.position.x = -.012 * tk; copyR.rotation.z = -.42 * tk; copyR.position.x = .012 * tk; inside.visible = tk > 0;
  // bullets: slide in from the left, bounce off (the last two tear it)
  BUL.forEach((b, i) => {
    const k = seg(t, b.t0, b.t0 + .28), off = seg(t, b.t0 + .28, b.t0 + .9);
    b.m.visible = t > b.t0 && t < b.t0 + .9 && t < FOLD[2];
    const hitX = -.035 - .018;
    b.m.position.set(lerp(-.3, hitX, eo(k)) - off * .03, b.y - off * off * .04, b.z); b.m.rotation.z = off * (i % 2 ? 2 : -2.4);
  });
  // photocopies: from the phone into the book
  phone.updateMatrixWorld(true); const ph0 = new THREE.Vector3(0, .02, .01).applyMatrix4(phone.matrixWorld);
  COPIES.forEach(c => {
    const k = seg(t, c.t0, c.t0 + .55), dn = 1 - ss(seg(t, FOLD[2] + (.3 - c.z) * .5, FOLD[2] + (.3 - c.z) * .5 + .4));
    c.g.visible = t > c.t0 && dn > .01;
    const end = new THREE.Vector3(c.x, PG, c.z);
    c.g.position.lerpVectors(ph0, end, eo(k)); c.g.position.y += Math.sin(k * Math.PI) * .12;
    c.g.rotation.set(-(Math.PI / 2) * (1 - dn), Math.sin(k * Math.PI) * 2, 0); c.g.scale.setScalar(lerp(.4, 1, eo(k)));
  });
  // Juno: alone, turning slowly
  junoR.m.rotation.y = Math.sin(t * .6) * .12;

  // lights: cooler inside the space pages, warm lamp always
  const space = spread <= 1 || spread === 3 ? 1 : .6;
  sun.intensity = 1.6 + (1 - space) * .8; sun.color.set(space > .8 ? '#dfe6ff' : '#fff3e0');
  spot.intensity = 2.4; hemi.intensity = .45; scene.environmentIntensity = .4; scene.backgroundIntensity = .75;
  drawPhone(t); phoneTex.needsUpdate = true;
  // camera
  const C = camAt(t);
  cam.position.copy(C.pos); cam.fov = C.fov; cam.lookAt(C.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); camQ.copy(cam.quaternion);
  post.dof.focus = C.focus > .001 ? C.focus : C.pos.distanceTo(C.tgt); post.dof.aper = C.aper; post.dof.maxCoc = 14;
  post.vig.uniforms.warm.value = .1; post.bloom.strength = .22;
  dust.userData.update(t);
  scene.updateMatrixWorld(true);
  post.composer.render();
  // overlay
  OX.clearRect(0, 0, W, H);
  AN = {
    box: box.g.visible ? toScreen(box.g.localToWorld(tv.set(0, .1, 0))) : null,
    astro: astro.g.visible ? toScreen(astro.g.localToWorld(tv.set(0, astroH * 1.02, 0))) : null,
    key: KF.r.g.visible ? toScreen(KF.r.g.localToWorld(tv.set(0, KF.h * 1.02, 0))) : null,
  };
  drawBubbles(OX, t);
  if (!NOSUB) drawCaps(OX, CAPS, t);
  const fade = Math.max(1 - seg(t, 0, .5), seg(t, DUR - 1, DUR));
  if (fade > 0) { OX.fillStyle = `rgba(0,0,0,${fade})`; OX.fillRect(0, 0, W, H); }
}
window.render = render;

// speech bubbles in the paper style: white card, ink outline, tail to the speaker, pop in
const BBOX = {};
function drawBubbles(x, t) {
  for (const [who, t0, t1, text] of BUB) {
    BBOX[who + t0] = null;
    if (t < t0 || t > t1 + .2) continue;
    const an = AN[who]; if (!an) continue;
    const kin = back(seg(t, t0, t0 + .22), 2.2), kout = 1 - ss(seg(t, t1, t1 + .2)), k = kin * kout; if (k <= 0) continue;
    x.save(); x.font = `${who === 'box' ? 96 : 72}px "Lilita One"`;
    const tw = x.measureText(text).width, bw = tw + 90, bh = who === 'box' ? 170 : 140;
    const bx = clamp(an[0] - bw / 2, 40, W - 40 - bw), by = clamp(an[1] - bh - 110, 120, H - 600), tx = clamp(an[0], bx + 50, bx + bw - 50);
    BBOX[who + t0] = { x0: bx, y0: by, x1: bx + bw, y1: by + bh };
    x.translate(tx, by + bh); x.scale(k, k); x.translate(-tx, -(by + bh));
    x.fillStyle = 'rgba(40,25,15,.25)'; x.beginPath(); x.roundRect(bx + 8, by + 12, bw, bh, 50); x.fill();
    x.beginPath(); x.roundRect(bx, by, bw, bh, 50); x.moveTo(tx - 28, by + bh - 2); x.lineTo(lerp(tx, an[0], .7), Math.min(an[1] - 20, by + bh + 70)); x.lineTo(tx + 22, by + bh - 2);
    x.fillStyle = '#fffdf8'; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.lineJoin = 'round';
    x.beginPath(); x.roundRect(bx, by, bw, bh, 50); x.stroke(); x.beginPath(); x.moveTo(tx - 28, by + bh); x.lineTo(lerp(tx, an[0], .7), Math.min(an[1] - 20, by + bh + 70)); x.lineTo(tx + 22, by + bh); x.stroke();
    x.fillStyle = who === 'box' ? '#d2481a' : '#3a2a24'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, bx + bw / 2, by + bh / 2 + 4);
    x.restore();
  }
}

// text on screen for the reading-time check (subtitles excluded)
function boxOf(obj, pts) { obj.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { const s = toScreen(obj.localToWorld(tv.set(...p))); if (!s) return null; x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]); } return { x0, y0, x1, y1 }; }
window.TEXTS = t => {
  if (Math.abs(t - curT) > 1e-6) render(t);
  const out = [];
  for (const [who, t0, , text] of BUB) { const b = BBOX[who + t0]; if (b) out.push({ id: 'bub-' + who, text, ...b }); }
  const scr = phone.userData.scr, pw = PHONE.w / 2, phh = PHONE.h / 2;
  if (t >= T.date && t < T.still) { const y0 = phh - PHONE.h * 50 / PHONE.ch, y1 = phh - PHONE.h * 170 / PHONE.ch, b = boxOf(scr, [[-pw * .85, y0, 0], [pw * .85, y1, 0]]); if (b && b.y1 - b.y0 > 18) out.push({ id: 'date', text: '21 NOV 2026', ...b }); }
  if (signR.g.visible && riseOf(signR, t) > .9) { const b = boxOf(signR.g, [[-.05, .055, 0], [.05, .035, 0]]); if (b) out.push({ id: 'sign', text: 'SIN TRIPULACIÓN', ...b }); }
  if (t > T.close[1]) { const b = boxOf(book.root, [[-.07, .02, .1], [.2, .02, .2]]); if (b) out.push({ id: 'cover', text: 'LLAVES', ...b }); }
  if (shipR.visible) { const b = boxOf(shipR, [[-.04, -.02, 0], [.03, -.03, 0]]); if (b) out.push({ id: 'ship', text: 'ODYSSEY 9', ...b, pass: true }); }
  return out;
};
render(0);
window.READY = true;
