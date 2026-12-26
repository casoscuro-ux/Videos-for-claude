// Video 13, Bobby Fischer. Times in seconds of the voice (subs13.json).
import {cloud, crowd, envelope, frontArm, overArm, label, mic, palm, sit, stand, trophy, walk, wreath} from './cards';
import type {P3, Piece, Spec} from './engine';
import {B0, Bd, boardProp, cam, film, fling, lin, mix, mix3, move, pieceOn, pop, setup, Shot, sq, SQ, ss, cl} from './film';
import {rnd} from '../kit/paper';
import {stackH} from './sets';

const CAFE: Bd = {at: [0, 0.735, 0], yaw: 180}, KID: Bd = {at: [0, 0.495, 0.1], yaw: 90, s: 0.074};
const HOOK: [P3, P3, number] = [[0.42, 1.52, 2.25], [0.02, 1.0, -0.4], 46];
const JETSUN: P3 = [0.25, 0.3, 1];
const hall: P3[] = [[-2.3, -0.73, 4.0], [-1.52, -0.73, 4.0], [-0.74, -0.73, 4.0], [0.04, -0.73, 4.0], [0.82, -0.73, 4.0], [1.6, -0.73, 4.0], [2.38, -0.73, 4.0], [-1.9, -0.73, 5.0], [-1.1, -0.73, 5.0], [-0.35, -0.73, 5.0], [0.43, -0.73, 5.0], [1.2, -0.73, 5.0], [2, -0.73, 5.0]];
const warm = (x: number, z: number, r = 2.6, k = 0.75): NonNullable<Spec['spots']>[number] => ({at: [x, z], r, c: [k, k * 0.82, k * 0.56], cone: true, from: [x * 0.4, 5.2, z + 1.6]});
const clockHands = (at: P3, f: number, run: 0 | 1) => Object.fromEntries([0, 1].flatMap((i) => { const x = at[0] + (i ? 0.075 : -0.075), t = i === run ? f : 0; return [[`hand#${i}m`, {at: [x, at[1] + 0.085, at[2] + 0.055] as P3, rz: -40 - t * 2.4}], [`hand#${i}h`, {at: [x, at[1] + 0.085, at[2] + 0.054] as P3, rz: 60 - t * 0.2, s: [1, 0.66, 1] as P3}]]; }));
const F72 = {fl_usa: {at: [-0.72, 0.7, -0.36] as P3}, fl_ussr: {at: [0.52, 0.7, -0.36] as P3}};
const boardOn = (b: Bd) => ({board: boardProp(b)});
const RK = 'RNBQKBNR', NEW = 'BRNKQRNB'; // a drawn back rank: bishops on opposite colours, king between the rooks

// Fischer at the cafe table; `x` 0..1 is the arm that sweeps the board from left to right
const hookMan = (f: number, eye: P3, x: number, h: number) => {
	const z = 0.02, k = (eye[2] - z) / (eye[2] + 0.78), S = [-0.155 + h * 0.09, 1.0 - h * 0.02].map((v, i) => eye[i] + (v - eye[i]) * k) as [number, number], H: [number, number] = [mix(-0.4, 0.5, x), 0.83 + 0.05 * Math.sin(Math.PI * x)];
	return [sit('fischerOld', [0, 0, -0.78], 0, HOOK[0], {mood: 'angry', px: 1300, pose: {armN: [14, 20], armF: frontArm(1, 44, -92), lean: h * 9, tilt: mix(-4, 5, h), eye: [mix(-0.3, 0.2, h), mix(0.6, 0.1, ss(f, 34, 44))]}}), overArm('sweep', '#33405f', '#eaae8f', S, H, z, 0.1)];
};

