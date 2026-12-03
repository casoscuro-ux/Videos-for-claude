import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, rnd, strip} from './paper';
import {Obj} from './obj';

// ---------- colour ----------
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// k<1: darker and cooler (shadows turn violet, never grey); k>1: lighter and warmer.
export const tone = (h: string, k: number) => {
	const [r, g, b] = hx(h);
	if (k <= 1) return toHex([r * k * 0.93, g * k * 0.95, b * Math.min(1, k * 1.06) + (1 - k) * 46]);
	const t = k - 1;
	return toHex([r + (255 - r) * t, g + (246 - g) * t, b + (226 - b) * t]);
};

// ---------- organic motion (never a single repeating sine) ----------
// Smooth noise in about [-1, 1]: three incommensurate sines with seeded phases.
export const nz = (t: number, seed = 0) =>
	Math.sin(t * 1.0 + seed * 1.7) * 0.5 + Math.sin(t * 2.31 + seed * 4.1) * 0.3 + Math.sin(t * 0.43 + seed * 2.9) * 0.2;
// Blink at irregular moments (some windows skip, some double-blink).
export const blink = (f: number, seed = 0) => {
	const L = 84;
	const w = Math.floor((f + seed * 31) / L);
	const at = Math.floor((rnd(w, seed, 3) * 0.5 + 0.5) * (L - 16));
	const t = (f + seed * 31) % L;
	if (rnd(w, seed, 4) > 0.55) return 0;
	const one = (x: number) => (x >= 0 && x < 6 ? 1 - Math.abs(x - 2.5) / 3 : 0);
	return Math.max(one(t - at), rnd(w, seed, 5) > 0.5 ? one(t - at - 8) : 0);
};
// Mouth opening while speaking: syllables of uneven length, with short pauses.
export const talk = (f: number, seed = 0) => {
	const syl = Math.max(0, nz(f / 2.6, seed) * 1.3 + 0.15);
	const pause = nz(f / 19, seed + 9) > 0.55 ? 0 : 1;
	return Math.min(1, syl * pause);
};

// ---------- character ----------
export type Arm = [number, number]; // shoulder angle (deg, 0 = hanging, + = forward), elbow bend (+ = forearm further forward)
export type Leg = [number, number]; // hip angle (+ = forward), knee bend (+ = shin goes back)
export type View = 'front' | 'q' | 'side' | 'back';
export type Hand = 'open' | 'fist' | 'point' | 'thumb';
export type Mood = 'calm' | 'smile' | 'grin' | 'sad' | 'shock' | 'focus' | 'tense';
export type Look = {
	skin: string;
	hair: string;
	style: 'spiky' | 'swept' | 'curly' | 'short' | 'bald' | 'long' | 'bun';
	jacket: string;
	shirt: string;
	pants: string;
	shoe: string;
	tie?: string;
	glasses?: boolean;
	sweater?: boolean; // no lapels, round collar
	beard?: string;
	lanyard?: string;
	hat?: 'fedora' | 'cap' | 'army';
	hatC?: string;
	skirt?: string; // dress/skirt colour (legs then show stockings = pants colour)
	coat?: boolean; // long overcoat to the knee
};
export type Pose = {armN?: Arm; armF?: Arm; legN?: Leg; legF?: Leg; lean?: number; tilt?: number; eye?: [number, number]; handN?: Hand; handF?: Hand};

