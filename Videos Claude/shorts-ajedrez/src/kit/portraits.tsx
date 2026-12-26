// Paper-cutout caricature heads drawn from public photos. Same frame as Toon's own head: centre (0,0), chin about +74.
// psi = yaw (0 front, 0.62 three-quarter, 1.38 profile, PI back); a feature at face longitude lam sits at x = RX sin(lam + psi).
import React from 'react';
import {Cut, ngon, Pt} from './paper';
import type {Mood} from './toon';

export type HeadProps = {psi: number; skin: string; mood: Mood; mouth: number; lid: number; eye: [number, number]; seed: number; sway: number};
// skin shadow: warm, not the cool violet that toon's tone() gives to cloth
export const warm = (h: string, k: number) => '#' + [1, 3, 5].map((i, j) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - (1 - k) * [0.55, 1, 1.15][j])).toString(16).padStart(2, '0')).join('');
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const curve = (pts: [number, number][], a: number) => {
	for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) { const t = (a - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t * t * (3 - 2 * t); }
	return pts[pts.length - 1][1];
};
// hair mass: a top contour (absolute points, left to right) closed by the hairline seen from this yaw
export const hairMass = (top: Pt[], line: [number, number][], psi: number, rx: number, jag = 0): Pt[] => {
	const low: Pt[] = [];
	for (let i = 0; i <= 22; i++) { const u = Math.PI / 2 - (i / 22) * Math.PI, lam = wrap(u - psi); low.push([rx * Math.sin(u), curve(line, Math.abs(lam)) + (i % 2 ? jag : 0)]); }
	return [...top, ...low];
};
const browTilt: Record<Mood, number> = {calm: 0, smile: -1, grin: -3, sad: 8, shock: -3, focus: -7, tense: 7, angry: -14}; // + = inner end up
const browLift: Record<Mood, number> = {calm: 0, smile: 2, grin: 5, sad: 3, shock: 11, focus: -3, tense: 2, angry: -5};