const shots: Shot[] = [
	// ---- hook: he sweeps the pieces off the board
	{id: 'hook', s: 0, go: (f, d) => {
		const c = cam(f, [[0, ...HOOK], [d, [0.3, 1.42, 1.72], [0.03, 1.05, -0.45], 44]], 0), h = ss(f, 17, 31);
		const pcs = setup(CAFE, 'start').map((p, i) => { const t0 = 17 + ((p.at[0] + 0.3) / 0.62) * 11 + rnd(i, 1) * 1.2; return fling(p, f - t0, [0.036 + 0.018 * rnd(i, 2) + 0.012, 0.045 + 0.022 * rnd(i, 3), 0.018 + 0.02 * rnd(i, 4)], 1.5 + rnd(i, 5)); });
		return {set: 'cafe', env: 'day', cam: c, pcs, props: boardOn(CAFE), cards: [...hookMan(f, c.p, lin(f, 15, 31), h)]};
	}},
	{id: 'dijo', s: 2.44, into: ['#ffc53d', '#3f6fd0', 1], go: (f, d) => {
		const c = cam(f, [[0, [0.55, 1.36, 2.5], [-0.6, 1.1, -0.1], 40], [d, [0.1, 1.3, 2.1], [-0.72, 1.12, -0.1], 40]], 0);
		return {set: 'jet', env: 'day', sun: JETSUN, cam: c, focus: [-0.95, 1.2, 0], blur: 6, cards: [sit('fischerOld', [-0.98, 0, -0.04], 90, [-0.45, 1.3, 1.75], {talking: true, mood: 'angry', px: 1500, act: 'lap', pose: {tilt: -3}}), mic([mix(-0.18, -0.42, ss(f, 0, 9)), 0.92, 0.3], 0.3, {rot: -28})]};
	}},
	{id: 'campeon', s: 4.0, into: ['#e8584f', '#ffc53d', -1], go: (f, d) => {
		const a = mix(-0.55, 0.28, ss(f, -20, d + 14)), c = {p: [Math.sin(a) * 6, mix(1.3, 1.8, ss(f, 0, d)), 1.0 + Math.cos(a) * 6.3] as P3, l: [0, 1.0, 1.0] as P3, fov: 37};
		return {set: 'stage72', env: 'stage', cam: c, spots: [warm(0, 1.3, 1.9, 0.95), warm(0, -1, 3, 0.4)], pcs: setup(B0, 'f72g6'), props: {...F72, ...boardOn(B0), clockA: {at: [0, 0.7, -0.42]}}, cards: [stand('fischer', [0, 0, 1.3], 0, [0, 1, 5], {mood: 'grin', px: 1300, pose: {armN: [-150 - 6 * Math.sin(f * 0.3), -14], armF: [22, -30], legN: [-5, 0], legF: [5, 0]}}), wreath([0.0, 0.92, 1.36], 0.8), ...crowd(f, hall, 'clap', 'back')]};
	}},
	// ---- childhood
	{id: 'seis', s: 6.42, into: ['#4fae9a', '#ffd98a', 1], go: (f, d) => {
		const c = cam(f, [[0, [1.3, 1.75, 4.1], [0, 0.85, 0], 46], [d, [0.25, 1.25, 3.7], [0, 0.8, 0], 44]], 0), t = lin(f, 24, 38);
		const pcs = [...setup(KID, 'start', ['e7']), move(KID, 'p', 'e7', 'e5', t, 0.09)];
		return {set: 'kidroom', env: 'room', cam: c, pcs, props: {...boardOn(KID), chessbox: {at: [-0.95, 0.02, 0.95], ry: 24, s: 0.7}, sheets: {at: [0.36, 0.462, 0.36], s: 0.6, ry: 20}}, cards: [
			sit('fischerKid', [-0.76, 0, 0.1], 90, [0.5, 1, 3], {h: 1.45, mood: t >= 1 ? 'grin' : 'focus', px: 1200, pose: {armN: [mix(52, 78, Math.sin(Math.PI * t)), mix(46, 6, Math.sin(Math.PI * t))], armF: [40, 60], lean: mix(8, 20, Math.sin(Math.PI * t)), eye: [0.6, 0.6]}}),
			sit('joan', [0.8, 0, 0.1], -90, [0.5, 1, 3], {h: 1.62, talking: t < 1, mood: 'smile', act: 'lap', pose: {eye: [0.6, 0.4], armN: [38, 70]}, card: {foot: 60 / 720 + 0.012}})]};
	}},
	{id: 'tienda', s: 8.4, go: (f, d) => {
		const c = cam(f, [[0, [0.7, 1.4, 8.4], [0.05, 1.95, 0], 50], [d, [0.35, 1.25, 4.3], [-0.05, 1.3, 0], 46]], 0), x = mix(1.7, 0.05, ss(f, -8, d - 6)), g = (1.7 - x);
		return {set: 'candy', env: 'day', cam: c, sun: [0.5, 1, 0.9], props: {chessbox: {at: [-0.7, 0.745, -0.36], s: 0.95}}, cards: [
			stand('fischerKid', [x, 0, 1.15], -90, [0.5, 1.2, 4], {h: 1.5, mood: 'grin', px: 1100, pose: {...walk(g, 1.5), armN: [70, 10]}}), stand('joan', [x + 0.72, 0, 1.0], -90, [0.5, 1.2, 4], {h: 1.72, mood: 'smile', pose: walk(g + 0.3, 1.72)})]};
	}},
	{id: 'vitrina', s: 9.8, go: (f, d) => {
		const c = cam(f, [[0, [-0.2, 1.3, -2.7], [-0.55, 1.15, 0.6], 46], [d, [-0.62, 1.22, -2.15], [-0.58, 1.13, 0.6], 44]], 0), near = ss(f, 0, 12);
		return {set: 'candy', env: 'day', cam: c, sun: [0.4, 1, -0.8], props: {chessbox: {at: [-0.72, 0.745, -0.3], ry: 180, s: 0.62}}, focus: [-0.7, 1.1, 0.3], blur: 3, cards: [stand('fischerKid', [-0.72, 0, mix(0.75, 0.32, near)], 180, [-0.7, 1.1, -2], {h: 1.62, mood: f > 9 ? 'grin' : 'shock', px: 1500, pose: {armN: [-42, 138], armF: [42, -138], eye: [0, 0.55]}}), stand('joan', [-0.05, 0, 0.75], 180, [-0.7, 1.1, -2], {h: 1.75, mood: 'smile'})]};
	}},
	// ---- Reykjavik 1972
	{id: 'match', s: 11.02, into: ['#3a3f9a', '#e8584f', -1], go: (f, d) => {
		const c = cam(f, [[0, [-2.4, 2.6, 5.2], [0, 1.0, 0], 46], [d, [-0.6, 1.6, 4.9], [0.05, 0.98, 0], 43]], 0), t = lin(f, 20, 34), up = Math.sin(Math.PI * cl(t));
		return {set: 'stage72', env: 'stage', cam: c, spots: [warm(0, 0, 2.5, 0.9)], pcs: [...setup(B0, 'f72g6', ['f6']), move(B0, 'R', 'f1', 'f6', t, 0.12)], props: {...F72, ...boardOn(B0), clockA: {at: [0, 0.7, -0.42]}, ...clockHands([0, 0.7, -0.42], f, 0)}, cards: [
			sit('spassky', [-0.98, 0, 0], 90, [-0.6, 1.5, 5], {act: 'think', mood: 'focus', px: 1100, pose: {lean: 8, eye: [0.6, 0.6]}}), sit('fischer', [0.98, 0, 0], -90, [-0.6, 1.5, 5], {mood: 'focus', px: 1100, pose: {armN: [mix(46, 84, up), mix(46, 4, up)], lean: mix(10, 26, up), eye: [0.6, 0.6]}}), stand('arbiter', [-2.5, 0, -1.7], 60, [-0.6, 1.5, 5], {act: 'cross'})]};
	}},
	{id: 'spassky', s: 12.76, go: (f, d) => {
		const c = cam(f, [[0, [1.35, 1.5, 0.75], [-0.9, 1.12, 0], 44], [d, [1.12, 1.42, 0.66], [-0.95, 1.15, 0], 38]], 0), clap = f > 16, u = Math.floor(f / 3) % 2;
		return {set: 'stage72', env: 'stage', cam: c, spots: [warm(-0.6, 0, 2.4, 0.95)], focus: [-0.95, 1.2, 0], blur: 4, pcs: setup(B0, 'f72g6'), props: {...F72, ...boardOn(B0)}, cards: [sit('spassky', [-0.98, 0, 0], 90, c.p, {mood: clap ? 'smile' : 'shock', px: 1500, act: clap ? 'clap' : 'table', pose: clap ? {armN: [-14, u ? 122 : 104], armF: [14, u ? -122 : -104]} : {tilt: -4}}), sit('fischer', [0.92, 0, 0.06], -90, [2.4, 1.5, 0.3], {px: 1200, act: 'table'})]};
	}},
	// ---- 1975: nobody comes
	{id: 'vacia', s: 14.24, into: ['#7a6ac0', '#e0464a', 1], go: (f, d) => {
		const c = cam(f, [[0, [0.35, 1.3, 7.6], [0, 1.35, 0], 46], [d, [0.1, 1.55, 4.2], [0.08, 1.05, 0], 46]], 0);
		return {set: 'sala75', env: 'room', cam: c, sun: [-0.5, 0.75, 0.9], pcs: setup(B0, 'start'), props: {...boardOn(B0), clockA: {at: [0, 0.7, -0.42]}, ...clockHands([0, 0.7, -0.42], f, 1)}, cards: [stand('arbiter', [-0.55, 0, -1.0], 40, [0, 1.5, 6], {act: 'lap', pose: {armN: [20, mix(100, 128, Math.max(0, Math.sin(f * 0.12)))], eye: [0.8, 0]}})]};
	}},
	{id: 'peon', s: 15.44, go: (f, d) => {
		const c = cam(f, [[0, [-0.12, 0.93, 0.26], [0.3, 0.81, -0.08], 42], [d, [-0.02, 0.87, 0.12], [0.3, 0.8, -0.075], 40]], 0);
		return {set: 'sala75', env: 'room', cam: c, sun: [0.6, 0.7, 0.7], focus: sq(B0, 'e2', 0.04), blur: 7, pcs: setup(B0, 'start'), props: {...boardOn(B0), clockA: {at: [-0.1, 0.7, -0.44], ry: 20}}, marks: [{at: sq(B0, 'e2', 0.002), s: SQ, c: '#ffd23f', o: 0.4 + 0.3 * Math.sin(f * 0.25)}], cards: []};
	}},
	{id: 'nego', s: 17.76, into: ['#ff9f5a', '#b56ab8', -1], go: (f, d) => {
		const z = -3.6 + f * 0.036, c = cam(f, [[0, [-0.7, 1.25, 1.9], [0.15, 1.25, -3.4], 48], [d, [-0.35, 1.2, 1.7], [0.12, 1.25, -1.6], 48]], 0), t = cl((f - 12) / 20), b = mix3([0.2, 1.5, -3.2], [1.05, 0.72, -1.7], t); b[1] += Math.sin(Math.PI * t) * 0.6;
		return {set: 'pasadena', env: 'gold', cam: c, props: t > 0 && t < 1 ? {paperBall: {at: b, rx: f * 30, ry: f * 22, s: 1.6}} : {}, cards: [stand('fischer', [0.05, 0, z], 0, [-0.6, 1.2, 2], {mood: 'angry', px: 1300, pose: {...walk(f * 0.036, 2.2, 'flat'), armF: [mix(20, 66, Math.sin(Math.PI * lin(f, 6, 22))), -30], tilt: -4}})]};
	}},
	// ---- 2005
	{id: 'avion', s: 19.56, into: ['#7cc8f2', '#ffffff', 1], go: (f, d) => {
		const c = cam(f, [[0, [7, 1.4, 11.5], [-0.3, 0.3, 0], 42], [d, [4.4, 3.2, 11], [0.2, 0.2, 0], 40]], 0), cs = Array.from({length: 11}, (_, i) => cloud(i, [((((rnd(i, 1) * 9 - f * (0.09 + 0.05 * (i % 3))) % 18) + 27) % 18) - 9, -3.4 + rnd(i, 2) * 1.1 + (i % 4 === 0 ? 7 : 0), -9 + (i % 5) * 2], 1.8 + (i % 3) * 0.8, i % 2 ? '#ffffff' : '#ffe9d0'));
		return {set: 'sky', env: 'day', cam: c, props: {jet: {at: [-0.2 + f * 0.012, 0.1 + 0.08 * Math.sin(f * 0.08), 0], ry: 14, rz: 5 + Math.sin(f * 0.06) * 1.5, rx: -4}}, cards: cs};
	}},
	{id: 'periodista', s: 20.82, go: (f, d) => {
		const c = cam(f, [[0, [0.7, 1.55, 5.3], [0, 1.02, -0.1], 46], [d, [0.05, 1.4, 4.7], [0, 1.03, -0.1], 45]], 0);
		return {set: 'jet', env: 'day', sun: JETSUN, cam: c, cards: [sit('fischerOld', [-0.98, 0, -0.04], 90, [0, 1.4, 4], {mood: 'calm', act: 'lap', px: 1200, pose: {eye: [0.8, 0]}}), sit('reporter', [0.98, 0, -0.04], -90, [0, 1.4, 4], {talking: true, mood: 'smile', px: 1200, pose: {armN: [72, 34], armF: [40, 60]}}), mic([0.5, 1.0, 0.02], 0.26, {rot: 24})]};
	}},
	{id: 'sueldo', s: 22.3, go: (f, d) => {
		const c = cam(f, [[0, [1.3, 1.4, 7.4], [0, 1.35, 2], 46], [d, [0.4, 1.45, 6.5], [0, 1.15, 2], 44]], 0), t = ss(f, 16, 34), e: P3 = mix3([-0.26, 1.04, 2.12], [0.2, 1.06, 2.12], t);
		return {set: 'reyk', env: 'day', cam: c, sun: [-0.4, 0.7, 0.9], snow: f + 100, focus: [0, 1.3, 2], blur: 2.5, cards: [stand('post', [-0.8, 0, 2], 90, [0.5, 1.4, 7], {mood: 'smile', px: 1200, pose: {armN: [mix(52, 74, t), mix(50, 12, t)], armF: [30, 50]}}), stand('master', [0.8, 0, 2], -90, [0.5, 1.4, 7], {mood: t > 0.8 ? 'grin' : 'smile', px: 1200, pose: {armN: [mix(18, 70, t), mix(16, 24, t)]}}), envelope(e, 0.34, ss(f, 28, 46))]};
	}},
	{id: 'rechaza', s: 25.18, go: (f, d) => {
		const t = ss(f, 10, 20), c = cam(f, [[0, [0.5, 1.42, 3.0], [-0.42, 0.98, -0.1], 42], [d, [0.15, 1.36, 2.5], [-0.5, 1.02, -0.1], 42]], 0), e: P3 = mix3([-0.42, 0.76, 0.04], [0.32, 0.74, 0.12], t);
		return {set: 'jet', env: 'day', sun: JETSUN, cam: c, cards: [sit('fischerOld', [-0.98, 0, -0.04], 90, [0, 1.4, 4], {mood: 'angry', px: 1500, pose: {armN: [mix(40, 76, t), mix(66, 6, t)], armF: [30, 50], lean: mix(2, 16, t), tilt: mix(0, -6, t)}}), envelope(e, 0.3, 1, {rot: t * 14})]};
	}},
	{id: 'odio', s: 26.6, go: (f, d) => {
		const c = cam(f, [[0, [-0.1, 1.32, 1.6], [-0.86, 1.16, -0.08], 40], [d, [-0.34, 1.28, 1.2], [-0.88, 1.17, -0.08], 39]], 0);
		return {set: 'jet', env: 'day', sun: JETSUN, cam: c, focus: [-0.9, 1.2, 0], blur: 7, cards: [sit('fischerOld', [-0.98, 0, -0.04], 60, [-0.2, 1.3, 1.6], {talking: f < 36, mood: 'angry', px: 1700, act: 'lap', pose: {tilt: Math.sin(f * 0.4) * 3, lean: 4, eye: [0.3, 0]}})]};
	}},
	{id: 'porque', s: 28.0, go: (f) => {
		const c = cam(f, [[0, [0.2, 1.28, 1.2], [0.88, 1.18, -0.08], 38], [18, [0.42, 1.26, 0.95], [0.9, 1.2, -0.08], 34]], 0);
		return {set: 'jet', env: 'day', sun: JETSUN, cam: c, focus: [0.9, 1.2, 0], blur: 7, cards: [sit('reporter', [0.98, 0, -0.04], -60, [0.2, 1.3, 1.6], {talking: true, mood: 'shock', px: 1600, pose: {armN: [40, 80], tilt: 5}})]};
	}},
	{id: 'memoria', s: 28.6, into: ['#e8584f', '#8f5432', 1], go: (f, d) => {
		const c = cam(f, [[0, [0.25, 1.25, 1.75], [0, 1.15, -0.4], 46], [d, [0.7, 3.2, 4.4], [0, 1.7, -2.6], 56]], 0), g = pop(f, 0, 16);
		return {set: 'library', env: 'room', sun: [0.2, 0.42, 1], cam: c, props: {towers: {at: [0, 0.7, 0], s: [1, 0.25 + 0.75 * g, 1]}, book: {at: [0, 0.72, 0.05], rx: 32}}, cards: [sit('student', [0, 0, -0.7], 0, [0.2, 1.3, 3], {mood: f > 26 ? 'shock' : 'focus', act: f > 26 ? 'shock' : 'table', px: 1300, pose: {eye: [Math.sin(f * 0.5) * 0.6, 0.7]}})]};
	}},
	{id: 'podio', s: 30.4, go: (f, d) => {
		const h = [stackH(9, 39, 2.2), stackH(6, 36, 2.2), stackH(3, 33, 2.2)], c = cam(f, [[0, [-1.0, 1.75, 2.9], [-0.15, 1.35, 0], 46], [34, [-0.7, 1.7, 3.0], [-0.1, 1.2, 0], 46], [d - 26, [0.95, 0.92, 1.7], [0.78, 0.72, 0], 40]], 0), w = f > 60 ? Math.sin(f * 0.35) * 5 * Math.exp(-(f - 60) / 26) : 0;
		return {set: 'library', env: 'room', sun: [0.3, 0.5, 1], cam: {...c, p: [c.p[0], c.p[1], c.p[2] - 3.6], l: [c.l[0], c.l[1], c.l[2] - 5.4]}, props: {podium: {at: [0, 0, -5.4]}, 'sheets#1': {at: [0, h[0], -5.35], s: 1.7 * pop(f, 2)}, 'book#2': {at: [-0.82, h[1], -5.4], s: 1.3 * pop(f, 12)}, 'bookB#2': {at: [-0.84, h[1] + 0.09, -5.4], ry: 14, s: 1.2 * pop(f, 16)}, bulb: {at: [0.82, h[2], -5.35], s: 1.35 * pop(f, 24), rz: w}}, cards: [label('1', [0, 0.72, -4.98], 0.34, '#ffc53d', '#5a2a4a', {yaw: 0, noShadow: true}), label('2', [-0.82, 0.48, -4.98], 0.3, '#c9d4ea', '#3a3a6a', {yaw: 0, noShadow: true}), label('3', [0.82, 0.24, -4.98], 0.3, '#e89a5a', '#5a2a3a', {yaw: 0, noShadow: true})]};
	}},
	// ---- he leaves... and goes back
	{id: 'abandono', s: 33.55, into: ['#5550bc', '#eef1ff', -1], go: (f, d) => {
		const Q: Bd = {at: [0.98, 0.475, 0.71], yaw: -35, s: 0.045}, z = 0.4 - f * 0.036, c = cam(f, [[0, [1.95, 0.92, 2.5], [0.5, 0.86, -0.5], 46], [d, [1.75, 1.05, 2.75], [0.1, 1.1, -1.6], 46]], 0);
		return {set: 'reyk', env: 'dusk', cam: c, snow: f, pcs: setup(Q, 'start'), props: boardOn(Q), cards: [stand('fischerCap', [-0.25, 0, z], 180, [0, 1, 4], {px: 1200, pose: walk(f * 0.036, 2.2, 'flat')})]};
	}},
	{id: 'salvarlo', s: 35.62, go: (f, d) => {
		const c = cam(f, [[0, [0.35, 1.15, 2.5], [-0.05, 1.05, -0.1], 42], [d, [0.05, 1.4, 1.65], [-0.02, 1.38, -0.1], 38]], 0), t = ss(f, 4, 30), k: P3 = [0.0, mix(0.72, 1.0, t), 0.2];
		return {set: 'reyk', env: 'dusk', cam: c, snow: f + 60, focus: [0, 1.3, 0], blur: 5, pcs: [{k: 'K', w: true, at: k, s: 0.24, yaw: 20 + f}], cards: [stand('fischerCap', [0, 0, 0], 0, [0, 1.2, 3], {px: 1700, mood: f > 34 ? 'smile' : 'calm', pose: {armN: [-14, mix(60, 116, t)], armF: [14, mix(-60, -116, t)], eye: [0, mix(0.9, 0.5, t)]}})], spots: [{at: [0, 0.4], r: 1.6, c: [0.7, 0.5, 0.25]}]};
	}},
	// ---- his own chess
	{id: 'presenta', s: 37.62, into: ['#4fa8e8', '#ffc53d', 1], go: (f, d) => {
		const b: Bd = {at: [0, 0.735, 0.08], yaw: 0}, c = cam(f, [[0, [-1.3, 2.0, 6.6], [0, 1.2, 0], 42], [d, [0.3, 1.6, 3.6], [0, 1.1, -0.2], 42]], 0);
		const aud: P3[] = [[-1.5, 0, 3.2], [-0.72, 0, 3.35], [0.95, 0, 3.3], [1.7, 0, 3.2]];
		return {set: 'baires', env: 'room', cam: c, pcs: setup(b, 'start'), props: boardOn(b), cards: [stand('fischerCap', [0, 0, -0.72], 0, [0, 1.4, 4], {talking: true, mood: 'smile', px: 1300, pose: {armN: [-46 - 8 * Math.sin(f * 0.2), -34], armF: [46 + 8 * Math.sin(f * 0.2 + 1), 34], tilt: 2 * Math.sin(f * 0.1)}}), ...crowd(f, aud, 'clap', 'back')]};
	}},
	{id: 'piezas', s: 39.9, go: (f, d) => {
		const b: Bd = {at: [0, 0.735, 0.08], yaw: 0}, x = mix(-0.34, 0.24, ss(f, -6, d + 8));
		return {set: 'baires', env: 'room', cam: {p: [x - 0.12, 0.93, 0.92], l: [x, 0.79, 0.28], fov: 36}, focus: [x, 0.8, 0.36], blur: 6, pcs: setup(b, 'start'), props: boardOn(b), cards: []};
	}},
	{id: 'sortea', s: 41.2, go: (f, d) => {
		const b: Bd = {at: [0, 0.735, 0.08], yaw: 0}, c = cam(f, [[0, [0.1, 1.3, 1.45], [0, 0.8, 0.12], 42], [d, [-0.08, 1.5, 1.3], [0, 0.78, 0.1], 43]], 0), used = new Set<number>();
		const rank = (y: 1 | 8) => RK.split('').map((k, i): Piece => { // swap in three hops, each with a different order
			let j = 0; while (NEW[j] !== k || used.has(j + y * 10)) j++; used.add(j + y * 10);
			const path = [i, (i * 3 + 2) % 8, (i * 5 + 1) % 8, j], t = lin(f, 6, d - 16) * 3, q = Math.min(2, Math.floor(t)), u = ss(t - q, 0, 1), F = (n: number) => sq(b, String.fromCharCode(97 + n) + y), p = mix3(F(path[q]), F(path[q + 1]), u);
			p[1] += Math.sin(Math.PI * u) * (0.12 + 0.05 * (i % 3)); p[2] += Math.sin(Math.PI * u) * 0.05 * (i % 2 ? 1 : -1);
			return {...pieceOn(b, y === 1 ? k : k.toLowerCase(), 'a' + y), at: p, yaw: 60 + u * 180};
		});
		const pawns = setup(b, '8/pppppppp/8/8/8/8/PPPPPPPP/8'), dt = Math.min(f, 52), die = {at: [mix(-0.55, 0.47, ss(dt, 0, 46)), 0.75 + 0.16 * Math.abs(Math.sin(dt * 0.17)) * Math.exp(-dt / 22), 0.47] as P3, rz: -(1 - ss(dt, 0, 50)) * 720, rx: (1 - ss(dt, 0, 50)) * 360, s: 0.7};
		return {set: 'baires', env: 'room', cam: c, pcs: [...pawns, ...rank(1), ...rank(8)], props: {...boardOn(b), die}, cards: []};
	}},
	{id: 'novecientas', s: 43.6, into: ['#ffc53d', '#6a5ac0', -1], go: (f, d) => {
		const c = cam(f, [[0, [0.35, 1.25, 4.3], [0, 0.75, 1.4], 48], [d, [0.0, 8.6, 9.5], [0, 0, -9], 54]], 0);
		return {set: 'hall960', env: 'gold', sun: [0.6, 0.9, 0.7], shadowR: mix(5, 16, ss(f, 0, d)), focus: [0, 0.7, mix(1.5, -5, ss(f, 0, d))], cam: c, cards: [label('960', [0, 7.4, -22], 5.2 * pop(f, 24, 12), '#e8584f', '#fff4d8', {glow: 0.7, noShadow: true})]};
	}},
	{id: 'quien', s: 45.96, go: (f, d) => {
		const c = cam(f, [[0, [0.95, 1.5, 5.0], [0.0, 1.15, 2.0], 46], [d, [0.3, 1.42, 3.9], [0, 1.15, 2.0], 44]], 0);
		return {set: 'hall960', env: 'gold', sun: [0.5, 0.7, 1], cam: c, focus: [0, 1.2, 2.2], blur: 4, props: {'chair#x': {at: [0, 0, 2.22]}}, cards: [stand('student', [0, 0, 2.28], 0, [0.4, 1.4, 5], {mood: 'shock', px: 1500, pose: {armN: [-16, 62], armF: [40, -150], tilt: Math.sin(f * 0.25) * 5, eye: [Math.sin(f * 0.3), 0]}})]};
	}},
	// ---- 2008 / 2026
	{id: 'tumba', s: 47.55, into: ['#8a8fdc', '#ffffff', 1], go: (f, d) => {
		const c = cam(f, [[0, [1.4, 2.2, 4.4], [-0.3, 1.9, -3], 48], [d, [0.42, 1.12, 2.5], [0, 0.88, -0.4], 46]], 0);
		return {set: 'church', env: 'dusk', sun: [-0.5, 0.6, 1], cam: c, snow: f + 30, pcs: [{k: 'K', w: true, at: [0.34, 0.16, 0.13], s: 0.24, yaw: 30}], spots: [{at: [-0.62, 0.4], r: 1.0, c: [0.8, 0.5, 0.2]}, {at: [0.66, 0.35], r: 0.9, c: [0.8, 0.5, 0.2]}], cards: []};
	}},
	{id: 'mundial', s: 49.6, into: ['#ff9a3a', '#3a2f78', -1], go: (f, d) => {
		const c = cam(f, [[0, [2.6, 2.4, 5.0], [0, 1.05, 0], 46], [d, [-0.4, 1.65, 5.0], [0, 1.0, 0], 43]], 0), t = lin(f, 26, 40), up = Math.sin(Math.PI * cl(t)), pos = 'bqrnkrnb/pppppppp/8/8/8/8/PPPPPPPP/BQRNKRNB';
		return {set: 'final26', env: 'stage', cam: c, spots: [warm(0, 0, 2.6, 0.95)], pcs: [...setup(B0, pos, ['e2']), move(B0, 'P', 'e2', 'e4', t, 0.08)], props: {...boardOn(B0), clockD: {at: [0, 0.7, -0.44]}}, cards: [sit('caruana', [-0.98, 0, 0], 90, [0.5, 1.6, 5], {act: 'think', mood: 'focus', px: 1100, pose: {lean: 8, eye: [0.6, 0.6]}}), sit('carlsen26', [0.98, 0, 0], -90, [0.5, 1.6, 5], {mood: 'focus', px: 1100, pose: {armN: [mix(46, 80, up), mix(46, 4, up)], lean: mix(8, 22, up), eye: [0.6, 0.6]}}), ...crowd(f, hall.slice(7), 'watch', 'back')]};
	}},
	{id: 'carlsen', s: 52.3, go: (f, d) => {
		const t = pop(f, 4, 10), c = cam(f, [[0, [-0.9, 1.0, 4.2], [0, 1.45, 1.2], 46], [d, [0.3, 1.2, 4.0], [0.1, 1.45, 1.2], 45]], 0), y = mix(1.0, 1.62, t);
		return {set: 'final26', env: 'stage', cam: c, spots: [warm(0, 1.3, 1.9, 1.05), {at: [-2, 0], r: 1.6, c: [0.9, 0.35, 0.3], cone: true}, {at: [2, 0], r: 1.6, c: [0.3, 0.5, 1], cone: true}], cards: [trophy([mix(0.4, 0.46, t), y, 1.36], 0.58), stand('carlsen26', [0, 0, 1.3], 0, [0, 1.2, 5], {mood: 'grin', px: 1500, pose: {armN: [mix(-60, -138, t), mix(60, -40, t)], armF: [mix(50, 128, t), mix(-20, 18, t)], legN: [-5, 0], legF: [5, 0], tilt: Math.sin(f * 0.2) * 3}})]};
	}},
	// ---- you
	{id: 'jugarias', s: 54.0, into: ['#4fa8a0', '#ffd9a0', 1], go: (f, d) => {
		const pos = 'brnkqrnb/pppppppp/8/8/8/8/PPPPPPPP/BRNKQRNB', b: Bd = {at: [0, 0.735, 0], yaw: 0}, c = cam(f, [[0, [0, 1.62, 1.5], [0, 0.98, -0.3], 48], [d, [0, 1.52, 1.35], [0, 0.98, -0.3], 48]], 0), i = Math.floor(f / 14) % 4, x = [-0.2, 0.12, -0.04, 0.24], px = mix(x[i], x[(i + 1) % 4], ss(f % 14, 3, 13));
		return {set: 'cafe', env: 'day', cam: c, pcs: setup(b, pos), props: boardOn(b), cards: [sit('student', [0, 0, -0.78], 0, [0, 1.4, 2], {act: 'think', mood: 'smile', px: 1100, pose: {eye: [0, 0.4]}}), palm('you', '#3f9fe0', '#e8b48c', [px, 0.93 + 0.02 * Math.sin(f * 0.4), 0.42], 0.42, {rx: -35, yaw: 0})]};
	}},
	{id: 'comenta', s: 56.35, go: (f, d) => {
		const c = cam(f, [[0, [0.0, 1.45, 2.3], [0, 1.08, -0.3], 46], [d, [0, 1.4, 2.1], [0, 1.1, -0.3], 46]], 0), a = pop(f, 11), n = pop(f, 33), b: Bd = {at: [0, 0.735, 0], yaw: 0};
		return {set: 'cafe', env: 'day', cam: c, pcs: setup(b, 'brnkqrnb/pppppppp/8/8/8/8/PPPPPPPP/BRNKQRNB'), props: boardOn(b), cards: [sit('student', [0, 0, -0.78], 0, [0, 1.4, 2], {act: 'cheer', mood: 'grin', px: 1200, pose: {armN: [-118, -48], armF: [118, 48]}}), label('SÍ', [-0.42, 1.52, -0.6], 0.3 * a, '#3fae62', '#ffffff', {rot: -7}), label('NO', [0.42, 1.52, -0.6], 0.3 * n, '#e8473f', '#ffffff', {rot: 7})]};
	}},
	// the camera comes back to the first frame of the film
	{id: 'lazo', s: 57.75, go: (f, d) => {
		const c = cam(f, [[0, [-1.5, 1.7, 2.6], [0, 0.95, -0.4], 48], [d - 4, ...HOOK]], 0);
		return {set: 'cafe', env: 'day', cam: c, pcs: setup(CAFE, 'start'), props: boardOn(CAFE), cards: [...hookMan(0, c.p, 0, 0)]};
	}},
];
export const V13 = film(shots, 58.84);
