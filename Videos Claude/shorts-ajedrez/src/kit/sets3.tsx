import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip} from './paper';
import {Obj} from './obj';
import {Look, Mood, Pose, Toon, nz, tone} from './toon';
import {PAL} from './world';
import {SANS, TYPE} from './fonts';
import {Clock, SEAT_H, TableBoard, TourChair, BoardPos} from './sets2';

// ======================= people (from the user's reference photos) =======================
export const L = {
	// Capablanca 1920s: olive skin, black slick side-parted hair, grey three-piece suit, dark green tie
	capa: {skin: '#d6a078', hair: '#16121e', style: 'swept', part: true, jacket: '#5d6270', shirt: '#f4f1ea', tie: '#2e5a46', pants: '#4a4e5c', shoe: '#1f1a18', brows: 1.25} as Look,
	// Capablanca 1940s: same face, black overcoat
	capaOld: {skin: '#d29c76', hair: '#2a2432', style: 'swept', part: true, jacket: '#1f1d2a', shirt: '#eeebe4', tie: '#3a3448', pants: '#2a2836', shoe: '#1a1618', brows: 1.25} as Look,
	// his father, Havana 1890s: linen suit, moustache
	capaDad: {skin: '#d8a27a', hair: '#1e1826', style: 'short', jacket: '#efe6cf', shirt: '#ffffff', tie: '#2a2a3a', pants: '#e4d9bf', shoe: '#3a2418', mustache: '#1e1826', brows: 1.2} as Look,
	friend: {skin: '#e0b088', hair: '#6a6270', style: 'bald', jacket: '#7a5a3a', shirt: '#f4efe4', tie: '#7a2a2a', pants: '#5a4430', shoe: '#2a1d1a', mustache: '#8a8090', glasses: true} as Look,
	kidCapa: {skin: '#d8a27a', hair: '#16121e', style: 'short', jacket: '#f2ecda', shirt: '#ffffff', pants: '#8a6a4a', shoe: '#3a2418', sweater: true} as Look,
	// Lasker: grey bushy hair, grey moustache, dark suit
	lasker: {skin: '#efc6a6', hair: '#bdb5ae', style: 'curly', jacket: '#262330', shirt: '#f2efe8', tie: '#1a1820', pants: '#24222e', shoe: '#1a1618', mustache: '#9a928c', brows: 1.4} as Look,
	reti: {skin: '#f0c8a8', hair: '#2a2230', style: 'swept', jacket: '#3a3448', shirt: '#f2efe8', tie: '#6a2a3a', pants: '#2e2a3a', shoe: '#1a1618', glasses: true} as Look,
	alekhine: {skin: '#f2cbaa', hair: '#c9a46e', style: 'swept', jacket: '#2e3446', shirt: '#f2efe8', tie: '#8a2a2a', pants: '#2a2e3e', shoe: '#1a1618'} as Look,
	// Fischer at 6, at 14 (grey polo), in 1972 (dark suit, patterned gold tie), at 60+ (grey beard, wild hair, denim)
	fKid: {skin: '#f3c9a0', hair: '#6a4a2e', style: 'short', jacket: '#d8503a', shirt: '#fff', pants: '#3a4a7a', shoe: '#2a1d1a', sweater: true} as Look,
	fTeen: {skin: '#f1c49c', hair: '#5a3e28', style: 'short', jacket: '#8e8e98', shirt: '#fff', pants: '#3a3a4a', shoe: '#2a1d1a', sweater: true, brows: 1.15} as Look,
	fischer: {skin: '#f0c49c', hair: '#6a4428', style: 'swept', jacket: '#23222e', shirt: '#f6f2ea', tie: '#c9923a', pants: '#22212c', shoe: '#1a1618', brows: 1.25} as Look,
	f92: {skin: '#eec09c', hair: '#8a7a6c', style: 'swept', jacket: '#2a2836', shirt: '#f2efe8', tie: '#5a4a7a', pants: '#2a2836', shoe: '#1a1618', beard: '#9a8e84', brows: 1.25} as Look,
	fOld: {skin: '#efc2a2', hair: '#d6d2cc', style: 'bald', jacket: '#5a80b4', shirt: '#7a9ccc', pants: '#3a4a6a', shoe: '#2a1d1a', beard: '#dcd8d2', bigBeard: true, sweater: true, brows: 1.3} as Look,
	sister: {skin: '#f3c9a0', hair: '#6a4024', style: 'short', jacket: '#3aa0a0', shirt: '#fff', pants: '#3aa0a0', shoe: '#c8403a', sweater: true} as Look,
	spassky: {skin: '#f2c8a6', hair: '#b07c4a', style: 'swept', jacket: '#3a4a6c', shirt: '#f2efe8', tie: '#8a2a2a', pants: '#2e3a58', shoe: '#1a1618'} as Look,
	spassky92: {skin: '#efc4a2', hair: '#cfc7be', style: 'swept', jacket: '#4a4a5c', shirt: '#f2efe8', tie: '#3a5a8a', pants: '#3a3a4c', shoe: '#1a1618'} as Look,
	karpov: {skin: '#f0c8a8', hair: '#7a5a3c', style: 'swept', jacket: '#4a4a5e', shirt: '#eef2f4', pants: '#2b2940', shoe: '#1f1a18', tie: '#7a2a3a'} as Look,
	// the TikTok AI clip: bald man in a white T-shirt, running from the keys
	keyMan: {skin: '#c48a5e', hair: '#3a2a24', style: 'bald', jacket: '#f7f5ef', shirt: '#f7f5ef', pants: '#1e1e28', shoe: '#2a2a34', sweater: true, brows: 1.3} as Look,
	astro: {skin: '#e8b890', hair: '#3a2a24', style: 'short', jacket: '#eef0f6', shirt: '#eef0f6', pants: '#e2e4ec', shoe: '#7a7a92', sweater: true, helmet: true} as Look,
	// Kasparov 1997 (ref: thick dark wavy hair, heavy brows, grey suit) and today (grey)
	kasparov: {skin: '#e6b48c', hair: '#1a1420', style: 'curly', jacket: '#5c5c6c', shirt: '#f2efe8', tie: '#8a3a4a', pants: '#4a4a58', shoe: '#1a1618', brows: 1.7} as Look,
	kasparovOld: {skin: '#e6b48c', hair: '#8e8894', style: 'curly', jacket: '#2a2a3a', shirt: '#f2efe8', pants: '#2a2a3a', shoe: '#1a1618', brows: 1.6, sweater: true} as Look,
	// Deep Blue's operator at the board (ref photo), and a programmer
	hsu: {skin: '#e8c49a', hair: '#1a1420', style: 'short', jacket: '#3a3a4c', shirt: '#f2efe8', tie: '#2a4a8a', pants: '#2e2e3e', shoe: '#1a1618', glasses: true} as Look,
	coder: {skin: '#f0c8a8', hair: '#5a3a24', style: 'short', jacket: '#3a6a9a', shirt: '#fff', pants: '#3a3a4a', shoe: '#2a1d1a', sweater: true, glasses: true} as Look,
	karpovOld: {skin: '#f0c8a8', hair: '#c8c2ba', style: 'swept', jacket: '#2a2a3a', shirt: '#eef2f4', pants: '#2a2a3a', shoe: '#1f1a18', tie: '#7a2a3a'} as Look,
	levy: {skin: '#f0c8a0', hair: '#3a2418', style: 'short', jacket: '#2a2a36', shirt: '#2a2a36', pants: '#3a3a52', shoe: '#1a1618', beard: '#3a2418', sweater: true} as Look,
	// Rey Enigma: black-and-white checkered morph suit, face included (needs <ChkDefs/> in the scene)
	enigma: {skin: 'url(#chk)', hair: 'url(#chk)', style: 'bald', jacket: 'url(#chk)', shirt: 'url(#chk)', pants: 'url(#chk)', shoe: '#1a1820', sweater: true, faceless: true} as Look,
	pal1: {skin: '#d9a47c', hair: '#3b2a24', style: 'curly', jacket: '#e8543a', shirt: '#fff', pants: '#2c2a44', shoe: '#2a1d1a', sweater: true} as Look,
	pal2: {skin: '#f3c9a0', hair: '#c98a3e', style: 'short', jacket: '#2f9bd0', shirt: '#fff', pants: '#3a3a52', shoe: '#2a1d1a', sweater: true, beard: '#c98a3e'} as Look,
	pal3: {skin: '#e8b892', hair: '#1c1830', style: 'short', jacket: '#4c9a3c', shirt: '#fff', pants: '#2c2a44', shoe: '#2a1d1a', sweater: true} as Look,
	official: {skin: '#e8c09a', hair: '#1c1830', style: 'short', jacket: '#24304a', shirt: '#eef2f4', tie: '#2a2a3a', pants: '#24304a', shoe: '#1a1618'} as Look,
	arbiter: {skin: '#e2b08a', hair: '#cfc6be', style: 'bald', jacket: '#3d3a52', shirt: '#f2efe8', pants: '#2b2940', shoe: '#1f1a18', glasses: true} as Look,
};

