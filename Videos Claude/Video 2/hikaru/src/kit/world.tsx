import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip} from './paper';
import {Obj} from './obj';
import {nz, tone} from './toon';
import {SANS} from './fonts';

export const PAL = {
	cream: '#fff4dc',
	ink: '#1f1740',
	gold: '#f6b72e',
	orange: '#ee7a22',
	red: '#d8413a',
	teal: '#1f8a8a',
	blue: '#2f5fd0',
	navy: '#14205a',
	violet: '#5b3aa8',
	green: '#4c9a3c',
	wood: '#b8662f',
};
const CROWD_SHIRTS = ['#e8543a', '#f6b72e', '#2f9bd0', '#4c9a3c', '#d84b8a', '#ee7a22', '#7c5ad0', '#1f8a8a', '#f2e6c8', '#c33a52'];
const SKINS = ['#f3c9a0', '#d9a47c', '#b9784e', '#8a5534', '#f0b894', '#a8693f'];
const HAIRS = ['#1c1830', '#3b2a24', '#6a3d22', '#c98a3e', '#2a1b18', '#8a8090'];

// ---------- crowd: every fan has its own gesture, timing and energy ----------
export const Crowd: React.FC<{x0: number; x1: number; y: number; rows?: number; s?: number; seed?: number; hype?: number; phones?: boolean; dim?: number; r?: number}> = ({
	x0,
	x1,
	y,
	rows = 3,
	s = 1,
	seed = 0,
	hype = 0.6,
	phones = true,
	dim = 1,
	r = 5,
}) => {
	const f = useCurrentFrame();
	return (
		<>
			{Array.from({length: rows}, (_, row) => {
				const rr = rows - 1 - row; // back rows first
				const yy = y - rr * 70 * s;
				const sc = s * (1 - rr * 0.08);
				const n = Math.floor((x1 - x0) / (62 * sc));
				const dk = dim * (1 - rr * 0.12);
				return (
					<Obj key={row} r={r} dropO={0.25} drop={[4, 6]}>
						{Array.from({length: n}, (_, i) => {
							const id = seed * 100 + rr * 37 + i;
							const x = x0 + (i + 0.5 + rnd(id, 1) * 0.3) * ((x1 - x0) / n);
							const kind = rnd(id, 2);
							const own = 0.5 + 0.5 * rnd(id, 3); // personal energy
							const h = Math.max(0, Math.min(1, hype * (0.6 + own * 0.6) + nz(f / 40, id) * 0.15));
							const jump = -Math.max(0, nz(f / (4 + own * 3), id + 4)) * 14 * h * sc;
							const sh = CROWD_SHIRTS[Math.abs(Math.floor(rnd(id, 5) * 99)) % CROWD_SHIRTS.length];
							const sk = SKINS[Math.abs(Math.floor(rnd(id, 6) * 99)) % SKINS.length];
							const hr = HAIRS[Math.abs(Math.floor(rnd(id, 7) * 99)) % HAIRS.length];
							const wave = nz(f / (5 + own * 4), id + 8);
							// gesture: wave both arms / one fist pump / clap / phone up
							let aL = 12;
							let aR = -12;
							let phone = false;
							if (kind > 0.35) {
								aL = 20 + h * (130 + wave * 30);
								aR = -20 - h * (120 - wave * 30);
							} else if (kind > -0.2) {
								aR = -15 - h * 150 * Math.max(0.2, Math.abs(nz(f / 6, id + 9)));
								aL = 18;
							} else if (kind > -0.6 || !phones) {
								const c = Math.abs(Math.sin(f / (3.5 + own) + id)) * h;
								aL = 40 + c * 30;
								aR = -40 - c * 30;
							} else {
								aR = -150;
								phone = true;
							}
							const bodyH = 90 * sc;
							const hy = yy + jump;
							const shy = hy - bodyH;
							const arm = (sx: number, a: number, k: number): Pt => [sx + Math.sin((a * Math.PI) / 180) * 70 * sc * k, shy + 8 * sc + Math.cos((a * Math.PI) / 180) * 70 * sc];
							const L: Pt = arm(x - 26 * sc, -aL, 1);
							const Rr: Pt = arm(x + 26 * sc, -aR, 1);
							const hairStyle = rnd(id, 10);
							return (
								<g key={i}>
									<Cut pts={strip([x - 24 * sc, shy + 10 * sc], L, 17 * sc, 14 * sc)} fill={tone(sh, 0.9 * dk)} seed={id} boil={0.7} />
									<Cut pts={strip([x + 24 * sc, shy + 10 * sc], Rr, 17 * sc, 14 * sc)} fill={tone(sh, 0.9 * dk)} seed={id + 1} boil={0.7} />
									<Cut pts={ngon(L[0], L[1], 9 * sc, 9 * sc, 6, id)} fill={tone(sk, dk)} seed={id + 2} boil={0.5} />
									<Cut pts={ngon(Rr[0], Rr[1], 9 * sc, 9 * sc, 6, id + 1)} fill={tone(sk, dk)} seed={id + 3} boil={0.5} />
									{phone && <Cut pts={rect(Rr[0] - 9 * sc, Rr[1] - 30 * sc, 18 * sc, 30 * sc, id)} fill="#24203a" seed={id + 4} boil={0.4} />}
									{phone && (f + id * 7) % 53 < 3 && <circle cx={Rr[0]} cy={Rr[1] - 22 * sc} r={9 * sc} fill="#fffbe8" />}
									<Cut pts={[[x - 30 * sc, shy], [x + 30 * sc, shy], [x + 34 * sc, hy + 60 * sc], [x - 34 * sc, hy + 60 * sc]]} fill={tone(sh, dk)} seed={id + 5} boil={0.7} />
									<Cut pts={[[x - 30 * sc, shy], [x - 12 * sc, shy], [x - 18 * sc, hy + 60 * sc], [x - 34 * sc, hy + 60 * sc]]} fill={tone(sh, 1.12 * dk)} seed={id + 6} boil={0.6} />
									<Cut pts={ngon(x, shy - 30 * sc, 25 * sc, 29 * sc, 10, id)} fill={tone(sk, dk)} seed={id + 7} boil={0.6} />
									{hairStyle > -0.5 && (
										<Cut
											pts={
												hairStyle > 0.4
													? ngon(x, shy - 44 * sc, 31 * sc, 24 * sc, 11, id, 0.18)
													: [[x - 27 * sc, shy - 28 * sc], [x - 24 * sc, shy - 56 * sc], [x, shy - 64 * sc], [x + 25 * sc, shy - 54 * sc], [x + 27 * sc, shy - 30 * sc], [x + 16 * sc, shy - 44 * sc], [x - 14 * sc, shy - 46 * sc]]
											}
											fill={tone(hr, dk)}
											seed={id + 8}
											boil={0.6}
										/>
									)}
									<circle cx={x - 8 * sc} cy={shy - 30 * sc} r={3 * sc} fill={PAL.ink} />
									<circle cx={x + 8 * sc} cy={shy - 30 * sc} r={3 * sc} fill={PAL.ink} />
									{h > 0.5 && <Cut pts={ngon(x, shy - 16 * sc, 7 * sc, 5 * sc * h, 6, id)} fill="#5a1e2e" seed={id + 9} boil={0.4} />}
								</g>
							);
						})}
					</Obj>
				);
			})}
		</>
	);
};