export const LOOKS: Record<string, Look> = {
	// the man on the beach: ginger-brown hair combed back, brown jacket, knitted pullover feel, red-white-blue tie, polished shoes, NO hat
	man: {skin: '#efc6a2', hair: '#a8622e', style: 'swept', jacket: '#7a5638', shirt: '#f4efe4', pants: '#5c4a3a', shoe: '#1e1418', tie: '#c0392b'},
	cleland: {skin: '#efc3a0', hair: '#d8d2ca', style: 'bald', jacket: '#f2f4f6', shirt: '#dfe8ee', pants: '#3a3a4a', shoe: '#2a1d1a', tie: '#2f4b7a', glasses: true, coat: true},
	detective: {skin: '#e8b892', hair: '#3a2a24', style: 'short', jacket: '#4a5a7a', shirt: '#f2efe6', pants: '#3a4058', shoe: '#1f1a18', tie: '#8a2a2a', hat: 'fedora', hatC: '#5a4a3c', coat: true},
	detective2: {skin: '#d9a47c', hair: '#2a1b18', style: 'short', jacket: '#6a5a3a', shirt: '#f2efe6', pants: '#4a4030', shoe: '#1f1a18', tie: '#2f5a4a', hat: 'fedora', hatC: '#3a3446'},
	police: {skin: '#efc3a0', hair: '#3a2a24', style: 'short', jacket: '#1f2f5a', shirt: '#d8e0ea', pants: '#1a2448', shoe: '#14101a', tie: '#14182a', hat: 'cap', hatC: '#1f2f5a'},
	jessica: {skin: '#f1c7a4', hair: '#4a2e22', style: 'bun', jacket: '#2f7a8a', shirt: '#f4efe4', pants: '#e8c0a0', shoe: '#5a2a2a', skirt: '#2f7a8a', sweater: true},
	nurse: {skin: '#f1c7a4', hair: '#4a2e22', style: 'bun', jacket: '#f4f4f0', shirt: '#f4efe4', pants: '#e8c0a0', shoe: '#e8e4dc', skirt: '#f4f4f0', sweater: true},
	woman: {skin: '#efc0a0', hair: '#c8843a', style: 'long', jacket: '#d8564a', shirt: '#fff4e0', pants: '#e8bc9c', shoe: '#5a2a2a', skirt: '#d8564a', sweater: true},
	woman2: {skin: '#d9a47c', hair: '#2a1b18', style: 'bun', jacket: '#7a5ac8', shirt: '#fff4e0', pants: '#c89a7a', shoe: '#2a1d1a', skirt: '#5a3aa8', sweater: true},
	walker: {skin: '#efc3a0', hair: '#5a3a24', style: 'short', jacket: '#2f6a8a', shirt: '#f2efe6', pants: '#e6dcc8', shoe: '#3a2a20', hat: 'fedora', hatC: '#d8c8a0'},
	walker2: {skin: '#e2b08a', hair: '#2a1b18', style: 'short', jacket: '#8a3a2a', shirt: '#f2efe6', pants: '#4a4030', shoe: '#1f1a18', hat: 'fedora', hatC: '#3a3a4a'},
	boxall: {skin: '#efc3a0', hair: '#3a2a24', style: 'short', jacket: '#7a7040', shirt: '#c8c09a', pants: '#6a6038', shoe: '#2a1d1a', tie: '#5a5030', hat: 'army', hatC: '#6a6038'},
	boxallOld: {skin: '#efc3a0', hair: '#9a9088', style: 'short', jacket: '#4a5a4a', shirt: '#f2efe6', pants: '#3a3a3a', shoe: '#2a1d1a', sweater: true},
	abbott: {skin: '#f0c4a4', hair: '#cfc8c0', style: 'short', jacket: '#2f4a8a', shirt: '#eaf0f6', pants: '#2a2f48', shoe: '#1f1a18', glasses: true},
	fitz: {skin: '#efc3a0', hair: '#c8a060', style: 'long', jacket: '#c8403a', shirt: '#fff4e0', pants: '#2c2a44', shoe: '#2a1d1a', glasses: true},
	webb: {skin: '#efc6a2', hair: '#a8622e', style: 'swept', jacket: '#4a5a6a', shirt: '#f4efe4', pants: '#3a3a4a', shoe: '#1e1418', tie: '#7a3a2a'},
	dorothy: {skin: '#f1c7a4', hair: '#6a3a22', style: 'bun', jacket: '#3a8a5a', shirt: '#f4efe4', pants: '#e8c0a0', shoe: '#4a2a2a', skirt: '#3a8a5a', sweater: true},
	daughter: {skin: '#efc3a0', hair: '#8a8078', style: 'short', jacket: '#5a3a7a', shirt: '#f4efe4', pants: '#2c2a44', shoe: '#2a1d1a', glasses: true, sweater: true},
	reporter: {skin: '#c98b62', hair: '#2a1b18', style: 'short', jacket: '#3a6a5a', shirt: '#fff4e0', pants: '#2c2a44', shoe: '#2a1d1a'},
	keane: {skin: '#efc3a0', hair: '#5a3a24', style: 'short', jacket: '#4a6a9a', shirt: '#c8d4e4', pants: '#3a4a6a', shoe: '#1f1a18', tie: '#1f2a44', hat: 'army', hatC: '#3a4a6a'},
	clerk: {skin: '#e2b08a', hair: '#7a6a5a', style: 'bald', jacket: '#3a3a52', shirt: '#f2efe8', pants: '#2b2940', shoe: '#1f1a18', glasses: true, hat: 'cap', hatC: '#3a3a52'},
	librarian: {skin: '#f1c7a4', hair: '#9a8a80', style: 'bun', jacket: '#8a4a6a', shirt: '#f4efe4', pants: '#c89a7a', shoe: '#2a1d1a', skirt: '#6a3a5a', glasses: true, sweater: true},
};

const YAW: Record<View, number> = {front: 0, q: 0.62, side: 1.38, back: Math.PI};
const R = 56; // head half width
const RV = 62; // head half height
const T = 112; // thigh
const S = 108; // shin
const L1 = 84; // upper arm
const L2 = 78; // forearm
const TORSO = 176;