// ======================= space =======================
export const Stars: React.FC<{n?: number; seed?: number; area?: [number, number, number, number]}> = ({n = 90, seed = 0, area = [-300, -300, 1680, 2520]}) => {
	const f = useCurrentFrame();
	const [x0, y0, w, h] = area;
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const x = x0 + (rnd(seed, i, 1) * 0.5 + 0.5) * w;
				const y = y0 + (rnd(seed, i, 2) * 0.5 + 0.5) * h;
				const r = 1.5 + Math.abs(rnd(seed, i, 3)) * 3.5;
				const tw = 0.5 + 0.5 * Math.abs(Math.sin(f / (14 + (i % 9) * 3) + i));
				return i % 7 === 0 ? (
					<Cut key={i} pts={[[x, y - r * 2.6], [x + r * 0.6, y - r * 0.6], [x + r * 2.6, y], [x + r * 0.6, y + r * 0.6], [x, y + r * 2.6], [x - r * 0.6, y + r * 0.6], [x - r * 2.6, y], [x - r * 0.6, y - r * 0.6]]} fill="#fff6d6" opacity={tw} edge={0} boil={0.3} seed={i} />
				) : (
					<circle key={i} cx={x} cy={y} r={r} fill="#fff6e6" opacity={0.35 + 0.65 * tw} />
				);
			})}
		</>
	);
};

let clipN = 0;
// Jupiter: cream and rust bands, the Great Red Spot drifting with the spin.
export const Jupiter: React.FC<{x: number; y: number; r: number; spin?: number}> = ({x, y, r, spin = 0}) => {
	const id = `jup${(clipN = (clipN + 1) % 1e5)}`;
	const bands = ['#f2dcb0', '#d9925a', '#f6e6c4', '#c06a3e', '#efd2a2', '#e0a46a', '#f8ead0', '#b85e38', '#ecc898', '#d28a56', '#f2dcb0'];
	const spot = ((spin % 1) + 1) % 1;
	return (
		<Obj r={7}>
			<defs>
				<clipPath id={id}>
					<polygon points={ngon(x, y, r, r, 28, 3, 0.008).map((p) => p.join(',')).join(' ')} />
				</clipPath>
			</defs>
			<Cut pts={ngon(x, y, r, r, 28, 3, 0.008)} fill={bands[0]} boil={0.6} />
			<g clipPath={`url(#${id})`}>
				{bands.map((c, i) => {
					const yy = y - r + (i / bands.length) * 2 * r;
					const wob = (j: number) => Math.sin(j * 1.3 + i * 2 + spin * 6) * r * 0.012;
					return <Cut key={i} pts={[[x - r * 1.1, yy + wob(0)], [x, yy + wob(1) + r * 0.01], [x + r * 1.1, yy + wob(2)], [x + r * 1.1, yy + (2 * r) / bands.length + 2], [x - r * 1.1, yy + (2 * r) / bands.length + 2]]} fill={c} edge={0} boil={0.5} seed={i} />;
				})}
				<Cut pts={ngon(x - r * 1.2 + spot * r * 2.4, y + r * 0.36, r * 0.2, r * 0.11, 12, 5)} fill="#b8402e" edge={0} boil={0.4} />
				<Cut pts={ngon(x - r * 1.2 + spot * r * 2.4, y + r * 0.36, r * 0.12, r * 0.06, 10, 6)} fill="#d8603e" edge={0} boil={0.4} />
			</g>
		</Obj>
	);
};

