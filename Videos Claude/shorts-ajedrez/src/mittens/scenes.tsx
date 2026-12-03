import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Lighting, Light} from '../kit/light';
import {LOOKS, Look, Mood, Pose, Toon, nz, seated, tone} from '../kit/toon';
import {Bubble, CityWindow, Confetti, Emoji, Frame, PAL, Plant, Shelf, SpotCan} from '../kit/world';
import {Calendar, Cup, Mic, Monitor} from '../kit/sets2';
import {SANS} from '../kit/fonts';
import {Magnifier} from '../kit/motion';
import {BArrow, BoardBase, BP, mkBoard, Pieces, Spark, START} from '../kit/boardkit';
import {Cat, CatMood} from '../kit/cat';
import {BigScreen, Card, CatAvatar, CatPaw, ChairBack, DenLamp, DenProps, DenTable, DenUnder, denLights, Fireworks, fmtN, MiniBoard, Phone, StageCurtains, StageUnder} from '../kit/sets';
import {S, World, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_mittens.json';

export const TLM = makeTimeline(tl, words);
const cue = TLM.cue;

type Cam = {x: number; y: number; z: number};
const deg = (dx: number, dy: number) => (Math.atan2(dx, dy) * 180) / Math.PI;
// other bots of the launch: the same paper cat, recoloured
const HUES = ['hue-rotate(190deg) saturate(0.8)', 'grayscale(1) brightness(1.05)', 'hue-rotate(250deg)', 'brightness(0.55) saturate(0.6)'];
const Tinted: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => <g style={{filter: HUES[i % HUES.length]}}>{children}</g>;

const PRESENTER: Look = {...LOOKS.host, jacket: '#2f9b6a', hair: '#5a2a1a', style: 'long'};
const PLAYER: Look = {...LOOKS.runner};
const LEVY: Look = {skin: '#f0c8a0', hair: '#5a3a24', style: 'short', jacket: '#3a6ad0', shirt: '#f4efe4', pants: '#2b2f52', shoe: '#2a1d1a', sweater: true};
const ANALYST: Look = {...LOOKS.arbiter, lanyard: undefined, jacket: '#f2efe8', shirt: '#9ad0e8'};
const KARPOV: Look = {skin: '#f0c8a8', hair: '#7a5a3c', style: 'swept', jacket: '#4a4a5e', shirt: '#eef2f4', pants: '#2b2940', shoe: '#1f1a18', tie: '#7a2a3a'};

// ---------- small props ----------
const WallClock: React.FC<{x: number; y: number; r?: number; t: number}> = ({x, y, r = 80, t}) => (
	<Obj r={5}>
		<Cut pts={ngon(x, y, r + 12, r + 12, 16, 3, 0.02)} fill={PAL.red} />
		<Cut pts={ngon(x, y, r, r, 16, 4, 0.02)} fill={PAL.cream} />
		{Array.from({length: 12}, (_, i) => {
			const a = (i / 12) * Math.PI * 2;
			return <Cut key={i} pts={strip([x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78], [x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92], 5, 5)} fill={PAL.ink} boil={0.3} seed={i} />;
		})}
		<Cut pts={strip([x, y], [x + Math.sin(t * Math.PI * 2) * r * 0.75, y - Math.cos(t * Math.PI * 2) * r * 0.75], 7, 4)} fill={PAL.ink} seed={20} />
		<Cut pts={strip([x, y], [x + Math.sin((t / 12) * Math.PI * 2) * r * 0.5, y - Math.cos((t / 12) * Math.PI * 2) * r * 0.5], 10, 6)} fill={PAL.ink} seed={21} />
	</Obj>
);

const Mug: React.FC<{x: number; y: number; c?: string; s?: number}> = ({x, y, c = PAL.cream, s = 1}) => (
	<Obj r={4}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={rect(-22, -54, 44, 54, 2)} fill={c} />
			<Cut pts={strip([22, -40], [36, -16], 8, 8)} fill={c} seed={3} />
			<Cut pts={rect(-22, -54, 44, 8, 4)} fill="#5a3420" />
		</g>
	</Obj>
);

const Steam: React.FC<{x: number; y: number}> = ({x, y}) => {
	const f = useCurrentFrame();
	return (
		<>
			{[0, 1, 2].map((i) => {
				const t = ((f + i * 23) % 60) / 60;
				return <circle key={i} cx={x + Math.sin(t * 6 + i) * 10} cy={y - t * 110} r={8 + t * 10} fill="#fff" opacity={0.35 * (1 - t)} />;
			})}
		</>
	);
};

// Paper dragon head emblem (Komodo Dragon)
const Dragon: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
	<Obj r={7}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={[[-120, -20], [-40, -90], [60, -80], [130, -40], [150, -10], [60, 0], [-60, 40]]} fill="#3aa05a" />
			<Cut pts={[[-60, 40], [60, 0], [150, 10 + open * 40], [120, 40 + open * 50], [-40, 70]]} fill="#2a7a44" seed={2} />
			<Cut pts={[[-40, -90], [-90, -170], [-10, -100]]} fill="#f6b72e" seed={3} />
			<Cut pts={[[10, -86], [0, -160], [50, -84]]} fill="#f6b72e" seed={4} />
			<Cut pts={ngon(30, -50, 18, 12, 8, 5)} fill="#fff6c8" />
			<Cut pts={ngon(34, -50, 7, 10, 6, 6)} fill={PAL.ink} />
			{[0, 1, 2].map((i) => (
				<Cut key={i} pts={[[70 + i * 24, 0], [84 + i * 24, 0], [78 + i * 24, 16 + open * 10]]} fill="#fff" seed={7 + i} />
			))}
			<Cut pts={[[-120, -20], [-60, 40], [-160, 60], [-200, 10]]} fill="#2a7a44" seed={10} />
		</g>
	</Obj>
);

const Chip: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
	<Obj r={6}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{Array.from({length: 7}, (_, i) => (
				<g key={i}>
					<Cut pts={rect(-96 + i * 30, -150, 12, 34, i)} fill="#c9c4d8" />
					<Cut pts={rect(-96 + i * 30, 116, 12, 34, i + 9)} fill="#c9c4d8" />
					<Cut pts={rect(-150, -96 + i * 30, 34, 12, i + 18)} fill="#c9c4d8" />
					<Cut pts={rect(116, -96 + i * 30, 34, 12, i + 27)} fill="#c9c4d8" />
				</g>
			))}
			<Cut pts={rect(-124, -124, 248, 248, 2)} fill="#2a2440" />
			<Cut pts={rect(-90, -90, 180, 180, 3)} fill="#3a3456" />
			{children}
		</g>
	</Obj>
);

// a game on a screen: mini board + mittens avatar + result
const GameScreen: React.FC<{w: number; h: number; result?: string; rp?: number; moves?: boolean}> = ({w, h, result, rp = 0, moves = true}) => {
	const f = useCurrentFrame();
	const bw = h * 0.86;
	const ps = moves
		? Array.from({length: 6}, (_, i) => ({k: (['P', 'N', 'B', 'P', 'R', 'Q'] as const)[i], c: Math.abs(Math.floor(rnd(i, Math.floor((f + i * 9) / 20)) * 99)) % 8, r: Math.abs(Math.floor(rnd(i, Math.floor((f + i * 9) / 20), 2) * 99)) % 8, w: i % 2 === 0}))
		: [];
	return (
		<g>
			<rect width={w} height={h} fill="#1b2a5a" />
			<MiniBoard x={h * 0.07} y={h * 0.07} w={bw} pieces={ps} />
			<CatAvatar x={h * 0.07 + bw + (w - bw - h * 0.07) / 2} y={h * 0.32} s={(w - bw) / 300} mood={result ? 'smug' : 'cute'} />
			{result && rp > 0 && (
				<g transform={`translate(${h * 0.07 + bw + (w - bw - h * 0.07) / 2} ${h * 0.72}) scale(${rp})`}>
					<rect x={-(w - bw) * 0.42} y={-h * 0.11} width={(w - bw) * 0.84} height={h * 0.22} fill={PAL.red} />
					<Label x={0} y={h * 0.07} text={result} size={h * 0.15} font={SANS} weight={700} color={PAL.cream} />
				</g>
			)}
		</g>
	);
};

