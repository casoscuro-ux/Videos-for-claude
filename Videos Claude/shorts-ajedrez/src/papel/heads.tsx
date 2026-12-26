// Paper caricatures drawn from public photos (list of photos: Video 13/14 Guion_Escenas_*.md). Frame as in kit/portraits: centre (0,0), chin about +76.
import React from 'react';
import {Cut, ngon, Pt, strip} from '../kit/paper';
import {ears, Features, hairMass, HeadProps, skull, Temple, warm} from '../kit/portraits';

type Half = [number, number][];
const isBack = (psi: number) => Math.cos(psi) < -0.5;
const jit = (T: (p: Pt[]) => Pt[], locks: Pt[][], cols: string[], seed: number) => locks.map((l, i) => <Cut key={i} pts={T(l)} fill={cols[i % cols.length]} edge={0} seed={seed + i} boil={0.45} />);
// features painted on the face sheet move with the yaw: X(longitude, y)
const onFace = (psi: number, rx: number) => (lam: number, y: number): Pt => [rx * Math.sin(Math.max(-1.571, Math.min(1.571, lam + psi))) * (y > 40 ? 1 - (y - 40) * 0.0085 : 1) + Math.sin(psi) * Math.max(0, y) * 0.16, y];
const band = (psi: number, rx: number, outer: Pt[], inner: Pt[]) => { const X = onFace(psi, rx); return [...outer, ...inner].map(([l, y]) => X(l, y)); };
const STUB_O: Pt[] = [[-1.5, 6], [-1.45, 32], [-1.15, 52], [-0.75, 69], [-0.3, 78], [0, 79], [0.3, 78], [0.75, 69], [1.15, 52], [1.45, 32], [1.5, 6]];
const STUB_I: Pt[] = [[1.28, 8], [1.1, 30], [0.72, 40], [0.5, 34], [0.34, 27], [0, 29], [-0.34, 27], [-0.5, 34], [-0.72, 40], [-1.1, 30], [-1.28, 8]];
const lids = (psi: number, rx: number, skin: string, seed: number) => [-0.47, 0.47].filter((l) => Math.cos(l + psi) > 0.2).map((l, i) => <Cut key={i} pts={strip([rx * 0.94 * Math.sin(l + psi) - 11, 11], [rx * 0.94 * Math.sin(l + psi) + 11, 11], 2.4, 1.6)} fill={warm(skin, 0.72)} edge={0} seed={seed + i} boil={0.2} />);
const cheek = (psi: number, rx: number, seed: number, o = 0.4) => [-0.78, 0.78].filter((l) => Math.cos(l + psi) > 0.2).map((l, i) => <Cut key={i} pts={ngon(rx * 0.8 * Math.sin(l + psi), 20, 9, 6, 8, seed + i)} fill="#f0907c" opacity={o} edge={0} seed={seed + i} boil={0.3} />);

type Spec = {rx: number; half: Half; iris: string; browC: string; browW: number; lip: string; noseW: number; smileW: number; eyeH?: number; browY?: number; glasses?: boolean; frame?: string; blush?: number; bags?: boolean; back?: string; // hair seen past the far temple
	
	under?: (p: HeadProps, T: (p: Pt[]) => Pt[]) => React.ReactNode; beard?: (p: HeadProps) => React.ReactNode; hair: (p: HeadProps, T: (p: Pt[]) => Pt[]) => React.ReactNode};