// Callisto: dark, heavily cratered moon
export const Callisto: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
	<Obj r={6}>
		<Cut pts={ngon(x, y, r, r, 22, 8, 0.015)} fill="#7a6a62" boil={0.6} />
		{Array.from({length: 14}, (_, i) => {
			const a = rnd(8, i, 1) * Math.PI;
			const d = Math.abs(rnd(8, i, 2)) * r * 0.75;
			const cr = r * (0.05 + Math.abs(rnd(8, i, 3)) * 0.09);
			const cx = x + Math.cos(a) * d - r * 0.1;
			const cy = y + Math.sin(a) * d;
			return (
				<g key={i}>
					<Cut pts={ngon(cx, cy, cr, cr * 0.9, 9, i)} fill="#c8bcb2" edge={0} boil={0.4} seed={i} />
					<Cut pts={ngon(cx + cr * 0.15, cy + cr * 0.1, cr * 0.72, cr * 0.62, 8, i + 3)} fill="#5a4a52" edge={0} boil={0.4} seed={i + 40} />
				</g>
			);
		})}
	</Obj>
);

// Odyssey 9: the (fictional) crewed ship, side view pointing right. flame 0..1
export const Ship: React.FC<{x: number; y: number; s?: number; rot?: number; flame?: number; label?: boolean}> = ({x, y, s = 1, rot = 0, flame = 1, label = true}) => {
	const f = useCurrentFrame();
	const fl = flame * (0.85 + 0.15 * Math.abs(Math.sin(f / 2.3)));
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{flame > 0.02 && (
				<>
					<Cut pts={[[-250, -34], [-250 - 200 * fl, 0], [-250, 34]]} fill="#ff8a3a" edge={0} boil={2} />
					<Cut pts={[[-250, -18], [-250 - 120 * fl, 0], [-250, 18]]} fill="#fff1a8" edge={0} boil={1.5} />
				</>
			)}
			<Obj r={7}>
				<Cut pts={[[-250, -52], [140, -70], [260, -30], [290, 0], [260, 30], [140, 70], [-250, 52]]} fill="#eef0f6" />
				<Cut pts={[[-160, -52], [-230, -150], [-180, -150], [-60, -56]]} fill={PAL.red} />
				<Cut pts={[[-160, 52], [-230, 150], [-180, 150], [-60, 56]]} fill={tone(PAL.red, 0.8)} />
				<Cut pts={rect(-280, -40, 34, 80, 3)} fill="#5a5a72" />
				{[0, 1, 2].map((i) => (
					<Cut key={i} pts={ngon(10 + i * 70, -10, 18, 18, 9, i)} fill="#7ad0ff" seed={i + 9} />
				))}
				<Cut pts={[[200, -40], [260, -30], [282, -6], [210, -10]]} fill="#7ad0ff" />
				<Cut pts={rect(-200, -8, 160, 10, 7)} fill={PAL.red} />
				{label && <Label x={-120} y={44} text="ODYSSEY 9" size={30} font={SANS} weight={700} color={PAL.ink} />}
			</Obj>
		</g>
	);
};

// Juno: hexagonal body, three long solar wings, white dish on top. spin in turns.
export const Juno: React.FC<{x: number; y: number; s?: number; spin?: number}> = ({x, y, s = 1, spin = 0}) => (
	<Obj r={6}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{[0, 1, 2].map((i) => {
				const a = spin * Math.PI * 2 + (i / 3) * Math.PI * 2;
				const fx = Math.cos(a);
				const fy = Math.sin(a) * 0.35; // wings in perspective
				const len = 420;
				const w = 70;
				const n: Pt = [-fy, fx];
				const nl = Math.hypot(n[0], n[1]) || 1;
				const p0: Pt = [fx * 70, fy * 70];
				const p1: Pt = [fx * len, fy * len];
				const ww = (w / 2) * (0.4 + 0.6 * Math.abs(Math.sin(a)) + 0.3);
				const q = (p: Pt, k: number): Pt => [p[0] + (n[0] / nl) * ww * k, p[1] + (n[1] / nl) * ww * k];
				return (
					<g key={i}>
						<Cut pts={[q(p0, -1), q(p1, -1), q(p1, 1), q(p0, 1)]} fill="#2a4aa8" seed={i} />
						{[0.25, 0.5, 0.75].map((t, j) => (
							<Cut key={j} pts={strip(q([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t], -1), q([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t], 1), 4, 4)} fill="#7aa0f0" edge={0} seed={i * 5 + j} />
						))}
					</g>
				);
			})}
			<Cut pts={ngon(0, 0, 80, 62, 6, 2, 0.02)} fill="#3a3448" />
			<Cut pts={ngon(0, -6, 64, 46, 6, 3, 0.02)} fill="#5a5470" />
			<Cut pts={ngon(0, -60, 70, 22, 14, 4)} fill="#f4f2ec" />
			<Cut pts={ngon(0, -64, 40, 12, 12, 5)} fill="#d8d6d0" />
			<Cut pts={strip([0, -64], [0, -96], 6, 4)} fill="#d8d6d0" />
		</g>
	</Obj>
);

