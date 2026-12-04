import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {Look, Pose, Toon, seated, tone} from '../kit/toon';
import {Bubble, PAL} from '../kit/world';
import {SANS} from '../kit/fonts';
import {Card} from '../kit/sets';
import {Pendant, START, LOCKED, BoardPos} from '../kit/sets2';
import {BArrow, BoardBase, BP, mkBoard, Pieces, START as BSTART} from '../kit/boardkit';
import {Crown, Doc, FlagKind, L, Match, MFLOOR, Plant, PoleFlag, Score, Spectators, Stamp} from '../kit/sets3';
import {S, World, clamp01, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_capablanca.json';

// audio is 59.4 s: a shorter tail keeps the short under 60 s
export const TLC = makeTimeline(tl, words, 0.45);
const cue = TLC.cue;
type Cam = {x: number; y: number; z: number};

const OPP: Look = {skin: '#e8b892', hair: '#5a4a3a', style: 'short', jacket: '#4a3a5a', shirt: '#f2efe8', tie: '#2a2a3a', pants: '#3a3048', shoe: '#1a1618', mustache: '#5a4a3a'};
const OPP2: Look = {skin: '#f0c8a8', hair: '#2a2230', style: 'swept', jacket: '#5a4a3a', shirt: '#f2efe8', tie: '#7a2a2a', pants: '#3a3028', shoe: '#1a1618', glasses: true};
const sit = (p: Pose = {}) => seated({armN: [40, 50], armF: [34, 54], ...p});
const think = (p: Pose = {}) => sit({lean: 12, armN: [150, -130], armF: [36, 60], handN: 'fist', eye: [0.5, 0.7], ...p});
const kingI = (pos: BoardPos, white: boolean) => pos.findIndex((p) => p.k === 'K' && p.w === white);

// ---------- rooms ----------
// generic panelled room; wall colour, wainscot, optional window art
// crowd: 1920s spectators (hats) seen from behind fill the floor in front of the table
const Room: React.FC<{id: string; cam: Cam; wall: string; floor?: string; win?: React.ReactNode; lights?: Light[]; amb?: number; filter?: string; crowd?: boolean; fg?: React.ReactNode; children?: React.ReactNode}> = ({id, cam, wall, floor = '#7a4a2e', win, lights, amb = 0.35, filter, crowd, fg, children}) => (
	<AbsoluteFill style={filter ? {filter} : undefined}>
		<World
			cam={cam}
			bg={wall}
			fg={<>{crowd && <Spectators hats seed={id.charCodeAt(2) * 3} />}{fg}</>}
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill={wall} />
					{Array.from({length: 10}, (_, i) => (
						<Cut key={i} pts={rect(-300 + i * 180, -400, 90, MFLOOR + 400, i)} fill={tone(wall, 1.06)} edge={0} />
					))}
					{win}
					<Cut pts={rect(-400, MFLOOR - 260, 1880, 260, 3)} fill={tone(wall, 0.8)} edge={0} />
					<Cut pts={rect(-400, MFLOOR - 270, 1880, 16, 4)} fill={tone(wall, 1.2)} edge={0} />
					<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill={floor} edge={0} />
					{Array.from({length: 10}, (_, i) => (
						<Cut key={i} pts={rect(-400 + i * 200, MFLOOR, 100, 700, i + 40)} fill={tone(floor, 1.08)} edge={0} />
					))}
				</>
			}
			light={<Lighting id={id} ambient={amb} lights={lights ?? [{k: 'cone', x: 540, y: 300, spread: 60, len: 1300, c: '#ffeec0', dust: true}]} />}
		>
			{children}
		</World>
	</AbsoluteFill>
);