// ---------- the home desk (side view): a player on an office chair, monitor on the desk ----------
const RFL = 1500;
const DeskRoom: React.FC<{
	id: string;
	cam: Cam;
	look: Look;
	pose: Pose;
	mood: Mood;
	talking?: boolean;
	screen: React.ReactNode;
	night?: number; // 0 day .. 1 night
	wall?: string;
	extra?: React.ReactNode;
	over?: React.ReactNode;
	clock?: number;
	mic?: boolean;
}> = ({id, cam, look, pose, mood, talking, screen, night = 1, wall = '#3a2a7a', extra, over, clock, mic}) => {
	const f = useCurrentFrame();
	const seatTop = RFL - 150;
	const lights: Light[] = [
		{k: 'quad', pts: [[540, 900], [980, 900], [1100, 1600], [420, 1600]], c: '#7ab8ff', p: 0.7},
		{k: 'pt', x: 760, y: 1060, r: 360, c: '#8ac8ff', p: 0.85 + nz(f / 8, 1) * 0.1},
		{k: 'cone', x: 1090, y: 1065, dir: -30, spread: 60, len: 520, c: '#ffd080', p: 0.9},
		{k: 'quad', pts: [[60, 300], [380, 300], [460, 900], [60, 900]], c: night > 0.5 ? '#5a7aff' : '#fff0c0', p: 0.5 + (1 - night) * 0.4},
	];
	return (
		<World
			cam={cam}
			bg="#2a1a5a"
			under={
				<>
					<rect x={-600} y={-600} width={2300} height={RFL + 600} fill={wall} />
					{Array.from({length: 26}, (_, i) => (
						<rect key={i} x={-600 + i * 90} y={-600} width={40} height={RFL + 600} fill={tone(wall, 1.1)} />
					))}
					<rect x={-600} y={RFL - 240} width={2300} height={240} fill={tone(wall, 0.7)} />
					<rect x={-600} y={RFL} width={2300} height={800} fill="#8a4a2c" />
					{Array.from({length: 14}, (_, i) => (
						<rect key={i} x={-600 + i * 170} y={RFL} width={8} height={800} fill="#6a3420" />
					))}
				</>
			}
			light={<Lighting id={id} ambient={0.3 + night * 0.18} lights={lights} />}
		>
			<g>
				<CityWindow x={70} y={310} w={300} h={440} night={night > 0.5} seed={2} />
			</g>
			<Shelf x={620} y={560} w={380} seed={4} />
			<Plant x={700} y={540} s={0.5} seed={9} pot="#2f9bd0" />
			{clock !== undefined && <WallClock x={860} y={380} t={clock} />}
			<OfficeChairBack />
			<Toon x={340} hip={seatTop - 16} look={look} view="q" seed={1} pose={pose} mood={mood} talking={talking} r={7} />
			<SideDesk />
			<Monitor x={760} y={1250} w={420} h={260}>
				{screen}
			</Monitor>
			<Obj r={4}>
				<Cut pts={[[520, 1250], [690, 1250], [680, 1236], [530, 1236]]} fill="#3a3456" />
			</Obj>
			<DeskLampR />
			{mic && <Mic x={560} y={1250} to={[470, 1080]} />}
			<Plant x={1150} y={RFL} s={1.1} seed={5} />
			{extra}
			{over}
		</World>
	);
};
// office chair + desk + lamp of the DeskRoom (positions fixed)
const OfficeChairBack: React.FC = () => {
	return (
		<Obj r={5}>
			<g transform={`translate(320 ${RFL})`}>
				<Cut pts={strip([-70, -4], [70, -4], 8, 8)} fill="#2a2440" />
				{[-70, 0, 70].map((wx, i) => (
					<Cut key={i} pts={ngon(wx, 4, 10, 10, 7, i)} fill="#1a1630" />
				))}
				<Cut pts={strip([0, -4], [0, -120], 14, 14)} fill="#6a6688" />
				<Cut pts={[[-70, -150], [70, -150], [64, -118], [-66, -118]]} fill={PAL.red} />
				<Cut pts={strip([-62, -140], [-92, -330], 18, 14)} fill="#3a3456" />
				<Cut pts={[[-120, -340], [-80, -350], [-58, -170], [-90, -160]]} fill={PAL.red} />
			</g>
		</Obj>
	);
};
const SideDesk: React.FC = () => (
	<Obj r={6}>
		<Cut pts={rect(520, 1250, 26, RFL - 1250, 1)} fill={tone(PAL.wood, 0.7)} />
		<Cut pts={rect(1054, 1250, 26, RFL - 1250, 2)} fill={tone(PAL.wood, 0.7)} />
		<Cut pts={rect(830, 1260, 240, 110, 3)} fill={tone(PAL.wood, 0.85)} />
		<Cut pts={rect(500, 1244, 600, 26, 4)} fill={PAL.wood} />
		<Cut pts={rect(500, 1244, 600, 7, 5)} fill={tone(PAL.wood, 1.25)} />
	</Obj>
);
const DeskLampR: React.FC = () => (
	<Obj r={5}>
		<Cut pts={[[1050, 1250], [1130, 1250], [1122, 1236], [1058, 1236]]} fill={tone(PAL.gold, 0.8)} />
		<Cut pts={strip([1090, 1240], [1060, 1130], 10, 10)} fill={PAL.gold} />
		<Cut pts={strip([1060, 1130], [1110, 1080], 10, 10)} fill={PAL.gold} />
		<Cut pts={[[1080, 1050], [1130, 1060], [1120, 1110], [1066, 1090]]} fill={PAL.gold} />
		<Halo x={1095} y={1095} r={60} c="#ffe9a8" o={0.5} />
	</Obj>
);

// ---------- Mittens at the game table (behind the board) ----------
const B0 = mkBoard(540, 1110, 800, 520, 0.8);
const CatTable: React.FC<{id: string; cam: Cam; mood?: CatMood; ps?: BP[]; plane?: React.ReactNode; over?: React.ReactNode; paw?: number; look?: Pt; talk?: number; lights?: Light[]; noBoard?: boolean; fg?: React.ReactNode; tilt?: number}> = ({
	id,
	cam,
	mood = 'cute',
	ps = [],
	plane,
	over,
	paw = 0,
	look = [0, 0.6],
	talk = 0,
	lights = [],
	noBoard,
	fg,
	tilt = 0,
}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#2a1d4a" under={<DenUnder table={false} />} fg={fg} light={<Lighting id={id} ambient={0.42} lights={denLights(f, lights)} />}>
			<DenProps />
			<DenLamp />
			<ChairBack x={540} hip={780} c="#7a3a6a" w={340} />
			<Cat x={540} y={800} s={1.3} mood={mood} paw={paw} look={look} talk={talk} seed={1} tilt={tilt} />
			<DenTable />
			{!noBoard && <BoardBase b={B0} seed={3} />}
			{plane}
			<Pieces b={B0} ps={ps} />
			{over}
		</World>
	);
};

// Mittens sitting ON the table (M01 / M22: the loop frame)
const OnTable: React.FC<{id: string; cam: Cam; mood: CatMood; paw?: number; pawL?: number; talk?: number; over?: React.ReactNode; under?: React.ReactNode; catY?: number; catS?: number; show?: number}> = ({id, cam, mood, paw = 0, pawL = 0, talk = 0, over, under, catY = 1300, catS = 1.25, show = 1}) => {
	const f = useCurrentFrame();
	const b = mkBoard(860, 1050, 300, 190, 0.8);
	return (
		<World cam={cam} bg="#2a1d4a" under={<DenUnder />} light={<Lighting id={id} ambient={0.42} lights={denLights(f, [{k: 'pt', x: 540, y: 900, r: 380, c: '#ffd890', p: 0.5}])} />}>
			<DenProps />
			<DenLamp />
			<BoardBase b={b} seed={7} />
			<Pieces b={b} ps={START.filter((p) => p.r === 0 || p.r === 7 || (p.r === 1 && p.c % 2) || (p.r === 6 && p.c % 2 === 0))} r={3} />
			{under}
			{show > 0.01 && (
				<g transform={`translate(540 ${catY}) scale(${show}) translate(-540 ${-catY})`}>
					<Cat x={540} y={catY} s={catS} mood={mood} paw={paw} pawL={pawL} talk={talk} seed={2} />
				</g>
			)}
			{over}
		</World>
	);
};