const make = (s: Spec): React.FC<HeadProps> => (p) => {
	const {psi, skin, seed, sway} = p, sp = Math.sin(psi), k = 0.92 + 0.08 * Math.cos(psi), bk = isBack(psi);
	const T = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x * k * (Math.abs(sp) > 0.9 ? 0.88 : 1) + sp * 5 + (y < -70 ? sway * (-y - 70) * 0.04 : 0), y]);
	return (
		<g>
			{s.under?.(p, T)}
			{s.back && !bk && <Cut pts={ngon(sp * 5, -32, s.rx + 1, 46, 14, 3, 0.02)} fill={s.back} edge={0} seed={seed + 40} boil={0.4} />}
			{ears(psi, s.rx, skin, seed)}
			<Cut pts={skull(psi, s.half)} fill={skin} edge={0} seed={seed + 41} boil={0.5} />
			{!bk && s.beard?.(p)}
			{!bk && cheek(psi, s.rx, seed + 34, s.blush ?? 0.32)}
			{!bk && s.bags && lids(psi, s.rx, skin, seed + 36)}
			{!bk && <Features {...p} rx={s.rx} iris={s.iris} browC={s.browC} browW={s.browW} lip={s.lip} noseW={s.noseW} smileW={s.smileW} eyeH={s.eyeH} browY={s.browY} glasses={s.glasses} frame={s.frame} />}
			{!bk && s.glasses && <Temple psi={psi} rx={s.rx} frame={s.frame} />}
			{s.hair(p, T)}
			{/* near ear lies over the hair when the head turns */}
			{!bk && Math.abs(sp) > 0.3 && <g transform={`translate(${s.rx * Math.sin(psi - 1.5 * Math.sign(sp))} 0)`}><Cut pts={ngon(0, 5, 10 + 3 * Math.abs(sp), 17, 9, seed)} fill={warm(skin, 0.92)} edge={0} seed={seed + 90} boil={0.3} /><Cut pts={ngon(1, 6, 5, 9, 7, seed)} fill={warm(skin, 0.7)} edge={0} seed={seed + 91} boil={0.3} /></g>}
		</g>
	);
};
const mass = (p: HeadProps, T: (p: Pt[]) => Pt[], top: Pt[], line: [number, number][], rx: number, c: string, jag = 0) => <Cut pts={hairMass(T(top), line, p.psi, rx, jag)} fill={c} edge={0} seed={p.seed + 2} boil={0.6} />;

// Fischer, 1972: long face, strong jaw, side-parted brown hair combed over, deep-set eyes, wide smile
export const FischerHead = make({back: '#5f3f29', rx: 51, half: [[20, -66], [42, -54], [51, -28], [50, 6], [47, 36], [37, 62], [17, 81]], iris: '#6f7f52', browC: '#4a3020', browW: 8, lip: '#c8705f', noseW: 11, smileW: 24, eyeH: 0.92, browY: 3, bags: true,
	hair: (p, T) => <>
		{mass(p, T, [[-52, -6], [-56, -32], [-54, -58], [-40, -80], [-12, -93], [18, -94], [42, -82], [55, -58], [55, -32], [52, -6]], [[0, -43], [0.7, -42], [1.0, -30], [1.22, 6], [1.45, 14], [2.0, 30], [Math.PI, 42]], 53, '#6d4a31')}
		{!isBack(p.psi) && jit(T, [[[26, -84], [2, -80], [-26, -66], [-47, -40], [-40, -38], [-18, -50], [10, -56], [30, -66]], [[28, -86], [40, -74], [49, -48], [47, -34], [38, -48], [28, -64]], [[20, -88], [-10, -86], [-36, -72], [-30, -70], [-4, -76], [22, -80]]], ['#7f5839', '#5f3f29', '#a87a50'], p.seed + 50)}
	</>});
// Fischer at six (from the photo at 13, rounder): short light-brown hair, big eyes
export const FischerKidHead = make({back: '#a56f3e', rx: 53, half: [[22, -62], [44, -50], [53, -26], [54, 8], [49, 36], [35, 58], [14, 70]], iris: '#6f7f52', browC: '#8a5a34', browW: 5, lip: '#d9776f', noseW: 7, smileW: 18, eyeH: 1.18, blush: 0.55,
	hair: (p, T) => <>
		{mass(p, T, [[-54, -14], [-57, -38], [-50, -62], [-36, -78], [-20, -84], [-8, -92], [2, -84], [20, -90], [36, -78], [51, -62], [57, -38], [54, -14]], [[0, -38], [0.7, -37], [1.05, -26], [1.3, 0], [2.0, 24], [Math.PI, 38]], 55, '#b87f49')}
		{!isBack(p.psi) && jit(T, [[[-6, -80], [-28, -68], [-44, -44], [-38, -30], [-24, -48], [-4, -58]], [[-2, -82], [-8, -56], [2, -34], [12, -52], [14, -74]], [[10, -82], [30, -72], [44, -46], [36, -32], [24, -50]], [[-20, -78], [0, -84], [16, -80], [0, -74]]], ['#a56f3e', '#c48b54', '#a56f3e', '#e0ad72'], p.seed + 50)}
	</>});
