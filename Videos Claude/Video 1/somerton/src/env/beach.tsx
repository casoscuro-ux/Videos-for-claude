import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, rect, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light} from '../kit/light';
import {nz, tone} from '../kit/toon';
import {Bird, Cloud, Pine} from '../kit/world';
import {Gull} from '../kit/motion';

export type Tod = 'dawn' | 'day' | 'dusk' | 'night';
export const SKY: Record<Tod, [string, string, string]> = {
	dawn: ['#6a6ad0', '#f6a07a', '#ffe0a8'],
	day: ['#4a9ae0', '#8ccaf0', '#e8f6ff'],
	dusk: ['#5a4aa8', '#e8806a', '#ffc070'],
	night: ['#0e123e', '#1c2462', '#2f3a7a'],
};
export const AMB: Record<Tod, {a: number; tint: string}> = {
	dawn: {a: 0.2, tint: '#4a3a8a'},
	day: {a: 0.05, tint: '#4a5a9a'},
	dusk: {a: 0.3, tint: '#4a2a7a'},
	night: {a: 0.62, tint: '#0c0e3a'},
};

export const Sky: React.FC<{tod: Tod; id: string; sun?: Pt; w?: number; h?: number}> = ({tod, id, sun = [1500, 300], w = 1920, h = 1080}) => {
	const f = useCurrentFrame();
	const [a, b, c] = SKY[tod];
	return (
		<>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={a} />
					<stop offset="0.6" stopColor={b} />
					<stop offset="1" stopColor={c} />
				</linearGradient>
			</defs>
			<rect x={-800} y={-600} width={w + 1600} height={h + 1200} fill={`url(#${id})`} />
			{tod === 'night' &&
				Array.from({length: 90}, (_, i) => (
					<circle key={i} cx={(rnd(i, 1) * 0.5 + 0.5) * (w + 800) - 400} cy={(rnd(i, 2) * 0.5 + 0.5) * h * 0.55 - 100} r={1.5 + (i % 3)} fill="#fff6dc" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / (14 + (i % 9) * 3) + i))} />
				))}
			{tod === 'night' ? (
				<>
					<circle cx={sun[0]} cy={sun[1]} r={56} fill="#fff4d0" />
					<circle cx={sun[0] + 18} cy={sun[1] - 10} r={50} fill={b} opacity={0.0} />
					<circle cx={sun[0]} cy={sun[1]} r={110} fill="#fff4d0" opacity={0.12} />
				</>
			) : (
				<>
					<circle cx={sun[0]} cy={sun[1]} r={tod === 'day' ? 70 : 90} fill={tod === 'day' ? '#fff8d0' : '#fff0b8'} />
					<circle cx={sun[0]} cy={sun[1]} r={170} fill="#fff0c0" opacity={0.2} />
				</>
			)}
		</>
	);
};

