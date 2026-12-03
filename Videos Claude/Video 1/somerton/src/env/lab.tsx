import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light} from '../kit/light';
import {nz, tone} from '../kit/toon';
import {TYPE} from '../kit/fonts';

export const LFLOOR = 940;

// Tiled morgue / lab room
export const LabUnder: React.FC<{c?: string; dark?: boolean}> = ({c = '#bcd8d4', dark}) => (
	<>
		<rect x={-800} y={-500} width={3600} height={LFLOOR + 500} fill={dark ? tone(c, 0.6) : c} />
		{Array.from({length: 30}, (_, r) =>
			Array.from({length: 40}, (_, i) => <rect key={`${r}_${i}`} x={-800 + i * 90} y={-500 + r * 60} width={2} height={60} fill={tone(c, 0.9)} />),
		)}
		{Array.from({length: 30}, (_, r) => (
			<rect key={r} x={-800} y={-500 + r * 60} width={3600} height={2} fill={tone(c, 0.9)} />
		))}
		<rect x={-800} y={LFLOOR - 200} width={3600} height={200} fill={tone(c, 0.85)} />
		<rect x={-800} y={LFLOOR - 206} width={3600} height={10} fill={tone(c, 1.1)} />
		<rect x={-800} y={LFLOOR} width={3600} height={700} fill="#8a9a9a" />
		{Array.from({length: 12}, (_, i) => (
			<rect key={i} x={-800 + i * 300} y={LFLOOR} width={3} height={700} fill="#7a8a8a" />
		))}
		<rect x={-800} y={LFLOOR} width={3600} height={14} fill="#5a6a6a" />
	</>
);

// Operating lamp hanging from the ceiling. Its cone is added by the scene (labLights)
export const OpLamp: React.FC<{x: number; y: number; on?: boolean}> = ({x, y, on = true}) => {
	const f = useCurrentFrame();
	const sw = nz(f / 90, 2) * 2;
	return (
		<Obj r={5} dropO={0.2}>
			<g transform={`rotate(${sw} ${x} -300)`}>
				<Cut pts={rect(x - 5, -300, 10, y + 300 - 40, 1)} fill="#6a7a7a" />
				<Cut pts={[[x - 140, y], [x + 140, y], [x + 100, y - 60], [x - 100, y - 60]]} fill="#d8e0e0" />
				<Cut pts={[[x - 130, y - 2], [x + 130, y - 2], [x + 124, y + 10], [x - 124, y + 10]]} fill={on ? '#fff8d8' : '#c8c8c0'} />
				{on && <Halo x={x} y={y + 6} r={150} c="#fffbe0" o={0.7} />}
			</g>
		</Obj>
	);
};

// Steel table with a body under a sheet (head end at left). uncover: 0..1 pulls the sheet down
export const SlabBody: React.FC<{x: number; w?: number; uncover?: number}> = ({x, w = 700, uncover = 0}) => {
	const top = LFLOOR - 300;
	return (
		<Obj r={6} dropO={0.3}>
			<Cut pts={rect(x + 40, top, 30, 300, 1)} fill="#8a9aa0" />
			<Cut pts={rect(x + w - 70, top, 30, 300, 2)} fill="#8a9aa0" />
			<Cut pts={rect(x + 50, LFLOOR - 90, w - 100, 14, 3)} fill="#8a9aa0" />
			<Cut pts={rect(x, top - 10, w, 34, 4)} fill="#c8d4d8" />
			{/* head + shoulders (shown as the sheet slides) */}
			<Cut pts={ngon(x + 80, top - 50, 44, 40, 12, 5)} fill="#e8d0bc" />
			<Cut pts={[[x + 60, top - 92], [x + 100, top - 92], [x + 120, top - 70], [x + 54, top - 70]]} fill="#a8622e" />
			<rect x={x + 94} y={top - 54} width={14} height={3} fill="#7a5a4a" />
			{/* sheet: from shoulders to feet, rolled back by `uncover` */}
			<Cut pts={[[x + 90 + uncover * 200, top - 40], [x + w - 60, top - 50], [x + w - 20, top - 70], [x + w + 10, top - 20], [x + w + 14, top + 60], [x + 80 + uncover * 200, top + 60], [x + 70 + uncover * 200, top + 10]]} fill="#f4f4ee" />
			<Cut pts={[[x + w - 60, top - 50], [x + w - 20, top - 70], [x + w - 6, top - 40], [x + w - 40, top - 34]]} fill="#e4e4dc" />
			{Array.from({length: 5}, (_, i) => (
				<path key={i} d={`M ${x + 160 + uncover * 200 + i * 110} ${top - 34} q 30 40 10 90`} stroke="#d8d8d0" strokeWidth={4} fill="none" />
			))}
			<Cut pts={rect(x + w - 30, top - 20, 40, 24, 9)} fill="#f4e8c8" />
		</Obj>
	);
};

