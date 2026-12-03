import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light} from '../kit/light';
import {nz} from '../kit/toon';
import {Shelf, Wall} from '../kit/world';
import {TYPE} from '../kit/fonts';

export const FLOOR = 930;
export const DESK_TOP = 700;

// Rising smoke wisps: each puff on its own speed and drift (no shared loop)
export const Smoke: React.FC<{x: number; y: number; n?: number; h?: number; s?: number; c?: string; seed?: number}> = ({x, y, n = 5, h = 160, s = 1, c = '#eae6f2', seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const sp = 0.55 + rnd(seed, i) * 0.25;
				const t = ((f * sp + i * (h / n) * 1.7 + seed * 31) % (h * 1.2)) / (h * 1.2);
				const dx = nz(f / 40 + i, seed + i) * 18 * s + t * 20 * s;
				return <circle key={i} cx={x + dx} cy={y - t * h * s} r={(5 + t * 18) * s} fill={c} opacity={0.5 * (1 - t) * Math.min(1, t * 6)} />;
			})}
		</g>
	);
};

export const Steam: React.FC<{x: number; y: number; seed?: number}> = ({x, y, seed = 0}) => <Smoke x={x} y={y} n={4} h={90} s={0.8} c="#ffffff" seed={seed} />;

export const Mug: React.FC<{x: number; y: number; c?: string; seed?: number}> = ({x, y, c = '#e8e2d4', seed = 0}) => (
	<>
		<Obj r={4} dropO={0.25}>
			<Cut pts={rect(x - 26, y - 60, 52, 60, seed)} fill={c} />
			<Cut pts={strip([x + 26, y - 46], [x + 42, y - 30], 8, 8)} fill={c} />
			<Cut pts={rect(x - 26, y - 60, 52, 8, seed + 1)} fill="#4a2a1a" />
		</Obj>
		<Steam x={x} y={y - 62} seed={seed} />
	</>
);

export const Ashtray: React.FC<{x: number; y: number; seed?: number}> = ({x, y, seed = 0}) => (
	<>
		<Obj r={4} dropO={0.25}>
			<Cut pts={[[x - 44, y], [x + 44, y], [x + 50, y - 16], [x - 50, y - 16]]} fill="#6a8a9a" />
			<Cut pts={rect(x + 4, y - 24, 60, 9, seed)} fill="#f2ede2" />
			<Cut pts={rect(x + 56, y - 24, 9, 9, seed + 1)} fill="#ff8a3a" />
		</Obj>
		<Smoke x={x + 62} y={y - 26} n={6} h={200} seed={seed + 3} />
	</>
);

export const Typewriter: React.FC<{x: number; y: number; typing?: boolean}> = ({x, y, typing}) => {
	const f = useCurrentFrame();
	const car = typing ? ((f * 3) % 120) - 60 : 0;
	return (
		<Obj r={5} dropO={0.3}>
			<Cut pts={rect(x - 110 + car * 0.2, y - 150, 120, 60, 3)} fill="#f8f4ea" />
			<Cut pts={[[x - 120, y], [x + 120, y], [x + 104, y - 70], [x - 104, y - 70]]} fill="#2a2a34" />
			<Cut pts={rect(x - 130 + car * 0.2, y - 94, 260, 26, 2)} fill="#3a3a46" />
			{Array.from({length: 3}, (_, r) =>
				Array.from({length: 9}, (_, c) => {
					const down = typing && nz(f / 2.3, r * 9 + c) > 0.7;
					return <circle key={`${r}${c}`} cx={x - 80 + c * 20 + r * 6} cy={y - 50 + r * 16 + (down ? 3 : 0)} r={6} fill="#e8e4d8" />;
				}),
			)}
		</Obj>
	);
};