// ======================= the key creatures =======================
// Antique golden key with a face on its bow (no legs).
export const KeyBeast: React.FC<{x: number; y: number; s?: number; rot?: number; mouth?: number; seed?: number; look?: [number, number]; gold?: string}> = ({
	x,
	y,
	s = 1,
	rot = 0,
	mouth = 0.3,
	seed = 0,
	look = [0, 0],
	gold = '#e8b030',
}) => {
	const f = useCurrentFrame();
	const g2 = tone(gold, 0.78);
	const g3 = tone(gold, 1.25);
	const bob = nz(f / 9, seed) * 3;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<Obj r={6}>
				{/* shaft + collars + bit */}
				<Cut pts={rect(-17, 10, 34, 250, seed + 1, 2)} fill={gold} />
				<Cut pts={rect(-17, 10, 10, 250, seed + 2, 1.5)} fill={g3} />
				<Cut pts={rect(-26, 18, 52, 18, seed + 3)} fill={g2} />
				<Cut pts={rect(-24, 52, 48, 12, seed + 4)} fill={g2} />
				<Cut pts={[[17, 196], [66, 196], [66, 222], [50, 222], [50, 240], [66, 240], [66, 262], [17, 262]]} fill={gold} seed={seed + 5} />
				<Cut pts={[[-17, 238], [-40, 238], [-40, 262], [-17, 262]]} fill={g2} seed={seed + 6} />
				{/* the bow: an oval face */}
				<Cut pts={ngon(0, -70 + bob, 82, 92, 16, seed + 7, 0.03)} fill={gold} />
				<Cut pts={ngon(-26, -96 + bob, 30, 40, 10, seed + 8)} fill={g3} opacity={0.55} edge={0} />
				<Cut pts={ngon(0, -168 + bob, 26, 18, 10, seed + 9)} fill={g2} />
				<Cut pts={ngon(0, -168 + bob, 12, 8, 8, seed + 10)} fill="#3a2440" edge={0} />
				{/* face */}
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<Cut pts={ngon(sd * 28, -86 + bob, 17, 14, 9, seed + 11 + sd)} fill="#fff3d0" edge={0} boil={0.5} />
						<Cut pts={ngon(sd * 28 + look[0] * 5, -85 + bob + look[1] * 4, 8, 9, 8, seed + 12 + sd)} fill="#2a1a20" edge={0} boil={0.4} />
						<Cut pts={strip([sd * 12, -110 + bob], [sd * 46, -104 + bob], 9, 6)} fill={g2} edge={0} boil={0.5} seed={seed + 13 + sd} />
					</g>
				))}
				<Cut pts={[[-8, -70 + bob], [8, -70 + bob], [12, -46 + bob], [-12, -46 + bob]]} fill={g2} edge={0} boil={0.4} />
				<Cut pts={[[-26, -30 + bob], [26, -30 + bob], [18, -22 + bob + mouth * 30], [-18, -22 + bob + mouth * 30]]} fill="#5a1e2e" edge={0} boil={0.5} />
				{mouth > 0.4 && <Cut pts={[[-12, -24 + bob + mouth * 24], [12, -24 + bob + mouth * 24], [0, -30 + bob + mouth * 18]]} fill="#e8707a" edge={0} boil={0.4} />}
				<Cut pts={strip([-30, -34 + bob], [30, -34 + bob], 6, 6)} fill={g2} edge={0} boil={0.4} />
			</Obj>
		</g>
	);
};

// ======================= recorders, screens, papers =======================
// Audio waveform bars (h = max bar height), active = loudness 0..1
export const Wave: React.FC<{x: number; y: number; w: number; h: number; n?: number; c?: string; active?: number; seed?: number}> = ({x, y, w, h, n = 28, c = '#7af0a8', active = 1, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const v = (0.15 + 0.85 * Math.abs(nz(f / 3 + i * 0.7, seed + i))) * active + 0.06;
				const bx = x + (i / n) * w;
				return <rect key={i} x={bx} y={y - (v * h) / 2} width={(w / n) * 0.6} height={v * h} fill={c} />;
			})}
		</>
	);
};

