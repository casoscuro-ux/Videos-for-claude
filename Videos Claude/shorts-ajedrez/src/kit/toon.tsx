import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, rnd, strip} from './paper';
import {Obj} from './obj';
import {GothamHead, HeadProps, WittyHead} from './portraits';

// ---------- colour ----------
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// k<1: darker and cooler (shadows turn violet, never grey); k>1: lighter and warmer.
export const tone = (h: string, k: number) => {
	if (h.startsWith('url(')) return h; // pattern fills (Rey Enigma's checkered suit) stay as they are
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
export type Mood = 'calm' | 'smile' | 'grin' | 'sad' | 'shock' | 'focus' | 'tense' | 'angry';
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
	bigBeard?: boolean; // long bushy beard (older Fischer)
	mustache?: string;
	brows?: number; // brow thickness multiplier
	helmet?: boolean; // astronaut glass helmet
	part?: boolean; // slick side-parted hair (1920s)
	portrait?: 'gotham' | 'witty' | React.FC<HeadProps>; // caricature head drawn from photos (portraits.tsx)
	head?: number; // head size multiplier (children)
	vest?: string; // waistcoat over the shirt-coloured jacket
	plaid?: [string, string]; // jacket check lines
	collar?: boolean; // with sweater: open shirt collar showing at the neck
	hoodie?: boolean; // with sweater: hood, zip, strings, pocket
	print?: [string, string, string]; // with sweater: open collar, buttons and a printed pattern in these colours
	faceless?: boolean; // full-face mask: no eyes, brows, nose or mouth
};
export type Pose = {armN?: Arm; armF?: Arm; legN?: Leg; legF?: Leg; lean?: number; tilt?: number; eye?: [number, number]; handN?: Hand; handF?: Hand; lap?: number; cover?: number}; // cover 0..1: both palms over the eyes, seen from the front
// // lap: thigh foreshortening for people seated facing the camera (front/back views)

export const LOOKS: Record<string, Look> = {
	// Hikaru: black spiky hair, cobalt blazer, white shirt
	hikaru: {skin: '#f3c9a0', hair: '#1c1830', style: 'spiky', jacket: '#2f5fd0', shirt: '#f6f1e6', pants: '#2b2f52', shoe: '#2a1d1a'},
	// Gukesh: big curly hair, warm brown skin, burgundy blazer
	gukesh: {skin: '#b9784e', hair: '#20152a', style: 'curly', jacket: '#b8323f', shirt: '#f4efe4', pants: '#26233f', shoe: '#2a1d1a'},
	// Carlsen: light swept hair, slate-teal suit, tie
	carlsen: {skin: '#f2c7a6', hair: '#b98652', style: 'swept', jacket: '#1f7a86', shirt: '#eef2f4', pants: '#24364a', shoe: '#2c201c', tie: '#16304f'},
	arbiter: {skin: '#e2b08a', hair: '#cfc6be', style: 'bald', jacket: '#3d3a52', shirt: '#f2efe8', pants: '#2b2940', shoe: '#1f1a18', glasses: true, lanyard: '#f2b632'},
	runner: {skin: '#d9a47c', hair: '#3b2a24', style: 'short', jacket: '#6a4fa8', shirt: '#f1eee6', pants: '#2c2a44', shoe: '#2a1d1a', glasses: true},
	host: {skin: '#c98b62', hair: '#2a1b18', style: 'bun', jacket: '#f08a2a', shirt: '#fff4e0', pants: '#2c2a44', shoe: '#3a1f1a', sweater: true},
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
const footDrop = (l: Leg, T: number) => T * Math.cos((l[0] * Math.PI) / 180) + S * Math.cos(((l[0] - l[1]) * Math.PI) / 180) + 16;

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
			pts.push([R * 0.97 * Math.sin(u), back ? -0.05 * RV : 0.35 * RV]);
		}
		for (let u = -Math.PI / 2; u <= Math.PI / 2; u += Math.PI / 14) pts.push([R * 0.97 * Math.sin(u), 0.4 * RV + (Math.cos(u - psi) < 0 ? 0.25 * RV : 0)]);
		return <Cut pts={pts} fill={look.hair} edge={0} seed={seed + 1} boil={0.8} />;
	}
	const big = st === 'curly' || st === 'spiky' ? 1.03 : 1.0; // hair never wider than the head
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
			{look.print && [0, 1, 2, 3, 4, 5].map((i) => { const up = i < 3, q = add(up ? sh : el, dir(up ? arm[0] : arm[0] + arm[1]), 14 + (i % 3) * 22), w = i % 2 ? 6 : -6; return <Cut key={i} pts={ngon(q[0] + w, q[1], i % 3 ? 7 : 5, 4, 4, seed + i, 0.1, i * 1.3)} fill={look.print![i === 2 ? 1 : i === 5 ? 2 : 0]} edge={0} seed={seed + 10 + i} boil={0.3} />; })}
			{/* sleeve crease at the elbow, deeper when the arm bends */}
			{folded && <Cut pts={strip(add(el, dir(arm[0]), -16), add(el, dir(arm[0] + arm[1]), 14), 5, 2)} fill={tone(look.jacket, 0.72 * dark)} edge={0} seed={seed + 3} />}
			<Cut pts={strip(cuff, add(cuff, dir(arm[0] + arm[1]), 8), 23, 21)} fill={look.sweater ? tone(look.jacket, 0.85) : look.shirt} edge={0} seed={seed + 4} />
			<HandShape at={add(wr, dir(arm[0] + arm[1]), -4)} a={arm[0] + arm[1]} skin={dark < 1 ? tone(look.skin, dark) : look.skin} kind={hand} seed={seed + 5} flip={flip} />
			{hold && <g transform={`translate(${wr[0]} ${wr[1] + 10})`}>{hold}</g>}
		</g>
	);
};

