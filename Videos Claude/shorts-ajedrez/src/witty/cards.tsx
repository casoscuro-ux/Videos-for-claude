// Paper cutouts of the Witty Alien short: people (the shared Toon kit), chess pieces with faces and legs, hands, extras.
import React from 'react';
import {Cut, ngon, Pt, rnd, strip} from '../kit/paper';
import {Obj, ObjDefs} from '../kit/obj';
import {Look, LOOKS, Mood, Pose, Toon, ToonProps, tone} from '../kit/toon';
import type {Card, P3} from './world';
import {ink} from './world';

export type Paper = Card & {node?: React.ReactNode; vb?: string; px?: number; fz?: number}; // px = raster height, fz = frame a cached drawing is frozen at

// drawn from public photos: Chess.com's Creator of the Month portrait (Witty Alien) and Collision 2024 / Chess.com profile (Levy Rozman)
export const WITTY: Look = {portrait: 'witty', skin: '#f3c3a4', hair: '#8d6443', style: 'short', jacket: '#2b2935', shirt: '#4a4759', pants: '#3a5488', shoe: '#f4f1ea', sweater: true, hoodie: true};
export const GOTHAM: Look = {portrait: 'gotham', skin: '#efbd9b', hair: '#2a1a16', style: 'short', jacket: '#7d1640', shirt: '#7d1640', pants: '#2a2a44', shoe: '#5a2a1a', sweater: true, print: ['#b8386a', '#ff9d3c', '#5aa9d6']};
export const MAGNUS = LOOKS.carlsen;

// ---------- people: 700 units tall sheet = 2.2 m; feet 40 units above the bottom edge ----------
type PersonOpt = Partial<Omit<ToonProps, 'x' | 'look' | 'pose'>> & {h?: number; px?: number; card?: Partial<Card>; extra?: React.ReactNode; under?: React.ReactNode};
export const person = (id: string, look: Look, at: P3, pose: Pose, mood: Mood, o: PersonOpt = {}): Paper => {
	const {h = 2.2, px = 1100, card, extra, under, facing, ...t} = o;
	return {
		k: id, dyn: true, asp: 760 / 700, h, at, foot: 40 / 700, vb: '-380 -660 760 700', px, ...card,
		node: (
			<>
				{under}
				<g transform={`scale(${facing ?? 1} 1)`}>
					<Toon x={0} ground={0} r={8} look={look} pose={pose} mood={mood} {...t} />
				</g>
				{extra}
			</>
		),
	};
};

// ---------- chess pieces: 1 unit = 1 % of the piece's height; base centre at (0,0) ----------
export type Kind = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export type Face = 'n' | 'wink' | 'evil' | 'scared' | 'smug' | 'dead' | 'eat' | 'happy' | 'none';
const SHAPE: Record<Kind, Pt[]> = {
	P: [[-34, 0], [34, 0], [31, -11], [18, -17], [13, -40], [25, -46], [24, -53], [16, -56], [24, -68], [23, -84], [12, -95], [-6, -97], [-20, -89], [-25, -74], [-22, -62], [-16, -56], [-24, -53], [-25, -46], [-13, -40], [-18, -17], [-31, -11]],
	R: [[-38, 0], [38, 0], [35, -12], [24, -19], [23, -66], [33, -72], [33, -95], [21, -95], [21, -86], [7, -86], [7, -95], [-7, -95], [-7, -86], [-21, -86], [-21, -95], [-33, -95], [-33, -72], [-23, -66], [-24, -19], [-35, -12]],
	B: [[-36, 0], [36, 0], [33, -11], [20, -17], [13, -46], [26, -52], [25, -58], [19, -60], [25, -76], [16, -92], [6, -101], [5, -108], [-5, -108], [-6, -101], [-17, -91], [-25, -75], [-19, -60], [-25, -58], [-26, -52], [-13, -46], [-20, -17], [-33, -11]],
	N: [[-40, 0], [40, 0], [37, -11], [27, -17], [31, -34], [37, -52], [38, -70], [32, -87], [20, -98], [14, -114], [4, -100], [-6, -96], [-19, -87], [-33, -73], [-46, -61], [-48, -50], [-39, -43], [-27, -46], [-15, -52], [-7, -51], [-12, -41], [-22, -28], [-26, -17], [-37, -11]],
	Q: [[-40, 0], [40, 0], [36, -12], [22, -20], [15, -54], [27, -60], [26, -66], [21, -68], [35, -98], [18, -87], [9, -104], [0, -88], [-9, -104], [-18, -87], [-35, -98], [-21, -68], [-26, -66], [-27, -60], [-15, -54], [-22, -20], [-36, -12]],
	K: [[-40, 0], [40, 0], [36, -12], [23, -20], [17, -52], [28, -58], [28, -64], [22, -66], [31, -92], [16, -99], [5, -100], [5, -107], [13, -107], [13, -114], [5, -114], [5, -122], [-5, -122], [-5, -114], [-13, -114], [-13, -107], [-5, -107], [-5, -100], [-16, -99], [-31, -92], [-22, -66], [-28, -64], [-28, -58], [-17, -52], [-23, -20], [-36, -12]],
};
const EYE_Y: Record<Kind, number> = {P: -76, R: -56, B: -76, N: -77, Q: -76, K: -81};
export const HEIGHT: Record<Kind, number> = {K: 1.5, Q: 1.42, B: 1.22, N: 1.2, R: 1.12, P: 1.0}; // height in metres of 100 units
const pal = (w: boolean) => (w ? {a: '#fff3d6', b: '#e6c98f', c: '#c99a52', line: '#5a3a1e'} : {a: '#4a36a8', b: '#2f2178', c: '#7f68e6', line: '#160e40'});