// Orange flight recorder ("caja negra"): body, handle, label band and a small screen with a waveform + timer
export const BlackBox: React.FC<{x: number; y: number; s?: number; active?: number; timer?: string; stamp?: number}> = ({x, y, s = 1, active = 1, timer = '07:30', stamp = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Obj r={8}>
			<Cut pts={rect(-80, -250, 160, 40, 1)} fill="#5a5a6a" />
			<Cut pts={rect(-260, -220, 520, 420, 2)} fill="#f07a1a" />
			<Cut pts={rect(-260, -220, 520, 40, 3)} fill={tone('#f07a1a', 1.2)} />
			<Cut pts={rect(-260, 160, 520, 40, 4)} fill={tone('#f07a1a', 0.75)} />
			{[-1, 1].map((sd) =>
				[0, 1, 2, 3].map((i) => <Cut key={`${sd}${i}`} pts={rect(sd * 230 - 14, -150 + i * 80, 28, 28, i + sd * 5)} fill="#3a2a30" />),
			)}
			<Cut pts={rect(-200, -160, 400, 70, 5)} fill="#f6f2e6" />
			<Label x={0} y={-112} text="GRABADORA" size={44} font={SANS} weight={700} color={PAL.ink} spacing={3} />
			<Cut pts={rect(-200, -60, 400, 200, 6)} fill="#1a1626" />
			<Wave x={-180} y={40} w={360} h={110} active={active} />
			<Label x={150} y={-20} text={timer} size={34} font={TYPE} color="#7af0a8" anchor="end" />
			<circle cx={-170} cy={-34} r={9} fill="#ff4a4a" opacity={active > 0.1 ? 0.5 + 0.5 * Math.sin(active * 9) : 0.25} />
		</Obj>
		{stamp > 0.01 && <Stamp x={0} y={40} text="FALSA" p={stamp} rot={-14} />}
	</g>
);

// Red rubber stamp text in a box
export const Stamp: React.FC<{x: number; y: number; text: string; p: number; rot?: number; size?: number; c?: string}> = ({x, y, text, p, rot = -10, size = 90, c = '#d8303a'}) => {
	if (p <= 0.01) return null;
	const w = text.length * size * 0.56 + 60;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + (1 - p) * 1.4})`} opacity={Math.min(1, p * 1.6)}>
			<rect x={-w / 2} y={-size * 0.72} width={w} height={size * 1.3} fill="none" stroke={c} strokeWidth={12} />
			<Label x={0} y={size * 0.36} text={text} size={size} font={SANS} weight={700} color={c} />
		</g>
	);
};

// Metal filing cabinet: open = how far the middle drawer slides out
export const Cabinet: React.FC<{x: number; floor: number; open?: number; labels?: string[]; c?: string; seed?: number}> = ({x, floor, open = 0, labels = ['2009', '2010', '2011', '2012'], c = '#8a9ab8', seed = 0}) => (
	<Obj r={6}>
		<Cut pts={rect(x - 130, floor - 560, 260, 560, seed)} fill={c} />
		<Cut pts={rect(x + 96, floor - 560, 34, 560, seed + 1)} fill={tone(c, 0.8)} />
		{labels.map((t, i) => {
			const o = i === 2 ? open : 0;
			const y0 = floor - 540 + i * 134;
			return (
				<g key={i}>
					{o > 0 && <Cut pts={[[x - 120 + o * 40, y0 + 10], [x + 90 + o * 40, y0 + 10], [x + 90 + o * 60, y0 + 30 + o * 30], [x - 120 + o * 60, y0 + 30 + o * 30]]} fill="#3a3a52" seed={seed + 30 + i} />}
					<Cut pts={rect(x - 120 + o * 60, y0 + o * 30, 216, 116, seed + 10 + i)} fill={tone(c, 1.12)} />
					<Cut pts={rect(x - 50 + o * 60, y0 + 20 + o * 30, 76, 34, seed + 20 + i)} fill="#f6f2e6" />
					<Label x={x - 12 + o * 60} y={y0 + 48 + o * 30} text={t} size={26} font={SANS} weight={700} color={PAL.ink} />
					<Cut pts={rect(x - 36 + o * 60, y0 + 72 + o * 30, 48, 12, seed + 40 + i)} fill="#4a4a62" />
				</g>
			);
		})}
	</Obj>
);

// ======================= flags =======================
export type FlagKind = 'usa' | 'urss' | 'isl' | 'cuba' | 'arg' | 'jpn' | 'yug' | 'onu';
export const Flag: React.FC<{x: number; y: number; w: number; kind: FlagKind; wave?: number}> = ({x, y, w, kind, wave = 0}) => {
	const h = w * 0.62;
	const sk = `skewY(${wave * 4})`;
	const R2 = (xx: number, yy: number, ww: number, hh: number, c: string, k: number) => <rect key={k} x={x + xx * w} y={y + yy * h} width={ww * w} height={hh * h} fill={c} />;
	let art: React.ReactNode;
	if (kind === 'usa') art = [...Array.from({length: 7}, (_, i) => R2(0, i / 7, 1, 1 / 7, i % 2 ? '#fff' : '#c8303a', i)), R2(0, 0, 0.42, 4 / 7, '#2a3a8a', 9)];
	else if (kind === 'urss') art = [R2(0, 0, 1, 1, '#d02a2a', 0), <Label key="s" x={x + w * 0.2} y={y + h * 0.36} text="☭" size={h * 0.32} color="#f6c42e" />];
	else if (kind === 'isl') art = [R2(0, 0, 1, 1, '#2a5ab8', 0), R2(0.27, 0, 0.18, 1, '#fff', 1), R2(0, 0.38, 1, 0.24, '#fff', 2), R2(0.31, 0, 0.1, 1, '#d8303a', 3), R2(0, 0.44, 1, 0.12, '#d8303a', 4)];
	else if (kind === 'cuba')
		art = [
			...Array.from({length: 5}, (_, i) => R2(0, i / 5, 1, 1 / 5, i % 2 ? '#fff' : '#2a4aa8', i)),
			<polygon key="t" points={`${x},${y} ${x + w * 0.45},${y + h / 2} ${x},${y + h}`} fill="#d8303a" />,
			<polygon key="st" points={ngon(x + w * 0.15, y + h / 2, h * 0.11, h * 0.11, 5, 0, 0, -Math.PI / 2).map((p) => p.join(',')).join(' ')} fill="#fff" />,
		];
	else if (kind === 'arg') art = [R2(0, 0, 1, 1 / 3, '#7ab8e8', 0), R2(0, 1 / 3, 1, 1 / 3, '#fff', 1), R2(0, 2 / 3, 1, 1 / 3, '#7ab8e8', 2), <circle key="s" cx={x + w / 2} cy={y + h / 2} r={h * 0.1} fill="#f6b72e" />];
	else if (kind === 'jpn') art = [R2(0, 0, 1, 1, '#fff', 0), <circle key="s" cx={x + w / 2} cy={y + h / 2} r={h * 0.3} fill="#d8303a" />];
	else if (kind === 'yug') art = [R2(0, 0, 1, 1 / 3, '#2a4aa8', 0), R2(0, 1 / 3, 1, 1 / 3, '#fff', 1), R2(0, 2 / 3, 1, 1 / 3, '#d8303a', 2)];
	else art = [R2(0, 0, 1, 1, '#4a9ad8', 0), <circle key="s" cx={x + w / 2} cy={y + h / 2} r={h * 0.28} fill="none" stroke="#fff" strokeWidth={h * 0.05} />];
	return (
		<g transform={sk} style={{transformOrigin: `${x}px ${y}px`}}>
			{art}
		</g>
	);
};
// flag on a pole standing on the floor
export const PoleFlag: React.FC<{x: number; floor: number; kind: FlagKind; h?: number; w?: number; seed?: number}> = ({x, floor, kind, h = 520, w = 170, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={5}>
			<Cut pts={rect(x - 6, floor - h, 12, h, seed)} fill="#c9a640" />
			<Cut pts={ngon(x, floor - h - 6, 12, 12, 8, seed)} fill="#e8c860" />
			<Cut pts={rect(x - 30, floor - 16, 60, 16, seed + 1)} fill="#3a3448" />
			<Flag x={x + 6} y={floor - h + 6} w={w} kind={kind} wave={nz(f / 18, seed)} />
		</Obj>
	);
};

// ======================= events =======================
// Scoreboard: two names and scores
export const Score: React.FC<{x: number; y: number; a: string; b: string; sa: string; sb: string; s?: number; hi?: 'a' | 'b'; fa?: FlagKind; fb?: FlagKind}> = ({x, y, a, b, sa, sb, s = 1, hi, fa, fb}) => (
	<Obj r={7}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={rect(-330, -130, 660, 260, 1)} fill="#1a1630" />
			<Cut pts={rect(-330, -130, 660, 30, 2)} fill="#2e2850" />
			{[
				[a, sa, -165, fa, hi === 'a'],
				[b, sb, 165, fb, hi === 'b'],
			].map(([n, sc, cx, fk, h], i) => (
				<g key={i}>
					{fk && <Flag x={(cx as number) - 40} y={-92} w={80} kind={fk as FlagKind} />}
					<Label x={cx as number} y={fk ? 10 : -40} text={n as string} size={38} font={SANS} weight={700} color="#cfd6ff" />
					<Label x={cx as number} y={100} text={sc as string} size={96} font={SANS} weight={700} color={h ? PAL.gold : '#fff6e6'} />
				</g>
			))}
			<Cut pts={rect(-4, -70, 8, 170, 3)} fill="#3a3460" />
		</g>
	</Obj>
);

// Film/TV camera on a tripod, red tally light; aims toward dir (1 right, -1 left)
export const FilmCam: React.FC<{x: number; floor: number; s?: number; dir?: 1 | -1; seed?: number; rec?: boolean}> = ({x, floor, s = 1, dir = 1, seed = 0, rec = true}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={6}>
			<g transform={`translate(${x} ${floor}) scale(${s * dir} ${s})`}>
				<Cut pts={strip([0, -300], [-90, 0], 12, 10)} fill="#3a3448" seed={seed} />
				<Cut pts={strip([0, -300], [90, 0], 12, 10)} fill="#2e2a3c" seed={seed + 1} />
				<Cut pts={strip([0, -300], [10, 0], 12, 10)} fill="#4a4458" seed={seed + 2} />
				<Cut pts={rect(-80, -420, 170, 120, seed + 3)} fill="#2a2638" />
				<Cut pts={ngon(-30, -440, 44, 44, 10, seed + 4)} fill="#3a3448" />
				<Cut pts={ngon(50, -446, 44, 44, 10, seed + 5)} fill="#3a3448" />
				<Cut pts={[[90, -400], [160, -420], [160, -300], [90, -320]]} fill="#1a1626" seed={seed + 6} />
				<Cut pts={ngon(160, -360, 14, 50, 8, seed + 7)} fill="#5a7ab8" />
				<circle cx={-60} cy={-400} r={9} fill="#ff3a3a" opacity={rec ? (Math.floor(f / 12) % 2 ? 1 : 0.35) : 0.2} />
			</g>
		</Obj>
	);
};

export const Crown: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<Obj r={6}>
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<Cut pts={[[-80, 40], [-90, -50], [-45, -5], [0, -70], [45, -5], [90, -50], [80, 40]]} fill={PAL.gold} />
			<Cut pts={rect(-82, 20, 164, 26, 2)} fill={tone(PAL.gold, 0.8)} />
			{[-90, 0, 90].map((cx, i) => (
				<Cut key={i} pts={ngon(cx, i === 1 ? -74 : -54, 12, 12, 8, i)} fill={i === 1 ? PAL.red : '#4ab0e8'} />
			))}
		</g>
	</Obj>
);

// Passport booklet; stamp = text stamped across it
export const Passport: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string; title: string; sub?: string; stamp?: string; sp?: number}> = ({x, y, s = 1, rot = 0, c = '#2a3a7a', title, sub = 'PASAPORTE', stamp, sp = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<Obj r={6}>
			<Cut pts={rect(-140, -190, 280, 380, 1)} fill={c} />
			<Cut pts={rect(-140, -190, 20, 380, 2)} fill={tone(c, 0.8)} />
			<Label x={0} y={-110} text={title} size={36} font={SANS} weight={700} color={PAL.gold} />
			<circle cx={0} cy={-10} r={48} fill="none" stroke={PAL.gold} strokeWidth={6} />
			<Cut pts={ngon(0, -10, 20, 20, 5, 4, 0, -Math.PI / 2)} fill={PAL.gold} edge={0} />
			<Label x={0} y={110} text={sub} size={30} font={SANS} weight={700} color={PAL.gold} />
		</Obj>
		{stamp && <Stamp x={0} y={20} text={stamp} p={sp} size={64} rot={-18} />}
	</g>
);

// Rolled paper document unrolling (p 0..1), lines of text
export const Doc: React.FC<{x: number; y: number; w: number; h: number; title: string; lines?: string[]; p?: number; rot?: number; c?: string; size?: number}> = ({x, y, w, h, title, lines = [], p = 1, rot = 0, c = '#fbf3e0', size = 44}) => {
	const hh = h * p;
	// before it starts unrolling there is nothing on screen (a lone roll read as a floating white plate)
	if (p <= 0.01) return null;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.min(1, p * 6)})`}>
			<Obj r={6}>
				<Cut pts={rect(-w / 2, -h / 2, w, hh, 1)} fill={c} />
				{p > 0.2 && <Label x={0} y={-h / 2 + 70} text={title} size={size} font={SANS} weight={700} color={PAL.ink} />}
				{lines.map((t, i) => {
					const yy = -h / 2 + 140 + i * 62;
					return yy < -h / 2 + hh - 20 ? <Label key={i} x={-w / 2 + 40} y={yy} text={t} size={34} font={TYPE} color="#3a2a40" anchor="start" /> : null;
				})}
				<Cut pts={ngon(0, -h / 2 + hh, w / 2 + 14, 22, 14, 3)} fill={tone(c, 0.86)} />
			</Obj>
		</g>
	);
};