export const Phone: React.FC<{x: number; y: number; lift?: number}> = ({x, y, lift = 0}) => (
	<Obj r={5} dropO={0.3}>
		<Cut pts={[[x - 50, y], [x + 50, y], [x + 36, y - 46], [x - 36, y - 46]]} fill="#1a1a22" />
		<circle cx={x} cy={y - 24} r={16} fill="#e8e4d8" />
		<g transform={`translate(0 ${-lift * 60}) rotate(${-lift * 20} ${x} ${y - 52})`}>
			<Cut pts={[[x - 60, y - 50], [x + 60, y - 50], [x + 66, y - 66], [x + 40, y - 70], [x - 40, y - 70], [x - 66, y - 66]]} fill="#1a1a22" />
		</g>
	</Obj>
);

export const BankerLamp: React.FC<{x: number; y: number; on?: boolean}> = ({x, y, on = true}) => (
	<Obj r={5} dropO={0.3}>
		<Cut pts={[[x - 40, y], [x + 40, y], [x + 30, y - 14], [x - 30, y - 14]]} fill="#b8862e" />
		<Cut pts={rect(x - 5, y - 90, 10, 80, 1)} fill="#b8862e" />
		<Cut pts={[[x - 80, y - 90], [x + 80, y - 90], [x + 56, y - 130], [x - 56, y - 130]]} fill="#2a7a4a" />
		<Cut pts={[[x - 76, y - 92], [x + 76, y - 92], [x + 72, y - 86], [x - 72, y - 86]]} fill={on ? '#fff0b0' : '#c8c0a0'} />
		{on && <Halo x={x} y={y - 80} r={90} c="#ffe8a0" o={0.6} />}
	</Obj>
);

export const Papers: React.FC<{x: number; y: number; n?: number; seed?: number}> = ({x, y, n = 5, seed = 0}) => (
	<Obj r={4} dropO={0.25}>
		{Array.from({length: n}, (_, i) => (
			<g key={i} transform={`rotate(${rnd(seed, i) * 6} ${x} ${y})`}>
				<Cut pts={rect(x - 70, y - 8 - i * 7, 140, 9, seed + i)} fill={i % 2 ? '#f4eedc' : '#e8dcc0'} />
			</g>
		))}
		<Cut pts={rect(x - 60, y - 14 - n * 7, 120, 12, seed + 20)} fill="#d8b878" />
	</Obj>
);

// Corkboard with photos, cards, pins and red strings that sway a little
export const Corkboard: React.FC<{x: number; y: number; w?: number; h?: number; items?: number; seed?: number; title?: string}> = ({x, y, w = 520, h = 330, items = 7, seed = 0, title = 'SOMERTON 1948'}) => {
	const f = useCurrentFrame();
	const pins: Pt[] = Array.from({length: items}, (_, i) => [x + 60 + ((i * 167 + seed * 40) % (w - 120)), y + 60 + ((i * 97 + seed * 23) % (h - 120))]);
	return (
		<Obj r={5} dropO={0.3}>
			<Cut pts={rect(x - 14, y - 14, w + 28, h + 28, seed)} fill="#7a5030" />
			<Cut pts={rect(x, y, w, h, seed + 1)} fill="#c8955a" />
			{Array.from({length: 40}, (_, i) => (
				<circle key={i} cx={x + (rnd(seed, i, 1) * 0.5 + 0.5) * w} cy={y + (rnd(seed, i, 2) * 0.5 + 0.5) * h} r={2} fill="#a8753a" />
			))}
			{pins.map(([px, py], i) => (
				<g key={i} transform={`rotate(${rnd(seed, i, 5) * 8 + nz(f / 80, seed + i) * 1.5} ${px} ${py})`}>
					<Cut pts={rect(px - 44, py - 30, 88, i % 3 === 0 ? 70 : 56, seed + i * 3)} fill={i % 3 === 0 ? '#e8e0d0' : i % 3 === 1 ? '#f4eedc' : '#f0d878'} />
					{i % 3 === 0 && <Cut pts={ngon(px, py + 8, 18, 22, 9, i)} fill="#8a7a6a" />}
					{i % 3 !== 0 && [0, 1, 2].map((j) => <rect key={j} x={px - 32} y={py - 14 + j * 12} width={50 - j * 10} height={4} fill="#5a4a3a" />)}
				</g>
			))}
			{pins.slice(0, -1).map(([ax, ay], i) => {
				const [bx, by] = pins[(i + 2) % pins.length];
				const sag = 20 + nz(f / 60, i) * 6;
				return <path key={i} d={`M ${ax} ${ay - 24} Q ${(ax + bx) / 2} ${(ay + by) / 2 + sag} ${bx} ${by - 24}`} stroke="#c0322a" strokeWidth={4} fill="none" />;
			})}
			{pins.map(([px, py], i) => (
				<circle key={i} cx={px} cy={py - 24} r={7} fill={i % 2 ? '#e8432a' : '#2a6ad8'} />
			))}
			<Label x={x + w / 2} y={y - 24} text={title} size={30} font={TYPE} color="#fff4dc" />
		</Obj>
	);
};

