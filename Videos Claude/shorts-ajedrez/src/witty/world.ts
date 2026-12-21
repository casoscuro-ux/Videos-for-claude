// The 3D set of the Witty Alien short: town square with a giant chess board, stands, scoreboard, UFO, chess clock, coin
// and Gotham's studio. The characters and pieces are paper cards (cards.tsx) placed in it every frame.
import * as THREE from 'three';
import {Batch, V, boxGeo, house, lam} from './look/build';
import {beamHD, cobbleHD, ctex, grassHD, planksHD, rep, rng} from './look/paint';
import {CHAR, LFB, POOL_GLSL, TONE, untone} from './look/shade';
import {Grade, NOINK, Post} from './post';

export type P3 = [number, number, number];
export type Cam = {p: P3; l: P3; fov: number; roll?: number};
export type Card = {
	k: string; // texture key: cards that share a key share the drawing
	img?: string; // id of the hidden <svg> that draws it
	draw?: (g: CanvasRenderingContext2D) => void; // or a canvas drawing (text)
	size?: [number, number]; // canvas size for draw
	asp: number; // width / height
	h: number; // world height
	at: P3;
	foot?: number; // fraction of the height below the anchor point (0 = bottom edge, 0.5 = centre)
	flip?: boolean;
	rot?: number; // in-plane rotation (deg, + = clockwise on screen)
	yaw?: number; // fixed facing (deg, 0 = +z) instead of facing the camera
	rx?: number; // extra tumble around the card's x axis (deg)
	tilt?: number; // 0..1 lean back toward a high camera
	glow?: number; // self-lit cards (signs, paper in the dark)
	dyn?: boolean; // drawing changes every frame
	noShadow?: boolean;
	front?: boolean; // drawn over everything
	thick?: number;
};
export type EnvName = 'day' | 'gold' | 'night' | 'dark' | 'red' | 'studio';
type Env = {
	az: number; el: number; lit: P3; shade: P3; lift: P3; card: P3; cardShade: number;
	sky: string[]; fog: string; near: number; far: number; cloud: string; grade: Grade;
};
export const ENVS: Record<EnvName, Env> = {
	day: {az: 70, el: 46, lit: [1.62, 1.5, 1.28], shade: [0.36, 0.35, 0.56], lift: [0.05, 0.05, 0.13], card: [1.08, 1.03, 0.98], cardShade: 0.8,
		sky: ['#ffe9c4', '#9fdcf5', '#4fb0f0', '#2f7fe0', '#2a5fc8'], fog: '#bfe2f2', near: 22, far: 130, cloud: '#ffffff', grade: {sat: 1.16, con: 0.32, vig: 0.16, tint: [0.0, 0.0, 0.02]}},
	gold: {az: 62, el: 20, lit: [1.85, 1.15, 0.62], shade: [0.34, 0.24, 0.58], lift: [0.07, 0.03, 0.16], card: [1.12, 0.93, 0.8], cardShade: 0.74,
		sky: ['#ffd36b', '#ff9d5c', '#f2607a', '#a243a0', '#5a2f9a'], fog: '#ffb072', near: 20, far: 120, cloud: '#ffd9b0', grade: {sat: 1.18, con: 0.35, vig: 0.24, tint: [0.015, 0.0, 0.03]}},
	night: {az: -60, el: 42, lit: [0.42, 0.5, 1.05], shade: [0.13, 0.11, 0.38], lift: [0.03, 0.02, 0.12], card: [0.62, 0.66, 1.02], cardShade: 0.78,
		sky: ['#5a4bd0', '#3b34a8', '#2a2484', '#1a1660', '#0f0c42'], fog: '#3f38b0', near: 16, far: 110, cloud: '#6a62d8', grade: {sat: 1.2, con: 0.3, vig: 0.3, tint: [0.01, 0.0, 0.03]}},
	dark: {az: -60, el: 42, lit: [0.1, 0.1, 0.26], shade: [0.05, 0.045, 0.16], lift: [0.015, 0.01, 0.05], card: [0.2, 0.2, 0.42], cardShade: 0.9,
		sky: ['#1d1850', '#171244', '#120e38', '#0c092a', '#08061e'], fog: '#17123f', near: 8, far: 60, cloud: '#1f1a55', grade: {sat: 1.18, con: 0.28, vig: 0.4, tint: [0.01, 0.0, 0.03]}},
	red: {az: 40, el: 40, lit: [1.7, 0.42, 0.5], shade: [0.34, 0.05, 0.3], lift: [0.08, 0.0, 0.08], card: [1.05, 0.5, 0.58], cardShade: 0.72,
		sky: ['#ff6a3c', '#e8283f', '#a81250', '#5f0a52', '#2e0640'], fog: '#c41c4a', near: 12, far: 90, cloud: '#ff7a5c', grade: {sat: 1.2, con: 0.34, vig: 0.36, tint: [0.02, 0.0, 0.03]}},
	studio: {az: 55, el: 48, lit: [1.3, 0.98, 1.15], shade: [0.42, 0.26, 0.66], lift: [0.05, 0.02, 0.13], card: [1.06, 0.97, 1.02], cardShade: 0.86,
		sky: ['#5a3aa8', '#5a3aa8', '#5a3aa8', '#5a3aa8', '#5a3aa8'], fog: '#5a3aa8', near: 30, far: 90, cloud: '#ffffff', grade: {sat: 1.16, con: 0.32, vig: 0.26, tint: [0.0, 0.0, 0.025]}},
};