const LegShape: React.FC<{hip: Pt; leg: Leg; look: Look; seed: number; front: boolean; dark?: number; T: number}> = ({hip, leg, look, seed, front, dark = 1, T}) => {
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
	if (psi > 2.2 || look.faceless) return null;
	const els: React.ReactNode[] = [];
	const brow = {calm: 0, smile: -2, grin: -4, sad: 10, shock: -10, focus: 8, tense: 12, angry: 13}[mood];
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
					pts={strip([x - rx * 1.1, -25 - (th < 0 ? brow : -brow * 0) * 0.3 + (th < 0 ? 0 : brow * 0.5)], [x + rx * 1.1, -25 + (th < 0 ? brow * 0.5 : -brow * 0.3)], 6 * (look.brows ?? 1), 5 * (look.brows ?? 1))}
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
	const smile = {calm: 2, smile: 6, grin: 9, sad: -5, shock: 0, focus: 0, tense: -2, angry: -5}[mood];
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
			{look.beard && psi < 2 && !look.bigBeard && <Cut pts={[[-R * 0.75 + Math.sin(psi) * 20, 10], [R * 0.75 + Math.sin(psi) * 20, 10], [R * 0.6 + Math.sin(psi) * 24, RV * 0.85], [Math.sin(psi) * 26, RV * 1.08], [-R * 0.55 + Math.sin(psi) * 20, RV * 0.85]]} fill={look.beard} edge={0} seed={seed + 43} />}
			{look.beard && look.bigBeard && psi < 2.2 && (
				<>
					<Cut pts={[[-R * 1.0 + Math.sin(psi) * 14, -4], [R * 1.0 + Math.sin(psi) * 14, -4], [R * 0.95 + Math.sin(psi) * 24, RV * 0.9], [R * 0.6 + Math.sin(psi) * 30, RV * 1.45], [Math.sin(psi) * 32, RV * 1.75], [-R * 0.55 + Math.sin(psi) * 26, RV * 1.5], [-R * 0.95 + Math.sin(psi) * 18, RV * 0.9]]} fill={look.beard} edge={0} seed={seed + 43} boil={1.3} />
					{[0, 1, 2, 3].map((i) => (
						<Cut key={i} pts={strip([(-0.6 + i * 0.4) * R + Math.sin(psi) * 22, RV * 0.6], [(-0.5 + i * 0.33) * R + Math.sin(psi) * 30, RV * (1.25 + (i % 2) * 0.25)], 6, 3)} fill={tone(look.beard!, 1.18)} edge={0} seed={seed + 44 + i} boil={0.8} />
					))}
				</>
			)}
			<Face psi={psi} look={look} mood={p.mood} mouth={p.mouth} lid={p.lid} eye={p.eye} seed={seed} />
			{look.mustache && psi < 2 && (
				<Cut pts={[[R * 0.86 * Math.sin(psi) - 22, 27], [R * 0.86 * Math.sin(psi) - 8, 16], [R * 0.86 * Math.sin(psi), 19], [R * 0.86 * Math.sin(psi) + 8, 16], [R * 0.86 * Math.sin(psi) + 22, 27], [R * 0.86 * Math.sin(psi), 24]]} fill={look.mustache} edge={0} seed={seed + 48} boil={0.5} />
			)}
			<HairCap psi={psi} look={look} seed={seed} sway={p.sway} />
				{look.helmet && (
				<>
					<Cut pts={ngon(0, 4, R * 1.62, RV * 1.5, 16, seed + 50, 0.02)} fill="#bfe6ff" opacity={0.3} edge={0} seed={seed + 50} boil={0.5} />
					<Cut pts={[[-R * 1.1, -RV * 0.9], [-R * 0.55, -RV * 1.3], [-R * 0.4, -RV * 1.18], [-R * 0.95, -RV * 0.72]]} fill="#ffffff" opacity={0.6} edge={0} seed={seed + 51} boil={0.4} />
					<Cut pts={[[-R * 1.15, RV * 1.15], [R * 1.15, RV * 1.15], [R * 1.05, RV * 1.42], [-R * 1.05, RV * 1.42]]} fill="#c8ccd8" edge={0} seed={seed + 52} />
				</>
			)}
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
	behind?: React.ReactNode; // drawn between far limbs and body (e.g. chair back) — rarely needed
};

