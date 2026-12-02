import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {LOOKS, Look, Mood, Pose, Toon, nz, seated, tone, walkPose} from '../kit/toon';
import {Banner, Bird, Bush, Cloud, Confetti, Crowd, Curtain, Emoji, Heart, PAL, Pine, Plant, Plaque, Rising, Shelf, SpotCan, Tree, Truss, Bubble, CityWindow, Frame, DeskLamp, OfficeChair, Desk} from '../kit/world';
import {Bolt, Calendar, Cup, Mic, Monitor, PodiumBlock, Led} from '../kit/sets2';
import {Piece, PieceKind} from '../kit/chess';
import {SANS} from '../kit/fonts';
import {S, World, lerp, mixPose, pop, prog} from './common';

const HK = LOOKS.hikaru;
const MC = LOOKS.carlsen;

// ======================= mountain (H09, H10) =======================
const SUMMIT: Pt = [700, 250];
const LEDGE: Pt = [500, 690];
// trail from the foot to the #2 ledge (world points)
const TRAIL: Pt[] = [
	[60, 1500],
	[420, 1380],
	[230, 1220],
	[560, 1080],
	[360, 920],
	LEDGE,
];
const along = (u: number): {p: Pt; dir: number} => {
	const segs = TRAIL.length - 1;
	const x = Math.max(0, Math.min(0.9999, u)) * segs;
	const i = Math.floor(x);
	const t = x - i;
	const a = TRAIL[i];
	const b = TRAIL[i + 1];
	return {p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir: b[0] > a[0] ? 1 : -1};
};

const Sky: React.FC<{top?: string; bot?: string}> = ({top = '#3a7fd0', bot = '#ffd9a0'}) => (
	<>
		<defs>
			<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={top} />
				<stop offset="1" stopColor={bot} />
			</linearGradient>
		</defs>
		<rect x={-600} y={-600} width={2300} height={3200} fill="url(#sky)" />
		<circle cx={860} cy={300} r={90} fill="#fff2c0" />
		<circle cx={860} cy={300} r={140} fill="#fff2c0" opacity={0.25} />
	</>
);

const FarRange: React.FC<{tint?: string}> = ({tint = '#7a8ad8'}) => (
	<>
		{[
			[-300, 1500, 160, 820, 520, 1500],
			[300, 1500, 640, 760, 1000, 1500],
			[800, 1500, 1150, 880, 1500, 1500],
		].map(([a, b, c, d, e, g], i) => (
			<Obj key={i} r={5} dropO={0.15}>
				<Cut pts={[[a, b], [c, d], [e, g]]} fill={tone(tint, 1 - i * 0.05)} seed={i} />
				<Cut pts={[[c, d], [c + 50, d + 90], [c + 10, d + 70], [c - 30, d + 110], [c - 60, d + 80]]} fill="#f4f6ff" seed={i + 9} />
				<Cut pts={[[c, d], [e, g], [c + (e - c) * 0.55, g]]} fill={tone(tint, 0.82)} seed={i + 19} />
			</Obj>
		))}
	</>
);

const Mountain: React.FC<{autumn?: boolean}> = ({autumn}) => {
	const [sx, sy] = SUMMIT;
	const leaf = autumn ? '#e8862e' : '#3f9a4a';
	return (
		<>
			<Obj r={8} dropO={0.25}>
				{/* main mass: lit left face, shaded right face, ridges */}
				<Cut pts={[[-500, 1700], [80, 1100], [300, 820], [sx, sy], [980, 760], [1250, 1050], [1600, 1700]]} fill="#7a5aa8" seed={1} />
				<Cut pts={[[-500, 1700], [80, 1100], [300, 820], [sx, sy], [600, 900], [520, 1300], [360, 1700]]} fill="#9a74c4" seed={2} />
				<Cut pts={[[sx, sy], [760, 700], [880, 1000], [1250, 1050], [980, 760]]} fill="#5e4490" seed={3} />
				<Cut pts={[[300, 820], [380, 860], [260, 1000], [180, 980]]} fill="#b48ad8" seed={4} />
				{/* snow cap with drips */}
				<Cut pts={[[sx, sy], [800, 540], [770, 570], [740, 545], [700, 600], [660, 560], [620, 590], [600, 540], [560, 560], [610, 500]]} fill="#f6f7ff" seed={5} />
				<Cut pts={[[sx, sy], [800, 540], [770, 570], [740, 545], [720, 500]]} fill="#d6dcf6" seed={6} />
				{/* grass skirt */}
				<Cut pts={[[-500, 1700], [-120, 1300], [180, 1240], [420, 1300], [700, 1250], [1000, 1320], [1600, 1250], [1600, 1700]]} fill={autumn ? '#c88a3a' : '#5aa84a'} seed={7} />
				<Cut pts={[[-500, 1700], [-120, 1300], [180, 1240], [420, 1300], [320, 1700]]} fill={autumn ? '#d89a48' : '#6cbc58'} seed={8} />
			</Obj>
			{/* trail: stepping-stone dashes */}
			{TRAIL.slice(0, -1).map((a, i) => {
				const b = TRAIL[i + 1];
				return Array.from({length: 7}, (_, j) => {
					const t = (j + 0.5) / 7;
					return <Cut key={`${i}_${j}`} pts={ngon(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 6, 16, 6, 6, i * 7 + j)} fill="#e8d8b8" opacity={0.85} seed={i * 7 + j} />;
				});
			})}
			{/* ledges */}
			<Obj r={6} dropO={0.3}>
				<Cut pts={[[LEDGE[0] - 120, LEDGE[1]], [LEDGE[0] + 110, LEDGE[1]], [LEDGE[0] + 80, LEDGE[1] + 50], [LEDGE[0] - 90, LEDGE[1] + 60]]} fill="#b48ad8" seed={10} />
				<Cut pts={[[sx - 110, sy + 4], [sx + 100, sy + 4], [sx + 70, sy + 50], [sx - 80, sy + 56]]} fill="#e6e9fb" seed={11} />
			</Obj>
			{/* forest on the slopes and at the foot */}
			{[
				[-60, 1330, 0.55],
				[880, 1290, 0.6],
				[1010, 1340, 0.7],
				[150, 1260, 0.45],
			].map(([x, y, s], i) => (
				<Pine key={i} x={x} y={y} s={s} seed={20 + i} leaf={autumn ? '#2e6e5a' : '#1f6e5a'} />
			))}
			<Tree x={-80} y={1560} s={0.95} seed={31} leaf={leaf} />
			<Tree x={1080} y={1600} s={1.1} seed={32} leaf={autumn ? '#d8562e' : '#4aa040'} />
			<Bush x={300} y={1560} s={0.9} seed={33} leaf={autumn ? '#c8702e' : '#3f9a4a'} flower={autumn ? undefined : '#ff7a9a'} />
			<Bush x={760} y={1600} s={1.0} seed={34} leaf={autumn ? '#b8562e' : '#4aa040'} flower={autumn ? undefined : '#ffd24a'} />
		</>
	);
};

