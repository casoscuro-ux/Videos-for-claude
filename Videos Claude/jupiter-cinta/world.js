// Space: one hand-built corridor seen twice. Before the tear it is a ship (green laminate, linoleum, bulkheads, a porthole on Jupiter);
// after the tear the same walls are an archive (fabric partitions, carpet, shelves of boxes). Procedurally filled dark rooms beyond the doorways.
// Lighting engine adapted from the style's engine: every ceiling panel in one float DataTexture, no occlusion, fog follows local light.
import * as THREE from 'three';
import { mulberry, hash } from '/core/lib.js';
import * as TX from './tex.js';

export const H = 2.7;
export const LX = 2.4, LZ = 2.4, LOX = 0.1, LOZ = 0.8;
const WT = 0.16, LN = 128, LOFF = 64;

// ———————————————— Layout ————————————————
export const WALLS = [];
const wx = (z, x0, x1) => WALLS.push({ a: 'x', c: z, s0: Math.min(x0, x1), s1: Math.max(x0, x1) });
const wz = (x, z0, z1) => WALLS.push({ a: 'z', c: x, s0: Math.min(z0, z1), s1: Math.max(z0, z1) });
export const AW = -1.2, AE = 1.2, ZEND = -40, AISLE = { z0: -17.2, z1: -14.8, x1: 4.6 };
[[3.2, -13.0], [-15.6, -26.0], [-28.0, ZEND]].forEach(([a, b]) => wz(AW, a, b));
[[3.2, AISLE.z1], [AISLE.z0, -30.0], [-32.0, ZEND]].forEach(([a, b]) => wz(AE, a, b));
wx(3.2, AW, AE); wx(ZEND, AW, AE);
wx(AISLE.z1, AE, AISLE.x1); wx(AISLE.z0, AE, AISLE.x1); wz(AISLE.x1, AISLE.z0, AISLE.z1);
const KEEP = [[AW - .3, ZEND - .5, AE + .3, 3.5], [AE - .2, AISLE.z0 - .3, AISLE.x1 + .3, AISLE.z1 + .3]];
const inKeep = (x0, z0, x1, z1, m = 0.25) => KEEP.some(([a, b, c, d]) => x1 > a - m && x0 < c + m && z1 > b - m && z0 < d + m);
{ // dark rooms beyond the doorways
  const R = mulberry(1234);
  const GX = x => 2.4 * x + 1.3, GZ = z => 2.4 * z + 0.6;
  for (let i = -12; i <= 12; i++) for (let j = -22; j <= 2; j++) {
    const x = GX(i), z = GZ(j);
    if (R() < 0.21 && !inKeep(x, z - WT, x + 2.4, z + WT)) wx(z, x, x + 2.4);
    if (R() < 0.21 && !inKeep(x - WT, z, x + WT, z + 2.4)) wz(x, z, z + 2.4);
  }
}

