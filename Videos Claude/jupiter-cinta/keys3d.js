// The creatures, in 3D: an antique brass key whose bow is a human face (open mouth, staring pupils), standing on too many legs;
// and the copy: a crew member in a jumpsuit whose head is that face. Its gold shell breaks under bullets; a human face is underneath.
import * as THREE from 'three';
import { goldMat, paint } from './world.js';

const gs = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - (((y - cy) / ry) ** 2));
// Relief of the face on the front of a unit sphere; m = mouth opening 0..1. Returns [height, albedo]
function relief(x, y, m) {
  let h = .1 * gs(x, y, 0, .4, .55, .08)                                             // brow ridge
    + .05 * (gs(x, y, -.26, .33, .16, .05) + gs(x, y, .26, .33, .16, .05))           // knotted brows
    - .17 * (gs(x, y, -.34, .19, .17, .12) + gs(x, y, .34, .19, .17, .12))           // sockets
    + .16 * (gs(x, y, -.34, .18, .11, .09) + gs(x, y, .34, .18, .11, .09))           // eyeballs, bulging
    + .2 * gs(x, y, 0, -.08, .09, .2) + .12 * gs(x, y, 0, -.2, .15, .07)              // nose
    - .05 * (gs(x, y, -.07, -.24, .04, .03) + gs(x, y, .07, -.24, .04, .03))
    + .07 * (gs(x, y, -.43, -.16, .2, .18) + gs(x, y, .43, -.16, .18, .18))          // cheeks
    - .04 * (gs(x, y, -.2, -.33, .05, .14) + gs(x, y, .2, -.33, .05, .14))           // folds nose→mouth
    + .06 * gs(x, y, 0, -.86, .26, .12)                                              // chin
    - .025 * (gs(x, y, 0, .6, .5, .025) + gs(x, y, 0, .69, .45, .025));              // forehead lines
  const ry = .05 + .2 * m, my = -.5 - .07 * m, rx = .26 + .04 * m;
  const e = Math.hypot(x / rx, (y - my) / ry);
  h += .07 * Math.exp(-(((e - 1) / .22) ** 2));                                      // lips
  let alb = 1;
  if (e < 1) { h -= .4 * (1 - e * e) ** .5; alb = .05 + .2 * e; }                    // the open mouth: a dark hole
  for (const sx of [-.34, .34]) { const p = Math.hypot(x - sx * .94, y - .16); if (p < .06) alb = .04; else if (p < .08) alb = .3; }   // pupils, staring a little inward
  if (alb > .9) alb = Math.max(.35, 1 + Math.min(0, h) * 3.2);                       // cavities darker
  return [h, alb];
}
// Face sphere with the relief on its front half; returns geometry with two position sets (mouth shut / screaming) to blend
function faceGeo() {
  const g = new THREE.SphereGeometry(1, 120, 90);
  const P = g.attributes.position, n = P.count;
  const A = new Float32Array(n * 3), B = new Float32Array(n * 3), C = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = Math.min(1, Math.max(0, z / .45));
    const [h0] = relief(x, y, .15), [h1, alb] = relief(x, y, 1);
    for (const [arr, h] of [[A, h0], [B, h1]]) { const r = 1 + h * w * w; arr[i * 3] = x * r; arr[i * 3 + 1] = y * r; arr[i * 3 + 2] = z * r; }
    const a = 1 + (alb - 1) * w; C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = a;
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.userData = { A, B, m: -1 };
  return g;
}
function setMouth(g, m) {
  if (Math.abs(g.userData.m - m) < .03) return; g.userData.m = m;
  const { A, B } = g.userData, P = g.attributes.position.array;
  for (let i = 0; i < P.length; i++) P[i] = A[i] + (B[i] - A[i]) * m;
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}
// Capsule between two points, re-posable
function limb(mat, r) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 3, 8), mat);
  m.set = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length();
    m.position.copy(a).addScaledVector(d, .5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    m.scale.set(1, Math.max(.01, (L + r) / (1 + 2 * r)), 1);
  };
  return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ———— The key: origin = centre of the face; the shaft hangs along −y; the face looks along +z ————