const Eyes: React.FC<{k: Kind; face: Face; w: boolean; look: number}> = ({k, face, w, look}) => {
	const y = EYE_Y[k], L = pal(w), one = k === 'N';
	const xs = one ? [-9] : [-9.5, 9.5];
	const big = face === 'scared' ? 1.25 : 1;
	return (
		<>
			{xs.map((x, i) => {
				if (face === 'dead') return <g key={i}><Cut pts={strip([x - 6, y - 6], [x + 6, y + 6], 3.4)} fill={w ? L.line : '#fff'} seed={i} boil={0.3} /><Cut pts={strip([x - 6, y + 6], [x + 6, y - 6], 3.4)} fill={w ? L.line : '#fff'} seed={i + 2} boil={0.3} /></g>;
				if (face === 'wink' || face === 'happy') return <Cut key={i} pts={[[x - 9, y + 2], [x - 4, y - 4], [x + 4, y - 4], [x + 9, y + 2], [x + 5, y - 0.5], [x - 5, y - 0.5]]} fill={w ? L.line : '#fff'} seed={i} boil={0.3} />;
				return (
					<g key={i}>
						<Cut pts={ngon(x, y, 8.4 * big, 9.4 * big, 11, i)} fill={face === 'evil' ? '#ffe14f' : '#ffffff'} seed={i} boil={0.3} />
						<Cut pts={ngon(x + look * 3 - (one ? 2 : 0), y + (face === 'smug' ? 1 : 0.5), face === 'scared' ? 2.6 : 4.4, face === 'scared' ? 2.8 : 5, 8, i + 4)} fill={face === 'evil' ? '#d3122f' : '#17122b'} seed={i + 4} boil={0.25} />
						{face === 'smug' && <Cut pts={[[x - 10, y - 11], [x + 10, y - 11], [x + 10, y - 2], [x - 10, y - 2]]} fill={L.b} seed={i + 6} boil={0.2} />}
						{(face === 'evil' || face === 'eat') && <Cut pts={strip([x - 10, y - (i || one ? 13 : 6)], [x + 10, y - (i || one ? 5 : 13)].map((v, q) => (one && q ? v - 0 : v)) as Pt, 4.6)} fill={w ? L.line : '#ff5a4f'} seed={i + 8} boil={0.3} />}
						{face === 'scared' && <Cut pts={strip([x - 8, y - (i || one ? 17 : 13)], [x + 8, y - (i || one ? 13 : 17)], 3)} fill={w ? L.line : '#fff'} seed={i + 8} boil={0.3} />}
					</g>
				);
			})}
			{!one && k !== 'R' && (
				face === 'scared' ? <Cut pts={ngon(0, y + 15, 4, 5, 8, 3)} fill={w ? '#7a2230' : '#ffb0b8'} seed={20} boil={0.3} />
				: face === 'eat' ? <g><Cut pts={ngon(0, y + 17, 17, 12, 11, 3)} fill="#5a1030" seed={20} boil={0.4} /><Cut pts={[[-13, y + 10], [13, y + 10], [10, y + 15], [-10, y + 15]]} fill="#fff" seed={21} boil={0.3} /></g>
				: face === 'smug' || face === 'happy' ? <Cut pts={[[-7, y + 11], [0, y + 14], [9, y + 9], [6, y + 15], [-1, y + 17.5]]} fill={w ? '#7a2230' : '#fff'} seed={20} boil={0.3} />
				: <Cut pts={strip([-5, y + 13], [5, y + 13], 2.6)} fill={w ? L.line : '#fff'} seed={20} boil={0.3} />
			)}
		</>
	);
};