// ———————————————— Lights ————————————————
export const lightData = new Float32Array(LN * LN * 4);
export const lightTex = new THREE.DataTexture(lightData, LN, LN, THREE.RGBAFormat, THREE.FloatType);
lightTex.magFilter = lightTex.minFilter = THREE.NearestFilter;
export const LIGHTS = [];
const wallHitsRect = (x0, z0, x1, z1) => WALLS.some(w => w.a === 'x'
  ? (w.c + WT / 2 > z0 && w.c - WT / 2 < z1 && w.s1 > x0 && w.s0 < x1)
  : (w.c + WT / 2 > x0 && w.c - WT / 2 < x1 && w.s1 > z0 && w.s0 < z1));
{
  const R = mulberry(99);
  const inCorr = (x, z) => Math.abs(x - LOX) < .5;
  const inAisle = (x, z) => Math.abs(z + 16) < .5 && x > 1 && x < 4.6;
  for (let i = -LOFF; i < LOFF; i++) for (let j = -LOFF; j < LOFF; j++) {
    const x = LX * i + LOX, z = LZ * j + LOZ;
    if (Math.abs(x) > 34 || z > 10 || z < -60) continue;
    if (wallHitsRect(x - .32, z - .62, x + .32, z + .62)) continue;
    const r = R(), warm = (R() - .5) * 0.16, green = R() * 0.07;
    let ks = r < 0.035 ? 'dead' : r < 0.06 ? 'flicker' : 'ok', ka = ks;
    // ship: the far end of the corridor is dead (the porthole glows alone there); the side corridor is dim
    if (Math.abs(x - LOX) < 5.5 && z < -18.5) ks = 'dead';
    if (inCorr(x, z) && z > -18 && ks !== 'ok') ks = 'ok';
    if (inAisle(x, z)) ks = 'dim';
    // archive: route lit, far north dim
    if (Math.abs(x - LOX) < 5.5 && z < -25) ka = 'dim';
    if ((inCorr(x, z) && z > -24) || inAisle(x, z)) ka = 'ok';
    const lvl = k => k === 'dead' ? 0 : k === 'dim' ? 0.14 + R() * 0.08 : 0.85 + R() * 0.3;
    LIGHTS.push({ i, j, x, z, ks, ka, bs: lvl(ks), ba: lvl(ka), col: [1 + warm, 1 + green, 0.86 - warm * 0.6], ph: R() * 100 });
  }
}
export function updateLights(t, g, arch, extra = null) {
  lightData.fill(0);
  for (const L of LIGHTS) {
    let k = arch ? L.ba : L.bs; const kind = arch ? L.ka : L.ks;
    if (kind === 'flicker') { const s = Math.floor(t * 24 + L.ph), h1 = hash(s * 1.7 + L.ph), h2 = hash(Math.floor(t * 1.3 + L.ph)); k *= h2 < 0.35 ? (h1 < 0.5 ? 0.15 : 0.9) : 1.0; }
    if (extra) k *= extra(L, t);
    const o = ((L.j + LOFF) * LN + (L.i + LOFF)) * 4;
    lightData[o] = L.col[0] * k * g; lightData[o + 1] = L.col[1] * k * g; lightData[o + 2] = L.col[2] * k * g; lightData[o + 3] = 1;
  }
  lightTex.needsUpdate = true;
}

// ———————————————— Shaders ————————————————
export const U = {
  uLights: { value: lightTex }, uAmb: { value: 0.16 }, uI: { value: 2.2 },
  uSigPos: { value: new THREE.Vector3(0, 1.5, ZEND + .3) }, uSigI: { value: 0.0 },
  uFogCol: { value: new THREE.Color(0.14, 0.17, 0.12) }, uFogD: { value: 0.032 }, uFogG: { value: 1 }, uTime: { value: 0 },
};
const VS = `
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const COMMON = `
uniform sampler2D uLights; uniform float uAmb, uI, uSigI, uFogD, uFogG, uTime; uniform vec3 uSigPos, uFogCol;
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int k = 0; k < 5; k++){ s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
void lightAt(vec3 P, vec3 N, vec3 V, float shin, out vec3 dif, out vec3 spc, out vec3 amb){
  dif = vec3(0); spc = vec3(0); amb = vec3(0);
  float gi = floor((P.x - ${LOX.toFixed(2)}) / ${LX.toFixed(2)} + .5), gj = floor((P.z - ${LOZ.toFixed(2)}) / ${LZ.toFixed(2)} + .5);
  for (int di = -2; di <= 2; di++) for (int dj = -2; dj <= 2; dj++) {
    float i = gi + float(di), j = gj + float(dj);
    vec4 L = texture2D(uLights, (vec2(i, j) + ${LOFF}.5) / ${LN}.);
    if (L.a < .5) continue;
    vec3 lp = vec3(i * ${LX.toFixed(2)} + ${LOX.toFixed(2)}, ${(H - 0.02).toFixed(2)}, j * ${LZ.toFixed(2)} + ${LOZ.toFixed(2)});
    vec3 d = lp - P; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2);
    float emit = .3 + .7 * max(l.y, 0.), ndl = max(dot(N, l), 0.);
    dif += L.rgb * ndl * emit / (d2 + .3);
    if (shin > 0.) { vec3 hv = normalize(l + V); spc += L.rgb * pow(max(dot(N, hv), 0.), shin) * emit / (d2 + .3); }
    vec2 dh = d.xz; amb += L.rgb / (dot(dh, dh) + 3.);
  }
  dif *= uI; spc *= uI; amb *= uAmb;
  // the one signal colour: amber (the porthole before the tear, the work lamp over the box after)
  if (uSigI > 0.) { vec3 d = uSigPos - P; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2);
    dif += vec3(1., .5, .1) * uSigI * (max(dot(N, l), 0.) * .9 + .05) / (d2 + .2); amb += vec3(1., .5, .1) * uSigI * .02 / (d2 + 1.); }
}
vec3 fog(vec3 c, vec3 P){ float d = length(P - cameraPosition); float f = 1. - exp(-d * uFogD); return mix(c, uFogCol * uFogG, f); }
vec3 fogA(vec3 c, vec3 P, vec3 a){ float d = length(P - cameraPosition); float f = 1. - exp(-d * uFogD);
  float k = clamp(dot(a, vec3(.333)) / (.2 * uAmb / .16), .15, 1.25); return mix(c, uFogCol * uFogG * k, f); }