// ---------- stage with curtains ----------
const StageSet: React.FC<{id: string; cam: Cam; lights: Light[]; children: React.ReactNode; amb?: number; cans?: number[]; floor?: number}> = ({id, cam, lights, children, amb = 0.55, cans = [], floor = 1500}) => (
	<World cam={cam} bg="#101a52" under={<StageUnder floor={floor} />} light={<Lighting id={id} ambient={amb} lights={lights} />}>
		{cans.map((a, i) => (
			<SpotCan key={i} x={[140, 540, 940][i % 3]} y={60} a={a} />
		))}
		{children}
		<StageCurtains />
	</World>
);

// ======================= M01 =======================
// "Esta gatita tenía un punto de rating."
export const M01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 160, 1.25],
		[d, 0, 120, 1.32],
	]);
	const c = cue('M01', 'un punto');
	return (
		<OnTable
			id="m01"
			cam={cam}
			mood={f > c ? 'happy' : 'cute'}
			paw={prog(f, c - 6, c + 6) * 0.8}
			over={<Card x={540} y={480} w={420} h={170} size={110} text="1" sub="PUNTO DE RATING" p={pop(f, c, 12)} c={PAL.gold} rot={-3} />}
		/>
	);
};

// ======================= M02 =======================
// "Uno, el más bajo posible": the rating ladder, camera tilts down to Mittens on the lowest rung.
const RUNGS = ['3000', '2500', '2000', '1500', '1000', '500', '1'];
export const M02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const y = (i: number) => -1900 + i * 520;
	const cam = useCam([
		[0, 0, y(1) - 960 + 200, 1.0],
		[d * 0.75, 0, y(6) - 960 + 60, 1.0],
		[d, 0, y(6) - 960 + 40, 1.05],
	]);
	const who: (Look | null)[] = [LOOKS.hikaru, null, PLAYER, null, PRESENTER, null, null];
	return (
		<World
			cam={cam}
			bg="#22165a"
			under={
				<>
					<rect x={-600} y={-3000} width={2300} height={5000} fill="#2a1d6a" />
					{Array.from({length: 26}, (_, i) => (
						<rect key={i} x={-600 + i * 90} y={-3000} width={40} height={5000} fill="#30227a" />
					))}
					<rect x={-600} y={y(6) + 220} width={2300} height={900} fill="#7a3f24" />
				</>
			}
			light={<Lighting id="m02" ambient={0.4} lights={[{k: 'cone', x: 540, y: y(6) - 600, spread: 40, len: 900, c: '#ffe2a0', dust: true}, {k: 'pt', x: 540, y: cam.y + 600, r: 700, c: '#9ab8ff', p: 0.5}]} />}
		>
			{/* the ladder: two rails + numbered rungs */}
			<Obj r={6}>
				<Cut pts={strip([170, -2400], [170, y(6) + 220], 30, 30)} fill="#c98a3e" />
				<Cut pts={strip([910, -2400], [910, y(6) + 220], 30, 30)} fill="#c98a3e" seed={2} />
			</Obj>
			{RUNGS.map((t, i) => (
				<g key={t}>
					<Obj r={6}>
						<Cut pts={rect(150, y(i), 780, 44, i)} fill={i === 6 ? PAL.red : '#e8a84a'} />
						<Cut pts={rect(150, y(i), 780, 10, i + 10)} fill={tone(i === 6 ? PAL.red : '#e8a84a', 1.25)} />
					</Obj>
					<Card x={i % 2 ? 300 : 780} y={y(i) - 110} w={220} h={100} size={64} text={t} c={i === 6 ? PAL.gold : PAL.cream} rot={i % 2 ? -4 : 4} />
					{who[i] && <Toon x={i % 2 ? 700 : 360} ground={y(i)} s={0.85} look={who[i]!} view="front" seed={i} pose={{armN: [-20, 30], armF: [20, 30]}} mood="calm" r={6} />}
				</g>
			))}
			<Cat x={540} y={y(6)} s={1.0} mood={f > d * 0.7 ? 'happy' : 'cute'} paw={prog(f, d * 0.72, d * 0.8) * (0.7 + Math.sin(f / 4) * 0.15)} look={[0, -0.6]} seed={3} />
		</World>
	);
};

// ======================= M03 =======================
// "Chess.com la presentó el 1 de enero de 2023": new year, a presenter unveils Mittens on the wall screen.
const Studio: React.FC<{id: string; cam: Cam; children?: React.ReactNode; fireworks?: boolean; cal: {from: string; to: string; p: number; month: string}; screen: React.ReactNode; pose: Pose; mood: Mood; talking?: boolean}> = ({id, cam, children, fireworks, cal, screen, pose, mood, talking}) => {
	const f = useCurrentFrame();
	return (
		<World
			cam={cam}
			bg="#22165a"
			under={
				<>
					<rect x={-600} y={-600} width={2300} height={2200} fill="#1f5a7a" />
					{Array.from({length: 26}, (_, i) => (
						<rect key={i} x={-600 + i * 90} y={-600} width={40} height={2200} fill="#22668a" />
					))}
					<rect x={-600} y={1600} width={2300} height={800} fill="#3a2a4a" />
					{Array.from({length: 14}, (_, i) => (
						<rect key={i} x={-600 + i * 170} y={1600} width={8} height={800} fill="#2a1e38" />
					))}
				</>
			}
			light={
				<Lighting
					id={id}
					ambient={0.42}
					lights={[
						{k: 'quad', pts: [[360, 560], [1000, 560], [1100, 1700], [300, 1700]], c: '#8ab4ff', p: 0.7},
						{k: 'quad', pts: [[40, 240], [340, 240], [420, 1000], [40, 1000]], c: '#ff9ad0', p: 0.4 + nz(f / 6, 1) * 0.15},
					]}
				/>
			}
		>
			<CityWindow x={40} y={240} w={300} h={420} night seed={5} />
			{fireworks && (
				<svg x={40} y={240} width={300} height={420} viewBox="40 240 300 420">
					<Fireworks x0={70} x1={310} y0={280} y1={520} n={6} seed={2} />
				</svg>
			)}
			<Calendar x={190} y={800} from={cal.from} to={cal.to} p={cal.p} month={cal.month} s={0.9} />
			<BigScreen x={700} y={560} w={560} h={360}>
				{screen}
			</BigScreen>
			<Toon x={330} ground={1640} s={1.1} look={PRESENTER} view="q" seed={4} pose={pose} mood={mood} talking={talking} r={7} />
			<Plant x={1000} y={1640} s={1.2} seed={8} />
			{children}
		</World>
	);
};
const Unveil: React.FC<{w: number; h: number; p: number; mood?: CatMood; gone?: number}> = ({w, h, p, mood = 'happy', gone = 0}) => (
	<g>
		<rect width={w} height={h} fill="#22306a" />
		{Array.from({length: 8}, (_, i) => (
			<rect key={i} x={i * (w / 8)} width={w / 16} height={h} fill="#26367a" />
		))}
		{gone < 1 && (
			<g transform={`translate(${w / 2} ${h * 0.5}) scale(${p * (1 - gone)}) translate(${-w / 2} ${-h * 0.5})`}>
				<CatAvatar x={w / 2} y={h * 0.45} s={1.2} mood={mood} />
				<rect x={w / 2 - 150} y={h * 0.78} width={300} height={56} fill={PAL.gold} />
				<Label x={w / 2} y={h * 0.78 + 44} text="MITTENS" size={46} font={SANS} weight={700} color={PAL.ink} />
			</g>
		)}
		{gone > 0 && <Label x={w / 2} y={h * 0.6} text="?" size={200 * gone} font={SANS} weight={700} color={PAL.cream} />}
	</g>
);
export const M03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('M03', 'enero');
	const pres = cue('M03', 'presento');
	const cam = useCam([
		[0, 0, -40, 1.12],
		[d, -20, -20, 1.2],
	]);
	return (
		<Studio
			id="m03"
			cam={cam}
			fireworks
			cal={{from: '31', to: '1', p: prog(f, c - 10, c + 6), month: f > c ? 'ENE 2023' : 'DIC 2022'}}
			screen={<Unveil w={560} h={360} p={pop(f, pres, 14)} />}
			pose={{armN: [-100 * prog(f, pres - 8, pres + 6), 20], handN: 'open', armF: [10, 20]}}
			mood="grin"
			talking
		>
			<Confetti n={30} from={pres} seed={3} area={[400, 1000, 1640]} />
		</Studio>
	);
};