const PieceArt: React.FC<{k: Kind; w: boolean; face: Face; look: number; leg?: number; arms?: boolean}> = ({k, w, face, look, leg, arms}) => {
	const L = pal(w), P = SHAPE[k];
	const limb = (x: number, s: number) => {
		const a = Math.sin((leg ?? 0) + s) * 9, lift = Math.max(0, Math.cos((leg ?? 0) + s)) * 5;
		return <g key={s}><Cut pts={strip([x, -4], [x + a, 20 - lift], 9, 7)} fill={tone(L.a, 0.8)} seed={s * 3} boil={0.3} /><Cut pts={[[x + a - 6, 17 - lift], [x + a + 5, 17 - lift], [x + a + 11, 25 - lift], [x + a - 7, 25 - lift]]} fill="#ff5a4f" seed={s * 3 + 1} boil={0.3} /></g>;
	};
	return (
		<Obj r={4}>
			{leg !== undefined && [limb(-13, 0), limb(13, 3.14)]}
			{arms && [-1, 1].map((s) => <g key={s}><Cut pts={strip([s * 15, -40], [s * 33, -27], 7, 6)} fill={L.b} seed={40 + s} boil={0.3} /><Cut pts={strip([s * 33, -27], [s * 17, -20], 7, 6)} fill={L.b} seed={42 + s} boil={0.3} /><Cut pts={ngon(s * 16, -20, 5.5, 5.5, 8, s)} fill="#fff" seed={44 + s} boil={0.3} /></g>)}
			<Cut pts={P} fill={L.a} seed={11} boil={0.35} />
			{/* shaded side and base bands, cut from darker paper */}
			<Cut pts={[[38, 0], [14, 0], [9, -18], [6, -44], [15, -46], [18, -17], [35, -11]]} fill={L.b} seed={12} boil={0.3} />
			<Cut pts={strip([-33, -10.5], [33, -10.5], 4)} fill={L.c} seed={13} boil={0.3} />
			{k !== 'N' && k !== 'R' && <Cut pts={strip([-23, k === 'P' ? -50 : k === 'B' ? -55 : k === 'Q' ? -63 : -61], [23, k === 'P' ? -50 : k === 'B' ? -55 : k === 'Q' ? -63 : -61], 4.5)} fill={L.c} seed={14} boil={0.3} />}
			{k === 'R' && <Cut pts={strip([-28, -72], [28, -72], 4.5)} fill={L.c} seed={14} boil={0.3} />}
			{k === 'Q' && [-35, -9, 9, 35].map((x, i) => <Cut key={i} pts={ngon(x, i % 3 ? -106 : -100, 5, 5, 8, i)} fill={w ? '#ff5a4f' : '#ffd23f'} seed={15 + i} boil={0.3} />)}
			{k === 'K' && <Cut pts={[[-28, -92], [28, -92], [27, -97], [-27, -97]]} fill={w ? '#ff5a4f' : '#ffd23f'} seed={15} boil={0.3} />}
			{k === 'N' && (
				<>
					<Cut pts={[[12, -110], [22, -103], [27, -92], [38, -88], [36, -76], [45, -70], [38, -60], [45, -50], [35, -43], [37, -31], [28, -34], [29, -50], [28, -68], [21, -84], [9, -97]]} fill={w ? '#ff7a3c' : '#c063f0'} seed={16} boil={0.4} />
					<Cut pts={ngon(-40, -55, 2.4, 2.8, 7, 2)} fill={L.line} seed={17} boil={0.2} />
					<Cut pts={strip([-46, -49], [-28, -51], 2.4)} fill={L.line} seed={18} boil={0.2} />
					<Cut pts={strip([-24, -83], [-20, -49], 3.4)} fill={w ? '#e8564f' : '#ffd23f'} seed={19} boil={0.2} />
				</>
			)}
			{face !== 'none' && <Eyes k={k} face={face} w={w} look={look} />}
		</Obj>
	);
};