// ---------- trees: real trunk, branches and clumped foliage in 3 values ----------
export const Tree: React.FC<{x: number; y: number; s?: number; seed?: number; leaf?: string; trunk?: string; r?: number; cast?: {floor: number; sx: number; sy?: number; o?: number}}> = ({
	x,
	y,
	s = 1,
	seed = 0,
	leaf = '#3f9a4a',
	trunk = '#6b3f2a',
	r = 6,
	cast,
}) => {
	const f = useCurrentFrame();
	const sway = nz(f / 34, seed) * 2.2;
	const lean = rnd(seed, 1) * 8;
	const top: Pt = [lean, -230];
	const blobs = Array.from({length: 11}, (_, i) => {
		const a = (i / 11) * Math.PI * 2 + rnd(seed, i) * 0.4;
		const d = 70 + rnd(seed, i, 2) * 25;
		return [top[0] + Math.cos(a) * d * 1.25, top[1] - 60 + Math.sin(a) * d * 0.85, 62 + rnd(seed, i, 3) * 16] as [number, number, number];
	});
	return (
		<Obj r={r} cast={cast} dropO={0.25}>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				{/* trunk with root flare and two main branches */}
				<Cut pts={[[-30, 0], [-16, -12], [-13, -150], [lean - 9, -240], [lean + 9, -240], [13, -150], [16, -12], [32, 0]]} fill={trunk} seed={seed + 1} />
				<Cut pts={[[2, -20], [12, -14], [10, -150], [lean + 6, -235], [lean + 9, -235], [13, -150], [16, -12]]} fill={tone(trunk, 0.75)} seed={seed + 2} />
				<Cut pts={strip([-4, -130], [-90, -250], 16, 7)} fill={trunk} seed={seed + 3} />
				<Cut pts={strip([6, -150], [96, -265], 15, 6)} fill={trunk} seed={seed + 4} />
				<Cut pts={strip([lean, -200], [lean - 20, -330], 12, 5)} fill={trunk} seed={seed + 5} />
				<g transform={`rotate(${sway} 0 -150)`}>
					{blobs.map(([bx, by, br], i) => (
						<Cut key={i} pts={ngon(bx, by, br, br * 0.85, 10, seed + i, 0.14)} fill={tone(leaf, 0.72)} seed={seed + 10 + i} boil={1.2} />
					))}
					{blobs.slice(0, 8).map(([bx, by, br], i) => (
						<Cut key={i} pts={ngon(bx * 0.82 - 10, by - 16, br * 0.8, br * 0.66, 9, seed + 30 + i, 0.14)} fill={leaf} seed={seed + 30 + i} boil={1.1} />
					))}
					{/* sun side highlights (upper left) */}
					{[0, 1, 2, 3, 4].map((i) => {
						const [bx, by] = blobs[(i * 2 + 4) % 11];
						return <Cut key={i} pts={ngon(bx * 0.6 - 34, by - 34, 30 + i * 2, 22, 8, seed + 50 + i, 0.16)} fill={tone(leaf, 1.3)} seed={seed + 50 + i} boil={1} />;
					})}
					{/* a few leaf flecks so the crown edge is not one smooth line */}
					{Array.from({length: 9}, (_, i) => {
						const [bx, by, br] = blobs[i];
						const a = rnd(seed, i, 9) * 3;
						return <Cut key={i} pts={ngon(bx + Math.cos(a) * br, by + Math.sin(a) * br * 0.8, 9, 6, 5, seed + i, 0.2, a)} fill={tone(leaf, i % 2 ? 1.15 : 0.8)} seed={seed + 70 + i} boil={0.8} />;
					})}
				</g>
			</g>
		</Obj>
	);
};