const FlagPole: React.FC<{x: number; y: number; text: string; c: string; up?: number; seed?: number}> = ({x, y, text, c, up = 1, seed = 0}) => {
	const f = useCurrentFrame();
	const H = 230;
	const top = y - H;
	const w = 150 * up;
	const pts: Pt[] = [];
	for (let i = 0; i <= 6; i++) pts.push([x + (w * i) / 6, top + Math.sin(f / 5 + i * 0.9 + seed) * 8 * (i / 6) + nz(f / 13, seed) * 3 * (i / 6)]);
	for (let i = 6; i >= 0; i--) pts.push([x + (w * i) / 6, top + 90 + Math.sin(f / 5 + i * 0.9 + seed + 0.5) * 8 * (i / 6)]);
	return (
		<Obj r={5} dropO={0.3}>
			<Cut pts={rect(x - 6, top - 10, 12, H + 10, seed)} fill="#e8d8b8" />
			<Cut pts={ngon(x, top - 12, 12, 12, 8, seed)} fill={PAL.gold} />
			{up > 0.05 && (
				<>
					<Cut pts={pts} fill={c} seed={seed + 1} />
					{up > 0.7 && <Label x={x + w / 2} y={top + 64} text={text} size={50} font={SANS} weight={700} color={PAL.cream} />}
				</>
			)}
		</Obj>
	);
};

// ======================= H09 =======================
// 2015: number two in the world, only behind Magnus Carlsen (on the summit).
export const H09: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, -50, -380, 1.35],
		[90, -40, -400, 1.32],
		[150, 100, -560, 1.15],
		[176, 100, -570, 1.15],
	]);
	const flag2 = prog(f, 54, 72);
	const look = prog(f, 120, 135);
	const hk: Pose = {armF: [lerp(-10, 145, prog(f, 100, 118)), 0], armN: [8, 24], tilt: -8 * look, eye: [0.8, -0.8 * look], handF: 'point'};
	const mc: Pose = {armN: [-20 + nz(f / 30, 2) * 6, 40], armF: [80, -60], tilt: 6, eye: [0.6, 0.6]};
	return (
		<World
			cam={cam}
			bg="#3a7fd0"
			sky={<Sky />}
			far={
				<>
					<FarRange />
					<Cloud x={-200} y={500} s={0.8} seed={1} speed={0.5} />
					<Cloud x={700} y={760} s={0.6} seed={2} speed={0.35} />
				</>
			}
			farDepth={0.45}
			fg={
				<>
					<Cloud x={-100} y={1000} s={1.1} seed={3} speed={0.8} />
					<Bird x={260} y={420} s={0.8} seed={4} />
					<Bird x={380} y={360} s={0.6} seed={5} />
				</>
			}
			light={<Lighting id="h09" ambient={0.12} tint="#4a3a8a" lights={[{k: 'pt', x: 860, y: 300, r: 900, c: '#fff0c0'}]} />}
			vig={0.35}
			shadow="#3a2a7a"
		>
			<Mountain />
			<FlagPole x={SUMMIT[0] + 40} y={SUMMIT[1] + 4} text="Nº 1" c={PAL.red} seed={1} />
			<FlagPole x={LEDGE[0] + 50} y={LEDGE[1]} text="Nº 2" c={PAL.blue} up={flag2} seed={2} />
			<g transform={`translate(${LEDGE[0] - 150} ${LEDGE[1] - 10})`}>
				<Obj r={4} dropO={0.3}>
					<Cut pts={rect(-6, -120, 12, 120, 1)} fill="#8a5a34" />
				</Obj>
				<g transform={`translate(0 ${-150}) scale(${pop(f, 2, 14)}) rotate(-5)`}>
					<Plaque x={0} y={0} text="2015" w={170} h={80} size={52} c="#c9874a" ink={PAL.cream} r={4} />
				</g>
			</g>
			<Toon x={SUMMIT[0] - 30} ground={SUMMIT[1] + 6} s={0.58} look={MC} view="q" facing={-1} seed={3} pose={mc} mood="smile" r={6} />
			<Toon x={LEDGE[0] - 30} ground={LEDGE[1] + 4} s={0.58} look={HK} view="q" seed={1} pose={hk} mood={f > 120 ? 'tense' : 'smile'} r={6} />
		</World>
	);
};