let boil = 0;
export const setBoil = (f: number) => { boil = Math.floor(f / 4) % 3; };
export const piece = (k: Kind, w: boolean, at: P3, o: Partial<Card> & {face?: Face; look?: number; leg?: number; arms?: boolean; s?: number; px?: number; id?: string} = {}): Paper => {
	const {face = 'n', look = 0, leg, arms, s = 1, px = 420, id = '', ...c} = o;
	const lg = leg === undefined ? 0 : 26, key = `${k}${w ? 1 : 0}${face}${look}${arms ? 'a' : ''}${px}${id}`;
	return {
		k: leg === undefined ? `${key}_${boil}` : `${key}L${leg.toFixed(2)}`, dyn: leg !== undefined,
		asp: 120 / 165, h: HEIGHT[k] * s * 1.65, at, foot: (30 - lg) / 165, vb: '-60 -135 120 165', px, fz: boil * 4,
		node: <PieceArt k={k} w={w} face={face} look={look} leg={leg} arms={arms} />, thick: 0.05, ...c,
	};
};

// ---------- text cards (canvas, so the page font is used) ----------
export const sign = (text: string, at: P3, h: number, o: Partial<Card> & {bg?: string; fg?: string; rim?: string; round?: boolean; fs?: number} = {}): Paper => {
	const {bg = '#ffd23f', fg = '#1b1440', rim = '#fff8ec', round, fs = 1, ...c} = o;
	const W = round ? 512 : Math.max(360, text.length * 150 + 170), H = round ? 512 : 380;
	return {
		k: `sign${text}${bg}${fg}`, asp: W / H, h, at, foot: 0.5, glow: 0.75, size: [W, H],
		draw: (g) => {
			const pts = round ? ngon(256, 256, 236, 236, 15, 3, 0.03) : ([[14, 26], [W * 0.5, 12], [W - 16, 22], [W - 22, H - 18], [W * 0.45, H - 10], [22, H - 26]] as Pt[]);
			const poly = (k: number, fill: string) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](W / 2 + (x - W / 2) * k, H / 2 + (y - H / 2) * k)); g.closePath(); g.fill(); };
			poly(1, rim); poly(round ? 0.88 : 0.93, bg);
			ink(g, text, W / 2, H / 2 + 10, (round ? 300 : 270) * fs, fg);
		},
		...c,
	};
};
export const glyph = (text: string, at: P3, h: number, fill = '#ff5a4f', o: Partial<Card> = {}): Paper => ({
	k: `gl${text}${fill}`, asp: (text.length * 200 + 200) / 520, h, at, foot: 0.5, glow: 0.8, size: [text.length * 200 + 200, 520],
	draw: (g) => ink(g, text, (text.length * 200 + 200) / 2, 280, 400, fill, '#fff8ec', 64), ...o,
});
export const calendar = (day: number, at: P3, h: number, o: Partial<Card> = {}): Paper => ({
	k: `cal${day}`, asp: 640 / 780, h, at, foot: 0.5, glow: 0.12, size: [640, 780],
	draw: (g) => {
		g.fillStyle = '#fff8ec'; g.beginPath(); g.moveTo(8, 12); g.lineTo(630, 4); g.lineTo(634, 772); g.lineTo(330, 776); g.lineTo(6, 768); g.fill();
		g.fillStyle = '#ff4f4a'; g.fillRect(26, 28, 588, 176); ink(g, 'DICIEMBRE', 320, 122, 128, '#fff8ec');
		ink(g, String(day), 320, 500, 480, '#1b1440');
	}, ...o,
});