export type Spec = {
	cam: Cam;
	env: EnvName;
	env2?: [EnvName, number]; // blend toward another light
	sunFrom: Cam; // camera at the start of the shot: the sun stays fixed relative to it
	focus?: P3; // lens focus point (default: what the camera looks at)
	blur?: number; // lens blur in px
	flash?: number;
	flashC?: string;
	cards: Card[];
	spots?: {at: [number, number]; r: number; c: P3; cone?: boolean; from?: P3}[];
	squares?: {sq: string; c: string; o?: number}[];
	boardYaw?: number;
	ufo?: {at: P3; beam?: number; tilt?: number};
	score?: {top: string; l: string; r: string; sub?: string; jump?: number};
	coin?: {at: P3; spin: number; r: number};
	clock?: {at: P3; s: number; l: number; r: number; yaw?: number; press?: number}; // l, r = hand turns
	confetti?: {f: number; at: P3; n?: number; seed?: number};
	noScore?: boolean;
	studio?: boolean;
	arrow?: {from: string; to: string; c: string; grow: number}[];
};

export const SQ = 1.1;
export const TOP = 0.3;
export const sq = (s: string, y = TOP): P3 => [(s.charCodeAt(0) - 97 - 3.5) * SQ, y, (4.5 - Number(s[1])) * SQ];

export const SANS700 = (px: number) => `700 ${px}px Oswald`;
export const ink = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, fill: string, stroke = '#1b1440', w = 0, align: CanvasTextAlign = 'center') => {
	g.font = SANS700(px); g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
	if (w) { g.lineWidth = w; g.strokeStyle = stroke; g.strokeText(s, x, y); }
	g.fillStyle = fill; g.fillText(s, x, y);
};

const flat = (c: string, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => new THREE.MeshBasicMaterial({color: untone(c), fog: false, ...o});
const solid = (c: string) => lam('c' + c, () => ({color: c}));
const cyl = (r0: number, r1: number, h: number, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const M = (x: number, y: number, z: number, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), V(s, s, s));

const paperMat = (map: THREE.Texture, glow: number) => {
	const m = new THREE.MeshLambertMaterial({map, alphaTest: 0.35, side: THREE.DoubleSide});
	m.alphaToCoverage = true;
	const g = {value: glow};
	m.userData.g = g;
	m.onBeforeCompile = (sh) => {
		Object.assign(sh.uniforms, CHAR, {uPool: TONE.uPool, uPoolC: TONE.uPoolC, uGlow: g});
		sh.fragmentShader = sh.fragmentShader
			.replace('#include <common>', '#include <common>\nuniform vec3 uCharTint; uniform float uCharShade, uGlow;' + POOL_GLSL)
			.replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
			.replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
				'vec3 outgoingLight = diffuseColor.rgb * mix(uCharTint * mix(vec3(uCharShade * 0.92, uCharShade * 0.92, uCharShade * 1.06), vec3(1.0), sunVis) + poolLight(vViewPosition) * 0.7, vec3(1.08), uGlow);');
	};
	m.customProgramCacheKey = () => 'paper2';
	return m;
};