// 1940s esplanade bungalow
export const House: React.FC<{x: number; y: number; w: number; h: number; c: string; roof: string; seed?: number; lit?: boolean; chimney?: boolean}> = ({x, y, w, h, c, roof, seed = 0, lit, chimney = true}) => {
	const f = useCurrentFrame();
	const wins = Math.max(2, Math.floor(w / 110));
	return (
		<Obj r={5} dropO={0.25}>
			{chimney && <Cut pts={rect(x + w * 0.68, y - h - 90, 34, 80, seed)} fill={tone(roof, 0.8)} />}
			<Cut pts={[[x - 26, y - h + 4], [x + w / 2, y - h - 110], [x + w + 26, y - h + 4]]} fill={roof} seed={seed + 1} />
			<Cut pts={[[x + w / 2, y - h - 110], [x + w + 26, y - h + 4], [x + w * 0.7, y - h + 4]]} fill={tone(roof, 0.82)} seed={seed + 2} />
			<Cut pts={rect(x, y - h, w, h, seed + 3)} fill={c} />
			{Array.from({length: Math.floor(h / 22)}, (_, i) => (
				<rect key={i} x={x} y={y - h + 10 + i * 22} width={w} height={3} fill={tone(c, 0.9)} />
			))}
			<Cut pts={rect(x + w - 26, y - h, 26, h, seed + 4)} fill={tone(c, 0.82)} />
			{Array.from({length: wins}, (_, i) => {
				const wx = x + 24 + i * ((w - 48) / wins);
				const on = lit && nz(f / 90, seed + i) > -0.35;
				return (
					<g key={i}>
						<Cut pts={rect(wx, y - h * 0.72, 58, 64, seed + 10 + i)} fill="#f2e8d4" />
						<rect x={wx + 6} y={y - h * 0.72 + 6} width={46} height={52} fill={on ? '#ffd86a' : lit === undefined ? '#6ab0d8' : '#22285a'} />
						<rect x={wx + 27} y={y - h * 0.72 + 6} width={4} height={52} fill="#f2e8d4" />
						{on && <Halo x={wx + 29} y={y - h * 0.72 + 32} r={50} c="#ffd86a" o={0.5} />}
					</g>
				);
			})}
			<Cut pts={rect(x + w * 0.42, y - h * 0.46, 46, h * 0.46, seed + 30)} fill={tone(c, 0.6)} />
			{chimney &&
				[0, 1, 2].map((i) => {
					const t = ((f * (0.6 + i * 0.15) + i * 40 + seed * 13) % 120) / 120;
					return <circle key={i} cx={x + w * 0.68 + 17 + t * 60 + nz(f / 20, i) * 8} cy={y - h - 100 - t * 120} r={12 + t * 22} fill="#e8e4f0" opacity={0.45 * (1 - t)} />;
				})}
		</Obj>
	);
};

// Ornate esplanade lamp; at night its lantern glows (cone added by the scene's Lighting at (x, y-260))
export const LampPost: React.FC<{x: number; y: number; on?: boolean; s?: number}> = ({x, y, on, s = 1}) => (
	<Obj r={4} dropO={0.25}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={[[-18, 0], [18, 0], [10, -24], [-10, -24]]} fill="#2a2a3a" />
			<Cut pts={rect(-6, -250, 12, 230, 1)} fill="#2f2f44" />
			<Cut pts={strip([0, -236], [26, -256], 5, 5)} fill="#2f2f44" />
			<Cut pts={strip([0, -236], [-26, -256], 5, 5)} fill="#2f2f44" />
			<Cut pts={[[-20, -260], [20, -260], [26, -300], [-26, -300]]} fill={on ? '#ffe7a0' : '#cfd6e8'} />
			<Cut pts={[[-30, -300], [30, -300], [0, -326]]} fill="#2f2f44" />
			{on && <Halo x={0} y={-280} r={90} c="#ffe39a" o={0.7} />}
		</g>
	</Obj>
);

export const lampLights = (xs: number[], y: number, len = 560): Light[] => xs.map((x) => ({k: 'cone', x, y: y - 270, spread: 64, len, c: '#ffd98a', dust: false}));

// Waves: layered foam bands, each with its own speed and phase
const Waves: React.FC<{y0: number; y1: number; x0?: number; x1?: number; c: string; seed?: number}> = ({y0, y1, x0 = -600, x1 = 2600, c, seed = 0}) => {
	const f = useCurrentFrame();
	const bands = 6;
	return (
		<g>
			<rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={c} />
			{Array.from({length: bands}, (_, i) => {
				const t = i / bands;
				const y = y0 + (y1 - y0) * t * t + 6;
				const amp = 3 + t * 6;
				const sp = 0.6 + rnd(i, seed) * 0.3;
				const pts: Pt[] = [];
				for (let x = x0; x <= x1; x += 60) pts.push([x, y + Math.sin(x / (90 + i * 20) + f / (18 / sp) + i) * amp + nz(f / 30 + x / 400, i) * 2]);
				return <polyline key={i} points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#f4fbff" strokeOpacity={0.35 + t * 0.4} strokeWidth={2 + t * 4} />;
			})}
		</g>
	);
};