// ======================= H10 =======================
// 2023: back to number two for the first time since then — slides down, climbs back. Wider, lateral camera: side views.
export const H10: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, -30, -160, 1.05],
		[148, -60, -220, 1.15],
	]);
	// u along the trail: starts at the ledge, slides to the bottom (f0-26), climbs back (f30-112)
	const u = f < 26 ? lerp(1, 0.05, prog(f, 0, 26)) : f < 30 ? 0.05 : lerp(0.05, 1, Math.min(1, (f - 30) / 82));
	const {p, dir} = along(u);
	const climbing = f >= 30 && f < 112;
	const sliding = f < 26;
	let pose: Pose = climbing ? walkPose((f - 30) / 14, 1, 3) : {armN: [10, 20], armF: [-10, 16]};
	if (sliding) pose = {lean: -18, armN: [150 + nz(f / 3, 1) * 30, 20], armF: [-140 + nz(f / 3, 2) * 30, -20], legN: [40, 10], legF: [30, 20]};
	if (f >= 112) pose = mixPose(pose, {armN: [160, 0], armF: [-30, 40], handN: 'fist'}, prog(f, 112, 122));
	const years = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'];
	const yi = Math.min(years.length - 1, Math.floor(Math.max(0, f - 4) / 4));
	const leaves = Array.from({length: 18}, (_, i) => {
		const sp = 2 + (rnd(i, 1) * 0.5 + 0.5) * 2.5;
		const y = (((rnd(i, 2) * 0.5 + 0.5) * 1600 + f * sp) % 1700) + 200;
		const x = (rnd(i, 3) * 0.5 + 0.5) * 1300 - 100 + Math.sin(f / (10 + (i % 4) * 3) + i) * 40;
		return <Cut key={i} pts={ngon(x, y, 12, 6, 6, i, 0.2, f / (8 + (i % 5)) + i)} fill={i % 3 ? '#e8862e' : '#d8562e'} seed={i} />;
	});
	return (
		<World
			cam={cam}
			bg="#e88a4a"
			sky={<Sky top="#e8705a" bot="#ffd08a" />}
			far={
				<>
					<FarRange tint="#c07ab8" />
					<Cloud x={0} y={560} s={0.7} seed={8} speed={0.4} c="#ffe8d8" />
				</>
			}
			farDepth={0.45}
			fg={<>{leaves}</>}
			light={<Lighting id="h10" ambient={0.14} tint="#5a2a6a" lights={[{k: 'pt', x: 860, y: 300, r: 900, c: '#ffc890'}]} />}
			vig={0.35}
			shadow="#4a2a6a"
		>
			<Mountain autumn />
			<FlagPole x={SUMMIT[0] + 40} y={SUMMIT[1] + 4} text="Nº 1" c={PAL.red} seed={1} />
			<FlagPole x={LEDGE[0] + 50} y={LEDGE[1]} text="Nº 2" c={PAL.blue} seed={2} up={f < 26 ? 1 - prog(f, 2, 10) : prog(f, 106, 118)} />
			<Toon x={SUMMIT[0] - 30} ground={SUMMIT[1] + 6} s={0.62} look={MC} view="side" facing={-1} seed={3} pose={{armN: [-10, 30], armF: [30, 50]}} mood="calm" r={5} />
			<Toon x={p[0]} ground={p[1] + 4} s={0.62} look={HK} view="side" facing={(sliding ? -dir : dir) as 1 | -1} seed={1} pose={pose} mood={sliding ? 'shock' : f >= 112 ? 'grin' : 'focus'} r={5} />
			{/* the year counter on a wooden sign */}
			<g transform="translate(830 1200)">
				<Obj r={5} dropO={0.3}>
					<Cut pts={rect(-8, -40, 16, 300, 1)} fill="#8a5a34" />
					<Cut pts={rect(-130, -110, 260, 110, 2)} fill="#c9874a" />
					<Cut pts={rect(-130, -110, 260, 16, 3)} fill="#e8a868" />
					<Label x={0} y={-30} text={years[yi]} size={74} font={SANS} weight={700} color={yi === years.length - 1 ? PAL.cream : '#fff0d0'} />
				</Obj>
			</g>
		</World>
	);
};