// Fischer in 2005: bald dome, long grey hair at the sides, huge grey beard
const oldBeard = (p: HeadProps) => {
	const {psi, seed, sway} = p, X = onFace(psi, 56), sp = Math.sin(psi), b = (l: number, y: number): Pt => { const [x] = X(l, Math.min(y, 40)); return [x * (y > 80 ? 1 - (y - 80) * 0.0075 : 1) + sp * 14 + sway * Math.max(0, y - 60) * 0.03, y]; };
	return (
		<>
			<Cut pts={[b(-1.5, -8), b(-1.56, 30), b(-1.45, 70), b(-1.0, 104), b(-0.45, 126), b(0, 134), b(0.45, 126), b(1.0, 104), b(1.45, 70), b(1.56, 30), b(1.5, -8), b(1.12, 14), b(0.66, 30), b(0.3, 26), b(0, 28), b(-0.3, 26), b(-0.66, 30), b(-1.12, 14)]} fill="#b9aa99" edge={0} seed={seed + 43} boil={0.9} />
			{[-1.2, -0.85, -0.5, -0.16, 0.18, 0.52, 0.86, 1.2].map((l, i) => <Cut key={i} pts={strip(b(l, 44 + (i % 3) * 8), b(l * 0.86, 96 + (i % 3) * 12), 7, 3)} fill={i % 2 ? '#dccfbd' : '#96826f'} edge={0} seed={seed + 60 + i} boil={0.6} />)}
			<Cut pts={[b(-0.56, 44), b(-0.34, 28), b(-0.05, 25), b(0.05, 25), b(0.34, 28), b(0.56, 44), b(0.3, 36), b(0, 33), b(-0.3, 36)]} fill="#a4876b" edge={0} seed={seed + 45} boil={0.5} />
		</>
	);
};
const oldSides = (p: HeadProps, T: (q: Pt[]) => Pt[]) => {
	const locks: Pt[][] = [];
	for (const s of [-1, 1]) for (const [x, y, q, w, t] of [[50, -44, 64, 4, 18], [56, -28, 72, 30, 18], [54, -8, 66, 54, 16]] as const) if (Math.cos(s * 1.35 + p.psi) > -0.95) locks.push(strip([s * x, y], [s * q, w], t, 9));
	return jit(T, locks, ['#9a8672', '#b3a08c', '#84715f'], p.seed + 70);
};
const fringe = (p: HeadProps, top: number) => { // long side and back hair below the bald dome, for every yaw
	const up: Pt[] = [], low: Pt[] = [], mid: Pt[][] = [];
	if (Math.sin(p.psi) < 0.3 && !isBack(p.psi)) return null;
	for (let i = 0; i <= 20; i++) { const u = -Math.PI / 2 + (i / 20) * Math.PI, l = Math.abs(Math.atan2(Math.sin(u - p.psi), Math.cos(u - p.psi))); if (l < 1.0) break; const x = 58 * Math.sin(u), y = 22 + (l - 1) * 22 + (i % 2 ? 8 : 0); up.push([x, top + (l < 1.25 ? 10 : 0)]); low.unshift([x * 1.05, y]); if (i % 3 === 1) mid.push(strip([x, top + 14], [x * 1.04, y - 8], 7, 3)); }
	return up.length > 2 ? <><Cut pts={[...up, ...low]} fill="#a4917d" edge={0} seed={p.seed + 95} boil={0.6} />{mid.map((m, i) => <Cut key={i} pts={m} fill={i % 2 ? '#bfae9a' : '#87745f'} edge={0} seed={p.seed + 96 + i} boil={0.4} />)}</> : null;
};
const oldBase = {rx: 54, half: [[22, -78], [44, -62], [54, -34], [54, 6], [50, 38], [38, 62], [16, 78]] as Half, iris: '#6f7f52', browC: '#8f7d6b', browW: 8, lip: '#b9685c', noseW: 13, smileW: 20, eyeH: 0.86, browY: 3, bags: true, blush: 0.6, beard: oldBeard};
const wrinkles = (p: HeadProps, T: (q: Pt[]) => Pt[]) => !isBack(p.psi) && [-50, -40].map((y, i) => <Cut key={i} pts={T(strip([-22 + i * 4, y], [20 - i * 3, y - 1], 2.4, 1.6))} fill={warm(p.skin, 0.76)} edge={0} seed={p.seed + 80 + i} boil={0.2} />);
export const FischerOldHead = make({...oldBase, under: oldSides, hair: (p, T) => <>
	{fringe(p, -46)}
	{!isBack(p.psi) && jit(T, [[[-50, -18], [-57, -40], [-46, -60], [-42, -44], [-46, -26]], [[50, -18], [57, -40], [46, -60], [42, -44], [46, -26]], [[-20, -76], [4, -82], [22, -76], [2, -78]]], ['#9a8672', '#9a8672', '#b3a08c'], p.seed + 50)}{wrinkles(p, T)}</>});