// ======================= M04 =======================
// "con el nombre de Mittens, junto a otros cuatro bots con forma de gato."
export const M04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const others = cue('M04', 'otros');
	const FL = 1500;
	const cam = useCam([
		[0, 0, 80, 1.5],
		[others - 4, 0, 60, 1.45],
		[others + 20, 0, 20, 1.0],
		[d, 0, 0, 1.03],
	]);
	const xs = [130, 330, 750, 950];
	return (
		<StageSet
			id="m04"
			cam={cam}
			cans={[-8, 0, 8]}
			lights={[
				{k: 'cone', x: 540, y: 60, spread: 24, len: 1500, c: '#fff0b0', dust: true},
				...xs.map((x): Light => ({k: 'cone', x: x < 540 ? 140 : 940, y: 60, dir: deg(x - (x < 540 ? 140 : 940), 1200), spread: 18, len: 1400, c: '#a8d0ff', p: prog(f, others, others + 12) * 0.8})),
			]}
		>
			{/* pedestals */}
			{[...xs, 540].map((x, i) => (
				<Obj key={i} r={6}>
					<Cut pts={rect(x - 90, FL - (i === 4 ? 200 : 140), 180, i === 4 ? 200 : 140, i)} fill={i === 4 ? PAL.red : PAL.violet} />
					<Cut pts={rect(x - 100, FL - (i === 4 ? 214 : 154), 200, 22, i + 9)} fill={tone(i === 4 ? PAL.red : PAL.violet, 1.3)} />
				</Obj>
			))}
			{xs.map((x, i) => {
				const p = pop(f, others + i * 4, 12);
				return p > 0.01 ? (
					<g key={i} transform={`translate(${x} ${FL - 154}) scale(${p}) translate(${-x} ${-(FL - 154)})`}>
						<Tinted i={i}>
							<Cat x={x} y={FL - 154} s={0.6} mood={(['smug', 'cute', 'happy', 'cute'] as CatMood[])[i]} seed={10 + i} facing={x < 540 ? 1 : -1} look={[x < 540 ? 0.6 : -0.6, 0]} />
						</Tinted>
					</g>
				) : null;
			})}
			<Cat x={540} y={FL - 214} s={0.85} mood="happy" paw={0.6 + Math.sin(f / 5) * 0.15} seed={2} />
			<Card x={540} y={FL - 120} w={170} h={60} size={30} text="MITTENS" p={pop(f, cue('M04', 'mittens'), 12)} c={PAL.gold} />
			<Card x={540} y={380} w={260} h={140} size={100} text="+4" p={pop(f, others + 6, 12)} c={PAL.cream} rot={-4} />
		</StageSet>
	);
};

// ======================= M05 =======================
// "Los jugadores que la desafiaban empezaron a perder,"
export const M05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const lose = cue('M05', 'perder');
	const t = prog(f, lose - 6, lose + 8);
	const cam = useCam([
		[0, 100, 120, 1.25],
		[d, 120, 140, 1.35],
	]);
	return (
		<DeskRoom
			id="m05"
			cam={cam}
			look={PLAYER}
			mood={t > 0.5 ? 'shock' : 'focus'}
			pose={seated({lean: 14 - t * 10, armN: [lerp(70, -150, t), lerp(60, 140, t)], armF: [lerp(60, -140, t), lerp(70, 130, t)], eye: [1, 0.2]})}
			screen={<GameScreen w={420} h={260} result="0-1" rp={pop(f, lose, 12)} moves={f < lose} />}
		/>
	);
};

// ======================= M06 =======================
// "y tardaban mucho en hacerlo": time-lapse at the same desk, day turns to night, mugs pile up.
export const M06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const t = f / d;
	const cam = useCam([
		[0, 40, -20, 1.1],
		[d, 40, -40, 1.14],
	]);
	const mugs = Math.floor(t * 5);
	return (
		<DeskRoom
			id="m06"
			cam={cam}
			look={PLAYER}
			mood={t > 0.6 ? 'sad' : 'tense'}
			night={Math.floor(f / 10) % 2 ? 1 : 0}
			clock={f / 6}
			pose={seated({lean: 10 + t * 20, armN: [60, 70], armF: [70 + t * 30, 60], tilt: t * 14, eye: [1, 0.5]})}
			screen={<GameScreen w={420} h={260} />}
			extra={
				<>
					{Array.from({length: mugs}, (_, i) => (
						<Mug key={i} x={590 + i * 34} y={1244 - (i % 2) * 0} c={[PAL.cream, PAL.red, PAL.teal, PAL.gold, PAL.cream][i]} s={0.8} />
					))}
					<Steam x={590 + (mugs - 1) * 34} y={1190} />
					<Card x={860} y={170} w={280} h={100} size={56} text="Y SIGUE..." p={pop(f, 20, 12)} c={PAL.cream} rot={4} />
				</>
			}
		/>
	);
};

// ======================= M07 =======================
// "Mittens cambiaba piezas, empujaba peones": trades on the board, then her paw pushes a pawn.
const MID: BP[] = [
	{k: 'K', c: 6, r: 0, w: true}, {k: 'R', c: 3, r: 0, w: true}, {k: 'N', c: 2, r: 2, w: true}, {k: 'P', c: 0, r: 1, w: true}, {k: 'P', c: 1, r: 1, w: true}, {k: 'P', c: 5, r: 1, w: true}, {k: 'P', c: 6, r: 1, w: true}, {k: 'P', c: 7, r: 1, w: true},
	{k: 'K', c: 6, r: 7, w: false}, {k: 'R', c: 3, r: 7, w: false}, {k: 'N', c: 3, r: 4, w: false}, {k: 'P', c: 0, r: 6, w: false}, {k: 'P', c: 1, r: 6, w: false}, {k: 'P', c: 5, r: 6, w: false}, {k: 'P', c: 6, r: 6, w: false}, {k: 'P', c: 7, r: 5, w: false},
];
export const M07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const tr = cue('M07', 'cambiaba');
	const pu = cue('M07', 'empujaba');
	// white knight takes on d5, black rook takes back (trade)
	const n1 = prog(f, tr, tr + 12);
	const r1 = prog(f, tr + 16, tr + 28);
	const ps: BP[] = MID.filter((p) => !(p.k === 'N' && !p.w && f > tr + 10) && !(p.k === 'N' && p.w && f > tr + 26)).map((p) => {
		if (p.k === 'N' && p.w) return {...p, c: lerp(2, 3, n1), r: lerp(2, 4, n1), hop: Math.sin(n1 * Math.PI) * 60};
		if (p.k === 'R' && !p.w) return {...p, r: lerp(7, 4, r1)};
		if (p.k === 'P' && !p.w && p.c === 7) return {...p, r: lerp(5, 4, prog(f, pu, pu + 10))};
		return p;
	});
	const pawn = B0.at(7, lerp(5, 4, prog(f, pu, pu + 10)));
	const reach = f < pu - 14 ? 0 : f < pu + 12 ? prog(f, pu - 14, pu - 2) : 1 - prog(f, pu + 14, pu + 26);
	const cam = useCam([
		[0, 0, 60, 1.3],
		[d, 60, 40, 1.38],
	]);
	return (
		<CatTable
			id="m07"
			cam={cam}
			mood={f > tr + 26 ? 'smug' : 'cute'}
			look={[0.4, 1]}
			ps={ps}
			plane={<BArrow b={B0} from={[2, 2]} to={[3, 4]} p={prog(f, tr - 12, tr)} c={PAL.gold} w={12} />}
			over={
				<>
					{reach > 0.01 && <CatPaw from={[620, 560]} to={[lerp(640, pawn[0], reach), lerp(600, pawn[1] - 70, reach)]} />}
					<Card x={340} y={540} w={300} h={100} size={56} text="CAMBIO" p={pop(f, tr + 14, 12)} c={PAL.gold} rot={-4} />
				</>
			}
		/>
	);
};