// Havana 1890s: pale blue wall, tall arched window with shutters and a palm outside
const HavanaWin: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Cut pts={[[300, 1100], [300, 420], [380, 330], [540, 290], [700, 330], [780, 420], [780, 1100]]} fill="#f6efe0" edge={0} />
			<Cut pts={[[330, 1080], [330, 440], [400, 360], [540, 326], [680, 360], [750, 440], [750, 1080]]} fill="#9ad8ff" edge={0} />
			<Cut pts={strip([620, 1080], [650 + Math.sin(f / 30) * 6, 560], 26, 18)} fill="#8a5a3a" edge={0} />
			{Array.from({length: 6}, (_, i) => {
				const a = -Math.PI + (i / 5) * Math.PI;
				return <Cut key={i} pts={[[650, 560], [650 + Math.cos(a) * 160, 560 + Math.sin(a) * 60 + 50], [650 + Math.cos(a) * 120, 560 + Math.sin(a) * 40 + 30]]} fill={i % 2 ? '#3f9a4a' : '#2f8a3a'} edge={0} seed={i} />;
			})}
			<Cut pts={rect(530, 330, 14, 750, 5)} fill="#f6efe0" edge={0} />
			<Cut pts={rect(150, 420, 140, 660, 6)} fill="#2f8ab0" edge={0} />
			<Cut pts={rect(790, 420, 140, 660, 7)} fill="#2f8ab0" edge={0} />
			{Array.from({length: 9}, (_, i) => (
				<g key={i}>
					<Cut pts={rect(165, 450 + i * 68, 110, 10, i + 10)} fill="#5ab0d8" edge={0} />
					<Cut pts={rect(805, 450 + i * 68, 110, 10, i + 20)} fill="#5ab0d8" edge={0} />
				</g>
			))}
		</>
	);
};
// home (plants in the corners) or the 1921 match hall (crowd)
const HavanaFg: React.FC = () => (
	<>
		<Plant x={60} floor={1990} s={1.5} seed={1} />
		<Plant x={1030} floor={2000} s={1.4} seed={2} pot="#c8743a" />
	</>
);
const Havana: React.FC<{id: string; cam: Cam; filter?: string; crowd?: boolean; children?: React.ReactNode}> = ({id, cam, filter, crowd, children}) => (
	<Room id={id} cam={cam} wall="#e6c890" floor="#b8603a" win={<HavanaWin />} filter={filter} crowd={crowd} fg={crowd ? null : <HavanaFg />} lights={[{k: 'quad', pts: [[330, 330], [750, 330], [1100, MFLOOR + 200], [0, MFLOOR + 200]], c: '#fff1c8'}]} amb={0.3}>
		{children}
	</Room>
);
const Arb: React.FC<{x?: number; eye?: [number, number]}> = ({x = 640, eye = [0, 0.8]}) => (
	<Toon x={x} ground={MFLOOR - 60} s={1.0} look={L.arbiter} view="front" mood="calm" seed={21} talking={false} pose={{armN: [12, 20], armF: [-12, -20], eye}} />
);
// the boy watching from in front of the table, head at board height
const Kid: React.FC<{pose?: Pose; mood?: 'calm' | 'smile' | 'grin' | 'shock' | 'focus' | 'tense'; talking?: boolean; x?: number}> = ({pose, mood = 'focus', talking, x = 420}) => (
	<Toon x={x} ground={MFLOOR + 40} s={0.52} look={L.kidCapa} view="q" facing={1} mood={mood} talking={talking} seed={11} pose={{eye: [0.6, 0.4], ...pose}} />
);

// a tall window onto a skyline (New York / Buenos Aires)
const CityWin: React.FC<{night?: boolean; seed?: number}> = ({night, seed = 0}) => (
	<>
		<Cut pts={rect(170, 300, 740, 720, seed)} fill="#f2e4c8" edge={0} />
		<rect x={196} y={326} width={688} height={668} fill={night ? '#2a3a7a' : '#a8d4f0'} />
		{Array.from({length: 8}, (_, i) => {
			const h = 180 + Math.abs(rnd(seed, i)) * 320;
			const x = 200 + i * 86;
			return (
				<g key={i}>
					<rect x={x} y={994 - h} width={74} height={h} fill={night ? '#3a4a8a' : ['#8aa0c8', '#7a90b8', '#9ab0d0'][i % 3]} />
					{Array.from({length: Math.floor(h / 50)}, (_, j) => (
						<rect key={j} x={x + 14 + (j % 2) * 30} y={994 - h + 20 + j * 46} width={14} height={20} fill={night ? '#fff1a8' : '#dfe8f4'} />
					))}
				</g>
			);
		})}
		<rect x={536} y={326} width={8} height={668} fill="#f2e4c8" />
	</>
);