// ======================= match: two players seated at a table, side view =======================
export const MFLOOR = 1420;
export const MatchTable: React.FC<{x0: number; x1: number; top: number; floor: number; c?: string; label?: string; seed?: number}> = ({x0, x1, top, floor, c = '#2a4a8a', label, seed = 0}) => (
	<Obj r={6}>
		<Cut pts={[[x0 + 30, top - 70], [x1 - 30, top - 70], [x1, top], [x0, top]]} fill="#e9e1cc" seed={seed} />
		<Cut pts={rect(x0, top, x1 - x0, floor - top - 30, seed + 1)} fill={c} />
		<Cut pts={rect(x0, top, x1 - x0, 26, seed + 2)} fill="#e9e1cc" />
		<Cut pts={rect(x0 + 18, top + 26, 30, floor - top - 56, seed + 3)} fill={tone(c, 0.85)} />
		<Cut pts={rect(x1 - 48, top + 26, 30, floor - top - 56, seed + 4)} fill={tone(c, 0.8)} />
		<Cut pts={rect(x0 + 10, floor - 34, 36, 34, seed + 5)} fill="#2a2440" />
		<Cut pts={rect(x1 - 46, floor - 34, 36, 34, seed + 6)} fill="#2a2440" />
		{label && <Label x={(x0 + x1) / 2} y={top + 120} text={label} size={44} font={SANS} weight={700} color={PAL.gold} spacing={3} />}
	</Obj>
);