// ======================= M09 =======================
// "y estiraba cada partida durante decenas de jugadas": the score sheet unrolls off the table.
export const M09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const t = prog(f, 6, d - 10);
	const n = Math.round(lerp(20, 94, t));
	const len = lerp(80, 760, t);
	const cam = useCam([
		[0, 0, 80, 1.2],
		[d, 0, 220, 1.15],
	]);
	return (
		<CatTable
			id="m09"
			cam={cam}
			mood={t > 0.4 ? 'smug' : 'cute'}
			look={[0.6, 1]}
			ps={MID.filter((p) => p.r !== 4)}
			over={
				<>
					<Obj r={6}>
						<Cut pts={[[700, 1300], [940, 1300], [960, 1470], [940, 1470 + len * 0.6], [700, 1470 + len * 0.6], [680, 1470]]} fill={PAL.cream} />
						{Array.from({length: Math.floor(len / 30)}, (_, i) => (
							<g key={i}>
								<Label x={730} y={1330 + i * 30} text={`${n - Math.floor(len / 30) + i + 1}.`} size={20} font={SANS} weight={700} color="#8a7a9a" anchor="start" />
								<Cut pts={rect(780, 1316 + i * 30, 60 + ((i * 37) % 50), 6, i)} fill="#b8a8c8" boil={0.3} />
								<Cut pts={rect(860, 1316 + i * 30, 40 + ((i * 23) % 40), 6, i + 50)} fill="#b8a8c8" boil={0.3} />
							</g>
						))}
						<Cut pts={ngon(820, 1470 + len * 0.6, 130, 30, 12, 4)} fill={tone(PAL.cream, 0.9)} />
					</Obj>
					<Card x={250} y={1250} w={300} h={150} size={96} text={String(n)} sub="JUGADAS" p={pop(f, 2, 12)} c={PAL.gold} rot={-3} />
				</>
			}
		/>
	);
};

// ======================= M10 =======================
// "un estilo que muchos compararon con el del campeón soviético Anatoli Kárpov": Mittens copies the portrait's pose.
export const M10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const k = cue('M10', 'karpov');
	const cmp = cue('M10', 'compararon');
	const FL = 1560;
	const cam = useCam([
		[0, -20, -60, 1.1],
		[d, 20, -20, 1.2],
	]);
	const mimic = prog(f, cmp, cmp + 14);
	return (
		<World
			cam={cam}
			bg="#3a1d2a"
			under={
				<>
					<rect x={-600} y={-600} width={2300} height={FL + 600} fill="#7a2a3a" />
					{Array.from({length: 26}, (_, i) => (
						<rect key={i} x={-600 + i * 90} y={-600} width={40} height={FL + 600} fill="#842e40" />
					))}
					<rect x={-600} y={FL - 300} width={2300} height={300} fill="#5a1e2c" />
					<rect x={-600} y={FL - 308} width={2300} height={12} fill={PAL.gold} />
					<rect x={-600} y={FL} width={2300} height={800} fill="#3a2a4a" />
				</>
			}
			light={
				<Lighting
					id="m10"
					ambient={0.48}
					lights={[
						{k: 'cone', x: 360, y: 180, spread: 40, len: 900, c: '#ffe2a0', dust: true},
						{k: 'cone', x: 820, y: 700, spread: 40, len: 900, c: '#ffe2a0', p: 0.8},
					]}
				/>
			}
		>
			{/* picture lamp above the frame */}
			<Obj r={4}>
				<Cut pts={[[280, 170], [440, 170], [430, 196], [290, 196]]} fill={PAL.gold} />
				<Halo x={360} y={196} r={80} c="#ffe9a8" o={0.6} />
			</Obj>
			<Frame x={150} y={220} w={420} h={560} c={PAL.gold} seed={4}>
				<rect x={150} y={220} width={420} height={560} fill="#3a5a7a" />
				<Toon x={360} ground={1000} s={1.25} look={KARPOV} view="q" seed={12} pose={{armN: [40, 140], armF: [20, 60], tilt: 6, handN: 'fist', eye: [0.6, 0.2]}} mood="focus" r={5} />
			</Frame>
			<Card x={360} y={860} w={300} h={110} size={58} text="KÁRPOV" sub="CAMPEÓN SOVIÉTICO" p={pop(f, k - 30, 12)} c={PAL.cream} />
			{/* Mittens on a stool, copying the pose */}
			<Obj r={6}>
				<Cut pts={rect(720, FL - 300, 30, 300, 1)} fill="#6a3a1c" />
				<Cut pts={rect(890, FL - 300, 30, 300, 2)} fill="#6a3a1c" />
				<Cut pts={rect(690, FL - 320, 260, 36, 3)} fill={PAL.wood} />
			</Obj>
			<Cat x={820} y={FL - 320} s={1.05} mood={mimic > 0.5 ? 'smug' : 'cute'} paw={0.55 * mimic} pawAng={-40 * mimic} tilt={6 * mimic} look={[-0.6, -0.2]} seed={4} facing={-1} />
			<Toon x={-60} ground={FL + 20} s={1.2} look={PLAYER} view="q" seed={6} pose={{armN: [10, 120], armF: [-10, 30], tilt: -6, eye: [1, -0.3]}} mood="smile" r={7} />
		</World>
	);
};

// ======================= M11 =======================
// "Mientras tanto, se burlaba del rival con mensajes": the opponent's phone, mocking bubbles pop in.
export const M11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const m = cue('M11', 'mensajes');
	const bubbles = [m - 34, m - 16, m, m + 14];
	const cam = useCam([
		[0, 0, 20, 1.05],
		[d, 0, -10, 1.12],
	]);
	const kinds = ['laugh', 'fire', 'laugh', 'clap'] as const;
	return (
		<World cam={cam} bg="#2a1d4a" under={<DenUnder table={false} wall="#3a2a7a" />} light={<Lighting id="m11" ambient={0.5} lights={[{k: 'pt', x: 540, y: 900, r: 600, c: '#aac8ff', p: 0.9}]} />}>
			<DenProps seed={3} />
			<Toon x={540} ground={2500} s={2.2} look={PLAYER} view="front" seed={3} pose={{armN: [-10, 120], armF: [-10, 120]}} mood={f > m ? 'tense' : 'focus'} r={8} />
			<Phone x={540} y={980} s={1.45} rot={nz(f / 30, 2) * 2}>
				<rect width={300} height={560} fill="#f4efe6" />
				<rect width={300} height={70} fill={PAL.violet} />
				<CatAvatar x={44} y={35} s={0.26} mood="smug" />
				<Label x={90} y={46} text="MITTENS" size={26} font={SANS} weight={700} color={PAL.cream} anchor="start" />
				{bubbles.map((t, i) => {
					const p = pop(f, t, 10);
					if (p <= 0.01) return null;
					const y = 110 + i * 110;
					return (
						<g key={i} transform={`translate(30 ${y}) scale(${p})`}>
							<rect x={0} y={0} width={200} height={90} rx={20} fill={i % 2 ? '#ffd6e6' : '#e0e8ff'} />
							<g transform="translate(60 45) scale(0.8)">
								<Emoji x={0} y={0} kind={kinds[i]} seed={i} />
							</g>
							<g transform="translate(140 45) scale(0.8)">
								<Emoji x={0} y={0} kind={kinds[(i + 1) % 4]} seed={i + 5} />
							</g>
						</g>
					);
				})}
			</Phone>
		</World>
	);
};