`;
function mat(frag, extraU = {}) { return new THREE.ShaderMaterial({ uniforms: { ...U, ...extraU }, vertexShader: VS, fragmentShader: COMMON + frag }); }

// Walls: world-space UVs by normal, panel texture of size rep, stains in single-digit percentages, a kick band at the foot
const WALL_FS = `
uniform sampler2D map; uniform vec2 rep; uniform vec3 kick; uniform float kickH, tideAmt;
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  float u = abs(N.x) > .5 ? vW.z * sign(N.x) : -vW.x * sign(N.z);
  vec3 alb = texture2D(map, vec2(u / rep.x, vW.y / rep.y)).rgb;
  alb *= .94 + .1 * h21(vec2(floor(u / rep.x), 3.1));
  float st = fbm(vec2(u * .9, vW.y * 1.4) + 5.);
  alb *= mix(vec3(1.), vec3(.84, .8, .66), smoothstep(.6, .8, st) * .6);
  float wmask = smoothstep(.5, .68, fbm(vec2(u * .23, 7.))) * tideAmt;
  float wet = (fbm(vec2(u * .8, 3.)) * .4 + .05) * wmask;
  alb *= mix(vec3(1.), vec3(.78, .72, .55), smoothstep(wet + .05, wet - .06, vW.y) * wmask * .5);
  alb *= mix(vec3(1.), vec3(.88, .85, .7), smoothstep(${(H - 0.35).toFixed(2)}, ${H.toFixed(2)}, vW.y) * .5);
  if (vW.y < kickH) alb = kick * (.9 + .1 * vn(vec2(u * 30., 1.)));
  vec3 d, s, a; lightAt(vW + N * .02, N, V, 0., d, s, a);
  gl_FragColor = vec4(fogA(alb * (d + a), vW, a), 1.);
}`;
const FLOOR_FS = `
uniform sampler2D map; uniform float rep, shine;
void main(){
  vec3 N = vec3(0, 1, 0); vec3 V = normalize(cameraPosition - vW);
  vec3 alb = texture2D(map, vW.xz / rep).rgb;
  alb *= .9 + .2 * vn(vW.xz * 1.3);
  alb *= .9 + .2 * fbm(vW.xz * 7.);
  alb *= 1. - .14 * smoothstep(.62, .72, fbm(vW.xz * .9 + 11.));
  vec3 d, s, a; lightAt(vW, N, V, 30., d, s, a);
  vec3 c = alb * (d + a * .7) + s * shine * vec3(1., .97, .9);
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
const CEIL_FS = `
uniform sampler2D map;
void main(){
  vec3 N = vec3(0, -1, 0); vec3 V = normalize(cameraPosition - vW);
  vec2 q = vec2((vW.x + .2) / 1.2, (vW.z - 1.2) / 1.2);
  vec3 alb = texture2D(map, q).rgb;
  vec2 tile = floor(vec2((vW.x + .2) / .6, (vW.z - 1.2) / 1.2));
  float hs = h21(tile); alb *= .95 + .08 * hs;
  vec2 f0 = fract(vec2((vW.x + .2) / .6, (vW.z - 1.2) / 1.2));
  float kind = h21(tile + 71.);
  if (kind > .95) alb *= mix(vec3(.93, .88, .72), vec3(.82, .72, .5), smoothstep(.2, .5, length(f0 - .5)));
  if (kind > .975) { vec2 g = (f0 - .5) * vec2(1., 2.); float sq = step(max(abs(g.x), abs(g.y)), .38);
    float slot = step(.5, fract(g.y * 11.)); alb = mix(alb, mix(vec3(.2, .19, .16), vec3(.78, .76, .7), slot), sq); }
  vec3 d, s, a; lightAt(vW - vec3(0, .05, 0), N, V, 0., d, s, a);
  gl_FragColor = vec4(fogA(alb * (d * .55 + a * 1.05), vW, a), 1.);
}`;
const TROF_FS = `
uniform sampler2D map; uniform float uEmit;
void main(){
  vec2 cell = vec2(floor((vW.x - ${LOX.toFixed(2)}) / ${LX.toFixed(2)} + .5), floor((vW.z - ${LOZ.toFixed(2)}) / ${LZ.toFixed(2)} + .5));
  vec4 L = texture2D(uLights, (cell + ${LOFF}.5) / ${LN}.);
  vec3 tx = texture2D(map, vUv).rgb;
  float glow = smoothstep(.75, .95, dot(tx, vec3(.33)));
  vec3 c = mix(tx * .25 * (L.rgb * .3 + .05), tx * L.rgb * uEmit, glow);
  gl_FragColor = vec4(fog(c, vW), 1.);
}`;
const PAINT_FS = `
uniform sampler2D map; uniform vec3 color; uniform float useMap, shin, spec, emit;
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  vec3 alb = color; if (useMap > .5) alb *= texture2D(map, vUv).rgb;
  vec3 d, s, a; lightAt(vW + N * .02, N, V, shin, d, s, a);
  vec3 c = alb * (d + a) + s * spec + alb * emit;
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
const SIL_FS = `
uniform sampler2D map;
void main(){
  vec4 tx = texture2D(map, vUv); if (tx.a < .5) discard;
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  vec3 d, s, a; lightAt(vW + N * .05, N, V, 0., d, s, a);
  // tx.rgb > 0 marks the holes of the key's bow (its "face"): they let the amber behind show through
  vec3 c = mix(vec3(.012, .011, .009) * (d + a), vec3(1., .55, .16) * 1.6, tx.r);
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
export function silhouetteMat(map) { const m = mat(SIL_FS, { map: { value: map } }); m.side = THREE.DoubleSide; return m; }
export function paint(o = {}) {
  return mat(PAINT_FS, {
    map: { value: o.map || null }, color: { value: new THREE.Color(o.color ?? '#ffffff') }, useMap: { value: o.map ? 1 : 0 },
    shin: { value: o.shin ?? 0 }, spec: { value: o.spec ?? 0 }, emit: { value: o.emit ?? 0 },
  });
}

// ———————————————— Geometry ————————————————
function boxInto(B, x0, y0, z0, x1, y1, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const ni = g.toNonIndexed();
  B.p.push(...ni.attributes.position.array); B.n.push(...ni.attributes.normal.array); B.u.push(...ni.attributes.uv.array);
}
const bucket = () => ({ p: [], n: [], u: [] });
function merged(B) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
  return g;
}

export function buildWorld(scene) {
  const T = { ship: TX.shipWall(), part: TX.partition(), lino: TX.lino(), carpet: TX.carpet(), ceil: TX.ceiling(), trof: TX.troffer() };
  const B = bucket();
  for (const w of WALLS) {
    if (w.a === 'x') boxInto(B, w.s0, 0, w.c - WT / 2, w.s1, H, w.c + WT / 2);
    else boxInto(B, w.c - WT / 2, 0, w.s0, w.c + WT / 2, H, w.s1);
  }
  const wallShip = mat(WALL_FS, { map: { value: T.ship }, rep: { value: new THREE.Vector2(1.2, 1.2) }, kick: { value: new THREE.Color('#3e4a3f') }, kickH: { value: .12 }, tideAmt: { value: .4 } });
  const wallArch = mat(WALL_FS, { map: { value: T.part }, rep: { value: new THREE.Vector2(1.0, 1.0) }, kick: { value: new THREE.Color('#6d6b63') }, kickH: { value: .08 }, tideAmt: { value: 1 } });
  const walls = new THREE.Mesh(merged(B), wallShip); scene.add(walls);
  const floorShip = mat(FLOOR_FS, { map: { value: T.lino }, rep: { value: 1.2 }, shine: { value: .08 } });
  const floorArch = mat(FLOOR_FS, { map: { value: T.carpet }, rep: { value: .9 }, shine: { value: .01 } });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), floorShip);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -20); scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), mat(CEIL_FS, { map: { value: T.ceil } }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, -20); scene.add(ceil);
  const tp = [], tn = [], tu = [];
  for (const L of LIGHTS) {
    const x0 = L.x - .3, x1 = L.x + .3, z0 = L.z - .6, z1 = L.z + .6, y = H - .004;
    tp.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1);
    for (let k = 0; k < 6; k++) tn.push(0, -1, 0);
    tu.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  }
  const trofMat = mat(TROF_FS, { map: { value: T.trof }, uEmit: { value: 5.0 } });
  scene.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)), trofMat));
  const look = arch => { walls.material = arch ? wallArch : wallShip; floor.material = arch ? floorArch : floorShip; };
  return { look, trofMat };
}