// ======================= C01 =======================
// "Durante ocho años, nadie consiguió ganarle una partida."
export const C01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ocho = cue('C01', '8');
	const nad = cue('C01', 'nadie');
	const tip = prog(f, nad, nad + 14);
	const cam = useCam([
		[0, 0, 140, 1.3],
		[d, 0, 60, 1.05],
	]);
	return (
		<Room id="c01" cam={cam} wall="#3a5a8a" floor="#6a3a2a" crowd>
			<Pendant x={540} y={300} seed={1} />
			<Match a={{look: L.capa, pose: sit({lean: -4, eye: [0.3, 0.5]}), mood: 'calm'}} b={{look: OPP, pose: think(), mood: tip > 0.5 ? 'sad' : 'tense'}} pos={LOCKED} lift={{i: kingI(LOCKED, false), dx: tip * 12, dy: tip * 10}} />
			<Card x={540} y={560} w={440} h={200} size={92} text="8 AÑOS" sub="SIN PERDER" p={pop(f, ocho, 12)} c={PAL.gold} rot={-3} />
		</Room>
	);
};

// ======================= C02 =======================
// "Empezó en La Habana, con un niño de cuatro años que miraba jugar a su padre."
const HavanaGame: React.FC<{f: number; kid?: React.ReactNode; dad?: Pose; dadMood?: 'calm' | 'focus' | 'shock' | 'sad' | 'smile'; lift?: {i: number; dx: number; dy: number}; pos?: BoardPos}> = ({f, kid, dad, dadMood = 'focus', lift, pos = LOCKED}) => (
	<Match
		a={{look: L.capaDad, pose: dad ?? think({eye: [0.5, 0.7 + Math.sin(f / 40) * 0.1]}), mood: dadMood}}
		b={{look: L.friend, pose: sit({eye: [-0.4, 0.6]}), mood: 'focus'}}
		pos={pos}
		lift={lift}
		cloth="#2a6a4a"
		chair="#6a3a22"
		front={kid}
	/>
);
export const C02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const hab = cue('C02', 'habana');
	const cua = cue('C02', '4');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[cua, -40, 120, 1.18],
		[d, -60, 140, 1.24],
	]);
	return (
		<Havana id="c02" cam={cam}>
			<HavanaGame f={f} kid={<Kid />} />
			<Card x={540} y={240} w={460} h={130} size={76} text="LA HABANA" p={pop(f, hab, 12)} c={PAL.cream} rot={-3} />
			<Card x={360} y={880} w={280} h={120} size={64} text="4 AÑOS" p={pop(f, cua, 12)} c={PAL.gold} rot={4} />
		</Havana>
	);
};

// ======================= C03 =======================
// "Según contó él mismo, aquel niño vio a su padre mover un caballo de forma ilegal," — top view of the board.
export const C03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cab = cue('C03', 'caballo');
	const ile = cue('C03', 'ilegal');
	const b = mkBoard(540, 1060, 860, 600, 0.85);
	const t = prog(f, cab - 4, cab + 16);
	// the knight goes b1 -> b3 in a straight line (a knight never moves like that)
	const ps: BP[] = BSTART.filter((p) => !(p.c === 1 && p.r === 0)).concat([{k: 'N', c: 1, r: lerp(0, 2, t), w: true, hop: Math.sin(t * Math.PI) * 40, id: 'kn'}]);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[ile, 0, 120, 1.12],
		[d, 0, 130, 1.16],
	]);
	return (
		<World cam={cam} bg="#e6c890" under={<rect x={-400} y={-400} width={1880} height={2720} fill="#b8603a" />} light={<Lighting id="c03" ambient={0.25} lights={[{k: 'pt', x: 540, y: 900, r: 900, c: '#fff1c8'}]} />}>
			<BoardBase b={b} seed={3} />
			<BArrow b={b} from={[1, 0]} to={[1, 2]} c={PAL.red} p={prog(f, ile - 6, ile + 6)} w={22} />
			<Pieces b={b} ps={ps} />
			<Stamp x={540} y={560} text="ILEGAL" p={prog(f, ile, ile + 8)} size={110} rot={-8} />
		</World>
	);
};

