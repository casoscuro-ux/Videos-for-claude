import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {Look, Pose, Toon, seated, tone, walkPose} from '../kit/toon';
import {Bubble, Cloud, PAL} from '../kit/world';
import {SANS} from '../kit/fonts';
import {Card, Phone} from '../kit/sets';
import {LOCKED, Pendant, TableBoard} from '../kit/sets2';
import {BoardBase, BP, mkBoard, Pieces} from '../kit/boardkit';
import {ChkDefs, L, Match, MFLOOR, Score, Spectators, Stamp, Wave} from '../kit/sets3';
import {S, World, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_reyenigma.json';

export const TLR = makeTimeline(tl, words);
const cue = TLR.cue;
type Cam = {x: number; y: number; z: number};

const E = L.enigma;
const sit = (p: Pose = {}) => seated({armN: [40, 50], armF: [34, 54], ...p});
const think = (p: Pose = {}) => sit({lean: 12, armN: [150, -130], armF: [36, 60], handN: 'fist', eye: [0.5, 0.7], ...p});
const kingI = (white: boolean) => LOCKED.findIndex((p) => p.k === 'K' && p.w === white);
const WALKER: Look[] = [
	{skin: '#f0c8a0', hair: '#3a2418', style: 'short', jacket: '#d8413a', shirt: '#fff', pants: '#2c2a44', shoe: '#2a1d1a', sweater: true},
	{skin: '#c98b62', hair: '#1c1830', style: 'bun', jacket: '#f6b72e', shirt: '#fff', pants: '#3a3a52', shoe: '#3a1f1a', sweater: true},
	{skin: '#e8b892', hair: '#8a8090', style: 'short', jacket: '#2f9bd0', shirt: '#fff', pants: '#2c2a44', shoe: '#2a1d1a', glasses: true},
];

// ---------- Madrid street: balconied buildings, pavement at y=1500 ----------
const SFL = 1500;
const Street: React.FC<{id: string; cam: Cam; crowd?: boolean; children?: React.ReactNode}> = ({id, cam, crowd, children}) => (
	<World
		cam={cam}
		fg={crowd ? <Spectators seed={id.charCodeAt(2) * 7} /> : undefined}
		bg="#8ad0ff"
		sky={
			<>
				<rect x={-600} y={-600} width={2280} height={3200} fill="#8ad0ff" />
				<Cloud x={240} y={180} s={1} seed={2} />
				<Cloud x={860} y={260} s={0.8} seed={3} />
			</>
		}
		far={
			<>
				{Array.from({length: 6}, (_, i) => {
					const x = -260 + i * 300;
					const h = 900 + (i % 2) * 160;
					const c = ['#f2c89a', '#e8a07a', '#f6dcb4', '#e0b48a', '#f0c0a0', '#e8d0a8'][i];
					return (
						<g key={i}>
							<Cut pts={rect(x, SFL - h, 290, h, i)} fill={c} />
							<Cut pts={rect(x - 10, SFL - h - 30, 310, 40, i + 10)} fill={tone(c, 0.8)} />
							{Array.from({length: 4}, (_, r) =>
								[0, 1].map((cc) => (
									<g key={`${r}${cc}`}>
										<Cut pts={rect(x + 40 + cc * 120, SFL - h + 80 + r * 200, 80, 120, r * 3 + cc)} fill="#3a4a7a" edge={0} />
										<Cut pts={rect(x + 30 + cc * 120, SFL - h + 196 + r * 200, 100, 12, r * 5 + cc)} fill="#2a2a3a" edge={0} />
									</g>
								)),
							)}
						</g>
					);
				})}
			</>
		}
		farDepth={0.6}
		under={<><Cut pts={rect(-600, SFL - 20, 2280, 1000, 1)} fill="#c8bca8" edge={0} />{Array.from({length: 12}, (_, i) => <Cut key={i} pts={rect(-600 + i * 200, SFL - 20, 6, 1000, i)} fill="#b0a490" edge={0} />)}</>}
		light={<Lighting id={id} ambient={0.12} lights={[{k: 'pt', x: 900, y: 200, r: 1600, c: '#fff4c8'}]} />}
		vig={0.3}
	>
		<ChkDefs />
		{children}
	</World>
);
// folding table with a board, for the street games
const StreetTable: React.FC<{x: number; floor: number}> = ({x, floor}) => (
	<>
		<Obj r={5}>
			<Cut pts={rect(x - 170, floor - 300, 340, 22, 1)} fill="#e8e0cc" />
			<Cut pts={strip([x - 140, floor - 278], [x + 110, floor], 10, 10)} fill="#6a6a7a" />
			<Cut pts={strip([x + 140, floor - 278], [x - 110, floor], 10, 10)} fill="#5a5a6a" />
		</Obj>
		<TableBoard cx={x} y={floor - 304} w={220} pos={LOCKED} />
	</>
);
const Hall: React.FC<{id: string; cam: Cam; bg?: string; lights?: Light[]; children?: React.ReactNode; win?: boolean}> = ({id, cam, bg = '#3a2a6a', lights, children, win}) => (
	<World
		cam={cam}
		fg={<Spectators seed={id.charCodeAt(2) * 3} />}
		bg={bg}
		under={
			<>
				<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill={bg} />
				{Array.from({length: 10}, (_, i) => (
					<Cut key={i} pts={rect(-300 + i * 180, -400, 90, MFLOOR + 400, i)} fill={tone(bg, 1.08)} edge={0} />
				))}
				{win && (
					<>
						<Cut pts={rect(170, 300, 740, 640, 3)} fill="#f2e4c8" edge={0} />
						<rect x={196} y={326} width={688} height={588} fill="#2a3a7a" />
						{Array.from({length: 8}, (_, i) => {
							const h = 160 + Math.abs(rnd(4, i)) * 300;
							return (
								<g key={i}>
									<rect x={200 + i * 86} y={914 - h} width={74} height={h} fill="#3a4a8a" />
									{Array.from({length: Math.floor(h / 50)}, (_, j) => <rect key={j} x={214 + i * 86 + (j % 2) * 30} y={914 - h + 20 + j * 46} width={14} height={20} fill="#fff1a8" />)}
								</g>
							);
						})}
					</>
				)}
				<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill="#5a3a3a" edge={0} />
			</>
		}
		light={<Lighting id={id} ambient={0.4} lights={lights ?? [{k: 'cone', x: 540, y: 300, spread: 60, len: 1300, c: '#ffeec0', dust: true}]} />}
	>
		<ChkDefs />
		{children}
	</World>
);
// TV talent-show stage
const TvStage: React.FC<{id: string; cam: Cam; children?: React.ReactNode}> = ({id, cam, children}) => {
	const f = useCurrentFrame();
	return (
		<World
			cam={cam}
			fg={<Spectators seed={id.charCodeAt(2) * 11} />}
			bg="#1a0f3a"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill="#1e1248" />
					{Array.from({length: 9}, (_, i) => (
						<Cut key={i} pts={strip([540, 200], [-300 + i * 210, MFLOOR], 4, 40)} fill={i % 2 ? '#2a1a6a' : '#24165a'} edge={0} />
					))}
					<Cut pts={rect(140, 200, 800, 200, 1)} fill="#0e0a24" edge={0} />
					<Label x={540} y={300} text="GOT TALENT" size={96} font={SANS} weight={700} color={PAL.gold} spacing={4} />
					<Label x={540} y={370} text="ESPAÑA · FINAL" size={44} font={SANS} weight={700} color="#cfd6ff" spacing={8} />
					<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill="#2a1a4a" edge={0} />
					{Array.from({length: 12}, (_, i) => (
						<circle key={i} cx={-200 + i * 140} cy={MFLOOR + 30} r={8} fill={['#ff6a8a', '#7ad0ff', PAL.gold][i % 3]} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 6 + i))} />
					))}
				</>
			}
			light={<Lighting id={id} ambient={0.45} lights={[{k: 'cone', x: 200, y: 0, dir: 18, spread: 30, len: 1500, c: '#ff8ad0', p: 0.7}, {k: 'cone', x: 880, y: 0, dir: -18, spread: 30, len: 1500, c: '#8ad0ff', p: 0.7}, {k: 'cone', x: 540, y: 300, spread: 50, len: 1200, c: '#fff1c8', dust: true}]} />}
		>
			<ChkDefs />
			{children}
		</World>
	);
};