// Shoreline foam that runs up and pulls back irregularly
const Swash: React.FC<{y: number; x0?: number; x1?: number; sand: string}> = ({y, x0 = -600, x1 = 2600, sand}) => {
	const f = useCurrentFrame();
	const reach = (Math.sin(f / 37) * 0.5 + 0.5) * 0.7 + nz(f / 23, 4) * 0.3;
	const pts: Pt[] = [];
	for (let x = x0; x <= x1; x += 50) pts.push([x, y + reach * 30 + Math.sin(x / 70 + f / 25) * 8 + nz(x / 300, 2) * 10]);
	return (
		<g>
			<rect x={x0} y={y - 10} width={x1 - x0} height={70} fill={tone(sand, 0.82)} />
			<polygon points={[[x0, y - 20], ...pts, [x1, y - 20]].map((p) => p.join(',')).join(' ')} fill="#e8f6fa" opacity={0.85} />
		</g>
	);
};

const Footprints: React.FC<{pts: Pt[]; c: string}> = ({pts, c}) => (
	<>
		{pts.map(([x, y], i) => (
			<Cut key={i} pts={ngon(x + (i % 2) * 18, y + (i % 2) * 10, 11, 6, 7, i)} fill={c} opacity={0.6} boil={0.3} />
		))}
	</>
);

const Shells: React.FC<{x0: number; x1: number; y0: number; y1: number; seed?: number}> = ({x0, x1, y0, y1, seed = 0}) => (
	<>
		{Array.from({length: 22}, (_, i) => {
			const x = x0 + (rnd(seed, i, 1) * 0.5 + 0.5) * (x1 - x0);
			const y = y0 + (rnd(seed, i, 2) * 0.5 + 0.5) * (y1 - y0);
			const k = i % 4;
			return k === 0 ? (
				<Cut key={i} pts={strip([x - 30, y], [x + 30, y + rnd(i) * 10], 6, 3)} fill="#4a6a3a" opacity={0.8} />
			) : (
				<Cut key={i} pts={ngon(x, y, 7 + k * 2, 5 + k, 6, i, 0.15)} fill={k === 1 ? '#f4e8d8' : k === 2 ? '#e8b8a0' : '#c8b8a8'} />
			);
		})}
	</>
);

// ---------- framing A: facing the seawall (promenade, houses and pines above it) ----------
export const WALL_TOP = 470;
export const SAND = 800;
export const WallSet: React.FC<{tod: Tod; extra?: React.ReactNode}> = ({tod}) => {
	const night = tod === 'night';
	const stone = night ? '#7a7088' : tod === 'dusk' ? '#c89a7a' : '#d8c09a';
	const sand = night ? '#8a7a8a' : tod === 'dusk' ? '#e8b080' : '#f0d4a0';
	return (
		<g>
			{/* promenade pavement */}
			<rect x={-800} y={WALL_TOP - 40} width={3600} height={50} fill={tone(stone, 0.9)} />
			{/* the wall: stone courses with offset joints, a damp band at the foot */}
			<rect x={-800} y={WALL_TOP} width={3600} height={SAND - WALL_TOP + 10} fill={stone} />
			{Array.from({length: 8}, (_, r) =>
				Array.from({length: 36}, (_, c) => {
					const x = -800 + c * 110 + (r % 2) * 55;
					const y = WALL_TOP + 8 + r * 42;
					return <Cut key={`${r}_${c}`} pts={rect(x + 4, y, 102, 36, r * 40 + c, 2)} fill={tone(stone, 0.9 + ((r * 7 + c * 3) % 5) * 0.035)} boil={0.4} />;
				}),
			)}
			<rect x={-800} y={SAND - 70} width={3600} height={80} fill={tone(stone, 0.72)} opacity={0.7} />
			<rect x={-800} y={WALL_TOP} width={3600} height={14} fill={tone(stone, 1.15)} />
			{/* sand */}
			<rect x={-800} y={SAND} width={3600} height={900} fill={sand} />
			<rect x={-800} y={SAND} width={3600} height={26} fill={tone(sand, 0.85)} />
			{Array.from({length: 7}, (_, i) => (
				<path key={i} d={`M ${-800 + i * 520} ${SAND + 120 + (i % 3) * 70} q 130 -26 260 0 t 260 0`} stroke={tone(sand, 0.9)} strokeWidth={5} fill="none" />
			))}
			<Footprints pts={Array.from({length: 14}, (_, i) => [-200 + i * 150, SAND + 190 + Math.sin(i) * 20] as Pt)} c={tone(sand, 0.8)} />
			<Shells x0={-600} x1={2500} y0={SAND + 60} y1={SAND + 300} seed={3} />
		</g>
	);
};