// A sheet taped flat on a vertical surface. face: normal direction yaw (0 = facing +z / south, π/2 = facing +x / east, −π/2 = facing west)
function sheet(group, map, x, y, z, yaw, w = .34, h = .46, rz = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paint({ map })); s.position.set(0, y, .002); s.rotation.z = rz; g.add(s);
  for (const [px, py, r] of [[-w / 2 + .02, y + h / 2 - .02, .5], [w / 2 - .02, y + h / 2 - .015, -.4]]) {
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(.06, .02), paint({ color: '#d8c98a' })); tp.position.set(px, py, .004); tp.rotation.z = r; g.add(tp);
  }
  group.add(g); g.userData = { w, h, y }; return g;
}

export const NOTICE_SPECS = {
  proc: { head: ['ODYSSEY 9 · A BORDO', 'FORM. O-9 (REV. 4)'], title: ['PROCEDIMIENTO', 'NOCTURNO'],
    rules: ['Si oye su voz, no conteste.'], foot: ['Gracias por su colaboración.', 'Mando de misión'], seed: 5, age: .7 },
  A: { head: ['ARCHIVO DE MISIONES', 'CONSULTA 2011'], title: ['ODYSSEY 9'], body: ['Sin registros.'], stamp: 'NO EXISTE', seed: 7, age: .4 },
  B: { head: ['AVISO', '21.11.2026'], title: ['«CAJA NEGRA»'], body: ['Las grabaciones publicadas son:'], stamp: 'FALSAS', seed: 8, age: .3 },
  C: { head: ['AVISO', '21.11.2026'], title: ['«CAJA NEGRA»'], body: ['Las grabaciones publicadas son:'], stamp: 'REALES', seed: 9, age: .3 },
  D: { head: ['AVISO', '21.11.2O26'], title: ['«CAJA NEGRA»'], body: ['Las grabaciones publicadas son:'], stamp: 'FALSAS?', seed: 10, age: .35 },
  E: { head: ['AVISO', '21.11.2011'], title: ['«CAJA NEGRA»'], body: ['Las grabaciones publicadas son:'], stamp: 'LLAVES', seed: 11, age: .5 },
};