export const Features: React.FC<HeadProps & {rx: number; iris: string; browC: string; browW: number; lip: string; noseW: number; glasses?: boolean; smileW: number; eyeH?: number; browY?: number; frame?: string}> = ({psi, skin, mood, mouth, lid, eye, seed, rx, iris, browC, browW, lip, noseW, glasses, smileW, eyeH = 1, browY = 0, frame = '#fff1dc'}) => {
	const px = (lam: number) => rx * 0.94 * Math.sin(lam + psi), sq = (lam: number) => 0.3 + 0.7 * Math.max(0, Math.cos(lam + psi)), sp = Math.sin(psi);
	const eyes = [-0.47, 0.47].filter((l) => Math.cos(l + psi) > 0.14);
	const nx = px(0), smile = {calm: 2, smile: 7, grin: 10, sad: -6, shock: 0, focus: 1, tense: -2, angry: -5}[mood];
	const open = Math.max(mouth, mood === 'grin' ? 0.62 : mood === 'shock' ? 0.85 : 0), mx = nx * 0.92, mw = smileW * sq(0) * (mood === 'shock' ? 0.62 : 1), my = 40;
	return (
		<>
			{eyes.map((l, i) => {
				const x = px(l), k = sq(l), o = eyeH * Math.max(0.1, 1 - lid) * (mood === 'shock' ? 1.18 : mood === 'focus' || mood === 'angry' ? 0.8 : 1), s = l < 0 ? 1 : -1;
				const ix = x + eye[0] * 4 * k + sp * 2.5, iy = -5 + eye[1] * 3.5, by = -28 + browY - browLift[mood];
				return (
					<g key={i}>
						<Cut pts={ngon(x, -5, 13.5 * k, 10.5 * o, 12, seed + i)} fill="#fffaf2" edge={0} seed={seed + 20 + i} boil={0.3} />
						{o > 0.35 && <Cut pts={ngon(ix, iy, 7.2 * k, 7.6 * Math.min(1, o), 10, seed + i)} fill={iris} edge={0} seed={seed + 22 + i} boil={0.2} />}
						{o > 0.35 && <Cut pts={ngon(ix, iy, 3.9 * k, 4.3 * Math.min(1, o), 8, seed + i)} fill="#17121f" edge={0} seed={seed + 24 + i} boil={0.2} />}
						{o > 0.35 && <circle cx={ix - 2.2} cy={iy - 2.8} r={1.9} fill="#fff" />}
						{/* upper lid */}
						<Cut pts={[[x - 15 * k, -5 - 3 * o], [x - 7 * k, -8 - 7.5 * o], [x + 7 * k, -8 - 7.5 * o], [x + 15 * k, -5 - 3 * o], [x + 7 * k, -5 - 7 * o], [x - 7 * k, -5 - 7 * o]]} fill={warm(skin, 0.42)} edge={0} seed={seed + 26 + i} boil={0.2} />
						<Cut pts={[[x - 17 * k, by + s * browTilt[mood] * 0.6 + (l < 0 ? 3 : 0)], [x, by - 4], [x + 17 * k, by - s * browTilt[mood] * 0.6 + (l < 0 ? 0 : 3)], [x + 16 * k, by + browW * (l < 0 ? 1 : 0.7) - s * browTilt[mood] * 0.6 + (l < 0 ? 0 : 3)], [x, by - 4 + browW], [x - 16 * k, by + browW * (l < 0 ? 0.7 : 1) + s * browTilt[mood] * 0.6 + (l < 0 ? 3 : 0)]]} fill={browC} edge={0} seed={seed + 28 + i} boil={0.3} />
					</g>
				);
			})}
			{/* nose */}
			{sp < 0.3 ? <Cut pts={[[nx - 3.5, -4], [nx + 3, -4], [nx + noseW, 17], [nx + 4, 22], [nx - 4, 22], [nx - noseW, 17]]} fill={warm(skin, 0.8)} edge={0} seed={seed + 30} boil={0.3} />
				: <Cut pts={[[nx - 7, -10], [nx + 1, -9], [nx + 5 + 13 * sp, 14], [nx + 3 + 9 * sp, 20], [nx - 8, 21]]} fill={warm(skin, sp > 0.9 ? 0.92 : 0.8)} edge={0} seed={seed + 30} boil={0.3} />}
			{/* mouth */}
			{open > 0.08 ? (
				<g>
					<Cut pts={[[mx - mw - 2, my - smile * 0.55 - 1], [mx, my - 3 + smile * 0.15], [mx + mw + 2, my - smile * 0.55 - 1], [mx + mw * 0.68, my + 4 + open * 13], [mx, my + 6 + open * 15], [mx - mw * 0.68, my + 4 + open * 13]]} fill={lip} edge={0} seed={seed + 31} boil={0.3} />
					<Cut pts={[[mx - mw + 1, my - smile * 0.45 + 1], [mx, my + smile * 0.15], [mx + mw - 1, my - smile * 0.45 + 1], [mx + mw * 0.58, my + 2 + open * 12], [mx - mw * 0.58, my + 2 + open * 12]]} fill="#4d1524" edge={0} seed={seed + 32} boil={0.3} />
					{mood !== 'shock' && <Cut pts={[[mx - mw * 0.86, my - smile * 0.4 + 1.5], [mx, my + smile * 0.15 + 1], [mx + mw * 0.86, my - smile * 0.4 + 1.5], [mx + mw * 0.66, my + 6], [mx - mw * 0.66, my + 6]]} fill="#fffaf0" edge={0} seed={seed + 33} boil={0.2} />}
				</g>
			) : <Cut pts={[[mx - mw, my - smile * 0.7], [mx, my + smile * 0.35], [mx + mw, my - smile * 0.7], [mx + mw * 0.55, my + 4.5 - smile * 0.1], [mx, my + 6 + smile * 0.4], [mx - mw * 0.55, my + 4.5 - smile * 0.1]]} fill={lip} edge={0} seed={seed + 32} boil={0.3} />}
			{glasses && (
				<g>
					{eyes.map((l, i) => {
						const x = px(l), k = sq(l), p = ngon(x, -2, 21.5 * k, 20, 14, 3).map((q) => q.join(',')).join(' ');
						return <g key={i}><polygon points={p} fill="#eaf6ff" fillOpacity={0.2} stroke="#7d5f50" strokeWidth={8.4} strokeLinejoin="round" /><polygon points={p} fill="none" stroke={frame} strokeWidth={5} strokeLinejoin="round" /><path d={`M${x - 11 * k} ${-12} L${x - 3 * k} ${-17}`} stroke="#fff" strokeWidth={3} opacity={0.85} /></g>;
					})}
					{eyes.length > 1 && <><path d={`M${px(-0.47) + 20 * sq(-0.47)} -6 Q${(px(-0.47) + px(0.47)) / 2} -13 ${px(0.47) - 20 * sq(0.47)} -6`} fill="none" stroke="#7d5f50" strokeWidth={8} /><path d={`M${px(-0.47) + 20 * sq(-0.47)} -6 Q${(px(-0.47) + px(0.47)) / 2} -13 ${px(0.47) - 20 * sq(0.47)} -6`} fill="none" stroke={frame} strokeWidth={4.6} /></>}
				</g>
			)}
		</>
	);
};
// temple arm of the glasses, from the lens to the ear
export const Temple: React.FC<{psi: number; rx: number; frame?: string}> = ({psi, rx, frame = '#fff1dc'}) => (
	<>{[-1, 1].map((s) => {
		const a = s * 0.47 + psi, b = s * 1.5 + psi;
		if (Math.cos(b) < -0.25 || Math.cos(a) < 0.1) return null;
		const x1 = rx * 0.94 * Math.sin(a) + s * 21 * (0.3 + 0.7 * Math.cos(a)), x2 = rx * Math.sin(b);
		return <g key={s}><path d={`M${x1} -8 L${x2} -6`} stroke="#7d5f50" strokeWidth={8} /><path d={`M${x1} -8 L${x2} -6`} stroke={frame} strokeWidth={4.6} /></g>;
	})}</>
);
export const ears = (psi: number, rx: number, skin: string, seed: number) => [-Math.PI / 2, Math.PI / 2].map((l, i) => {
	const u = l + psi, d = Math.cos(u);
	return d < -0.3 ? null : <g key={i}><Cut pts={ngon(rx * 1.0 * Math.sin(u), 5, 10 + 5 * Math.abs(d), 17, 9, seed + i)} fill={warm(skin, 0.9)} edge={0} seed={seed + 40 + i} boil={0.3} /><Cut pts={ngon(rx * 1.02 * Math.sin(u), 6, 4 + 3 * Math.abs(d), 9, 7, seed + i)} fill={warm(skin, 0.68)} edge={0} seed={seed + 42 + i} boil={0.3} /></g>;
});
export const skull = (psi: number, half: [number, number][]): Pt[] => { const s = Math.sin(psi); return [...half.map(([x, y]) => [x + s * Math.max(0, y) * 0.16, y] as Pt), ...[...half].reverse().map(([x, y]) => [-x + s * Math.max(0, y) * 0.16, y] as Pt)]; };