// ---------- extras ----------
export const art = (k: string, node: React.ReactNode, at: P3, h: number, vb: [number, number, number, number], o: Partial<Paper> = {}): Paper => ({k, node, at, h, asp: vb[2] / vb[3], vb: vb.join(' '), foot: 0.5, px: 500, ...o});
export const cloud = (i: number, at: P3, h: number, tint: string): Paper =>
	art(`cloud${i % 4}${tint}`, (
		<Obj r={8}>
			{[[-110, 10, 70, 48], [-30, -22, 88, 70], [70, -4, 80, 58], [140, 20, 52, 34], [0, 26, 170, 34]].map(([x, y, a, b], q) => <Cut key={q} pts={ngon(x + rnd(i, q) * 14, y, a, b * (1 + rnd(i, q, 2) * 0.12), 13, i * 9 + q)} fill={q === 4 ? tone(tint, 0.86) : tint} seed={q} />)}
		</Obj>
	), at, h, [-220, -120, 440, 200], {glow: 1, noShadow: true, px: 300});
const BAL = [['#ff5a4f', '#ffd23f'], ['#3f86e0', '#fff0d2'], ['#7bdc5a', '#c063f0']];
export const balloon = (i: number, at: P3, h: number): Paper =>
	art(`bal${i % 3}`, (
		<Obj r={6}>
			<Cut pts={ngon(0, -60, 100, 112, 16, i, 0.02)} fill={BAL[i % 3][0]} />
			{[-1, 1].map((s) => <Cut key={s} pts={[[s * 24, -168], [s * 58, -150], [s * 74, -60], [s * 40, 36], [s * 14, 48], [s * 28, -60]]} fill={BAL[i % 3][1]} />)}
			<Cut pts={strip([-26, 44], [-16, 96], 5)} fill="#8a5636" /><Cut pts={strip([26, 44], [16, 96], 5)} fill="#8a5636" />
			<Cut pts={[[-24, 92], [24, 92], [18, 130], [-18, 130]]} fill="#c98a4a" />
		</Obj>
	), at, h, [-130, -190, 260, 340], {noShadow: true, glow: 0.35, px: 460});
export const puff = (i: number, u: number, at: P3, h: number, c = '#fff0d2'): Paper => // u 0..1: paper dust that opens and thins out
	art(`puff${i % 3}${Math.round(u * 8)}${c}`, (
		<Obj r={4}>{Array.from({length: 6}, (_, q) => { const a = (q / 6) * 6.28 + i, r = 30 + u * 62; return <Cut key={q} pts={ngon(Math.cos(a) * r, Math.sin(a) * r * 0.55, 30 * (1 - u * 0.8), 27 * (1 - u * 0.8), 9, q + i)} fill={q % 2 ? c : tone(c, 0.9)} seed={q} />; })}</Obj>
	), at, h, [-140, -100, 280, 200], {noShadow: true, px: 260, foot: 0.4});
export const burst = (i: number, at: P3, h: number, c = '#ffd23f', o: Partial<Paper> = {}): Paper =>
	art(`burst${i}${c}`, <Obj r={6}><Cut pts={Array.from({length: 22}, (_, q) => { const a = (q / 22) * 6.283 + i, r = q % 2 ? 62 : 118 + rnd(i, q) * 18; return [Math.cos(a) * r, Math.sin(a) * r] as Pt; })} fill={c} seed={i} /></Obj>, at, h, [-150, -150, 300, 300], {glow: 0.9, noShadow: true, px: 360, ...o});
export const hand = (at: P3, h: number, grab: number, o: Partial<Paper> = {}): Paper => // the viewer's hand, reaching from below
	art(`hand${Math.round(grab * 6)}_${boil}`, (
		<Obj r={7}>
			<Cut pts={[[-70, 150], [70, 150], [84, 330], [-84, 330]]} fill="#ff5a4f" seed={1} /><Cut pts={strip([-78, 156], [78, 156], 34)} fill="#ffd23f" seed={2} />
			<Cut pts={[[-66, 144], [66, 144], [80, 20], [62, -30], [-58, -34], [-78, 20]]} fill="#e8a878" seed={3} />
			{[-54, -18, 18, 52].map((x, i) => { const c = grab * 34; return <g key={i}><Cut pts={strip([x, -16], [x * 1.1, -96 + c * 0.4 + Math.abs(x) * 0.25], 33, 30)} fill="#e8a878" seed={4 + i} /><Cut pts={strip([x * 1.1, -92 + c * 0.4 + Math.abs(x) * 0.25], [x * (1.14 - grab * 0.35), -158 + c * 2 + Math.abs(x) * 0.4], 30, 24)} fill={tone('#e8a878', 1.08)} seed={8 + i} /></g>; })}
			<Cut pts={strip([66, 70], [120 - grab * 30, 4], 40, 32)} fill="#e8a878" seed={12} /><Cut pts={strip([120 - grab * 30, 6], [116 - grab * 60, -52], 31, 25)} fill={tone('#e8a878', 1.08)} seed={13} />
			{[-34, 0, 34].map((x, i) => <Cut key={i} pts={strip([x, -14], [x * 0.96, 26], 4, 2)} fill="#b87a52" seed={14 + i} />)}
		</Obj>
	), at, h, [-170, -190, 340, 520], {px: 1100, foot: 0.62, fz: boil * 4, ...o});