// ======================= R01 =======================
// "Algunos amigos le enseñan partidas de Rey Enigma sin saber que el hombre de la máscara es él."
export const R01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const re = cue('R01', 'rey enigma');
	const es = cue('R01', 'es él');
	const FL = 1500;
	const seat = FL - 170;
	const cam = useCam([
		[0, 0, 60, 1.0],
		[es - 6, 0, 60, 1.0],
		[es + 8, 0, -40, 1.3],
		[d, 0, -50, 1.34],
	]);
	return (
		<World
			cam={cam}
			bg="#f2c8a0"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={FL + 400} fill="#e8a888" />
					{Array.from({length: 10}, (_, i) => (
						<Cut key={i} pts={rect(-300 + i * 180, -400, 90, FL + 400, i)} fill="#eeb294" edge={0} />
					))}
					<Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#8a5a3a" edge={0} />
					<Cut pts={[[60, FL + 40], [1020, FL + 40], [1140, FL + 330], [-60, FL + 330]]} fill="#c8604a" />
					<Cut pts={[[100, FL + 60], [980, FL + 60], [1090, FL + 306], [-10, FL + 306]]} fill="#d8785a" edge={0} />
				</>
			}
			fg={
				<Obj r={6}>
					<Cut pts={rect(180, 1720, 720, 40, 1)} fill={PAL.wood} />
					<Cut pts={rect(220, 1760, 30, 240, 2)} fill={tone(PAL.wood, 0.85)} />
					<Cut pts={rect(830, 1760, 30, 240, 3)} fill={tone(PAL.wood, 0.85)} />
					<Cut pts={rect(330, 1660, 60, 60, 4)} fill="#f2efe8" />
					<Cut pts={rect(680, 1666, 54, 54, 5)} fill="#d8413a" />
					<Cut pts={rect(470, 1690, 160, 30, 6)} fill="#3a3a52" />
				</Obj>
			}
			light={<Lighting id="r01" ambient={0.2} lights={[{k: 'cone', x: 540, y: 120, spread: 70, len: 1500, c: '#fff1c8'}, {k: 'pt', x: 360, y: 1050, r: 260, c: '#a8d0ff', p: 0.8}]} />}
		>
			<ChkDefs />
			<Pendant x={540} y={140} seed={2} />
			{/* sofa back */}
			<Obj r={6}>
				<Cut pts={rect(70, FL - 480, 940, 320, 1)} fill="#3a7a8a" />
				<Cut pts={rect(40, FL - 330, 90, 330, 2)} fill="#2f6a7a" />
				<Cut pts={rect(950, FL - 330, 90, 330, 3)} fill="#2f6a7a" />
			</Obj>
			<Toon x={300} hip={seat} s={1} look={L.pal1} view="front" mood="smile" talking={f < es} seed={1} pose={sit({armN: [60, 60], armF: [30, 50]})} />
			<Toon x={540} hip={seat} s={1} look={L.pal3} view="front" mood={f > es ? 'smile' : 'calm'} seed={2} pose={sit({eye: [-0.6, 0.4]})} />
			<Toon x={780} hip={seat} s={1} look={L.pal2} view="front" mood="grin" seed={3} pose={sit({eye: [-0.8, 0.4]})} />
			<Obj r={6}>
				<Cut pts={rect(60, seat - 10, 960, 120, 4)} fill="#4a8a9a" />
			</Obj>
			<Phone x={430} y={1190} s={0.34} rot={-8}>
				<rect width={300} height={560} fill="#cfd6e8" />
				<Toon x={150} ground={520} s={0.75} look={E} view="front" mood="calm" seed={9} pose={{armN: [40, 50], armF: [-40, -50]}} />
			</Phone>
			{/* the middle one knows */}
			<Bubble x={410} y={340} w={260} h={220} tx={530} ty={720} p={pop(f, es, 10)} c={PAL.cream} seed={4}>
				<g transform="translate(540 490) scale(0.42)">
					<Toon x={0} ground={0} s={1} look={E} view="front" mood="calm" seed={7} />
				</g>
			</Bubble>
			<Card x={760} y={600} w={400} h={110} size={60} text="REY ENIGMA" p={pop(f, re, 12)} c={PAL.gold} rot={4} />
		</World>
	);
};