// ======================= H11 =======================
// In other formats the hierarchy changed: a giant balance flips when the sign turns from CLÁSICO to BLITZ.
export const H11: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 20, 1.0],
		[98, 0, -10, 1.08],
	]);
	const flip = prog(f, 46, 70);
	const wob = Math.sin(f / 4) * 2.5 * Math.exp(-Math.max(0, f - 70) / 14) * (f > 70 ? 1 : 0);
	const th = lerp(-12, 12, flip) + wob + nz(f / 20, 1) * 1; // + = right side up
	const P: Pt = [540, 640];
	const L = 340;
	const rad = (th * Math.PI) / 180;
	const endL: Pt = [P[0] - Math.cos(rad) * L, P[1] + Math.sin(rad) * L];
	const endR: Pt = [P[0] + Math.cos(rad) * L, P[1] - Math.sin(rad) * L];
	const panY = 330;
	const signFlip = Math.cos(prog(f, 28, 42) * Math.PI);
	const FL = 1560;
	const clocks = [
		[130, 260, 1.0, 0.9],
		[950, 240, 0.8, 1.6],
		[110, 1120, 0.7, 2.4],
		[970, 1080, 0.9, 0.6],
	];
	return (
		<World
			cam={cam}
			bg="#1f6e7a"
			under={
				<>
					<rect x={-400} y={-400} width={1900} height={FL + 400} fill="#1f6e7a" />
					{Array.from({length: 22}, (_, i) => (
						<rect key={i} x={-400 + i * 90} y={-400} width={40} height={FL + 400} fill="#237a86" />
					))}
					<rect x={-400} y={FL} width={1900} height={800} fill="#c96a2c" />
					{Array.from({length: 14}, (_, i) => (
						<rect key={i} x={-400 + i * 140} y={FL} width={70} height={800} fill="#a8531f" />
					))}
				</>
			}
			light={<Lighting id="h11" ambient={0.35} lights={[{k: 'cone', x: 540, y: -100, spread: 50, len: 2000, c: '#fff0c8', dust: true}]} />}
		>
			{/* wall clocks of different speeds: each pendulum at its own pace */}
			{clocks.map(([x, y, s, sp], i) => (
				<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
					<Obj r={5} dropO={0.3}>
						<Cut pts={rect(-60, -70, 120, 300, i)} fill="#8a4a2c" />
						<Cut pts={ngon(0, -10, 50, 50, 14, i)} fill={PAL.cream} />
						<Cut pts={strip([0, -10], [Math.sin(f / (20 / sp)) * 30, -10 - Math.cos(f / (20 / sp)) * 30], 5, 3)} fill={PAL.ink} />
						<Cut pts={strip([0, -10], [Math.sin(f / (240 / sp)) * 22, -10 - Math.cos(f / (240 / sp)) * 22], 7, 4)} fill={PAL.ink} />
						<g transform={`rotate(${Math.sin(f / (6 + 8 / sp)) * 20} 0 60)`}>
							<Cut pts={strip([0, 60], [0, 180], 5, 5)} fill={PAL.gold} />
							<Cut pts={ngon(0, 190, 20, 20, 9, i)} fill={PAL.gold} />
						</g>
					</Obj>
				</g>
			))}
			{/* balance */}
			<Obj r={7} dropO={0.3}>
				<Cut pts={[[440, FL], [640, FL], [600, FL - 40], [480, FL - 40]]} fill="#6a3a22" />
				<Cut pts={rect(522, P[1], 36, FL - 40 - P[1], 1)} fill={PAL.gold} />
				<Cut pts={rect(522, P[1], 12, FL - 40 - P[1], 2)} fill={tone(PAL.gold, 1.3)} />
			</Obj>
			{[endL, endR].map((e, i) => (
				<Obj key={i} r={5} dropO={0.25}>
					<Cut pts={strip(e, [e[0] - 100, e[1] + panY], 4, 4)} fill="#d8c8a0" />
					<Cut pts={strip(e, [e[0] + 100, e[1] + panY], 4, 4)} fill="#d8c8a0" />
					<Cut pts={[[e[0] - 150, e[1] + panY], [e[0] + 150, e[1] + panY], [e[0] + 110, e[1] + panY + 40], [e[0] - 110, e[1] + panY + 40]]} fill={PAL.gold} />
				</Obj>
			))}
			<Obj r={6} dropO={0.3}>
				<Cut pts={strip(endL, endR, 26, 26)} fill={tone(PAL.gold, 0.9)} />
				<Cut pts={ngon(P[0], P[1], 34, 34, 10, 3)} fill={PAL.gold} />
				<Cut pts={ngon(P[0], P[1], 14, 14, 8, 4)} fill={tone(PAL.gold, 0.7)} />
			</Obj>
			<Toon x={endL[0]} ground={endL[1] + panY} s={0.62} look={MC} view="front" seed={3} pose={{armN: [-30 - flip * 40, 20], armF: [30 + flip * 60, -20], tilt: th * 0.6}} mood={flip > 0.6 ? 'shock' : 'smile'} r={6} />
			<Toon x={endR[0]} ground={endR[1] + panY} s={0.62} look={HK} view="front" seed={1} pose={{armN: [-20 - flip * 130, 20], armF: [20 + flip * 120, -20], tilt: th * 0.6}} mood={flip > 0.6 ? 'grin' : 'tense'} r={6} />
			{/* the format sign on the post: card flips from CLÁSICO to BLITZ */}
			<g transform={`translate(540 ${P[1] - 210}) scale(1 ${Math.abs(signFlip)})`}>
				<Plaque x={0} y={0} text={signFlip > 0 ? 'CLÁSICO' : 'BLITZ'} w={380} h={130} size={84} c={signFlip > 0 ? PAL.cream : PAL.gold} ink={PAL.ink} r={7} />
			</g>
			{f > 44 && <Bolt x={300} y={P[1] - 230} s={pop(f, 44, 10) * 0.9} rot={-14 + nz(f / 9, 2) * 6} />}
			{f > 50 && <Bolt x={790} y={P[1] - 240} s={pop(f, 50, 10) * 0.8} rot={12 + nz(f / 8, 3) * 6} />}
		</World>
	);
};

// ======================= streaming room (H12, H20) =======================
const RFL = 1520;
const ChatScreen: React.FC<{blitz?: number; seed?: number}> = ({blitz = 0, seed = 0}) => {
	const f = useCurrentFrame();
	const N = 6;
	const S = 30;
	return (
		<g>
			<rect width={340} height={210} fill="#1b2a5a" />
			<g transform="translate(14 14)">
				{Array.from({length: 36}, (_, i) => {
					const c = i % N;
					const r = Math.floor(i / N);
					return <rect key={i} x={c * S} y={r * S} width={S} height={S} fill={(c + r) % 2 ? '#c47a3e' : '#f3d9a8'} />;
				})}
				{/* pieces jumping around: fast moves in blitz */}
				{Array.from({length: 5}, (_, i) => {
					const step = Math.floor((f + i * 11) / (blitz > 0.5 ? 6 : 22));
					const c = Math.abs(Math.floor(rnd(seed + i, step) * 99)) % N;
					const r = Math.abs(Math.floor(rnd(seed + i, step, 2) * 99)) % N;
					return <circle key={i} cx={c * S + S / 2} cy={r * S + S / 2} r={10} fill={i % 2 ? '#2c2440' : '#fbf1dc'} />;
				})}
			</g>
			<rect x={206} y={14} width={120} height={180} fill="#24346a" />
			{Array.from({length: 7}, (_, i) => {
				const y = 180 - (((f * (1 + blitz * 2) + i * 26) % 182));
				return <rect key={i} x={214} y={y} width={30 + ((i * 37) % 70)} height={10} rx={3} fill={['#f6b72e', '#ff7a9a', '#7ad0f0', '#9ae07a'][i % 4]} opacity={0.9} />;
			})}
			{blitz > 0 && (
				<g transform={`translate(100 100) scale(${blitz})`}>
					<polygon points="10,-60 -30,8 -4,8 -14,60 30,-12 4,-12 18,-60" fill="#f6b72e" />
				</g>
			)}
			<circle cx={320} cy={24} r={7} fill="#e8435a" opacity={Math.floor(f / 15) % 2 ? 1 : 0.4} />
		</g>
	);
};