// Conifer: stacked jagged tiers with drooping tips (never a plain triangle)
export const Pine: React.FC<{x: number; y: number; s?: number; seed?: number; leaf?: string; r?: number; snow?: boolean}> = ({x, y, s = 1, seed = 0, leaf = '#1f6e5a', r = 5, snow}) => {
	const f = useCurrentFrame();
	const sway = nz(f / 30, seed) * 1.6;
	const tiers = 6;
	return (
		<Obj r={r} dropO={0.22}>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<Cut pts={rect(-11, -60, 22, 62, seed)} fill="#5a3324" seed={seed} />
				<g transform={`rotate(${sway} 0 -40)`}>
					{Array.from({length: tiers}, (_, i) => {
						const t = i / tiers;
						const yb = -40 - i * 58;
						const w = 120 * (1 - t * 0.8);
						const hgt = 110 - i * 6;
						const n = 7;
						const pts: Pt[] = [[0, yb - hgt]];
						for (let j = 0; j <= n; j++) {
							const xx = w - (2 * w * j) / n;
							const droop = j % 2 === 0 ? 14 + rnd(seed, i, j) * 6 : -4;
							pts.push([xx, yb + droop]);
						}
						const lit: Pt[] = [[0, yb - hgt], [-w * 0.15, yb - 6], [-w, yb + 10], [-w * 0.55, yb - hgt * 0.35]];
						return (
							<g key={i}>
								<Cut pts={pts} fill={tone(leaf, 0.85 + (i % 2) * 0.1)} seed={seed + i * 3} boil={1} />
								<Cut pts={lit} fill={tone(leaf, 1.25)} seed={seed + i * 3 + 1} boil={0.8} />
								{snow && <Cut pts={[[0, yb - hgt], [-w * 0.45, yb - hgt * 0.45], [-w * 0.2, yb - hgt * 0.5], [w * 0.3, yb - hgt * 0.55]]} fill="#f4f6ff" seed={seed + i * 3 + 2} boil={0.6} />}
							</g>
						);
					})}
				</g>
			</g>
		</Obj>
	);
};

// Bush: low clump of foliage blobs with flowers
export const Bush: React.FC<{x: number; y: number; s?: number; seed?: number; leaf?: string; flower?: string}> = ({x, y, s = 1, seed = 0, leaf = '#3f9a4a', flower}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={5} dropO={0.25}>
			<g transform={`translate(${x} ${y}) scale(${s}) rotate(${nz(f / 26, seed) * 1.5} 0 0)`}>
				{[-60, -20, 25, 60].map((bx, i) => (
					<Cut key={i} pts={ngon(bx, -40 - (i % 2) * 18, 52, 44, 10, seed + i, 0.12)} fill={tone(leaf, 0.75 + (i % 2) * 0.15)} seed={seed + i} boil={1} />
				))}
				{[-40, 10, 45].map((bx, i) => (
					<Cut key={i} pts={ngon(bx - 8, -62 - (i % 2) * 10, 30, 22, 8, seed + 9 + i, 0.15)} fill={tone(leaf, 1.25)} seed={seed + 9 + i} boil={0.8} />
				))}
				{flower &&
					Array.from({length: 7}, (_, i) => <Cut key={i} pts={ngon(-70 + i * 23, -50 - ((i * 37) % 40), 7, 7, 5, seed + i)} fill={i % 2 ? flower : PAL.cream} seed={seed + 20 + i} boil={0.5} />)}
			</g>
		</Obj>
	);
};

// ---------- sky ----------
export const Cloud: React.FC<{x: number; y: number; s?: number; seed?: number; speed?: number; c?: string}> = ({x, y, s = 1, seed = 0, speed = 0.3, c = '#fff8ec'}) => {
	const f = useCurrentFrame();
	const xx = x + f * speed;
	return (
		<Obj r={4} dropO={0.18} drop={[5, 8]}>
			<g transform={`translate(${xx} ${y}) scale(${s})`}>
				<Cut pts={[[-150, 0], [150, 0], [130, -30], [-130, -30]]} fill={c} seed={seed} />
				{[-95, -35, 30, 90].map((bx, i) => (
					<Cut key={i} pts={ngon(bx, -40 - (i % 2 ? 30 : 0), 60 + (i % 2) * 14, 48 + (i % 2) * 12, 10, seed + i, 0.06)} fill={c} seed={seed + i + 1} boil={0.7} />
				))}
				<Cut pts={[[-150, 0], [150, 0], [140, -14], [-140, -14]]} fill={tone(c, 0.88)} seed={seed + 9} boil={0.5} />
			</g>
		</Obj>
	);
};