export function buildProps(scene) {
  const ship = new THREE.Group(), arch = new THREE.Group(); scene.add(ship, arch);
  const out = { ship, arch, sheets: {} };
  // ——— Ship ———
  const frameM = paint({ color: '#7f8c79', shin: 30, spec: .08 }), railM = paint({ color: '#5c6658', shin: 60, spec: .25 });
  const FB = bucket();
  for (const z of [-2.6, -7.0, -12.0, -18.0, -24.0, -30.0, -36.0]) {   // bulkhead frames
    boxInto(FB, AW + .08, 0, z - .1, AW + .22, H, z + .1); boxInto(FB, AE - .22, 0, z - .1, AE - .08, H, z + .1);
    boxInto(FB, AW + .08, 2.28, z - .1, AE - .08, H, z + .1);
  }
  ship.add(new THREE.Mesh(merged(FB), frameM));
  const RB = bucket();
  for (const [a, b] of [[3, -7.85], [-9.25, -13], [-15.6, -26], [-28, -39.8]]) boxInto(RB, AW + .08, .98, b, AW + .14, 1.03, a);
  for (const [a, b] of [[3, -14.8], [-17.2, -30], [-32, -39.8]]) boxInto(RB, AE - .14, .98, b, AE - .08, 1.03, a);
  ship.add(new THREE.Mesh(merged(RB), railM));
  // bulkhead sign under the header at z=−12, facing the camera (south)
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .3), paint({ map: TX.bulkSign('MÓDULO C', 'ÓRBITA DE CALISTO') })); s.position.set(0.05, 2.12, -11.88); ship.add(s); out.signM = s; }
  // the porthole on the end wall: Jupiter, emissive so it blooms (the only saturated colour)
  {
    const p = new THREE.Mesh(new THREE.CircleGeometry(.62, 48), paint({ map: TX.jupiter(), color: '#ffffff', emit: 7 }));
    p.position.set(0.05, 1.5, ZEND + WT / 2 + .004); ship.add(p);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.66, .06, 10, 48), paint({ color: '#8c9786', shin: 40, spec: .2 }));
    ring.position.copy(p.position); ring.position.z += .02; ship.add(ring);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(.16, .08, .06), paint({ color: '#ffb54a', emit: 12 })); lamp.position.set(0.05, 2.25, ZEND + .12); ship.add(lamp);
  }
  // the side porthole: it looks out on Jupiter (parallax shader); a key will land on it from outside
  {
    const WX = AW + WT / 2, wy = 1.36, wz = -8.55;
    const w = new THREE.Mesh(new THREE.CircleGeometry(.6, 64), windowMat({ jc: new THREE.Vector3(-62, 3, 4), jr: 19, cc: new THREE.Vector3(-40, 2.6, -20), cr: 1.1 }));
    w.position.set(WX + .003, wy, wz); w.rotation.y = Math.PI / 2; ship.add(w); out.win = w;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.64, .07, 12, 64), paint({ color: '#8c9786', shin: 40, spec: .25 }));
    ring.position.set(WX + .03, wy, wz); ring.rotation.y = Math.PI / 2; ship.add(ring);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), paint({ color: '#6f7a6a', shin: 60, spec: .4 })); b.position.set(WX + .09, wy + Math.sin(a) * .64, wz + Math.cos(a) * .64); ship.add(b); }
    out.winAt = { x: WX, y: wy, z: wz };
  }
  // ——— Archive ———
  const shelfM = paint({ color: '#7d7f78', shin: 40, spec: .12 });
  const boxMs = [0, 1, 2].map(k => paint({ map: TX.box(200 + k), color: ['#ffffff', '#e8dcc0', '#d6c7a3'][k] }));
  const SB = bucket(), BB = [bucket(), bucket(), bucket()], R = mulberry(4242);
  const BOARDS = [.08, .52, .96, 1.40, 1.84];
  // shelf unit along a wall: axis 'z' (unit runs along z, front faces ±x) or 'x'
  function unit(axis, c, s0, s1, dir, skip = []) {
    const D = .42;
    const f0 = c + dir * (WT / 2), f1 = c + dir * (WT / 2 + D);
    const lo = Math.min(f0, f1), hi = Math.max(f0, f1);
    const put = (a0, y0, a1, y1, b0, b1, Bk) => axis === 'z' ? boxInto(Bk, b0, y0, a0, b1, y1, a1) : boxInto(Bk, a0, y0, b0, a1, y1, b1);
    for (let a = s0; a < s1 - .01; a += 1.0) {
      const a1 = Math.min(s1, a + 1.0);
      put(a, 0, a + .04, 2.1, lo, hi, SB); put(a1 - .04, 0, a1, 2.1, lo, hi, SB);
      for (const y of BOARDS) {
        put(a, y, a1, y + .025, lo, hi, SB);
        if (skip.some(([q0, q1, yy]) => a < q1 && a1 > q0 && Math.abs(y - yy) < .01)) continue;
        let p = a + .05;
        while (p < a1 - .3) {
          const w = .3 + R() * .14, h = .26 + R() * .1, d = .3 + R() * .08;
          if (R() < .12) { p += w + .05; continue; }
          const b0 = dir > 0 ? lo + .03 : hi - .03 - d, b1 = b0 + d;
          put(p, y + .025, p + w, Math.min(y + .025 + h, y + .42), b0, b1, BB[Math.floor(R() * 3)]);
          p += w + .02 + R() * .05;
        }
      }
    }
  }
  // main corridor: shelves along both walls, with gaps for the notices and the doorways
  for (const [a, b] of [[-6.4, 2.6], [-12.2, -8.4], [-25.4, -15.6]]) unit('z', AW, a, b, 1);
  for (const [a, b] of [[-9.6, 2.6], [-14.6, -11.6], [-29.6, -17.4]]) unit('z', AE, a, b, -1);
  // the side aisle: shelves on its two long walls (a gap on the north one where the camera is set down) and the end shelf with the box
  unit('x', AISLE.z1, 1.4, 4.4, -1, [[2.4, 3.4, .96]]); unit('x', AISLE.z0, 1.4, 4.4, 1);
  arch.add(new THREE.Mesh(merged(SB), shelfM)); BB.forEach((b, k) => arch.add(new THREE.Mesh(merged(b), boxMs[k])));
  { // end shelf: a single unit, empty but for one box
    const EB = bucket(), x1 = AISLE.x1 - WT / 2, x0 = x1 - .42;
    boxInto(EB, x0, 0, -16.55, x1, 2.1, -16.51); boxInto(EB, x0, 0, -15.49, x1, 2.1, -15.45);
    for (const y of BOARDS) boxInto(EB, x0, y, -16.55, x1, y + .025, -15.45);
    arch.add(new THREE.Mesh(merged(EB), shelfM));
    const jb = new THREE.Group(); jb.position.set(x1 - .21, 1.4 + .025, -16.0);
    const white = paint({ color: '#d8d4ca', shin: 40, spec: .3 }), foil = goldMat({ color: '#e0a23a', shin: 50 }), cell = paint({ map: TX.solar(), shin: 80, spec: .5 }), metal = paint({ color: '#8a8c88', shin: 60, spec: .4 });
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .16, 8), metal); stand.position.y = .08; jb.add(stand);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .015, 24), paint({ color: '#2a2724', shin: 40, spec: .2 })); base.position.y = .008; jb.add(base);
    const sc = new THREE.Group(); sc.position.y = .22; sc.rotation.x = .5; jb.add(sc);
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .055, 6), foil); sc.add(bus);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(.055, 24, 8, 0, Math.PI * 2, 0, .9), white); dish.position.y = .05; dish.rotation.x = Math.PI; sc.add(dish);
    const feed = new THREE.Mesh(new THREE.CylinderGeometry(.004, .008, .05, 8), white); feed.position.y = .055; sc.add(feed);
    for (let k = 0; k < 3; k++) {   // three long solar wings
      const arm = new THREE.Group(); arm.rotation.y = k * Math.PI * 2 / 3 + .4; sc.add(arm);
      const p = new THREE.Mesh(new THREE.BoxGeometry(.34, .004, .075), cell); p.position.x = .23; arm.add(p);
      const yoke = new THREE.Mesh(new THREE.BoxGeometry(.06, .006, .01), metal); yoke.position.x = .055; arm.add(yoke);
      if (k === 0) { const boom = new THREE.Mesh(new THREE.BoxGeometry(.06, .02, .02), white); boom.position.x = .43; arm.add(boom); }
    }
    arch.add(jb); out.juno = sc;
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(.06, .07, .2), paint({ color: '#ffb54a', emit: 12 })); lamp.position.set(x1 - .05, 2.3, -16.0); arch.add(lamp);
  }
  return out;
}