export const Cabinet: React.FC<{x: number; floor: number; open?: number}> = ({x, floor, open = 0}) => (
	<Obj r={5} dropO={0.3}>
		<Cut pts={rect(x, floor - 400, 190, 400, 1)} fill="#6a7a6a" />
		{[0, 1, 2, 3].map((i) => (
			<g key={i} transform={`translate(${i === 1 ? open * 40 : 0} 0)`}>
				<Cut pts={rect(x + 12, floor - 388 + i * 96, 166, 84, i + 2)} fill="#7a8a7a" />
				<Cut pts={rect(x + 70, floor - 350 + i * 96, 50, 12, i + 9)} fill="#d8d0b8" />
				<Cut pts={rect(x + 74, floor - 374 + i * 96, 42, 18, i + 19)} fill="#f4eedc" />
			</g>
		))}
	</Obj>
);

export const CoatRack: React.FC<{x: number; floor: number}> = ({x, floor}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={5} dropO={0.3}>
			<Cut pts={[[x - 60, floor], [x + 60, floor], [x + 8, floor - 30], [x - 8, floor - 30]]} fill="#5a3a24" />
			<Cut pts={rect(x - 7, floor - 520, 14, 500, 1)} fill="#6a4a2e" />
			<g transform={`rotate(${nz(f / 70, 3) * 2} ${x} ${floor - 500})`}>
				<Cut pts={[[x - 20, floor - 500], [x + 70, floor - 470], [x + 90, floor - 220], [x + 10, floor - 240], [x - 30, floor - 260]]} fill="#7a6a5a" />
				<Cut pts={[[x + 20, floor - 480], [x + 46, floor - 470], [x + 40, floor - 300], [x + 26, floor - 300]]} fill="#6a5a4a" />
			</g>
			<Cut pts={[[x - 70, floor - 520], [x + 70, floor - 520], [x + 50, floor - 540], [x + 36, floor - 586], [x - 36, floor - 586], [x - 50, floor - 540]]} fill="#4a3e34" />
			<Cut pts={rect(x - 38, floor - 548, 76, 10, 4)} fill="#2a2420" />
		</Obj>
	);
};