export const Bird: React.FC<{x: number; y: number; s?: number; seed?: number; c?: string}> = ({x, y, s = 1, seed = 0, c = PAL.ink}) => {
	const f = useCurrentFrame();
	const w = Math.sin(f / (3.2 + rnd(seed) * 0.8) + seed) * 24 * (0.7 + 0.3 * nz(f / 20, seed));
	const glide = nz(f / 30, seed) > 0.5 ? 0.25 : 1; // sometimes glides
	return (
		<g transform={`translate(${x + nz(f / 25, seed) * 10} ${y + nz(f / 21, seed + 2) * 8}) scale(${s})`}>
			<Cut pts={[[-34, -w * glide], [-8, -4], [0, 2], [8, -4], [34, -w * glide], [6, 4], [0, 8], [-6, 4]]} fill={c} seed={seed} boil={0.5} />
		</g>
	);
};

// ---------- celebration ----------
export const Confetti: React.FC<{n?: number; from?: number; seed?: number; area?: [number, number, number]; colors?: string[]}> = ({n = 70, from = 0, seed = 0, area = [0, 1080, 1700], colors = ['#f6b72e', '#e8543a', '#2f9bd0', '#4c9a3c', '#d84b8a', '#fff4dc']}) => {
	const f = useCurrentFrame() - from;
	if (f < 0) return null;
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const sp = 4 + (rnd(seed, i, 1) * 0.5 + 0.5) * 6;
				const y = -60 - (rnd(seed, i, 2) * 0.5 + 0.5) * 700 + f * sp;
				if (y > area[2]) return null;
				const x = area[0] + (rnd(seed, i, 3) * 0.5 + 0.5) * (area[1] - area[0]) + Math.sin(f / (9 + (i % 5) * 2) + i) * 26;
				const flip = Math.cos(f / (4 + (i % 4)) + i); // flutter: the paper turns over
				const rot = f * (3 + (i % 5)) * (i % 2 ? 1 : -1) + i * 40;
				const c = colors[i % colors.length];
				return (
					<g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)`}>
						<rect x={-9} y={-5} width={18} height={10} fill={Math.abs(flip) < 0.3 ? tone(c, 0.8) : c} />
					</g>
				);
			})}
		</>
	);
};

export const Heart: React.FC<{x: number; y: number; s?: number; c?: string; seed?: number}> = ({x, y, s = 1, c = '#e8435a', seed = 0}) => (
	<Obj r={4} dropO={0.2}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={[[0, 30], [-30, 2], [-32, -14], [-20, -26], [-6, -22], [0, -12], [6, -22], [20, -26], [32, -14], [30, 2]]} fill={c} seed={seed} />
			<Cut pts={[[-22, -16], [-14, -20], [-10, -12], [-20, -6]]} fill={tone(c, 1.4)} seed={seed + 1} />
		</g>
	</Obj>
);

export const Emoji: React.FC<{x: number; y: number; s?: number; kind?: 'laugh' | 'wow' | 'sad' | 'fire' | 'clap'; seed?: number}> = ({x, y, s = 1, kind = 'laugh', seed = 0}) => (
	<Obj r={4} dropO={0.2}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{kind === 'fire' ? (
				<>
					<Cut pts={[[0, -44], [22, -14], [30, 10], [18, 32], [-18, 32], [-30, 10], [-16, -10], [-6, 4]]} fill="#ee5a22" seed={seed} />
					<Cut pts={[[2, -12], [14, 8], [10, 26], [-10, 26], [-14, 10], [-4, 0]]} fill="#f6c02e" seed={seed + 1} />
				</>
			) : kind === 'clap' ? (
				<>
					<Cut pts={[[-26, 30], [-30, -10], [-16, -36], [0, -30], [4, 20]]} fill="#f6c02e" seed={seed} />
					<Cut pts={[[26, 30], [30, -10], [16, -36], [2, -30], [-4, 20]]} fill="#e8a826" seed={seed + 1} />
				</>
			) : (
				<>
					<Cut pts={ngon(0, 0, 34, 34, 12, seed)} fill="#f8c630" seed={seed} />
					<Cut pts={ngon(-8, -10, 18, 14, 8, seed)} fill="#ffe27a" seed={seed + 1} />
					{kind === 'laugh' && (
						<>
							<Cut pts={[[-18, -8], [-6, -12], [-18, -14]]} fill={PAL.ink} seed={seed + 2} />
							<Cut pts={[[18, -8], [6, -12], [18, -14]]} fill={PAL.ink} seed={seed + 3} />
							<Cut pts={[[-20, 4], [20, 4], [12, 22], [-12, 22]]} fill="#6a1e2e" seed={seed + 4} />
							<Cut pts={ngon(-26, 0, 5, 8, 6, seed)} fill="#5ab8f0" seed={seed + 5} />
						</>
					)}
					{kind === 'wow' && (
						<>
							<Cut pts={ngon(-11, -8, 5, 7, 6, seed)} fill={PAL.ink} seed={seed + 2} />
							<Cut pts={ngon(11, -8, 5, 7, 6, seed)} fill={PAL.ink} seed={seed + 3} />
							<Cut pts={ngon(0, 14, 8, 10, 8, seed)} fill="#6a1e2e" seed={seed + 4} />
						</>
					)}
					{kind === 'sad' && (
						<>
							<Cut pts={ngon(-11, -6, 4, 6, 6, seed)} fill={PAL.ink} seed={seed + 2} />
							<Cut pts={ngon(11, -6, 4, 6, 6, seed)} fill={PAL.ink} seed={seed + 3} />
							<Cut pts={[[-12, 18], [0, 10], [12, 18], [10, 21], [0, 14], [-10, 21]]} fill="#6a1e2e" seed={seed + 4} />
							<Cut pts={[[14, 0], [20, 14], [14, 18], [10, 12]]} fill="#5ab8f0" seed={seed + 5} />
						</>
					)}
				</>
			)}
		</g>
	</Obj>
);

// Particles that rise and fade (chat hearts, emojis): each on its own lane, speed and wobble
export const Rising: React.FC<{x: number; y: number; w: number; h: number; n?: number; seed?: number; from?: number; render: (i: number, x: number, y: number, s: number) => React.ReactNode}> = ({
	x,
	y,
	w,
	h,
	n = 8,
	seed = 0,
	from = 0,
	render,
}) => {
	const f = useCurrentFrame() - from;
	if (f < 0) return null;
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const per = 50 + (rnd(seed, i, 1) * 0.5 + 0.5) * 50;
				const off = (rnd(seed, i, 2) * 0.5 + 0.5) * per;
				const t = ((f + off) % per) / per;
				if (f + off < per * 0.999 && t < 0) return null;
				const xx = x + (rnd(seed, i, 3) * 0.5 + 0.5) * w + Math.sin(t * 6 + i) * 18;
				const yy = y - t * h;
				const sc = t < 0.15 ? t / 0.15 : t > 0.85 ? (1 - t) / 0.15 : 1;
				return <g key={i}>{render(i, xx, yy, sc)}</g>;
			})}
		</>
	);
};

// ---------- stage & hall ----------
export const Curtain: React.FC<{x: number; y: number; w: number; h: number; c?: string; seed?: number; open?: number}> = ({x, y, w, h, c = '#b02a3a', seed = 0}) => {
	const f = useCurrentFrame();
	const n = Math.round(w / 70);
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const fx = x + (i * w) / n;
				const sw = nz(f / 40, seed + i) * 4;
				const fw = w / n;
				return (
					<g key={i}>
						<Cut pts={[[fx, y], [fx + fw, y], [fx + fw + sw, y + h], [fx + sw, y + h]]} fill={c} seed={seed + i} boil={0.6} />
						<Cut pts={[[fx + fw * 0.55, y], [fx + fw, y], [fx + fw + sw, y + h], [fx + fw * 0.6 + sw, y + h]]} fill={tone(c, 0.78)} seed={seed + 40 + i} boil={0.6} />
						<Cut pts={[[fx + fw * 0.12, y], [fx + fw * 0.26, y], [fx + fw * 0.26 + sw, y + h], [fx + fw * 0.14 + sw, y + h]]} fill={tone(c, 1.16)} seed={seed + 80 + i} boil={0.6} />
					</g>
				);
			})}
		</g>
	);
};

// Wallpaper with vertical stripes and a chair-rail + wainscot (reference-style interiors)
export const Wall: React.FC<{x?: number; y?: number; w?: number; h: number; c: string; c2?: string; stripe?: number; wain?: string; wainH?: number; seed?: number}> = ({
	x = -400,
	y = -400,
	w = 1900,
	h,
	c,
	c2,
	stripe = 90,
	wain,
	wainH = 260,
	seed = 0,
}) => (
	<g>
		<rect x={x} y={y} width={w} height={h} fill={c} />
		{c2 && Array.from({length: Math.ceil(w / stripe)}, (_, i) => <rect key={i} x={x + i * stripe} y={y} width={stripe * 0.45} height={h} fill={c2} />)}
		{wain && (
			<>
				<Cut pts={rect(x, y + h - wainH, w, wainH + 20, seed)} fill={wain} />
				{Array.from({length: Math.ceil(w / 180)}, (_, i) => (
					<Cut key={i} pts={rect(x + i * 180 + 24, y + h - wainH + 34, 132, wainH - 70, seed + i)} fill={tone(wain, 0.88)} />
				))}
				<Cut pts={rect(x, y + h - wainH - 16, w, 22, seed + 99)} fill={tone(wain, 1.2)} />
			</>
		)}
	</g>
);

// Checkerboard wooden floor in perspective (horizon at y0, near edge at y1)
export const CheckerFloor: React.FC<{y0: number; y1: number; a?: string; b?: string; cx?: number; n?: number; rows?: number}> = ({y0, y1, a = '#c9742e', b = '#9e4f24', cx = 540, n = 10, rows = 7}) => {
	const items: React.ReactNode[] = [];
	const xAt = (i: number, t: number) => cx + (i - n / 2) * (150 + t * 260);
	const yAt = (t: number) => y0 + (y1 - y0) * t;
	for (let r = 0; r < rows; r++) {
		const t0 = (r / rows) ** 1.4;
		const t1 = ((r + 1) / rows) ** 1.4;
		for (let i = -4; i < n + 4; i++)
			if ((i + r) % 2 === 0)
				items.push(<polygon key={`${r}_${i}`} points={[[xAt(i, t0), yAt(t0)], [xAt(i + 1, t0), yAt(t0)], [xAt(i + 1, t1), yAt(t1)], [xAt(i, t1), yAt(t1)]].map((p) => p.join(',')).join(' ')} fill={b} />);
	}
	return (
		<g>
			<rect x={-600} y={y0} width={2300} height={y1 - y0 + 800} fill={a} />
			{items}
			<rect x={-600} y={y0} width={2300} height={14} fill={tone(a, 0.7)} />
		</g>
	);
};

export const Banner: React.FC<{x: number; y: number; w: number; h: number; text: string; sub?: string; c?: string; ink?: string; seed?: number; size?: number}> = ({x, y, w, h, text, sub, c = PAL.gold, ink = PAL.ink, seed = 0, size = 64}) => {
	const f = useCurrentFrame();
	const sw = nz(f / 33, seed) * 1.4;
	return (
		<Obj r={6} dropO={0.3}>
			<g transform={`rotate(${sw} ${x + w / 2} ${y})`}>
				<Cut pts={strip([x + 20, y - 80], [x + 30, y], 4, 4)} fill="#3a2a40" seed={seed} />
				<Cut pts={strip([x + w - 20, y - 80], [x + w - 30, y], 4, 4)} fill="#3a2a40" seed={seed + 1} />
				<Cut pts={[[x, y], [x + w, y], [x + w, y + h], [x + w / 2, y + h - 26], [x, y + h]]} fill={c} seed={seed + 2} />
				<Cut pts={[[x, y], [x + w, y], [x + w, y + 16], [x, y + 16]]} fill={tone(c, 0.8)} seed={seed + 3} />
				<Label x={x + w / 2} y={y + h * (sub ? 0.46 : 0.58)} text={text} size={size} font={SANS} weight={700} color={ink} />
				{sub && <Label x={x + w / 2} y={y + h * 0.72} text={sub} size={size * 0.5} font={SANS} weight={700} color={tone(ink, 1.4)} />}
			</g>
		</Obj>
	);
};

// Theatre spotlight can on a truss; the beam itself is a Lighting cone placed by the scene
export const SpotCan: React.FC<{x: number; y: number; a: number; c?: string}> = ({x, y, a, c = '#2a2440'}) => (
	<Obj r={4} dropO={0.2}>
		<g transform={`translate(${x} ${y})`}>
			<Cut pts={strip([0, -60], [0, 0], 8, 8)} fill="#4a4460" />
			<g transform={`rotate(${-a})`}>
				<Cut pts={[[-24, -10], [24, -10], [30, 56], [-30, 56]]} fill={c} />
				<Cut pts={[[-30, 50], [30, 50], [30, 60], [-30, 60]]} fill="#fff2c0" />
				<Cut pts={[[-20, -6], [-10, -6], [-14, 46], [-24, 46]]} fill={tone(c, 1.5)} />
			</g>
		</g>
	</Obj>
);

export const Truss: React.FC<{x0: number; x1: number; y: number}> = ({x0, x1, y}) => (
	<Obj r={4} dropO={0.2}>
		<Cut pts={rect(x0, y - 70, x1 - x0, 14, 1)} fill="#8a86a0" />
		<Cut pts={rect(x0, y - 30, x1 - x0, 14, 2)} fill="#6e6a88" />
		{Array.from({length: Math.floor((x1 - x0) / 60)}, (_, i) => (
			<Cut key={i} pts={strip([x0 + i * 60, y - 62], [x0 + i * 60 + 30, y - 24], 6, 6)} fill="#7a7694" />
		))}
	</Obj>
);

// ---------- props for rooms ----------
export const Shelf: React.FC<{x: number; y: number; w: number; seed?: number; wood?: string}> = ({x, y, w, seed = 0, wood = PAL.wood}) => {
	let cx = x + 14;
	const books: React.ReactNode[] = [];
	let i = 0;
	while (cx < x + w - 30) {
		const bw = 18 + Math.abs(rnd(seed, i)) * 18;
		const bh = 70 + Math.abs(rnd(seed, i, 2)) * 40;
		const lean = rnd(seed, i, 3) > 0.7 ? 12 : 0;
		const c = CROWD_SHIRTS[(i * 7 + seed) % CROWD_SHIRTS.length];
		books.push(
			<g key={i} transform={`rotate(${lean} ${cx + bw} ${y})`}>
				<Cut pts={rect(cx, y - bh, bw, bh, seed + i)} fill={c} />
				<Cut pts={rect(cx + 3, y - bh + 14, bw - 6, 6, seed + i + 50)} fill={tone(c, 1.35)} />
			</g>,
		);
		cx += bw + 3 + (rnd(seed, i, 4) > 0.75 ? 26 : 0);
		i++;
	}
	return (
		<Obj r={5} dropO={0.3}>
			{books}
			<Cut pts={rect(x, y, w, 18, seed)} fill={wood} />
			<Cut pts={rect(x, y + 16, w, 8, seed + 1)} fill={tone(wood, 0.7)} />
		</Obj>
	);
};

export const Plant: React.FC<{x: number; y: number; s?: number; seed?: number; pot?: string}> = ({x, y, s = 1, seed = 0, pot = '#d8603a'}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={5} dropO={0.3}>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				{Array.from({length: 9}, (_, i) => {
					const a = -70 + i * 17 + nz(f / (22 + i * 3), seed + i) * 5;
					const L = 120 + Math.abs(rnd(seed, i)) * 70;
					const tip: Pt = [Math.sin((a * Math.PI) / 180) * L, -70 - Math.cos((a * Math.PI) / 180) * L];
					const mid: Pt = [tip[0] * 0.5, -70 + (tip[1] + 70) * 0.5];
					const nx = -(tip[1] + 70) / L;
					const ny = tip[0] / L;
					return (
						<Cut
							key={i}
							pts={[[0, -70], [mid[0] + nx * 22, mid[1] + ny * 22], tip, [mid[0] - nx * 18, mid[1] - ny * 18]]}
							fill={i % 3 === 0 ? '#5ab04a' : i % 3 === 1 ? '#3a8a42' : '#2e6e3e'}
							seed={seed + i}
						/>
					);
				})}
				<Cut pts={[[-46, -80], [46, -80], [36, 0], [-36, 0]]} fill={pot} seed={seed + 20} />
				<Cut pts={[[-50, -84], [50, -84], [48, -66], [-48, -66]]} fill={tone(pot, 1.2)} seed={seed + 21} />
				<Cut pts={[[14, -66], [44, -66], [36, 0], [18, 0]]} fill={tone(pot, 0.8)} seed={seed + 22} />
			</g>
		</Obj>
	);
};

// Window with a night (or day) city outside; lights in windows switch on/off irregularly
export const CityWindow: React.FC<{x: number; y: number; w: number; h: number; night?: boolean; seed?: number; frame?: string}> = ({x, y, w, h, night = true, seed = 0, frame = '#f2e4c8'}) => {
	const f = useCurrentFrame();
	const id = `cw${seed}_${Math.round(x)}`;
	return (
		<Obj r={6} dropO={0.3}>
			<defs>
				<clipPath id={id}>
					<rect x={x} y={y} width={w} height={h} />
				</clipPath>
			</defs>
			<rect x={x} y={y} width={w} height={h} fill={night ? '#1a2a6a' : '#8fd0f0'} />
			<g clipPath={`url(#${id})`}>
				{night && <circle cx={x + w * 0.78} cy={y + h * 0.2} r={26} fill="#fff1c0" />}
				{Array.from({length: 7}, (_, i) => {
					const bx = x + i * (w / 6) - 20 + rnd(seed, i) * 10;
					const bh = h * (0.35 + Math.abs(rnd(seed, i, 2)) * 0.4);
					return (
						<g key={i}>
							<Cut pts={rect(bx, y + h - bh, w / 6 - 8, bh + 4, seed + i)} fill={night ? (i % 2 ? '#24357e' : '#2c2f6e') : i % 2 ? '#e8d8b8' : '#c8b8d8'} />
							{Array.from({length: 8}, (_, j) => {
								const on = nz(f / 70, seed + i * 9 + j) > -0.1;
								return <rect key={j} x={bx + 8 + (j % 2) * 22} y={y + h - bh + 14 + Math.floor(j / 2) * 30} width={12} height={14} fill={night ? (on ? '#ffd86a' : '#1a2460') : '#5a8ab8'} />;
							})}
						</g>
					);
				})}
			</g>
			<Cut pts={rect(x - 14, y - 14, w + 28, 16, seed)} fill={frame} />
			<Cut pts={rect(x - 14, y + h - 2, w + 28, 20, seed + 1)} fill={frame} />
			<Cut pts={rect(x - 14, y - 14, 16, h + 30, seed + 2)} fill={frame} />
			<Cut pts={rect(x + w - 2, y - 14, 16, h + 30, seed + 3)} fill={frame} />
			<Cut pts={rect(x + w / 2 - 6, y, 12, h, seed + 4)} fill={frame} />
			<Cut pts={rect(x, y + h / 2 - 6, w, 12, seed + 5)} fill={frame} />
		</Obj>
	);
};