const Cat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
	const f = useCurrentFrame();
	const tail = nz(f / 14, 4) * 25;
	const breathe = 1 + Math.sin(f / 22) * 0.03 + nz(f / 50, 2) * 0.01;
	const ear = nz(f / 9, 6) > 0.7 ? -14 : 0;
	return (
		<Obj r={5} dropO={0.3}>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<g transform={`rotate(${tail} 70 -20)`}>
					<Cut pts={strip([70, -20], [140, -60], 18, 12)} fill="#e8862e" />
					<Cut pts={strip([140, -60], [150, -100], 12, 9)} fill="#e8862e" />
				</g>
				<g transform={`scale(1 ${breathe})`}>
					<Cut pts={ngon(10, -40, 85, 42, 12, 1)} fill="#f09a3e" />
					<Cut pts={[[-40, -70], [40, -78], [60, -60], [-20, -52]]} fill="#d8782a" />
				</g>
				<Cut pts={ngon(-70, -50, 40, 34, 10, 2)} fill="#f09a3e" />
				<g transform={`rotate(${ear} -90 -80)`}>
					<Cut pts={[[-104, -70], [-96, -104], [-80, -78]]} fill="#f09a3e" />
				</g>
				<Cut pts={[[-60, -78], [-46, -106], [-38, -76]]} fill="#f09a3e" />
				<Cut pts={strip([-92, -50], [-78, -48], 3, 3)} fill={PAL.ink} />
				<Cut pts={strip([-62, -48], [-48, -50], 3, 3)} fill={PAL.ink} />
			</g>
		</Obj>
	);
};

export const StreamRoom: React.FC<{cam: {x: number; y: number; z: number}; pose: Pose; mood: Mood; talking?: boolean; blitz?: number; calFrom: string; calTo: string; cal: number; month?: string; id: string; extra?: React.ReactNode; night?: boolean}> = ({
	cam,
	pose,
	mood,
	talking,
	blitz = 0,
	calFrom,
	calTo,
	cal,
	month,
	id,
	extra,
	night = true,
}) => {
	const f = useCurrentFrame();
	const seatTop = RFL - 150;
	const ledPulse = 0.8 + nz(f / 25, 3) * 0.2;
	return (
		<World
			cam={cam}
			bg="#2a1a5a"
			under={
				<>
					<rect x={-400} y={-400} width={1900} height={RFL + 400} fill="#3a2a7a" />
					{Array.from({length: 22}, (_, i) => (
						<rect key={i} x={-400 + i * 90} y={-400} width={40} height={RFL + 400} fill="#422f88" />
					))}
					<Cut pts={rect(-400, RFL - 240, 1900, 260, 1)} fill="#2a1d5a" />
					<rect x={-400} y={RFL} width={1900} height={800} fill="#8a4a2c" />
					{Array.from({length: 12}, (_, i) => (
						<rect key={i} x={-400 + i * 170} y={RFL} width={8} height={800} fill="#6a3420" />
					))}
				</>
			}
			light={
				<Lighting
					id={id}
					ambient={0.48}
					lights={[
						{k: 'quad', pts: [[600, 960], [930, 960], [1100, 1600], [380, 1600]], c: '#7ab8ff', p: 0.7 + blitz * 0.3},
						{k: 'pt', x: 760, y: 1080, r: 330, c: '#8ac8ff', p: 0.9},
						{k: 'cone', x: 990, y: 1040, dir: -30, spread: 60, len: 500, c: '#ffd080', p: 0.9},
						{k: 'quad', pts: [[-400, 210], [1500, 210], [1500, 420], [-400, 420]], c: '#d070ff', p: 0.6 * ledPulse},
						{k: 'quad', pts: [[60, 300], [380, 300], [380, 760], [60, 760]], c: '#5a7aff', p: 0.5},
					]}
				/>
			}
		>
			<Led x0={-400} x1={1500} y={210} c="#e08aff" />
			<CityWindow x={70} y={310} w={300} h={440} night={night} seed={2} />
			<Shelf x={620} y={560} w={380} seed={4} />
			<Cat x={860} y={556} s={0.7} />
			<Plant x={700} y={540} s={0.5} seed={9} pot="#2f9bd0" />
			<Frame x={440} y={340} w={130} h={170} c={PAL.gold} seed={3}>
				<Piece kind="K" x={505} y={490} h={120} white={false} seed={2} />
			</Frame>
			<Calendar x={540} y={700} from={calFrom} to={calTo} p={cal} month={month} s={0.8} />
			<OfficeChair x={320} y={RFL} c="#d8413a" />
			<Toon x={340} hip={seatTop - 16} look={HK} view="q" seed={1} pose={pose} mood={mood} talking={talking} r={7} />
			<Desk x={500} y={1250} w={600} floor={RFL} />
			<Monitor x={760} y={1250}>
				<ChatScreen blitz={blitz} />
			</Monitor>
			<Obj r={4} dropO={0.3}>
				<Cut pts={[[520, 1250], [690, 1250], [680, 1236], [530, 1236]]} fill="#3a3456" />
				<Cut pts={ngon(960, 1240, 22, 12, 8, 2)} fill="#3a3456" />
			</Obj>
			<Obj r={4} dropO={0.3}>
				<Cut pts={rect(1010, 1196, 44, 54, 2)} fill={PAL.cream} />
				<Cut pts={strip([1054, 1210], [1068, 1236], 8, 8)} fill={PAL.cream} />
			</Obj>
			{/* coffee steam, each wisp on its own drift */}
			{[0, 1, 2].map((i) => {
				const t = ((f + i * 23) % 60) / 60;
				return <circle key={i} cx={1030 + Math.sin(t * 6 + i) * 10} cy={1186 - t * 110} r={8 + t * 10} fill="#fff" opacity={0.35 * (1 - t)} />;
			})}
			<DeskLamp x={1000} y={1250} c="#f6b72e" />
			<Mic x={560} y={1250} to={[470, 1080]} />
			<Plant x={1150} y={RFL} s={1.1} seed={5} />
			{extra}
		</World>
	);
};