// ======================= R02 =======================
// "Apareció en 2021 en las calles de Madrid,"
export const R02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const mad = cue('R02', 'madrid');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 40, 1.08],
	]);
	return (
		<Street id="r02" cam={cam}>
			<StreetTable x={620} floor={SFL} />
			<Toon x={850} ground={SFL} s={1.15} look={E} view="q" facing={-1} mood="calm" seed={5} pose={{armN: [40, 40], armF: [20, 30]}} />
			{[0, 1].map((i) => {
				const ph = f / 22 + i * 0.5;
				return <Toon key={i} x={lerp(-100, 400, ((f / d + i * 0.4) % 1))} ground={SFL + 40 + i * 30} s={1.0} look={WALKER[i]} view="q" facing={1} mood="calm" seed={10 + i} pose={walkPose(ph)} />;
			})}
			<Card x={300} y={420} w={340} h={140} size={92} text="2021" p={pop(f, 2, 12)} c={PAL.gold} rot={-3} />
			<Card x={300} y={600} w={360} h={120} size={70} text="MADRID" p={pop(f, mad, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Street>
	);
};

// ======================= R03 =======================
// "con un traje de cuadros blancos y negros, un distorsionador de voz"
export const R03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const voz = cue('R03', 'distorsionador');
	const cam = useCam([
		[0, 0, -80, 1.6],
		[d, 0, -100, 1.66],
	]);
	return (
		<Street id="r03" cam={cam}>
			<Toon x={540} ground={1500} s={1.3} look={E} view="front" mood="calm" seed={5} talking={f > voz} pose={{armN: [30, 70], armF: [-30, -70]}} />
			{/* the voice changer: a small box at the collar, zig-zag sound */}
			<Obj r={4}>
				<Cut pts={rect(510, 790, 60, 40, 1)} fill="#2a2a3a" />
				<circle cx={540} cy={810} r={8} fill={f > voz && Math.floor(f / 4) % 2 ? '#ff5a4a' : '#5a2a2a'} />
			</Obj>
			{f > voz && (
				<g opacity={pop(f, voz, 8)}>
					<Bubble x={620} y={480} w={330} h={150} tx={600} ty={760} c={PAL.cream} seed={3}>
						<Wave x={650} y={555} w={270} h={90} n={18} c={PAL.violet} seed={4} />
					</Bubble>
				</g>
			)}
		</Street>
	);
};