const dir = (a: number): Pt => [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
const add = (p: Pt, d: Pt, l: number): Pt => [p[0] + d[0] * l, p[1] + d[1] * l];
const footDrop = (l: Leg) => T * Math.cos((l[0] * Math.PI) / 180) + S * Math.cos(((l[0] - l[1]) * Math.PI) / 180) + 16;

// Hairline height over the face-relative longitude lam (0 = nose).
const hairline = (lam: number, style: Look['style']) => {
	const a = Math.abs(lam);
	const fr = style === 'spiky' ? -0.36 : style === 'swept' ? (lam > 0 ? -0.52 : -0.36) : style === 'curly' ? -0.4 : style === 'bun' || style === 'long' ? -0.46 : -0.44;
	const pts: [number, number][] = [
		[0, fr],
		[0.75, fr],
		[1.35, 0.05],
		[2.1, 0.55],
		[Math.PI, 0.85],
	];
	for (let i = 1; i < pts.length; i++) {
		if (a <= pts[i][0]) {
			const t = (a - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
			const tt = t * t * (3 - 2 * t);
			return (pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * tt) * RV;
		}
	}
	return 0.6 * RV;
};

// hair highlight: dark hair gets a cool violet sheen, light hair a warm one
const hl = (h: string) => (hx(h).reduce((a, b) => a + b) < 200 ? '#4a4378' : tone(h, 1.28));

const HairCap: React.FC<{psi: number; look: Look; seed: number; sway: number}> = ({psi, look, seed, sway}) => {
	const st = look.style;
	if (st === 'bald') {
		// side/back fringe only
		const pts: Pt[] = [];
		for (let u = Math.PI / 2; u >= -Math.PI / 2; u -= Math.PI / 14) {
			const lam = u - psi;
			const back = Math.cos(lam) < -0.1 || Math.abs(Math.sin(lam)) > 0.85;
			pts.push([R * 1.05 * Math.sin(u), back ? -0.05 * RV : 0.35 * RV]);
		}
		for (let u = -Math.PI / 2; u <= Math.PI / 2; u += Math.PI / 14) pts.push([R * 1.02 * Math.sin(u), 0.4 * RV + (Math.cos(u - psi) < 0 ? 0.25 * RV : 0)]);
		return <Cut pts={pts} fill={look.hair} edge={0} seed={seed + 1} boil={0.8} />;
	}
	const big = st === 'curly' ? 1.24 : st === 'spiky' ? 1.12 : 1.1;
	const top: Pt[] = [];
	const n = st === 'curly' ? 30 : 18;
	// arc ends meet the hairline on each side, so the cap never covers the forehead in profile
	const asn = (y: number) => Math.asin(Math.max(-0.9, Math.min(0.2, (y + 0.08 * RV) / (0.95 * big * RV))));
	const aL = Math.PI - asn(hairline(-Math.PI / 2 - psi, st));
	const aR = 2 * Math.PI + asn(hairline(Math.PI / 2 - psi, st));
	for (let i = 0; i <= n; i++) {
		const a = aL + (i / n) * (aR - aL);
		let rr = big;
		if (st === 'spiky') rr += (i % 2 ? 0.13 : 0) * (0.6 + 0.4 * Math.sin(i * 1.7));
		if (st === 'curly') rr += 0.07 * Math.abs(Math.sin(i * 1.9 + seed));
		if (st === 'swept') rr += 0.05 * Math.sin(a * 2 + psi);
		const sx = Math.sin(a) < -0.3 ? sway * (1 + Math.sin(a)) * -1 : 0;
		top.push([R * rr * Math.cos(a) + sx, RV * (rr * 0.95) * Math.sin(a) - RV * 0.08]);
	}
	const line: Pt[] = [];
	for (let u = Math.PI / 2; u >= -Math.PI / 2 - 0.01; u -= Math.PI / 16) {
		const lam = u - psi;
		let y = hairline(lam, st);
		if (st === 'spiky' && Math.abs(lam) < 0.9) y += (Math.round(u * 16) % 2 ? 9 : -6);
		if (st === 'curly') y += Math.sin(u * 9) * 5;
		line.push([R * (big * 0.96) * Math.sin(u), y]);
	}
	const pts = [...top, ...line];
	return (
		<>
			<Cut pts={pts} fill={look.hair} edge={0} seed={seed + 2} boil={0.9} />
			{/* lit strands on the top-left (key light side) */}
			<Cut
				pts={[
					[-R * 0.55, -RV * 0.9],
					[-R * 0.1, -RV * 1.08],
					[R * 0.25, -RV * 1.02],
					[-R * 0.15, -RV * 0.92],
				]}
				fill={hl(look.hair)}
				edge={0}
				seed={seed + 3}
				boil={0.7}
			/>
			{st === 'curly' &&
				Array.from({length: 5}, (_, i) => (
					<Cut key={i} pts={ngon(-R * 0.7 + i * R * 0.3, -RV * (0.98 + 0.1 * Math.sin(i * 2.3)), 9, 6, 7, seed + i)} fill={hl(look.hair)} edge={0} seed={seed + 10 + i} boil={0.6} />
				))}
			{st === 'bun' && <Cut pts={ngon(-Math.sin(psi) * R * 0.7, -RV * 1.15, 26, 22, 10, seed)} fill={look.hair} edge={0} seed={seed + 4} />}
		</>
	);
};

const HairBack: React.FC<{psi: number; look: Look; seed: number; sway: number}> = ({psi, look, seed, sway}) => {
	if (look.style === 'long')
		return (
			<Cut
				pts={[
					[-R * 1.1 - Math.sin(psi) * 10, -RV * 0.4],
					[R * 1.1 - Math.sin(psi) * 30, -RV * 0.4],
					[R * 1.05 - Math.sin(psi) * 40 + sway, RV * 1.6],
					[-R * 1.15 - Math.sin(psi) * 20 + sway, RV * 1.7],
				]}
				fill={tone(look.hair, 0.85)}
				edge={0}
				seed={seed + 5}
			/>
		);
	if (look.style === 'curly')
		return <Cut pts={ngon(-Math.sin(psi) * 16, -RV * 0.2, R * 1.32, RV * 1.15, 16, seed, 0.08)} fill={tone(look.hair, 0.9)} edge={0} seed={seed + 6} />;
	return null;
};

const HandShape: React.FC<{at: Pt; a: number; skin: string; kind: Hand; seed: number; flip?: boolean}> = ({at, a, skin, kind, seed, flip}) => {
	const m = flip ? -1 : 1;
	return (
		<g transform={`translate(${at[0]} ${at[1]}) rotate(${-a})`}>
			{kind === 'point' && <Cut pts={strip([0, 8], [4 * m, 40], 9, 7)} fill={skin} edge={0} seed={seed + 1} />}
			{kind === 'thumb' && <Cut pts={strip([0, 0], [-4 * m, -26], 10, 8)} fill={skin} edge={0} seed={seed + 1} />}
			<Cut
				pts={
					kind === 'open'
						? [[-11, -4], [11, -4], [14, 14], [9, 30], [0, 33], [-8, 30], [-13, 16]]
						: [[-12, -4], [12, -4], [14, 10], [10, 20], [-8, 21], [-14, 10]]
				}
				fill={skin}
				edge={0}
				seed={seed}
			/>
			<Cut pts={strip([8 * m, 0], [17 * m, 13], 8, 6)} fill={tone(skin, 0.9)} edge={0} seed={seed + 2} />
		</g>
	);
};

const ArmShape: React.FC<{sh: Pt; arm: Arm; look: Look; seed: number; hand: Hand; dark?: number; hold?: React.ReactNode; flip?: boolean}> = ({sh, arm, look, seed, hand, dark = 1, hold, flip}) => {
	const el = add(sh, dir(arm[0]), L1);
	const wr = add(el, dir(arm[0] + arm[1]), L2);
	const c = tone(look.jacket, 0.96 * dark);
	const cuff = add(el, dir(arm[0] + arm[1]), L2 - 12);
	const folded = Math.abs(arm[1]) > 35;
	return (
		<g>
			<Cut pts={strip(sh, el, 34, 28)} fill={c} edge={0} seed={seed} />
			<Cut pts={ngon(el[0], el[1], 15, 15, 8, seed)} fill={c} edge={0} seed={seed + 1} />
			<Cut pts={strip(el, cuff, 28, 24)} fill={c} edge={0} seed={seed + 2} />
			{/* sleeve crease at the elbow, deeper when the arm bends */}
			{folded && <Cut pts={strip(add(el, dir(arm[0]), -16), add(el, dir(arm[0] + arm[1]), 14), 5, 2)} fill={tone(look.jacket, 0.72 * dark)} edge={0} seed={seed + 3} />}
			<Cut pts={strip(cuff, add(cuff, dir(arm[0] + arm[1]), 8), 23, 21)} fill={look.sweater ? tone(look.jacket, 0.85) : look.shirt} edge={0} seed={seed + 4} />
			<HandShape at={add(wr, dir(arm[0] + arm[1]), -4)} a={arm[0] + arm[1]} skin={dark < 1 ? tone(look.skin, dark) : look.skin} kind={hand} seed={seed + 5} flip={flip} />
			{hold && <g transform={`translate(${wr[0]} ${wr[1] + 10})`}>{hold}</g>}
		</g>
	);
};

const LegShape: React.FC<{hip: Pt; leg: Leg; look: Look; seed: number; front: boolean; dark?: number}> = ({hip, leg, look, seed, front, dark = 1}) => {
	const kn = add(hip, dir(leg[0]), T);
	const an = add(kn, dir(leg[0] - leg[1]), S);
	const p = tone(look.pants, dark);
	return (
		<g>
			<Cut pts={strip(hip, kn, 40, 32)} fill={p} edge={0} seed={seed} />
			<Cut pts={ngon(kn[0], kn[1], 16, 16, 8, seed)} fill={p} edge={0} seed={seed + 1} />
			<Cut pts={strip(kn, an, 32, 30)} fill={p} edge={0} seed={seed + 2} />
			{leg[1] > 20 && <Cut pts={strip(add(kn, dir(leg[0]), -22), add(kn, dir(leg[0] - leg[1]), 16), 4, 2)} fill={tone(look.pants, 0.7 * dark)} edge={0} seed={seed + 3} />}
			{front ? (
				<Cut pts={[[an[0] - 20, an[1] - 6], [an[0] + 20, an[1] - 6], [an[0] + 22, an[1] + 12], [an[0] - 22, an[1] + 12]]} fill={tone(look.shoe, dark)} edge={0} seed={seed + 4} />
			) : (
				<Cut pts={[[an[0] - 18, an[1] - 8], [an[0] + 14, an[1] - 8], [an[0] + 42, an[1] + 4], [an[0] + 44, an[1] + 15], [an[0] - 20, an[1] + 15]]} fill={tone(look.shoe, dark)} edge={0} seed={seed + 4} />
			)}
		</g>
	);
};

const Face: React.FC<{psi: number; look: Look; mood: Mood; mouth: number; lid: number; eye: [number, number]; seed: number}> = ({psi, look, mood, mouth, lid, eye, seed}) => {
	if (psi > 2.2) return null;
	const els: React.ReactNode[] = [];
	const brow = {calm: 0, smile: -2, grin: -4, sad: 10, shock: -10, focus: 8, tense: 12}[mood];
	[-0.46, 0.46].forEach((th, i) => {
		const u = th + psi;
		const c = Math.cos(u);
		if (c < 0.12) return;
		const x = R * 0.92 * Math.sin(u);
		const rx = 12.5 * (0.3 + 0.7 * c);
		const ry = mood === 'shock' ? 17 : 15;
		const op = 1 - lid;
		els.push(
			<g key={`e${i}`}>
				<Cut pts={ngon(x, -6, rx, ry * Math.max(0.12, op), 10, seed + i)} fill="#fffaf0" edge={0} seed={seed + 20 + i} boil={0.4} />
				{op > 0.3 && <Cut pts={ngon(x + eye[0] * 4 * c + Math.sin(psi) * 3, -5 + eye[1] * 4, rx * 0.55, 8.5 * op, 8, seed + i + 2)} fill="#1a1430" edge={0} seed={seed + 22 + i} boil={0.3} />}
				{op > 0.3 && <circle cx={x + eye[0] * 4 * c + Math.sin(psi) * 3 - 2} cy={-8 + eye[1] * 4} r={2.4} fill="#fff" />}
				{/* brow: inner end follows mood */}
				<Cut
					pts={strip([x - rx * 1.1, -25 - (th < 0 ? brow : -brow * 0) * 0.3 + (th < 0 ? 0 : brow * 0.5)], [x + rx * 1.1, -25 + (th < 0 ? brow * 0.5 : -brow * 0.3)], 6, 5)}
					fill={tone(look.hair === '#cfc6be' ? '#7a7066' : look.hair, 1)}
					edge={0}
					seed={seed + 24 + i}
					boil={0.4}
				/>
				{look.glasses && <polygon points={ngon(x, -6, rx + 7, 19, 10, seed + i).map((p) => p.join(',')).join(' ')} fill="none" stroke="#231a33" strokeWidth={4} />}
			</g>,
		);
	});
	if (look.glasses && psi < 1) {
		const a = R * 0.92 * Math.sin(-0.46 + psi);
		const b = R * 0.92 * Math.sin(0.46 + psi);
		els.push(<line key="br" x1={a + 10} y1={-8} x2={b - 10} y2={-8} stroke="#231a33" strokeWidth={4} />);
	}
	// nose
	const nx = R * Math.sin(psi);
	els.push(
		psi < 0.2 ? (
			<Cut key="n" pts={[[nx - 6, 12], [nx + 6, 12], [nx, -2]]} fill={tone(look.skin, 0.84)} edge={0} seed={seed + 30} boil={0.4} />
		) : (
			<Cut key="n" pts={[[nx - 6, -8], [nx + 4 + 12 * Math.sin(psi), 10], [nx + 2, 16], [nx - 8, 14]]} fill={tone(look.skin, 0.88)} edge={0} seed={seed + 30} boil={0.4} />
		),
	);
	// cheek blush
	els.push(<Cut key="ch" pts={ngon(R * 0.7 * Math.sin(-0.7 + psi), 16, 10 * (0.4 + 0.6 * Math.cos(-0.7 + psi)), 6, 7, seed)} fill="#f08a7a" opacity={0.45} edge={0} seed={seed + 31} boil={0.3} />);
	// mouth
	const mx = R * 0.86 * Math.sin(psi);
	const mw = 15 * (0.45 + 0.55 * Math.cos(psi));
	const smile = {calm: 2, smile: 6, grin: 9, sad: -5, shock: 0, focus: 0, tense: -2}[mood];
	const open = Math.max(mouth, mood === 'grin' ? 0.55 : mood === 'shock' ? 0.8 : 0);
	if (open > 0.08) {
		els.push(
			<g key="m">
				<Cut pts={[[mx - mw, 30 - smile * 0.4], [mx, 30 + smile * 0.3 - 2], [mx + mw, 30 - smile * 0.4], [mx + mw * 0.6, 31 + open * 13], [mx - mw * 0.6, 31 + open * 13]]} fill="#5a1e2e" edge={0} seed={seed + 32} boil={0.4} />
				{open > 0.4 && <Cut pts={[[mx - mw * 0.4, 31 + open * 11], [mx + mw * 0.4, 31 + open * 11], [mx, 31 + open * 6]]} fill="#e8707a" edge={0} seed={seed + 33} boil={0.3} />}
				{mood === 'grin' && <Cut pts={[[mx - mw * 0.8, 31 - smile * 0.3], [mx + mw * 0.8, 31 - smile * 0.3], [mx + mw * 0.6, 35], [mx - mw * 0.6, 35]]} fill="#fffaf0" edge={0} seed={seed + 34} boil={0.3} />}
			</g>,
		);
	} else {
		els.push(<Cut key="m" pts={[[mx - mw, 30 - smile], [mx, 31 + smile * 0.4], [mx + mw, 30 - smile], [mx + mw * 0.9, 33 - smile], [mx, 35 + smile * 0.4], [mx - mw * 0.9, 33 - smile]]} fill="#7a2a36" edge={0} seed={seed + 32} boil={0.4} />);
	}
	return <>{els}</>;
};

const Hat: React.FC<{psi: number; kind: 'fedora' | 'cap' | 'army'; c: string; seed: number}> = ({psi, kind, c, seed}) => {
	if (psi > 2.2 && kind !== 'fedora') return null;
	const fwd = Math.sin(psi);
	const cw = 0.55 + 0.45 * Math.abs(Math.cos(psi));
	if (kind === 'fedora')
		return (
			<g>
				<Cut pts={[[-R * 1.45 + fwd * 4, -RV * 0.72], [R * 1.45 + fwd * 22, -RV * 0.8], [R * 1.3 + fwd * 20, -RV * 0.66], [-R * 1.3, -RV * 0.6]]} fill={tone(c, 0.85)} seed={seed} />
				<Cut pts={[[-R * 0.82, -RV * 0.72], [-R * 0.86, -RV * 1.5], [-R * 0.2, -RV * 1.62], [R * 0.1 + fwd * 6, -RV * 1.48], [R * 0.36, -RV * 1.62], [R * 0.86, -RV * 1.46], [R * 0.84, -RV * 0.76]]} fill={c} seed={seed + 1} />
				<Cut pts={[[-R * 0.84, -RV * 0.98], [R * 0.86, -RV * 1.0], [R * 0.84, -RV * 0.8], [-R * 0.82, -RV * 0.78]]} fill={tone(c, 0.55)} seed={seed + 2} />
				<Cut pts={[[-R * 0.7, -RV * 1.42], [-R * 0.4, -RV * 1.54], [-R * 0.46, -RV * 1.05], [-R * 0.7, -RV * 1.02]]} fill={tone(c, 1.2)} seed={seed + 3} />
			</g>
		);
	// peaked cap (police) / army peaked cap
	return (
		<g>
			<Cut pts={[[-R * 1.02 * cw, -RV * 0.72], [-R * 1.15 * cw, -RV * 1.28], [R * 1.15 * cw + fwd * 10, -RV * 1.32], [R * 1.02 * cw + fwd * 6, -RV * 0.74]]} fill={c} seed={seed} />
			<Cut pts={[[-R * 1.0 * cw, -RV * 0.9], [R * 1.0 * cw + fwd * 6, -RV * 0.92], [R * 1.0 * cw + fwd * 6, -RV * 0.72], [-R * 1.0 * cw, -RV * 0.7]]} fill={kind === 'army' ? '#7a2a2a' : '#1a1a2a'} seed={seed + 1} />
			{psi < 2 && <Cut pts={[[-R * 0.6 + fwd * 30, -RV * 0.74], [R * 0.6 + fwd * 52, -RV * 0.74], [R * 0.5 + fwd * 60, -RV * 0.58], [-R * 0.4 + fwd * 30, -RV * 0.62]]} fill="#1a1626" seed={seed + 2} />}
			{psi < 2 && <Cut pts={ngon(fwd * R * 0.7, -RV * 1.05, 8, 9, 6, seed)} fill={PAL_BADGE} seed={seed + 3} />}
		</g>
	);
};
const PAL_BADGE = '#f2c14a';

const Head: React.FC<{psi: number; look: Look; mood: Mood; mouth: number; lid: number; eye: [number, number]; seed: number; sway: number}> = (p) => {
	const {psi, look, seed} = p;
	const pts: Pt[] = Array.from({length: 16}, (_, i) => {
		const a = (i / 16) * Math.PI * 2;
		const low = Math.max(0, Math.sin(a));
		return [R * Math.cos(a) * (1 - 0.2 * low) + Math.sin(psi) * low * 10, RV * Math.sin(a) * (1 + 0.06 * low)];
	});
	const ears: React.ReactNode[] = [];
	[-Math.PI / 2, Math.PI / 2].forEach((l, i) => {
		const u = l + psi;
		const depth = Math.cos(u);
		if (depth < -0.3) return;
		const x = R * 0.98 * Math.sin(u);
		ears.push(<Cut key={i} pts={ngon(x, 6, 9 + 5 * Math.abs(depth) + (1 - Math.abs(depth)) * 3, 15, 8, seed + i)} fill={tone(look.skin, 0.92)} edge={0} seed={seed + 40 + i} boil={0.4} />);
	});
	return (
		<g>
			<HairBack psi={psi} look={look} seed={seed} sway={p.sway} />
			{ears}
			<Cut pts={pts} fill={look.skin} edge={0} seed={seed + 41} boil={0.6} />
			{/* soft form shadow on the side away from the key light */}
			<Cut pts={[[R * 0.55, -RV * 0.6], [R * 0.95, -RV * 0.1], [R * 0.8, RV * 0.55], [R * 0.45, RV * 0.9], [R * 0.7, RV * 0.2]]} fill={tone(look.skin, 0.86)} opacity={0.8} edge={0} seed={seed + 42} boil={0.4} />
			{look.beard && psi < 2 && <Cut pts={[[-R * 0.75 + Math.sin(psi) * 20, 10], [R * 0.75 + Math.sin(psi) * 20, 10], [R * 0.6 + Math.sin(psi) * 24, RV * 0.85], [Math.sin(psi) * 26, RV * 1.08], [-R * 0.55 + Math.sin(psi) * 20, RV * 0.85]]} fill={look.beard} edge={0} seed={seed + 43} />}
			<Face psi={psi} look={look} mood={p.mood} mouth={p.mouth} lid={p.lid} eye={p.eye} seed={seed} />
			<HairCap psi={psi} look={look} seed={seed} sway={p.sway} />
			{look.hat && <Hat psi={psi} kind={look.hat} c={look.hatC ?? '#4a3a30'} seed={seed + 80} />}
		</g>
	);
};

export type ToonProps = {
	x: number;
	ground?: number; // feet on this y (standing); ignored when hip is given
	hip?: number; // hip y (seated)
	s?: number;
	view?: View;
	facing?: 1 | -1;
	look: Look;
	pose?: Pose;
	mood?: Mood;
	talking?: boolean;
	seed?: number;
	r?: number;
	cast?: {floor: number; sx: number; sy?: number; o?: number};
	dropO?: number;
	holdN?: React.ReactNode;
	holdF?: React.ReactNode;
	breathe?: boolean;
	ghost?: boolean;
	behind?: React.ReactNode;
	closed?: boolean; // eyes shut (sleeping / dead)
	collar?: React.ReactNode; // drawn on the near collar (torso space)
};

export const Toon: React.FC<ToonProps> = ({x, ground = 1500, hip, s = 1, view = 'q', facing = 1, look, pose = {}, mood = 'calm', talking, seed = 0, r = 7, cast, dropO = 0.28, holdN, holdF, breathe = true, closed, collar}) => {
	const f = useCurrentFrame();
	const psi = YAW[view];
	const legN: Leg = pose.legN ?? [3, 4];
	const legF: Leg = pose.legF ?? [-3, 4];
	const hipY = hip ?? ground - Math.max(footDrop(legN), footDrop(legF)) * s;
	const br = breathe ? nz(f / 22, seed) * 1.6 : 0;
	const lean = (pose.lean ?? 0) + (breathe ? nz(f / 37, seed + 3) * 1.2 : 0);
	const tilt = (pose.tilt ?? 0) + (breathe ? nz(f / 29, seed + 5) * 2.5 : 0);
	const lid = closed ? 1 : blink(f, seed);
	const mouth = talking ? talk(f, seed) : 0;
	const eye = pose.eye ?? [nz(f / 45, seed + 7) * 0.4 + (view === 'front' ? 0 : 0.4), nz(f / 53, seed + 8) * 0.25];
	const cw = Math.abs(Math.cos(psi));
	const tw = 0.5 + 0.5 * cw;
	const SW = 56 * tw;
	const sinp = Math.sin(psi);
	const isBack = view === 'back';
	const shY = -TORSO + 12;
	const shN: Pt = [-(view === 'front' || isBack ? SW - 6 : SW * cw * 0.95), shY];
	const shF: Pt = [view === 'front' || isBack ? SW - 6 : SW * cw * 0.95 + 4, shY + 2];
	const hipN: Pt = [-(view === 'front' || isBack ? 20 : 20 * cw), 0];
	const hipF: Pt = [view === 'front' || isBack ? 20 : 20 * cw, 0];
	const front = view === 'front' || isBack;
	const sideDraw = !front; // far limbs behind torso
	const dk = 0.82; // far limbs slightly darker (depth)
	const armN = pose.armN ?? [6 + nz(f / 41, seed + 11) * 3, 12];
	const armF = pose.armF ?? [-6 + nz(f / 47, seed + 13) * 3, 10];
	const handN = pose.handN ?? 'open';
	const handF = pose.handF ?? 'open';
	const sway = nz(f / 17, seed + 2) * 2;

	// torso (jacket) — hem flares a little with the stride
	const flare = Math.abs((legN[0] - legF[0]) / 40) * 6;
	const fb = sinp * 7;
	const torso: Pt[] = [
		[-SW + 6, -TORSO + 4],
		[-SW * 0.42, -TORSO - 4 + br],
		[SW * 0.42, -TORSO - 4 + br],
		[SW - 6, -TORSO + 4],
		[SW + 3, -TORSO + 26],
		[SW * 0.88 + fb, -78],
		[SW * 0.9 + fb + flare, 14],
		[-SW * 0.9 - flare, 14],
		[-SW * 0.86, -78],
		[-SW - 3, -TORSO + 26],
	];
	const x0 = front ? 0 : SW * sinp * 0.55;
	const ws = (isBack ? 0 : 20 * (0.35 + 0.65 * cw)) + 2;
	const J = look.jacket;
	const torsoArt = (
		<g>
			<Cut pts={torso} fill={J} edge={0} seed={seed + 50} />
			{/* side shading on the far side, lit edge on the key side */}
			<Cut pts={[[SW * 0.55 + fb, -TORSO + 10], [SW + 3, -TORSO + 26], [SW * 0.9 + fb + flare, 14], [SW * 0.6 + fb, 14]]} fill={tone(J, 0.8)} edge={0} seed={seed + 51} />
			<Cut pts={[[-SW + 8, -TORSO + 10], [-SW + 22, -TORSO + 14], [-SW * 0.78, 10], [-SW * 0.88, 10]]} fill={tone(J, 1.18)} edge={0} seed={seed + 52} />
			{isBack ? (
				<>
					<Cut pts={strip([0, -TORSO + 8], [0, 12], 3, 3)} fill={tone(J, 0.75)} edge={0} seed={seed + 53} />
					<Cut pts={[[-SW * 0.45, -TORSO - 2], [SW * 0.45, -TORSO - 2], [SW * 0.38, -TORSO + 14], [-SW * 0.38, -TORSO + 14]]} fill={tone(J, 0.85)} edge={0} seed={seed + 54} />
				</>
			) : look.sweater ? (
				<>
					<Cut pts={[[x0 - ws, -TORSO - 2], [x0 + ws, -TORSO - 2], [x0 + ws * 0.7, -TORSO + 14], [x0 - ws * 0.7, -TORSO + 14]]} fill={tone(J, 0.82)} edge={0} seed={seed + 55} />
					<Cut pts={strip([-SW * 0.8, -36], [SW * 0.8 + fb, -36], 5, 5)} fill={tone(J, 0.86)} edge={0} seed={seed + 56} />
					<Cut pts={strip([-SW * 0.8, -20], [SW * 0.8 + fb, -20], 5, 5)} fill={tone(J, 0.86)} edge={0} seed={seed + 57} />
				</>
			) : (
				<>
					<Cut pts={[[x0 - ws, -TORSO - 2], [x0 + ws, -TORSO - 2], [x0 + 2, -88], [x0 - 2, -88]]} fill={look.shirt} edge={0} seed={seed + 58} />
					{look.tie && <Cut pts={[[x0 - 5, -TORSO + 2], [x0 + 5, -TORSO + 2], [x0 + 7, -98], [x0, -88], [x0 - 7, -98]]} fill={look.tie} edge={0} seed={seed + 59} />}
					{/* lapels */}
					<Cut pts={[[x0 - ws - 2, -TORSO - 2], [x0 - ws - 14 * (0.5 + 0.5 * cw), -TORSO + 30], [x0 - 4, -90]]} fill={tone(J, 0.84)} edge={0} seed={seed + 60} />
					{cw > 0.3 && <Cut pts={[[x0 + ws + 2, -TORSO - 2], [x0 + ws + 14 * cw, -TORSO + 30], [x0 + 4, -90]]} fill={tone(J, 0.9)} edge={0} seed={seed + 61} />}
					<Cut pts={ngon(x0 + 1, -72, 4, 4, 6, seed)} fill={tone(J, 0.6)} edge={0} seed={seed + 62} />
					<Cut pts={ngon(x0 + 2, -44, 4, 4, 6, seed + 1)} fill={tone(J, 0.6)} edge={0} seed={seed + 63} />
					{/* pocket */}
					<Cut pts={strip([-SW * 0.75, -34], [-SW * 0.2, -32], 4, 4)} fill={tone(J, 0.7)} edge={0} seed={seed + 64} />
					{/* fabric fold under the near arm */}
					<Cut pts={[[-SW * 0.6, -120], [-SW * 0.45, -96], [-SW * 0.7, -60]]} fill={tone(J, 0.88)} edge={0} seed={seed + 65} />
				</>
			)}
			{look.lanyard && !isBack && (
				<>
					<Cut pts={[[x0 - ws, -TORSO], [x0 - 4, -98], [x0 + 4, -98], [x0 + ws, -TORSO], [x0 + ws - 5, -TORSO], [x0, -104], [x0 - ws + 5, -TORSO]]} fill={look.lanyard} edge={0} seed={seed + 66} />
					<Cut pts={[[x0 - 14, -98], [x0 + 14, -98], [x0 + 14, -66], [x0 - 14, -66]]} fill="#fffaf0" edge={0} seed={seed + 67} />
				</>
			)}
		</g>
	);

	const neck = <Cut pts={strip([sinp * 5, -TORSO + 4], [sinp * 8, -TORSO - 26], 26, 24)} fill={tone(look.skin, 0.88)} edge={0} seed={seed + 70} />;
	const head = (
		<g transform={`translate(${sinp * 9} ${-TORSO - 76 + br * 0.5}) rotate(${tilt} 0 ${RV})`}>
			<Head psi={psi} look={look} mood={mood} mouth={mouth} lid={lid} eye={eye} seed={seed + 100} sway={sway} />
		</g>
	);

	const farArm = <ArmShape sh={shF} arm={armF} look={look} seed={seed + 200} hand={handF} dark={sideDraw ? dk : 1} hold={holdF} flip />;
	const nearArm = <ArmShape sh={shN} arm={armN} look={look} seed={seed + 220} hand={handN} hold={holdN} />;
	const kneeN = add(hipN, dir(legN[0]), T);
	const kneeF = add(hipF, dir(legF[0]), T);
	const hemDrop = look.coat ? 40 : 22;
	const skirtPts: Pt[] = hull([
		[-SW * 0.86, -40],
		[SW * 0.9 + fb, -40],
		[kneeN[0] - 30, kneeN[1] + hemDrop],
		[kneeN[0] + 30, kneeN[1] + hemDrop],
		[kneeF[0] - 30, kneeF[1] + hemDrop],
		[kneeF[0] + 30, kneeF[1] + hemDrop],
	]);
	const skirtC = look.skirt ?? (look.coat ? look.jacket : undefined);
	const legs = (
		<>
			<LegShape hip={hipF} leg={legF} look={look} seed={seed + 240} front={front} dark={sideDraw ? dk : 1} />
			<LegShape hip={hipN} leg={legN} look={look} seed={seed + 260} front={front} />
			{skirtC && (
				<g transform={`rotate(${lean * 0.3})`}>
					<Cut pts={skirtPts} fill={skirtC} seed={seed + 280} />
					<Cut pts={[skirtPts[0], [skirtPts[0][0] + 14, skirtPts[0][1]], [skirtPts[0][0] + 22, kneeN[1] + hemDrop - 4], [skirtPts[0][0] + 4, kneeN[1] + hemDrop - 4]]} fill={tone(skirtC, 1.15)} seed={seed + 281} />
				</g>
			)}
		</>
	);

	return (
		<Obj r={r} cast={cast} dropO={dropO} drop={[6, 8]}>
			<g transform={`translate(${x} ${hipY}) scale(${s * facing} ${s})`}>
				{sideDraw && <g transform={`rotate(${lean})`}>{farArm}</g>}
				{legs}
				<g transform={`rotate(${lean})`}>
					{torsoArt}
					{neck}
					{head}
					{collar && <g transform={`translate(${SW * 0.15} ${-TORSO + 14})`}>{collar}</g>}
					{!sideDraw && farArm}
					{nearArm}
				</g>
			</g>
		</Obj>
	);
};

// convex hull (monotone chain) for garment silhouettes
const hull = (pts: Pt[]): Pt[] => {
	const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
	const lo: Pt[] = [];
	for (const q of p) {
		while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
		lo.push(q);
	}
	const up: Pt[] = [];
	for (const q of [...p].reverse()) {
		while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
		up.push(q);
	}
	return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

// ---------- motion presets (all organic: seeded noise layered on the base pose) ----------
export const walkPose = (phase: number, amt = 1, seed = 0): Pose => {
	const a = phase * Math.PI * 2;
	const s = Math.sin(a);
	const c = Math.cos(a);
	const v = 1 + rnd(Math.floor(phase * 2), seed, 1) * 0.12; // each step a little different
	return {
		lean: 4 * amt,
		legN: [26 * s * amt * v, (Math.max(0, -c) * 46 + 6) * amt],
		legF: [-26 * s * amt * v, (Math.max(0, c) * 46 + 6) * amt],
		armN: [-24 * s * amt * v, 22],
		armF: [24 * s * amt * v, 22],
	};
};
export const walkBob = (phase: number, amt = 1) => -Math.abs(Math.cos(phase * Math.PI * 2)) * 7 * amt;

// Seated: thighs forward, shins down. Hip height = seat top.
// Reclined on the sand against a wall: legs straight out, feet crossed, torso back. Give hip = sand y - 18.
export const reclined = (extra: Pose = {}): Pose => ({lean: -24, tilt: 10, legN: [90, 2], legF: [84, -2], armN: [12, 10], armF: [6, 8], ...extra});

export const seated = (extra: Pose = {}): Pose => ({lean: 4, legN: [86, 84], legF: [80, 80], armN: [40, 50], armF: [34, 54], ...extra});