// ———————————————— Gold (the keys' metal) and skin: same corridor lights + a camcorder lamp; vertex colours darken pupils and mouths ————————————————
const GOLD_VS = `
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec3 vC; varying vec3 vL;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vL = position;
#ifdef USE_COLOR
  vC = color;
#else
  vC = vec3(1.);
#endif
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const GOLD_FS = `
uniform vec3 color; uniform float metal, shin, uCamI; uniform vec4 hits[5];
varying vec3 vC; varying vec3 vL;
void main(){
  float edge = 0.;
  for (int i = 0; i < 5; i++) { vec4 h = hits[i]; if (h.w <= 0. || vL.z < .2) continue;   // bullet holes: a ragged hole and cracks running out of it
    vec3 q = vL - h.xyz; float dd = length(q.xy), n = fbm(vL.xy * 22. + float(i) * 7.);
    if (dd < h.w * (.55 + .7 * n)) discard;
    float ang = atan(q.y, q.x) + n * 1.2, ln = abs(sin(ang * 3.5 + float(i)));
    float reach = h.w * (2.6 + 1.8 * fbm(vec2(ang * 3., float(i))));
    if (dd < reach && ln < .07 * (1. - dd / reach)) discard;
    edge = max(edge, 1. - smoothstep(0., h.w * 1.4, dd - h.w * .6)); }
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  vec3 d, s, a; lightAt(vW + N * .02, N, V, shin, d, s, a);
  vec3 lc = cameraPosition + vec3(0., .06, 0.) - vW; float l2 = dot(lc, lc); vec3 ll = lc * inversesqrt(l2);
  float camD = uCamI * max(dot(N, ll), 0.) / (l2 + .12), camS = uCamI * pow(max(dot(N, normalize(ll + V)), 0.), shin) / (l2 + .12);
  vec3 alb = color * vC * (1. - .55 * edge);
  float fres = pow(1. - max(dot(N, V), 0.), 2.);
  vec3 R = reflect(-V, N);
  float lum = dot(d * .2 + a, vec3(.333)) + camD * .1;
  float envv = mix(.03, 1.3, smoothstep(.15, .95, R.y)) + .6 * pow(max(dot(R, ll), 0.), 12.) * uCamI;
  vec3 tint = mix(vec3(1.), alb, metal);
  vec3 c = alb * (d + a + camD) * (1. - .7 * metal) + tint * (s + camS) * (.15 + 1.6 * metal) * vC + metal * alb * vC * envv * lum * (1.1 + 2.5 * fres);
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
export function goldMat(o = {}) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uCamI: U.uCamI, color: { value: new THREE.Color(o.color ?? '#ffb83d') }, metal: { value: o.metal ?? 1 }, shin: { value: o.shin ?? 70 },
    hits: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4(0, 0, 0, 0)) } }, vertexShader: GOLD_VS, fragmentShader: COMMON + GOLD_FS, vertexColors: !!o.vc });
  m.side = THREE.DoubleSide; return m;
}
U.uCamI = { value: 0 };