// ======================= R04 =======================
// "y una oferta: cien euros a quien le ganara."
export const R04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cien = cue('R04', '100');
	const cam = useCam([
		[0, 0, 40, 1.0],
		[d, 0, 60, 1.06],
	]);
	const tip = prog(f, d - 30, d - 16);
	return (
		<Street id="r04" cam={cam} crowd>
			<Obj r={6}>
				<g transform={`translate(550 1100) scale(${pop(f, cien, 12)}) translate(-550 -1100)`}>
				<Cut pts={rect(380, 820, 340, 300, 1)} fill={PAL.cream} />
				<Label x={550} y={930} text="100 €" size={110} font={SANS} weight={700} color={PAL.red} />
				<Label x={550} y={1010} text="SI ME GANAS" size={46} font={SANS} weight={700} color={PAL.ink} />
				</g>
				<Cut pts={strip([550, 1120], [550, SFL - 300], 12, 12)} fill="#6a6a7a" />
			</Obj>
			<StreetTable x={540} floor={SFL} />
			<Toon x={800} ground={SFL} s={1.1} look={E} view="q" facing={-1} mood="calm" seed={5} pose={{armN: [70, 30], armF: [20, 30]}} />
			<Toon x={280} ground={SFL + 20} s={1.1} look={WALKER[2]} view="q" facing={1} mood={tip > 0.5 ? 'sad' : 'focus'} seed={12} pose={{armN: [60, 50], armF: [10, 30], lean: 10}} />
		</Street>
	);
};