// same man with the grey baseball cap of the airport photos
export const FischerCapHead = make({...oldBase, under: oldSides, hair: (p, T) => {
	const sp = Math.sin(p.psi), bk = isBack(p.psi);
	return <>{fringe(p, -30)}<Cut pts={T([[-58, -26], [-57, -52], [-44, -78], [-18, -92], [18, -92], [44, -78], [57, -52], [58, -26]])} fill="#6f7488" edge={0} seed={p.seed + 3} boil={0.4} />
		<Cut pts={T([[-4, -92], [4, -92], [5, -30], [-5, -30]])} fill="#5c6076" edge={0} seed={p.seed + 4} boil={0.3} />
		{!bk && <Cut pts={T([[-58 + sp * 30, -34], [-30 + sp * 44, -44], [30 + sp * 54, -44], [58 + sp * 44, -32], [48 + sp * 58, -20], [sp * 60, -25], [-48 + sp * 34, -20]])} fill="#4c5068" edge={0} seed={p.seed + 5} boil={0.4} />}</>;
}});
// Spassky, 1972: thick wavy dark hair, heavy brows, broad face
export const SpasskyHead = make({back: '#33241d', rx: 54, half: [[22, -64], [44, -52], [54, -26], [54, 8], [52, 38], [41, 62], [18, 77]], iris: '#5d6f78', browC: '#33241d', browW: 9, lip: '#bf6a5c', noseW: 13, smileW: 20, eyeH: 0.84, browY: 4, bags: true,
	hair: (p, T) => <>
		{mass(p, T, [[-55, 10], [-60, -20], [-62, -48], [-54, -74], [-36, -92], [-10, -102], [16, -102], [40, -93], [57, -74], [63, -48], [60, -20], [55, 10]], [[0, -36], [0.35, -46], [0.8, -42], [1.05, -26], [1.24, 12], [1.45, 24], [2.0, 36], [Math.PI, 52]], 56, '#3a2a24')}
		{!isBack(p.psi) && jit(T, [[[-4, -40], [-14, -62], [-6, -84], [16, -90], [34, -82], [14, -76], [4, -60]], [[-16, -50], [-34, -60], [-44, -80], [-26, -88], [-16, -72]], [[14, -50], [34, -56], [50, -74], [36, -84], [22, -66]], [[-52, -46], [-46, -68], [-34, -80], [-44, -58]], [[8, -94], [28, -90], [40, -80], [22, -84]]], ['#4e3a30', '#46332a', '#46332a', '#6a5143', '#7a6152'], p.seed + 50)}
	</>});
// Nepomniachtchi: dark hair, shaved sides, stubble; 2021 with the top knot, later with a short quiff
const nepo = {rx: 54, half: [[22, -64], [44, -53], [54, -27], [55, 8], [51, 38], [39, 63], [17, 79]] as Half, iris: '#5a4632', browC: '#241a1c', browW: 9.5, lip: '#c9706a', noseW: 11, smileW: 21, eyeH: 0.98, browY: 2,
	beard: (p: HeadProps) => <><Cut pts={band(p.psi, 54, STUB_O, STUB_I)} fill="#a37d6c" edge={0} seed={p.seed + 43} boil={0.5} /><Cut pts={band(p.psi, 54, [[-0.4, 32], [-0.2, 26], [0, 27], [0.2, 26], [0.4, 32]], [[0.2, 31], [0, 32], [-0.2, 31]])} fill="#8d6858" edge={0} seed={p.seed + 44} boil={0.3} /></>};
