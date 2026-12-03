import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light} from '../kit/light';
import {nz, tone} from '../kit/toon';
import {Bush, Tree} from '../kit/world';
import {SANS, TYPE} from '../kit/fonts';

export const KERB = 860; // pavement front edge
export const PAVE = 800; // where shop fronts meet the pavement

// Shopfront with awning, sign, display window and a door
export const Shop: React.FC<{x: number; w: number; h: number; c: string; awn: string; sign: string; seed?: number; night?: boolean}> = ({x, w, h, c, awn, sign, seed = 0, night}) => {
	const f = useCurrentFrame();
	const y = PAVE;
	return (
		<Obj r={5} dropO={0.25}>
			<Cut pts={rect(x, y - h, w, h, seed)} fill={c} />
			<Cut pts={rect(x, y - h, w, 30, seed + 1)} fill={tone(c, 0.8)} />
			{[0, 1].map((i) => (
				<g key={i}>
					<Cut pts={rect(x + 30 + i * (w / 2), y - h + 60, w / 2 - 60, 90, seed + 2 + i)} fill={night ? '#ffd86a' : '#8ac0e0'} />
					<rect x={x + 28 + i * (w / 2) + (w / 2 - 60) / 2} y={y - h + 60} width={4} height={90} fill={tone(c, 0.7)} />
				</g>
			))}
			<Cut pts={rect(x + 20, y - 230, w * 0.6, 200, seed + 5)} fill={night ? '#ffe08a' : '#cfe4ee'} />
			{Array.from({length: 4}, (_, i) => (
				<Cut key={i} pts={ngon(x + 60 + i * (w * 0.13), y - 70, 18, 26, 8, seed + i)} fill={['#e8c050', '#c84a3a', '#5a9a5a', '#e8e0d0'][(i + seed) % 4]} />
			))}
			<Cut pts={rect(x + w * 0.7, y - 230, w * 0.22, 230, seed + 6)} fill={tone(c, 0.55)} />
			<circle cx={x + w * 0.88} cy={y - 115} r={5} fill="#e8c050" />
			<g transform={`rotate(${nz(f / 60, seed) * 0.6} ${x + w / 2} ${y - 260})`}>
				<Cut pts={[[x - 10, y - 290], [x + w + 10, y - 290], [x + w + 30, y - 230], [x - 30, y - 230]]} fill={awn} />
				{Array.from({length: Math.floor(w / 40)}, (_, i) => (
					<Cut key={i} pts={[[x + i * 40, y - 288], [x + i * 40 + 20, y - 288], [x + i * 40 + 22, y - 232], [x + i * 40 - 2, y - 232]]} fill="#f4eedc" />
				))}
			</g>
			<Cut pts={rect(x + w * 0.12, y - h + 2, w * 0.76, 46, seed + 8)} fill="#f4e8c8" />
			<Label x={x + w / 2} y={y - h + 37} text={sign} size={30} font={SANS} weight={700} color="#3a2a20" spacing={2} />
			{night && <Halo x={x + w * 0.4} y={y - 130} r={160} c="#ffd86a" o={0.4} />}
		</Obj>
	);
};

// 1940s rounded sedan; facing 1 = right
export const Car: React.FC<{x: number; y: number; c?: string; facing?: 1 | -1; s?: number; door?: number; roll?: number}> = ({x, y, c = '#2a3a5a', facing = 1, s = 1, door = 0, roll = 0}) => {
	const wheel = (wx: number) => (
		<g transform={`rotate(${roll} ${wx} -36)`}>
			<Cut pts={ngon(wx, -36, 40, 40, 16, wx, 0.02)} fill="#1a1a22" />
			<Cut pts={ngon(wx, -36, 20, 20, 12, wx + 1, 0.02)} fill="#c8c8d0" />
			<rect x={wx - 2} y={-54} width={4} height={36} fill="#8a8a96" />
		</g>
	);
	return (
		<Obj r={6} dropO={0.3}>
			<g transform={`translate(${x} ${y}) scale(${facing * s} ${s})`}>
				<Cut pts={[[-230, -40], [-236, -90], [-200, -120], [-120, -130], [-80, -200], [60, -206], [120, -136], [220, -120], [246, -80], [240, -40]]} fill={c} />
				<Cut pts={[[-66, -190], [-10, -194], [-10, -138], [-98, -134]]} fill="#bcd8e8" />
				<Cut pts={[[6, -194], [56, -194], [104, -138], [6, -138]]} fill="#bcd8e8" />
				<Cut pts={[[-200, -120], [-150, -116], [-150, -110], [-206, -112]]} fill="#e8e0c8" />
				<Cut pts={rect(-240, -60, 480, 14, 3)} fill="#d8d8e0" />
				<Cut pts={ngon(232, -92, 12, 14, 8, 4)} fill="#fff0b0" />
				<g transform={`translate(-10 0) scale(${1 - door * 0.6} 1)`}>
					<Cut pts={[[-10, -136], [100, -136], [104, -50], [-10, -50]]} fill={tone(c, 1.12)} />
					<rect x={70} y={-110} width={20} height={5} fill="#d8d8e0" />
				</g>
				{wheel(-150)}
				{wheel(150)}
			</g>
		</Obj>
	);
};