// ======================= R05 =======================
// "Ese diciembre llegó a la final de Got Talent España"
export const R05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const fin = cue('R05', 'final');
	const walk = prog(f, 0, fin + 10);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<TvStage id="r05" cam={cam}>
			<Toon x={lerp(200, 540, walk)} ground={MFLOOR + 20} s={1.2} look={E} view={walk < 1 ? 'q' : 'front'} facing={1} mood="calm" seed={5} pose={walk < 1 ? walkPose(f / 20) : {armN: [100, 30], armF: [-100, -30]}} />
			<Card x={540} y={560} w={420} h={130} size={74} text="DICIEMBRE" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
		</TvStage>
	);
};

// ======================= R06 =======================
// "para jugar contra Anatoli Kárpov, excampeón del mundo."
export const R06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const kar = cue('R06', 'karpov');
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 60, 60, 1.08],
	]);
	return (
		<TvStage id="r06" cam={cam}>
			<Match a={{look: E, pose: think(), mood: 'calm'}} b={{look: L.karpovOld, pose: sit({eye: [-0.4, 0.6]}), mood: 'focus'}} pos={LOCKED} cloth="#3a1a6a" />
			<Card x={760} y={620} w={420} h={170} size={70} text="KÁRPOV" sub="EXCAMPEÓN" p={pop(f, kar, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</TvStage>
	);
};

// ======================= R07 =======================
// "La partida terminó en tablas:"
export const R07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const tab = cue('R07', 'tablas');
	const cam = useCam([
		[0, 0, 80, 1.1],
		[d, 0, 60, 1.14],
	]);
	return (
		<TvStage id="r07" cam={cam}>
			<Match a={{look: E, pose: sit({armN: [70, 40]}), mood: 'calm'}} b={{look: L.karpovOld, pose: sit({armN: [70, 40]}), mood: 'smile'}} pos={LOCKED} cloth="#3a1a6a" />
			<Card x={540} y={560} w={420} h={150} size={96} text="TABLAS" p={pop(f, tab, 12)} c={PAL.gold} rot={-3} />
		</TvStage>
	);
};

