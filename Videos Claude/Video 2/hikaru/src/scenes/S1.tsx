import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Lighting, Light} from '../kit/light';
import {LOOKS, Pose, Toon, nz, seated, tone, walkPose} from '../kit/toon';
import {Confetti, Crowd, Curtain, PAL, Plaque, Rising, SpotCan, Truss, Banner} from '../kit/world';
import {Clock, Cup, HallBack, HallFloor, LOCKED, MiniFlag, NamePlate, Pendant, PodiumBlock, SEAT_H, TableBoard, Thought, TourChair, TourTable, flashAt} from '../kit/sets2';
import {Piece} from '../kit/chess';
import {SANS} from '../kit/fonts';
import {TopHand} from '../kit/motion';
import {S, World, hops, lerp, mixPose, pop, prog} from './common';

const HK = LOOKS.hikaru;
const GK = LOOKS.gukesh;
const deg = (dx: number, dy: number) => (Math.atan2(dx, dy) * 180) / Math.PI;

// ---------- the crown on its pedestal (shared by H01 / H08) ----------
export const CrownObj: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 1}) => {
	const f = useCurrentFrame();
	const bob = nz(f / 24, 3) * 6;
	return (
		<Obj r={6} dropO={0.3}>
			<g transform={`translate(${x} ${y + bob}) scale(${s}) rotate(${nz(f / 40, 5) * 3})`}>
				<Cut pts={[[-70, 0], [70, 0], [80, -70], [40, -30], [0, -90], [-40, -30], [-80, -70]]} fill={PAL.gold} />
				<Cut pts={[[-70, 0], [-30, 0], [-50, -40], [-80, -70]]} fill={tone(PAL.gold, 1.4)} />
				<Cut pts={rect(-72, -8, 144, 18, 2)} fill={tone(PAL.gold, 0.8)} />
				{[-40, 0, 40].map((gx, i) => (
					<Cut key={i} pts={ngon(gx, 1, 8, 7, 6, i)} fill={i === 1 ? PAL.red : PAL.blue} />
				))}
				{[-80, 0, 80].map((gx, i) => (
					<Cut key={i} pts={ngon(gx, i === 1 ? -92 : -72, 9, 9, 7, i)} fill={tone(PAL.gold, 1.2)} />
				))}
				<Halo x={0} y={-40} r={150 * glow} c="#fff0b0" o={0.5} />
			</g>
		</Obj>
	);
};

// Twinkles: each star has its own lifetime
const Twinkles: React.FC<{x: number; y: number; r: number; n?: number; seed?: number}> = ({x, y, r, n = 9, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const per = 26 + Math.abs(rnd(seed, i)) * 30;
				const t = ((f + Math.abs(rnd(seed, i, 2)) * per) % per) / per;
				const a = rnd(seed, i, 3) * Math.PI;
				const sc = Math.sin(t * Math.PI);
				const px = x + Math.cos(a) * r * (0.4 + Math.abs(rnd(seed, i, 4)) * 0.6);
				const py = y + Math.sin(a) * r * 0.7;
				return <polygon key={i} points={`${px},${py - 18 * sc} ${px + 5 * sc},${py} ${px},${py + 18 * sc} ${px - 5 * sc},${py}`} fill="#fff6c8" />;
			})}
		</>
	);
};