export const Frame: React.FC<{x: number; y: number; w: number; h: number; c?: string; seed?: number; children?: React.ReactNode}> = ({x, y, w, h, c = '#e8a826', seed = 0, children}) => (
	<Obj r={5} dropO={0.3}>
		<Cut pts={rect(x - 12, y - 12, w + 24, h + 24, seed)} fill={c} />
		<Cut pts={rect(x, y, w, h, seed + 1)} fill="#fff4dc" />
		{children}
	</Obj>
);

// Desk lamp; its light is a Lighting cone placed by the scene at (x+70, y-150)
export const DeskLamp: React.FC<{x: number; y: number; c?: string}> = ({x, y, c = PAL.red}) => (
	<Obj r={5} dropO={0.3}>
		<Cut pts={[[x - 40, y], [x + 40, y], [x + 32, y - 14], [x - 32, y - 14]]} fill={tone(c, 0.8)} />
		<Cut pts={strip([x, y - 10], [x - 30, y - 120], 10, 10)} fill={c} />
		<Cut pts={strip([x - 30, y - 120], [x + 40, y - 170], 10, 10)} fill={c} />
		<Cut pts={[[x + 20, y - 190], [x + 70, y - 180], [x + 100, y - 130], [x + 40, y - 140]]} fill={c} />
		<Cut pts={[[x + 40, y - 140], [x + 100, y - 130], [x + 92, y - 124], [x + 46, y - 132]]} fill="#fff3c0" />
	</Obj>
);