// ======================= R08 =======================
// "a Kárpov se le acabó el tiempo, pero a Enigma no le quedaba material para darle mate."
export const R08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const tie = cue('R08', 'tiempo');
	const mat = cue('R08', 'material');
	const showBoard = f > mat - 10;
	const b = mkBoard(540, 1100, 820, 560, 0.85);
	const ps: BP[] = [
		{k: 'K', c: 2, r: 2, w: true},
		{k: 'K', c: 5, r: 5, w: false},
		{k: 'B', c: 4, r: 3, w: false},
		{k: 'P', c: 6, r: 4, w: false},
	];
	const cam = useCam([
		[0, 0, 140, 1.7],
		[d, 0, 140, 1.74],
	]);
	const flag = prog(f, tie - 8, tie);
	return showBoard ? (
		<World cam={{x: 0, y: 0, z: 1}} bg="#1e1248" under={<rect x={-400} y={-400} width={1880} height={2720} fill="#24165a" />} light={<Lighting id="r08b" ambient={0.25} lights={[{k: 'pt', x: 540, y: 1000, r: 900, c: '#fff1c8'}]} />}>
			<BoardBase b={b} seed={4} />
			<Pieces b={b} ps={ps} />
			<Card x={540} y={420} w={520} h={150} size={60} text="SOLO EL REY" sub="ENIGMA (BLANCAS)" p={pop(f, mat - 8, 12)} c={PAL.cream} rot={-2} />
			<Stamp x={540} y={720} text="SIN MATE" p={prog(f, mat + 6, mat + 14)} size={90} rot={-10} />
		</World>
	) : (
		<TvStage id="r08" cam={cam}>
			<Match a={{look: E, pose: sit(), mood: 'calm'}} b={{look: L.karpovOld, pose: sit({eye: [-0.6, -0.4]}), mood: f > tie ? 'shock' : 'tense'}} pos={LOCKED} cloth="#3a1a6a" clock={{tl: 0.3, tr: 0.98 + flag * 0.02}} />
			<Stamp x={600} y={930} text="TIEMPO" p={prog(f, tie, tie + 8)} size={50} rot={-10} />
		</TvStage>
	);
};

// ======================= R09 =======================
// "En Nueva York le ganó tres a uno a Levy Rozman en una revancha con mil dólares en juego."
export const R09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const g = cue('R09', 'ganó');
	const lev = cue('R09', 'levi');
	const mil = cue('R09', 'mil');
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Hall id="r09" cam={cam} win bg="#2a3a6a">
			<Match a={{look: E, pose: think(), mood: 'calm'}} b={{look: L.levy, pose: sit({eye: [-0.4, 0.6]}), mood: f > g ? 'sad' : 'focus', talking: f > lev}} pos={LOCKED} lift={{i: kingI(false), dx: prog(f, g, g + 12) * 12, dy: prog(f, g, g + 12) * 10}} />
			<Score x={540} y={240} a="ENIGMA" b="ROZMAN" sa="3" sb="1" hi="a" fb="usa" s={0.8 * pop(f, g, 12)} />
			<Card x={300} y={560} w={300} h={120} size={64} text="NUEVA YORK" p={pop(f, 2, 12)} c={PAL.cream} rot={-4} />
			<Card x={800} y={560} w={300} h={130} size={84} text="$1000" p={pop(f, mil, 12)} c={PAL.green} ink={PAL.cream} rot={4} />
		</Hall>
	);
};

// ======================= R10 =======================
// "Más tarde se sentó frente a Garry Kasparov."
export const R10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const sen = cue('R10', 'sentó');
	const kas = cue('R10', 'kasparov');
	const down = prog(f, sen - 6, sen + 10);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 60, 1.08],
	]);
	return (
		<Hall id="r10" cam={cam} bg="#4a2a4a">
			<Pendant x={540} y={300} seed={4} />
			<Match a={{look: E, pose: down < 1 ? {armN: [10, 20], armF: [-10, 20]} : sit(), mood: 'calm', standing: 1 - down}} b={{look: L.kasparovOld, pose: think(), mood: 'focus'}} pos={LOCKED} />
			<Card x={760} y={620} w={460} h={120} size={58} text="GARRY KASPAROV" p={pop(f, kas, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Hall>
	);
};

// ======================= R11 =======================
// "Dice que juega torneos con su nombre real" — a tournament hall; one of the players could be him.
export const R11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const nom = cue('R11', 'nombre');
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Hall id="r11" cam={cam} bg="#2a4a6a">
			<Match a={{look: L.pal3, pose: think(), mood: 'focus'}} b={{look: L.pal1, pose: sit({eye: [-0.4, 0.6]}), mood: 'focus'}} pos={LOCKED} />
			<Obj r={5}>
				<Cut pts={[[290, 1196], [430, 1196], [422, 1152], [298, 1152]]} fill={PAL.cream} />
				<Label x={360} y={1184} text="¿?¿?¿?" size={24} font={SANS} weight={700} color={PAL.ink} />
			</Obj>
			<Bubble x={70} y={560} w={300} h={200} tx={200} ty={880} p={pop(f, nom, 10)} c={PAL.cream} seed={2}>
				<g transform="translate(220 740) scale(0.34)">
					<Toon x={0} ground={0} s={1} look={E} view="front" mood="calm" seed={7} />
				</g>
			</Bubble>
			<Card x={700} y={520} w={440} h={120} size={58} text="NOMBRE REAL" p={pop(f, nom, 12)} c={PAL.gold} rot={3} />
		</Hall>
	);
};