// promenade furniture + houses behind; put in `far` (houses) and main (railing, lamps)
export const Esplanade: React.FC<{tod: Tod; lamps: number[]}> = ({tod, lamps}) => {
	const night = tod === 'night';
	return (
		<>
			<Obj r={4} dropO={0.2}>
				<Cut pts={rect(-800, WALL_TOP - 116, 3600, 10, 1)} fill="#e8e2d4" />
				<Cut pts={rect(-800, WALL_TOP - 76, 3600, 8, 2)} fill="#e8e2d4" />
				{Array.from({length: 46}, (_, i) => (
					<Cut key={i} pts={rect(-800 + i * 80, WALL_TOP - 120, 10, 82, i)} fill="#e8e2d4" />
				))}
			</Obj>
			{lamps.map((x, i) => (
				<LampPost key={i} x={x} y={WALL_TOP - 36} on={night} />
			))}
		</>
	);
};

export const HouseRow: React.FC<{tod: Tod; y?: number}> = ({tod, y = WALL_TOP - 30}) => {
	const lit = tod === 'night' || tod === 'dusk' ? true : undefined;
	const cols = ['#e8c8a0', '#c8d8e8', '#f0e0c0', '#d8b8c8', '#e8d0b0', '#c0d8c8'];
	const roofs = ['#b8483a', '#5a4a6a', '#c8683a', '#4a5a7a', '#a8483a', '#6a4a3a'];
	return (
		<>
			{Array.from({length: 8}, (_, i) => (
				<Pine key={`p${i}`} x={-500 + i * 420 + 160} y={y} s={1.1 + (i % 3) * 0.15} seed={40 + i} leaf={tod === 'night' ? '#1a4a4a' : '#2a6e4a'} />
			))}
			{Array.from({length: 8}, (_, i) => (
				<House key={i} x={-600 + i * 420} y={y} w={300 + (i % 3) * 30} h={150 + (i % 2) * 30} c={cols[i % cols.length]} roof={roofs[i % roofs.length]} seed={i * 7} lit={lit} chimney={i % 2 === 0} />
			))}
		</>
	);
};

// ---------- framing B: looking along the beach toward the sea and the Glenelg jetty ----------
export const HORIZON = 470;
export const SeaSet: React.FC<{tod: Tod}> = ({tod}) => {
	const night = tod === 'night';
	const sea = night ? '#1a2a6a' : tod === 'dusk' ? '#6a6ab8' : tod === 'dawn' ? '#7a8ad0' : '#3a8ac8';
	const sand = night ? '#8a7a8a' : tod === 'dusk' ? '#e8b080' : '#f0d4a0';
	return (
		<g>
			<Waves y0={HORIZON} y1={680} c={sea} />
			<Swash y={680} sand={sand} />
			<rect x={-800} y={720} width={3600} height={900} fill={sand} />
			<rect x={-800} y={720} width={3600} height={40} fill={tone(sand, 0.88)} />
			{Array.from({length: 6}, (_, i) => (
				<path key={i} d={`M ${-700 + i * 600} ${820 + (i % 3) * 80} q 150 -22 300 0 t 300 0`} stroke={tone(sand, 0.9)} strokeWidth={5} fill="none" />
			))}
			<Shells x0={-400} x1={2400} y0={760} y1={1040} seed={7} />
		</g>
	);
};

