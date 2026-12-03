import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip} from './paper';
import {Obj} from './obj';
import {Halo} from './light';
import {nz, tone} from './toon';
import {Piece, PieceKind} from './chess';
import {SANS} from './fonts';
import {PAL} from './world';

// ---------- tournament hall ----------
export const HallBack: React.FC<{floor: number; title?: string; sub?: string; seed?: number}> = ({floor, title = 'CANDIDATES', sub = '2024', seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<g>
			<rect x={-900} y={-900} width={2900} height={floor + 900} fill="#17507a" />
			{Array.from({length: 30}, (_, i) => (
				<rect key={i} x={-900 + i * 100} y={-900} width={44} height={floor + 900} fill="#1b5c8a" />
			))}
			{/* wainscot */}
			<Cut pts={rect(-900, floor - 300, 2900, 320, seed)} fill="#7a3a26" />
			{Array.from({length: 16}, (_, i) => (
				<Cut key={i} pts={rect(-880 + i * 180, floor - 266, 140, 220, seed + i)} fill="#6a3020" />
			))}
			<Cut pts={rect(-900, floor - 316, 2900, 22, seed + 40)} fill="#b8662f" />
			{/* big event backdrop panel */}
			<Cut pts={rect(130, floor - 1060, 820, 560, seed + 41)} fill="#0f2f58" />
			<Cut pts={rect(150, floor - 1040, 780, 520, seed + 42)} fill="#163d70" />
			{Array.from({length: 6}, (_, i) => (
				<Cut key={i} pts={ngon(250 + i * 116, floor - 900 + Math.sin(i * 2) * 18, 30, 30, 8, seed + i)} fill={i % 2 ? '#1f4a84' : '#21508c'} />
			))}
			<Label x={540} y={floor - 760} text={title} size={92} font={SANS} weight={700} color={PAL.gold} spacing={4} />
			<Label x={540} y={floor - 640} text={sub} size={72} font={SANS} weight={700} color={PAL.cream} spacing={10} />
			{/* tall windows with night sky + slow moving clouds */}
			{[-560, 1300].map((wx, i) => (
				<g key={i}>
					<Cut pts={rect(wx, floor - 1150, 260, 700, seed + 60 + i)} fill="#f2e4c8" />
					<rect x={wx + 16} y={floor - 1134} width={228} height={668} fill="#22307a" />
					<Cut pts={ngon(wx + 60 + ((f * 0.4) % 200), floor - 1000, 50, 20, 9, i)} fill="#3a4a96" />
					<rect x={wx + 124} y={floor - 1134} width={12} height={668} fill="#f2e4c8" />
				</g>
			))}
		</g>
	);
};

export const HallFloor: React.FC<{floor: number}> = ({floor}) => (
	<g>
		<rect x={-900} y={floor} width={2900} height={1400} fill="#c96a2c" />
		{Array.from({length: 7}, (_, r) => {
			const y0 = floor + (r * r * 14 + r * 40);
			const y1 = floor + ((r + 1) * (r + 1) * 14 + (r + 1) * 40);
			return Array.from({length: 22}, (_, i) =>
				(i + r) % 2 ? null : (
					<polygon
						key={`${r}_${i}`}
						points={[
							[540 + (i - 11) * (110 + r * 22), y0],
							[540 + (i - 10) * (110 + r * 22), y0],
							[540 + (i - 10) * (110 + (r + 1) * 22), y1],
							[540 + (i - 11) * (110 + (r + 1) * 22), y1],
						]
							.map((p) => p.join(','))
							.join(' ')}
						fill="#a8531f"
					/>
				),
			);
		})}
		<rect x={-900} y={floor} width={2900} height={12} fill="#7a3a1a" />
	</g>
);

// Hanging pendant lamp; the cone of light is added by the scene's Lighting (x, y+60)
export const Pendant: React.FC<{x: number; y: number; c?: string; seed?: number}> = ({x, y, c = '#f2b632', seed = 0}) => {
	const f = useCurrentFrame();
	const sw = nz(f / 50, seed) * 1.2;
	return (
		<Obj r={4} dropO={0.15}>
			<g transform={`rotate(${sw} ${x} ${y - 400})`}>
				<Cut pts={strip([x, y - 1200], [x, y], 4, 4)} fill="#2a2440" />
				<Cut pts={[[x - 26, y - 6], [x + 26, y - 6], [x + 70, y + 54], [x - 70, y + 54]]} fill={c} />
				<Cut pts={[[x - 22, y], [x - 8, y], [x - 30, y + 52], [x - 56, y + 52]]} fill={tone(c, 1.3)} />
				<Cut pts={[[x - 60, y + 50], [x + 60, y + 50], [x + 56, y + 60], [x - 56, y + 60]]} fill="#fff6d0" />
				<Halo x={x} y={y + 60} r={90} c="#ffe9a8" o={0.55} />
			</g>
		</Obj>
	);
};