export type Side = {look: Look; pose?: Pose; mood?: Mood; talking?: boolean; absent?: boolean; s?: number; standing?: number};
// Players at x 205 / 875 facing the table between 330..750. Optional props drawn before (behind) and after the table.
export const Match: React.FC<{
	a: Side;
	b: Side;
	pos: BoardPos;
	lift?: {i: number; dx: number; dy: number};
	cloth?: string;
	label?: string;
	clock?: {press?: number; tl?: number; tr?: number};
	behind?: React.ReactNode;
	front?: React.ReactNode;
	chair?: string;
}> = ({a, b, pos, lift, cloth, label, clock, behind, front, chair = '#8a3a2a'}) => {
	const f = useCurrentFrame();
	const seat = MFLOOR - SEAT_H - 14;
	const hip = (sd: Side) => (sd.standing ? seat + (MFLOOR - 225 - seat) * sd.standing : seat);
	return (
		<>
			{behind}
			<TourChair x={195} floor={MFLOOR} facing={1} c={chair} />
			<TourChair x={885} floor={MFLOOR} facing={-1} c={chair} />
			{!a.absent && <Toon x={205 + (a.standing ?? 0) * 60} hip={hip(a)} s={a.s ?? 1} look={a.look} view="q" facing={1} seed={1} pose={a.pose} mood={a.mood ?? 'focus'} talking={a.talking} r={7} />}
			{!b.absent && <Toon x={875 - (b.standing ?? 0) * 60} hip={hip(b)} s={b.s ?? 1} look={b.look} view="q" facing={-1} seed={2} pose={b.pose} mood={b.mood ?? 'focus'} talking={b.talking} r={7} />}
			<MatchTable x0={330} x1={750} top={1200} floor={MFLOOR} c={cloth} label={label} />
			<TableBoard cx={540} y={1176} w={250} pos={pos} lift={lift} />
			<Clock x={540} y={1086} s={0.7} press={clock?.press ?? 0} tl={clock?.tl ?? f / 300} tr={clock?.tr ?? 0.4 + f / 500} />
			{front}
		</>
	);
};

// checkered pattern for Rey Enigma's suit (local to each body piece, so it moves with him)
export const ChkDefs: React.FC<{size?: number}> = ({size = 22}) => (
	<defs>
		<pattern id="chk" width={size * 2} height={size * 2} patternUnits="userSpaceOnUse">
			<rect width={size * 2} height={size * 2} fill="#f4f2ee" />
			<rect width={size} height={size} fill="#1a1820" />
			<rect x={size} y={size} width={size} height={size} fill="#1a1820" />
		</pattern>
	</defs>
);

// Deep Blue: two tall black cabinets with a blue band, blinking lights; err = glitch amount 0..1
export const DeepBlue: React.FC<{x: number; floor: number; s?: number; err?: number; label?: boolean}> = ({x, floor, s = 1, err = 0, label = true}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={7}>
			<g transform={`translate(${x} ${floor}) scale(${s})`}>
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<Cut pts={rect(sd * 120 - 100, -900, 200, 900, sd + 2)} fill="#1a1a2a" />
						<Cut pts={rect(sd * 120 - 100, -900, 200, 24, sd + 4)} fill="#2a2a44" />
						<Cut pts={rect(sd * 120 - 100, -560, 200, 60, sd + 6)} fill={err > 0.5 && Math.floor(f / 3) % 2 ? PAL.red : '#2f5fd0'} />
						{Array.from({length: 18}, (_, i) => (
							<rect key={i} x={sd * 120 - 80 + (i % 6) * 28} y={-860 + Math.floor(i / 6) * 40} width={14} height={14} fill={Math.abs(Math.sin(f / (5 + (i % 5)) + i + sd)) > 0.5 ? (err > 0.5 ? '#ff5a4a' : '#7ad0ff') : '#2a3a5a'} />
						))}
						{Array.from({length: 7}, (_, i) => (
							<Cut key={i} pts={rect(sd * 120 - 84, -460 + i * 60, 168, 10, i + sd * 10)} fill="#2a2a3e" edge={0} />
						))}
					</g>
				))}
				{label && <Cut pts={rect(-200, -572, 400, 76, 9)} fill={err > 0.5 && Math.floor(f / 3) % 2 ? PAL.red : '#2f5fd0'} />}
				{label && <Label x={0} y={-520} text="DEEP BLUE" size={48} font={SANS} weight={700} color="#fff" spacing={4} />}
			</g>
		</Obj>
	);
};