// ======================= M12 =======================
// "escritos por un equipo de guionistas": three writers typing, pages flying.
export const M12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 60, 1.15],
		[d, 0, 20, 1.08],
	]);
	const xs = [230, 540, 850];
	const looks: Look[] = [LEVY, {...LOOKS.host, jacket: '#d84b8a'}, {...LOOKS.runner, jacket: '#2f9b6a', glasses: false}];
	return (
		<World cam={cam} bg="#2a1d4a" under={<DenUnder table={false} wall="#2a5a7a" />} light={<Lighting id="m12" ambient={0.4} lights={[{k: 'cone', x: 540, y: 100, spread: 70, len: 1400, c: '#ffe6a8', dust: true}]} />}>
			{/* whiteboard with the cat sketch */}
			<Obj r={6}>
				<Cut pts={rect(260, 120, 560, 320, 2)} fill="#f4f4ee" />
				<Cut pts={rect(260, 430, 560, 16, 3)} fill="#9a9ab0" />
			</Obj>
			<g transform="translate(400 380) scale(0.5)" opacity={0.85}>
				<Cat x={0} y={0} s={1} mood="smug" headOnly seed={9} />
			</g>
			<Label x={650} y={270} text="IDEAS" size={50} font={SANS} weight={700} color={PAL.red} />
			<Cut pts={strip([560, 320], [740, 320], 6, 6)} fill={PAL.blue} boil={0.6} />
			<Cut pts={strip([560, 370], [700, 370], 6, 6)} fill={PAL.blue} boil={0.6} seed={2} />
			<DenLamp />
			{xs.map((x, i) => (
				<g key={i}>
					<ChairBack x={x} hip={1010} c={['#7a3a6a', '#3a6a7a', '#7a5a2a'][i]} w={220} />
					<Toon x={x} hip={1010} s={0.95} look={looks[i]} view="front" seed={20 + i} pose={seated({armN: [60 + Math.sin(f / 2 + i) * 8, 70], armF: [60 + Math.cos(f / 2.3 + i) * 8, 70]})} mood={i === 1 ? 'grin' : 'smile'} r={6} />
				</g>
			))}
			{/* long table, front view */}
			<Obj r={6}>
				<Cut pts={[[-40, 960], [1120, 960], [1160, 1120], [-80, 1120]]} fill={PAL.wood} />
				<Cut pts={rect(-80, 1120, 1240, 40, 2)} fill={tone(PAL.wood, 0.75)} />
				<Cut pts={rect(-40, 1160, 40, 500, 3)} fill="#6a3a1c" />
				<Cut pts={rect(1080, 1160, 40, 500, 4)} fill="#6a3a1c" />
			</Obj>
			{xs.map((x, i) => (
				<Obj key={i} r={5}>
					<Cut pts={[[x - 110, 1000], [x + 110, 1000], [x + 96, 860], [x - 96, 860]]} fill="#c9c4d8" />
					<Cut pts={ngon(x, 930, 20, 18, 8, i)} fill="#f4efe6" />
				</Obj>
			))}
			{/* pages flying up */}
			{Array.from({length: 7}, (_, i) => {
				const t = ((f + i * 13) % 50) / 50;
				const x0 = xs[i % 3];
				return (
					<g key={i} transform={`translate(${x0 + rnd(i, 3) * 200 * t} ${880 - t * 700}) rotate(${t * 200 * rnd(i, 4)})`} opacity={t < 0.8 ? 1 : (1 - t) * 5}>
						<Obj r={3}>
							<Cut pts={rect(-30, -40, 60, 80, i)} fill={PAL.cream} />
							<Cut pts={rect(-20, -24, 40, 5, i + 10)} fill="#8a8aa0" boil={0.3} />
							<Cut pts={rect(-20, -8, 30, 5, i + 20)} fill="#8a8aa0" boil={0.3} />
						</Obj>
					</g>
				);
			})}
			<Card x={540} y={1420} w={420} h={120} size={70} text="GUIONISTAS" p={pop(f, cue('M12', 'guionistas'), 12)} c={PAL.gold} />
		</World>
	);
};

// ======================= M13 =======================
// "El rumor llegó a los grandes": a night facade, windows light up one by one, Mittens on the roof.
export const M13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 140, 1.08],
		[d, 0, 40, 1.0],
	]);
	const win: Pt[] = [];
	for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) win.push([160 + c * 300, 620 + r * 360]);
	const order = [7, 3, 5, 1, 8, 0, 4, 6, 2];
	const looks = [LOOKS.hikaru, PLAYER, LEVY, PRESENTER, LOOKS.gukesh, ANALYST, LOOKS.host, KARPOV, LOOKS.runner];
	return (
		<World
			cam={cam}
			bg="#0e1440"
			sky={
				<>
					<rect x={-400} y={-400} width={1900} height={2800} fill="#121a52" />
					<Cut pts={ngon(880, 180, 70, 70, 14, 2, 0.02)} fill="#fff4c8" />
				</>
			}
			under={
				<>
					<rect x={40} y={420} width={1000} height={1700} fill="#5b3aa8" />
					{Array.from({length: 12}, (_, i) => (
						<rect key={i} x={40} y={440 + i * 120} width={1000} height={8} fill="#4a2e90" />
					))}
					<rect x={20} y={400} width={1040} height={40} fill="#3a2478" />
				</>
			}
			light={<Lighting id="m13" ambient={0.5} lights={win.map(([x, y], i): Light => ({k: 'quad', pts: [[x, y], [x + 160, y], [x + 220, y + 300], [x - 60, y + 300]], c: '#ffd880', p: prog(f, order.indexOf(i) * 5, order.indexOf(i) * 5 + 6) * 0.8}))} />}
		>
			{win.map(([x, y], i) => {
				const on = prog(f, order.indexOf(i) * 5, order.indexOf(i) * 5 + 6);
				const id = `m13w${i}`;
				return (
					<g key={i}>
						<Obj r={5}>
							<Cut pts={rect(x - 14, y - 14, 188, 248, i)} fill="#f2e4c8" />
						</Obj>
						<rect x={x} y={y} width={160} height={220} fill={on > 0.5 ? '#ffd880' : '#1a2a6a'} />
						<defs>
							<clipPath id={id}>
								<rect x={x} y={y} width={160} height={220} />
							</clipPath>
						</defs>
						{on > 0.5 && (
							<g clipPath={`url(#${id})`}>
								<Toon x={x + 80} ground={y + 420} s={0.62} look={looks[i]} view="front" seed={40 + i} pose={{armN: [-20, 40], armF: [20, 40]}} mood={i % 2 ? 'shock' : 'smile'} r={4} />
							</g>
						)}
						{on > 0.5 && i % 3 === 1 && <Bubble x={x + 70} y={y - 110} w={170} h={80} tx={x + 100} ty={y + 30} p={prog(f, order.indexOf(i) * 5 + 6, order.indexOf(i) * 5 + 16)} seed={i}>
							<Label x={x + 155} y={y - 56} text="¿MITTENS?" size={30} font={SANS} weight={700} color={PAL.ink} />
						</Bubble>}
					</g>
				);
			})}
			<Cat x={540} y={400} s={0.75} mood="smug" seed={7} look={[0, 0.8]} />
		</World>
	);
};

// ======================= M14 =======================
// "El youtuber de ajedrez Levy Rozman perdió contra ella."
export const M14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const lose = cue('M14', 'perdio');
	const t = prog(f, lose - 4, lose + 10);
	const cam = useCam([
		[0, 60, 80, 1.2],
		[d, 90, 120, 1.3],
	]);
	return (
		<DeskRoom
			id="m14"
			cam={cam}
			look={LEVY}
			wall="#24305e"
			mic
			mood={t > 0.5 ? 'shock' : 'smile'}
			talking={f < lose}
			pose={seated({lean: 10 - t * 12, armN: [lerp(60, -160, t), lerp(60, 150, t)], armF: [lerp(50, -150, t), lerp(60, 140, t)], eye: [0.8, 0]})}
			screen={<GameScreen w={420} h={260} result="0-1" rp={pop(f, lose, 12)} moves={f < lose} />}
			over={<Card x={540} y={560} w={440} h={110} size={62} text="LEVY ROZMAN" sub="YOUTUBER" p={pop(f, cue('M14', 'levi'), 12)} c={PAL.cream} rot={-3} />}
		/>
	);
};

// ======================= M15 =======================
// "Hikaru Nakamura, uno de los mejores jugadores del planeta, solo consiguió un empate."
export const M15: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const best = cue('M15', 'mejores');
	const tie = cue('M15', 'empate');
	const shrug = prog(f, tie - 6, tie + 6);
	const cam = useCam([
		[0, 60, 120, 1.25],
		[tie - 10, 90, 100, 1.2],
		[d, 120, 140, 1.32],
	]);
	return (
		<DeskRoom
			id="m15"
			cam={cam}
			look={LOOKS.hikaru}
			mic
			mood={shrug > 0.5 ? 'tense' : 'focus'}
			talking={f > best && f < tie}
			pose={seated({lean: 12 - shrug * 10, armN: [lerp(60, -40, shrug), lerp(60, 120, shrug)], armF: [lerp(50, -30, shrug), lerp(70, 120, shrug)], handN: shrug > 0.5 ? 'open' : 'fist', handF: shrug > 0.5 ? 'open' : 'fist', eye: [0.8, 0]})}
			screen={<GameScreen w={420} h={260} result="½-½" rp={pop(f, tie, 12)} moves={f < tie} />}
			over={
				<>
					<Card x={540} y={560} w={440} h={110} size={62} text="HIKARU NAKAMURA" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
					<Card x={330} y={720} w={300} h={90} size={46} text="ÉLITE MUNDIAL" p={pop(f, best, 12)} c={PAL.teal} ink={PAL.cream} rot={3} />
					<Card x={800} y={760} w={280} h={110} size={70} text="EMPATE" p={pop(f, tie + 4, 12)} c={PAL.gold} rot={4} />
				</>
			}
		/>
	);
};

