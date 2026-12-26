// Paper world: every object is built from coloured card (kit.ts) and a post pass draws the white cut edge around each one.
// People are paper cards (cards.tsx). A frame is a pure function of its Spec.
import * as THREE from 'three';
import {CHAR, LFB, POOL_GLSL, TONE, untone} from '../witty/look/shade';
import {Kit, PIECES, V, paperTex, rng} from './kit';
import {PROPS, SETS} from './sets';

export type P3 = [number, number, number];
export type Cam = {p: P3; l: P3; fov: number; roll?: number};
export type Card = {
	k: string; // cards that share a key share the drawing
	draw?: (g: CanvasRenderingContext2D) => void; // canvas drawing (text, screens); people and extras are <svg> nodes
	size?: [number, number];
	asp: number;
	h: number;
	at: P3;
	foot?: number; // fraction of the height below the anchor
	ax?: number; // fraction of the width left of the anchor (0.5 = centred)
	flip?: boolean;
	rot?: number; // in-plane, deg, + = clockwise
	yaw?: number; // fixed facing (deg, 0 = +z)
	turn?: number; // 0..1: how much a card with yaw still follows the camera
	rx?: number;
	glow?: number; // 1 = self-lit
	dyn?: boolean;
	noShadow?: boolean;
	front?: boolean;
	thick?: number;
};
export type Piece = {k: 'K' | 'Q' | 'R' | 'B' | 'N' | 'P'; w: boolean; at: P3; yaw?: number; rx?: number; rz?: number; s: number};
export type Prop = {at: P3; ry?: number; rx?: number; rz?: number; s?: number | P3};
export type EnvName = keyof typeof ENVS;
type Env = {sun: P3; lit: P3; shade: P3; lift: P3; card: P3; cs: number; sky: string[]; star?: number; fog: string; near: number; far: number; sat: number; con: number; vig: number; tint: P3};
const E = (e: Env) => e;
export const ENVS = {
	day: E({sun: [-0.5, 1, 0.75], lit: [1.5, 1.42, 1.25], shade: [0.5, 0.49, 0.78], lift: [0.03, 0.03, 0.08], card: [1.06, 1.02, 0.97], cs: 0.82, sky: ['#fff0cf', '#bfe9f7', '#7cc8f2', '#4a9fe8', '#3a7fd6'], fog: '#cfeaf5', near: 26, far: 140, sat: 1.12, con: 0.26, vig: 0.14, tint: [0, 0, 0.015]}),
	gold: E({sun: [0.9, 0.62, 0.55], lit: [1.72, 1.2, 0.78], shade: [0.5, 0.36, 0.72], lift: [0.05, 0.02, 0.11], card: [1.1, 0.95, 0.84], cs: 0.78, sky: ['#ffdc7a', '#ffae62', '#f77a72', '#c2559a', '#7a3fa6'], fog: '#ffc081', near: 22, far: 120, sat: 1.14, con: 0.28, vig: 0.2, tint: [0.012, 0, 0.025]}),
	dusk: E({sun: [-0.7, 0.8, 0.5], lit: [0.86, 0.86, 1.36], shade: [0.3, 0.28, 0.66], lift: [0.03, 0.02, 0.11], card: [0.86, 0.86, 1.05], cs: 0.8, sky: ['#ffb58a', '#d982b4', '#8a6fd8', '#5550bc', '#38379a'], star: 0.5, fog: '#a78ad6', near: 20, far: 120, sat: 1.14, con: 0.26, vig: 0.22, tint: [0.005, 0, 0.03]}),
	night: E({sun: [-0.6, 1, 0.6], lit: [0.55, 0.62, 1.2], shade: [0.2, 0.18, 0.5], lift: [0.03, 0.02, 0.11], card: [0.7, 0.74, 1.05], cs: 0.8, sky: ['#6a5ad8', '#443cb4', '#30298e', '#1f1a6e', '#14104c'], star: 1, fog: '#463eb4', near: 14, far: 100, sat: 1.16, con: 0.26, vig: 0.26, tint: [0.01, 0, 0.03]}),
	room: E({sun: [-0.55, 1.05, 0.85], lit: [1.42, 1.28, 1.08], shade: [0.55, 0.46, 0.72], lift: [0.03, 0.02, 0.07], card: [1.05, 1, 0.95], cs: 0.84, sky: ['#fff0cf', '#bfe9f7', '#7cc8f2', '#4a9fe8', '#3a7fd6'], fog: '#ffe3bd', near: 40, far: 160, sat: 1.12, con: 0.26, vig: 0.22, tint: [0.008, 0, 0.018]}),
	stage: E({sun: [-0.35, 1.2, 0.8], lit: [1.05, 0.98, 1.05], shade: [0.34, 0.28, 0.6], lift: [0.03, 0.01, 0.09], card: [0.95, 0.92, 0.98], cs: 0.78, sky: ['#3a2a7a', '#33256e', '#2a1f60', '#221a52', '#1a1444'], fog: '#3a2f80', near: 16, far: 70, sat: 1.14, con: 0.28, vig: 0.3, tint: [0.008, 0, 0.025]}),
	dim: E({sun: [-0.5, 1, 0.6], lit: [0.5, 0.48, 0.86], shade: [0.2, 0.17, 0.44], lift: [0.02, 0.01, 0.08], card: [0.62, 0.62, 0.92], cs: 0.8, sky: ['#2a2468', '#241e5c', '#1e194e', '#181442', '#120f36'], fog: '#241f60', near: 10, far: 60, sat: 1.14, con: 0.26, vig: 0.36, tint: [0.008, 0, 0.03]}),
};
export type Spec = {
	set: string;
	env: EnvName;
	env2?: [EnvName, number];
	sun?: P3;
	cam: Cam;
	focus?: P3;
	blur?: number;
	cards: Card[];
	pcs?: Piece[];
	props?: Record<string, Prop>; // "name" or "name#n"; key before # picks the builder
	spots?: {at: [number, number]; r: number; c: P3; cone?: boolean; from?: P3}[];
	marks?: {at: P3; s: number; yaw?: number; c: string; o?: number}[]; // coloured squares on a board
	snow?: number; // frame of the snowfall
	flash?: number;
	shadowR?: number; // half size of the shadow area
};