// ======================= H01 =======================
// 2024: one game away from the title. Climbs the steps; the last one before the crown is missing.
export const H01: React.FC<S> = () => {
	const f = useCurrentFrame();
	const FL = 1500;
	const SW = 210;
	const SH = 150;
	const X0 = 360;
	const top = (i: number): Pt => [X0 + i * SW + SW / 2, FL - (i + 1) * SH];
	let hx: number;
	let hy: number;
	let pose: Pose;
	if (f < 34) {
		hx = lerp(110, 250, f / 34);
		hy = FL;
		pose = walkPose(f / 17 + 0.25, 0.9, 1);
	} else {
		const h = hops(f, [250, FL], [
			{t: 40, to: top(0)},
			{t: 68, to: top(1), h: 120},
			{t: 95, to: top(2), h: 130},
			{t: 122, to: top(3), h: 125},
		]);
		hx = h.x;
		hy = h.y;
		pose = h.pose;
	}
	const reach = prog(f, 166, 186);
	if (f > 146) pose = mixPose(pose, {armN: [8, 14], armF: [-4, 10], tilt: -10, eye: [0.7, -1]}, prog(f, 146, 160));
	if (f > 166) pose = mixPose(pose, {armF: [138, 6], armN: [6, 20], tilt: -12, lean: -4, eye: [0.8, -1], handF: 'open'}, reach);
	const cam = useCam([
		[0, -110, 190, 1.05],
		[40, -80, 170, 1.05],
		[150, 430, -160, 1.0],
		[205, 720, -230, 0.96],
	]);
	const crownX = 1615;
	const crownY = 400;
	const signY = lerp(-500, 520, pop(f, 112, 18));
	const spot: Light = {k: 'cone', x: 300, y: -90, dir: deg(hx - 300, hy - 260 + 90), spread: 16, len: 1900, c: '#ffe2a0', dust: true};
	const crownSpot: Light = {k: 'cone', x: 1620, y: -120, dir: -2, spread: 20, len: 900, c: '#fff0b0', dust: true};
	return (
		<World
			cam={cam}
			bg="#101a52"
			under={
				<>
					<rect x={-900} y={-900} width={3400} height={FL + 900} fill="#152262" />
					{Array.from({length: 26}, (_, i) => (
						<rect key={i} x={-900 + i * 130} y={-900} width={60} height={FL + 900} fill="#18276c" />
					))}
					{[-120, 2000].map((cx, i) => (
						<Curtain key={i} x={cx - 260} y={-900} w={520} h={FL + 900} c="#9a2238" seed={i * 10} />
					))}
					<rect x={-900} y={FL} width={3400} height={1200} fill="#2a1d5a" />
					{Array.from({length: 30}, (_, i) => (
						<rect key={i} x={-900 + i * 120} y={FL} width={60} height={1200} fill="#30226a" />
					))}
				</>
			}
			fg={<Crowd x0={-700} x1={2500} y={2020} rows={2} s={1.1} seed={11} hype={0.25} dim={0.55} phones={false} />}
			light={
				<Lighting
					id="h01"
					ambient={0.5}
					lights={[spot, crownSpot, {k: 'pt', x: crownX, y: crownY, r: 260, c: '#ffd870', p: 0.8 + nz(f / 9, 2) * 0.1}]}
				/>
			}
		>
			<Truss x0={-300} x1={2200} y={-60} />
			<SpotCan x={300} y={-60} a={spot.k === 'cone' ? spot.dir ?? 0 : 0} />
			<SpotCan x={1620} y={-60} a={-2} />
			<SpotCan x={900} y={-60} a={nz(f / 30, 4) * 14} />
			{/* the year card, hung from two strings */}
			<g transform={`translate(0 ${lerp(-700, 0, pop(f, 7, 16))}) rotate(${nz(f / 22, 1) * 3} 430 360)`}>
				<Obj r={3} dropO={0}>
					<Cut pts={strip([330, 360], [350, 580], 4, 4)} fill="#d9d2c0" />
					<Cut pts={strip([530, 360], [510, 580], 4, 4)} fill="#d9d2c0" />
				</Obj>
				<Plaque x={430} y={660} text="2024" w={380} h={190} size={150} c={PAL.gold} ink={PAL.ink} r={8} />
			</g>
			{/* steps: each a solid block, top face visible (camera slightly above) */}
			{[0, 1, 2, 3, 5].map((i) => {
				const x = X0 + i * SW;
				const y = FL - (i + 1) * SH;
				const w = i === 5 ? 420 : SW;
				const c = i % 2 ? '#e8902e' : '#f2b13a';
				const icon = (['P', 'N', 'B', 'R', 'Q', 'K'] as const)[i];
				return (
					<Obj key={i} r={7} dropO={0.32}>
						<Cut pts={[[x + 10, y - 22], [x + w - 6, y - 22], [x + w, y], [x, y]]} fill={tone(c, 1.25)} seed={i} />
						<Cut pts={rect(x, y, w, FL - y + 4, i + 10)} fill={c} />
						<Cut pts={rect(x + w - 28, y, 28, FL - y + 4, i + 20)} fill={tone(c, 0.78)} />
						<Cut pts={rect(x, y, w, 14, i + 30)} fill={tone(c, 0.88)} />
						{i < 5 && (
							<g transform={`translate(${x + w / 2 - 10} ${y + 120})`}>
								<Piece kind={icon} x={0} y={0} h={74} white={false} seed={i} />
							</g>
						)}
					</Obj>
				);
			})}
			{/* the missing step: only a dashed outline + hanging sign */}
			<g opacity={0.85}>
				<rect x={X0 + 4 * SW + 8} y={FL - 5 * SH + 8} width={SW - 16} height={5 * SH - 16} fill="none" stroke="#fff4dc" strokeWidth={6} strokeDasharray="22 16" />
			</g>
			<g transform={`rotate(${nz(f / 18, 7) * 5} ${X0 + 4.5 * SW} ${signY - 420})`}>
				<Obj r={4} dropO={0.2}>
					<Cut pts={strip([X0 + 4.5 * SW - 60, signY - 420], [X0 + 4.5 * SW - 60, signY - 60], 4, 4)} fill="#d9d2c0" />
					<Cut pts={strip([X0 + 4.5 * SW + 60, signY - 420], [X0 + 4.5 * SW + 60, signY - 60], 4, 4)} fill="#d9d2c0" />
				</Obj>
				<Plaque x={X0 + 4.5 * SW} y={signY} text="1 PARTIDA" w={250} h={100} size={46} c={PAL.cream} ink={PAL.red} />
			</g>
			{/* pedestal + crown */}
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(crownX - 70, FL - 6 * SH - 130, 140, 130, 1)} fill="#5b3aa8" />
				<Cut pts={rect(crownX - 90, FL - 6 * SH - 150, 180, 26, 2)} fill="#7a52c8" />
				<Cut pts={ngon(crownX, FL - 6 * SH - 160, 90, 26, 12, 3)} fill="#c8303a" />
			</Obj>
			<CrownObj x={crownX} y={crownY + 20} s={1.05} glow={0.9 + nz(f / 11, 1) * 0.15} />
			<Twinkles x={crownX} y={crownY - 40} r={170} seed={4} />
			<Toon x={hx} ground={hy} look={HK} view="q" seed={1} pose={pose} mood={f > 150 ? 'focus' : 'calm'} r={7} cast={{floor: hy, sx: -0.25, sy: 0.1, o: 0.35}} />
		</World>
	);
};