// Shelf of specimen jars and bottles; liquid sways slightly
export const JarShelf: React.FC<{x: number; y: number; w?: number; seed?: number}> = ({x, y, w = 460, seed = 0}) => {
	const f = useCurrentFrame();
	const n = Math.floor(w / 70);
	const cols = ['#e8c050', '#8ac07a', '#d87a6a', '#7aa8d8', '#c8a8e8'];
	return (
		<Obj r={5} dropO={0.3}>
			{[0, 1].map((r) =>
				Array.from({length: n}, (_, i) => {
					const h = 60 + ((i * 7 + r * 3 + seed) % 4) * 14;
					const jx = x + 14 + i * 70;
					const jy = y + r * 150;
					const c = cols[(i + r * 2 + seed) % cols.length];
					return (
						<g key={`${r}${i}`}>
							<Cut pts={rect(jx, jy - h, 52, h, i + r * 10)} fill="#dff0f4" />
							<rect x={jx + 4} y={jy - h * 0.6 + nz(f / 30, i + r) * 2} width={44} height={h * 0.6 - 4} fill={c} opacity={0.75} />
							<Cut pts={rect(jx + 6, jy - h - 12, 40, 14, i + 50)} fill="#6a5a4a" />
						</g>
					);
				}),
			)}
			<Cut pts={rect(x, y, w, 14, 1)} fill="#8a6a4a" />
			<Cut pts={rect(x, y + 150, w, 14, 2)} fill="#8a6a4a" />
		</Obj>
	);
};

export const Microscope: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<Obj r={5} dropO={0.3}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={[[-60, 0], [60, 0], [50, -20], [-50, -20]]} fill="#2a3a4a" />
			<Cut pts={strip([20, -20], [30, -170], 22, 18)} fill="#3a4a5a" />
			<Cut pts={rect(-50, -90, 80, 12, 2)} fill="#5a6a7a" />
			<Cut pts={strip([-20, -110], [10, -230], 26, 20)} fill="#e8e8f0" />
			<Cut pts={strip([10, -230], [24, -270], 16, 14)} fill="#2a3a4a" />
			<Cut pts={rect(-36, -96, 50, 6, 3)} fill="#bfe0f0" />
		</g>
	</Obj>
);