const nepoSides = (p: HeadProps, T: (q: Pt[]) => Pt[]) => mass(p, T, [[-55, -8], [-57, -34], [-50, -56], [-28, -68], [28, -68], [50, -56], [57, -34], [55, -8]], [[0, -46], [0.72, -46], [0.95, -38], [1.12, -8], [1.4, 8], [2.0, 26], [Math.PI, 40]], 55, '#54423f');
export const NepoBunHead = make({back: '#4a3a38', ...nepo, hair: (p, T) => <>
	{nepoSides(p, T)}
	<g transform={`translate(${-Math.sin(p.psi) * 24 + p.sway * 0.4} ${Math.abs(Math.sin(p.psi)) * 9})`}><Cut pts={ngon(0, -99, 20, 17, 10, p.seed)} fill="#241a1c" edge={0} seed={p.seed + 4} boil={0.5} /><Cut pts={strip([-10, -104], [8, -106], 5, 3)} fill="#4a3838" edge={0} seed={p.seed + 5} boil={0.3} /></g>
	<Cut pts={hairMass(T([[-49, -44], [-46, -66], [-28, -84], [0, -90], [28, -84], [46, -66], [49, -44]]), [[0, -47], [0.7, -45], [0.92, -50], [1.5, -52], [Math.PI, -40]], p.psi, 51)} fill="#241a1c" edge={0} seed={p.seed + 3} boil={0.4} />
	{!isBack(p.psi) && jit(T, [[[-30, -50], [-20, -72], [-4, -86], [-10, -70], [-22, -50]], [[4, -50], [6, -72], [6, -86], [14, -70], [12, -50]], [[32, -52], [26, -72], [14, -84], [22, -76], [38, -58]]], ['#4a3838'], p.seed + 50)}
</>});
export const NepoHead = make({back: '#4a3a38', ...nepo, hair: (p, T) => <>
	{nepoSides(p, T)}
	<Cut pts={hairMass(T([[-50, -40], [-52, -62], [-40, -80], [-22, -92], [2, -98], [24, -96], [42, -84], [53, -64], [50, -40]]), [[0, -44], [0.7, -42], [0.94, -48], [1.5, -50], [Math.PI, -36]], p.psi, 52)} fill="#241a1c" edge={0} seed={p.seed + 3} boil={0.5} />
	{!isBack(p.psi) && jit(T, [[[-34, -46], [-38, -66], [-22, -86], [-10, -84], [-22, -66], [-24, -46]], [[-14, -46], [-12, -70], [6, -92], [16, -88], [4, -70], [-2, -44]], [[12, -46], [20, -68], [36, -82], [44, -72], [32, -62], [26, -44]], [[-6, -92], [12, -98], [28, -92], [14, -90]]], ['#3a2b2c', '#463536', '#3a2b2c', '#5c4846'], p.seed + 50)}
</>});
// Ding Liren: short straight black hair with a small fringe, soft oval face, thin brows
export const DingHead = make({back: '#1c1826', rx: 52, half: [[22, -63], [44, -51], [53, -25], [53, 10], [48, 38], [35, 62], [14, 76]], iris: '#33251f', browC: '#1d1820', browW: 5.5, lip: '#c96f68', noseW: 11, smileW: 18, eyeH: 0.8, browY: 3,
	hair: (p, T) => <>
		{mass(p, T, [[-53, -8], [-57, -34], [-54, -60], [-42, -80], [-24, -90], [-8, -96], [8, -92], [22, -95], [40, -82], [54, -60], [57, -34], [53, -8]], [[0, -34], [0.7, -36], [1.0, -28], [1.2, 0], [1.45, 6], [2.0, 26], [Math.PI, 40]], 54, '#1c1826', 0)}
		{!isBack(p.psi) && jit(T, [[[-44, -52], [-36, -28], [-30, -48]], [[-30, -54], [-20, -27], [-14, -52]], [[-14, -54], [-3, -28], [4, -54]], [[4, -54], [14, -29], [20, -52]], [[20, -52], [31, -30], [36, -50]], [[-26, -80], [0, -88], [26, -80], [0, -80]]], ['#1c1826', '#2c2740', '#1c1826', '#2c2740', '#1c1826', '#4a4468'], p.seed + 50)}
	</>});