// Tournament table seen from the 3/4 front: tablecloth skirt, board on top with standing pieces
export const TOP = 1150; // table top y (with FLOOR 1420)
export type BoardPos = {k: PieceKind; c: number; r: number; w: boolean}[];
export const START: BoardPos = [
	...(['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'] as PieceKind[]).flatMap((k, c) => [
		{k, c, r: 0, w: true},
		{k, c, r: 7, w: false},
	]),
	...Array.from({length: 8}, (_, c) => [
		{k: 'P' as PieceKind, c, r: 1, w: true},
		{k: 'P' as PieceKind, c, r: 6, w: false},
	]).flat(),
];
// a middlegame-ish locked position for the last round shots
export const LOCKED: BoardPos = [
	{k: 'K', c: 6, r: 0, w: true}, {k: 'R', c: 5, r: 0, w: true}, {k: 'Q', c: 3, r: 1, w: true}, {k: 'N', c: 2, r: 2, w: true}, {k: 'B', c: 4, r: 1, w: true},
	{k: 'P', c: 0, r: 2, w: true}, {k: 'P', c: 1, r: 1, w: true}, {k: 'P', c: 3, r: 3, w: true}, {k: 'P', c: 4, r: 2, w: true}, {k: 'P', c: 5, r: 1, w: true}, {k: 'P', c: 6, r: 1, w: true}, {k: 'P', c: 7, r: 1, w: true},
	{k: 'K', c: 6, r: 7, w: false}, {k: 'R', c: 4, r: 7, w: false}, {k: 'Q', c: 3, r: 6, w: false}, {k: 'N', c: 5, r: 5, w: false}, {k: 'B', c: 2, r: 6, w: false},
	{k: 'P', c: 0, r: 5, w: false}, {k: 'P', c: 1, r: 6, w: false}, {k: 'P', c: 2, r: 4, w: false}, {k: 'P', c: 3, r: 4, w: false}, {k: 'P', c: 4, r: 5, w: false}, {k: 'P', c: 5, r: 6, w: false}, {k: 'P', c: 6, r: 6, w: false}, {k: 'P', c: 7, r: 5, w: false},
];

// board on the table: a=white side on the LEFT (players sit at the ends). Files run into depth.
export const TableBoard: React.FC<{cx: number; y: number; w?: number; pos: BoardPos; lift?: {i: number; dx: number; dy: number}; seed?: number}> = ({cx, y, w = 300, pos, lift, seed = 0}) => {
	const depth = w * 0.34;
	// rank r goes left->right, file c goes back->front
	const P = (r: number, c: number): Pt => {
		const t = c / 8;
		const sc = 0.86 + 0.14 * t;
		return [cx + (r / 8 - 0.5) * w * sc, y - depth + depth * t];
	};
	const sq: React.ReactNode[] = [];
	for (let r = 0; r < 8; r++)
		for (let c = 0; c < 8; c++)
			if ((r + c) % 2 === 0) sq.push(<polygon key={`${r}${c}`} points={[P(r, c), P(r + 1, c), P(r + 1, c + 1), P(r, c + 1)].map((p) => p.join(',')).join(' ')} fill="#9a5a34" />);
	const sorted = pos.map((p, i) => ({...p, i})).sort((a, b) => a.c - b.c);
	return (
		<>
			<Obj r={4} dropO={0.25}>
				<Cut pts={[P(-0.4, -0.4), P(8.4, -0.4), P(8.4, 8.4), [P(8.4, 8.4)[0], P(8.4, 8.4)[1] + 14], [P(-0.4, 8.4)[0], P(-0.4, 8.4)[1] + 14], P(-0.4, 8.4)]} fill="#5a3020" seed={seed} />
				<polygon points={[P(0, 0), P(8, 0), P(8, 8), P(0, 8)].map((p) => p.join(',')).join(' ')} fill="#f0dcb4" />
				{sq}
			</Obj>
			{sorted.map((p) => {
				const [x, yy] = P(p.r + 0.5, p.c + 0.5);
				const l = lift && lift.i === p.i ? lift : null;
				const h = (p.k === 'P' ? 26 : 38) * (0.88 + 0.12 * ((p.c + 0.5) / 8));
				return (
					<Obj key={p.i} r={3} dropO={0.3} drop={[3, 3]}>
						<Piece kind={p.k} x={x + (l ? l.dx : 0)} y={yy + 3 + (l ? l.dy : 0)} h={h} white={p.w} seed={seed + p.i} facing={p.w ? 1 : -1} />
					</Obj>
				);
			})}
		</>
	);
};

