import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light} from '../kit/light';
import {nz, tone} from '../kit/toon';
import {SANS, TYPE} from '../kit/fonts';

export const SFLOOR = 950;
export const COUNTER = 700;

// Adelaide Railway Station hall: arches, big clock, cloakroom counter with shelves of luggage
export const StationUnder: React.FC = () => (
	<>
		<rect x={-900} y={-500} width={3800} height={SFLOOR + 500} fill="#e0c8a0" />
		{Array.from({length: 8}, (_, i) => {
			const ax = -700 + i * 520;
			return (
				<g key={i}>
					<path d={`M ${ax} 640 L ${ax} 160 Q ${ax + 200} -40 ${ax + 400} 160 L ${ax + 400} 640 Z`} fill="#c8a878" />
					<path d={`M ${ax + 30} 640 L ${ax + 30} 180 Q ${ax + 200} 10 ${ax + 370} 180 L ${ax + 370} 640 Z`} fill="#f4e0b0" />
					{Array.from({length: 5}, (_, j) => (
						<rect key={j} x={ax + 40} y={200 + j * 90} width={320} height={4} fill="#d8c090" />
					))}
					<rect x={ax + 400} y={-500} width={120} height={1200} fill="#b89868" />
				</g>
			);
		})}
		<rect x={-900} y={SFLOOR} width={3800} height={600} fill="#9a8a78" />
		{Array.from({length: 26}, (_, i) =>
			Array.from({length: 4}, (_, j) => <rect key={`${i}${j}`} x={-900 + i * 150 + (j % 2) * 75} y={SFLOOR + j * 40} width={70} height={36} fill={(i + j) % 2 ? '#8a7a68' : '#a89a88'} />),
		)}
	</>
);

export const StationClock: React.FC<{x: number; y: number; hh: number; mm: number}> = ({x, y, hh, mm}) => {
	const f = useCurrentFrame();
	const ma = ((mm + f / 1800) / 60) * 360;
	const ha = ((hh + mm / 60) / 12) * 360;
	return (
		<Obj r={6} dropO={0.3}>
			<Cut pts={rect(x - 6, y - 200, 12, 120, 1)} fill="#3a3a3a" />
			<Cut pts={ngon(x, y, 96, 96, 24, 2, 0.01)} fill="#2a2a2a" />
			<Cut pts={ngon(x, y, 82, 82, 24, 3, 0.01)} fill="#fff8e8" />
			{Array.from({length: 12}, (_, i) => (
				<rect key={i} x={x - 3} y={y - 76} width={6} height={14} fill="#2a2a2a" transform={`rotate(${i * 30} ${x} ${y})`} />
			))}
			<line x1={x} y1={y} x2={x + Math.sin((ha * Math.PI) / 180) * 44} y2={y - Math.cos((ha * Math.PI) / 180) * 44} stroke="#1a1a1a" strokeWidth={9} strokeLinecap="round" />
			<line x1={x} y1={y} x2={x + Math.sin((ma * Math.PI) / 180) * 66} y2={y - Math.cos((ma * Math.PI) / 180) * 66} stroke="#1a1a1a" strokeWidth={6} strokeLinecap="round" />
			<circle cx={x} cy={y} r={7} fill="#c0322a" />
		</Obj>
	);
};

export const Suitcase: React.FC<{x: number; y: number; s?: number; c?: string; tag?: string; open?: number; seed?: number}> = ({x, y, s = 1, c = '#8a5a34', tag, open = 0, seed = 0}) => (
	<Obj r={5} dropO={0.3}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={strip([-30, -150], [30, -150], 10, 10)} fill="#3a2a1e" />
			<g transform={`rotate(${-open * 100} -110 -130)`}>
				<Cut pts={rect(-110, -150, 220, 30, seed + 1)} fill={tone(c, 1.1)} />
			</g>
			<Cut pts={rect(-110, -130, 220, 130, seed)} fill={c} />
			<Cut pts={rect(-110, -70, 220, 10, seed + 2)} fill={tone(c, 0.75)} />
			{[-80, 80].map((cx) => (
				<Cut key={cx} pts={rect(cx - 10, -132, 20, 18, cx)} fill="#d8b860" />
			))}
			{tag && (
				<g transform="translate(90 -150) rotate(14)">
					<Cut pts={rect(-4, 0, 70, 40, seed + 3)} fill="#f4e8c8" />
					<Label x={31} y={27} text={tag} size={18} font={TYPE} color="#7a1f1a" />
				</g>
			)}
		</g>
	</Obj>
);