// ======================= tournament table (H02, H03, H05) =======================
const FLOOR = 1420;
type TableProps = {cam: {x: number; y: number; z: number}; hk: Pose; gk: Pose; hkMood?: 'calm' | 'focus' | 'tense' | 'smile' | 'sad'; gkMood?: 'calm' | 'focus' | 'tense' | 'smile' | 'grin'; extra?: React.ReactNode; over?: React.ReactNode; lift?: {i: number; dx: number; dy: number}; standing?: number; clock?: {press: number; tl: number; tr: number}; id: string; arbiterX?: number};
export const TableSet: React.FC<TableProps> = ({cam, hk, gk, hkMood = 'focus', gkMood = 'focus', extra, over, lift, standing = 0, clock, id, arbiterX = 960}) => {
	const f = useCurrentFrame();
	const seatTop = FLOOR - SEAT_H - 14;
	// standing: blend hip from seat to standing height
	const hkX = lerp(205, 270, standing);
	const gkX = lerp(875, 810, standing);
	const hip = () => (standing > 0 ? lerp(seatTop, FLOOR - 225, standing) : seatTop);
	const fl = [0, 1, 2, 3].map((i) => flashAt(f, i + 1));
	return (
		<World
			cam={cam}
			bg="#14305a"
			under={
				<>
					<HallBack floor={FLOOR} />
					<HallFloor floor={FLOOR} />
				</>
			}
			fg={
				<>
					{/* photographers between us and the table: seen from behind */}
					<Toon x={-40} ground={2120} s={1.35} look={{...LOOKS.runner, jacket: '#3a3456', glasses: false}} view="back" seed={41} pose={{armN: [170, -10], armF: [-170, 10]}} r={8} dropO={0.2} />
					<Toon x={1130} ground={2140} s={1.4} look={{...LOOKS.host, jacket: '#2f7a5a', style: 'long'}} view="back" seed={42} pose={{armN: [165, -8], armF: [-168, 12]}} r={8} dropO={0.2} />
				</>
			}
			light={
				<Lighting
					id={id}
					ambient={0.42}
					lights={[
						{k: 'cone', x: 540, y: 360, spread: 44, len: 1000, c: '#ffe6a8', dust: true},
						{k: 'cone', x: 160, y: 520, dir: 8, spread: 40, len: 1000, c: '#a8d0ff', p: 0.5},
						{k: 'cone', x: 920, y: 520, dir: -8, spread: 40, len: 1000, c: '#a8d0ff', p: 0.5},
						...fl.map((v, i): Light => ({k: 'pt', x: i % 2 ? 1060 : 20, y: 1700 + i * 30, r: 700, c: '#ffffff', p: v * 0.9})),
					]}
				/>
			}
		>
			<Pendant x={540} y={300} seed={1} />
			<Pendant x={160} y={470} seed={2} c="#e8902e" />
			<Pendant x={920} y={470} seed={3} c="#e8902e" />
			{/* flags on poles behind each player */}
			{[
				[70, 'usa'],
				[1010, 'ind'],
			].map(([x, k], i) => (
				<Obj key={i} r={4} dropO={0.25}>
					<Cut pts={rect((x as number) - 5, FLOOR - 560, 10, 560, i)} fill="#c9a640" />
					<g transform={`translate(${(x as number) + 5} ${FLOOR - 550}) skewY(${nz(f / 20, i) * 4})`}>
						<MiniFlag x={0} y={0} kind={k as 'usa' | 'ind'} w={120} />
					</g>
				</Obj>
			))}
			{/* arbiter in the back, drifting slowly */}
			<Toon x={arbiterX + nz(f / 90, 3) * 30} ground={FLOOR - 40} s={0.82} look={LOOKS.arbiter} view="q" facing={-1} seed={31} pose={{armN: [10, 60], armF: [-6, 64]}} mood="calm" r={6} />
			<TourChair x={hkX - 10} floor={FLOOR} facing={1} />
			<TourChair x={gkX + 10} floor={FLOOR} facing={-1} />
			<Toon x={hkX} hip={hip()} look={HK} view="q" facing={1} seed={1} pose={hk} mood={hkMood} r={7} />
			<Toon x={gkX} hip={hip()} look={GK} view="q" facing={-1} seed={2} pose={gk} mood={gkMood} r={7} />
			<TourTable x0={330} x1={750} top={1200} floor={FLOOR} />
			<NamePlate x={420} y={1196} name="NAKAMURA" flag="usa" />
			<NamePlate x={660} y={1196} name="GUKESH" flag="ind" />
			<TableBoard cx={540} y={1176} w={250} pos={LOCKED} lift={lift} />
			<Clock x={540} y={1086} s={0.7} press={clock?.press ?? 0} tl={clock?.tl ?? f / 300} tr={clock?.tr ?? 0.4 + f / 500} />
			{extra}
			{over}
		</World>
	);
};

