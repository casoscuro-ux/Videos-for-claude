// Shot list of the Witty Alien short. Times are seconds of the voice (subs.json); each shot is a pure function of its frame.
import {nz} from '../kit/toon';
import {GOTHAM, Kind, Face, MAGNUS, Paper, WITTY, balloon, burst, calendar, cloud, crowd, glyph, hand, person, piece, puff, setBoil, sign, trophy, art} from './cards';
import {Cam, P3, Spec, TOP, sq} from './world';

const F = 30;
export const TOTAL = Math.round((60.996 + 1.2) * F);
export type Shot = {id: string; s: number; go: (f: number, d: number, at: (sec: number) => number) => Omit<Spec, 'sunFrom'>};

// ---------- timing helpers ----------
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ss = (f: number, a: number, b: number) => { const t = cl((f - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const lin = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// overshooting pop for paper that lands or appears
const pop = (f: number, a: number, n = 9) => { const t = cl((f - a) / n); return t <= 0 ? 0 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
// drop from height h0 that hits the ground on frame b, with a small bounce
const drop = (f: number, a: number, b: number, h0: number) => (f < a ? h0 : f < b ? h0 * (1 - ((f - a) / (b - a)) ** 2) : Math.max(0, Math.sin(((f - b) / 7) * Math.PI)) * (f < b + 7 ? 0.05 * h0 : 0));
const kicks = (f: number, ...at: [number, number][]) => at.reduce((s, [a, k]) => (f >= a && f < a + 9 ? s + ((f - a) % 2 ? -1 : 1) * k * (1 - (f - a) / 9) : s), 0);
// camera: keyframes [frame, pos, look, fov, roll]; smootherstep glides, and it never stops (slow push in)
type CK = [number, P3, P3, number, number?];
const cam = (f: number, keys: CK[], kick = 0, creep = 0.0011): Cam => {
	let i = 0;
	while (i < keys.length - 2 && f >= keys[i + 1][0]) i++;
	const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], t = a === b ? 0 : ss(f, a[0], b[0]);
	const l = mix3(a[2], b[2], t), p = mix3(mix3(a[1], b[1], t), l, Math.min(0.3, creep * f));
	return {p: [p[0], p[1] + kick * 0.09, p[2]], l: [l[0], l[1] + kick * 0.09, l[2]], fov: mix(a[3], b[3], t), roll: mix(a[4] ?? 0, b[4] ?? 0, t) + kick * 0.7};
};

// ---------- scenery cards ----------
const TINT = {day: '#ffffff', gold: '#ffd0a0', night: '#6a62d8', dark: '#241d62', red: '#ff7a5c', studio: '#ffffff'};
const sky = (f: number, c: keyof typeof TINT, balloons = true): Paper[] => [
	...[[-34, 21, -52, 9], [26, 29, -58, 11], [4, 41, -64, 12], [-46, 24, 30, 10], [40, 22, 26, 9], [-14, 27, 58, 10], [24, 35, 56, 12], [-54, 31, -10, 11], [55, 28, -14, 10]].map(([x, y, z, h], i) => cloud(i, [x + Math.sin(i) * 3 + f * 0.012, y, z], h, TINT[c])),
	...(balloons ? [[-13, 13, -23, 5.4], [14.5, 16, -26, 5.8], [-12, 14, 24, 5.6], [13, 11.5, 25, 5]].map(([x, y, z, h], i) => balloon(i, [x, y + Math.sin(f * 0.03 + i * 2) * 0.4, z], h)) : []),
];

// ---------- chess positions ----------
type Pos = [Kind, boolean, string][];
const parse = (w: string, b: string): Pos => ([[w, true], [b, false]] as const).flatMap(([s, c]) => s.split(' ').map((q) => (q.length === 2 ? ['P', c, q] : [q[0] as Kind, c, q.slice(1)]) as [Kind, boolean, string]));
const START = parse('Ra1 Nb1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1 a2 b2 c2 d2 e2 f2 g2 h2', 'Ra8 Nb8 Bc8 Qd8 Ke8 Bf8 Ng8 Rh8 a7 b7 c7 d7 e7 f7 g7 h7');
// 1.e4 c6 2.d4 d5 3.Nd2 dxe4 4.Nxe4 Nf6 5.Ng5 h6, just before 6.Nxf7
const GAMBIT = parse('Ra1 Bc1 Qd1 Ke1 Bf1 Ng1 Rh1 a2 b2 c2 d4 f2 g2 h2', 'Ra8 Nb8 Bc8 Qd8 Ke8 Bf8 Rh8 Nf6 a7 b7 c6 e7 f7 g7 h6');
// game 16 after 19.Qa4+
const FINAL = parse('Qa4 Bg5 Rf1 Kh1 a2 b2 c2 g2 h2', 'Ke8 Rd8 Rf8 Qb6 a7 g7 h7 d5 e6 g6');
type PO = NonNullable<Parameters<typeof piece>[3]>;
const lay = (pos: Pos, skip: string[] = [], o: (k: Kind, w: boolean, s: string, i: number) => PO = () => ({})): Paper[] =>
	pos.filter((p) => !skip.includes(p[2])).map(([k, w, s], i) => piece(k, w, sq(s), {tilt: 0.35, flip: k === 'N' && w, ...o(k, w, s, i)}));
const ofColor = (pos: Pos, white: boolean) => pos.filter((p) => p[1] === white);

// ---------- body language ----------
const walk = (f: number, v = 0.42) => { const s = Math.sin(f * v), c = Math.cos(f * v); return {legN: [s * 30, 8 + Math.max(0, c) * 34] as [number, number], legF: [-s * 30, 8 + Math.max(0, -c) * 34] as [number, number], armN: [-s * 32, 24] as [number, number], armF: [s * 32, 24] as [number, number]}; };
const hop = (f: number, v = 0.36) => Math.abs(Math.sin(f * v));
const cheer = (f: number) => ({armN: [-150 + Math.sin(f * 0.7) * 14, 14] as [number, number], armF: [150 - Math.sin(f * 0.7 + 1) * 14, -14] as [number, number], handN: 'fist' as const, handF: 'fist' as const});
const score = (l: string, r: string, top = 'BLITZ Y BULLET', sub?: string, jump = 0) => ({l, r, top, sub, jump});

// first frame = last frame: the knight in front, Witty behind it
const HOOK: [P3, P3, number, number] = [[0.35, 1.3, -1.3], [-0.12, 1.35, 4.4], 48, -2];
const HOOKN: P3 = [0.66, TOP, 1.75];
const hookSet = (f: number, face: Face, jump: number): Paper[] => [
	piece('N', true, HOOKN, {face, s: 0.92, px: 900, flip: true, rot: Math.sin(f * 0.12) * 2}),
	...lay(ofColor(START, true), ['g1', 'b1', 'c1', 'd1', 'e1', 'f1', 'c2', 'd2', 'e2', 'f2'], (_k, _w, _s, i) => ({face: i % 3 ? 'happy' : 'n'})).map((c, i) => ({...c, at: [c.at[0], c.at[1] + hop(f, 0.3 + (i % 4) * 0.03) * 0.12 * (jump > 0 ? 1 : 0.2), c.at[2]] as P3})),
	person('witty', WITTY, [-0.72, jump, 5.2], {...cheer(f), legN: [-10 - jump * 30, -jump * 60], legF: [10 + jump * 30, jump * 60]}, 'grin', {view: 'front', px: 1000, seed: 2}),
];

export const SHOTS: Shot[] = [
	{id: '01 Witty celebra', s: 0, go: (f) => ({
		cam: cam(f, [[0, ...HOOK], [60, [-0.35, 1.45, 0.5], [-0.3, 1.45, 5.2], 46, 2]], 0, 0.0004), env: 'day', blur: 9, focus: [0.4, 1.4, mix(2, 5.7, ss(f, 4, 26))],
		cards: [...hookSet(f, 'happy', hop(f, 0.3) * 0.55), ...crowd(f, 'cheer'), ...sky(f, 'day')], confetti: {f: f + 8, at: [-0.7, 0.5, 5.9], seed: 4, n: 110},
	})},
	{id: '02 Magnus tumba su rey', s: 1.98, go: (f, _d, at) => {
		const t = at(2.94), fall = ss(f, t - 7, t + 3);
		return {
			cam: cam(f, [[0, [-1.0, 1.7, 1.5], [0.05, 1.25, -5], 42, 3], [54, [-0.4, 1.5, 0.5], [0.05, 1.15, -5], 40, -2]], kicks(f, [t + 2, 0.8])), env: 'gold', blur: 8, focus: [0, 1.4, -4.4], noScore: true,
			cards: [
				person('magnus', MAGNUS, [-0.35, 0, -5.8], {armN: [mix(20, 62, fall), 40], armF: [-12, -8], tilt: 10, lean: 5 + fall * 6}, fall > 0.4 ? 'sad' : 'shock', {view: 'q', h: 2.75, px: 1100, seed: 5}),
				piece('K', true, [0.78, TOP, -3.7], {face: fall > 0.6 ? 'dead' : 'scared', rot: fall * -86, s: 0.95, px: 700, foot: mix(0.18, 0.2, fall)}),
				...(f > t + 1 ? [puff(1, lin(f, t + 1, t + 16), [-0.4, 0.55, -3.5], 1.1)] : []),
				...lay(ofColor(START, false), ['e8', 'd8', 'd7', 'e7', 'f7', 'f8', 'c7', 'g7', 'g8', 'c8'], () => ({face: 'happy'})), ...crowd(f, 'shock'), ...sky(f, 'gold'),
			],
		};
	}},
	{id: '03 Witty confiado, cae la sombra', s: 3.75, go: (f, d) => ({
		cam: cam(f, [[0, [1.1, 1.75, 2.6], [0.05, 1.45, 5.8], 40, 2], [d, [0.7, 1.55, 3.3], [0.0, 1.5, 5.8], 36, -1]]), env: 'day', env2: ['gold', ss(f, d * 0.45, d)], blur: 12, focus: [0, 1.5, 5.8],
		cards: [
			person('witty', WITTY, [0, 0, 5.8], {armN: [-52 + nz(f / 9, 1) * 6, 118], armF: [52 - nz(f / 9, 4) * 6, -118], tilt: f > d * 0.55 ? -4 : 6, eye: [f > d * 0.55 ? 0.1 : 0.4, f > d * 0.55 ? -1 : 0]}, f > d * 0.6 ? 'shock' : 'grin', {view: 'front', px: 1300, seed: 2}),
			...crowd(f, f > d * 0.6 ? 'shock' : 'cheer'), ...sky(f, 'day'), piece('N', true, [-1.0, TOP, 4.1], {face: f > d * 0.6 ? 'scared' : 'smug', flip: true, px: 600}),
		],
	})},
	{id: '04 Aterriza Gotham', s: 5.38, go: (f, d, at) => {
		const t = at(5.5) + 3, y = f < t ? 7 * (1 - (f / t) ** 2) : 0, sq0 = f >= t && f < t + 5;
		return {
			cam: cam(f, [[0, [-0.5, 0.75, -1.7], [0, 2.4, -6.2], 50, -5], [t + 2, [-0.35, 0.8, -1.9], [0, 1.35, -6.2], 46, -4], [d + 8, [0.55, 1.0, -2.7], [0, 1.4, -6.2], 42, 4]], kicks(f, [t, 2.2])), env: 'gold', blur: 7, focus: [0, 1.4, -6.2],
			flash: f >= t && f < t + 3 ? 0.55 - (f - t) * 0.18 : 0,
			cards: [
				burst(1, [0, 1.4 , -6.9], 3.9 * pop(f, t, 8), '#ffd23f', {rot: f * 1.4}),
				person('gotham', GOTHAM, [0, y, -6.2], f < t ? {armN: [-120, 20], armF: [120, -20], legN: [-30, -50], legF: [30, 50]} : {armN: [-40, 100], armF: [40, -100], handN: 'fist', handF: 'fist', legN: [sq0 ? -34 : -11, sq0 ? -50 : 0], legF: [sq0 ? 34 : 11, sq0 ? 50 : 0]}, 'focus', {view: 'front', px: 1300, seed: 7}),
				...(f >= t ? [-1.3, 1.3].map((x, i) => puff(i, lin(f, t, t + 18), [x * (0.6 + lin(f, t, t + 18)), 0.3, -5.9], 1.5)) : []),
				...lay(ofColor(START, false), ['e8', 'd8', 'd7', 'e7', 'f7', 'f8', 'c7', 'c8', 'g8'], () => ({face: 'smug'})), ...crowd(f, 'cheer'), ...sky(f, 'gold'),
			],
		};
	}},
	{id: '05 Baja el platillo', s: 6.5, go: (f, d, at) => {
		const y = mix(13, 5.1, ss(f, 0, d * 0.75)), a = at(7.7);
		return {
			cam: cam(f, [[0, [-2.0, 0.9, 8.4], [0.4, 5.0, -1], 54, 4], [d, [-1.2, 1.0, 7.6], [0.3, 3.3, -1], 50, -3]]), env: 'night', blur: 0,
			ufo: {at: [0.5 + Math.sin(f * 0.09) * 0.25, y, -0.8], beam: lin(f, a - 12, a), tilt: Math.sin(f * 0.11) * 5}, spots: [{at: [0.5, -0.8], r: 2.4, c: [0.2, 0.7, 0.35]}],
			cards: [
				person('wittyB', WITTY, [-1.85, 0, 5.1], {armN: [-14, 10], armF: [152 + nz(f / 8, 2) * 5, 8], handF: 'point'}, 'grin', {view: 'back', px: 900, seed: 2}),
				piece('N', true, [0.5 + Math.sin(f * 0.09) * 0.25, y - 2.35 + Math.sin(f * 0.13) * 0.1, -0.8], {face: 'smug', s: 1.25, px: 700, flip: true, rot: Math.sin(f * 0.1) * 10, glow: 0.35}),
				...lay(START, ['b1'], (_k, w) => ({face: w ? 'happy' : 'scared'})), ...crowd(f, 'shock'), ...sky(f, 'night', false),
			],
		};
	}},
	{id: '06 Jugada seis: regala el caballo', s: 9.0, go: (f, d, at) => {
		const n = Math.min(6, 1 + Math.floor((f / at(9.74)) * 5.99)), land = at(10.86), from = at(10.0), p = sq('f7'), q = cl((f - from) / (land - from)), y = f < from ? 5.6 : TOP + (5.6 - TOP) * (1 - q * q), hit = f >= land, e = f - land;
		return {
			cam: cam(f, [[0, [0.4, 2.3, 4.4], [0.7, 2.7, -4], 48, -3], [from, [0.7, 2.4, 4.0], [1.0, 2.6, -4], 48, 1], [land, [1.0, 2.2, 3.0], [1.35, 1.7, -3.2], 44, 3], [d + 6, [1.3, 1.8, 1.9], [1.5, 1.2, -3], 42, -2]], kicks(f, [land, 2])), env: 'night', blur: 6, focus: [1.4, 1.2, -3],
			ufo: {at: [p[0], 7.4, p[2]], beam: hit ? 0.4 : 1, tilt: 4}, spots: [{at: [p[0], p[2]], r: 1.3, c: [0.2, 0.7, 0.35]}],
			cards: [
				sign(String(n), [mix(0.35, 0.0, ss(f, from, land)), 3.9 + 0.12 * Math.sin(f * 0.2), -5.2], 2.2 * (1 + 0.12 * (1 - ((f / at(9.74)) * 5.99 % 1)) * (n < 6 ? 1 : 0)), {round: true, bg: n === 6 ? '#ff4f4a' : '#ffd23f', fg: n === 6 ? '#fff8ec' : '#1b1440', rot: Math.sin(n * 2.1) * 7}),
				piece('N', true, [p[0], y, p[2]], {face: hit ? 'smug' : 'happy', s: 1.12, px: 700, flip: true, rot: hit ? 0 : Math.sin(f * 0.5) * 14 * (1 - q)}),
				...(hit ? [piece('P', false, [p[0] + e * 0.1, TOP + Math.max(0, e * 0.24 - e * e * 0.012), p[2] + e * 0.05], {face: 'dead', rot: e * 24}), puff(0, lin(f, land, land + 16), [p[0], TOP + 0.3, p[2] + 0.4], 1.7)] : [piece('P', false, p, {face: 'scared'})]),
				...lay(ofColor(GAMBIT, false), ['f7', 'f6', 'h6'], () => ({face: hit ? 'scared' : 'n', look: 0})), ...crowd(f, 'shock'), ...sky(f, 'night', false),
			],
		};
	}},
	{id: '07 El rey duda', s: 11.46, go: (f, d) => ({
		cam: cam(f, [[0, [1.3, 1.5, 0.3], [0.5, 1.6, -3.85], 40, -4], [d, [1.0, 1.4, -0.1], [0.5, 1.65, -3.85], 38, 1]]), env: 'night', blur: 12, focus: sq('e8', 1.2), spots: [{at: [0.55, -3.85], r: 1.3, c: [0.9, 0.8, 0.5]}],
		cards: [
			piece('K', false, sq('e8'), {face: 'scared', look: f % 16 < 8 ? 1 : 0, s: 1.05, px: 900, rot: Math.sin(f * 0.6) * 3}), piece('N', true, [1.42, TOP, -2.75], {face: 'smug', px: 800, flip: true}),
			...[0, 1, 2].map((i) => glyph('?', [0.05 + i * 0.5 - (i === 1 ? 0.05 : 0), 2.35 + (i === 1 ? 0.3 : 0) + Math.sin(f * 0.2 + i) * 0.06, -4.1], 0.8 * pop(f, 2 + i * 4), ['#ffd23f', '#ff5a4f', '#4fd2ff'][i], {rot: -14 + i * 14})),
			...lay(ofColor(GAMBIT, false), ['f7', 'e8', 'e7', 'f6', 'd8', 'f8', 'h6', 'c6'], () => ({face: 'scared'})), ...crowd(f, 'watch'), ...sky(f, 'night', false),
		],
	})},
	{id: '08 Rey al descubierto', s: 12.25, go: (f, d, at) => {
		const wall = ['c6', 'd6', 'e6', 'f6', 'g6', 'c7', 'd7', 'f7', 'g7'], t = at(12.66), bare = at(13.7);
		return {
			cam: cam(f, [[0, [-2.4, 1.5, 2.6], [0.1, 0.9, -3.0], 46, 5], [bare, [0.7, 2.9, 2.0], [0.4, 0.75, -3.2], 44, -2], [d + 4, [1.4, 2.2, 1.4], [0.5, 0.95, -3.4], 41, 3]], wall.reduce((s, _, i) => s + kicks(f, [t + 5 + i * 3, 0.35]), 0)), env: 'night', env2: ['dark', ss(f, t, bare) * 0.55], blur: 7, focus: [0.5, 1.1, -3.7],
			spots: [{at: [0.55, -3.7], r: 1.15 , c: mix3([0, 0, 0], [0.95, 0.85, 0.6], ss(f, bare - 8, bare)), cone: f > bare - 8, from: [0.55, 9, -5]}],
			cards: [
				piece('K', false, [0.55, TOP, -3.7], {face: 'scared', s: 1.1, px: 900, leg: Math.sin(f * 0.9) * 0.6, look: f % 14 < 7 ? 1 : 0}),
				...wall.map((s, i) => { const p = sq(s), k = ss(f, t + i * 3, t + 7 + i * 3), side = p[0] < 0.4 ? -1 : 1; return piece('P', false, [p[0] + side * k * 0.7, TOP + Math.sin(k * 3.14) * 0.5, p[2] + k * 0.2], {face: k > 0.3 ? 'dead' : 'scared', rot: side * k * 92, px: 420}); }),
				...crowd(f, 'shock'), ...sky(f, 'night', false),
			],
		};
	}},
	{id: '09 Gotham en su estudio', s: 14.68, go: (f, d) => ({
		studio: true, cam: cam(f, [[0, [299.1, 1.9, 4.6], [300.1, 1.95, -0.6], 46, 3], [d, [299.6, 1.8, 3.5], [300.0, 1.9, -0.6], 44, -2]]), env: 'studio', blur: 9, focus: [299.8, 1.8, -0.5],
		cards: [
			person('gotham', GOTHAM, [299.85, 0.3, -0.5], {armN: [-30 + nz(f / 7, 3) * 22, 96], armF: [34 + nz(f / 6, 8) * 26, -92 + nz(f / 9, 1) * 20], tilt: nz(f / 10, 5) * 5}, 'focus', {view: 'front', talking: true, h: 2.6, px: 1300, seed: 7}),
			art('screen', null, [301.05, 3.3, -4.76], 1.7, [0, 0, 20, 10], {k: 'screenBoard', draw: (g) => { for (let i = 0; i < 32; i++) { g.fillStyle = ((i % 8) + Math.floor(i / 8)) % 2 ? '#6f4fc4' : '#fbe9c4'; g.fillRect((i % 8) * 64, Math.floor(i / 8) * 64, 64, 64); } }, size: [512, 256], yaw: 0, glow: 0.8, noShadow: true}),
			...([['K', 'e8'], ['Q', 'd8'], ['R', 'a8'], ['R', 'h8'], ['B', 'f8'], ['B', 'c8'], ['P', 'g7'], ['P', 'b7'], ['P', 'c6'], ['N', 'f6'], ['P', 'e7']] as [Kind, string][]).map(([k, s], i) => piece(k, false, [299.35 + 0.21 + (s.charCodeAt(0) - 97) * 0.425 + Math.sin(f * 1.9 + i * 2) * 0.03, 2.48 + (Number(s[1]) - 5) * 0.425, -4.7], {s: 0.3, face: 'scared', yaw: 0, noShadow: true, glow: 0.5, px: 300})),
			piece('N', true, [299.35 + 0.21 + 5 * 0.425, 2.48 + 2 * 0.425, -4.66], {s: 0.36, face: 'evil', yaw: 0, noShadow: true, glow: 0.6, px: 300, flip: true}),
		],
	})},
	{id: '10 Pesadilla para las negras', s: 16.96, go: (f, d, at) => {
		const g = ss(f, 0, at(17.6)), st = Math.max(0, Math.sin(f * 0.42)) * 0.25;
		return {
			cam: cam(f, [[0, [-0.8, 0.9, 7.0], [0.1, 1.9, -2], 54, 5], [d, [0.5, 1.0, 5.6], [0, 2.5, -2], 54, -4]], kicks(f, [at(17.6), 1.4], [at(18.24), 0.9], [at(18.78), 0.9])), env: 'red', blur: 0,
			spots: [{at: [0, -3], r: 3.5, c: [0.5, 0.1, 0.1]}],
			cards: [
				piece('N', true, [0.2, mix(-4, -0.1, g) + st, -5.2], {face: 'evil', s: 5.1, px: 1500, flip: true, rot: Math.sin(f * 0.1) * 4, noShadow: true}),
				...(['K', 'Q', 'R', 'B', 'P', 'P', 'P', 'P', 'P', 'R', 'B'] as Kind[]).map((k, i) => piece(k, false, [[0, -0.95, 1.8, 0.95, -0.55, 0.5, -1.5, 1.4, -2.2, -1.9, 2.3][i] + Math.sin(f * 1.8 + i * 1.7) * 0.03, TOP + Math.abs(Math.sin(f * 0.5 + i)) * 0.06, [0.2, 0.1, 0, 0.1, 1.05, 1.15, 1.0, 1.0, 0.8, -0.2, -0.3][i]], {face: 'scared', leg: f * 0.9 + i, look: i % 2, px: 520})),
				...sky(f, 'red', false), ...crowd(f, 'shock'),
			],
		};
	}},
	{id: '11 Trece de diciembre', s: 19.62, go: (f, d, at) => {
		const pages = [11, 12], t0 = at(19.9);
		return {
			cam: cam(f, [[0, [0.7, 1.6, 10.6], [0, 1.75, 2.2], 46, 3], [d, [-0.3, 1.7, 8.9], [0, 1.75, 2.2], 44, -2]], kicks(f, [t0 + 10, 0.6])), env: 'day', blur: 6, focus: [0, 2, 2.2],
			cards: [
				person('witty', WITTY, [-1.3, 0, 2.2], {armN: [-20, 20], armF: [100, 30], handF: 'open', tilt: 5}, 'smile', {view: 'q', px: 800, seed: 2}),
				person('gotham', GOTHAM, [1.3, 0, 2.2], {armN: [-20, 20], armF: [100, 30], tilt: -4}, 'focus', {view: 'q', facing: -1, px: 800, seed: 7}),
				calendar(13, [0, 1.75, 2.5], 1.9, {rot: Math.sin(f * 0.13) * 1.5, thick: 0.12}),
				...pages.map((p, i) => { const a = t0 - 4 + (1 - i) * 7, k = Math.max(0, f - a); return calendar(p, [k * 0.09 * (i ? 1 : -1), 1.75 + k * 0.07 - k * k * 0.0035, 2.62 + (1 - i) * 0 + i * 0.06 + k * 0.2], 1.9, {rot: k * 6 * (i ? 1 : -1), rx: -k * 9, noShadow: true}); }).filter((_, i) => f < t0 + 20 + i),
				...crowd(f, 'cheer'), ...sky(f, 'day'),
			],
		};
	}},
	{id: '12 Primera partida', s: 21.1, go: (f, d) => ({
		cam: cam(f, [[0, [3.0, 5.9, 8.5], [0.1, 1.2, -1.5], 54, -3], [d + 6, [1.6, 4.5, 8.6], [0, 1.8, -3], 52, 2]]), env: 'day', score: score('0', '0', 'PARTIDA 1'),
		cards: [
			person('gotham', GOTHAM, [0, 0, -6.2], {armN: [-40, 110], armF: [40, -110]}, 'focus', {view: 'front', h: 3.2, px: 700, seed: 7}),
			...lay(START), ...crowd(f, 'cheer'), ...sky(f, 'day'),
		],
	})},
	{id: '13 Gotham lleva negras', s: 22.4, go: (f, d, at) => {
		const y = 180 * (1 - ss(f, 0, at(23.4))), r = (y * Math.PI) / 180;
		return {
			cam: cam(f, [[0, [-1.5, 3.2, -10.6], [0, 1.1, -1.5], 48, 3], [d, [-1.0, 2.8, -10.0], [0.1, 1.05, -2.4], 46, -2]], kicks(f, [at(23.4), 0.7])), env: 'day', boardYaw: y,
			cards: [
				person('gothamB', GOTHAM, [0.15, 0, -6.5], {armN: [-60 - y * 0.2, 30], armF: [60 + y * 0.2, -30]}, 'focus', {view: 'back', px: 900, seed: 7}),
				person('witty', WITTY, [0, 0, 6.4], {armN: [-30, 90], armF: [30, -90]}, 'smile', {view: 'front', h: 3.4, px: 700, seed: 2}),
				...lay(START).map((c) => ({...c, at: [c.at[0] * Math.cos(r) + c.at[2] * Math.sin(r), c.at[1] + Math.sin(r) * 0.25, -c.at[0] * Math.sin(r) + c.at[2] * Math.cos(r)] as P3})), ...crowd(f, 'watch'), ...sky(f, 'day'),
			],
		};
	}},
	{id: '14 Witty empuja el caballo', s: 23.98, go: (f, d, at) => {
		const land = at(25.2), t = ss(f, 0, land), z = mix(0.9, -2.75, t), P = {f: 0.5};
		return {
			cam: cam(f, [[0, [7.9, 1.75, 1.4], [1.2, 1.15, 1.2], 42, 2], [land, [6.9, 1.55, -1.5], [1.4, 1.1, -1.9], 42, -2]], kicks(f, [land, 1.1])), env: 'day', blur: 7, focus: [1.6, 1, z],
			cards: [
				piece('N', true, [1.65, TOP + Math.abs(Math.sin(f * 0.42)) * 0.05, z], {face: f >= land ? 'happy' : 'n', px: 700, flip: true, rot: 3}),
				person('witty', WITTY, [1.62, TOP, z + 1.42], {...walk(f, P.f), armN: [78, 8], armF: [84, 8], lean: 17}, 'grin', {view: 'side', px: 1000, seed: 2}),
				...(f < land ? [piece('P', false, sq('f7'), {face: 'scared', rot: 0})] : [piece('P', false, [1.65, TOP + 0.1 + (f - land) * 0.2 - (f - land) ** 2 * 0.012, -2.9 - (f - land) * 0.14], {face: 'dead', rot: (f - land) * 26}), puff(2, lin(f, land, land + 14), [1.8, 0.6, -3.2], 1.2)]),
				piece('K', false, sq('e8'), {face: 'scared', px: 520}), piece('P', false, sq('e7'), {face: 'scared'}), piece('Q', false, sq('d8'), {face: 'scared'}),
				...[1, 2, 3].map((i) => puff(i, (f * 0.06 + i * 0.33) % 1, [1.6, TOP + 0.15, z + 2.1 + ((f * 0.06 + i * 0.33) % 1) * 1.2], 0.6)),
				...crowd(f, 'cheer', [-1]), ...sky(f, 'day'),
			],
		};
	}},
	{id: '15 El rey se lo come', s: 25.6, go: (f, d, at) => {
		const bite = at(26.82), k = ss(f, 2, bite - 6), open = f >= bite - 16 && f < bite, p = sq('f7'), kp: P3 = [mix(-0.5, 0.62, k), TOP, mix(-3.85, -2.8, k)], c = f - bite;
		return {
			cam: cam(f, [[0, [1.3, 1.5, 2.3], [0.6, 1.15, -3], 42, -3], [bite, [1.2, 1.3, 1.1], [1.0, 1.15, -2.8], 40, 2], [d + 6, [0.9, 1.45, 2.4], [0.95, 1.3, -2.8], 40, 4]], kicks(f, [bite, 2])), env: 'gold', blur: 8, focus: [1, 1.1, -2.8],
			flash: c >= 0 && c < 2 ? 0.4 : 0,
			cards: [
				piece('K', false, [c >= 0 ? 0.9 : kp[0], TOP, kp[2]], {face: open ? 'eat' : c >= 0 ? (c % 8 < 4 ? 'eat' : 'happy') : 'n', s: 1.25 * (c >= 0 && c < 6 ? 1.12 : 1), px: 950, leg: c >= 0 ? 0 : f * 0.7, rot: open ? 14 : 0, look: 1}),
				...(c < 0 ? [piece('N', true, [p[0] + (open ? Math.sin(f * 2.4) * 0.03 : 0), TOP, p[2]], {face: open ? 'scared' : 'smug', px: 800, flip: true})]
					: [burst(2, [1.1, 1.45, -3.0], 2.6 * pop(f, bite, 6) * (1 - ss(f, bite + 12, bite + 22)), '#ff5a4f'), ...[0, 1, 2, 3, 4].map((i) => art(`bit${i}`, null, [1.2 + Math.cos(i * 1.3) * c * 0.06, 1.5 + c * 0.09 - c * c * 0.006 + i * 0.05, -2.6 + Math.sin(i * 1.3) * c * 0.05], 0.24, [0, 0, 10, 10], {draw: (g) => { g.fillStyle = i % 2 ? '#fff3d6' : '#ff7a3c'; g.beginPath(); g.moveTo(8, 20); g.lineTo(110, 6); g.lineTo(120, 90); g.lineTo(40, 122); g.fill(); }, size: [128, 128], rot: c * (20 + i * 9)}))]),
				...lay(ofColor(GAMBIT, false), ['f7', 'e8', 'e7', 'f6', 'c6', 'h6'], () => ({face: 'happy'})), ...crowd(f, 'cheer'), ...sky(f, 'gold'),
			],
		};
	}},
	{id: '16 El peón avanza', s: 27.27, go: (f, d, at) => {
		const a = at(27.5), b = at(28.0), t = ss(f, a, b), z = mix(-1.65, -0.55, t);
		return {
			cam: cam(f, [[0, [-0.8, 1.35, 3.6], [-1.6, 0.95, -1.6], 40, -4], [d, [-1.0, 1.05, 3.1], [-1.6, 0.95, -0.8], 38, 2]], kicks(f, [b, 1])), env: 'gold', blur: 10, focus: [-1.65, 0.9, z],
			squares: [{sq: 'c5', c: '#ffd23f', o: 0.85 * lin(f, 0, 5)}],
			cards: [
				piece('P', false, [-1.65, TOP + Math.sin(t * Math.PI) * 0.35, z], {face: 'smug', s: 1.2, px: 900, leg: t > 0 && t < 1 ? t * 9 : 0, arms: true}),
				...(f >= b ? [puff(1, lin(f, b, b + 14), [-1.65, TOP + 0.1, -0.35], 1.1)] : []),
				piece('K', false, sq('f7'), {face: 'happy'}),
				...lay(ofColor(GAMBIT, false), ['f7', 'e8', 'c6'], () => ({face: 'happy'})), ...crowd(f, 'cheer'), ...sky(f, 'gold'),
			],
		};
	}},
	{id: '17 Gana Gotham', s: 28.32, go: (f, d) => ({
		cam: cam(f, [[0, [-0.9, 0.7, -2.3], [0, 1.55, -6], 48, -5], [d, [0.7, 0.9, -2.6], [0, 1.5, -6], 44, 4]], kicks(f, [2, 1.2])), env: 'gold', blur: 6, focus: [0, 1.4, -6], score: score('1', '0', 'PARTIDA 1', 'GANA GOTHAM'),
		cards: [
			burst(1, [0, 1.5, -6.8], 4 * pop(f, 0, 7), '#ffd23f', {rot: f * 1.5}),
			person('gotham', GOTHAM, [0, hop(f, 0.34) * 0.45, -6], {...cheer(f), legN: [-18, -10 - hop(f, 0.34) * 40], legF: [18, 10 + hop(f, 0.34) * 40]}, 'grin', {view: 'front', px: 1200, seed: 7}),
			piece('K', true, [1.0, TOP, -4.1], {face: 'dead', rot: ss(f, 0, 10) * 86, px: 600, foot: 0.2}), ...crowd(f, 'cheer'), ...sky(f, 'gold'),
		], confetti: {f: f + 3, at: [0, 0.6, -5.4], seed: 9},
	})},
	{id: '18 ¿Suerte?', s: 29.2, go: (f, d) => ({
		cam: cam(f, [[0, [0.4, 1.0, 4.4], [0, 3.0, 0], 50, 5], [d, [-0.3, 1.2, 4.0], [0, 2.75, 0], 48, -4]]), env: 'day', blur: 5, focus: [0, 2.8, 0], coin: {at: [0, 2.75 + Math.sin(lin(f, 0, d) * Math.PI) * 0.65, 0], spin: f * 0.42, r: 0.92},
		cards: [
			...[0, 1, 2, 3, 4, 5].map((i) => burst(i, [Math.cos(i * 1.05 + f * 0.05) * 1.35, 3 + Math.sin(i * 1.05 + f * 0.05) * 1.5, -0.6], 0.45 + 0.12 * Math.sin(f * 0.5 + i), i % 2 ? '#fff6dc' : '#ffd23f')),
			piece('P', false, [-1.0, TOP, 0.6], {face: 'smug', arms: true, px: 600}), piece('N', true, [1.05, TOP, 0.7], {face: 'scared', px: 600, look: 0}), ...sky(f, 'day'), ...crowd(f, 'watch'),
		],
	})},
	{id: '19 El gambito tres veces más', s: 30.15, go: (f, d, at) => {
		const T = [at(31.6), at(32.1), at(32.46)], X = [-0.85, 0.35, 1.5], u = f < T[0] ? X[0] : f < T[1] ? mix(X[0], X[1], ss(f, T[0], T[1] - 4)) : mix(X[1], X[2], ss(f, T[1], T[2] - 3));
		return {
			cam: cam(f, [[0, [1.4, 1.4, 6.6], [0, 3.0, -1.5], 52, -4], [T[0], [0.6, 1.6, 5.6], [0, 2.5, -1.5], 50, 2], [d, [-0.3, 1.7, 5.2], [0, 2.0, -1.5], 48, -2]], kicks(f, [T[0], 1.6], [T[1], 1.8], [T[2], 2.2])), env: 'night', blur: 0,
			ufo: {at: [u, 5.4 + Math.sin(f * 0.15) * 0.12, -1.6], beam: 0.6, tilt: f > T[0] && f < T[2] ? -9 : 3}, spots: X.map((x, i) => ({at: [x, -1.5] as [number, number], r: 0.95, c: (f >= T[i] - 6 ? [0.14, 0.5, 0.24] : [0.04, 0.14, 0.07]) as P3})),
			cards: [
				...X.flatMap((x, i) => { const y = f < T[i] - 9 ? 99 : drop(f, T[i] - 9, T[i], 4.2); return y > 50 ? [] : [piece('N', true, [x, TOP + y, -1.5], {face: f > T[2] + 6 ? 'smug' : 'happy', s: 1.15, px: 700, flip: true}), ...(f >= T[i] ? [puff(i, lin(f, T[i], T[i] + 15), [x, TOP + 0.15, -1.1], 1.4), sign(String(i + 2), [x, 3.0, -1.7], 0.85 * pop(f, T[i], 7), {round: true, bg: ['#ffd23f', '#ff8a2a', '#ff4f4a'][i]})] : [])]; }),
				person('wittyT', WITTY, [-1.15, TOP, 1.9], {armN: [40, 60], armF: [150, 5], handF: 'point', tilt: -6}, 'grin', {view: 'q', px: 800, seed: 2}),
				...crowd(f, 'cheer'), ...sky(f, 'night', false), ...lay(ofColor(GAMBIT, false).filter((p) => 'RQKB'.includes(p[0])), [], () => ({face: 'scared'})),
			],
		};
	}},
	{id: '20 Mismo peón', s: 33.02, go: (f, d) => ({
		cam: cam(f, [[0, [1.0, 1.4, 5.2], [0, 1.0, 0.6], 44, 4], [d, [-0.5, 1.05, 4.4], [0, 1.05, 0.6], 42, -3]], kicks(f, [4, 0.7])), env: 'gold', blur: 13, focus: [0, 0.9, 0.7],
		cards: [
			piece('P', false, [0, TOP, 0.7], {face: 'smug', arms: true, s: 1.35, px: 1000, rot: Math.sin(f * 0.16) * 2}),
			...[-1.0, 0.25, 1.05].map((x, i) => piece('N', true, [x, TOP + (i % 2) * 0.75, -0.6 - (i % 2) * 0.5], {face: 'dead', rot: [-62, 14, 70][i], px: 600, flip: i !== 2})), ...crowd(f, 'shock'), ...sky(f, 'gold'),
		],
	})},
	{id: '21 Cero victorias', s: 34.14, go: (f, d) => ({
		cam: cam(f, [[0, [-1.4, 1.2, -4.6], [0, 4.6, -15], 54, 4], [d, [-0.7, 1.3, -5.2], [0.1, 4.7, -15], 52, -2]], kicks(f, [3, 1.2])), env: 'gold', score: score('3', '0', 'CON EL GAMBITO', 'VICTORIAS', f < 6 ? (3 - f / 2) : 0),
		cards: [
			person('wittyB', WITTY, [-0.75, 0, -10.6], {armN: [-160, 128 + nz(f / 5, 1) * 6], armF: [160, -128 + nz(f / 5, 6) * 6], tilt: Math.sin(f * 0.4) * 5}, 'sad', {view: 'back', px: 900, seed: 2}),
			...crowd(f, 'shock'), ...sky(f, 'gold'),
		],
	})},
	{id: '22 Catorce a uno', s: 35.4, go: (f, d, at) => {
		const t = at(37.0), n = Math.min(14, Math.floor(ss(f, 3, t) * 14.99)), one = f >= at(37.96) ? '1' : '0';
		return {
			cam: cam(f, [[0, [2.6, 1.6, -5.6], [0, 1.9, -13], 50, -4], [t, [0.6, 3.0, -4.6], [0, 4.8, -15], 54, 2], [d + 5, [-0.3, 3.4, -4.8], [0, 5.0, -15], 53, -1]], kicks(f, [t, 1.6], [at(37.96), 0.9])), env: 'day', blur: 0,
			score: score(String(n), one, 'TRAS 15 PARTIDAS', 'BLITZ Y BULLET', f < t && n > 0 ? Math.sin(f * 2) * 0.4 : 0),
			cards: [
				person('gotham', GOTHAM, [-1.3, hop(f, 0.36) * 0.4, -11.2], cheer(f), 'grin', {view: 'front', px: 700, seed: 7}),
				person('witty', WITTY, [1.4, 0, -11.2], {armN: [-20, 128], armF: [20, -128], tilt: 8}, 'sad', {view: 'front', px: 700, seed: 2}),
				...crowd(f, 'cheer'), ...sky(f, 'day'),
			], confetti: f >= t ? {f: f - t + 1, at: [-2.2, 2.4, -11], seed: 6} : undefined,
		};
	}},
	{id: '23 Se apagan las luces', s: 38.34, go: (f, d) => ({
		cam: cam(f, [[0, [0.9, 2.1, 1.3], [0, 1.2, 5.8], 48, 0], [d, [0.35, 1.7, 2.1], [0, 1.25, 5.8], 44, -3]], kicks(f, [2, 0.8], [11, 0.6])), env: f < 2 ? 'day' : 'dark', blur: 6, focus: [0, 1.3, 5.8],
		spots: f >= 11 ? [{at: [0, 5.8], r: 1.35, c: [1.25, 1.15, 0.9], cone: true, from: [0.4, 10, 7.6]}] : [], score: score('14', '1', 'TRAS 15 PARTIDAS'),
		cards: [
			person('witty', WITTY, [0, 0, 5.8], {armN: [-6, 6], armF: [6, -6], tilt: 12, lean: 0, eye: [0.2, f > 22 ? -0.4 : 0.9]}, 'sad', {view: 'front', px: 1200, seed: 2}),
			piece('K', true, [-0.95, 0, 5.2], {face: 'dead', rot: 84, foot: 0.2, px: 600}), ...crowd(f, 'watch'), ...sky(f, 'dark', false),
		],
	})},
	{id: '24 Dos jugadas legales', s: 39.48, go: (f, d, at) => {
		const two = at(41.6), leg = at(42.36), q = sq('b6'), hopq = f > two ? Math.sin(f * 0.22) * 0.18 : 0;
		return {
			cam: cam(f, [[0, [2.0, 1.55, -0.7], [0.5, 1.15, -4], 42, -4], [at(40.5), [1.6, 2.2, 0.1], [0.4, 1.05, -4], 44, 2], [two, [-0.8, 8.3, 5.6], [-1.15, 0.2, -2.2], 48, 0], [d, [-1.2, 7.8, 5.2], [-1.3, 0.2, -2.1], 47, -2]], kicks(f, [0, 1.4], [two, 0.9], [leg, 0.6])),
			env: 'night', env2: ['day', 0.35], blur: f < two - 14 ? 9 : 0, focus: sq('e8', 1.1), flash: f < 3 ? 0.6 - f * 0.2 : 0,
			spots: [{at: [0.55, -3.85], r: 1.5, c: mix3([1.0, 0.9, 0.6], [0.5, 0.45, 0.3], ss(f, two - 10, two))}, {at: [-2.2, -1.4], r: 1.9, c: mix3([0, 0, 0], [0.75, 0.7, 0.5], ss(f, two - 6, two))}],
			squares: f >= two ? [{sq: 'c6', c: '#3dff8f', o: 0.95 * pop(f, two, 6)}, {sq: 'b5', c: '#3dff8f', o: 0.95 * pop(f, two + 9, 6)}] : [],
			arrow: [{from: 'b6', to: 'c6', c: '#ffd23f', grow: lin(f, leg - 12, leg - 4)}, {from: 'b6', to: 'b5', c: '#ffd23f', grow: lin(f, leg - 4, leg + 4)}],
			cards: [
				...lay(FINAL, ['b6', 'e8'], (_k, w) => ({face: w ? 'smug' : 'scared', tilt: 0.55})),
				piece('Q', false, [q[0], q[1] + Math.abs(hopq) * 0.5, q[2]], {face: 'scared', look: hopq > 0 ? 1 : 0, tilt: 0.55, px: 600, rot: hopq * 40}),
				piece('K', false, sq('e8'), {face: 'scared', px: 900, tilt: 0.4, look: f % 18 < 9 ? 1 : 0, rot: Math.sin(f * 0.7) * 3}),
				...crowd(f, 'shock'), ...sky(f, 'night', false),
			],
		};
	}},
	{id: '25 Casi treinta segundos', s: 43.12, go: (f, d, at) => {
		const t = lin(f, 2, at(45.1)) * 0.955, tick = Math.floor(t * 60) / 60;
		return {
			cam: cam(f, [[0, [-0.9, 1.35, 0.3], [0, 1.25, -5.5], 44, -3], [d, [0.3, 1.25, -0.4], [0, 1.25, -5.5], 40, 3]], kicks(f, [at(45.1), 0.5])), env: 'gold', env2: ['red', ss(f, 20, d) * 0.6], blur: 6, focus: [0, 1.5, -5.6],
			clock: {at: [0, TOP + 0.06, -3.95], s: 0.3, l: 0.3, r: tick / 2, yaw: 0, press: 1},
			cards: [
				person('gotham', GOTHAM, [0, 0.1, -5.7], {armN: [-14, 8], armF: [16, 142], handF: 'fist', tilt: 7, eye: [f % 24 < 12 ? -0.8 : 0.5, 0.5]}, 'tense', {view: 'front', px: 1300, seed: 7}),
				...[0, 1, 2].map((i) => { const u = (f * 0.035 + i * 0.33) % 1; return art('sweat', null, [-0.4 + i * 0.4, 2.0 - u * 0.6, -5.5], 0.17 * (1 - u * 0.5), [0, 0, 10, 10], {draw: (g) => { g.fillStyle = '#fff8ec'; g.beginPath(); g.moveTo(64, 2); g.quadraticCurveTo(122, 84, 64, 124); g.quadraticCurveTo(6, 84, 64, 2); g.fill(); g.fillStyle = '#4fc3ff'; g.beginPath(); g.moveTo(64, 26); g.quadraticCurveTo(104, 84, 64, 110); g.quadraticCurveTo(24, 84, 64, 26); g.fill(); }, size: [128, 128], glow: 0.7, noShadow: true}); }),
				...crowd(f, 'watch'), ...sky(f, 'gold'),
			],
		};
	}},
	{id: '26 Las dos acaban en mate', s: 45.46, go: (f, d, at) => {
		const a = at(45.84), m = at(46.9), fall = ss(f, m - 3, m + 6);
		return {
			cam: cam(f, [[0, [-1.2, 7.4, 4.9], [-1.2, 0.2, -2.1], 47, 3], [a + 12, [-1.1, 7.0, 4.6], [-1.1, 0.2, -2.1], 47, 1], [m, [0.7, 2.7, 2.0], [0.75, 0.9, -3.7], 42, -4], [d + 4, [1.2, 2.2, 1.6], [1.15, 0.75, -3.7], 40, -6]], kicks(f, [a, 1.1], [a + 7, 1.1], [m, 2.4])), env: 'night', env2: ['red', ss(f, a - 3, a + 3) * 0.7], blur: 0,
			flash: f >= m && f < m + 3 ? 0.5 - (f - m) * 0.16 : 0, flashC: '#ff2a4a',
			squares: [{sq: 'c6', c: f >= a ? '#ff2038' : '#3dff8f'}, {sq: 'b5', c: f >= a + 7 ? '#ff2038' : '#3dff8f'}],
			cards: [
				...lay(FINAL, ['e8', 'e6', 'd5'], (k, w) => ({face: w ? 'evil' : k === 'Q' ? 'dead' : 'scared', tilt: 0.45})),
				...[['c6', a], ['b5', a + 7]].map(([s, t]) => glyph('X', [sq(s as string)[0], TOP + 0.55, sq(s as string)[2]], 1.05 * pop(f, t as number, 6), '#ff2038', {tilt: 0.6})),
				piece('K', false, sq('e8'), {face: fall > 0.3 ? 'dead' : 'scared', rot: fall * 88, px: 900, foot: 0.19, tilt: 0.3}), ...(f > m + 3 ? [puff(1, lin(f, m + 3, m + 18), [1.4, 0.6, -3.7], 1.3, '#ffb0a0')] : []),
				...crowd(f, 'shock'), ...sky(f, 'red', false),
			],
		};
	}},
	{id: '27 ¿Remontada?', s: 47.5, go: (f, d) => ({
		cam: cam(f, [[0, [0.7, 0.9, 2.9], [0, 0.9, 5.8], 44, 4], [d, [0.3, 1.2, 3.3], [0, 1.6, 5.8], 42, -2]]), env: 'dark', env2: ['gold', ss(f, 2, d * 0.8)], blur: 10, focus: [0, 1.4, 5.8],
		cards: [person('witty', WITTY, [0, mix(-0.95, 0, ss(f, 0, 20)), 5.8], {armN: [-30, 100], armF: [30, -100], handN: 'fist', handF: 'fist', tilt: 0}, f < 9 ? 'sad' : 'focus', {view: 'front', px: 1300, seed: 2}), ...crowd(f, 'watch'), ...sky(f, 'gold')],
	})},
	{id: '28 Witty gana otra', s: 48.56, go: (f, d) => ({
		cam: cam(f, [[0, [-1.0, 0.65, 1.5], [0, 1.7, 5.8], 50, -5], [d, [0.8, 0.8, 2.0], [0, 1.7, 5.8], 46, 4]], kicks(f, [1, 1.1])), env: 'gold', blur: 6, focus: [0, 1.5, 5.8],
		cards: [
			burst(3, [0, 1.6, 6.7], 4 * pop(f, 0, 7), '#7bdc4a', {rot: f * 1.5}), person('witty', WITTY, [0, hop(f, 0.34) * 0.8, 5.8], {...cheer(f), legN: [-20 - hop(f, 0.34) * 14, -hop(f, 0.34) * 60], legF: [20 + hop(f, 0.34) * 14, hop(f, 0.34) * 60]}, 'grin', {view: 'front', px: 1200, seed: 2}),
			...crowd(f, 'cheer'), ...sky(f, 'gold'),
		], confetti: {f: f + 2, at: [0, 0.6, 5.2], seed: 12},
	})},
	{id: '29 Ya es tarde', s: 49.92, go: (f, d) => {
		const v = ss(f, 0, d * 0.7);
		return {
			cam: cam(f, [[0, [1.5, 1.3, -4.6], [0, 4.4, -15], 54, -3], [d, [0.8, 1.2, -5.2], [0, 4.7, -15], 52, 2]]), env: 'gold', env2: ['night', ss(f, 0, d) * 0.75], score: score(String(15 + Math.floor(v * 3)), String(2 + Math.floor(v * 1.99)), 'RESULTADO', '22 PARTIDAS', v < 1 ? Math.sin(f * 1.7) * (1 - v) : 0),
			cards: [person('wittyB', WITTY, [0.75, 0, -10.4], {armN: [-6, 6], armF: [6, -6], tilt: -9}, 'sad', {view: 'back', px: 900, seed: 2}), ...crowd(f, 'watch'), ...sky(f, 'night')],
		};
	}},
	{id: '30 Dieciocho y medio a tres y medio', s: 51.2, go: (f, d, at) => {
		const a = at(52.12), b = at(53.1);
		return {
			cam: cam(f, [[0, [-1.4, 1.1, -5.4], [0, 3.7, -15], 58, 4], [b, [0.2, 2.2, -4.6], [0, 4.4, -15], 56, -1], [d, [0.3, 2.2, -4.4], [0, 4.1, -15], 55, 1]], kicks(f, [at(51.3), 0.9], [a, 1.4], [b, 1.2])), env: 'night', spots: [{at: [-0.7, -10.2], r: 1.4, c: [0.85, 0.7, 0.4], cone: true, from: [-3, 11, -13]}],
			score: score(f >= a ? '18½' : '18', f >= b ? '3½' : '3', 'RESULTADO FINAL', '22 PARTIDAS'),
			cards: [
				person('gotham', GOTHAM, [-0.7, hop(f, 0.25) * 0.15, -10.2], {armN: [-148, 18], armF: [148, -18], handN: 'open', handF: 'open'}, 'grin', {view: 'front', px: 900, seed: 7}), trophy([-0.7, 2.28 + hop(f, 0.25) * 0.15, -10.1], 1.15, {rot: Math.sin(f * 0.2) * 5}),
				person('witty', WITTY, [1.4, 0, -10.6], {armN: [4, 40], armF: [14, 40], tilt: 4}, 'calm', {view: 'q', facing: -1, px: 700, seed: 2}), ...crowd(f, 'cheer'), ...sky(f, 'night'),
			], confetti: {f: f + 4, at: [-0.4, 2.4, -9.4], seed: 3},
		};
	}},
	{id: '31 Cae en tu tablero', s: 53.72, go: (f, d, at) => {
		const land = at(55.7), a = 5, p = sq('f7'), u = cl((f - a) / (land - a)), y = f < a ? 8.5 : f < land ? TOP + 8.2 * (1 - u * u) : TOP + drop(f, a, land, 3);
		return {
			cam: cam(f, [[0, [1.0, 1.5, -8.6], [1.0, 5.2, 1.5], 54, 4], [a + 10, [1.1, 1.8, -8.4], [1.3, 3.7, 0], 52, -2], [land, [1.25, 2.1, -7.6], [1.5, 1.15, -1.5], 48, 2], [d + 5, [1.3, 1.9, -7.2], [1.55, 1.1, -1.8], 46, -1]], kicks(f, [land, 2.6])), env: 'day', blur: 0, flash: f === land ? 0.35 : 0,
			ufo: {at: [1.65, 8.9 + f * 0.05, -2.3], beam: lin(f, 0, 8) * (f < land ? 1 : 0.4), tilt: 5},
			cards: [
				piece('N', true, [p[0], y, p[2]], {face: f < land ? 'happy' : 'smug', s: 1.2, px: 900, rot: f < land ? (1 - u) * 200 * (f < a ? 0 : 1) + (f < a ? 200 : 0) : 0, foot: f < land ? mix(0.5, 0.18, u) : 30 / 165}),
				...(f >= land ? [puff(0, lin(f, land, land + 16), [1.0, 0.5, -2.9], 1.5), puff(1, lin(f, land, land + 16), [2.3, 0.5, -2.9], 1.5)] : []),
				...lay(ofColor(GAMBIT, false), ['f7', 'f8', 'e8', 'f6', 'g7', 'h6', 'h8'], () => ({face: 'none'})), ...lay(ofColor(GAMBIT, true)), person('witty', WITTY, [0.4, 0, 6], cheer(f), 'grin', {view: 'front', px: 600, seed: 2}), ...crowd(f, 'shock'), ...sky(f, 'day'),
			],
		};
	}},
	{id: '32 ¿Te lo comes?', s: 56.24, go: (f, d) => ({
		cam: cam(f, [[0, [1.3, 2.0, -7.2], [1.5, 1.15, -2.4], 46, -3], [d + 4, [1.4, 1.8, -6.6], [1.5, 1.2, -2.5], 42, 2]]), env: 'day', blur: 7, focus: [1.6, 1, -3],
		cards: [
			piece('N', true, sq('f7'), {face: f % 26 < 20 ? 'smug' : 'happy', s: 1.2, px: 900}), hand([1.05 + nz(f / 6, 2) * 0.05, mix(-0.5, 0.95, ss(f, 0, 14)) + Math.sin(f * 0.35) * 0.06, -3.95], 1.5, 0.35 + 0.35 * Math.sin(f * 0.3), {rot: -22 + Math.sin(f * 0.25) * 4}),
			glyph('?', [2.1, 2.35, -2.9], 0.9 * pop(f, 6), '#ff5a4f', {rot: 12}), ...lay(GAMBIT, ['f7', 'f8', 'e8', 'g7', 'e7', 'f6', 'h6', 'h8']), person('witty', WITTY, [0.4, 0, 6], {armN: [-40, 100], armF: [40, -100]}, 'grin', {view: 'front', px: 600, seed: 2}), ...crowd(f, 'watch'), ...sky(f, 'day'),
		],
	})},
	{id: '33 Sí o no', s: 57.4, go: (f, d, at) => {
		const y = at(57.94), n = at(58.66);
		return {
			cam: cam(f, [[0, [0.3, 1.6, 5.6], [0, 1.6, -0.6], 46, 2], [d, [-0.1, 1.6, 5.1], [0, 1.6, -0.6], 45, -2]], kicks(f, [y, 1.2], [n, 1.2])), env: 'gold', blur: 5, focus: [0, 1.6, -0.4],
			cards: [
				piece('N', true, [0, TOP, -0.4], {face: 'smug', s: 1.15, px: 900, look: f > n - 6 ? 1 : 0, rot: Math.sin(f * 0.15) * 3}),
				...(f >= y - 2 ? [sign('SÍ', [-0.68, 2.65, -0.3], 1.0 * pop(f, y - 2, 8), {bg: '#3fc94f', fg: '#fff8ec', rot: -8 + Math.sin(f * 0.2) * 2, fs: 0.95})] : []), ...(f >= n - 2 ? [sign('NO', [0.68, 2.65, -0.3], 1.0 * pop(f, n - 2, 8), {bg: '#ff4238', fg: '#fff8ec', rot: 8 + Math.sin(f * 0.2 + 1) * 2, fs: 0.95})] : []),
				person('witty', WITTY, [-1.3, TOP, -1.6], {armN: [20, 20], armF: [130, 20], handF: 'thumb'}, 'grin', {view: 'q', px: 700, seed: 2}), person('gotham', GOTHAM, [1.3, TOP, -1.6], {armN: [20, 20], armF: [130, 20], handF: 'point'}, 'smile', {view: 'q', facing: -1, px: 700, seed: 7}),
				...crowd(f, 'cheer'), ...sky(f, 'gold'),
			],
		};
	}},
	{id: '34 El caballo guiña', s: 59.08, go: (f, d, at) => {
		const w = at(60.4), t = ss(f, w + 6, d - 1);
		return {
			cam: cam(f, [[0, [0.2, 1.45, -0.85], [0.45, 1.05, 1.75], 44, 3], [w + 6, [0.35, 1.3, -0.4], [0.5, 1.05, 1.75], 42, -2], [d - 1, ...HOOK]], 0, 0), env: 'day', blur: 9, focus: [0.4, 1.4, mix(1.8, 2, t)],
			cards: [...hookSet(f - d, f >= w && f < w + 16 ? 'wink' : f >= w + 16 ? 'happy' : 'smug', t * 0.0), ...crowd(f, 'cheer'), ...sky(f, 'day')],
		};
	}},
];
export const starts = SHOTS.map((s) => Math.round(s.s * F));
export const specAt = (g: number): Spec & {id: string; cards: Paper[]} => {
	let i = SHOTS.length - 1;
	while (starts[i] > g) i--;
	const f = g - starts[i], d = (starts[i + 1] ?? TOTAL) - starts[i], at = (sec: number) => Math.round(sec * F) - starts[i];
	setBoil(g);
	const go = SHOTS[i].go;
	const spec = go(f, d, at);
	const t = g / F; // scoreboard in the background when a shot does not set it
	const score = spec.score ?? (t < 28 ? undefined : t < 34.2 ? {top: 'CON EL GAMBITO', l: t < 33 ? '1' : '3', r: '0', sub: 'VICTORIAS'} : t < 47.5 ? {top: 'PARTIDA 16', l: '14', r: '1', sub: 'BLITZ Y BULLET'} : {top: 'RESULTADO FINAL', l: '18½', r: '3½', sub: '22 PARTIDAS'});
	return {...spec, score, id: SHOTS[i].id, cards: spec.cards.filter((c) => c.h > 0.01) as Paper[], sunFrom: go(0, d, at).cam};
};