export const WallClock: React.FC<{x: number; y: number; hh?: number; mm?: number; spin?: number}> = ({x, y, hh = 10, mm = 10, spin = 0}) => {
	const f = useCurrentFrame();
	const m = mm + spin;
	const ma = (m / 60) * 360;
	const ha = ((hh + m / 60) / 12) * 360;
	const sa = (f / 30) * 6;
	return (
		<Obj r={5} dropO={0.3}>
			<Cut pts={ngon(x, y, 66, 66, 20, 1, 0.01)} fill="#5a3a24" />
			<Cut pts={ngon(x, y, 56, 56, 20, 2, 0.01)} fill="#f8f2e2" />
			{Array.from({length: 12}, (_, i) => (
				<rect key={i} x={x - 2} y={y - 52} width={4} height={10} fill="#3a2a20" transform={`rotate(${i * 30} ${x} ${y})`} />
			))}
			<Cut pts={strip([x, y], [x + Math.sin((ha * Math.PI) / 180) * 30, y - Math.cos((ha * Math.PI) / 180) * 30], 7, 4)} fill="#2a1a12" />
			<Cut pts={strip([x, y], [x + Math.sin((ma * Math.PI) / 180) * 46, y - Math.cos((ma * Math.PI) / 180) * 46], 5, 3)} fill="#2a1a12" />
			<line x1={x} y1={y} x2={x + Math.sin((sa * Math.PI) / 180) * 48} y2={y - Math.cos((sa * Math.PI) / 180) * 48} stroke="#c0322a" strokeWidth={2.5} />
			<circle cx={x} cy={y} r={5} fill="#2a1a12" />
		</Obj>
	);
};

const Fan: React.FC<{x: number; y: number}> = ({x, y}) => {
	const f = useCurrentFrame();
	const a = f * 0.21;
	return (
		<Obj r={4} dropO={0.2}>
			<Cut pts={rect(x - 4, -200, 8, y + 200 - 10, 1)} fill="#4a4a5a" />
			{[0, 1, 2, 3].map((i) => {
				const c = Math.cos(a + (i * Math.PI) / 2);
				const sgn = Math.sin(a + (i * Math.PI) / 2) > 0;
				return <Cut key={i} pts={[[x, y - 4], [x + c * 180, y - 10], [x + c * 190, y + 6], [x, y + 8]]} fill={sgn ? '#8a6a4a' : '#6a4a34'} />;
			})}
			<Cut pts={ngon(x, y, 24, 16, 10, 3)} fill="#4a4a5a" />
		</Obj>
	);
};

// Window with venetian blinds; outside: Adelaide rooftops (day) or a blue night
const BlindWindow: React.FC<{x: number; y: number; w: number; h: number; night?: boolean}> = ({x, y, w, h, night}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={6} dropO={0.3}>
			<rect x={x} y={y} width={w} height={h} fill={night ? '#1a2460' : '#9ad0f0'} />
			{Array.from({length: 5}, (_, i) => (
				<Cut key={i} pts={rect(x + i * (w / 5) - 10, y + h * (0.45 + (i % 2) * 0.15), w / 5 - 6, h, i)} fill={night ? '#2a2f6a' : i % 2 ? '#e8d0b0' : '#d8b8a0'} />
			))}
			{!night && <circle cx={x + w * 0.2 + f * 0.05} cy={y + h * 0.2} r={30} fill="#fff8ec" opacity={0.9} />}
			{Array.from({length: 11}, (_, i) => (
				<Cut key={i} pts={rect(x, y + i * (h * 0.06), w, h * 0.035, i + 30)} fill="#efe6cc" />
			))}
			<Cut pts={rect(x - 16, y - 16, w + 32, 18, 1)} fill="#8a6a4a" />
			<Cut pts={rect(x - 16, y + h - 2, w + 32, 22, 2)} fill="#8a6a4a" />
			<Cut pts={rect(x - 16, y - 16, 18, h + 34, 3)} fill="#8a6a4a" />
			<Cut pts={rect(x + w - 2, y - 16, 18, h + 34, 4)} fill="#8a6a4a" />
			<line x1={x + w - 30} y1={y} x2={x + w - 30} y2={y + h * 0.75 + nz(f / 50, 2) * 6} stroke="#efe6cc" strokeWidth={3} />
		</Obj>
	);
};

export const OfficeUnder: React.FC<{night?: boolean}> = ({night}) => (
	<>
		<Wall x={-600} y={-400} w={3200} h={FLOOR + 400} c={night ? '#8a7a6a' : '#cbb38c'} c2={night ? '#857565' : '#c5ad86'} stripe={70} wain="#6b4a30" wainH={250} />
		<rect x={-600} y={FLOOR} width={3200} height={600} fill="#7a5034" />
		{Array.from({length: 9}, (_, i) => (
			<rect key={i} x={-600} y={FLOOR + 6 + i * i * 6} width={3200} height={3} fill="#5a3824" />
		))}
		<rect x={-600} y={FLOOR - 14} width={3200} height={18} fill="#4a2e1c" />
	</>
);