// ======================= H02 =======================
// Last round of the Candidates; across the board, Gukesh.
export const H02: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, -40, 1.0],
		[95, 0, 20, 1.12],
		[140, 70, 40, 1.2],
	]);
	// Hikaru reaches for a piece, then pulls back to think; Gukesh rests chin on hand, then looks up at f108
	const reach = Math.sin(Math.min(1, Math.max(0, (f - 20) / 40)) * Math.PI);
	const hk = seated({lean: 6 + reach * 16, armN: [60 + reach * 25, 40 - reach * 25], armF: [40, 64 + nz(f / 30, 2) * 6], eye: [0.6, 0.6]});
	const lookUp = prog(f, 100, 114);
	const gk = seated({lean: 12 - lookUp * 8, armN: [lerp(150, 50, lookUp), lerp(-130, 50, lookUp)], armF: [36, 60], handN: lookUp > 0.5 ? 'open' : 'fist', eye: [lerp(0.5, 0.2, lookUp), lerp(0.8, -0.2, lookUp)]});
	return (
		<TableSet
			id="h02"
			cam={cam}
			hk={hk}
			gk={gk}
			gkMood={lookUp > 0.5 ? 'calm' : 'focus'}
			lift={f > 34 && f < 58 ? {i: 2, dx: 0, dy: -Math.sin(((f - 34) / 24) * Math.PI) * 16} : undefined}
			over={
				<>
					<g transform={`translate(0 ${lerp(-500, 0, pop(f, 14, 16))})`}>
						<Banner x={290} y={260} w={500} h={150} text="ÚLTIMA RONDA" size={66} c={PAL.red} ink={PAL.cream} seed={2} />
					</g>
				</>
			}
		/>
	);
};

// ======================= H03 =======================
// A win would leave him first on his own: close on Hikaru, the dream inside a thought cloud.
export const H03: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, -170, -40, 1.75],
		[85, -150, -70, 1.85],
	]);
	const th = prog(f, 4, 20);
	const jump = f > 38 ? Math.max(0, Math.sin(((f - 38) / 16) * Math.PI)) * (f < 54 ? 40 : 0) : 0;
	const hk = seated({lean: 4, armN: [40, 90], armF: [30, 80], tilt: -6, eye: [0.8, -0.9]});
	return (
		<TableSet
			id="h03"
			cam={cam}
			hk={hk}
			gk={seated({lean: 10})}
			hkMood="smile"
			arbiterX={1200}
			over={
				<Thought x={330} y={430} w={420} h={330} tx={260} ty={900} p={th} seed={7}>
					<rect x={300} y={400} width={480} height={400} fill="#20307a" />
					{Array.from({length: 8}, (_, i) => (
						<rect key={i} x={300 + i * 60} y={400} width={26} height={400} fill="#243680" />
					))}
					<polygon points="540,380 470,760 610,760" fill="#fff4c0" opacity={0.25} />
					<PodiumBlock x={540} w={150} h={110} n="1" floor={720} />
					<Toon x={540} ground={610 - jump} s={0.34} look={HK} view="front" seed={9} pose={{armN: [-150, 0], armF: [150, 0]}} mood="grin" r={3} dropO={0} />
					<Confetti n={22} from={40} seed={3} area={[340, 740, 760]} />
				</Thought>
			}
		/>
	);
};

