// Card construction kit: flat-shaded pieces of coloured paper with vertex colours, merged into one mesh per object group.
// Every call to obj() starts a new object: the renderer draws the white cut margin around objects, never inside them.
import * as THREE from 'three';
import {Pt, rnd} from '../kit/paper';

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
export const RIM = '#fff4e2'; // cut edge of a sheet

let paper: THREE.CanvasTexture | null = null;
export const paperTex = () => { // soft mottling + short fibres, mean 0.5
	if (paper) return paper;
	const cv = document.createElement('canvas'); cv.width = cv.height = 512;
	const g = cv.getContext('2d')!, r = rng(11);
	g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, q = 30 + r() * 70, l = r() > 0.5; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { const h = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); h.addColorStop(0, l ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.09)'); h.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = h; g.fillRect(x + dx - q, y + dy - q, 2 * q, 2 * q); } }
	for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.3, l = 5 + r() * 14; g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
	paper = new THREE.CanvasTexture(cv); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.anisotropy = 4;
	return paper;
};

type Pic = {draw: (g: CanvasRenderingContext2D) => void; size: [number, number]; m: THREE.Matrix4; w: number; h: number; lit: number};
let NEXT = 1;
export class Kit {
	private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private inf: number[] = [];
	private id = 0; private e = 0; private m = new THREE.Matrix4(); private c = new THREE.Color();
	pics: Pic[] = [];
	constructor(private w = 1) { this.obj(w); }
	/** new object with its own cut margin; w = margin width factor (0 = none, for walls, floors, far scenery) */
	obj(w = 1) { this.w = w; this.id = w ? (NEXT = (NEXT % 1200) + 1) : 0; this.e = 0; return this; }
	glow(e: number) { this.e = e; return this; }
	/** run fn in a local frame */
	at(x: number, y: number, z: number, ry: number, fn: () => void, s: number | [number, number, number] = 1, rx = 0, rz = 0) {
		const old = this.m, k = Array.isArray(s) ? V(...s) : V(s, s, s), d = Math.PI / 180;
		this.m = old.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx * d, ry * d, rz * d, 'YXZ')), k)); fn(); this.m = old; return this;
	}
	tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: string) {
		const [p, q, r] = [a, b, c].map((v) => v.clone().applyMatrix4(this.m)), n = q.clone().sub(p).cross(r.clone().sub(p)).normalize(); this.c.set(color);
		for (const v of [p, q, r]) { this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.col.push(this.c.r, this.c.g, this.c.b); this.inf.push(this.id, this.w, this.e); }
	}
	quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, color: string) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
	/** box by min corner and size centre-based in x,z: x,y,z = centre of the base */
	box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, top = color) {
		const a = [V(x - w / 2, y, z - d / 2), V(x + w / 2, y, z - d / 2), V(x + w / 2, y, z + d / 2), V(x - w / 2, y, z + d / 2)], b = a.map((v) => v.clone().setY(y + h));
		this.quad(a[3], a[2], b[2], b[3], color); this.quad(a[1], a[0], b[0], b[1], color); this.quad(a[0], a[3], b[3], b[0], color); this.quad(a[2], a[1], b[1], b[2], color);
		this.quad(b[3], b[2], b[1], b[0], top); this.quad(a[0], a[1], a[2], a[3], color);
		return this;
	}
	/** flat cut-out in the local xy plane, thickness d toward +z, with a pale rim */
	sheet(pts: Pt[], d: number, color: string, rim = RIM, holes: Pt[][] = []) {
		const ccw = (p: Pt[], want: boolean) => { const v = p.map(([x, y]) => new THREE.Vector2(x, y)); return THREE.ShapeUtils.isClockWise(v) === want ? v.reverse() : v; };
		const o = ccw(pts, true), hs = holes.map((h) => ccw(h, false)), all = [o, ...hs].flat(), P = (v: THREE.Vector2, z: number) => V(v.x, v.y, z);
		for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(o, hs)) { this.tri(P(all[i], d), P(all[j], d), P(all[k], d), color); this.tri(P(all[k], 0), P(all[j], 0), P(all[i], 0), color); }
		for (const ring of [o, ...hs]) ring.forEach((v, i) => { const u = ring[(i + 1) % ring.length]; this.quad(P(v, 0), P(u, 0), P(u, d), P(v, d), rim); });
		return this;
	}
	rect(x: number, y: number, w: number, h: number, d: number, color: string, rim = RIM) { return this.sheet([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], d, color, rim); }
	/** faceted turned body, profile = [radius, y] bottom to top */
	lathe(prof: Pt[], n: number, color: string | ((i: number) => string), x = 0, y = 0, z = 0) {
		const P = (r: number, h: number, i: number) => V(x + r * Math.cos((i / n) * 2 * Math.PI), y + h, z + r * Math.sin((i / n) * 2 * Math.PI));
		for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) {
			const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], c = typeof color === 'string' ? color : color(j);
			if (r0 > 1e-4) this.tri(P(r0, h0, i), P(r1, h1, i), P(r0, h0, i + 1), c);
			if (r1 > 1e-4) this.tri(P(r1, h1, i), P(r1, h1, i + 1), P(r0, h0, i + 1), c);
		}
		return this;
	}
	cyl(x: number, y: number, z: number, r0: number, r1: number, h: number, color: string, n = 10) { return this.lathe([[0, 0], [r0, 0], [r1, h], [0, h]], n, color, x, y, z); }
	ball(x: number, y: number, z: number, r: number, color: string, n = 9, sy = 1) { return this.lathe([0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -Math.PI / 2 + (i / 6) * Math.PI; return [r * Math.cos(a), r * sy * Math.sin(a)] as Pt; }), n, color, x, y, z); }
	/** beam between two points */
	rod(a: [number, number, number], b: [number, number, number], r: number, color: string, n = 6) {
		const p = V(...a), d = V(...b).sub(p), old = this.m; this.m = old.clone().multiply(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)));
		this.cyl(0, 0, 0, r, r, d.length(), color, n); this.m = old; return this;
	}
	/** flat ring or disc on the floor */
	disc(x: number, y: number, z: number, r: number, n: number, color: string, h = 0.01, jag = 0) {
		const p = Array.from({length: n}, (_, i) => { const a = (i / n) * 2 * Math.PI, k = r * (1 + jag * rnd(i, n, 3)); return [Math.cos(a) * k, Math.sin(a) * k] as Pt; });
		return this.at(x, y, z, 0, () => this.sheet(p, h, color), 1, -90);
	}
	/** canvas drawing pasted on the set, centre at x,y,z */
	pic(size: [number, number], w: number, h: number, x: number, y: number, z: number, ry: number, draw: Pic['draw'], lit = 0.35, rx = 0) { this.at(x, y, z, ry, () => { this.pics.push({draw, size, w, h, m: this.m.clone(), lit}); }, 1, rx); return this; }

	geometry() {
		const g = new THREE.BufferGeometry(), f = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n);
		g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('info', f(this.inf, 3));
		return g;
	}
	group(mat: THREE.Material) {
		const G = new THREE.Group(), m = new THREE.Mesh(this.geometry(), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m);
		for (const p of this.pics) {
			const cv = document.createElement('canvas'); [cv.width, cv.height] = p.size; p.draw(cv.getContext('2d')!);
			const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
			const q = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), picMat(t, p.lit)); q.applyMatrix4(p.m); G.add(q);
		}
		return G;
	}
}
import {CHAR} from '../witty/look/shade';
const picMat = (t: THREE.Texture, lit: number) => new THREE.ShaderMaterial({
	glslVersion: THREE.GLSL3, uniforms: {t: {value: t}, lit: {value: lit}, tint: CHAR.uCharTint},
	vertexShader: 'out vec2 u; out float z; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); z = -p.z; gl_Position = projectionMatrix * p; }',
	fragmentShader: 'layout(location = 0) out highp vec4 o0; layout(location = 1) out highp vec4 o1; uniform sampler2D t; uniform float lit; uniform vec3 tint; in vec2 u; in float z; void main(){ o0 = vec4(texture(t, u).rgb * mix(tint, vec3(1.05), lit), 1.0); o1 = vec4(0.0, 1.0, z, 0.0); }',
});