// The jetty on the horizon (Glenelg) + a slow ship; put in `far`
export const Jetty: React.FC<{tod: Tod}> = ({tod}) => {
	const f = useCurrentFrame();
	const c = tod === 'night' ? '#2a2a4a' : '#6a4a5a';
	return (
		<>
			<Obj r={3} dropO={0}>
				<Cut pts={rect(1200, HORIZON - 30, 900, 10, 1)} fill={c} />
				{Array.from({length: 22}, (_, i) => (
					<Cut key={i} pts={rect(1210 + i * 40, HORIZON - 22, 5, 26, i)} fill={c} />
				))}
				<Cut pts={rect(2010, HORIZON - 90, 90, 64, 3)} fill={c} />
				<Cut pts={[[2000, HORIZON - 88], [2055, HORIZON - 120], [2110, HORIZON - 88]]} fill={c} />
			</Obj>
			<Obj r={3} dropO={0}>
				<g transform={`translate(${200 + f * 0.25} ${HORIZON - 6})`}>
					<Cut pts={[[-90, 0], [90, 0], [70, -22], [-80, -22]]} fill={c} />
					<Cut pts={rect(-30, -60, 50, 40, 2)} fill={c} />
					<Cut pts={rect(-10, -90, 14, 32, 3)} fill={c} />
					{tod === 'night' && <circle cx={60} cy={-30} r={4} fill="#ffd86a" />}
				</g>
			</Obj>
		</>
	);
};

// End of the seawall seen from the side at the left of the sea framing (the man sits at its foot)
export const WallEnd: React.FC<{tod: Tod; lampOn?: boolean}> = ({tod, lampOn}) => {
	const stone = tod === 'night' ? '#7a7088' : tod === 'dusk' ? '#c89a7a' : '#d8c09a';
	return (
		<Obj r={6} dropO={0.3}>
			<Cut pts={[[-200, 360], [260, 420], [300, 820], [-200, 860]]} fill={stone} />
			{Array.from({length: 9}, (_, r) => (
				<Cut key={r} pts={[[-200, 380 + r * 52], [270, 436 + r * 44], [272, 440 + r * 44], [-200, 384 + r * 52]]} fill={tone(stone, 0.85)} />
			))}
			<Cut pts={[[260, 420], [300, 410], [330, 800], [300, 820]]} fill={tone(stone, 0.75)} />
			<Cut pts={[[-200, 350], [300, 410], [300, 420], [-200, 362]]} fill={tone(stone, 1.15)} />
			{[[-120, 320], [80, 344], [240, 364]].map(([x, y], i) => (
				<Cut key={i} pts={rect(x, y - 80, 8, 80, i)} fill="#e8e2d4" />
			))}
			<Cut pts={[[-200, 250], [250, 290], [250, 298], [-200, 258]]} fill="#e8e2d4" />
			<g transform="translate(60 330)">
				<LampPost x={0} y={0} on={lampOn} s={0.9} />
			</g>
		</Obj>
	);
};

export const SeaLife: React.FC<{tod: Tod; gulls?: number}> = ({tod, gulls = 3}) => (
	<>
		{tod !== 'night' && (
			<>
				<Cloud x={-300} y={160} s={0.9} seed={1} speed={0.35} c={tod === 'dusk' ? '#ffd0b0' : '#fff8ec'} />
				<Cloud x={900} y={110} s={0.7} seed={2} speed={0.25} c={tod === 'dusk' ? '#ffc8a8' : '#fff8ec'} />
				<Bird x={700} y={250} s={0.6} seed={3} />
				<Bird x={800} y={210} s={0.45} seed={4} />
			</>
		)}
		{Array.from({length: gulls}, (_, i) => (
			<Obj key={i} r={3} dropO={0.2}>
				<Gull x={500 + i * 520} y={1000 + (i % 2) * 30} s={0.9} facing={i % 2 ? 1 : -1} seed={i} dark={tod === 'night' ? 0.6 : 1} />
			</Obj>
		))}
	</>
);