// ======================= H04 =======================
// Gukesh gives nothing: top-down board, a locked pawn wall; the white knight finds no square.
export const H04: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 0, 1.0],
		[71, 0, 30, 1.1],
	]);
	const N = 8;
	const SQ = 122;
	const X0 = 540 - (N * SQ) / 2;
	const Y0 = 960 - (N * SQ) / 2 - 40;
	const C = (c: number, r: number): Pt => [X0 + (c + 0.5) * SQ, Y0 + (r + 0.5) * SQ];
	// black pawns: chain on rows 3/4; one gap closed by the hand at f~30
	const pawns: [number, number][] = [[0, 3], [1, 3], [2, 4], [3, 4], [4, 3], [5, 3], [6, 4], [7, 4]];
	const placed = prog(f, 18, 32);
	// knight tries squares; each try bounces back with a red X
	const tries: {t: number; to: [number, number]}[] = [
		{t: 6, to: [3, 3]},
		{t: 28, to: [5, 2]},
		{t: 48, to: [2, 3]},
	];
	const kn: [number, number] = [4, 5];
	let kx = C(...kn)[0];
	let ky = C(...kn)[1];
	let khop = 0;
	const xs: React.ReactNode[] = [];
	tries.forEach((tr, i) => {
		const u = (f - tr.t) / 16;
		if (u > 0 && u < 1) {
			const out = Math.sin(u * Math.PI) * 0.55; // goes partway and comes back
			const [tx, ty] = C(...tr.to);
			kx = lerp(C(...kn)[0], tx, out);
			ky = lerp(C(...kn)[1], ty, out);
			khop = Math.sin(u * Math.PI) * 40;
		}
		if (f > tr.t + 6) {
			const [tx, ty] = C(...tr.to);
			const s = pop(f, tr.t + 6, 10);
			xs.push(
				<g key={i} transform={`translate(${tx} ${ty}) scale(${s}) rotate(${rnd(i) * 10})`}>
					<Obj r={4} dropO={0.25}>
						<Cut pts={strip([-40, -40], [40, 40], 20, 20)} fill={PAL.red} />
						<Cut pts={strip([40, -40], [-40, 40], 20, 20)} fill={PAL.red} />
					</Obj>
				</g>,
			);
		}
	});
	const shake = f > 44 ? Math.sin(f * 1.3) * 6 * Math.max(0, 1 - (f - 44) / 20) : 0;
	const glow = prog(f, 40, 52);
	return (
		<World
			cam={cam}
			bg="#3a1d4a"
			under={
				<>
					<rect x={-400} y={-400} width={1900} height={2800} fill="#6b2f3a" />
					{Array.from({length: 22}, (_, i) => (
						<rect key={i} x={-400 + i * 90} y={-400} width={40} height={2800} fill="#73343f" />
					))}
				</>
			}
			light={<Lighting id="h04" ambient={0.35} lights={[{k: 'pt', x: 540, y: 900, r: 720, c: '#ffe6b0'}]} />}
		>
			<Obj r={8} dropO={0.35} drop={[10, 14]}>
				<Cut pts={rect(X0 - 40, Y0 - 40, N * SQ + 80, N * SQ + 80, 1)} fill="#6a3a22" />
				<Cut pts={rect(X0 - 40, Y0 + N * SQ + 20, N * SQ + 80, 20, 2)} fill="#4a2618" />
				<rect x={X0} y={Y0} width={N * SQ} height={N * SQ} fill="#f3d9a8" />
				{Array.from({length: 64}, (_, i) => {
					const c = i % 8;
					const r = Math.floor(i / 8);
					return (c + r) % 2 ? <rect key={i} x={X0 + c * SQ} y={Y0 + r * SQ} width={SQ} height={SQ} fill="#c47a3e" /> : null;
				})}
			</Obj>
			{/* chain glow when it locks */}
			{glow > 0 && (
				<polyline points={pawns.map((p) => C(...p).join(',')).join(' ')} fill="none" stroke="#ff6a5a" strokeWidth={16} strokeLinejoin="round" opacity={0.6 * glow} />
			)}
			{pawns.map(([c, r], i) => {
				const isLast = i === 3;
				if (isLast && placed < 1) return null;
				const [x, y] = C(c, r);
				return (
					<Obj key={i} r={5} dropO={0.35} drop={[8, 10]}>
						<Piece kind="P" x={x + (i % 2 ? shake * 0.3 : 0)} y={y + 30} h={84} white={false} seed={i} />
					</Obj>
				);
			})}
			{[
				[6, 6, 'K', true],
				[3, 7, 'R', true],
				[1, 6, 'P', true],
				[6, 0, 'K', false],
				[2, 1, 'R', false],
				[5, 1, 'P', false],
			].map(([c, r, k, w], i) => {
				const [x, y] = C(c as number, r as number);
				return (
					<Obj key={i} r={5} dropO={0.35} drop={[8, 10]}>
						<Piece kind={k as 'K' | 'R' | 'P'} x={x} y={y + 34} h={k === 'P' ? 84 : 104} white={w as boolean} seed={20 + i} />
					</Obj>
				);
			})}
			<Obj r={5} dropO={0.4} drop={[10 + khop * 0.3, 14 + khop * 0.4]}>
				<Piece kind="N" x={kx + shake} y={ky + 36 - khop} h={108} white seed={30} tilt={shake} />
			</Obj>
			{xs}
			{/* Gukesh's hand sets the last pawn */}
			{f < 48 && (
				<Obj r={6} dropO={0.35} drop={[14, 18]}>
					<TopHand from={[lerp(900, 760, placed), -200]} to={[C(3, 4)[0] + 30, lerp(C(3, 4)[1] - 520, C(3, 4)[1] - 40, prog(f, 4, 22)) - prog(f, 34, 48) * 700]} sleeve={GK.jacket} skin={GK.skin} pinch={placed > 0.8 ? 0.2 : 1} />
					{placed < 1 && <Piece kind="P" x={C(3, 4)[0]} y={lerp(C(3, 4)[1] - 480, C(3, 4)[1] + 30, prog(f, 4, 22))} h={84} white={false} seed={3} />}
				</Obj>
			)}
		</World>
	);
};