// ======================= C04 =======================
// "se lo dijo y después le ganó."
export const C04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const dij = cue('C04', 'dijo');
	const gan = cue('C04', 'ganó');
	const tip = prog(f, gan - 4, gan + 10);
	const cam = useCam([
		[0, -60, 140, 1.25],
		[d, -40, 120, 1.2],
	]);
	return (
		<Havana id="c04" cam={cam}>
			<HavanaGame f={f} kid={<Kid mood={f > gan ? 'grin' : 'tense'} talking={f > dij && f < gan} pose={{armN: [100, 0], handN: 'point'}} />} dad={sit({eye: [0.3, 0.8]})} dadMood={f > gan ? 'shock' : 'focus'} lift={{i: kingI(LOCKED, true), dx: -tip * 12, dy: tip * 10}} />
			<Bubble x={140} y={640} w={400} h={150} tx={400} ty={1030} p={pop(f, dij, 10) * (f < gan + 4 ? 1 : 0)} c={PAL.cream} seed={2}>
				<Label x={340} y={735} text="¡ESO NO VALE!" size={50} font={SANS} weight={700} color={PAL.red} />
			</Bubble>
			<Card x={700} y={720} w={300} h={110} size={64} text="¡GANÓ!" p={pop(f, gan, 12)} c={PAL.gold} rot={5} />
		</Havana>
	);
};

// ======================= C05 =======================
// "Se llamaba José Raúl Capablanca." (portrait, ref: grey three-piece suit, green tie)
export const C05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const n = cue('C05', 'josé');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, -10, 1.04],
	]);
	return (
		<World
			cam={cam}
			bg="#c8a07a"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={2720} fill="#c8a07a" />
					{Array.from({length: 12}, (_, i) => (
						<Cut key={i} pts={rect(-200 + i * 130, -200, 70, 2400, i)} fill="#d0aa84" edge={0} />
					))}
				</>
			}
			light={<Lighting id="c05" ambient={0.2} lights={[{k: 'cone', x: 300, y: 0, dir: 14, spread: 50, len: 1600, c: '#fff1c8'}]} />}
		>
			<Toon x={540} ground={2120} s={3.0} r={3} look={L.capa} view="q" facing={1} mood="calm" seed={5} pose={{armN: [6, 10], armF: [-6, 10]}} />
			<Card x={540} y={300} w={760} h={140} size={68} text="JOSÉ RAÚL CAPABLANCA" p={pop(f, n, 12)} c={PAL.gold} rot={-2} />
		</World>
	);
};

// ======================= C06 =======================
// "Entre 1916 y 1924 jugó sesenta y tres partidas seguidas sin perder ninguna."
export const C06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('C06', '1916');
	const b = cue('C06', '1924');
	const j = cue('C06', 'jugó');
	const sp = cue('C06', 'sin perder');
	const year = Math.round(lerp(1916, 1924, prog(f, a + 6, b + 6)));
	const n = Math.floor(clamp01((f - j) / (sp - j)) * 63);
	const cam = useCam([
		[0, 0, -40, 1.0],
		[d, 0, 20, 1.04],
	]);
	return (
		<World cam={cam} bg="#2a3a6a" under={<rect x={-400} y={-400} width={1880} height={2720} fill="#2e3e72" />} light={<Lighting id="c06" ambient={0.2} lights={[{k: 'pt', x: 540, y: 1000, r: 900, c: '#fff1c8'}]} />}>
			<Card x={540} y={300} w={420} h={150} size={100} text={String(year)} p={pop(f, a, 12)} c={PAL.cream} rot={-2} />
			{Array.from({length: n}, (_, i) => {
				const x = 150 + (i % 9) * 97;
				const y = 560 + Math.floor(i / 9) * 112;
				const win = rnd(i, 3) > -0.1;
				return (
					<Obj key={i} r={4}>
						<g transform={`translate(${x} ${y}) scale(${pop(f, j + (i * (sp - j)) / 63, 8)})`}>
							<Cut pts={rect(-40, -44, 80, 88, i)} fill={win ? PAL.gold : PAL.cream} />
							<Label x={0} y={18} text={win ? '1' : '½'} size={52} font={SANS} weight={700} color={PAL.ink} />
						</g>
					</Obj>
				);
			})}
			<Card x={540} y={1430} w={460} h={130} size={84} text={`${n} SEGUIDAS`} p={pop(f, j, 12)} c={PAL.gold} rot={2} />
		</World>
	);
};

