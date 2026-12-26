// Shot timing, camera keys, chess helpers and the torn-paper wipes shared by both films.
import React from 'react';
import {rnd} from '../kit/paper';
import {Paper, setBoil} from './cards';
import type {Cam, P3, Piece, Prop, Spec} from './engine';
import POS from './pos.json';

export const F = 30;
export type ShotSpec = Omit<Spec, 'cards' | 'props'> & {cards: Paper[]; props?: Record<string, Prop | undefined>};
type Ready = Omit<Spec, 'cards'> & {cards: Paper[]; id: string};
export type Shot = {id: string; s: number; into?: [string, string, 1 | -1]; go: (f: number, d: number, at: (sec: number) => number) => ShotSpec}; // into = wipe colours and direction
export type Film = {shots: Shot[]; starts: number[]; total: number; at: (g: number) => Ready};
export const film = (shots: Shot[], end: number): Film => {
	const starts = shots.map((s) => Math.round(s.s * F)), total = Math.round((end + 1.2) * F);
	return {shots, starts, total, at: (g) => {
		let i = shots.length - 1; while (starts[i] > g) i--;
		const d = (starts[i + 1] ?? total) - starts[i]; setBoil(g);
		const s = shots[i].go(g - starts[i], d, (sec) => Math.round(sec * F) - starts[i]);
		return {...s, props: Object.fromEntries(Object.entries(s.props ?? {}).filter(([, p]) => p && p.s !== 0)) as Record<string, Prop>, id: shots[i].id, cards: s.cards.filter((c) => c.h > 0.005)};
	}};
};
// a torn sheet crosses the frame and covers the cut exactly on the cut frame
const N = 7;
export const wipesAt = (fl: Film, g: number): React.ReactNode => fl.shots.map((s, i) => {
	const d = g - fl.starts[i]; if (!s.into || i === 0 || d < -N || d > N) return null;
	const [a, b, dir] = s.into, W = 1280, sheet = (lag: number, c: string, k: number) => {
		const x = (((d - lag) / N) * 1500 - W / 2 + 540) * 1, L: string[] = [], R: string[] = [];
		for (let j = 0; j <= 26; j++) { const y = (j / 26) * 2000 - 40; L.push(`${x + rnd(j, k, i) * 26 + 40 * Math.sin(j * 0.4 + k)},${y}`); R.unshift(`${x + W + rnd(j, k + 5, i) * 26 + 40 * Math.sin(j * 0.5 + k)},${y}`); }
		return <polygon key={k} points={[...L, ...R].join(' ')} fill={c} stroke="#fff4e2" strokeWidth={16} strokeLinejoin="round" />;
	};
	return <g key={s.id} transform={dir < 0 ? 'translate(1080 0) scale(-1 1)' : undefined}>{sheet(1.1, a, 1)}{sheet(0, b, 2)}</g>;
});

