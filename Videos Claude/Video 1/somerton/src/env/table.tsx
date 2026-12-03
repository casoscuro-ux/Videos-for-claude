import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Light} from '../kit/light';
import {nz, tone} from '../kit/toon';
import {TYPE} from '../kit/fonts';

// Evidence table seen from directly above. Plain art (wood + blotter) goes in `under`.
export const TableUnder: React.FC<{wood?: string; cloth?: string}> = ({wood = '#7a5134', cloth = '#3d5a46'}) => (
	<g>
		<rect x={-900} y={-900} width={3800} height={3000} fill={tone(wood, 0.85)} />
		{Array.from({length: 16}, (_, i) => (
			<g key={i}>
				<Cut pts={rect(-900, -900 + i * 190, 3800, 186, i, 2)} fill={tone(wood, 0.92 + (i % 3) * 0.05)} boil={0.4} seed={i + 1} />
				{[0, 1, 2].map((j) => (
					<Cut key={j} pts={rect(-700 + ((i * 523 + j * 911) % 3000), -860 + i * 190 + 34 + j * 44, 280 + j * 90, 4, i * 3 + j, 1)} fill={tone(wood, 0.8)} boil={0.3} seed={40 + i * 3 + j} />
				))}
			</g>
		))}
		<Cut pts={rect(220, 120, 1480, 840, 3, 4)} fill={cloth} seed={90} />
		<Cut pts={rect(236, 136, 1448, 808, 4, 3)} fill={tone(cloth, 1.1)} seed={91} />
	</g>
);