// Table: cloth top + front skirt with event logo; legs hidden by the skirt
export const TourTable: React.FC<{x0: number; x1: number; top?: number; floor: number; seed?: number}> = ({x0, x1, top = TOP, floor, seed = 0}) => (
	<Obj r={6} dropO={0.3} cast={{floor, sx: -0.3, sy: 0.12, o: 0.3}}>
		<Cut pts={[[x0 + 30, top - 70], [x1 - 30, top - 70], [x1, top], [x0, top]]} fill="#e9e1cc" seed={seed} />
		<Cut pts={rect(x0, top, x1 - x0, floor - top - 30, seed + 1)} fill="#1d3f7a" />
		<Cut pts={rect(x0, top, x1 - x0, 26, seed + 2)} fill="#e9e1cc" />
		<Cut pts={rect(x0 + 18, top + 26, 30, floor - top - 56, seed + 3)} fill="#183668" />
		<Cut pts={rect(x1 - 48, top + 26, 30, floor - top - 56, seed + 4)} fill="#14305e" />
		<Cut pts={rect(x0 + 10, floor - 34, 36, 34, seed + 5)} fill="#2a2440" />
		<Cut pts={rect(x1 - 46, floor - 34, 36, 34, seed + 6)} fill="#2a2440" />
		<Label x={(x0 + x1) / 2} y={top + 130} text="CANDIDATES" size={44} font={SANS} weight={700} color={PAL.gold} spacing={3} />
		<Cut pts={strip([(x0 + x1) / 2 - 120, top + 150], [(x0 + x1) / 2 + 120, top + 150], 4, 4)} fill={PAL.gold} />
	</Obj>
);