export const Toon: React.FC<ToonProps> = ({x, ground = 1500, hip, s = 1, view = 'q', facing = 1, look, pose = {}, mood = 'calm', talking, seed = 0, r = 7, cast, dropO = 0.28, holdN, holdF, breathe = true}) => {
	const f = useCurrentFrame();
	const psi = YAW[view];
	const legN: Leg = pose.legN ?? [3, 4];
	const legF: Leg = pose.legF ?? [-3, 4];
	const TH = T * (pose.lap ?? 1);
	const hipY = hip ?? ground - Math.max(footDrop(legN, TH), footDrop(legF, TH)) * s;
	const br = breathe ? nz(f / 22, seed) * 1.6 : 0;
	const lean = (pose.lean ?? 0) + (breathe ? nz(f / 37, seed + 3) * 1.2 : 0);
	const tilt = (pose.tilt ?? 0) + (breathe ? nz(f / 29, seed + 5) * 2.5 : 0);
	const lid = blink(f, seed);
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
			<Cut pts={[[-SW + 8, -TORSO + 10], [-SW + 22, -TORSO + 14], [-SW * 0.78, 10], [-SW * 0.88, 10]]} fill={tone(J, 1.18)} edge={0} seed={seed + 52} />
			{look.print && Array.from({length: 26}, (_, i) => {
				const y = -TORSO + 18 + (i / 26) * 168, x = rnd(i, 3, 1) * SW * 0.68, a = rnd(i, 5, 2) * 360;
				return <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><Cut pts={i % 5 === 0 ? [[-13, 0], [-3, -6], [6, -4], [15, 0], [5, 3], [-4, 6]] : [[-9, 0], [0, -4.5], [9, 0], [0, 4.5]]} fill={look.print![i % 5 === 0 ? 1 + (i % 2) : 0]} edge={0} seed={seed + 90 + i} boil={0.3} /></g>;
			})}
			{look.plaid && <>{[0, 1, 2, 3, 4, 5].map((i) => <Cut key={`h${i}`} pts={strip([-SW * 0.9, -TORSO + 24 + i * 29], [SW * 0.9 + fb, -TORSO + 24 + i * 29], 3.4)} fill={look.plaid![i % 2]} edge={0} seed={seed + 120 + i} boil={0.3} />)}{[-0.72, -0.4, 0.42, 0.74].map((q, i) => <Cut key={`v${i}`} pts={strip([q * SW, -TORSO + 12], [q * SW * 0.94 + fb * 0.6, 12], 3.4)} fill={look.plaid![i % 2]} edge={0} seed={seed + 130 + i} boil={0.3} />)}</>}
			{look.vest && (isBack ? <Cut pts={[[-SW * 0.72, -TORSO + 2], [SW * 0.72, -TORSO + 2], [SW * 0.8, -78], [SW * 0.92, 14], [-SW * 0.92, 14], [-SW * 0.8, -78]]} fill={look.vest} edge={0} seed={seed + 140} />
				: <Cut pts={[[-SW * 0.74, -TORSO + 3], [x0 - ws - 2, -TORSO - 2], [x0, -84], [x0 + ws + 2, -TORSO - 2], [SW * 0.74, -TORSO + 3], [SW * 0.84 + fb, -78], [SW * 0.92 + fb, 14], [-SW * 0.92, 14], [-SW * 0.84, -78]]} fill={look.vest} edge={0} seed={seed + 140} />)}
			{isBack && look.hoodie ? (
				<Cut pts={[[-SW * 0.62, -TORSO - 6], [SW * 0.62, -TORSO - 6], [SW * 0.66, -TORSO + 26], [0, -TORSO + 62], [-SW * 0.66, -TORSO + 26]]} fill={tone(J, 1.12)} edge={0} seed={seed + 53} />
			) : look.hoodie ? (
				<>
					<Cut pts={[[x0 - ws - 16, -TORSO - 8], [x0 + ws + 16, -TORSO - 8], [x0 + ws + 10, -TORSO + 16], [x0 + 3, -TORSO + 44], [x0 - 3, -TORSO + 44], [x0 - ws - 10, -TORSO + 16]]} fill={tone(J, 1.16)} edge={0} seed={seed + 55} />
					<Cut pts={[[x0 - ws, -TORSO - 8], [x0 + ws, -TORSO - 8], [x0, -TORSO + 28]]} fill={look.shirt} edge={0} seed={seed + 56} />
					<Cut pts={strip([x0, -TORSO + 42], [x0 + 1, 12], 4, 4)} fill="#8d8aa2" edge={0} seed={seed + 57} />
					{[-1, 1].map((q) => <Cut key={q} pts={strip([x0 + q * 11, -TORSO + 24], [x0 + q * 13, -TORSO + 74], 3.4, 3.4)} fill="#d9d6e6" edge={0} seed={seed + 58 + q} />)}
					{[-1, 1].map((q) => <Cut key={q} pts={strip([q * SW * 0.62, -52], [q * SW * 0.4, -8], 4, 4)} fill={tone(J, 0.6)} edge={0} seed={seed + 61 + q} />)}
				</>
			) : look.print && !isBack ? (
				<>
					<Cut pts={[[x0 - ws, -TORSO - 8], [x0 + ws, -TORSO - 8], [x0, -TORSO + 34]]} fill={look.skin} edge={0} seed={seed + 55} />
					{[-1, 1].map((q) => <Cut key={q} pts={[[x0 + q * (ws - 3), -TORSO - 12], [x0 + q * (ws + 13), -TORSO], [x0 + q * (ws + 6), -TORSO + 30], [x0 + q * 1, -TORSO + 32]]} fill={tone(J, 1.14)} edge={0} seed={seed + 56 + q} />)}
					<Cut pts={strip([x0, -TORSO + 34], [x0 + 1, 12], 3, 3)} fill={tone(J, 0.62)} edge={0} seed={seed + 59} />
					{[0, 1, 2, 3].map((q) => <Cut key={q} pts={ngon(x0 + 5, -TORSO + 50 + q * 32, 3.6, 3.6, 7, seed + q)} fill="#f3e6d6" edge={0} seed={seed + 60 + q} />)}
				</>
			) : isBack ? (
				<>
					<Cut pts={strip([0, -TORSO + 8], [0, 12], 3, 3)} fill={tone(J, 0.75)} edge={0} seed={seed + 53} />
					<Cut pts={[[-SW * 0.45, -TORSO - 2], [SW * 0.45, -TORSO - 2], [SW * 0.38, -TORSO + 14], [-SW * 0.38, -TORSO + 14]]} fill={tone(J, 0.85)} edge={0} seed={seed + 54} />
				</>
			) : look.sweater && look.collar ? (
				<>
					<Cut pts={[[x0 - ws, -TORSO - 6], [x0 + ws, -TORSO - 6], [x0, -TORSO + 26]]} fill={look.skin} edge={0} seed={seed + 55} />
					{[-1, 1].map((q) => <Cut key={q} pts={[[x0 + q * (ws - 6), -TORSO - 12], [x0 + q * (ws + 12), -TORSO - 2], [x0 + q * (ws + 2), -TORSO + 28], [x0 + q * 2, -TORSO + 26]]} fill={look.shirt} edge={0} seed={seed + 56 + q} />)}
					{[-0.66, -0.33, 0.36, 0.7].map((q, i) => <Cut key={`r${i}`} pts={strip([q * SW, -TORSO + 34], [q * SW * 0.94 + fb * 0.5, 8], 3)} fill={tone(J, 1.13)} edge={0} seed={seed + 150 + i} boil={0.3} />)}
				</>
			) : look.sweater ? (
				<>
					<Cut pts={[[x0 - ws, -TORSO - 2], [x0 + ws, -TORSO - 2], [x0 + ws * 0.7, -TORSO + 14], [x0 - ws * 0.7, -TORSO + 14]]} fill={tone(J, 0.82)} edge={0} seed={seed + 55} />
					<Cut pts={strip([-SW * 0.8, -36], [SW * 0.8 + fb, -36], 5, 5)} fill={tone(J, 0.86)} edge={0} seed={seed + 56} />
					<Cut pts={strip([-SW * 0.8, -20], [SW * 0.8 + fb, -20], 5, 5)} fill={tone(J, 0.86)} edge={0} seed={seed + 57} />
				</>
			) : look.vest ? (
				<>
					{[-1, 1].map((q) => <Cut key={q} pts={[[x0 + q * 2, -TORSO + 20], [x0 + q * (ws + 4), -TORSO - 8], [x0 + q * (ws + 10), -TORSO + 14], [x0 + q * 10, -TORSO + 40]]} fill={tone(J, 0.92)} edge={0} seed={seed + 58 + q} />)}
					{[0, 1, 2].map((i) => <Cut key={i} pts={ngon(x0 + 1, -66 + i * 26, 3.6, 3.6, 6, seed + i)} fill={tone(look.vest!, 1.35)} edge={0} seed={seed + 62 + i} />)}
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
			{look.portrait ? (
				<g transform={`translate(0 ${RV + 4}) scale(${1.24 * (look.head ?? 1)}) translate(0 -72)`}>
					{React.createElement(look.portrait === 'gotham' ? GothamHead : look.portrait === 'witty' ? WittyHead : look.portrait, {psi, skin: look.skin, mood, mouth, lid, eye, seed: seed + 100, sway})}
				</g>
			) : (
				<Head psi={psi} look={look} mood={mood} mouth={mouth} lid={lid} eye={eye} seed={seed + 100} sway={sway} />
			)}
		</g>
	);

	const farArm = <ArmShape sh={shF} arm={armF} look={look} seed={seed + 200} hand={handF} dark={sideDraw ? dk : 1} hold={holdF} flip />;
	const nearArm = <ArmShape sh={shN} arm={armN} look={look} seed={seed + 220} hand={handN} hold={holdN} />;
	const legs = (
		<>
			<LegShape T={TH} hip={hipF} leg={legF} look={look} seed={seed + 240} front={front} dark={sideDraw ? dk : 1} />
			<LegShape T={TH} hip={hipN} leg={legN} look={look} seed={seed + 260} front={front} />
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
					{!sideDraw && farArm}
					{nearArm}
					{pose.cover ? (
						<g transform={`translate(${sinp * 9} ${-TORSO - 76 + br * 0.5 + (1 - pose.cover) * 46}) rotate(${tilt} 0 ${RV})`}>
							{[-1, 1].map((q) => ['#a4604c', look.skin].map((k, u) => (
								<g key={`${q}${u}`} transform={`translate(${q * 31} -20) rotate(${-q * 14}) scale(${q} 1)`}>
									<Cut pts={ngon(2, 22, u ? 24 : 27, u ? 25 : 28, 10, 5)} fill={k} edge={0} seed={seed + 300 + q} boil={0.4} />
									{[-19, -6, 7, 19].map((x, i) => <Cut key={i} pts={strip([x * 0.86, 14], [x * 1.05 - 2, [-20, -30, -31, -23][i]], u ? 12 : 17, u ? 10 : 15)} fill={k} edge={0} seed={seed + 310 + i} boil={0.4} />)}
									<Cut pts={strip([16, 30], [31, 8], u ? 12 : 17, u ? 9 : 14)} fill={k} edge={0} seed={seed + 320} boil={0.4} />
								</g>
							)))}
						</g>
					) : null}
				</g>
			</g>
		</Obj>
	);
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
export const seated = (extra: Pose = {}): Pose => ({lean: 4, legN: [86, 84], legF: [80, 80], armN: [40, 50], armF: [34, 54], ...extra});