// ======================= R12 =======================
// "y que solo ocho personas saben su edad."
export const R12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ocho = cue('R12', '8');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 0, 1.04],
	]);
	return (
		<World cam={cam} bg="#24306a" under={<rect x={-400} y={-400} width={1880} height={2720} fill="#2a2a6a" />} light={<Lighting id="r12" ambient={0.25} lights={[{k: 'pt', x: 540, y: 1000, r: 900, c: '#fff1c8'}]} />}>
			<ChkDefs />
			{Array.from({length: 8}, (_, i) => {
				const x = 180 + (i % 4) * 240;
				const y = 940 + Math.floor(i / 4) * 330;
				const on = f > ocho + i * 3;
				return (
					<g key={i} opacity={on ? 1 : 0.35}>
						<Toon x={x} ground={y} s={0.48} look={[L.pal1, L.pal2, L.pal3, ...WALKER, L.pal1, L.pal2][i]} view="front" mood={on ? 'smile' : 'calm'} seed={i} />
					</g>
				);
			})}
			<Card x={540} y={420} w={340} h={200} size={140} text="8" p={pop(f, ocho, 12)} c={PAL.gold} rot={-3} />
			<Card x={540} y={1400} w={520} h={110} size={60} text="SABEN SU EDAD" p={pop(f, ocho + 10, 12)} c={PAL.cream} rot={2} />
		</World>
	);
};

// ======================= R13 =======================
// "Cuando lo fotografían, cierra los ojos." — a flash, and two closed-eye lines drawn on the mask.
export const R13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const fot = cue('R13', 'fotografían');
	const cie = cue('R13', 'cierra');
	const flash = f > fot && f < fot + 6 ? 1 - (f - fot) / 6 : 0;
	const closed = prog(f, cie - 4, cie + 6);
	const cam = useCam([
		[0, 0, -120, 1.7],
		[d, 0, -130, 1.76],
	]);
	// head centre of a front Toon at ground 1500, s=1.3: hip 1500-236*1.3, head = hip - 252*1.3
	const hy = 1500 - 236 * 1.3 - 252 * 1.3;
	return (
		<Street id="r13" cam={cam} crowd>
			<Toon x={540} ground={1500} s={1.3} look={E} view="front" mood="calm" seed={5} breathe={false} pose={{armN: [20, 30], armF: [-20, -30]}} />
			{closed > 0 &&
				[-1, 1].map((sd) => (
					<Cut key={sd} pts={[[540 + sd * 34 - 16, hy - 8], [540 + sd * 34, hy - 8 + 9 * closed], [540 + sd * 34 + 16, hy - 8], [540 + sd * 34, hy - 8 + 13 * closed]]} fill="#d8303a" edge={0} boil={0.4} />
				))}
			<rect x={-400} y={-400} width={1880} height={2720} fill="#fff" opacity={flash * 0.85} />
			<Card x={540} y={560} w={300} h={110} size={64} text="¡FLASH!" p={pop(f, fot, 10) * (f < cie ? 1 : 0)} c={PAL.gold} rot={-4} />
		</Street>
	);
};

export const ENIGMA_SCENES: Record<string, React.FC<{d: number}>> = {R01, R02, R03, R04, R05, R06, R07, R08, R09, R10, R11, R12, R13};