export const trophy = (at: P3, h: number, o: Partial<Paper> = {}): Paper =>
	art('trophy', (
		<Obj r={6}>
			{[-1, 1].map((s) => <Cut key={s} pts={[[s * 58, -92], [s * 108, -92], [s * 104, -34], [s * 48, 2], [s * 46, -14], [s * 86, -42], [s * 88, -76], [s * 58, -76]]} fill="#e89a1c" />)}
			<Cut pts={[[-66, -112], [66, -112], [58, -30], [26, 14], [-26, 14], [-58, -30]]} fill="#ffc62e" /><Cut pts={[[-50, -100], [-28, -100], [-22, -10], [-40, -34]]} fill="#fff2b0" />
			<Cut pts={[[-12, 10], [12, 10], [16, 60], [-16, 60]]} fill="#e89a1c" /><Cut pts={[[-50, 58], [50, 58], [60, 104], [-60, 104]]} fill="#7a2a9a" />
		</Obj>
	), at, h, [-125, -130, 250, 250], {foot: 0.06, ...o});
export const heart = (k: string, d: Pt[], fill: string, at: P3, h: number, o: Partial<Paper> = {}): Paper => art(k, <Obj r={6}><Cut pts={d} fill={fill} /></Obj>, at, h, [-100, -100, 200, 200], {glow: 0.6, noShadow: true, ...o});

// ---------- crowd on the stands ----------
const JK = ['#ff5a4f', '#ffd23f', '#3fa9f5', '#7bdc5a', '#c063f0', '#ff8a2a', '#1fa89a', '#ff8ad8'];
const SK = ['#f3c6a0', '#b9784e', '#e2a77c', '#8a5636', '#f7d6b8'], HR = ['#2a1b18', '#c98a3a', '#3a2a52', '#8a3a22', '#1c1830'];
const ST: Look['style'][] = ['short', 'curly', 'spiky', 'bun', 'swept', 'long'];
export const crowd = (f: number, mood: 'watch' | 'cheer' | 'shock', sides = [-1, 1]): Paper[] => {
	const out: Paper[] = [], st = Math.floor(f / 5);
	for (const s of sides) for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
		const v = (i * 5 + row * 3 + (s > 0 ? 4 : 0)) % 10, up = mood === 'cheer' ? (st + v) % 2 : 0;
		const m: Mood = mood === 'cheer' ? 'grin' : mood === 'shock' ? 'shock' : v % 3 ? 'calm' : 'smile';
		const y = 0.55 + row * 0.75, hop = mood === 'cheer' ? Math.abs(Math.sin(f * 0.32 + v * 1.7 + row)) * 0.22 : Math.sin(f * 0.07 + v) * 0.02;
		out.push({
			k: `cr${v}${mood}${up}`, asp: 760 / 700, h: 2.05, at: [s * (9.75 + row * 1.15), y + hop, -5.8 + i * 1.45 + (row % 2) * 0.5], foot: 40 / 700, vb: '-380 -660 760 700', px: 330, noShadow: true, thick: 0.04,
			node: <Toon x={0} ground={0} r={8} view="front" breathe={false} seed={v} look={{skin: SK[v % 5], hair: HR[(v * 3) % 5], style: ST[v % 6], jacket: JK[v % 8], shirt: '#fff6dc', pants: '#2b3a8f', shoe: '#2a1d1a', sweater: true, glasses: v % 4 === 1}} mood={m}
				pose={mood === 'cheer' ? {armN: [up ? -160 : -128, 10], armF: [up ? 135 : 162, 10], handN: 'fist', handF: 'open'} : mood === 'shock' ? {armN: [-38, 132], armF: [38, -132]} : {armN: [-8, 12], armF: [8, -12]}} />,
		});
	}
	return out;
};
export const Defs = ObjDefs;