// ======================= H05 =======================
// The game ends in a draw: both stand and shake hands across the board.
export const H05: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 40, 1.22],
		[87, 0, 10, 1.3],
	]);
	const up = prog(f, 0, 18);
	const meet = prog(f, 14, 30);
	const shake = f > 30 && f < 60 ? Math.sin((f - 30) * 0.55) * 7 * (0.6 + 0.4 * nz(f / 7, 1)) : 0;
	const pose = (side: number): Pose => ({
		lean: 22 * meet,
		armF: [lerp(10, 92, meet), lerp(20, -4, meet) + shake * side],
		armN: [10, 14],
		handF: 'open',
		legN: [4, 6],
		legF: [-4, 6],
	});
	const half = pop(f, 45, 14);
	return (
		<TableSet
			id="h05"
			cam={cam}
			standing={up}
			hk={up < 0.5 ? seated() : pose(1)}
			gk={up < 0.5 ? seated() : pose(-1)}
			hkMood="tense"
			gkMood="smile"
			clock={{press: 0, tl: 0.42, tr: 0.71}}
			over={
				half > 0 && (
					<g transform={`translate(540 ${760}) scale(${half}) rotate(${-4 + nz(f / 20, 3) * 2})`}>
						<Plaque x={0} y={0} text="½ – ½" w={330} h={140} size={100} c={PAL.cream} ink={PAL.ink} r={8} />
						<Label x={0} y={140} text="TABLAS" size={50} font={SANS} weight={700} color={PAL.gold} />
					</g>
				)
			}
		/>
	);
};