const lerp3 = (a: P3, b: P3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as P3;

type Slot = {mesh: THREE.Mesh; back: THREE.Mesh; mat: THREE.MeshLambertMaterial; dep: THREE.MeshDepthMaterial; g: THREE.Group; bm: THREE.MeshLambertMaterial};

export class World {
	scene = new THREE.Scene();
	cam = new THREE.PerspectiveCamera(45, 9 / 16, 0.1, 900);
	private r: THREE.WebGLRenderer;
	private post: Post;
	private sun = new THREE.DirectionalLight('#fff', 1);
	private skyU = {c: {value: [0, 1, 2, 3, 4].map(() => new THREE.Color())}, star: {value: 0}};
	private tex = new Map<string, THREE.Texture>();
	private slots: Slot[] = [];
	private plaza = new THREE.Group();
	private studio = new THREE.Group();
	private board = new THREE.Group();
	private ufo = new THREE.Group();
	private beam: THREE.Mesh;
	private cones: THREE.Mesh[] = [];
	private hl: THREE.Mesh[] = [];
	private arrows: THREE.Group[] = [];
	private score = new THREE.Group();
	private scoreMat: THREE.MeshBasicMaterial;
	private scoreKey = '';
	private coin = new THREE.Group();
	private clock = new THREE.Group();
	private hands: THREE.Group[] = [];
	private btn: THREE.Mesh[] = [];
	private confetti: THREE.InstancedMesh;

	constructor(canvas: HTMLCanvasElement, w: number, h: number) {
		this.r = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
		this.r.setPixelRatio(1);
		this.r.setSize(w, h, false);
		this.r.autoClear = false;
		this.r.shadowMap.enabled = true;
		this.r.shadowMap.type = THREE.PCFShadowMap;
		this.post = new Post(this.r, w, h);
		this.cam.layers.enable(NOINK);
		const S = this.scene;
		S.fog = new THREE.Fog('#fff', 20, 100);
		this.sun.castShadow = true;
		this.sun.shadow.mapSize.set(2048, 2048);
		const sc = this.sun.shadow.camera;
		sc.left = sc.bottom = -13; sc.right = sc.top = 13; sc.near = 1; sc.far = 120;
		sc.layers.enable(NOINK);
		this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
		S.add(this.sun, this.sun.target);
		const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), new THREE.ShaderMaterial({
			uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
			vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
			fragmentShader: `uniform vec3 c[5]; uniform float star; varying vec3 vP;
				void main(){ vec3 d = normalize(vP); float e = degrees(asin(clamp(d.y, -1.0, 1.0)));
				vec3 k = mix(c[0], c[1], smoothstep(0.0, 9.0, e)); k = mix(k, c[2], smoothstep(9.0, 22.0, e)); k = mix(k, c[3], smoothstep(22.0, 40.0, e)); k = mix(k, c[4], smoothstep(40.0, 75.0, e));
				if (star > 0.0) { vec2 g = vec2(atan(d.z, d.x) * 26.0, e * 0.42); vec2 i = floor(g), q = fract(g) - 0.5; float h = fract(sin(dot(i, vec2(12.98, 78.23))) * 43758.5);
				vec2 o = (vec2(fract(h * 17.0), fract(h * 31.0)) - 0.5) * 0.7; if (h > 0.72) k += star * smoothstep(0.09 * (0.5 + fract(h * 7.0)), 0.0, abs(q.x - o.x) + abs(q.y - o.y)) * vec3(1.0, 0.95, 0.8); }
				gl_FragColor = vec4(k, 1.0); }`,
		}));
		sky.layers.set(NOINK); sky.renderOrder = -10; sky.frustumCulled = false;
		S.add(sky, this.plaza, this.studio, this.ufo, this.coin, this.clock);

		this.buildPlaza();
		this.buildBoard();
		this.buildStudio();

		// scoreboard
		const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 1120;
		const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
		this.scoreMat = new THREE.MeshBasicMaterial({map: t, fog: false, toneMapped: false});
		const sb = new Batch();
		sb.add(boxGeo(V(-2.9, 2.4, -0.5), V(2.9, 8.8, 0), 0, true), solid('#3a2a86'));
		for (const x of [-2.2, 2.2]) sb.add(boxGeo(V(x - 0.3, 0, -0.5), V(x + 0.3, 2.4, -0.05)), solid('#f2b632'));
		sb.add(boxGeo(V(-3.2, 8.8, -0.65), V(3.2, 9.2, 0.2), 0, true), solid('#f2b632'));
		sb.add(boxGeo(V(-3.2, 2.1, -0.65), V(3.2, 2.4, 0.2), 0, true), solid('#f2b632'));
		for (let i = 0; i < 13; i++) sb.add(new THREE.SphereGeometry(0.17, 10, 8), solid(i % 2 ? '#fff2b0' : '#ff5a4f'), M(-3 + i * 0.5, 9.32, -0.2));
		sb.build(this.score);
		const face = new THREE.Mesh(new THREE.PlaneGeometry(5.55, 6.216), this.scoreMat);
		face.position.set(0, 5.6, 0.012); this.score.add(face);
		this.score.position.set(0, 0, -15); this.plaza.add(this.score);

		// UFO: turned saucer with coloured lamps, light cone below
		const u = new Batch();
		u.add(new THREE.LatheGeometry([[0, -0.42], [0.75, -0.42], [1.0, -0.28], [2.5, 0.02], [2.6, 0.12], [2.45, 0.22], [1.1, 0.5], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x, y)), 28), lam('ufoB', () => ({color: '#c9cbe8', side: THREE.DoubleSide})));
		u.add(new THREE.LatheGeometry([[1.12, 0.46], [1.2, 0.52], [1.12, 0.6]].map(([x, y]) => new THREE.Vector2(x, y)), 28), lam('ufoR', () => ({color: '#7b3fd6', side: THREE.DoubleSide})));
		u.add(new THREE.SphereGeometry(1.02, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), solid('#7fe3d2'), M(0, 0.5, 0));
		u.build(this.ufo);
		const lampG = new THREE.SphereGeometry(0.19, 10, 8);
		for (let i = 0; i < 12; i++) {
			const m = new THREE.Mesh(lampG, new THREE.MeshBasicMaterial({color: new THREE.Color(['#ff4f7a', '#ffe14f', '#5dff8f', '#4fd2ff'][i % 4]).multiplyScalar(2.6), fog: false}));
			m.position.set(Math.cos(i * 0.5236) * 2.05, 0.0, Math.sin(i * 0.5236) * 2.05); this.ufo.add(m);
		}
		const cone = (c: string, r0: number, r1: number) => {
			const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, 1, 24, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({
				uniforms: {c: {value: new THREE.Color(c)}, o: {value: 0.5}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
				vertexShader: 'varying float vy; void main(){ vy = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: 'uniform vec3 c; uniform float o; varying float vy; void main(){ gl_FragColor = vec4(c * o * (1.0 - 0.75 * vy), 1.0); }',
			}));
			m.layers.set(NOINK); m.renderOrder = 6; return m;
		};
		this.beam = cone('#6dffb0', 0.35, 1.05); this.beam.position.y = -0.4; this.ufo.add(this.beam);
		for (let i = 0; i < 3; i++) { const m = cone('#fff0c0', 0.12, 1); this.cones.push(m); S.add(m); }

		// coin
		const coinT = (k: string) => ctex('coin' + k, 512, 512, (g) => {
			g.fillStyle = '#f6b92b'; g.fillRect(0, 0, 512, 512); g.lineWidth = 26; g.strokeStyle = '#c97a12'; g.beginPath(); g.arc(256, 256, 205, 0, 7); g.stroke();
			ink(g, k, 256, 268, 250, '#fff2c2', '#a85a0c', 30);
		});
		const edge = solid('#d98f1b'), faces = ['?', '!'].map((k) => lam('coin' + k, () => ({map: coinT(k)})));
		const cg = new THREE.Mesh(cyl(1, 1, 0.2, 40).rotateY(Math.PI / 2).rotateX(Math.PI / 2), [edge, faces[0], faces[1]]); cg.castShadow = true;
		this.coin.add(cg);

		// chess clock
		const dial = (k: string) => ctex('dial' + k, 512, 512, (g) => {
			g.fillStyle = '#fff6dc'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#ff5a4f'; g.lineWidth = 60; g.beginPath(); g.arc(256, 256, 170, -Math.PI / 2, Math.PI / 2); g.stroke();
			g.strokeStyle = '#1b1440'; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = i % 3 ? 10 : 20; g.beginPath(); g.moveTo(256 + 190 * Math.cos(a), 256 + 190 * Math.sin(a)); g.lineTo(256 + 232 * Math.cos(a), 256 + 232 * Math.sin(a)); g.stroke(); }
		});
		const cb = new Batch();
		cb.add(boxGeo(V(-2.3, 0, -0.55), V(2.3, 2.3, 0.4), 0, true), solid('#c8453a'));
		cb.add(boxGeo(V(-2.55, -0.22, -0.7), V(2.55, 0, 0.55), 0, true), solid('#7a2230'));
		for (const x of [-1.12, 1.12]) cb.add(new THREE.TorusGeometry(0.92, 0.1, 10, 32), solid('#f2b632'), M(x, 1.15, 0.42));
		cb.build(this.clock);
		for (const x of [-1.12, 1.12]) {
			const d = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({map: dial('a'), fog: false})); d.position.set(x, 1.15, 0.43); this.clock.add(d);
			const h = new THREE.Group(); h.position.set(x, 1.15, 0.47);
			const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.04).translate(0, 0.3, 0), flat('#1b1440')); h.add(b, new THREE.Mesh(new THREE.CircleGeometry(0.1, 16).translate(0, 0, 0.03), flat('#ff5a4f')));
			this.clock.add(h); this.hands.push(h);
			const bt = new THREE.Mesh(cyl(0.34, 0.34, 0.4), solid('#f2b632')); bt.position.set(x, 2.5, -0.05); bt.castShadow = true; this.clock.add(bt); this.btn.push(bt);
		}

		this.confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshBasicMaterial({side: THREE.DoubleSide, fog: false}), 160);
		this.confetti.layers.set(NOINK); this.confetti.frustumCulled = false;
		const cols = ['#ff4f5e', '#ffd23f', '#4fd2ff', '#7bea6a', '#ff8ad8', '#fff6dc'];
		for (let i = 0; i < 160; i++) this.confetti.setColorAt(i, new THREE.Color(cols[i % 6]));
		S.add(this.confetti);
	}

	private buildPlaza() {
		const b = new Batch(), R = this.plaza, r = rng(7);
		const grass = lam('grass', () => ({map: rep(grassHD(), 1, 1)})), cobble = lam('cobble', () => ({map: cobbleHD()}));
		const disc = (rad: number, y: number, tile: number) => { const g = new THREE.CircleGeometry(rad, 48).rotateX(-Math.PI / 2).translate(0, y, 0); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / tile, p.getZ(i) / tile); return g; };
		b.add(disc(260, -0.02, 6), grass);
		b.add(disc(20, 0, 4), cobble);
		b.add(new THREE.TorusGeometry(20, 0.18, 6, 72).rotateX(Math.PI / 2), solid('#e8d6b0'), M(0, 0.05, 0));
		// painted rings around the board
		for (const [r0, r1, c] of [[7.4, 7.9, '#ffcf4a'], [8.0, 8.2, '#ff7a5c']] as const) b.add(new THREE.RingGeometry(r0, r1, 64).rotateX(-Math.PI / 2), solid(c), M(0, 0.02, 0));
		// houses in a ring
		for (let i = 0; i < 16; i++) {
			const a = (i / 16) * Math.PI * 2 + 0.2, d = 27 + (i % 3) * 2.5;
			house(b, Math.sin(a) * d, Math.cos(a) * d, a + Math.PI, [8.8, 6.6, 11][i % 3], 8, [8.4, 7, 9.8, 7][i % 4], i % 8);
		}
		// trees: trunk + three round crowns
		const tree = (x: number, z: number, s: number) => {
			b.add(cyl(0.16, 0.26, 1.8, 8), solid('#8a5636'), M(x, 0.9 * s, z, 0, 0, s));
			const c = ['#4fb648', '#66c94c', '#3fa352'][Math.floor(r() * 3)];
			for (const [dx, dy, dz, q] of [[0, 2.7, 0, 1.15], [0.65, 2.2, 0.3, 0.8], [-0.6, 2.3, -0.2, 0.85]]) b.add(new THREE.IcosahedronGeometry(q, 2), solid(c), M(x + dx * s, dy * s, z + dz * s, 0, 0, s));
		};
		for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + 0.05; if (Math.abs(Math.sin(a)) < 0.24 && Math.cos(a) < 0) continue; tree(Math.sin(a) * (18.6 + (i % 2)), Math.cos(a) * (18.6 + (i % 2)), 0.95 + r() * 0.5); }
		// far hills
		for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, d = 88 + (i % 3) * 14; b.add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(26 + (i % 4) * 5, 13 + (i % 3) * 6, 26), solid(i % 2 ? '#6cbf5a' : '#58ad66'), M(Math.sin(a) * d, -1, Math.cos(a) * d)); }
		// stands on both sides
		for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
			const x0 = s * (9.2 + k * 1.15), x1 = s * (10.35 + k * 1.15);
			b.add(boxGeo(V(Math.min(x0, x1), 0, -6.5), V(Math.max(x0, x1), 0.55 + k * 0.75, 6.5), 0), solid(['#e8564f', '#3f86e0', '#ffc23f'][k]));
		}
		// lamp posts + bunting
		const posts: P3[] = [[-7.6, 5.4, 9], [7.6, 5.4, 9], [7.6, 5.4, -9], [-7.6, 5.4, -9]];
		for (const [x, h, z] of posts) { b.add(cyl(0.11, 0.16, h, 8), solid('#5a3aa8'), M(x, h / 2, z)); b.add(new THREE.SphereGeometry(0.34, 12, 10), solid('#ffe9a0'), M(x, h + 0.25, z)); b.add(cyl(0.4, 0.5, 0.4, 10), solid('#f2b632'), M(x, 0.2, z)); }
		const fl = ['#ff4f5e', '#ffd23f', '#3fa9f5', '#7bdc5a', '#c063f0'];
		posts.forEach((p, i) => {
			if (i === 2) return; // keep the scoreboard side clear
			const q = posts[(i + 1) % 4], n = 15;
			for (let k = 0; k <= n; k++) {
				const t = k / n, x = p[0] + (q[0] - p[0]) * t, z = p[2] + (q[2] - p[2]) * t, y = 5.4 - Math.sin(t * Math.PI) * 0.9, ry = Math.atan2(q[0] - p[0], q[2] - p[2]) - Math.PI / 2;
				if (k < n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.34, 0, 0, 0, -0.8, 0, 0.34, 0, 0], 3)); g.computeVertexNormals(); b.add(g, lam('fl' + (k % 5), () => ({color: fl[k % 5], side: THREE.DoubleSide})), M(x, y, z, ry)); }
			}
		});
		// gate behind white's side
		for (const x of [-3.6, 3.6]) { b.add(boxGeo(V(x - 0.45, 0, 13.6), V(x + 0.45, 5.6, 14.5)), solid('#fff0d2')); b.add(boxGeo(V(x - 0.6, 5.6, 13.45), V(x + 0.6, 6.0, 14.65), 0, true), solid('#e8564f')); b.add(new THREE.ConeGeometry(0.62, 1.1, 4).rotateY(Math.PI / 4), solid('#3f86e0'), M(x, 6.55, 14.05)); }
		b.add(boxGeo(V(-3.2, 4.4, 13.8), V(3.2, 5.6, 14.3), 0, true), solid('#5a3aa8'));
		for (let i = 0; i < 6; i++) b.add(boxGeo(V(-3.2 + i * 1.07, 4.45, 13.77), V(-2.66 + i * 1.07, 5.0, 13.8)), solid('#ffcf4a'));
		b.build(R);
	}

	private buildBoard() {
		const b = new Batch(), wood = lam('bwood', () => ({map: beamHD()}));
		b.add(boxGeo(V(-4.95, 0, -4.95), V(4.95, TOP - 0.05, 4.95), 2), wood);
		b.add(boxGeo(V(-4.6, 0, -4.6), V(4.6, TOP - 0.02, 4.6), 0), solid('#f2b632'));
		for (let i = 0; i < 64; i++) {
			const x = ((i % 8) - 4) * SQ, z = (Math.floor(i / 8) - 4) * SQ, l = ((i % 8) + Math.floor(i / 8)) % 2 === 0;
			b.add(boxGeo(V(x, 0.1, z), V(x + SQ, TOP, z + SQ)), solid(l ? '#fbe9c4' : '#6f4fc4'));
		}
		b.build(this.board);
		for (let i = 0; i < 4; i++) {
			const m = new THREE.Mesh(new THREE.PlaneGeometry(SQ * 0.96, SQ * 0.96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, fog: false}));
			m.layers.set(NOINK); m.renderOrder = 1; this.hl.push(m); this.board.add(m);
			const a = new THREE.Group(), mat = new THREE.MeshBasicMaterial({fog: false});
			a.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 1).translate(0, 0, 0.5), mat), new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.6, 3).rotateX(Math.PI / 2).scale(1, 0.12, 1), mat));
			this.arrows.push(a); this.board.add(a);
		}
		this.plaza.add(this.board);
	}

	private buildStudio() {
		const b = new Batch(), r = rng(3);
		this.studio.position.set(300, 0, 0);
		b.add(boxGeo(V(-6, -0.2, -5), V(6, 0, 6), 3), lam('sfloor', () => ({map: planksHD()})));
		b.add(boxGeo(V(-6, 0, -5.3), V(6, 7, -5)), solid('#5b46c8'));
		for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? 4 : -4.3, 0, -5), V(s > 0 ? 4.3 : -4, 7, 6)), solid('#7a4fd0'));
		for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) b.add(boxGeo(V(-3.9 + i * 0.72, 4.4 + k * 0.72, -5), V(-3.28 + i * 0.72, 5.02 + k * 0.72, -4.86)), solid((i + k) % 2 ? '#4a37ad' : '#ff7a9c'));
		// shelves with books, cups and little pieces
		for (let k = 0; k < 3; k++) {
			const y = 1.5 + k * 1.05;
			b.add(boxGeo(V(-3.9, y, -5), V(-1.75, y + 0.1, -4.45), 0, true), solid('#ffc88a'));
			let x = -3.8; while (x < -2.2) { const w = 0.1 + r() * 0.12, h = 0.45 + r() * 0.35; b.add(boxGeo(V(x, y + 0.1, -4.9), V(x + w, y + 0.1 + h, -4.55)), solid(['#ff5a4f', '#ffd23f', '#3fa9f5', '#fff0d2', '#7bdc5a'][Math.floor(r() * 5)])); x += w + 0.015; }
			b.add(cyl(0.16, 0.08, 0.4, 12), solid('#f2b632'), M(-2.0, y + 0.42, -4.72)); b.add(cyl(0.14, 0.16, 0.12, 12), solid('#7a2230'), M(-2.0, y + 0.16, -4.72));
		}
		// wall screen frame, desk, microphone arm, mug
		b.add(boxGeo(V(-0.8, 2.3, -5), V(2.9, 4.3, -4.8), 0, true), solid('#1f1a40'));
		b.add(boxGeo(V(-2.6, 0.98, 0.1), V(2.6, 1.12, 1.5), 2, true), lam('desk', () => ({map: beamHD()})));
		for (const x of [-2.4, 2.2]) b.add(boxGeo(V(x, 0, 0.2), V(x + 0.2, 0.98, 1.4)), solid('#3a2a86'));
		b.add(cyl(0.04, 0.04, 0.62, 8), solid('#c9cbe8'), M(0.72, 1.4, 0.55, 0, 0.35)); b.add(new THREE.CapsuleGeometry(0.1, 0.2, 4, 12), solid('#ff5a4f'), M(0.58, 1.72, 0.55, 0, 0.6)); b.add(cyl(0.14, 0.18, 0.07, 14), solid('#c9cbe8'), M(0.83, 1.14, 0.55));
		b.add(cyl(0.13, 0.12, 0.28, 14), solid('#ffd23f'), M(-1.35, 1.26, 1.0));
		b.add(boxGeo(V(-1.05, 1.12, 0.55), V(0.25, 1.16, 1.15)), solid('#2a2450'));
		b.build(this.studio);
		const neon = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 40), new THREE.MeshBasicMaterial({color: new THREE.Color('#4fe3ff').multiplyScalar(2.2), fog: false}));
		neon.position.set(3.45, 3.4, -4.9); this.studio.add(neon);
	}

	private drawScore(s: NonNullable<Spec['score']>) {
		const key = JSON.stringify(s);
		if (key === this.scoreKey) return;
		this.scoreKey = key;
		const t = this.scoreMat.map as THREE.CanvasTexture, cv = t.image as HTMLCanvasElement, g = cv.getContext('2d')!, W = cv.width, H = cv.height;
		g.fillStyle = '#20154f'; g.fillRect(0, 0, W, H);
		g.fillStyle = '#2c1f6b'; for (let y = 0; y < H; y += 24) g.fillRect(0, y, W, 11);
		ink(g, s.top, W / 2, 88, Math.min(112, 1900 / s.top.length), '#ffd23f');
		for (const [y, v, n, c] of [[165, s.l, 'GOTHAM', '#4f9dff'], [585, s.r, 'WITTY', '#7bdc4a']] as const) {
			g.fillStyle = c; g.beginPath(); g.roundRect(34, y, W - 68, 390, 34); g.fill();
			ink(g, n, W / 2, y + 48, 82, '#10103a');
			g.fillStyle = 'rgba(16,10,50,.86)'; g.beginPath(); g.roundRect(60, y + 96, W - 120, 270, 24); g.fill();
			ink(g, v, W / 2, y + 246 + (s.jump ?? 0) * 26, 290, '#fff6dc');
			g.fillStyle = 'rgba(16,10,50,.45)'; g.fillRect(60, y + 229, W - 120, 5);
		}
		if (s.sub) ink(g, s.sub, W / 2, 1046, 84, '#fff6dc');
		t.needsUpdate = true;
	}

	private texture(c: Card, images: Map<string, HTMLImageElement>) {
		const had = this.tex.get(c.k);
		if (had) return had;
		let t: THREE.Texture;
		if (c.draw) {
			const cv = document.createElement('canvas'); [cv.width, cv.height] = c.size ?? [512, 512];
			c.draw(cv.getContext('2d')!); t = new THREE.CanvasTexture(cv);
		} else { t = new THREE.Texture(images.get(c.k)); t.needsUpdate = true; }
		t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = false;
		this.tex.set(c.k, t);
		return t;
	}
	has(k: string) { return this.tex.has(k); }

	private slot(i: number) {
		while (this.slots.length <= i) {
			const blank = new THREE.Texture(), mat = paperMat(blank, 0), g = new THREE.Group(), geo = new THREE.PlaneGeometry(1, 1);
			const mesh = new THREE.Mesh(geo, mat), dep = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide});
			mesh.customDepthMaterial = dep; mesh.layers.set(NOINK);
			// second sheet right behind: the edge of the card when it turns
			const bm = paperMat(blank, 0); bm.color.set('#cfc3e6');
			const back = new THREE.Mesh(geo, bm); back.layers.set(NOINK);
			g.add(mesh, back); this.scene.add(g); this.slots.push({mesh, back, mat, dep, g, bm});
		}
		return this.slots[i];
	}

	render(s: Spec, images: Map<string, HTMLImageElement>) {
		const {cam} = this, C = s.cam;
		const E0 = ENVS[s.env], E1 = s.env2 ? ENVS[s.env2[0]] : E0, k = s.env2 ? s.env2[1] : 0;
		const num = (a: number, b: number) => a + (b - a) * k;
		cam.position.set(...C.p); cam.fov = C.fov; cam.up.set(0, 1, 0); cam.lookAt(...C.l); cam.rotateZ(((C.roll ?? 0) * Math.PI) / 180); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
		// ---- light ----
		TONE.uLitCol.value.set(...lerp3(E0.lit, E1.lit, k)); TONE.uShadeCol.value.set(...lerp3(E0.shade, E1.shade, k)); TONE.uShadeLift.value.set(...lerp3(E0.lift, E1.lift, k)); TONE.uSat.value = 1.12;
		CHAR.uCharTint.value.set(...lerp3(E0.card, E1.card, k)); CHAR.uCharShade.value = num(E0.cardShade, E1.cardShade);
		for (let i = 0; i < 5; i++) this.skyU.c.value[i].copy(untone(E0.sky[i])).lerp(untone(E1.sky[i]), k);
		const dim = (n: EnvName) => (n === 'night' || n === 'dark' ? 1 : 0);
		this.skyU.star.value = num(dim(s.env), dim(s.env2?.[0] ?? s.env));
		const fog = this.scene.fog as THREE.Fog; fog.color.copy(untone(E0.fog)).lerp(untone(E1.fog), k); fog.near = num(E0.near, E1.near); fog.far = num(E0.far, E1.far);
		const f0 = Math.atan2(s.sunFrom.l[0] - s.sunFrom.p[0], s.sunFrom.l[2] - s.sunFrom.p[2]), az = f0 - (E0.az * Math.PI) / 180, el = (E0.el * Math.PI) / 180;
		const foc = V(...(s.focus ?? C.l)); foc.y = 0;
		this.sun.position.set(-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(50).add(foc); this.sun.target.position.copy(foc);
		// ---- pools and cones ----
		for (let i = 0; i < 3; i++) {
			const p = s.spots?.[i], c = this.cones[i];
			TONE.uPool.value[i].set(p?.at[0] ?? 0, 0, p?.at[1] ?? 0, p?.r ?? 0); TONE.uPoolC.value[i].set(...(p?.c ?? [0, 0, 0]));
			c.visible = !!p?.cone;
			if (p?.cone) {
				const from = V(...(p.from ?? [p.at[0] + (i - 1) * 2, 10, p.at[1] - 2])), to = V(p.at[0], 0, p.at[1]);
				c.position.copy(from); c.quaternion.setFromUnitVectors(V(0, -1, 0), to.clone().sub(from).normalize()); c.scale.set(p.r, from.distanceTo(to), p.r);
				const u = (c.material as THREE.ShaderMaterial).uniforms; u.c.value.setRGB(...p.c); u.o.value = 0.1;
			}
		}
		// ---- props ----
		this.plaza.visible = !s.studio; this.studio.visible = !!s.studio;
		this.score.visible = !s.noScore;
		this.board.rotation.y = ((s.boardYaw ?? 0) * Math.PI) / 180;
		this.hl.forEach((m, i) => { const h = s.squares?.[i]; m.visible = !!h; if (h) { const mt = m.material as THREE.MeshBasicMaterial; m.position.set(...sq(h.sq, TOP + 0.015)); mt.color.set(h.c).multiplyScalar(1.5); mt.opacity = h.o ?? 1; } });
		this.arrows.forEach((g, i) => {
			const a = s.arrow?.[i]; g.visible = !!a && a.grow > 0.02; if (!a || !g.visible) return;
			const p = V(...sq(a.from, TOP + 0.09)), q = V(...sq(a.to, TOP + 0.09)), d = q.clone().sub(p), L = d.length() * a.grow;
			g.position.copy(p); g.rotation.y = Math.atan2(d.x, d.z); (g.children[0] as THREE.Mesh).scale.z = Math.max(0.01, L - 0.45); g.children[1].position.z = L - 0.25;
			((g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(a.c).multiplyScalar(1.3);
		});
		this.ufo.visible = !!s.ufo;
		if (s.ufo) { this.ufo.position.set(...s.ufo.at); this.ufo.rotation.set(0, 0, ((s.ufo.tilt ?? 0) * Math.PI) / 180); this.beam.visible = !!s.ufo.beam; this.beam.scale.set(1, Math.max(0.01, s.ufo.at[1] - 0.6), 1); (this.beam.material as THREE.ShaderMaterial).uniforms.o.value = 0.3 * (s.ufo.beam ?? 0); }
		this.drawScore(s.score ?? {top: 'BLITZ Y BULLET', l: '0', r: '0'});
		const dk = num(s.env === 'dark' ? 0.32 : 1, (s.env2?.[0] ?? s.env) === 'dark' ? 0.32 : 1); this.scoreMat.color.setScalar(dk);
		this.coin.visible = !!s.coin; if (s.coin) { this.coin.position.set(...s.coin.at); this.coin.rotation.set(0.12, s.coin.spin, 0.1); this.coin.scale.setScalar(s.coin.r); }
		this.clock.visible = !!s.clock;
		if (s.clock) { const c = s.clock; this.clock.position.set(...c.at); this.clock.scale.setScalar(c.s); this.clock.rotation.y = ((c.yaw ?? 0) * Math.PI) / 180; this.hands[0].rotation.z = -c.l * 2 * Math.PI; this.hands[1].rotation.z = -c.r * 2 * Math.PI; this.btn[0].position.y = 2.5 - (c.press ?? 0) * 0.16; this.btn[1].position.y = 2.34 + (c.press ?? 0) * 0.16; }
		this.confetti.visible = !!s.confetti;
		if (s.confetti) {
			const {f, at, n = 160, seed = 1} = s.confetti, R = rng(seed), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
			for (let i = 0; i < 160; i++) {
				const a = R() * 6.28, v = 0.05 + R() * 0.12, up = 0.16 + R() * 0.16, w = R() * 6.28, t = Math.max(0, f - R() * 5);
				const drag = (1 - 0.94 ** t) / 0.06;
				e.set(w + t * 0.21, w * 2 + t * 0.17, t * 0.09);
				m.compose(V(at[0] + Math.cos(w * 3) * 0.55 + Math.cos(a) * v * drag + Math.sin(t * 0.13 + w) * 0.12, Math.max(0.05, at[1] + (i % 11) * 0.09 + up * drag - 0.0011 * t * t), at[2] + Math.sin(a) * v * drag), q.setFromEuler(e), V(1, 1, 1).multiplyScalar(i < n ? 1 : 0));
				this.confetti.setMatrixAt(i, m);
			}
			this.confetti.instanceMatrix.needsUpdate = true;
		}
		// ---- paper cards ----
		const used = new Set<string>();
		s.cards.forEach((c, i) => {
			const t = this.texture(c, images), o = this.slot(i), foot = c.foot ?? 0;
			used.add(c.k);
			for (const m of [o.mat, o.bm]) { m.map = t; m.userData.g.value = c.glow ?? 0; }
			o.dep.map = t; o.g.visible = true; o.mesh.castShadow = !c.noShadow; o.mesh.receiveShadow = !c.noShadow;
			o.mat.depthTest = !c.front; o.mesh.renderOrder = c.front ? 20 : 0; o.back.visible = !c.front;
			const w = c.h * c.asp;
			for (const m of [o.mesh, o.back]) { m.scale.set(w * (c.flip ? -1 : 1), c.h, 1); m.position.set(0, c.h * (0.5 - foot), 0); }
			const dx = cam.position.x - c.at[0], dy = cam.position.y - c.at[1], dz = cam.position.z - c.at[2];
			const yaw = c.yaw === undefined ? Math.atan2(dx, dz) : (c.yaw * Math.PI) / 180, pitch = -(c.tilt ?? 0) * Math.atan2(dy, Math.hypot(dx, dz));
			o.back.position.z = -(c.thick ?? 0.035);
			o.g.position.set(...c.at); o.g.rotation.set(pitch + ((c.rx ?? 0) * Math.PI) / 180, yaw, (-(c.rot ?? 0) * Math.PI) / 180, 'YXZ');
		});
		for (let i = s.cards.length; i < this.slots.length; i++) this.slots[i].g.visible = false;

		const F = V(...(s.focus ?? C.l)).applyMatrix4(cam.matrixWorldInverse);
		const g0 = E0.grade, g1 = E1.grade;
		this.post.render(this.scene, cam, {focus: -F.z, blur: s.blur ?? 0, flash: s.flash ?? 0, flashC: s.flashC ?? '#fff6dc',
			grade: {sat: num(g0.sat, g1.sat), con: num(g0.con, g1.con), vig: num(g0.vig, g1.vig), tint: lerp3(g0.tint, g1.tint, k)}});
		for (const c of s.cards) if (c.dyn) { this.tex.get(c.k)?.dispose(); this.tex.delete(c.k); }
	}
}