// ======================= M17 =======================
// "Ese mes, la gatita fue desafiada casi cuarenta millones de veces": a wall of screens multiplies, the counter climbs.
export const M17: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('M17', 'millones');
	const t = prog(f, 4, c + 10);
	const N = 30;
	const shown = Math.floor(t * N);
	const cam = useCam([
		[0, 0, 0, 1.35],
		[d, 0, 0, 1.0],
	]);
	return (
		<StageSet id="m17" cam={cam} amb={0.5} lights={[{k: 'cone', x: 540, y: 60, spread: 60, len: 1600, c: '#fff0b0', dust: true}, {k: 'pt', x: 540, y: 900, r: 700, c: '#8ab4ff', p: 0.8}]}>
			{Array.from({length: N}, (_, i) => {
				const p = i < shown ? pop(f, (i / N) * (c + 10 - 4) + 4, 8) : 0;
				const seq = [12, 7, 17, 2, 22, 13, 8, 18, 3, 23, 11, 6, 16, 1, 21, 14, 9, 19, 4, 24, 10, 5, 15, 0, 20, 25, 26, 27, 28, 29];
				const j = seq[i];
				const xx = 90 + (j % 5) * 225;
				const yy = 380 + Math.floor(j / 5) * 170;
				return p > 0.01 ? (
					<g key={i} transform={`translate(${xx} ${yy}) scale(${p})`}>
						<Obj r={4}>
							<Cut pts={rect(-100, -70, 200, 140, i)} fill="#211c36" />
							<rect x={-88} y={-58} width={176} height={116} fill="#1b2a5a" />
							<MiniBoard x={-80} y={-50} w={100} />
							<CatAvatar x={52} y={-10} s={0.3} mood={i % 3 ? 'smug' : 'happy'} />
						</Obj>
					</g>
				) : null;
			})}
			<Cat x={540} y={350} s={0.7} mood="happy" paw={0.5 + Math.sin(f / 4) * 0.2} seed={5} />
			<Card x={540} y={1430} w={600} h={160} size={96} text={fmtN(lerp(0, 40000000, t))} sub="PARTIDAS" p={pop(f, 6, 12)} c={PAL.gold} />
			<Toon x={120} ground={1700} s={1.2} look={PLAYER} view="back" seed={30} pose={{armN: [-150, 10], armF: [-140, 10], handN: 'open', handF: 'open'}} r={7} />
			<Toon x={960} ground={1700} s={1.2} look={LEVY} view="back" seed={31} pose={{armN: [-20, 40], armF: [-150, 20]}} r={7} />
		</StageSet>
	);
};

// ======================= M18 =======================
// "Chess.com nunca explicó qué motor la movía": a box with a "?" behind the curtain; Mittens peeks.
export const M18: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const m = cue('M18', 'motor');
	const peek = prog(f, 6, 22);
	const cam = useCam([
		[0, 0, 80, 1.15],
		[d, 0, 60, 1.22],
	]);
	const FL = 1500;
	return (
		<StageSet id="m18" cam={cam} cans={[10, 0, -10]} lights={[{k: 'cone', x: 540, y: 60, spread: 26, len: 1500, c: '#fff0b0', dust: true}]}>
			{/* the engine box on a table */}
			<Obj r={6}>
				<Cut pts={rect(360, FL - 260, 360, 260, 1)} fill="#3a3456" />
				<Cut pts={rect(340, FL - 280, 400, 30, 2)} fill="#4a4468" />
				<Cut pts={rect(400, FL - 640, 280, 360, 3)} fill="#2a2440" />
				{[0, 1, 2].map((i) => (
					<Cut key={i} pts={ngon(450 + i * 90, FL - 340, 22, 22, 10, i)} fill={(Math.floor(f / 8) + i) % 3 === 0 ? PAL.gold : '#5a5478'} />
				))}
			</Obj>
			<g transform={`translate(540 ${FL - 480}) rotate(${nz(f / 20, 3) * 8})`}>
				<Label x={0} y={70} text="?" size={240} font={SANS} weight={700} color={PAL.gold} />
			</g>
			{/* half-closed curtain in front of the box */}
			<Obj r={6}>
				<Cut pts={[[700, -100], [1200, -100], [1200, FL + 20], [700 + nz(f / 30, 2) * 10, FL + 20]]} fill="#a82a3e" />
				{[0, 1, 2, 3].map((i) => (
					<Cut key={i} pts={strip([740 + i * 110, -100], [740 + i * 110 + nz(f / 30, i) * 6, FL + 20], 26, 34)} fill="#8a1f32" seed={i + 5} />
				))}
			</Obj>
			<g transform={`translate(${lerp(820, 700, peek)} 0)`}>
				<Cat x={0} y={FL} s={1.1} mood={f > m ? 'smug' : 'shock'} look={[-1, 0]} facing={-1} tilt={-10 * peek} seed={8} pawL={0.4 * peek} />
			</g>
			<Card x={540} y={500} w={340} h={110} size={66} text="¿MOTOR?" p={pop(f, m, 12)} c={PAL.cream} rot={-4} />
		</StageSet>
	);
};

// ======================= M19 =======================
// "…varios análisis apuntan a una versión de Komodo Dragon, uno de los programas de ajedrez más fuertes del mundo."
export const M19: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const an = cue('M19', 'analisis');
	const kd = cue('M19', 'komodo');
	const top = cue('M19', 'mas fuertes');
	const FL = 1560;
	const scan = prog(f, an, kd - 6);
	const reveal = pop(f, kd, 16);
	const cam = useCam([
		[0, 0, 40, 1.2],
		[kd, 0, 0, 1.15],
		[d, 0, -40, 1.05],
	]);
	const mx = lerp(380, 620, scan);
	const my = 1060 + Math.sin(scan * Math.PI * 2) * 40;
	return (
		<World
			cam={cam}
			bg="#14305a"
			under={
				<>
					<rect x={-600} y={-600} width={2300} height={FL + 600} fill="#1f4a6a" />
					{Array.from({length: 30}, (_, i) => (
						<rect key={i} x={-600 + i * 80} y={-600} width={4} height={FL + 600} fill="#2a5a7a" />
					))}
					{Array.from({length: 20}, (_, i) => (
						<rect key={i} x={-600} y={-600 + i * 110} width={2300} height={4} fill="#2a5a7a" />
					))}
					<rect x={-600} y={FL} width={2300} height={800} fill="#2a2a4a" />
				</>
			}
			light={<Lighting id="m19" ambient={0.45} lights={[{k: 'cone', x: 540, y: 200, spread: 50, len: 1300, c: '#c8f0ff', dust: true}, {k: 'pt', x: 540, y: 1000, r: 300 * reveal, c: '#8af0a0', p: reveal}]} />}
		>
			{/* lab bench */}
			<Obj r={6}>
				<Cut pts={rect(200, 1180, 680, 40, 1)} fill="#d8d8e8" />
				<Cut pts={rect(230, 1220, 30, FL - 1220, 2)} fill="#8a8aa0" />
				<Cut pts={rect(820, 1220, 30, FL - 1220, 3)} fill="#8a8aa0" />
			</Obj>
			<Chip x={540} y={1040} s={0.8}>
				{reveal > 0.01 && (
					<g transform={`scale(${reveal * 0.42})`}>
						<Dragon x={0} y={20} />
					</g>
				)}
			</Chip>
			{reveal > 0.01 && <Dragon x={540} y={lerp(1040, 560, reveal)} s={1.1 * reveal} open={Math.max(0, Math.sin(f / 6)) * 0.6} />}
			<Card x={540} y={760} w={520} h={120} size={70} text="KOMODO DRAGON" p={pop(f, kd + 10, 12)} c="#3aa05a" ink={PAL.cream} />
			{f > top && (
				<g transform={`translate(880 1170) scale(${pop(f, top, 14) * 1.2})`}>
					<Obj r={6}>
						<Cup />
					</Obj>
				</g>
			)}
			<Card x={860} y={920} w={300} h={100} size={50} text="TOP MUNDIAL" p={pop(f, top + 6, 12)} c={PAL.gold} rot={5} />
			<Toon x={190} ground={FL} s={1.25} look={ANALYST} view="q" seed={14} pose={{armN: [110 + scan * 10, 10], armF: [20, 40], lean: 8, eye: [1, 0.6]}} mood={reveal > 0.5 ? 'shock' : 'focus'} r={7} />
			<Obj r={6}>
				<Magnifier x={mx} y={my} r={90} rot={30} />
			</Obj>
			<Cat x={880} y={FL} s={0.75} mood={reveal > 0.5 ? 'smug' : 'cute'} look={[-1, -0.4]} facing={-1} seed={9} />
		</World>
	);
};