// CRT monitor on the table showing the machine's move
export const Crt: React.FC<{x: number; y: number; s?: number; text?: string; c?: string}> = ({x, y, s = 1, text = 'Cxe6', c = '#7af0a8'}) => (
	<Obj r={5}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={rect(-110, -190, 220, 180, 1)} fill="#d8d4c8" />
			<Cut pts={rect(-90, -172, 180, 130, 2)} fill="#0e1a2e" />
			<Label x={0} y={-94} text={text} size={40} font={SANS} weight={700} color={c} />
			<Cut pts={rect(-40, -10, 80, 14, 3)} fill="#b8b4a8" />
		</g>
	</Obj>
);

// ======================= foreground audience, seen from behind (fills the floor in front of the action) =======================
const SP_JK = ['#3a3a4a', '#4a3a30', '#2a3a52', '#5a4a3a', '#3a4a3a', '#4a2e3a', '#6a5a48'];
const SP_HR = ['#1c1830', '#3b2a24', '#6a3d22', '#8a8090', '#2a1b18', '#5a4a3a'];
const SP_SK = ['#f3c9a0', '#d9a47c', '#e8b892', '#b9784e'];
const pick = <T,>(a: T[], id: number, k: number) => a[Math.abs(Math.floor(rnd(id, k) * 97)) % a.length];
export const Spectators: React.FC<{y?: number; s?: number; hats?: boolean; seed?: number; x0?: number; x1?: number; turn?: number}> = ({y = 1990, s = 1, hats, seed = 0, x0 = -80, x1 = 1160, turn = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			{[1, 0].map((row) => {
				const sc = s * (row ? 0.84 : 1);
				const base = y - row * 125 * s;
				const step = 215 * sc;
				const n = Math.ceil((x1 - x0) / step) + 1;
				return Array.from({length: n}, (_, i) => {
					const id = seed * 50 + row * 17 + i;
					const x = x0 + (i + (row ? 0.5 : 0) + rnd(id, 1) * 0.18) * step + nz(f / 60, id) * 4;
					const by = base + rnd(id, 2) * 14 * sc;
					const jk = pick(SP_JK, id, 3);
					const hr = pick(SP_HR, id, 4);
					const sk = pick(SP_SK, id, 5);
					const bald = rnd(id, 6) > 0.6;
					const hat = hats && rnd(id, 7) > -0.35;
					const lean = nz(f / 45, id + 3) * 3 + turn * (x < 540 ? 4 : -4);
					const P = (px: number, py: number): Pt => [x + px * sc, by + py * sc];
					return (
						<Obj key={id} r={6}>
							<g transform={`rotate(${lean} ${x} ${by})`}>
								<Cut pts={[P(-120, 40), P(-114, -110), P(-74, -160), P(74, -160), P(114, -110), P(120, 40)]} fill={jk} seed={id} />
								<Cut pts={[P(-26, -205), P(26, -205), P(30, -150), P(-30, -150)]} fill={sk} seed={id + 1} />
								<Cut pts={[P(-34, -162), P(0, -138), P(34, -162)]} fill="#f2efe8" seed={id + 2} edge={0} />
								<Cut pts={ngon(x - 58 * sc, by - 250 * sc, 12 * sc, 18 * sc, 9, id)} fill={sk} />
								<Cut pts={ngon(x + 58 * sc, by - 250 * sc, 12 * sc, 18 * sc, 9, id + 1)} fill={sk} />
								<Cut pts={ngon(x, by - 262 * sc, 60 * sc, 68 * sc, 15, id + 2)} fill={bald ? sk : hr} />
								{bald && <Cut pts={[P(-60, -262), P(-56, -228), P(-30, -200), P(30, -200), P(56, -228), P(60, -262), P(40, -246), P(-40, -246)]} fill={hr} seed={id + 3} />}
								{hat && (
									<>
										<Cut pts={ngon(x, by - 300 * sc, 92 * sc, 16 * sc, 14, id + 4)} fill="#2a2632" />
										<Cut pts={[P(-56, -300), P(-50, -366), P(50, -366), P(56, -300)]} fill={rnd(id, 8) > 0 ? '#3a3444' : '#5a4a3a'} seed={id + 5} />
										<Cut pts={rect(x - 56 * sc, by - 318 * sc, 112 * sc, 16 * sc, id + 6)} fill="#6a2a3a" edge={0} />
									</>
								)}
							</g>
						</Obj>
					);
				});
			})}
		</>
	);
};

// potted palm / plant (floor decoration)
export const Plant: React.FC<{x: number; floor: number; s?: number; seed?: number; pot?: string}> = ({x, floor, s = 1, seed = 0, pot = '#b8603a'}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={6}>
			<g transform={`translate(${x} ${floor}) scale(${s})`}>
				{Array.from({length: 7}, (_, i) => {
					const a = -Math.PI / 2 + (i - 3) * 0.42 + nz(f / 40, seed + i) * 0.05;
					const L2 = 260 + (i % 2) * 60;
					const ex = Math.cos(a) * L2;
					const ey = -170 + Math.sin(a) * L2;
					return <Cut key={i} pts={[[0, -170], [ex * 0.5 - 30, ey * 0.5 - 100], [ex, ey], [ex * 0.5 + 30, ey * 0.5 - 70]]} fill={i % 2 ? '#3f9a4a' : '#2f8a3a'} seed={seed + i} />;
				})}
				<Cut pts={[[-90, -180], [90, -180], [70, 0], [-70, 0]]} fill={pot} seed={seed + 9} />
				<Cut pts={rect(-100, -196, 200, 28, seed + 10)} fill={tone(pot, 1.15)} />
			</g>
		</Obj>
	);
};