// Wooden tournament chair, side view; seat top at floor - 132*s; back on the far side (facing = where the sitter looks)
export const SEAT_H = 132;
export const TourChair: React.FC<{x: number; floor: number; s?: number; facing?: 1 | -1; c?: string}> = ({x, floor, s = 1, facing = 1, c = '#8a3a2a'}) => (
	<Obj r={5} dropO={0.25} cast={{floor, sx: -0.3, sy: 0.12, o: 0.3}}>
		<g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`}>
			<Cut pts={rect(-58, -SEAT_H, 14, SEAT_H, 1)} fill={tone(c, 0.7)} />
			<Cut pts={rect(44, -SEAT_H, 14, SEAT_H, 2)} fill={tone(c, 0.8)} />
			<Cut pts={rect(-66, -SEAT_H - 18, 134, 26, 3)} fill={c} />
			<Cut pts={rect(-66, -SEAT_H - 18, 134, 8, 4)} fill={tone(c, 1.3)} />
			<Cut pts={[[-68, -SEAT_H - 14], [-52, -SEAT_H - 14], [-62, -SEAT_H - 300], [-82, -SEAT_H - 296]]} fill={tone(c, 0.85)} />
			<Cut pts={[[-84, -SEAT_H - 296], [-60, -SEAT_H - 300], [-56, -SEAT_H - 170], [-74, -SEAT_H - 166]]} fill="#b03a3a" />
		</g>
	</Obj>
);

export const NamePlate: React.FC<{x: number; y: number; name: string; flag?: 'usa' | 'ind' | 'nor'}> = ({x, y, name, flag}) => (
	<Obj r={4} dropO={0.3}>
		<Cut pts={[[x - 70, y], [x + 70, y], [x + 62, y - 44], [x - 62, y - 44]]} fill={PAL.cream} />
		<Label x={x + (flag ? 16 : 0)} y={y - 12} text={name} size={24} font={SANS} weight={700} color={PAL.ink} />
		{flag && <MiniFlag x={x - 52} y={y - 34} kind={flag} />}
	</Obj>
);

export const MiniFlag: React.FC<{x: number; y: number; kind: 'usa' | 'ind' | 'nor'; w?: number}> = ({x, y, kind, w = 30}) => {
	const h = w * 0.66;
	if (kind === 'usa')
		return (
			<g>
				{Array.from({length: 5}, (_, i) => (
					<rect key={i} x={x} y={y + (i * h) / 5} width={w} height={h / 5} fill={i % 2 ? '#fff' : '#c8303a'} />
				))}
				<rect x={x} y={y} width={w * 0.42} height={h * 0.55} fill="#2a3a8a" />
			</g>
		);
	if (kind === 'ind')
		return (
			<g>
				<rect x={x} y={y} width={w} height={h / 3} fill="#f08a2a" />
				<rect x={x} y={y + h / 3} width={w} height={h / 3} fill="#fff" />
				<rect x={x} y={y + (2 * h) / 3} width={w} height={h / 3} fill="#2a8a3a" />
				<circle cx={x + w / 2} cy={y + h / 2} r={h / 8} fill="#2a3a8a" />
			</g>
		);
	return (
		<g>
			<rect x={x} y={y} width={w} height={h} fill="#c8303a" />
			<rect x={x + w * 0.28} y={y} width={w * 0.16} height={h} fill="#fff" />
			<rect x={x} y={y + h * 0.42} width={w} height={h * 0.16} fill="#fff" />
			<rect x={x + w * 0.32} y={y} width={w * 0.08} height={h} fill="#2a3a8a" />
			<rect x={x} y={y + h * 0.46} width={w} height={h * 0.08} fill="#2a3a8a" />
		</g>
	);
};

export const Clock: React.FC<{x: number; y: number; s?: number; press?: number; tl?: number; tr?: number}> = ({x, y, s = 1, press = 0, tl = 0, tr = 0}) => (
	<Obj r={4} dropO={0.3}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={rect(-36, -66 + (press < 0 ? 6 : 0), 22, 12, 1)} fill={PAL.red} />
			<Cut pts={rect(14, -66 + (press > 0 ? 6 : 0), 22, 12, 2)} fill={PAL.red} />
			<Cut pts={[[-64, -56], [64, -56], [70, 0], [-70, 0]]} fill="#6b3a24" />
			<Cut pts={[[-64, -56], [-40, -56], [-46, 0], [-70, 0]]} fill="#8a4a2c" />
			{[-30, 30].map((cx, i) => {
				const a = (i ? tr : tl) * Math.PI * 2;
				return (
					<g key={i}>
						<Cut pts={ngon(cx, -28, 21, 21, 12, i)} fill={PAL.cream} />
						<Cut pts={strip([cx, -28], [cx + Math.sin(a) * 15, -28 - Math.cos(a) * 15], 3, 2)} fill={PAL.ink} />
					</g>
				);
			})}
		</g>
	</Obj>
);

// Photographer behind the rope: camera body + flash that fires at irregular moments
export const flashAt = (f: number, seed: number) => {
	const L = 37;
	const w = Math.floor((f + seed * 13) / L);
	const at = Math.floor((rnd(w, seed, 1) * 0.5 + 0.5) * (L - 6));
	const t = (f + seed * 13) % L;
	return rnd(w, seed, 2) > 0.1 && t >= at && t < at + 3 ? 1 - (t - at) / 3 : 0;
};

export const Rope: React.FC<{x0: number; x1: number; floor: number; posts?: number}> = ({x0, x1, floor, posts = 4}) => {
	const f = useCurrentFrame();
	const xs = Array.from({length: posts}, (_, i) => x0 + (i * (x1 - x0)) / (posts - 1));
	return (
		<Obj r={4} dropO={0.25}>
			{xs.slice(1).map((x, i) => {
				const a = xs[i];
				const sag = 40 + nz(f / 30, i) * 3;
				const pts: Pt[] = Array.from({length: 9}, (_, j) => {
					const t = j / 8;
					return [a + (x - a) * t, floor - 150 + Math.sin(t * Math.PI) * sag];
				});
				return <Cut key={i} pts={[...pts, ...pts.slice().reverse().map(([px, py]) => [px, py + 9] as Pt)]} fill="#b0303a" />;
			})}
			{xs.map((x, i) => (
				<g key={i}>
					<Cut pts={rect(x - 7, floor - 160, 14, 160, i)} fill="#e0b040" />
					<Cut pts={ngon(x, floor - 164, 12, 12, 8, i)} fill="#f6d060" />
					<Cut pts={[[x - 30, floor], [x + 30, floor], [x + 20, floor - 12], [x - 20, floor - 12]]} fill="#c09030" />
				</g>
			))}
		</Obj>
	);
};

// ---------- podium ----------
export const PodiumBlock: React.FC<{x: number; w: number; h: number; n: string; floor: number; c?: string; seed?: number}> = ({x, w, h, n, floor, c = PAL.gold, seed = 0}) => (
	<Obj r={7} dropO={0.3}>
		<Cut pts={[[x - w / 2 + 16, floor - h - 30], [x + w / 2 - 16, floor - h - 30], [x + w / 2, floor - h], [x - w / 2, floor - h]]} fill={tone(c, 1.2)} seed={seed} />
		<Cut pts={rect(x - w / 2, floor - h, w, h, seed + 1)} fill={c} />
		<Cut pts={rect(x + w / 2 - 34, floor - h, 34, h, seed + 2)} fill={tone(c, 0.8)} />
		<Label x={x - 10} y={floor - h / 2 + 50} text={n} size={140} font={SANS} weight={700} color={tone(c, 0.55)} />
	</Obj>
);

// Big trophy (hold in hand: drawn with origin at the grip)
export const Cup: React.FC<{s?: number; c?: string; shine?: number}> = ({s = 1, c = PAL.gold, shine = 0}) => (
	<g transform={`scale(${s})`}>
		<Cut pts={[[-46, 30], [46, 30], [40, 14], [-40, 14]]} fill="#5a3a2a" />
		<Cut pts={[[-14, 14], [14, 14], [10, -30], [-10, -30]]} fill={tone(c, 0.85)} />
		<Cut pts={[[-60, -120], [60, -120], [50, -70], [20, -36], [-20, -36], [-50, -70]]} fill={c} />
		<Cut pts={[[-60, -116], [-90, -110], [-90, -80], [-56, -66], [-52, -78], [-78, -88], [-78, -104], [-58, -106]]} fill={c} />
		<Cut pts={[[60, -116], [90, -110], [90, -80], [56, -66], [52, -78], [78, -88], [78, -104], [58, -106]]} fill={tone(c, 0.85)} />
		<Cut pts={[[-44, -112], [-26, -112], [-30, -60], [-42, -72]]} fill={tone(c, 1.45)} />
		{shine > 0 && <Halo x={-30} y={-100} r={60 * shine} c="#fff6c0" o={0.8} />}
	</g>
);

// Calendar pad: page flips (p 0..1) from `from` to `to`
export const Calendar: React.FC<{x: number; y: number; from: string; to: string; p: number; month?: string; s?: number}> = ({x, y, from, to, p, month, s = 1}) => {
	const a = Math.min(1, Math.max(0, p));
	const sy = Math.cos(a * Math.PI);
	return (
		<Obj r={5} dropO={0.3}>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<Cut pts={rect(-110, -20, 220, 220, 1)} fill={PAL.cream} />
				<Cut pts={rect(-110, -20, 220, 50, 2)} fill={PAL.red} />
				{month && <Label x={0} y={20} text={month} size={34} font={SANS} weight={700} color={PAL.cream} />}
				<Label x={0} y={150} text={to} size={84} font={SANS} weight={700} color={PAL.ink} />
				{a < 1 && (
					<g transform={`translate(0 30) scale(1 ${sy}) translate(0 -30)`}>
						<Cut pts={rect(-110, 30, 220, 170, 3)} fill={sy > 0 ? PAL.cream : '#e8dcc0'} />
						{sy > 0 && <Label x={0} y={150} text={from} size={84} font={SANS} weight={700} color={PAL.ink} />}
					</g>
				)}
				{[-60, 0, 60].map((rx, i) => (
					<Cut key={i} pts={rect(rx - 6, -34, 12, 28, i)} fill="#8a86a0" />
				))}
			</g>
		</Obj>
	);
};

// Lightning bolt icon
export const Bolt: React.FC<{x: number; y: number; s?: number; c?: string; rot?: number}> = ({x, y, s = 1, c = PAL.gold, rot = 0}) => (
	<Obj r={4} dropO={0.25}>
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
			<Cut pts={[[8, -60], [-30, 8], [-4, 8], [-14, 60], [30, -12], [4, -12], [18, -60]]} fill={c} />
			<Cut pts={[[8, -60], [-6, -24], [2, -24], [18, -60]]} fill={tone(c, 1.4)} />
		</g>
	</Obj>
);

// Monitor seen in 3/4 from the side; children are drawn on the screen (screen rect given)
export const Monitor: React.FC<{x: number; y: number; w?: number; h?: number; children?: React.ReactNode}> = ({x, y, w = 340, h = 210, children}) => (
	<Obj r={5} dropO={0.3}>
		<Cut pts={[[x - 60, y], [x + 60, y], [x + 50, y - 14], [x - 50, y - 14]]} fill="#2a2440" />
		<Cut pts={strip([x, y - 10], [x, y - 70], 22, 22)} fill="#3a3456" />
		<Cut pts={rect(x - w / 2 - 14, y - 70 - h - 14, w + 28, h + 28, 3)} fill="#211c36" />
		<rect x={x - w / 2} y={y - 70 - h} width={w} height={h} fill="#14204a" />
		<svg x={x - w / 2} y={y - 70 - h} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
			{children}
		</svg>
	</Obj>
);

// Microphone on a boom arm
export const Mic: React.FC<{x: number; y: number; to: Pt}> = ({x, y, to}) => (
	<Obj r={4} dropO={0.25}>
		<Cut pts={rect(x - 14, y - 30, 28, 30, 1)} fill="#2a2440" />
		<Cut pts={strip([x, y - 20], [x - 40, y - 200], 10, 10)} fill="#3a3456" />
		<Cut pts={strip([x - 40, y - 200], to, 9, 9)} fill="#3a3456" />
		<g transform={`translate(${to[0]} ${to[1]}) rotate(-20)`}>
			<Cut pts={rect(-22, -40, 44, 74, 2, 2)} fill="#3a3456" />
			<Cut pts={rect(-18, -36, 36, 40, 3, 2)} fill="#8a86a0" />
			{Array.from({length: 4}, (_, i) => (
				<rect key={i} x={-16} y={-30 + i * 9} width={32} height={3} fill="#5a5676" />
			))}
		</g>
	</Obj>
);

// LED strip along a wall edge (its colour light is done by Lighting)
export const Led: React.FC<{x0: number; x1: number; y: number; c: string}> = ({x0, x1, y, c}) => (
	<Obj r={3} dropO={0}>
		<Cut pts={rect(x0, y - 6, x1 - x0, 12, 1)} fill={c} />
		<rect x={x0} y={y - 2} width={x1 - x0} height={4} fill="#fff" opacity={0.7} />
	</Obj>
);

// Thought cloud: puffs + trailing dots; children drawn inside (clipped)
export const Thought: React.FC<{x: number; y: number; w: number; h: number; tx: number; ty: number; p: number; seed?: number; children?: React.ReactNode}> = ({x, y, w, h, tx, ty, p, seed = 0, children}) => {
	if (p <= 0) return null;
	const cx = x + w / 2;
	const cy = y + h / 2;
	const id = `th${seed}`;
	const sc = 0.5 + 0.5 * Math.min(1, p) + Math.sin(Math.min(1, p) * Math.PI) * 0.08;
	const puffs: Pt[] = Array.from({length: 14}, (_, i) => {
		const a = (i / 14) * Math.PI * 2;
		return [cx + Math.cos(a) * w * 0.5, cy + Math.sin(a) * h * 0.5];
	});
	return (
		<Obj r={7} dropO={0.3}>
			{[0.35, 0.6, 0.8].map((t, i) =>
				p > t * 0.5 ? <Cut key={i} pts={ngon(tx + (cx - tx) * t * 0.55, ty + (cy - ty) * t * 0.55, 12 + i * 8, 10 + i * 7, 9, seed + i)} fill={PAL.cream} /> : null,
			)}
			<g transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
				{puffs.map(([px, py], i) => (
					<Cut key={i} pts={ngon(px, py, 70, 60, 10, seed + i)} fill={PAL.cream} />
				))}
				<Cut pts={ngon(cx, cy, w * 0.52, h * 0.52, 18, seed)} fill={PAL.cream} />
				<defs>
					<clipPath id={id}>
						<ellipse cx={cx} cy={cy} rx={w * 0.5} ry={h * 0.48} />
					</clipPath>
				</defs>
				<g clipPath={`url(#${id})`}>{children}</g>
			</g>
		</Obj>
	);
};