// A porthole that looks out: rays from the camera hit Jupiter and Callisto far outside (correct parallax), stars behind
const WIN_FS = `
uniform vec3 jc, cc; uniform float jr, cr;
float hitS(vec3 ro, vec3 rd, vec3 c, float r){ vec3 oc = ro - c; float b = dot(oc, rd), q = dot(oc, oc) - r * r, h = b * b - q; return h < 0. ? -1. : -b - sqrt(h); }
void main(){
  vec3 rd = normalize(vW - cameraPosition);
  vec3 c = vec3(0.); float st = h21(floor(rd.yz * 900.)); c += vec3(1., .95, .85) * step(.997, st) * .8;
  vec3 sun = normalize(vec3(.75, .3, .25));
  float tc = hitS(vW, rd, cc, cr);
  float tj = hitS(vW, rd, jc, jr);
  if (tj > 0. && (tc < 0. || tj < tc)) { vec3 n = normalize(vW + rd * tj - jc);
    float lat = n.y, w = fbm(vec2(atan(n.z, n.x) * 3. + uTime * .01, lat * 4.));
    float b = lat * 17. + w * 2.2 + sin(atan(n.z, n.x) * 6. + lat * 30.) * .25;
    vec3 al = mix(vec3(.92, .7, .45), vec3(.58, .3, .15), .5 + .5 * sin(b));
    al = mix(al, vec3(.95, .86, .7), smoothstep(.55, .95, sin(b * .5 + 1.)) * .4);
    vec2 rs = vec2(atan(n.z, n.x) - .4, (lat + .32) * 2.2); al = mix(al, vec3(.75, .28, .12), smoothstep(.16, .06, length(rs)) * .9);
    c = al * (pow(max(dot(n, sun), 0.), .8) * .62 + .02); }
  if (tc > 0. && (tj < 0. || tc < tj)) { vec3 n = normalize(vW + rd * tc - cc);
    float cr2 = fbm(n.xy * 9. + 3.) * .6 + h21(floor(n.xy * 40.)) * .1;
    c = vec3(.55, .52, .48) * (.55 + cr2) * (max(dot(n, sun), 0.) * 1.2 + .02); }
  vec3 V = normalize(cameraPosition - vW);
  c += vec3(.6, .7, .62) * pow(1. - abs(dot(normalize(vN), V)), 4.) * .25;   // glass sheen
  gl_FragColor = vec4(c * 1.6, 1.);
}`;
export function windowMat(o) { return mat(WIN_FS, { jc: { value: o.jc }, jr: { value: o.jr }, cc: { value: o.cc }, cr: { value: o.cr } }); }