// ======================= C07 =======================
// "En 1921, en plena racha, le quitó el título mundial a Emanuel Lasker" (ref: Havana 1921, Lasker with grey hair and moustache)
export const C07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const tit = cue('C07', 'título');
	const las = cue('C07', 'lasker');
	const fly = prog(f, tit, las + 6);
	const cam = useCam([
		[0, 0, 40, 1.0],
		[d, 0, 80, 1.1],
	]);
	// crown from Lasker's head (right, ~960) to Capablanca's (left)
	return (
		<Havana id="c07" cam={cam} crowd>
			<PoleFlag x={1000} floor={MFLOOR - 40} kind="cuba" seed={2} w={150} />
			<Match a={{look: L.capa, pose: think(), mood: fly > 0.9 ? 'smile' : 'focus'}} b={{look: L.lasker, pose: sit({armN: [60, 80], eye: [-0.4, 0.7]}), mood: fly > 0.5 ? 'sad' : 'focus'}} pos={LOCKED} cloth="#2a6a4a" chair="#6a3a22" behind={<Arb x={660} eye={[0.6, 0.6]} />} />
			<Crown x={lerp(875, 205, fly)} y={lerp(950, 950, fly) - Math.sin(fly * Math.PI) * 260} s={0.5} rot={(fly - 0.5) * -40} />
			<Card x={540} y={240} w={500} h={170} size={78} text="LA HABANA" sub="1921" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
			<Card x={800} y={700} w={380} h={110} size={60} text="E. LASKER" p={pop(f, las, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Havana>
	);
};

// ======================= C08 =======================
// "sin perder una sola partida del match."
export const C08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const una = cue('C08', 'una sola');
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Havana id="c08" cam={cam} crowd>
			<Match a={{look: L.capa, pose: sit({armN: [60, 60]}), mood: 'smile'}} b={{look: L.lasker, pose: sit({lean: 10, eye: [-0.3, 0.8]}), mood: 'sad'}} pos={LOCKED} cloth="#2a6a4a" chair="#6a3a22" behind={<Arb />} />
			<Score x={540} y={520} a="CAPABLANCA" b="LASKER" sa="9" sb="5" hi="a" fa="cuba" s={0.9 * pop(f, 2, 12)} />
			<Card x={540} y={820} w={480} h={120} size={64} text="0 DERROTAS" p={pop(f, una, 12)} c={PAL.gold} rot={-3} />
		</Havana>
	);
};