// ======================= M20 =======================
// "Una estimación hecha durante el evento calculó su nivel real en unos tres mil quinientos puntos."
export const M20: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const n = cue('M20', 'nivel real');
	const t = prog(f, n - 10, d - 30);
	const FL = 1620;
	const bottom = 1420;
	const topY = 300;
	const lvl = lerp(bottom - 20, topY + 60, t);
	const val = Math.round(lerp(1, 3500, t));
	const cam = useCam([
		[0, 0, 160, 1.15],
		[d, 0, -80, 1.0],
	]);
	return (
		<World
			cam={cam}
			bg="#22165a"
			under={
				<>
					<rect x={-600} y={-600} width={2300} height={FL + 600} fill="#3a2a7a" />
					{Array.from({length: 26}, (_, i) => (
						<rect key={i} x={-600 + i * 90} y={-600} width={40} height={FL + 600} fill="#40308a" />
					))}
					<rect x={-600} y={FL} width={2300} height={800} fill="#7a3f24" />
				</>
			}
			light={<Lighting id="m20" ambient={0.45} lights={[{k: 'cone', x: 640, y: -40, spread: 40, len: 1800, c: '#ffe2a0', dust: true}, {k: 'pt', x: 640, y: lvl, r: 300, c: '#ff8a6a', p: 0.6}]} />}
		>
			{/* thermometer */}
			<Obj r={7}>
				<Cut pts={rect(600, topY, 80, bottom - topY, 1)} fill={PAL.cream} />
				<Cut pts={ngon(640, bottom + 60, 90, 90, 14, 2, 0.02)} fill={PAL.cream} />
				<Cut pts={ngon(640, bottom + 60, 66, 66, 14, 3, 0.02)} fill={PAL.red} />
				<Cut pts={rect(616, lvl, 48, bottom + 40 - lvl, 4)} fill={PAL.red} />
				{['3500', '3000', '2000', '1000', '1'].map((s, i) => {
					const v = Number(s);
					const y = lerp(bottom - 20, topY + 60, v / 3500);
					return (
						<g key={s}>
							<Cut pts={rect(690, y - 4, 50, 8, i)} fill={PAL.cream} />
							<Label x={760} y={y + 14} text={s} size={40} font={SANS} weight={700} color={PAL.cream} anchor="start" />
						</g>
					);
				})}
			</Obj>
			<Cat x={640} y={lvl} s={0.55} mood={t > 0.6 ? 'happy' : 'shock'} paw={0.6} pawL={0.6} seed={6} />
			<Card x={640} y={180} w={380} h={130} size={90} text={fmtN(val)} p={pop(f, n, 12)} c={PAL.gold} />
			{/* the analyst with a clipboard */}
			<Toon x={260} ground={FL} s={1.3} look={ANALYST} view="q" seed={15} pose={{armN: [70, 70], armF: [100, 40], eye: [0.6, -1]}} mood={t > 0.6 ? 'shock' : 'focus'} talking={f < n} r={7} />
			<Obj r={5}>
				<g transform={`translate(${330} ${FL - 400}) rotate(-12)`}>
					<Cut pts={rect(-50, -70, 100, 140, 1)} fill="#a8763a" />
					<Cut pts={rect(-42, -56, 84, 120, 2)} fill={PAL.cream} />
					{[0, 1, 2, 3].map((i) => (
						<Cut key={i} pts={rect(-32, -40 + i * 26, 50 + (i % 2) * 14, 6, i + 5)} fill="#8a8aa0" boil={0.3} />
					))}
				</g>
			</Obj>
		</World>
	);
};

// ======================= M21 =======================
// "El 1 de febrero desapareció del sitio, como estaba previsto."
export const M21: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const feb = cue('M21', 'febrero');
	const gone = cue('M21', 'desaparecio');
	const prev = cue('M21', 'previsto');
	const cam = useCam([
		[0, 0, -60, 1.18],
		[d, 20, -20, 1.24],
	]);
	const g = prog(f, gone, gone + 14);
	return (
		<Studio
			id="m21"
			cam={cam}
			cal={{from: '31', to: '1', p: prog(f, feb - 14, feb + 2), month: f > feb ? 'FEB' : 'ENE'}}
			screen={<Unveil w={560} h={360} p={1} mood={g > 0 ? 'happy' : 'cute'} gone={g} />}
			pose={{armN: f > prev ? [10, 120] : [-60, 30], armF: [10, 20], handN: 'open'}}
			mood={f > prev ? 'smile' : 'calm'}
			talking
		>
			{g > 0 && g < 1 && [0, 1, 2, 3, 4].map((i) => <Spark key={i} x={700 + Math.cos(i * 1.3) * 120 * g} y={720 + Math.sin(i * 1.3) * 90 * g} s={0.5 * (1 - g)} />)}
			<Card x={700} y={1050} w={320} h={100} size={56} text="PREVISTO" p={pop(f, prev, 12)} c={PAL.cream} rot={-3} />
		</Studio>
	);
};

// ======================= M22 =======================
// "Volvió en diciembre, y su ficha seguía diciendo lo mismo: un punto de rating." (loops into M01)
export const M22: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const back = cue('M22', 'volvio');
	const dic = cue('M22', 'diciembre');
	const ficha = cue('M22', 'ficha');
	const one = cue('M22', 'un punto');
	const cam = useCam([
		[0, 0, 140, 1.18],
		[d, 0, 160, 1.25],
	]);
	const lid = prog(f, back, back + 8);
	return (
		<OnTable
			id="m22"
			cam={cam}
			mood={f > one ? 'happy' : 'smug'}
			show={pop(f, back + 4, 14)}
			paw={prog(f, one - 6, one + 6) * 0.8}
			under={
				<>
					<Calendar x={200} y={760} from="FEB" to="DIC" p={prog(f, dic - 10, dic + 4)} s={0.8} />
				</>
			}
			over={
				<>
					{/* the gift box she pops out of */}
					<Obj r={6}>
						<Cut pts={rect(400, 1180, 280, 120, 1)} fill={PAL.teal} />
						<Cut pts={rect(526, 1180, 28, 120, 2)} fill={PAL.gold} />
					</Obj>
					<g transform={`translate(${540 + lid * 900} ${1180 - Math.sin(lid * Math.PI) * 300}) rotate(${lid * 140})`}>
						<Obj r={6}>
							<Cut pts={rect(-160, -40, 320, 44, 3)} fill={tone(PAL.teal, 1.2)} />
							<Cut pts={rect(-16, -40, 32, 44, 4)} fill={PAL.gold} />
						</Obj>
					</g>
					<Card x={540} y={480} w={420} h={170} size={110} text="1" sub="PUNTO DE RATING" p={pop(f, one, 12)} c={PAL.gold} rot={-3} />
					<Card x={830} y={760} w={240} h={90} size={46} text="FICHA" p={pop(f, ficha, 12) * (f > one ? 0 : 1)} c={PAL.cream} rot={4} />
				</>
			}
		/>
	);
};

export const MITTENS_SCENES: Record<string, React.FC<{d: number}>> = {M01, M02, M03, M04, M05, M06, M07, M09, M10, M11, M12, M13, M14, M15, M17, M18, M19, M20, M21, M22};