// ---------- chess pieces: king = 1 high; folded-paper turned shapes ----------
export const WOOD = {w: ['#ffe3ae', '#f3c67c'], b: ['#4b3a63', '#33264a']};
const PROF: Record<string, Pt[]> = {
	P: [[0, 0], [0.2, 0], [0.2, 0.06], [0.13, 0.11], [0.075, 0.3], [0.13, 0.33], [0.13, 0.36], [0.06, 0.38], [0.115, 0.44], [0.115, 0.52], [0.06, 0.58], [0, 0.59]],
	R: [[0, 0], [0.22, 0], [0.22, 0.07], [0.15, 0.13], [0.125, 0.42], [0.18, 0.46], [0.18, 0.6], [0.12, 0.6], [0.12, 0.54], [0, 0.54]],
	B: [[0, 0], [0.21, 0], [0.21, 0.07], [0.13, 0.13], [0.07, 0.42], [0.15, 0.46], [0.15, 0.49], [0.075, 0.51], [0.125, 0.6], [0.1, 0.7], [0.03, 0.78], [0.04, 0.82], [0, 0.85]],
	Q: [[0, 0], [0.24, 0], [0.24, 0.07], [0.14, 0.14], [0.08, 0.52], [0.16, 0.56], [0.16, 0.6], [0.09, 0.62], [0.17, 0.82], [0.1, 0.8], [0.05, 0.86], [0.05, 0.9], [0, 0.93]],
	K: [[0, 0], [0.25, 0], [0.25, 0.07], [0.15, 0.14], [0.09, 0.56], [0.17, 0.6], [0.17, 0.64], [0.1, 0.66], [0.17, 0.84], [0.06, 0.88], [0, 0.88]],
	N: [[0, 0], [0.22, 0], [0.22, 0.07], [0.16, 0.12], [0.14, 0.18], [0, 0.18]],
};
const HORSE: Pt[] = [[-0.15, 0.17], [0.16, 0.17], [0.19, 0.34], [0.2, 0.5], [0.15, 0.64], [0.07, 0.72], [0.05, 0.8], [0, 0.72], [-0.07, 0.68], [-0.16, 0.58], [-0.25, 0.49], [-0.25, 0.42], [-0.19, 0.39], [-0.08, 0.44], [-0.05, 0.4], [-0.13, 0.28]];
export const PIECES = () => Object.fromEntries(Object.entries(PROF).map(([k, p]) => [k, Object.fromEntries((['w', 'b'] as const).map((c) => {
	const [a, b] = WOOD[c], q = new Kit(0.42);
	q.lathe(p, 10, (j) => (j < 2 || (k !== 'N' && j === (k === 'P' ? 5 : k === 'R' ? 5 : 5)) ? b : a));
	if (k === 'N') q.at(0, 0, -0.07, 0, () => { q.sheet(HORSE, 0.14, a, b); q.at(0, 0, -0.012, 0, () => q.sheet([[0.03, 0.72], [0.08, 0.72], [0.17, 0.62], [0.22, 0.48], [0.2, 0.3], [0.13, 0.3], [0.14, 0.48], [0.1, 0.6]], 0.164, b, b)); });
	if (k === 'K') { q.box(0, 0.88, 0, 0.045, 0.14, 0.045, b); q.box(0, 0.93, 0, 0.12, 0.045, 0.045, b); }
	if (k === 'Q') for (let i = 0; i < 6; i++) q.ball(Math.cos(i * 1.047) * 0.15, 0.83, Math.sin(i * 1.047) * 0.15, 0.03, b, 5);
	return [c, q.geometry()];
}))])) as unknown as Record<string, {w: THREE.BufferGeometry; b: THREE.BufferGeometry}>;