// ======================= C09 =======================
// "La racha terminó en Nueva York, contra Richard Réti."
export const C09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ny = cue('C09', 'nueva york');
	const re = cue('C09', 'richard');
	const tip = prog(f, re, re + 14);
	const cam = useCam([
		[0, 0, 40, 1.0],
		[d, 0, 80, 1.1],
	]);
	return (
		<Room id="c09" cam={cam} wall="#5a4a6a" win={<CityWin seed={3} />} crowd>
			<Match a={{look: L.capa, pose: sit({lean: 8, eye: [0.3, 0.9]}), mood: tip > 0.5 ? 'sad' : 'tense'}} b={{look: L.reti, pose: think(), mood: tip > 0.5 ? 'smile' : 'focus'}} pos={LOCKED} lift={{i: kingI(LOCKED, true), dx: -tip * 12, dy: tip * 10}} />
			<Card x={540} y={240} w={500} h={170} size={74} text="NUEVA YORK" sub="1924" p={pop(f, ny, 12)} c={PAL.cream} rot={-3} />
			<g transform="translate(300 780)">
				<Card x={0} y={0} w={240} h={150} size={110} text="63" p={pop(f, 2, 12)} c={PAL.gold} rot={-4} />
				<Stamp x={0} y={0} text="FIN" p={prog(f, re + 6, re + 14)} size={84} rot={-16} />
			</g>
			<Card x={800} y={700} w={340} h={110} size={60} text="R. RÉTI" p={pop(f, re, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Room>
	);
};

// ======================= C10 =======================
// "En 1927 perdió la corona ante Alekhine en Buenos Aires,"
export const C10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cor = cue('C10', 'corona');
	const fly = prog(f, cor, cor + 30);
	const cam = useCam([
		[0, 0, 40, 1.0],
		[d, 0, 80, 1.08],
	]);
	return (
		<Room id="c10" cam={cam} wall="#3a6a8a" crowd>
			<Pendant x={540} y={300} seed={3} />
			<PoleFlag x={70} floor={MFLOOR - 40} kind={'arg' as FlagKind} seed={1} />
			<Match a={{look: L.capa, pose: sit({lean: 8}), mood: fly > 0.5 ? 'sad' : 'focus'}} b={{look: L.alekhine, pose: think(), mood: fly > 0.9 ? 'smile' : 'focus'}} pos={LOCKED} behind={<Arb />} />
			<Crown x={lerp(205, 875, fly)} y={950 - Math.sin(fly * Math.PI) * 260} s={0.5} rot={(fly - 0.5) * 40} />
			<Card x={540} y={240} w={500} h={170} size={76} text="1927" sub="BUENOS AIRES" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
			<Card x={800} y={700} w={380} h={110} size={60} text="A. ALEKHINE" p={pop(f, cor + 10, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Room>
	);
};

// ======================= C11 =======================
// "y nunca consiguió la revancha." He waits at a closed door with the challenge letter while the years pass.
export const C11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const year = Math.round(lerp(1928, 1941, clamp01(f / (d - 10))));
	const knock = Math.max(0, Math.sin(f / 5)) * (f % 60 < 30 ? 1 : 0);
	const cam = useCam([
		[0, 20, 0, 1.3],
		[d, 20, -10, 1.36],
	]);
	return (
		<Room id="c11" cam={cam} wall="#6a5a7a" floor="#5a3a2a">
			<Obj r={6}>
				<Cut pts={rect(600, MFLOOR - 700, 330, 700, 1)} fill="#7a4a2a" />
				<Cut pts={rect(630, MFLOOR - 670, 270, 300, 2)} fill="#8a5a34" />
				<Cut pts={rect(630, MFLOOR - 340, 270, 300, 3)} fill="#8a5a34" />
				<Cut pts={ngon(630, MFLOOR - 360, 14, 14, 8, 4)} fill={PAL.gold} />
				<Cut pts={rect(680, MFLOOR - 620, 170, 60, 5)} fill="#f2e4c8" />
				<Label x={765} y={MFLOOR - 578} text="ALEKHINE" size={30} font={SANS} weight={700} color={PAL.ink} />
			</Obj>
			<Toon x={420} ground={MFLOOR + 40} s={1.15} look={L.capa} view="q" facing={1} mood="sad" seed={5} pose={{armN: [80 + knock * 20, 40], handN: 'fist', armF: [40, 60]}} />
			<Doc x={300} y={1000} w={240} h={200} title="REVANCHA" size={34} rot={-8} />
			<Card x={540} y={360} w={340} h={140} size={92} text={String(year)} p={1} c={PAL.cream} rot={-2} />
			<Stamp x={765} y={800} text="NUNCA" p={prog(f, d - 40, d - 30)} size={70} rot={-10} />
		</Room>
	);
};

// ======================= C12 =======================
// "En 1942 sufrió un derrame mientras miraba una partida en el Club de Ajedrez de Manhattan,"
export const C12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const der = cue('C12', 'derrame');
	const sway = prog(f, der, der + 30);
	const hat = prog(f, der + 10, der + 34);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[der, 0, 40, 1.08],
		[d, 0, 30, 1.14],
	]);
	const G = MFLOOR - 60;
	return (
		<Room id="c12" cam={cam} wall="#4a3a5a" win={<CityWin night seed={5} />} crowd lights={[{k: 'cone', x: 540, y: 320, spread: 70, len: 1300, c: '#ffe6a8', dust: true}]} amb={0.45}>
			<Pendant x={540} y={320} seed={5} />
			{/* he stands behind the table watching the game */}
			<Toon x={540} ground={G} s={1.0} look={L.capaOld} view="front" mood={sway > 0.3 ? 'tense' : 'focus'} seed={6} pose={{armN: [lerp(10, 150, sway), lerp(10, -140, sway)], armF: [-10, 10], lean: sway * 6, tilt: sway * 10, eye: [0, 0.7]}} />
			<Match a={{look: OPP, pose: think(), mood: 'focus'}} b={{look: OPP2, pose: sit({eye: [-0.4, 0.6]}), mood: 'focus'}} pos={LOCKED} />
			{/* hat slips off */}
			<g transform={`translate(${540 + hat * 120} ${lerp(G - 560, MFLOOR - 20, hat * hat)}) rotate(${hat * 120})`}>
				<Obj r={5}>
					<Cut pts={ngon(0, 12, 74, 14, 12, 1)} fill="#2a2632" />
					<Cut pts={[[-44, 10], [-40, -40], [40, -40], [44, 10]]} fill="#3a3444" />
					<Cut pts={rect(-44, -6, 88, 12, 2)} fill="#6a2a3a" />
				</Obj>
			</g>
			<Card x={540} y={240} w={520} h={170} size={76} text="MANHATTAN" sub="1942" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
		</Room>
	);
};