const NLEG = 10;
export function makeKey(scene) {
  const gold = goldMat({ vc: true }), plain = goldMat(), dark = goldMat({ color: '#8a5a1c', shin: 30 });
  const g = new THREE.Group(); scene.add(g);
  const fg = faceGeo(); const face = new THREE.Mesh(fg, gold); face.scale.set(.13, .155, .1); g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 10, 48), plain); rim.scale.set(.138, .162, .14); rim.position.z = -.01; g.add(rim);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(.055, .017, 10, 32), plain); loop.position.y = .205; g.add(loop);
  const add = (geo, y, m = plain) => { const k = new THREE.Mesh(geo, m); k.position.y = y; g.add(k); return k; };
  add(new THREE.CylinderGeometry(.035, .05, .05, 20), -.18); add(new THREE.TorusGeometry(.04, .012, 8, 20), -.215).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.024, .024, .44, 16), -.44, plain);
  add(new THREE.TorusGeometry(.03, .01, 8, 20), -.3).rotation.x = Math.PI / 2;
  for (const [y, w, h] of [[-.6, .13, .06], [-.645, .09, .035], [-.56, .06, .03]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .022), plain); b.position.set(w / 2, y, 0); g.add(b); }
  add(new THREE.SphereGeometry(.026, 12, 8), -.665);
  // legs: hips along the shaft, two segments each, thin
  const legs = [];
  for (let k = 0; k < NLEG; k++) {
    const a = limb(dark, .011), b = limb(dark, .008); g.add(a, b);
    legs.push({ a, b, th: (k / NLEG) * Math.PI * 2 + .3, hy: -.26 - (k % 5) * .07 });
  }
  // o: {x,y,z, yaw, pitch, roll, s, mouth, ph (gait), fly 0..1, floor (world y of the floor)}
  g.pose = o => {
    g.visible = true;
    const s = o.s ?? 1; g.scale.setScalar(s);
    g.position.set(o.x, o.y, o.z); g.rotation.set(o.pitch ?? 0, o.yaw ?? 0, o.roll ?? 0, 'YXZ');
    setMouth(fg, o.mouth ?? .3);
    const fl = o.fly ?? 0, ph = o.ph ?? 0, fy = ((o.floor ?? 0) - o.y) / s;   // floor in local units (upright key)
    for (const [k, L] of legs.entries()) {
      const c = Math.cos(L.th), sn = Math.sin(L.th), hip = V(c * .025, L.hy, sn * .025);
      const stepP = ph + k * 2.39, lift = Math.max(0, Math.sin(stepP)) * .09, swing = Math.cos(stepP) * .1;
      const reach = .5 + (k % 3) * .08;
      const footW = V(c * reach + swing * .3, fy + lift, sn * reach + swing);
      const kneeW = V(c * reach * .6, L.hy + .22 + (k % 2) * .05, sn * reach * .6);
      const fw = Math.sin(ph * 1.7 + k * 1.3) * .08;                                  // flying: legs dangle and claw
      const footF = V(c * .2 + fw, L.hy - .38 + Math.abs(fw), sn * .2 - .12 - fw), kneeF = V(c * .2, L.hy - .06, sn * .2 + .04);
      const foot = footW.lerp(footF, fl), knee = kneeW.lerp(kneeF, fl);
      L.a.set(hip, knee); L.b.set(knee, foot);
    }
  };
  g.visible = false;
  return g;
}