// Back wall furniture (left board, window right, cabinet, rack, clock, fan, shelf)
export const OfficeBack: React.FC<{night?: boolean; board?: boolean; clock?: [number, number]; spin?: number; title?: string}> = ({night, board = true, clock = [10, 10], spin = 0, title}) => (
	<>
		<BlindWindow x={1240} y={170} w={420} h={400} night={night} />
		{board && <Corkboard x={150} y={180} title={title} />}
		<Shelf x={760} y={330} w={300} seed={3} />
		<WallClock x={910} y={170} hh={clock[0]} mm={clock[1]} spin={spin} />
		<Cabinet x={1730} floor={FLOOR} />
		<CoatRack x={60} floor={FLOOR} />
		<Fan x={960} y={40} />
	</>
);

// The detectives' desk (side view) with its clutter
export const OfficeDesk: React.FC<{x?: number; w?: number; typing?: boolean; phoneLift?: number; lamp?: boolean}> = ({x = 560, w = 800, typing, phoneLift = 0, lamp = true}) => (
	<>
		<Obj r={6} dropO={0.35}>
			<Cut pts={rect(x + 20, DESK_TOP, 30, FLOOR - DESK_TOP, 1)} fill="#4a2e1c" />
			<Cut pts={rect(x + w - 50, DESK_TOP, 30, FLOOR - DESK_TOP, 2)} fill="#4a2e1c" />
			<Cut pts={rect(x + 40, DESK_TOP + 20, w - 80, 150, 3)} fill="#6a4228" />
			{[0, 1].map((i) => (
				<g key={i}>
					<Cut pts={rect(x + 70 + i * (w - 300), DESK_TOP + 40, 160, 50, 4 + i)} fill="#7a4e30" />
					<Cut pts={rect(x + 130 + i * (w - 300), DESK_TOP + 60, 40, 10, 6 + i)} fill="#d8b878" />
				</g>
			))}
			<Cut pts={rect(x, DESK_TOP - 8, w, 30, 9)} fill="#7a4a2c" />
			<Cut pts={rect(x, DESK_TOP - 8, w, 8, 10)} fill="#9a6a44" />
		</Obj>
		{lamp && <BankerLamp x={x + 110} y={DESK_TOP - 8} />}
		<Typewriter x={x + w * 0.42} y={DESK_TOP - 8} typing={typing} />
		<Papers x={x + w * 0.68} y={DESK_TOP - 8} seed={4} />
		<Phone x={x + w - 90} y={DESK_TOP - 8} lift={phoneLift} />
		<Ashtray x={x + w * 0.22} y={DESK_TOP - 8} seed={2} />
		<Mug x={x + w * 0.82} y={DESK_TOP - 8} seed={5} />
	</>
);

export const officeLights = (night?: boolean, deskX = 560): Light[] => [
	...(night
		? [{k: 'quad', pts: [[1240, 170], [1660, 170], [1900, 1100], [1320, 1100]], c: '#8aa0ff', p: 0.35} as Light]
		: Array.from({length: 6}, (_, i): Light => ({k: 'quad', pts: [[1240, 170 + i * 66], [1660, 170 + i * 66], [1560 - 340, 960 + i * 30], [1060 - 340, 940 + i * 30]], c: '#fff0c0', p: 0.75}))),
	{k: 'cone', x: deskX + 110, y: DESK_TOP - 92, spread: 110, len: 260, c: '#ffe8a0', dust: true},
	{k: 'pt', x: 960, y: 500, r: 520, c: '#ffe0b0', p: night ? 0.25 : 0.55},
];