// Placed object on the table: position/rotation/scale + paper shadow (top-down light => short drop)
export const On: React.FC<{x: number; y: number; r?: number; s?: number; lift?: number; o?: number; ol?: number; children: React.ReactNode}> = ({x, y, r = 0, s = 1, lift = 0, o, ol = 5, children}) => (
	<Obj r={ol} drop={[8 + lift * 30, 12 + lift * 40]} dropO={0.35 - lift * 0.1}>
		<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * (1 + lift * 0.08)})`} opacity={o}>
			{children}
		</g>
	</Obj>
);

// Clutter that keeps a table alive: mug with steam, ashtray with a burning cigarette, pencil, notebook, photos, tags
export const TopMug: React.FC<{x: number; y: number; seed?: number}> = ({x, y, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			<On x={x} y={y}>
				<Cut pts={ngon(0, 0, 62, 62, 18, seed, 0.02)} fill="#e8e2d4" />
				<Cut pts={ngon(0, 0, 48, 48, 18, seed + 1, 0.02)} fill="#4a2a1a" />
				<Cut pts={strip([56, 0], [92, 0], 18, 18)} fill="#e8e2d4" />
				<ellipse cx={-10 + nz(f / 30, seed) * 6} cy={-12} rx={18} ry={8} fill="#7a4a2a" opacity={0.7} />
			</On>
			{Array.from({length: 4}, (_, i) => {
				const t = ((f * (0.7 + i * 0.13) + i * 30) % 90) / 90;
				return <circle key={i} cx={x + nz(f / 25 + i, seed + i) * 30 + t * 40} cy={y - t * 90} r={14 + t * 30} fill="#ffffff" opacity={0.35 * (1 - t)} />;
			})}
		</>
	);
};

export const TopAshtray: React.FC<{x: number; y: number; seed?: number}> = ({x, y, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			<On x={x} y={y}>
				<Cut pts={ngon(0, 0, 70, 70, 14, seed)} fill="#7a9aaa" />
				<Cut pts={ngon(0, 0, 50, 50, 14, seed + 1)} fill="#5a7a8a" />
				<Cut pts={rect(-6, -6, 90, 14, seed + 2)} fill="#f2ede2" />
				<Cut pts={rect(76, -6, 14, 14, seed + 3)} fill="#ff8a3a" />
				<Cut pts={rect(-30, 14, 40, 10, seed + 4)} fill="#d8a058" />
			</On>
			{Array.from({length: 6}, (_, i) => {
				const t = ((f * (0.5 + i * 0.09) + i * 26) % 150) / 150;
				return <circle key={i} cx={x + 84 + nz(f / 35 + i, seed + i) * 40 + t * 70} cy={y - t * 160} r={8 + t * 30} fill="#efeaf4" opacity={0.4 * (1 - t)} />;
			})}
		</>
	);
};

export const Pencil: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
	<On x={x} y={y} r={r} ol={4}>
		<Cut pts={rect(-110, -8, 200, 16, 1)} fill="#f2c02e" />
		<Cut pts={[[90, -8], [120, 0], [90, 8]]} fill="#f0d8b0" />
		<Cut pts={rect(-126, -8, 18, 16, 2)} fill="#e88a9a" />
	</On>
);

export const Notebook: React.FC<{x: number; y: number; r?: number; lines?: string[]}> = ({x, y, r = 0, lines = ['Somerton', '1 dic 1948', '¿quién es?']}) => (
	<On x={x} y={y} r={r}>
		<Cut pts={rect(-130, -170, 260, 340, 3)} fill="#f4eedc" />
		{Array.from({length: 10}, (_, i) => (
			<rect key={i} x={-110} y={-130 + i * 30} width={220} height={2} fill="#9ab8d8" />
		))}
		<rect x={-90} y={-170} width={3} height={340} fill="#e88a8a" />
		{lines.map((t, i) => (
			<Label key={i} x={-76} y={-108 + i * 30} text={t} size={22} font={TYPE} anchor="start" color="#2a3a6a" />
		))}
	</On>
);

export const Photo: React.FC<{x: number; y: number; r?: number; s?: number; kind?: 'beach' | 'face' | 'case'}> = ({x, y, r = 0, s = 1, kind = 'beach'}) => (
	<On x={x} y={y} r={r} s={s}>
		<Cut pts={rect(-110, -84, 220, 168, 7)} fill="#f8f4ea" />
		<rect x={-96} y={-70} width={192} height={124} fill={kind === 'beach' ? '#8aaab8' : '#a8a094'} />
		{kind === 'beach' && (
			<>
				<rect x={-96} y={10} width={192} height={44} fill="#d8c09a" />
				<rect x={-96} y={-18} width={192} height={28} fill="#b8a890" />
				<ellipse cx={10} cy={18} rx={30} ry={10} fill="#4a3a2a" />
			</>
		)}
		{kind === 'face' && (
			<>
				<ellipse cx={0} cy={-8} rx={34} ry={42} fill="#d8c8b0" />
				<rect x={-50} y={30} width={100} height={24} fill="#5a4a3a" />
			</>
		)}
		{kind === 'case' && <rect x={-60} y={-40} width={120} height={70} fill="#7a5a3a" />}
	</On>
);

export const EvTag: React.FC<{x: number; y: number; r?: number; text: string; s?: number}> = ({x, y, r = 0, text, s = 1}) => (
	<On x={x} y={y} r={r} s={s} ol={4}>
		<Cut pts={[[-90, -30], [70, -30], [96, 0], [70, 30], [-90, 30]]} fill="#f4e8c8" />
		<circle cx={68} cy={0} r={7} fill="#7a5134" />
		<Label x={-6} y={10} text={text} size={26} font={TYPE} color="#7a1f1a" />
	</On>
);

// Overhead lamp pool + ambient for a table shot
export const tableLights = (cx = 960, cy = 540, r = 700): Light[] => [{k: 'pt', x: cx, y: cy, r, c: '#ffe2a0', p: 1}];

// Hand coming from off-frame, with a jittery but purposeful path
export const handPath = (f: number, keys: [number, number, number][], seed = 0): Pt => {
	let i = 0;
	while (i < keys.length - 1 && f > keys[i + 1][0]) i++;
	const a = keys[i];
	const b = keys[Math.min(i + 1, keys.length - 1)];
	const t = b[0] === a[0] ? 1 : Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0])));
	const e = t * t * (3 - 2 * t);
	return [a[1] + (b[1] - a[1]) * e + nz(f / 18, seed) * 4, a[2] + (b[2] - a[2]) * e + nz(f / 21, seed + 5) * 4];
};

export const rndR = (i: number, s = 0, amp = 8) => rnd(i, s) * amp;