export const StreetLamp: React.FC<{x: number; on?: boolean}> = ({x, on}) => (
	<Obj r={4} dropO={0.25}>
		<Cut pts={rect(x - 6, KERB - 420, 12, 420, 1)} fill="#2f3a4a" />
		<Cut pts={strip([x, KERB - 410], [x + 60, KERB - 430], 6, 6)} fill="#2f3a4a" />
		<Cut pts={[[x + 40, KERB - 440], [x + 90, KERB - 440], [x + 100, KERB - 414], [x + 30, KERB - 414]]} fill={on ? '#ffe7a0' : '#cfd6e8'} />
		{on && <Halo x={x + 65} y={KERB - 412} r={80} c="#ffe39a" o={0.7} />}
	</Obj>
);

// Tram passing in the distance (Glenelg tram)
export const Tram: React.FC<{x: number; y: number}> = ({x, y}) => (
	<Obj r={4} dropO={0.2}>
		<g transform={`translate(${x} ${y})`}>
			<Cut pts={rect(-200, -130, 400, 110, 1)} fill="#c8a040" />
			<Cut pts={rect(-200, -150, 400, 24, 2)} fill="#6a4a2a" />
			{Array.from({length: 6}, (_, i) => (
				<Cut key={i} pts={rect(-186 + i * 64, -118, 50, 44, i)} fill="#cfe4ee" />
			))}
			<Cut pts={strip([0, -150], [30, -230], 3, 3)} fill="#2a2a2a" />
			{[-140, 140].map((wx) => (
				<Cut key={wx} pts={ngon(wx, -16, 18, 18, 10, wx)} fill="#2a2a2a" />
			))}
		</g>
	</Obj>
);

export const StreetUnder: React.FC<{night?: boolean; sky?: string; road?: string}> = ({night, sky, road = '#6a6a78'}) => (
	<>
		<rect x={-1200} y={-600} width={4400} height={PAVE + 600} fill={sky ?? (night ? '#1a2460' : '#9ad0f0')} />
		<rect x={-1200} y={PAVE} width={4400} height={KERB - PAVE} fill={night ? '#6a6878' : '#d8ccb4'} />
		{Array.from({length: 40}, (_, i) => (
			<rect key={i} x={-1200 + i * 120} y={PAVE} width={3} height={KERB - PAVE} fill={night ? '#5a5868' : '#c0b49c'} />
		))}
		<rect x={-1200} y={KERB} width={4400} height={16} fill={night ? '#8a8898' : '#e8e0cc'} />
		<rect x={-1200} y={KERB + 16} width={4400} height={800} fill={night ? '#3a3a4a' : road} />
		{Array.from({length: 22}, (_, i) => (
			<rect key={i} x={-1100 + i * 220} y={KERB + 160} width={110} height={10} fill="#f4eedc" opacity={0.8} />
		))}
		<rect x={-1200} y={KERB + 290} width={4400} height={10} fill="#8a8070" />
	</>
);

// A whole street row: shops + trees, for x in [x0, x1]
export const ShopRow: React.FC<{night?: boolean; seed?: number; signs?: string[]}> = ({night, seed = 0, signs = ['FARMACIA', 'SASTRERÍA', 'TABACOS', 'CAFÉ', 'PANADERÍA', 'ZAPATERÍA']}) => {
	const cols = ['#e8c8a0', '#c8d8c8', '#f0d8b8', '#d8c0c8', '#e0d0a8', '#c8c8d8'];
	const awn = ['#c84a3a', '#2a6a8a', '#3a8a5a', '#a84a7a', '#d8862a', '#5a5aa8'];
	return (
		<>
			{Array.from({length: 7}, (_, i) => (
				<Shop key={i} x={-700 + i * 470} w={440} h={420 + ((i + seed) % 3) * 50} c={cols[(i + seed) % 6]} awn={awn[(i + seed) % 6]} sign={signs[(i + seed) % signs.length]} seed={i * 11 + seed} night={night} />
			))}
		</>
	);
};

export const streetLights = (night: boolean | undefined, lamps: number[]): Light[] =>
	night ? lamps.map((x) => ({k: 'cone', x: x + 65, y: KERB - 414, spread: 70, len: 520, c: '#ffd98a'}) as Light) : [{k: 'pt', x: 960, y: 300, r: 1500, c: '#fff4d8', p: 0.8}];