// Cloakroom: counter + back shelves stacked with luggage + sign
export const Cloakroom: React.FC<{x: number; w: number; behind?: React.ReactNode}> = ({x, w, behind}) => {
	const cols = ['#8a5a34', '#5a6a8a', '#7a3a2a', '#4a6a4a', '#a88a5a', '#6a4a6a'];
	return (
		<>
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(x, 140, w, 60, 1)} fill="#4a3424" />
				<Label x={x + w / 2} y={184} text="CONSIGNA DE EQUIPAJES" size={36} font={SANS} weight={700} color="#f4e0b0" spacing={3} />
				{[330, 500].map((sy, r) => (
					<g key={r}>
						<Cut pts={rect(x, sy, w, 14, r + 2)} fill="#6a4a2e" />
						{Array.from({length: Math.floor(w / 160)}, (_, i) => {
							const c = cols[(i * 3 + r) % cols.length];
							const h = 70 + ((i + r) % 3) * 20;
							return <Cut key={i} pts={rect(x + 20 + i * 160, sy - h, 130 - ((i + r) % 2) * 20, h, i + r * 20)} fill={c} />;
						})}
					</g>
				))}
			</Obj>
			{behind}
			<Obj r={6} dropO={0.35}>
				<Cut pts={rect(x - 30, COUNTER, w + 60, SFLOOR - COUNTER, 9)} fill="#7a4e30" />
				{Array.from({length: Math.floor(w / 200)}, (_, i) => (
					<Cut key={i} pts={rect(x - 10 + i * 200, COUNTER + 40, 170, SFLOOR - COUNTER - 70, i + 30)} fill="#6a4228" />
				))}
				<Cut pts={rect(x - 40, COUNTER - 14, w + 80, 24, 10)} fill="#9a6a44" />
				<Cut pts={rect(x + w - 200, COUNTER - 60, 120, 46, 11)} fill="#d8c090" />
				<Cut pts={ngon(x + w - 140, COUNTER - 64, 16, 8, 8, 12)} fill="#c0a040" />
			</Obj>
		</>
	);
};

export const Board: React.FC<{x: number; y: number; rows: string[]}> = ({x, y, rows}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={5}>
			<Cut pts={rect(x - 200, y - 40, 400, 60 + rows.length * 44, 1)} fill="#1a2a2a" />
			<Label x={x} y={y} text="SALIDAS" size={28} font={SANS} weight={700} color="#f4d060" spacing={4} />
			{rows.map((r, i) => (
				<Label key={i} x={x - 180} y={y + 44 + i * 44} text={r} size={24} font={TYPE} anchor="start" color={nz(f / 40, i) > 0.6 ? '#ffffff' : '#e8e0c0'} />
			))}
		</Obj>
	);
};

export const stationLights = (): Light[] => [
	...[0, 1, 2, 3, 4, 5].map((i) => ({k: 'quad', pts: [[-500 + i * 520, 100], [-200 + i * 520, 100], [100 + i * 520, 1000], [-300 + i * 520, 1000]], c: '#fff0c0', p: 0.7}) as Light),
	{k: 'pt', x: 960, y: 500, r: 900, c: '#ffe8c0', p: 0.4},
];

export const Steam: React.FC<{x: number; y: number}> = ({x, y}) => {
	const f = useCurrentFrame();
	return (
		<g>
			{Array.from({length: 8}, (_, i) => {
				const t = ((f * (0.4 + rnd(i, 3) * 0.2) + i * 30) % 200) / 200;
				return <circle key={i} cx={x + t * 300 + nz(f / 30, i) * 40} cy={y - t * 260} r={40 + t * 90} fill="#ffffff" opacity={0.3 * (1 - t)} />;
			})}
			<Halo x={x} y={y} r={10} c="#fff" o={0} />
		</g>
	);
};