const OUT = 'layout(location = 1) out highp vec4 gInfo;\n';
const GRAIN = `uniform sampler2D tPaper; varying vec3 vLp; varying vec3 vLn;
float fibre(){ vec3 n = abs(vLn); vec2 q = n.y > n.x && n.y > n.z ? vLp.xz : n.x > n.z ? vLp.zy : vLp.xy; return texture2D(tPaper, q * 0.9).r; }`;
// card: vertex colours, two-tone light, faint paper fibre. info = (object id, edge width, self light)
export const cardMat = () => {
	const m = new THREE.MeshLambertMaterial({vertexColors: true});
	m.onBeforeCompile = (sh) => {
		Object.assign(sh.uniforms, TONE, {tPaper: {value: paperTex()}});
		sh.vertexShader = sh.vertexShader
			.replace('#include <common>', '#include <common>\nattribute vec3 info; varying vec3 vInfo; varying vec3 vLp; varying vec3 vLn;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = info; vLp = position; vLn = normal;\n#ifdef USE_INSTANCING\nvInfo.x += float(gl_InstanceID % 700);\n#endif');
		sh.fragmentShader = OUT + sh.fragmentShader
			.replace('#include <common>', '#include <common>\nvarying vec3 vInfo; uniform vec3 uLitCol, uShadeCol, uShadeLift; uniform float uLambert, uSideK, uSat;' + POOL_GLSL + GRAIN)
			.replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
			.replace('#include <lights_fragment_end>', `
				vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float ndl = max(dot(geometryNormal, directionalLights[0].direction), 0.0);
				float sunTerm = sunVis * smoothstep(0.0, 0.16, ndl); vec3 pool = poolLight(vViewPosition) * (0.5 + 0.5 * max(dot(geometryNormal, upV), 0.0));
				vec3 light = mix(uShadeCol, uLitCol * mix(1.0, ndl, 0.34), sunTerm) * mix(0.86, 1.0, 0.5 + 0.5 * dot(geometryNormal, upV)) + pool;
				vec3 alb = diffuseColor.rgb * (0.93 + 0.14 * fibre());
				reflectedLight.directDiffuse = mix(alb * light + uShadeLift * (1.0 - sunTerm), diffuseColor.rgb * 1.25, vInfo.z); reflectedLight.indirectDiffuse = vec3(0.0);`)
			.replace(/}\s*$/, 'gInfo = vec4(floor(vInfo.x + 0.5), mix(dot(mix(uShadeCol, uLitCol * 0.8, sunTerm) + pool, vec3(0.3, 0.5, 0.2)), 1.0, vInfo.z), vViewPosition.z, vInfo.y);\n}');
	};
	m.customProgramCacheKey = () => 'papelWorld1';
	return m;
};
const personMat = (map: THREE.Texture) => {
	const m = new THREE.MeshLambertMaterial({map, alphaTest: 0.45, side: THREE.DoubleSide});
	const g = {value: 0};
	m.userData.g = g;
	m.onBeforeCompile = (sh) => {
		Object.assign(sh.uniforms, CHAR, {uPool: TONE.uPool, uPoolC: TONE.uPoolC, uGlow: g});
		sh.fragmentShader = OUT + sh.fragmentShader
			.replace('#include <common>', '#include <common>\nuniform vec3 uCharTint; uniform float uCharShade, uGlow;' + POOL_GLSL)
			.replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
			.replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
				'vec3 outgoingLight = diffuseColor.rgb * mix(uCharTint * mix(vec3(uCharShade * 0.92, uCharShade * 0.92, uCharShade * 1.06), vec3(1.0), sunVis) + poolLight(vViewPosition) * 0.6, vec3(1.05), uGlow);')
			.replace(/}\s*$/, 'gInfo = vec4(2000.0, 1.0, vViewPosition.z, 0.0);\n}');
	};
	m.customProgramCacheKey = () => 'papelCard1';
	return m;
};

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
// white cut edge: a pixel close to a nearer object of another id becomes the paper margin of that object
// 8x8 px tiles: lowest and highest object id, then widened to the neighbours. Tiles with one id have no edge to draw
const TILE = `uniform sampler2D tInfo; uniform vec2 px; varying vec2 vUv;
void main(){ vec2 o = floor(gl_FragCoord.xy) * 8.0; float a = 1e9, b = -1e9; for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++) { float i = texture2D(tInfo, (o + vec2(float(x), float(y)) + 0.5) * px).x; a = min(a, i); b = max(b, i); } gl_FragColor = vec4(a, b, 0.0, 1.0); }`;
const WIDE = `uniform sampler2D tCol; uniform vec2 px; varying vec2 vUv;
void main(){ float a = 1e9, b = -1e9; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 i = texture2D(tCol, vUv + vec2(float(x), float(y)) * px).xy; a = min(a, i.x); b = max(b, i.y); } gl_FragColor = vec4(b - a > 0.5 ? 1.0 : 0.0); }`;
const EDGE = `uniform sampler2D tTile; uniform sampler2D tCol, tInfo; uniform vec2 px; uniform vec3 fogCol, card; uniform float uW, uMax, fogN, fogF; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tCol, vUv).rgb; vec4 a = texture2D(tInfo, vUv); float cov = 0.0, ez = a.z, el = 1.0;
  int n = texelFetch(tTile, ivec2(gl_FragCoord.xy) / 8, 0).r > 0.5 ? 4 : 0;
  for (int r = 0; r < n; r++) { float rad = uMax * (float(r) + 0.7) * 0.25;
    for (int i = 0; i < 8; i++) { float t = (float(i) + float(r) * 0.5) * 0.7854; vec4 s = texture2D(tInfo, vUv + vec2(cos(t), sin(t)) * rad * px);
      if (s.w > 0.01 && abs(s.x - a.x) > 0.5 && (s.z < a.z * 0.988 || (s.z < a.z * 1.012 && s.x > a.x))) {
        float w = clamp(uW * s.w / s.z, 1.1, uMax), k = clamp(w - rad + uMax * 0.2, 0.0, 1.0);
        if (k > cov) { cov = k; ez = s.z; el = s.y; } } } }
  vec3 e = vec3(1.0, 0.965, 0.90) * clamp(el, 0.16, 1.12) * mix(vec3(1.0), card, 0.6);
  e = mix(e, fogCol, smoothstep(fogN, fogF, ez));
  gl_FragColor = vec4(mix(c, e, cov), clamp(ez / 200.0, 0.0, 1.0));
}`;
const LENS = `uniform sampler2D tCol; uniform vec2 px; uniform float focus, cInf; varying vec2 vUv;
float coc(float a){ float d = max(a * 200.0, 0.05); float c = cInf * (1.0 - focus / d); return clamp(c < 0.0 ? c * 1.15 : c, -24.0, 24.0); }
void main(){
  vec4 c0 = texture2D(tCol, vUv); float r0 = coc(c0.a); vec3 acc = c0.rgb; float w = 1.0, m = abs(r0);
  for (int i = 0; i < 18; i++) { float rr = sqrt((float(i) + 0.5) / 18.0) * 24.0, a = float(i) * 2.39996;
    vec4 s = texture2D(tCol, vUv + vec2(cos(a), sin(a)) * rr * px); float rs = coc(s.a);
    float lim = (s.a > c0.a + 0.002) ? min(abs(rs), abs(r0)) : abs(rs), k = clamp(lim - rr + 1.5, 0.0, 1.0); acc += s.rgb * k; w += k;
    if (rs < 0.0 && s.a < c0.a) m = max(m, k * -rs); }
  gl_FragColor = vec4(acc / w, m);
}`;
const FINAL = `uniform sampler2D tCol, tLens; uniform vec2 px; uniform float cInf, sat, con, vig, flash; uniform vec3 tint; varying vec2 vUv;
vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < 0.76) return c;
  float d = 0.24, np = 1.0 - d * d / (p + d - 0.76); c *= np / p; return mix(c, vec3(np), 1.0 - 1.0 / (0.15 * (p - np) + 1.0)); }
vec3 g(vec3 c){ return pow(clamp(neutral(c), 0.0, 1.0), vec3(0.4545)); }
float Y(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
void main(){
  vec4 l = vec4(0.0); if (cInf > 0.5) l = texture2D(tLens, vUv);
  float b = cInf > 0.5 ? smoothstep(1.2, 3.5, l.a) : 0.0; vec3 c = g(l.rgb);
  if (b < 0.99) { // edge smoothing along the local contour
    vec3 m = g(texture2D(tCol, vUv).rgb), n = g(texture2D(tCol, vUv + vec2(0.0, px.y)).rgb), s = g(texture2D(tCol, vUv - vec2(0.0, px.y)).rgb), e = g(texture2D(tCol, vUv + vec2(px.x, 0.0)).rgb), w = g(texture2D(tCol, vUv - vec2(px.x, 0.0)).rgb);
    float yn = Y(n), ys = Y(s), ye = Y(e), yw = Y(w), ym = Y(m), r = max(max(yn, ys), max(max(ye, yw), ym)) - min(min(yn, ys), min(min(ye, yw), ym));
    if (r > 0.06) { vec2 d = vec2(-(yn - ys), ye - yw); float q = length(d); if (q > 0.01) { d /= q; m = 0.4 * m + 0.3 * (g(texture2D(tCol, vUv + d * px * 0.9).rgb) + g(texture2D(tCol, vUv - d * px * 0.9).rgb)); } }
    c = mix(m, c, b); }
  c = mix(c, c * c * (3.0 - 2.0 * c), con);
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(y), c, sat) + tint * (1.0 - y);
  vec2 q = vUv * 2.0 - 1.0; c *= 1.0 - vig * smoothstep(0.45, 1.0, length(q) * 0.7071);
  gl_FragColor = vec4(clamp(mix(c, vec3(1.0, 0.97, 0.88), flash), 0.0, 1.0), 1.0);
}`;