// ======================= H12 =======================
// 2020, streaming: "at least in blitz, probably the best or second best in history"
export const H12: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 60, 1.0],
		[80, -40, 10, 1.06],
		[203, -80, -40, 1.14],
	]);
	const blitz = prog(f, 70, 80);
	const g1 = nz(f / 18, 2);
	const pose = seated({lean: 10, armN: [lerp(64, 110, Math.max(0, g1)), lerp(40, -30, Math.max(0, g1))], armF: [70, 26], handN: g1 > 0.4 ? 'open' : 'fist', eye: [0.4 + nz(f / 30, 3) * 0.6, 0]});
	const b = prog(f, 95, 108);
	return (
		<StreamRoom
			id="h12"
			cam={cam}
			pose={pose}
			mood={f > 120 ? 'grin' : 'smile'}
			talking
			blitz={blitz}
			calFrom="2019"
			calTo="2020"
			cal={prog(f, 4, 20)}
			extra={
				<>
					<Rising x={620} y={900} w={300} h={500} n={7} seed={2} from={10} render={(i, x, y, s) => (i % 3 === 0 ? <Heart x={x} y={y} s={0.6 * s} seed={i} /> : <Emoji x={x} y={y} s={0.6 * s} kind={i % 3 === 1 ? 'fire' : 'wow'} seed={i} />)} />
					{blitz > 0 && <Bolt x={980} y={800} s={pop(f, 72, 10) * 0.9} rot={nz(f / 7, 1) * 10} />}
					<Bubble x={70} y={240} w={520} h={250} tx={420} ty={900} p={b} seed={3}>
						<Label x={330} y={330} text="EN BLITZ…" size={48} font={SANS} weight={700} color={PAL.ink} />
						{f > 126 && (
							<g transform={`translate(220 410) scale(${pop(f, 126, 12)})`}>
								<Plaque x={0} y={0} text="1º" w={110} h={90} size={64} c={PAL.gold} ink={PAL.ink} r={4} />
							</g>
						)}
						{f > 140 && <Label x={330} y={432} text="o" size={56} font={SANS} weight={700} color={PAL.ink} o={prog(f, 140, 146)} />}
						{f > 157 && (
							<g transform={`translate(440 410) scale(${pop(f, 157, 12)})`}>
								<Plaque x={0} y={0} text="2º" w={110} h={90} size={64} c="#c0c4d8" ink={PAL.ink} r={4} />
							</g>
						)}
					</Bubble>
					{f > 192 && (
						<g transform={`translate(540 170) scale(${pop(f, 192, 12)}) rotate(-3)`}>
							<Plaque x={0} y={0} text="DE LA HISTORIA" w={480} h={100} size={58} c={PAL.red} ink={PAL.cream} />
						</g>
					)}
				</>
			}
		/>
	);
};

// ======================= H13 =======================
// 2022 Speed Chess Championship final: split-screen webcams; the score counts to 14,5–13,5.
const RESULTS = (() => {
	// 10 wins, 9 losses, 9 draws (Hikaru view) in a fixed shuffled order
	const r: number[] = [...Array(10).fill(1), ...Array(9).fill(-1), ...Array(9).fill(0)];
	for (let i = r.length - 1; i > 0; i--) {
		const j = Math.floor((rnd(i, 77) * 0.5 + 0.5) * (i + 1));
		[r[i], r[j]] = [r[j], r[i]];
	}
	// end on a Hikaru win so the last point lands on "14,5"
	const last = r.lastIndexOf(1);
	[r[last], r[r.length - 1]] = [r[r.length - 1], r[last]];
	return r;
})();
const TIMES = RESULTS.map((_, i) => Math.round(22 + i * 4.4 + rnd(i, 5) * 1.6));