// ---------- timing ----------
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const ss = (f: number, a: number, b: number) => { const t = cl((f - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lin = (f: number, a: number, b: number) => cl((f - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const pop = (f: number, a: number, n = 9) => { const t = cl((f - a) / n); return t <= 0 ? 0 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
export const arc = (a: P3, b: P3, t: number, h: number): P3 => { const p = mix3(a, b, t); return [p[0], p[1] + Math.sin(Math.PI * t) * h, p[2]]; };
type CK = [number, P3, P3, number, number?]; // frame, position, look, fov, roll
export const cam = (f: number, keys: CK[], creep = 0.0009): Cam => {
	let i = 0; while (i < keys.length - 2 && f >= keys[i + 1][0]) i++;
	const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], t = a === b ? 0 : ss(f, a[0], b[0]), l = mix3(a[2], b[2], t);
	return {p: mix3(mix3(a[1], b[1], t), l, Math.min(0.25, creep * f)), l, fov: mix(a[3], b[3], t), roll: mix(a[4] ?? 0, b[4] ?? 0, t)};
};

// ---------- boards ----------
export type Bd = {at: P3; s?: number; yaw?: number}; // centre of the playing surface, side of a square, turn (0 = white at +z, 90 = white at +x)
export const SQ = 0.082;
export const sq = (b: Bd, name: string, up = 0): P3 => {
	const u = b.s ?? SQ, x = (name.charCodeAt(0) - 97 - 3.5) * u, z = (4.5 - Number(name[1])) * u, a = ((b.yaw ?? 0) * Math.PI) / 180;
	return [b.at[0] + x * Math.cos(a) + z * Math.sin(a), b.at[1] + up, b.at[2] - x * Math.sin(a) + z * Math.cos(a)];
};
export const KH = 1.95; // king height in squares
const jig = (n: string, i: number) => rnd(n.charCodeAt(0), n.charCodeAt(1), i);
export const pieceOn = (b: Bd, k: string, name: string, o: Partial<Piece> & {up?: number} = {}): Piece => {
	const w = k === k.toUpperCase(), u = b.s ?? SQ, p = sq(b, name, o.up ?? 0);
	return {k: k.toUpperCase() as Piece['k'], w, at: [p[0] + jig(name, 1) * u * 0.05, p[1], p[2] + jig(name, 2) * u * 0.05], yaw: (b.yaw ?? 0) + (w ? 60 : 240) + jig(name, 3) * 12, s: u * KH, ...o};
};
export const setup = (b: Bd, pos: keyof typeof POS | string, skip: string[] = []): Piece[] => {
	const out: Piece[] = [];
	((POS as Record<string, string>)[pos] ?? pos).split('/').forEach((row, r) => { let c = 0; for (const ch of row) if (/\d/.test(ch)) c += +ch; else { const n = String.fromCharCode(97 + c++) + (8 - r); if (!skip.includes(n)) out.push(pieceOn(b, ch, n)); } });
	return out;
};
export const boardProp = (b: Bd): Prop => ({at: b.at, ry: b.yaw ?? 0, s: (b.s ?? SQ) / SQ});
export const B0: Bd = {at: [0, 0.735, 0], yaw: 90}; // match table: white on the right (+x)
// a piece travelling from one square to another, lifted in between
export const move = (b: Bd, k: string, from: string, to: string, t: number, lift = 0.1): Piece => {
	const a = pieceOn(b, k, from), z = pieceOn(b, k, to); return {...z, at: arc(a.at, z.at, ss(t, 0, 1), lift), yaw: mix(a.yaw!, z.yaw!, t)};
};
export const topOf = (p: Piece): P3 => [p.at[0], p.at[1] + p.s * ({K: 0.93, Q: 0.86, R: 0.52, B: 0.74, N: 0.62, P: 0.5} as const)[p.k], p.at[2]];
// thrown piece: ballistic flight, then it lies where it lands. v in metres per frame
export const fling = (p: Piece, t: number, v: P3, spin: number, floor = 0): Piece => {
	if (t <= 0) return p;
	const g = 0.0085, y0 = p.at[1] - floor - 0.03, end = (v[1] + Math.sqrt(v[1] * v[1] + 2 * g * y0)) / g, q = Math.min(t, end), roll = Math.min(1, Math.max(0, t - end) / 14), sl = q + 5 * roll * (2 - roll);
	return {...p, at: [p.at[0] + v[0] * sl, floor + 0.03 + y0 + v[1] * q - (g * q * q) / 2, p.at[2] + v[2] * sl], rz: 90 * Math.sign(spin) + 360 * Math.round(spin) * (1 - q / end), yaw: (p.yaw ?? 0) + spin * 40 * (q / end) + 60 * roll};
};
// toppled where it stands
export const topple = (p: Piece, t: number, yaw = 0): Piece => ({...p, yaw, rz: -88 * Math.min(1, t * t * 1.05), at: [p.at[0], p.at[1] + p.s * 0.12 * Math.min(1, t), p.at[2]]});