// GothamChess: tall dark curls over short sides, clear round glasses, trimmed full beard, strong brows
export const GothamHead: React.FC<HeadProps> = (p) => {
	const {psi, skin, seed, sway} = p, RX = 55, sp = Math.sin(psi), dark = '#2a1a16', mid = '#4b3026', beard = '#3f2a20', back = Math.cos(psi) < -0.5;
	const jaw: Pt[] = [];
	// beard band: outer jaw line, then the inner cheek line back; both follow the yaw
	const X = (lam: number, y: number) => RX * Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, lam + psi))) * (y > 40 ? 1 - (y - 40) * 0.0085 : 1) + sp * Math.max(0, y) * 0.16;
	for (const [l, y] of [[-1.5, 2], [-1.5, 28], [-1.25, 48], [-0.8, 67], [-0.35, 77], [0, 79], [0.35, 77], [0.8, 67], [1.25, 48], [1.5, 28], [1.5, 2]] as Pt[]) jaw.push([X(l, y) * 1.01, y]);
	for (const [l, y] of [[1.2, 2], [1.12, 22], [0.85, 36], [0.55, 37], [0.4, 28], [0.14, 25], [0, 27], [-0.14, 25], [-0.4, 28], [-0.55, 37], [-0.85, 36], [-1.12, 22], [-1.2, 2]] as Pt[]) jaw.push([X(l, y), y]);
	const curls: [number, number, number][] = [[-50, -48, 15], [-44, -66, 17], [-26, -80, 19], [-4, -86, 20], [19, -87, 20], [39, -76, 18], [51, -56, 15], [-14, -66, 19], [12, -68, 20], [34, -58, 17], [-34, -56, 16]];
	return (
		<g>
			{ears(psi, RX, skin, seed)}
			<Cut pts={skull(psi, [[20, -66], [44, -54], [54, -28], [55, 8], [51, 36], [38, 62], [16, 77]])} fill={skin} edge={0} seed={seed + 41} boil={0.5} />
			{!back && <Cut pts={jaw} fill={beard} edge={0} seed={seed + 43} boil={0.7} />}
			{!back && <Features {...p} rx={RX} iris="#6d93ab" browC={dark} browW={8.5} lip="#c9695f" noseW={10} glasses smileW={19} />}
			{!back && <Temple psi={psi} rx={RX} />}
			{/* short sides */}
			<Cut pts={hairMass([[-54, -34], [-46, -60], [-20, -74], [20, -74], [46, -60], [54, -34]], [[0, -42], [0.75, -41], [1.0, -30], [1.18, 2], [1.5, 6], [2.0, 24], [Math.PI, 40]], psi, RX * 1.02)} fill={mid} edge={0} seed={seed + 2} boil={0.5} />
			{curls.map(([x, y, r], i) => <Cut key={i} pts={ngon(x * (0.94 + 0.06 * Math.cos(psi)) + sp * 5 + sway * 0.4 * (y < -70 ? 1 : 0.3), y, r, r * 0.94, 9, seed + i, 0.12)} fill={dark} edge={0} seed={seed + 50 + i} boil={0.6} />)}
			{curls.slice(1, 10).filter((_, i) => i % 2 === 0).map(([x, y, r], i) => <Cut key={i} pts={[[x - r * 0.5 + sp * 5, y - r * 0.2], [x - r * 0.05 + sp * 5, y - r * 0.62], [x + r * 0.48 + sp * 5, y - r * 0.4], [x + r * 0.1 + sp * 5, y - r * 0.28]]} fill="#7a5040" edge={0} seed={seed + 70 + i} boil={0.4} />)}
		</g>
	);
};