// the 1x1 plane without its empty cells, so that no time goes into shading the transparent part of a drawing
const trimmed = (src: CanvasImageSource) => {
	const NX = 24, NY = 32, W = NX * 5, H = NY * 5, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
	const g = cv.getContext('2d', {willReadFrequently: true})!; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, W, H);
	const a = g.getImageData(0, 0, W, H).data, full = (i: number, j: number) => {
		for (let y = Math.max(0, j * 5 - 2); y < Math.min(H, j * 5 + 7); y++) for (let x = Math.max(0, i * 5 - 2); x < Math.min(W, i * 5 + 7); x++) if (a[(y * W + x) * 4 + 3] > 0) return true;
		return false; };
	const geo = new THREE.PlaneGeometry(1, 1, NX, NY), all = [...geo.index!.array], keep: number[] = [];
	for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (full(i, j)) keep.push(...all.slice((j * NX + i) * 6, (j * NX + i) * 6 + 6));
	geo.setIndex(keep); return geo;
};
const lerp3 = (a: P3, b: P3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as P3;
type Slot = {mesh: THREE.Mesh; back: THREE.Mesh; mat: THREE.MeshLambertMaterial; bm: THREE.MeshLambertMaterial; dep: THREE.MeshDepthMaterial; pre: THREE.MeshBasicMaterial; g: THREE.Group};

export class World {
	private scene = new THREE.Scene();
	private cam = new THREE.PerspectiveCamera(45, 9 / 16, 0.05, 600);
	private r: THREE.WebGLRenderer;
	private sun = new THREE.DirectionalLight('#fff', 1);
	private skyU = {c: {value: [0, 1, 2, 3, 4].map(() => new THREE.Color())}, star: {value: 0}};
	private main: THREE.WebGLRenderTarget;
	private edge: THREE.WebGLRenderTarget;
	private half: THREE.WebGLRenderTarget;
	private tile: THREE.WebGLRenderTarget[];
	private m: Record<'tile' | 'wide' | 'edge' | 'lens' | 'final', THREE.ShaderMaterial>;
	private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
	private fs = new THREE.Scene();
	private fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	private mat = cardMat();
	private depthOnly = new THREE.MeshBasicMaterial({colorWrite: false});
	private tex = new Map<string, THREE.Texture>();
	private geo = new Map<string, THREE.BufferGeometry>();
	private slots: Slot[] = [];
	private sets = new Map<string, THREE.Group>();
	private props = new Map<string, THREE.Group>();
	private pcs = {} as Record<string, THREE.InstancedMesh>;
	private cones: THREE.Mesh[] = [];
	private marks: THREE.Mesh[] = [];
	private snow: THREE.InstancedMesh;

	constructor(canvas: HTMLCanvasElement, private w: number, h: number) {
		const r = (this.r = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true}));
		r.setPixelRatio(1); r.setSize(w, h, false); r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
		const S = this.scene, half = {type: THREE.HalfFloatType, depthBuffer: false};
		S.fog = new THREE.Fog('#fff', 20, 100);
		this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.02;
		S.add(this.sun, this.sun.target);
		this.main = new THREE.WebGLRenderTarget(w, h, {...half, depthBuffer: true, count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter});
		this.edge = new THREE.WebGLRenderTarget(w, h, half);
		this.half = new THREE.WebGLRenderTarget(w / 2, h / 2, half);
		const mk = (fragmentShader: string, u: Record<string, unknown>) => new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, {value}])), depthTest: false, depthWrite: false});
		const px = new THREE.Vector2(1 / w, 1 / h), [tCol, tInfo] = this.main.textures;
		this.tile = [0, 1].map(() => new THREE.WebGLRenderTarget(Math.ceil(w / 8), Math.ceil(h / 8), {...half, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter}));
		this.m = {
			tile: mk(TILE, {tInfo, px}), wide: mk(WIDE, {tCol: this.tile[0].texture, px: new THREE.Vector2(8 / w, 8 / h)}),
			edge: mk(EDGE, {tTile: this.tile[1].texture, tCol, tInfo, px, fogCol: new THREE.Color(), card: new THREE.Vector3(), uW: 1, uMax: 7.5 * (w / 1080), fogN: 1, fogF: 2}),
			lens: mk(LENS, {tCol: this.edge.texture, px: new THREE.Vector2(1 / 1080, 1 / 1920), focus: 5, cInf: 0}),
			final: mk(FINAL, {tCol: this.edge.texture, tLens: this.half.texture, px, cInf: 0, sat: 1, con: 0, vig: 0, tint: new THREE.Vector3(), flash: 0}),
		};
		this.quad.frustumCulled = false; this.fs.add(this.quad);
		// sky: bands of cut paper, each with a wavy edge and a soft shadow on the next one
		const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({
			glslVersion: THREE.GLSL3, uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
			vertexShader: 'out vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
			fragmentShader: `layout(location = 0) out highp vec4 o0; layout(location = 1) out highp vec4 o1; uniform vec3 c[5]; uniform float star; in vec3 vP;
				vec3 pal(float t){ t = clamp(t, 0.0, 4.0); int i = int(min(t, 3.0)); return mix(c[i], c[i + 1], clamp(t - float(i), 0.0, 1.0)); }
				void main(){ vec3 d = normalize(vP); float e = degrees(asin(clamp(d.y, -1.0, 1.0))), az = atan(d.z, d.x);
				vec3 k = pal(0.0); for (int i = 1; i < 9; i++) { float b = float(i) * 5.2 - 3.0 + 1.5 * sin(az * (7.0 + float(i)) + float(i) * 2.1) + 0.7 * sin(az * 17.0 + float(i) * 4.0);
				  k *= 1.0 - 0.13 * smoothstep(-1.5, 0.0, e - b) * step(e, b); if (e > b) k = pal(float(i) * 0.5); if (e > b && e < b + 0.22) k = mix(k, vec3(1.0, 0.96, 0.9), 0.35 * (1.0 - star * 0.7)); }
				if (star > 0.0) { vec2 g = vec2(az * 22.0, e * 0.34), i = floor(g), q = fract(g) - 0.5; float h = fract(sin(dot(i, vec2(12.98, 78.23))) * 43758.5);
				vec2 o = (vec2(fract(h * 17.0), fract(h * 31.0)) - 0.5) * 0.7; if (h > 0.72) k += star * smoothstep(0.02, 0.0, abs(q.x - o.x) + abs(q.y - o.y) - 0.07 * (0.5 + fract(h * 7.0))) * vec3(1.0, 0.95, 0.8); }
				o0 = vec4(k, 1.0); o1 = vec4(0.0, 1.0, 500.0, 0.0); }`,
		}));
		sky.renderOrder = 5; sky.frustumCulled = false; S.add(sky);
		const over = (u: Record<string, {value: unknown}>, vs: string, fsrc: string, o: Partial<THREE.ShaderMaterialParameters>) => new THREE.ShaderMaterial({glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: 'layout(location = 0) out highp vec4 o0; layout(location = 1) out highp vec4 o1;' + fsrc, ...o});
		for (let i = 0; i < 3; i++) {
			const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1, 1, 28, 1, true).translate(0, -0.5, 0), over({c: {value: new THREE.Color()}, o: {value: 0.1}}, 'out float vy; void main(){ vy = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				'uniform vec3 c; uniform float o; in float vy; void main(){ o0 = vec4(c * o * (1.0 - 0.8 * vy), 1.0); o1 = vec4(0.0); }', {blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor}));
			m.renderOrder = 6; m.frustumCulled = false; this.cones.push(m); S.add(m);
		}
		for (let i = 0; i < 6; i++) {
			const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), over({c: {value: new THREE.Color()}, o: {value: 1}}, 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', 'uniform vec3 c; uniform float o; void main(){ o0 = vec4(c, o); o1 = vec4(0.0); }', {}));
			m.renderOrder = 1; this.marks.push(m); S.add(m);
		}
		for (const [k, g] of Object.entries(PIECES())) for (const c of ['w', 'b']) {
			const m = new THREE.InstancedMesh(g[c as 'w'], this.mat, 400); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.solid = true; this.pcs[k + c] = m; S.add(m);
		}
		const fl = new Kit(0.5); fl.disc(0, 0, 0, 1, 6, '#ffffff', 0.12); this.snow = new THREE.InstancedMesh(fl.geometry(), this.mat, 260); this.snow.frustumCulled = false; S.add(this.snow);
	}

	private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.fs, this.fc); }
	private built(store: Map<string, THREE.Group>, key: string, make: ((k: Kit) => void) | undefined) {
		let g = store.get(key);
		if (!g) {
			if (!make) throw new Error('no builder for ' + key);
			const k = new Kit(); make(k); g = k.group(this.mat); g.userData.solid = true; store.set(key, g); this.scene.add(g);
		}
		return g;
	}
	private texture(c: Card, images: Map<string, HTMLImageElement>) {
		const had = this.tex.get(c.k); if (had) return had;
		let t: THREE.Texture;
		if (c.draw) { const cv = document.createElement('canvas'); [cv.width, cv.height] = c.size ?? [512, 512]; c.draw(cv.getContext('2d')!); t = new THREE.CanvasTexture(cv); }
		else { if (!images.get(c.k)) throw new Error('no drawing for card ' + c.k); t = new THREE.Texture(images.get(c.k)); t.needsUpdate = true; }
		t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = c.yaw === undefined ? 1 : 4; if (c.dyn) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } this.tex.set(c.k, t); this.geo.set(c.k, trimmed(t.image));
		return t;
	}
	has(k: string) { return this.tex.has(k); }
	private slot(i: number) {
		while (this.slots.length <= i) {
			const blank = new THREE.Texture(), mat = personMat(blank), bm = personMat(blank), geo = new THREE.PlaneGeometry(1, 1), g = new THREE.Group();
			const mesh = new THREE.Mesh(geo, mat), back = new THREE.Mesh(geo, bm), dep = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide}), pre = new THREE.MeshBasicMaterial({map: blank, alphaTest: 0.45, side: THREE.DoubleSide, colorWrite: false});
			for (const m of [mat, bm]) { m.alphaTest = 0; m.depthFunc = THREE.EqualDepth; }
			mesh.customDepthMaterial = dep; bm.color.set('#cfc3e6'); g.add(mesh, back); this.scene.add(g); this.slots.push({mesh, back, mat, bm, dep, pre, g});
		}
		return this.slots[i];
	}

	render(s: Spec, images: Map<string, HTMLImageElement>) {
		const {cam, r} = this, C = s.cam, A = ENVS[s.env], B = s.env2 ? ENVS[s.env2[0]] : A, k = s.env2 ? s.env2[1] : 0;
		const num = (a: number, b: number) => a + (b - a) * k, rad = Math.PI / 180;
		cam.position.set(...C.p); cam.fov = C.fov; cam.up.set(0, 1, 0); cam.lookAt(...C.l); cam.rotateZ((C.roll ?? 0) * rad); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
		TONE.uLitCol.value.set(...lerp3(A.lit, B.lit, k)); TONE.uShadeCol.value.set(...lerp3(A.shade, B.shade, k)); TONE.uShadeLift.value.set(...lerp3(A.lift, B.lift, k));
		CHAR.uCharTint.value.set(...lerp3(A.card, B.card, k)); CHAR.uCharShade.value = num(A.cs, B.cs);
		for (let i = 0; i < 5; i++) this.skyU.c.value[i].copy(untone(A.sky[i])).lerp(untone(B.sky[i]), k);
		this.skyU.star.value = num(A.star ?? 0, B.star ?? 0);
		const fog = this.scene.fog as THREE.Fog; fog.color.copy(untone(A.fog)).lerp(untone(B.fog), k); fog.near = num(A.near, B.near); fog.far = num(A.far, B.far);
		const foc = V(...(s.focus ?? C.l)), R = s.shadowR ?? 6, sc = this.sun.shadow.camera;
		this.sun.position.copy(V(...(s.sun ?? lerp3(A.sun, B.sun, k))).normalize().multiplyScalar(40)).add(foc); this.sun.target.position.copy(foc);
		if (sc.right !== R) { sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix(); }
		for (let i = 0; i < 3; i++) {
			const p = s.spots?.[i], c = this.cones[i];
			TONE.uPool.value[i].set(p?.at[0] ?? 0, 0, p?.at[1] ?? 0, p?.r ?? 0); TONE.uPoolC.value[i].set(...(p?.c ?? [0, 0, 0])); c.visible = !!p?.cone;
			if (p?.cone) {
				const from = V(...(p.from ?? [p.at[0], 6, p.at[1] - 1])), to = V(p.at[0], 0, p.at[1]);
				c.position.copy(from); c.quaternion.setFromUnitVectors(V(0, -1, 0), to.clone().sub(from).normalize()); c.scale.set(p.r, from.distanceTo(to), p.r);
				const u = (c.material as THREE.ShaderMaterial).uniforms; u.c.value.setRGB(...p.c); u.o.value = 0.065;
			}
		}
		// ---- set and props ----
		const set = this.built(this.sets, s.set, SETS[s.set]);
		for (const g of this.sets.values()) g.visible = g === set;
		for (const g of this.props.values()) g.visible = false;
		for (const [key, p] of Object.entries(s.props ?? {})) {
			const g = this.built(this.props, key, PROPS[key.split('#')[0]]); g.visible = true;
			g.position.set(...p.at); g.rotation.set((p.rx ?? 0) * rad, (p.ry ?? 0) * rad, (p.rz ?? 0) * rad, 'YXZ');
			if (Array.isArray(p.s)) g.scale.set(...p.s); else g.scale.setScalar(p.s ?? 1);
		}
		const n: Record<string, number> = {}, M = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
		for (const p of s.pcs ?? []) {
			const key = p.k + (p.w ? 'w' : 'b'), i = (n[key] = (n[key] ?? -1) + 1);
			this.pcs[key].setMatrixAt(i, M.compose(V(...p.at), q.setFromEuler(eu.set((p.rx ?? 0) * rad, (p.yaw ?? 0) * rad, (p.rz ?? 0) * rad, 'ZXY')), V(p.s, p.s, p.s)));
		}
		for (const [key, m] of Object.entries(this.pcs)) { m.count = (n[key] ?? -1) + 1; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
		this.marks.forEach((m, i) => { const h = s.marks?.[i]; m.visible = !!h; if (h) { m.position.set(...h.at); m.scale.set(h.s, 1, h.s); m.rotation.y = (h.yaw ?? 0) * rad; const u = (m.material as THREE.ShaderMaterial).uniforms; u.c.value.copy(untone(h.c)); u.o.value = h.o ?? 0.85; } });
		this.snow.visible = s.snow !== undefined;
		if (s.snow !== undefined) {
			const a = rng(5), t = s.snow;
			for (let i = 0; i < 260; i++) {
				const x = a() * 16 - 8, z = a() * 16 - 8, v = 0.018 + a() * 0.02, y = 7 - ((a() * 7 + t * v) % 7), ph = a() * 6;
				this.snow.setMatrixAt(i, M.compose(V(C.l[0] + x + Math.sin(t * 0.04 + ph) * 0.3, y, C.l[2] + z), q.setFromEuler(eu.set(ph + t * 0.05, ph, 0)), V(1, 1, 1).multiplyScalar(0.022 + a() * 0.03)));
			}
			this.snow.instanceMatrix.needsUpdate = true;
		}
		// ---- cards ----
		s.cards.forEach((c, i) => {
			const t = this.texture(c, images), o = this.slot(i), foot = c.foot ?? 0;
			for (const m of [o.mat, o.bm]) { m.map = t; m.userData.g.value = c.glow ?? 0; }
			o.mesh.geometry = o.back.geometry = this.geo.get(c.k)!; o.dep.map = o.pre.map = t; o.g.visible = true; o.g.userData.card = !c.front; if (o.mat.alphaTest !== (c.front ? 0.45 : 0)) { o.mat.alphaTest = c.front ? 0.45 : 0; o.mat.depthFunc = c.front ? THREE.LessEqualDepth : THREE.EqualDepth; o.mat.needsUpdate = true; } o.mesh.castShadow = !c.noShadow; o.mesh.receiveShadow = !c.noShadow; o.mat.depthTest = !c.front; o.mesh.renderOrder = c.front ? 20 : 0; o.back.visible = !c.front;
			for (const m of [o.mesh, o.back]) { m.scale.set(c.h * c.asp * (c.flip ? -1 : 1), c.h, 1); m.position.set(c.h * c.asp * (0.5 - (c.ax ?? 0.5)) * (c.flip ? -1 : 1), c.h * (0.5 - foot), 0); }
			const face = Math.atan2(cam.position.x - c.at[0], cam.position.z - c.at[2]), fix = (c.yaw ?? 0) * rad;
			const yaw = c.yaw === undefined ? face : fix + Math.atan2(Math.sin(face - fix), Math.cos(face - fix)) * (c.turn ?? 0);
			o.back.position.z = -(c.thick ?? 0.022); o.g.position.set(...c.at); o.g.rotation.set((c.rx ?? 0) * rad, yaw, -(c.rot ?? 0) * rad, 'YXZ');
		});
		for (let i = s.cards.length; i < this.slots.length; i++) this.slots[i].g.visible = false;

		// ---- draw ----
		r.setRenderTarget(this.main); r.setClearColor(0, 0); r.clear();
		// depth first (cheap materials), so that every pixel is lit only once
		const all = this.scene.children.filter((o) => o.visible && !(o instanceof THREE.Light)), pre = (tag: string) => { for (const o of all) o.visible = !!o.userData[tag]; r.render(this.scene, cam); };
		r.shadowMap.enabled = false;
		this.scene.overrideMaterial = this.depthOnly; pre('solid'); this.scene.overrideMaterial = null;
		for (const o of this.slots) o.mesh.material = o.back.material = o.pre;
		pre('card');
		for (const o of this.slots) { o.mesh.material = o.mat; o.back.material = o.bm; }
		for (const o of all) o.visible = true;
		r.shadowMap.enabled = true; r.render(this.scene, cam);
		const e = this.m.edge.uniforms, f = this.m.final.uniforms, l = this.m.lens.uniforms, F = foc.clone().applyMatrix4(cam.matrixWorldInverse);
		e.fogCol.value.copy(fog.color); e.fogN.value = fog.near; e.fogF.value = fog.far; e.card.value.copy(CHAR.uCharTint.value); e.uW.value = (0.011 * this.w * 0.889) / Math.tan((C.fov * rad) / 2);
		this.pass(this.m.tile, this.tile[0]); this.pass(this.m.wide, this.tile[1]); this.pass(this.m.edge, this.edge);
		l.focus.value = -F.z; l.cInf.value = f.cInf.value = s.blur ?? 0;
		if (s.blur) this.pass(this.m.lens, this.half);
		f.sat.value = num(A.sat, B.sat); f.con.value = num(A.con, B.con); f.vig.value = num(A.vig, B.vig); f.tint.value.set(...lerp3(A.tint, B.tint, k)); f.flash.value = s.flash ?? 0;
		this.pass(this.m.final, null);
		for (const c of s.cards) if (c.dyn) { this.tex.get(c.k)?.dispose(); this.tex.delete(c.k); this.geo.get(c.k)?.dispose(); this.geo.delete(c.k); }
	}
}