const Cam: React.FC<{look: Look; who: 'h' | 'c'; mood: Mood; pose: Pose; clipTop: number; clipH: number; hip: number; tint: string; seed: number; children?: React.ReactNode}> = ({look, who, mood, pose, clipTop, clipH, hip, tint, seed, children}) => {
	const f = useCurrentFrame();
	const SC = 1.6;
	const hc = hip - 252 * SC;
	return (
		<AbsoluteFill style={{clipPath: `inset(${clipTop}px 0 ${1920 - clipTop - clipH}px 0)`}}>
			<World
				cam={{x: 0, y: 0, z: 1}}
				bg={tint}
				under={
					<>
						<rect x={-200} y={clipTop - 50} width={1500} height={clipH + 100} fill={tint} />
						{Array.from({length: 14}, (_, i) => (
							<rect key={i} x={-200 + i * 100} y={clipTop - 50} width={46} height={clipH + 100} fill={tone(tint, 1.08)} />
						))}
					</>
				}
				light={<Lighting id={`h13${who}`} ambient={0.3} lights={[{k: 'pt', x: 540, y: clipTop + clipH * 0.6, r: 520, c: '#a8d8ff'}]} />}
				vig={0.3}
			>
				{who === 'h' ? (
					<>
						<Shelf x={60} y={clipTop + 200} w={280} seed={6} />
						<Plant x={960} y={hip - 60} s={0.8} seed={3} />
					</>
				) : (
					<>
						<CityWindow x={720} y={clipTop + 90} w={260} h={300} night={false} seed={5} frame="#e8e2d0" />
						<Frame x={120} y={clipTop + 110} w={150} h={110} c="#e8e2d0" seed={4}>
							<Piece kind="Q" x={195} y={clipTop + 205} h={80} white={false} seed={7} />
						</Frame>
					</>
				)}
				<Toon x={540} hip={hip} s={SC} look={look} view="front" seed={seed} pose={pose} mood={mood} r={7} />
				{/* headset */}
				<Obj r={4} dropO={0.2}>
					<path d={`M ${540 - 98} ${hc} Q 540 ${hc - 290} ${540 + 98} ${hc}`} stroke="#2a2440" strokeWidth={16} fill="none" />
					<Cut pts={ngon(540 - 98, hc + 8, 24, 40, 8, 1)} fill="#2a2440" />
					<Cut pts={ngon(540 + 98, hc + 8, 24, 40, 8, 2)} fill="#2a2440" />
					<Cut pts={strip([540 - 104, hc + 30], [540 - 60, hc + 120], 7, 6)} fill="#2a2440" />
				</Obj>
				{children}
				<Obj r={6} dropO={0.3}>
					<Cut pts={rect(-100, hip - 60, 1280, 400, seed)} fill="#8a4a2c" />
					<Cut pts={rect(-100, hip - 60, 1280, 18, seed + 1)} fill="#b8662f" />
				</Obj>
			</World>
			<div style={{position: 'absolute', left: 30, top: clipTop + 24, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#fff4dc', letterSpacing: 2}}>
				<span style={{color: '#e8435a', opacity: Math.floor(f / 15) % 2 ? 1 : 0.4}}>● </span>
				{who === 'h' ? 'NAKAMURA' : 'CARLSEN'}
			</div>
		</AbsoluteFill>
	);
};

export const H13: React.FC<S> = () => {
	const f = useCurrentFrame();
	let h = 0;
	let c = 0;
	let last = 0;
	let lastT = -99;
	RESULTS.forEach((r, i) => {
		if (f >= TIMES[i]) {
			h += r === 1 ? 1 : r === 0 ? 0.5 : 0;
			c += r === -1 ? 1 : r === 0 ? 0.5 : 0;
			last = r;
			lastT = TIMES[i];
		}
	});
	const done = f >= TIMES[TIMES.length - 1];
	const since = f - lastT;
	const react = since < 10 ? 1 - since / 10 : 0;
	const fmt = (v: number) => (Number.isInteger(v) ? `${v}` : `${Math.floor(v)},5`);
	const hMood: Mood = done ? 'grin' : last === 1 ? 'smile' : last === -1 ? 'tense' : 'focus';
	const cMood: Mood = done ? 'sad' : last === -1 ? 'smile' : last === 1 ? 'tense' : 'focus';
	const typing = (s: number): Pose => ({armN: [-40 + nz(f / 3, s) * 8, 130], armF: [40 + nz(f / 3.4, s + 1) * 8, -130], lean: 4});
	const hPose: Pose = done ? {armN: [-160, 10], armF: [160, -10]} : last === 1 && react > 0 ? {armN: [-120 * react - 40, 120], armF: [40, -130]} : typing(1);
	const cPose: Pose = done ? {armN: [-150, 160], armF: [150, -160], tilt: 6} : last === -1 && react > 0 ? {armN: [-40, 130], armF: [120 * react + 40, -120]} : typing(3);
	const big = (t: number) => (f > t ? pop(f, t, 12) : 0);
	return (
		<AbsoluteFill style={{backgroundColor: '#14104a'}}>
			<Cam look={HK} who="h" mood={hMood} pose={hPose} clipTop={0} clipH={720} hip={870} tint="#3a2a7a" seed={1}>
				{done && <Confetti n={40} from={TIMES[TIMES.length - 1]} seed={9} area={[0, 1080, 760]} />}
			</Cam>
			<Cam look={MC} who="c" mood={cMood} pose={cPose} clipTop={1080} clipH={840} hip={1720} tint="#1f6e7a" seed={3} />
			{/* scoreboard band */}
			<AbsoluteFill>
				<svg width={1080} height={1920}>
					<rect x={0} y={720} width={1080} height={360} fill="#1a1450" />
					<rect x={0} y={720} width={1080} height={12} fill={PAL.gold} />
					<rect x={0} y={1068} width={1080} height={12} fill={PAL.gold} />
					<Label x={540} y={795} text="SPEED CHESS CHAMPIONSHIP" size={50} font={SANS} weight={700} color={PAL.gold} spacing={3} />
					<Label x={540} y={855} text="FINAL · 2022" size={40} font={SANS} weight={700} color={PAL.cream} spacing={8} />
					<g transform={`translate(270 1010) scale(${1 + (last === 1 ? react * 0.2 : 0) + big(148) * 0.15})`}>
						<text x={0} y={0} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={120} fill={done ? PAL.gold : PAL.cream} stroke="#14104a" strokeWidth={0}>
							{fmt(h)}
						</text>
					</g>
					<Label x={540} y={1000} text="–" size={100} font={SANS} weight={700} color={PAL.cream} />
					<g transform={`translate(810 1010) scale(${1 + (last === -1 ? react * 0.2 : 0)})`}>
						<text x={0} y={0} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={120} fill={PAL.cream}>
							{fmt(c)}
						</text>
					</g>
					{/* a lightning bolt crackles on every decided game */}
					{react > 0 && last !== 0 && (
						<g transform={`translate(${last === 1 ? 120 : 960} 950) scale(${react})`}>
							<polygon points="10,-60 -30,8 -4,8 -14,60 30,-12 4,-12 18,-60" fill={PAL.gold} />
						</g>
					)}
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ======================= H14 =======================
// That October: calendar page; then Fischer Random — the back rank shuffles itself.
const FR_START: PieceKind[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
const FR_END: PieceKind[] = ['B', 'R', 'K', 'N', 'Q', 'N', 'R', 'B'];
export const H14: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, -80, 1.0],
		[69, 0, 60, 1.04],
	]);
	const SQ = 118;
	const X0 = 540 - 4 * SQ;
	const RY = 1250;
	// each start piece travels to its slot in the end setup, on its own arc and timing
	const used = new Set<number>();
	const target = FR_START.map((k) => {
		const j = FR_END.findIndex((q, jj) => q === k && !used.has(jj));
		used.add(j);
		return j;
	});
	const leaves = Array.from({length: 14}, (_, i) => {
		const y = (((rnd(i, 2) * 0.5 + 0.5) * 900 + f * (3 + (i % 3))) % 1100) - 100;
		const x = (rnd(i, 3) * 0.5 + 0.5) * 1080 + Math.sin(f / 9 + i) * 40;
		return <Cut key={i} pts={ngon(x, y, 14, 7, 6, i, 0.2, f / (7 + (i % 4)) + i)} fill={i % 2 ? '#e8862e' : '#c8402e'} seed={i} />;
	});
	return (
		<World
			cam={cam}
			bg="#5a2a4a"
			under={
				<>
					<rect x={-400} y={-400} width={1900} height={2800} fill="#6b2f4a" />
					{Array.from({length: 22}, (_, i) => (
						<rect key={i} x={-400 + i * 90} y={-400} width={40} height={2800} fill="#73354f" />
					))}
				</>
			}
			fg={<>{leaves}</>}
			light={<Lighting id="h14" ambient={0.3} lights={[{k: 'pt', x: 540, y: 900, r: 800, c: '#ffe0b0'}]} />}
		>
			<Calendar x={540} y={330} from="SEPT" to="OCT" p={prog(f, 4, 18)} month="2022" s={1.6} />
			<Obj r={7} dropO={0.35}>
				<Cut pts={rect(X0 - 30, RY - SQ / 2 - 30, 8 * SQ + 60, SQ + 60, 1)} fill="#6a3a22" />
				{Array.from({length: 8}, (_, i) => (
					<rect key={i} x={X0 + i * SQ} y={RY - SQ / 2} width={SQ} height={SQ} fill={i % 2 ? '#c47a3e' : '#f3d9a8'} />
				))}
			</Obj>
			{FR_START.map((k, i) => {
				const t0 = 26 + (Math.abs(rnd(i, 9)) * 18) | 0;
				const u = prog(f, t0, t0 + 16);
				const x = X0 + (lerp(i, target[i], u) + 0.5) * SQ;
				const y = RY + 36 - Math.sin(u * Math.PI) * (70 + (i % 3) * 30);
				return (
					<Obj key={i} r={5} dropO={0.35}>
						<Piece kind={k} x={x} y={y} h={k === 'K' || k === 'Q' ? 110 : 96} white seed={i} tilt={Math.sin(u * Math.PI) * (i % 2 ? 14 : -14)} />
					</Obj>
				);
			})}
		</World>
	);
};

// ======================= H15 =======================
// Fischer Random world champion, ahead of Carlsen (runner-up unnamed).
export const H15: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 60, 1.05],
		[89, 0, 0, 1.1],
	]);
	const FL = 1260;
	const lift = prog(f, 2, 16);
	const clap = (s: number) => Math.max(0, Math.sin(f / (3 + s * 0.3) + s)) * 14;
	const sweep = (i: number) => nz(f / 24, i * 5) * 16 + (i - 1) * 12;
	const onC = prog(f, 50, 60);
	return (
		<World
			cam={cam}
			bg="#1a0f3a"
			under={
				<>
					<Curtain x={-400} y={-400} w={1900} h={FL + 400} c="#2f5fd0" seed={3} />
					<Cut pts={rect(-400, FL, 1900, 70, 5)} fill="#c96a2c" />
					<Cut pts={rect(-400, FL + 60, 1900, 900, 6)} fill="#5a2a1a" />
				</>
			}
			fg={<Crowd x0={-300} x1={1400} y={2000} rows={3} s={1.05} seed={15} hype={0.9} />}
			light={
				<Lighting
					id="h15"
					ambient={0.42}
					lights={[
						...[200, 540, 880].map((x, i): Light => ({k: 'cone', x, y: -40, dir: i === 2 ? lerp(sweep(i), 2, onC) : sweep(i), spread: 18, len: 1500, c: i === 1 ? '#fff0c0' : '#ffb0d8', dust: i === 1})),
						{k: 'pt', x: 540, y: 760, r: 360, c: '#ffe0a0', p: 0.7},
					]}
				/>
			}
		>
			<Truss x0={-300} x1={1400} y={-30} />
			{[200, 540, 880].map((x, i) => (
				<SpotCan key={i} x={x} y={-30} a={i === 2 ? lerp(sweep(i), 2, onC) : sweep(i)} />
			))}
			<g transform={`translate(0 ${lerp(-400, 0, pop(f, 0, 14))})`}>
				<Banner x={140} y={110} w={800} h={220} text="FISCHER RANDOM" sub="CAMPEÓN DEL MUNDO" size={86} c={PAL.gold} ink={PAL.ink} seed={9} />
			</g>
			<PodiumBlock x={540} w={290} h={260} n="1" floor={FL + 20} seed={1} />
			<PodiumBlock x={210} w={260} h={180} n="" floor={FL + 20} c="#c0c4d8" seed={2} />
			<PodiumBlock x={870} w={260} h={120} n="" floor={FL + 20} c="#d8925a" seed={3} />
			<Toon x={540} ground={FL + 20 - 290} look={HK} view="front" seed={1} pose={{armN: [lerp(-30, -172, lift), lerp(100, 4, lift) + nz(f / 8, 1) * 6], armF: [lerp(30, 162, lift), -8]}} mood="grin" r={7} holdN={<Cup s={0.6} shine={lift} />} />
			<Toon x={210} ground={FL + 20 - 210} look={LOOKS.runner} view="front" seed={5} pose={{armN: [30 + clap(1), 74], armF: [-26 - clap(1), -74]}} mood="smile" r={7} />
			<Toon x={870} ground={FL + 20 - 150} look={MC} view="front" seed={3} pose={{armN: [30 + clap(2), 74], armF: [-26 - clap(2), -74], tilt: 4}} mood="calm" r={7} />
			<Confetti n={80} from={4} seed={6} area={[-300, 1400, 2100]} />
		</World>
	);
};