// ———— The copy: a crew member; its head is the face (gold shell) over a human face ————
export function makeCopy(scene) {
  const g = new THREE.Group(); scene.add(g);
  const suit = paint({ color: '#4b5866', shin: 8, spec: .03 }), boot = paint({ color: '#1d1b19', shin: 30, spec: .1 }), hand = goldMat({ color: '#d9a443', shin: 40 });
  const P = {};
  for (const [n, r, m] of [['thL', .075, suit], ['thR', .075, suit], ['shL', .06, suit], ['shR', .06, suit], ['uaL', .05, suit], ['uaR', .05, suit], ['faL', .042, suit], ['faR', .042, suit], ['fiL', .028, hand], ['fiR', .028, hand]]) { P[n] = limb(m, r); g.add(P[n]); }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .42, 6, 16), suit); torso.scale.set(1, 1, .62); g.add(torso);
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .12, 4, 12), suit); pelvis.rotation.z = Math.PI / 2; pelvis.scale.set(1, 1, .7); g.add(pelvis);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(.11, .09, .27), boot), bootR = bootL.clone(); g.add(bootL, bootR);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.09, .03, 8, 20), suit); collar.rotation.x = Math.PI / 2; g.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.05, .055, .14, 12), hand); g.add(neck);
  const head = new THREE.Group(); g.add(head);
  const shell = goldMat({ vc: true }), skin = goldMat({ vc: true, color: '#c99474', metal: 0, shin: 12 }), skinEar = goldMat({ color: '#d0a050' });
  const fg = faceGeo(), sg = faceGeo();
  const fm = new THREE.Mesh(fg, shell); fm.scale.set(.105, .13, .115); head.add(fm);
  const sm = new THREE.Mesh(sg, skin); sm.scale.set(.098, .122, .104); head.add(sm);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(.04, .013, 8, 24), goldMat()); loop.position.y = .16; head.add(loop);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, Math.PI * .92, Math.PI * 1.16, 0, Math.PI * .62), paint({ color: '#17120f', shin: 20, spec: .05 }));
  hair.scale.set(.112, .138, .122); hair.position.set(0, .01, -.004); head.add(hair);
  for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), skinEar); ear.scale.set(.012, .03, .02); ear.position.set(sx * .104, -.005, -.01); head.add(ear); }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .3, 12), goldMat()); shaft.rotation.x = Math.PI / 2; shaft.position.set(0, -.02, -.2); head.add(shaft);
  const bit = new THREE.Mesh(new THREE.BoxGeometry(.02, .07, .08), goldMat()); bit.position.set(0, -.055, -.31); head.add(bit);
  const hits = shell.uniforms.hits.value;
  // o: {x, z, yaw (body faces +z rotated by yaw), head (extra head yaw), tilt, ph (gait phase), amp (stride), mouth, arms 0..1 (reach), hits: [[x,y,r]...] in face units}
  g.pose = o => {
    g.visible = true;
    g.position.set(o.x, 0, o.z); g.rotation.y = o.yaw ?? 0; g.scale.setScalar(.95);
    const ph = o.ph ?? 0, amp = o.amp ?? 0, bob = Math.abs(Math.sin(ph)) * .03 * amp;
    const hipY = .92 + bob, sw = Math.sin(ph) * .32 * amp, lift = k => Math.max(0, Math.cos(ph + k * Math.PI)) * .12 * amp;
    for (const [sd, th, sh, bt, k] of [[-1, P.thL, P.shL, bootL, 0], [1, P.thR, P.shR, bootR, 1]]) {
      const f = (k ? -sw : sw), hip = V(sd * .1, hipY, 0), knee = V(sd * .1, .5 + lift(k), f * .5 + .04), ank = V(sd * .1, .09 + lift(k) * .6, f);
      th.set(hip, knee); sh.set(knee, ank); bt.position.set(sd * .1, ank.y - .045, ank.z + .05);
    }
    pelvis.position.set(0, hipY + .02, 0);
    torso.position.set(0, hipY + .36, .0); torso.rotation.x = .05;
    const shY = hipY + .6, reach = o.arms ?? 0;
    for (const [sd, ua, fa, fi, k] of [[-1, P.uaL, P.faL, P.fiL, 0], [1, P.uaR, P.faR, P.fiR, 1]]) {
      const a = (k ? sw : -sw) * .5, sh = V(sd * .22, shY, 0);
      const el = V(sd * .26, shY - .3 + reach * .22, a * .3 + reach * .3), wr = V(sd * .25, shY - .62 + reach * .5, a * .5 + reach * .62);
      ua.set(sh, el); fa.set(el, wr); fi.set(wr, wr.clone().add(V(0, -.09 + reach * .07, reach * .1)));
    }
    collar.position.set(0, shY + .04, 0); neck.position.set(0, shY + .1, 0);
    head.position.set(0, shY + .27, .01); head.rotation.set(o.tilt ?? 0, o.head ?? 0, o.roll ?? 0, 'YXZ');
    setMouth(fg, o.mouth ?? .2); setMouth(sg, Math.min(1, (o.mouth ?? .2) + .5));
    const H = o.hits || [];
    for (let i = 0; i < 5; i++) { const h = H[i]; if (h) hits[i].set(h[0], h[1], 1.05, h[2]); else hits[i].set(0, 0, 0, 0); }
  };
  g.visible = false;
  return g;
}

// ———— Gold shards knocked off by bullets: ballistic, they bounce once off the floor ————
export function makeShards(scene, n = 36) {
  const m = goldMat({ shin: 90 }), L = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.012 + (i % 5) * .005), m); s.visible = false; scene.add(s);
    L.push(s);
  }
  // bursts: [{t, x, y, z, dir:[x,z] toward camera}]; deterministic per index
  return (t, bursts) => {
    L.forEach((s, i) => {
      const b = bursts[i % bursts.length]; s.visible = false;
      if (!b || t < b.t || t > b.t + 1.6) return;
      const dt = t - b.t, r = k => Math.sin(i * 12.9898 + k * 78.233) * .5 + .5;
      const vx = (r(1) - .5) * 1.6 + b.dir[0] * (.6 + r(2)), vz = (r(3) - .5) * 1.6 + b.dir[1] * (.6 + r(2)), vy = .5 + r(4) * 1.8;
      let y = b.y + vy * dt - 4.9 * dt * dt;
      if (y < .01) y = .01 + Math.abs(Math.sin(dt * 9)) * .02 * Math.max(0, 1 - dt);
      s.position.set(b.x + vx * dt, y, b.z + vz * dt); s.rotation.set(dt * 13 * r(5), dt * 9 * r(6), 0); s.visible = true;
    });
  };
}