// Office chair seen from the side; seat top at y-seat
export const OfficeChair: React.FC<{x: number; y: number; s?: number; c?: string; facing?: 1 | -1}> = ({x, y, s = 1, c = PAL.red, facing = 1}) => (
	<Obj r={5} dropO={0.25}>
		<g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
			<Cut pts={strip([-70, -4], [70, -4], 8, 8)} fill="#2a2440" />
			{[-70, 0, 70].map((wx, i) => (
				<Cut key={i} pts={ngon(wx, 4, 10, 10, 7, i)} fill="#1a1630" />
			))}
			<Cut pts={strip([0, -4], [0, -120], 14, 14)} fill="#6a6688" />
			<Cut pts={[[-70, -150], [70, -150], [64, -118], [-66, -118]]} fill={c} />
			<Cut pts={strip([-62, -140], [-92, -330], 18, 14)} fill="#3a3456" />
			<Cut pts={[[-120, -340], [-80, -350], [-58, -170], [-90, -160]]} fill={c} />
			<Cut pts={[[-112, -330], [-96, -334], [-78, -180], [-90, -176]]} fill={tone(c, 1.25)} />
		</g>
	</Obj>
);

// Tournament/home desk side view: top at y; legs to floor
export const Desk: React.FC<{x: number; y: number; w: number; floor: number; c?: string; seed?: number}> = ({x, y, w, floor, c = PAL.wood, seed = 0}) => (
	<Obj r={6} dropO={0.3}>
		<Cut pts={rect(x + 20, y, 26, floor - y, seed)} fill={tone(c, 0.7)} />
		<Cut pts={rect(x + w - 46, y, 26, floor - y, seed + 1)} fill={tone(c, 0.7)} />
		<Cut pts={rect(x + w * 0.55, y + 10, w * 0.4, (floor - y) * 0.45, seed + 2)} fill={tone(c, 0.85)} />
		<Cut pts={rect(x + w * 0.58, y + 40, w * 0.34, 8, seed + 3)} fill={tone(c, 0.65)} />
		<Cut pts={rect(x, y - 6, w, 26, seed + 4)} fill={c} />
		<Cut pts={rect(x, y - 6, w, 7, seed + 5)} fill={tone(c, 1.25)} />
	</Obj>
);