// Witty Alien: slim face, messy light-brown hair falling over the forehead, big black headphones
export const WittyHead: React.FC<HeadProps> = (p) => {
	const {psi, skin, seed, sway} = p, RX = 50, sp = Math.sin(psi), hair = '#8d6443', light = '#bd8f62', deep = '#5f4029', back = Math.cos(psi) < -0.5, k = 0.92 + 0.08 * Math.cos(psi);
	const T = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x * k + sp * 4 + (y < -70 ? sway * (-y - 70) * 0.05 : 0), y]);
	const cups = [-Math.PI / 2, Math.PI / 2].map((l) => l + psi).filter((u) => Math.cos(u) > -0.35);
	return (
		<g>
			{!back && <Cut pts={T([[-50, 4], [-56, -30], [-42, -60], [42, -60], [56, -30], [51, 6], [40, 14], [-40, 14]])} fill={deep} edge={0} seed={seed + 1} boil={0.5} />}
			<Cut pts={skull(psi, [[20, -62], [40, -52], [48, -28], [49, 4], [45, 30], [33, 55], [13, 79]])} fill={skin} edge={0} seed={seed + 41} boil={0.5} />
			{!back && [-0.8, 0.8].filter((l) => Math.cos(l + psi) > 0.2).map((l, i) => <Cut key={i} pts={ngon(RX * 0.8 * Math.sin(l + psi), 20, 9, 6, 8, seed + i)} fill="#f09a86" opacity={0.5} edge={0} seed={seed + 34 + i} boil={0.3} />)}
			{!back && <Features {...p} rx={RX} iris="#7f9b96" browC={deep} browW={6} lip="#d9776f" noseW={8.5} smileW={22} />}
			{/* band of the headphones: shows beside the hair, the hair falls over its top */}
			{cups.map((u, i) => {
				const x = (RX + 5) * Math.sin(u) - (Math.abs(sp) > 0.9 ? 6 * sp : 0), side = Math.abs(sp) > 0.9 && !back;
				return <path key={i} d={side ? `M${x} -10 C${x} -60 ${x + 6} -80 ${x + 10} -94` : `M${x} -10 C${x * 1.08} -44 ${x * 0.98} -70 ${x * 0.62} -86`} fill="none" stroke="#1b1a24" strokeWidth={12} />;
			})}
			<Cut pts={hairMass(T([[-49, -14], [-53, -30], [-49, -50], [-55, -62], [-47, -70], [-46, -84], [-31, -88], [-24, -99], [-6, -97], [6, -106], [18, -98], [34, -98], [40, -86], [53, -80], [50, -66], [57, -54], [51, -42], [53, -28], [49, -14]]), [[0, -40], [0.8, -37], [1.02, -22], [1.3, -4], [2.0, 24], [Math.PI, 44]], psi, RX * 1.0, back ? 7 : 0)} fill={hair} edge={0} seed={seed + 2} boil={0.7} />
			{/* long messy locks, swept from a parting on one side and falling over the forehead */}
			{!back && ([
				[[-6, -82], [-30, -72], [-46, -48], [-49, -14], [-41, -26], [-34, -44], [-16, -60]],
				[[-4, -84], [-26, -62], [-33, -38], [-27, -21], [-20, -38], [-6, -56], [4, -70]],
				[[-2, -86], [-12, -58], [-10, -32], [1, -25], [4, -42], [12, -60], [12, -78]],
				[[2, -86], [22, -74], [30, -50], [20, -28], [33, -32], [42, -50], [38, -72]],
				[[8, -88], [36, -80], [49, -56], [48, -12], [41, -28], [36, -46], [24, -66]],
			] as Pt[][]).map((l, i) => <Cut key={i} pts={T(l).map(([q, w]) => [q * (Math.abs(sp) > 0.9 ? 0.72 : 1) + sp * (Math.abs(sp) > 0.9 ? 16 : 9) + sway * 0.35 * ((w + 90) / 60), w] as Pt)} fill={['#7d5738', '#96694a', '#855d3e', '#9a6e4b', '#7d5738'][i]} edge={0} seed={seed + 50 + i} boil={0.5} />)}
			{([[-40, -62, -30, -80, 5], [-22, -66, -10, -90, 5], [14, -92, 30, -84, 4], [22, -70, 33, -52, 5], [-14, -52, -6, -36, 4], [42, -70, 47, -52, 4]] as const).map(([x, y, q, w, t], i) => <Cut key={i} pts={T([[x - t / 2, y], [x + t / 2, y - 1], [q + 2, w], [q, w + 1]]).map(([m, n]) => [m + sp * 6, n] as Pt)} fill={light} edge={0} seed={seed + 60 + i} boil={0.5} />)}
			{cups.map((u, i) => {
				const c = Math.abs(Math.cos(u)), x = (RX + 4) * Math.sin(u) - (Math.abs(sp) > 0.9 ? 6 * sp : 0);
				return <g key={i}><Cut pts={ngon(x, 5, 13 + 13 * c, 29, 12, seed + i)} fill="#1b1a24" edge={0} seed={seed + 80 + i} boil={0.4} /><Cut pts={ngon(x + 1, 4, 7 + 11 * c, 20, 11, seed + i)} fill="#3b394d" edge={0} seed={seed + 82 + i} boil={0.3} /><Cut pts={ngon(x, 2, 3 + 7 * c, 10, 9, seed + i)} fill="#1b1a24" edge={0} seed={seed + 84 + i} boil={0.3} /></g>;
			})}
		</g>
	);
};