// Lab counter with bench items (sink tap, flask bubbling, test-tube rack)
export const Bench: React.FC<{x: number; w: number; top?: number}> = ({x, w, top = LFLOOR - 330}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(x, top, w, LFLOOR - top, 1)} fill="#d8e0e0" />
				{Array.from({length: Math.floor(w / 160)}, (_, i) => (
					<g key={i}>
						<Cut pts={rect(x + 14 + i * 160, top + 40, 140, LFLOOR - top - 60, i + 2)} fill="#c8d4d4" />
						<Cut pts={rect(x + 70 + i * 160, top + 60, 30, 10, i + 20)} fill="#8a9aa0" />
					</g>
				))}
				<Cut pts={rect(x - 10, top - 14, w + 20, 22, 30)} fill="#3a4a4a" />
			</Obj>
			<Obj r={4} dropO={0.25}>
				{Array.from({length: 5}, (_, i) => (
					<g key={i}>
						<Cut pts={rect(x + 60 + i * 22, top - 90, 14, 76, i)} fill="#dff0f4" />
						<rect x={x + 62 + i * 22} y={top - 50 + (i % 3) * 8} width={10} height={36 - (i % 3) * 8} fill={['#d87a6a', '#7aa8d8', '#8ac07a'][i % 3]} />
					</g>
				))}
				<Cut pts={rect(x + 50, top - 40, 120, 24, 9)} fill="#8a6a4a" />
				<Cut pts={[[x + 260, top - 14], [x + 340, top - 14], [x + 312, top - 80], [x + 312, top - 120], [x + 288, top - 120], [x + 288, top - 80]]} fill="#dff0f4" />
				<polygon points={`${x + 268},${top - 18} ${x + 332},${top - 18} ${x + 314},${top - 60} ${x + 286},${top - 60}`} fill="#8ac07a" opacity={0.8} />
			</Obj>
			{Array.from({length: 5}, (_, i) => {
				const t = ((f * (0.9 + i * 0.1) + i * 17) % 50) / 50;
				return <circle key={i} cx={x + 300 + nz(f / 9, i) * 8} cy={top - 30 - t * 120} r={3 + t * 4} fill="#dff8e8" opacity={0.7 * (1 - t)} />;
			})}
		</>
	);
};

export const labLights = (lampX: number, extra: Light[] = []): Light[] => [
	{k: 'cone', x: lampX, y: 220, spread: 60, len: 900, c: '#fffbe0', dust: true},
	{k: 'pt', x: 960, y: 400, r: 900, c: '#e0fff8', p: 0.5},
	...extra,
];

export const XrayBox: React.FC<{x: number; y: number; kind?: 'teeth' | 'print' | 'skull'}> = ({x, y, kind = 'teeth'}) => (
	<>
		<Obj r={5} dropO={0.3}>
			<Cut pts={rect(x - 170, y - 120, 340, 240, 1)} fill="#3a4a5a" />
			<Cut pts={rect(x - 150, y - 100, 300, 200, 2)} fill="#dff4ff" />
			{kind === 'teeth' &&
				[0, 1].map((r) =>
					Array.from({length: 8}, (_, i) => <Cut key={`${r}${i}`} pts={rect(x - 120 + i * 30, y - 50 + r * 50, 24, 40, i + r * 9)} fill={rnd(i, r) > 0.6 ? '#7a8a9a' : '#f8fcff'} />),
				)}
			{kind === 'print' &&
				Array.from({length: 9}, (_, i) => <ellipse key={i} cx={x} cy={y} rx={20 + i * 12} ry={26 + i * 10} fill="none" stroke="#3a4a6a" strokeWidth={3} />)}
			{kind === 'skull' && (
				<>
					<Cut pts={ngon(x, y - 20, 70, 74, 14, 3)} fill="#f8fcff" />
					<ellipse cx={x - 26} cy={y - 20} rx={18} ry={14} fill="#3a4a5a" />
					<ellipse cx={x + 26} cy={y - 20} rx={18} ry={14} fill="#3a4a5a" />
				</>
			)}
		</Obj>
		<Halo x={x} y={y} r={220} c="#dff4ff" o={0.35} />
	</>
);

export const WallSign: React.FC<{x: number; y: number; text: string}> = ({x, y, text}) => (
	<Obj r={4}>
		<Cut pts={rect(x - 150, y - 34, 300, 68, 1)} fill="#f4eedc" />
		<Label x={x} y={y + 12} text={text} size={30} font={TYPE} color="#2a3a4a" />
	</Obj>
);