// ======================= ceremony stage (H06, H07) =======================
const STAGE = 1240;
const Ceremony: React.FC<{cam: {x: number; y: number; z: number}; gk: Pose; hk: Pose; hkView: 'front' | 'q'; gkView: 'front' | 'q'; gkMood?: 'grin' | 'smile'; hkMood?: 'smile' | 'tense' | 'calm'; hype: number; confetti: number; id: string; extra?: React.ReactNode; cup: number}> = ({
	cam,
	gk,
	hk,
	hkView,
	gkView,
	gkMood = 'grin',
	hkMood = 'smile',
	hype,
	confetti,
	id,
	extra,
	cup,
}) => {
	const f = useCurrentFrame();
	const sweep = (i: number) => nz(f / 26, i * 3) * 18 + (i === 0 ? 14 : i === 2 ? -14 : 0);
	const cans = [180, 540, 900];
	return (
		<World
			cam={cam}
			bg="#1a0f3a"
			under={
				<>
					<rect x={-900} y={-900} width={2900} height={STAGE + 900} fill="#2a1450" />
					<Curtain x={-900} y={-900} w={2900} h={STAGE + 900} c="#a8243c" />
					{/* big screen behind */}
					<Cut pts={rect(150, 120, 780, 420, 3)} fill="#141038" />
					<Cut pts={rect(170, 140, 740, 380, 4)} fill="#20306a" />
					<Label x={540} y={300} text="CANDIDATES" size={86} font={SANS} weight={700} color={PAL.gold} spacing={4} />
					<Label x={540} y={420} text="2024" size={80} font={SANS} weight={700} color={PAL.cream} spacing={12} />
					{/* stage platform */}
					<Cut pts={rect(-900, STAGE, 2900, 70, 5)} fill="#c96a2c" />
					<Cut pts={rect(-900, STAGE + 60, 2900, 1200, 6)} fill="#5a2a1a" />
					{Array.from({length: 30}, (_, i) => (
						<rect key={i} x={-900 + i * 100} y={STAGE + 70} width={8} height={300} fill="#4a2214" />
					))}
				</>
			}
			fg={<Crowd x0={-400} x1={1500} y={2000} rows={3} s={1.05} seed={6} hype={hype} />}
			light={
				<Lighting
					id={id}
					ambient={0.45}
					lights={[
						...cans.map((x, i): Light => ({k: 'cone', x, y: -40, dir: sweep(i), spread: 18, len: 1500, c: i === 1 ? '#fff0c0' : '#ffb0d8', dust: i === 1})),
						{k: 'pt', x: 540, y: 820, r: 380, c: '#ffe0a0', p: 0.7},
					]}
				/>
			}
		>
			<Truss x0={-300} x1={1400} y={-30} />
			{cans.map((x, i) => (
				<SpotCan key={i} x={x} y={-30} a={sweep(i)} />
			))}
			<PodiumBlock x={540} w={300} h={260} n="1" floor={STAGE + 20} seed={1} />
			<PodiumBlock x={200} w={280} h={170} n="" floor={STAGE + 20} c="#c0c4d8" seed={2} />
			<Toon x={540} ground={STAGE + 20 - 260 - 30} look={GK} view={gkView} facing={gkView === 'q' ? 1 : 1} seed={2} pose={gk} mood={gkMood} r={7} holdN={cup > 0 ? <Cup s={0.62} shine={cup} /> : undefined} />
			<Toon x={200} ground={STAGE + 20 - 170 - 30} look={HK} view={hkView} facing={1} seed={1} pose={hk} mood={hkMood} r={7} />
			{extra}
			<Confetti n={80} from={confetti} seed={5} area={[-300, 1400, 2100]} />
		</World>
	);
};

// ======================= H06 =======================
// Gukesh wins the tournament: the youngest challenger in history.
export const H06: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 60, 120, 0.98],
		[60, 80, 40, 1.05],
		[143, 70, -20, 1.1],
	]);
	const lift = prog(f, 10, 26);
	const gk: Pose = {armN: [lerp(-30, -172, lift), lerp(100, 6, lift) + nz(f / 9, 2) * 6], armF: [lerp(30, 160, lift), lerp(-100, -10, lift)], tilt: -4 * lift};
	const clap = Math.max(0, Math.sin(f / 3.2 + nz(f / 20, 4))) * 12;
	const hk: Pose = {armN: [30 + clap, 74], armF: [-26 - clap, -74], tilt: 3};
	const ban = prog(f, 86, 100);
	return (
		<Ceremony
			id="h06"
			cam={cam}
			gk={gk}
			hk={hk}
			gkView="front"
			hkView="front"
			hype={lerp(0.35, 0.95, prog(f, 8, 20))}
			confetti={12}
			cup={lift}
			extra={
				ban > 0 && (
					<g transform={`translate(540 110) scale(1 ${ban}) translate(-540 -110)`}>
						<Banner x={150} y={110} w={780} h={230} text="EL MÁS JOVEN" sub={f > 112 ? 'DE LA HISTORIA' : undefined} size={92} c={PAL.gold} ink={PAL.ink} seed={6} />
					</g>
				)
			}
		/>
	);
};

// ======================= H07 =======================
// Nakamura second, half a point behind: the camera moves left (3/4 view) to his lower block.
export const H07: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, -150, 0, 1.35],
		[101, -110, -20, 1.45],
	]);
	const brace = prog(f, 60, 78);
	const gk: Pose = {armN: [-150 + nz(f / 12, 1) * 8, 10], armF: [150, -10], tilt: -3};
	const hk: Pose = {armN: [20, 60 + nz(f / 15, 2) * 10], armF: [-12, 70], tilt: -8, eye: [1, -0.8]};
	const y1 = STAGE + 20 - 260;
	const y2 = STAGE + 20 - 170;
	return (
		<Ceremony
			id="h07"
			cam={cam}
			gk={gk}
			hk={hk}
			gkView="q"
			hkView="q"
			hkMood="tense"
			gkMood="grin"
			hype={0.7}
			confetti={-200}
			cup={1}
			extra={
				brace > 0 && (
					<>
						<Obj r={4} dropO={0.25}>
							<Cut pts={strip([380, y2], [380, lerp(y2, y1, brace)], 10, 10)} fill={PAL.cream} />
							<Cut pts={strip([350, y2], [410, y2], 8, 8)} fill={PAL.cream} />
							{brace > 0.95 && <Cut pts={strip([350, y1], [410, y1], 8, 8)} fill={PAL.cream} />}
							<Cut pts={strip([380, y2 + 10], [420, y2 + 10], 3, 3)} fill={PAL.cream} opacity={0} />
						</Obj>
						<g transform={`translate(${250} ${(y1 + y2) / 2 - 10}) scale(${pop(f, 66, 14)}) rotate(-4)`}>
							<Plaque x={0} y={0} text="½ PUNTO" w={230} h={90} size={52} c={PAL.red} ink={PAL.cream} />
						</g>
					</>
				)
			}
		/>
	);
};