// Suburban house front (Moseley Street, Glenelg): fence, garden, porch, door
export const HouseFront: React.FC<{x: number; ground: number; door?: number; night?: boolean; c?: string; seed?: number}> = ({x, ground, door = 0, night, c = '#e8d0b0', seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Tree x={x - 520} y={ground - 40} s={1.3} seed={seed + 4} leaf={night ? '#1f4a3a' : '#3a8a4a'} />
			<Obj r={6} dropO={0.3}>
				<Cut pts={[[x - 470, ground - 470], [x, ground - 720], [x + 470, ground - 470]]} fill="#a8483a" />
				<Cut pts={[[x - 440, ground - 470], [x, ground - 690], [x, ground - 470]]} fill={tone('#a8483a', 1.12)} />
				<Cut pts={rect(x - 420, ground - 480, 840, 480, seed)} fill={c} />
				{Array.from({length: 16}, (_, i) => (
					<rect key={i} x={x - 420} y={ground - 470 + i * 30} width={840} height={3} fill={tone(c, 0.9)} />
				))}
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<Cut pts={rect(x + sd * 250 - 80, ground - 380, 160, 170, seed + sd + 3)} fill={night ? '#ffd86a' : '#8ac0e0'} />
						<rect x={x + sd * 250 - 3} y={ground - 380} width={6} height={170} fill="#f4eedc" />
						<rect x={x + sd * 250 - 80} y={ground - 300} width={160} height={6} fill="#f4eedc" />
						<g transform={`rotate(${nz(f / 70, seed + sd) * 2} ${x + sd * 250} ${ground - 390})`}>
							<Cut pts={[[x + sd * 250 - 90, ground - 392], [x + sd * 250 + 90, ground - 392], [x + sd * 250 + 82, ground - 360], [x + sd * 250 - 82, ground - 360]]} fill="#3a6a5a" />
						</g>
					</g>
				))}
				<Cut pts={rect(x - 90, ground - 330, 180, 330, seed + 9)} fill="#4a2e1c" />
				<g transform={`translate(${x - 80} 0) scale(${1 - door * 0.8} 1) translate(${-(x - 80)} 0)`}>
					<Cut pts={rect(x - 80, ground - 320, 160, 320, seed + 10)} fill="#7a3a2a" />
					<Cut pts={rect(x - 60, ground - 300, 120, 120, seed + 11)} fill={tone('#7a3a2a', 0.85)} />
					<circle cx={x + 56} cy={ground - 160} r={7} fill="#e8c050" />
				</g>
				<Cut pts={rect(x - 130, ground - 350, 260, 24, seed + 12)} fill="#f4eedc" />
				<Cut pts={rect(x - 120, ground - 12, 240, 18, seed + 13)} fill="#c8b8a0" />
				<Cut pts={ngon(x + 140, ground - 280, 16, 20, 8, seed)} fill={night ? '#ffe7a0' : '#e8e0c8'} />
			</Obj>
			{night && <Halo x={x + 140} y={ground - 280} r={90} c="#ffe39a" o={0.7} />}
			<Bush x={x - 300} y={ground + 10} s={0.9} seed={seed + 2} flower="#e8608a" />
			<Bush x={x + 330} y={ground + 10} s={0.8} seed={seed + 3} flower="#f4d04a" />
		</>
	);
};

export const Fence: React.FC<{x0: number; x1: number; y: number; gap?: [number, number]}> = ({x0, x1, y, gap}) => (
	<Obj r={4} dropO={0.25}>
		<Cut pts={rect(x0, y - 110, x1 - x0, 12, 1)} fill="#f4eedc" />
		<Cut pts={rect(x0, y - 50, x1 - x0, 12, 2)} fill="#f4eedc" />
		{Array.from({length: Math.floor((x1 - x0) / 46)}, (_, i) => {
			const px = x0 + i * 46;
			if (gap && px > gap[0] && px < gap[1]) return null;
			return <Cut key={i} pts={[[px, y], [px + 26, y], [px + 26, y - 140], [px + 13, y - 156], [px, y - 140]]} fill="#f4eedc" />;
		})}
	</Obj>
);

export const PostBox: React.FC<{x: number; y: number; text?: string}> = ({x, y, text = '1948'}) => (
	<Obj r={4}>
		<Cut pts={rect(x - 30, y - 120, 60, 120, 1)} fill="#c0322a" />
		<Cut pts={ngon(x, y - 120, 30, 16, 10, 2)} fill="#c0322a" />
		<Label x={x} y={y - 60} text={text} size={16} font={TYPE} color="#f4eedc" />
	</Obj>
);

export const Pigeons: React.FC<{x: number; y: number; n?: number; seed?: number}> = ({x, y, n = 4, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={3} dropO={0.2}>
			{Array.from({length: n}, (_, i) => {
				const px = x + i * 70 + nz(f / 50, seed + i) * 30;
				const peck = Math.max(0, Math.sin(f / (9 + i * 2) + i)) ** 6;
				return (
					<g key={i} transform={`translate(${px} ${y}) scale(${rnd(seed, i) > 0 ? 1 : -1} 1)`}>
						<Cut pts={ngon(0, -20, 26, 16, 10, i)} fill="#8a8aa0" />
						<g transform={`rotate(${peck * 50} 18 -28)`}>
							<Cut pts={ngon(22, -34, 11, 11, 8, i + 1)} fill="#6a6a88" />
							<Cut pts={[[32, -36], [42, -33], [32, -31]]} fill="#e8a040" />
						</g>
						<Cut pts={[[-26, -22], [-44, -30], [-40, -14]]} fill="#5a5a70" />
						<Cut pts={strip([0, -6], [2, 2], 3, 2)} fill="#e86a5a" />
					</g>
				);
			})}
		</Obj>
	);
};