// Big number cards / plaques
export const Plaque: React.FC<{x: number; y: number; text: string; w?: number; h?: number; c?: string; ink?: string; size?: number; rot?: number; seed?: number; r?: number}> = ({
	x,
	y,
	text,
	w = 220,
	h = 110,
	c = PAL.cream,
	ink = PAL.ink,
	size = 64,
	rot = 0,
	seed = 0,
	r = 6,
}) => (
	<Obj r={r} dropO={0.3}>
		<g transform={`rotate(${rot} ${x} ${y})`}>
			<Cut pts={rect(x - w / 2, y - h / 2, w, h, seed)} fill={c} />
			<Cut pts={rect(x - w / 2, y + h / 2 - 12, w, 12, seed + 1)} fill={tone(c, 0.85)} />
			<Label x={x} y={y + size * 0.36} text={text} size={size} font={SANS} weight={700} color={ink} />
		</g>
	</Obj>
);

// Speech bubble with tail toward (tx, ty)
export const Bubble: React.FC<{x: number; y: number; w: number; h: number; tx: number; ty: number; c?: string; seed?: number; children?: React.ReactNode; p?: number}> = ({x, y, w, h, tx, ty, c = PAL.cream, seed = 0, children, p = 1}) => {
	if (p <= 0) return null;
	const cx = x + w / 2;
	const cy = y + h / 2;
	const sc = p < 1 ? 0.6 + 0.4 * p + Math.sin(p * Math.PI) * 0.12 : 1;
	return (
		<Obj r={6} dropO={0.3}>
			<g transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`} opacity={Math.min(1, p * 2)}>
				<Cut pts={[[cx - w * 0.12, y + h - 4], [cx + w * 0.08, y + h - 4], [tx, ty]]} fill={c} seed={seed} />
				<Cut pts={rect(x, y, w, h, seed + 1, 4)} fill={c} seed={seed + 1} />
				<Cut pts={rect(x, y + h - 14, w, 14, seed + 2)} fill={tone(c, 0.88)} seed={seed + 2} />
				{children}
			</g>
		</Obj>
	);
};