// ======================= H08 =======================
// Not the first time one step short: seen from behind, the long stair to the crown, one step missing.
export const H08: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 140, 1.0],
		[112, 0, -60, 1.12],
	]);
	const N = 9;
	const step = (i: number) => {
		const t = i / N;
		const w = 900 * (1 - 0.78 * t);
		const yb = 1640 - 1350 * (1 - (1 - t) ** 1.35);
		const h = 150 * (1 - 0.75 * t);
		return {w, yb, h};
	};
	const years = ['2023', '2021', '2019', '2017', '2016', '2015'];
	return (
		<World
			cam={cam}
			bg="#0e1448"
			sky={
				<>
					<rect x={-400} y={-400} width={1900} height={2800} fill="#121a5a" />
					{Array.from({length: 50}, (_, i) => (
						<circle key={i} cx={(rnd(i, 1) * 0.5 + 0.5) * 1080} cy={(rnd(i, 2) * 0.5 + 0.5) * 900} r={2 + (i % 3)} fill="#fff4dc" opacity={0.4 + 0.4 * Math.abs(Math.sin(f / (12 + (i % 7)) + i))} />
					))}
				</>
			}
			light={
				<Lighting
					id="h08"
					ambient={0.5}
					lights={[
						{k: 'pt', x: 540, y: 230, r: 420, c: '#ffe0a0', p: 0.9 + nz(f / 10, 1) * 0.1},
						{k: 'cone', x: 540, y: 200, dir: 0, spread: 34, len: 1800, c: '#ffe6b0', dust: true},
					]}
				/>
			}
		>
			{Array.from({length: N}, (_, j) => {
				const i = N - 1 - j;
				const {w, yb, h} = step(i);
				const nx = step(i + 1);
				if (i === 1)
					return <rect key={i} x={540 - w / 2} y={yb - h} width={w} height={h} fill="none" stroke="#fff4dc" strokeWidth={6} strokeDasharray="24 16" opacity={0.85} />;
				const c = i % 2 ? '#e8902e' : '#f2b13a';
				return (
					<Obj key={i} r={6} dropO={0.3}>
						<Cut pts={[[540 - w / 2, yb - h], [540 + w / 2, yb - h], [540 + nx.w / 2, nx.yb], [540 - nx.w / 2, nx.yb]]} fill={tone(c, 1.2)} seed={i} />
						<Cut pts={rect(540 - w / 2, yb - h, w, h, i + 20)} fill={c} />
						<Cut pts={rect(540 - w / 2, yb - h, w, h * 0.12, i + 40)} fill={tone(c, 0.85)} />
					</Obj>
				);
			})}
			<CrownObj x={540} y={250} s={0.55} glow={1} />
			<Twinkles x={540} y={220} r={140} seed={8} n={7} />
			{/* past years fly back toward the crown */}
			{years.map((y, i) => {
				const t0 = 46 + i * 10;
				const u = (f - t0) / 40;
				if (u <= 0 || u >= 1) return null;
				const x = lerp(i % 2 ? 1250 : -170, 540 + (i % 2 ? 60 : -60), u);
				const yy = lerp(1100 - i * 40, 330, u) + Math.sin(u * 7 + i) * 30;
				return (
					<g key={i} transform={`translate(${x} ${yy}) scale(${1 - u * 0.7}) rotate(${(1 - u) * 40 * (i % 2 ? 1 : -1)})`} opacity={u > 0.85 ? (1 - u) / 0.15 : 1}>
						<Plaque x={0} y={0} text={y} w={200} h={90} size={60} c={PAL.cream} ink={PAL.ink} />
					</g>
				);
			})}
			<Rising x={60} y={1500} w={960} h={900} n={10} seed={3} render={(i, x, y, s) => <circle cx={x} cy={y} r={4 * s} fill="#fff4dc" opacity={0.5} />} />
			<Toon x={540} ground={step(0).yb - step(0).h + 6} s={1.15} look={HK} view="back" seed={1} pose={{armN: [6, 14], armF: [-6, 12], tilt: nz(f / 30, 2) * 2 - 4}} r={8} />
		</World>
	);
};