// Carlsen: 2021 short swept-up hair and trimmed beard; 2026 big curly mop
const carlsen = {rx: 54, half: [[22, -64], [45, -52], [54, -26], [55, 8], [53, 38], [42, 62], [18, 78]] as Half, iris: '#6b7f8a', browC: '#6a4429', browW: 8.5, lip: '#c86f62', noseW: 12, smileW: 21, eyeH: 0.86, browY: 5};
export const CarlsenHead = make({back: '#7a5030', ...carlsen, beard: (p) => <Cut pts={band(p.psi, 54, STUB_O, STUB_I)} fill="#c08a64" edge={0} seed={p.seed + 43} boil={0.5} />, hair: (p, T) => <>
	{mass(p, T, [[-54, -4], [-57, -32], [-54, -60], [-44, -84], [-24, -98], [2, -104], [26, -100], [46, -86], [56, -60], [57, -32], [54, -4]], [[0, -48], [0.7, -44], [1.0, -34], [1.2, 4], [1.45, 10], [2.0, 28], [Math.PI, 42]], 55, '#8a5c38')}
	{!isBack(p.psi) && jit(T, [[[-34, -48], [-40, -70], [-24, -92], [-10, -92], [-24, -72], [-24, -50]], [[-14, -50], [-14, -76], [6, -100], [18, -96], [2, -76], [0, -50]], [[12, -50], [18, -74], [36, -90], [46, -78], [30, -68], [26, -48]], [[-12, -96], [8, -102], [26, -96], [8, -96]]], ['#a06d44', '#b47c4e', '#a06d44', '#d09a66'], p.seed + 50)}
</>});
export const CarlsenMopHead = make({...carlsen, beard: (p) => <><Cut pts={band(p.psi, 54, STUB_O, STUB_I)} fill="#d6a17c" edge={0} seed={p.seed + 43} boil={0.5} /><Cut pts={band(p.psi, 54, [[-0.42, 34], [-0.2, 26], [0, 27], [0.2, 26], [0.42, 34]], [[0.2, 31], [0, 32], [-0.2, 31]])} fill="#9a6a45" edge={0} seed={p.seed + 44} boil={0.3} /></>, hair: (p, T) => {
	const c: [number, number, number][] = [[-56, -18, 14], [-60, -38, 17], [-56, -62, 19], [-42, -84, 20], [-20, -98, 21], [6, -102, 22], [30, -96, 21], [48, -80, 20], [59, -58, 19], [60, -34, 17], [56, -14, 14], [-36, -46, 14], [-16, -46, 15], [6, -48, 14], [26, -47, 14], [40, -48, 13], [-30, -70, 20], [0, -74, 24], [30, -70, 20]];
	const bk = isBack(p.psi);
	return <>{bk && <Cut pts={T([[-52, -40], [52, -40], [56, 10], [40, 40], [0, 48], [-40, 40], [-56, 10]])} fill="#7d5434" edge={0} seed={p.seed + 2} />}
		{c.map(([x, y, r], i) => <Cut key={i} pts={ngon(T([[x, y]])[0][0] + p.sway * 0.3, y, r, r * 0.95, 9, p.seed + i, 0.13)} fill={i % 3 === 1 ? '#8f6039' : '#7d5434'} edge={0} seed={p.seed + 50 + i} boil={0.5} />)}
		{c.filter((_, i) => i % 2 === 0).map(([x, y, r], i) => <Cut key={`l${i}`} pts={T([[x - r * 0.5, y - r * 0.1], [x - r * 0.1, y - r * 0.6], [x + r * 0.5, y - r * 0.35], [x + r * 0.05, y - r * 0.25]])} fill="#b98650" edge={0} seed={p.seed + 80 + i} boil={0.3} />)}</>;
}});
// Fabiano Caruana (2026 podium photo): dark curls, thin dark glasses, slim face
export const CaruanaHead = make({back: '#2a1d1c', rx: 48, half: [[20, -62], [40, -52], [48, -28], [48, 6], [44, 34], [32, 58], [12, 78]], iris: '#4a382c', browC: '#2a1d1c', browW: 6, lip: '#c96f68', noseW: 11, smileW: 18, glasses: true, frame: '#2b2438', eyeH: 0.92,
	hair: (p, T) => <>{mass(p, T, [[-49, -10], [-52, -36], [-46, -62], [-34, -80], [-14, -90], [10, -90], [32, -80], [46, -62], [52, -36], [49, -10]], [[0, -44], [0.8, -40], [1.05, -26], [1.25, 0], [2, 26], [Math.PI, 40]], 50, '#2a1d1c')}
		{!isBack(p.psi) && ([[-34, -56], [-18, -62], [0, -60], [18, -63], [34, -56], [-24, -78], [0, -82], [24, -78]] as Pt[]).map(([x, y], i) => <Cut key={i} pts={ngon(T([[x, y]])[0][0], y, 11, 9, 8, i, 0.12)} fill={i % 2 ? '#45312c' : '#38262a'} edge={0} seed={p.seed + 60 + i} boil={0.4} />)}</>});