// ======================= C13 =======================
// "igual que aquel niño de La Habana." — the same picture as the start, in old-photo tones.
export const C13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, -40, 120, 1.18],
		[d, -60, 140, 1.22],
	]);
	return (
		<Havana id="c13" cam={cam} filter="sepia(0.75) saturate(1.2)">
			<HavanaGame f={f} kid={<Kid />} />
		</Havana>
	);
};

// ======================= C14 =======================
// "Murió al día siguiente." The club chair, empty, his hat on the table.
export const C14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const dim = prog(f, 6, d);
	const cam = useCam([
		[0, 0, 60, 1.05],
		[d, 0, 80, 1.12],
	]);
	return (
		<Room id="c14" cam={cam} wall="#4a3a5a" win={<CityWin night seed={5} />} crowd lights={[{k: 'cone', x: 540, y: 320, spread: 60, len: 1300, c: '#ffe6a8', p: 1 - dim * 0.6}]} amb={0.45 + dim * 0.2}>
			<Pendant x={540} y={320} seed={5} />
			<Match a={{look: OPP, absent: true}} b={{look: OPP2, absent: true}} pos={START} clock={{tl: 0, tr: 0}} />
			<g transform={`translate(420 1150)`}>
				<Obj r={5}>
					<Cut pts={ngon(0, 12, 74, 14, 12, 1)} fill="#2a2632" />
					<Cut pts={[[-44, 10], [-40, -40], [40, -40], [44, 10]]} fill="#3a3444" />
					<Cut pts={rect(-44, -6, 88, 12, 2)} fill="#6a2a3a" />
				</Obj>
			</g>
			<Card x={540} y={420} w={480} h={130} size={70} text="1888 – 1942" p={pop(f, 2, 12)} c={PAL.cream} rot={-2} />
		</Room>
	);
};

export const CAPABLANCA_SCENES: Record<string, React.FC<{d: number}>> = {C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14};
