import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {Look, Pose, Toon, nz, seated, tone} from '../kit/toon';
import {Bubble, Confetti, PAL, Pine} from '../kit/world';
import {SANS} from '../kit/fonts';
import {Card} from '../kit/sets';
import {Cup, HallBack, HallFloor, Pendant, START, LOCKED, TableBoard} from '../kit/sets2';
import {BoardBase, HeroPiece, mkBoard, Sq} from '../kit/boardkit';
import {Crown, Doc, FilmCam, Flag, L, Match, MFLOOR, Passport, PoleFlag, Score, Spectators, Stamp} from '../kit/sets3';
import {S, World, clamp01, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_fischer.json';

export const TLF = makeTimeline(tl, words);
const cue = TLF.cue;
type Cam = {x: number; y: number; z: number};

// head top of a standing Toon (default legs): ground - 550*s; seated in Match: about 960
const headTop = (ground: number, s: number) => ground - 550 * s;
const OPP: Look = {skin: '#e8b892', hair: '#3a2a24', style: 'short', jacket: '#5a4a3a', shirt: '#f2efe8', tie: '#2a2a3a', pants: '#3a3028', shoe: '#1a1618', glasses: true};
const SHOP: Look = {skin: '#e0b088', hair: '#8a8090', style: 'bald', jacket: '#f2ecda', shirt: '#fff', pants: '#5a4430', shoe: '#2a1d1a', mustache: '#6a6270'};

// ---------- Reykjavik 1972 hall ----------
const hallLights = (f: number, extra: Light[] = []): Light[] => [
	{k: 'cone', x: 540, y: 340, spread: 48, len: 1100, c: '#ffe6a8', dust: true},
	{k: 'cone', x: 160, y: 500, dir: 8, spread: 40, len: 1000, c: '#a8d0ff', p: 0.5},
	{k: 'cone', x: 920, y: 500, dir: -8, spread: 40, len: 1000, c: '#a8d0ff', p: 0.5},
	...extra,
];
// wall sign text only when no card sits over it; an audience row in front fills the floor
const Hall: React.FC<{id: string; cam: Cam; children?: React.ReactNode; lights?: Light[]; amb?: number; title?: string; sub?: string; fg?: React.ReactNode; crowd?: boolean}> = ({id, cam, children, lights = [], amb = 0.4, title = '', sub = '', fg, crowd = true}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#17507a" under={<><HallBack floor={MFLOOR} title={title} sub={sub} /><HallFloor floor={MFLOOR} /></>} fg={<>{crowd && <Spectators seed={id.length * 7 + id.charCodeAt(2)} />}{fg}</>} light={<Lighting id={id} ambient={amb} lights={hallLights(f, lights)} />}>
			<Pendant x={540} y={280} seed={1} />
			<PoleFlag x={70} floor={MFLOOR - 40} kind="usa" seed={1} />
			<PoleFlag x={1000} floor={MFLOOR - 40} kind="urss" seed={2} w={150} />
			{children}
		</World>
	);
};
const Arb: React.FC<{x?: number; look?: Look; eye?: [number, number]}> = ({x = 640, look = L.arbiter, eye = [0, 0.8]}) => (
	<Toon x={x} ground={MFLOOR - 60} s={1.0} look={look} view="front" mood="calm" seed={21} talking={false} pose={{armN: [12, 20], armF: [-12, -20], eye}} />
);
const sit = (p: Pose = {}) => seated({armN: [40, 50], armF: [34, 54], ...p});
const think = (f: number, seed = 0) => sit({lean: 12, armN: [150, -130], armF: [36, 60], handN: 'fist', eye: [0.5, 0.7 + nz(f / 30, seed) * 0.1]});

// ======================= F01 =======================
// "En 1972, el aspirante al título mundial de ajedrez no se presentó a la segunda partida." Spassky waits, the other chair is empty.
export const F01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const seg = cue('F01', 'segunda');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[seg, 0, 60, 1.1],
		[d, 0, 70, 1.14],
	]);
	return (
		<Hall id="f01" cam={cam}>
			<Match a={{look: L.fischer, absent: true}} b={{look: L.spassky, pose: sit({armN: [60, 90], eye: [-0.6, 0.2]}), mood: 'calm'}} pos={START} clock={{tl: f / 60, tr: 0.4}} behind={<Arb eye={[-0.8, 0.2]} />} />
			<Card x={540} y={470} w={360} h={140} size={96} text="1972" p={pop(f, 4, 12)} c={PAL.gold} rot={-3} />
			<Card x={540} y={640} w={360} h={110} size={56} text="PARTIDA 2" p={pop(f, seg, 12)} c={PAL.cream} rot={4} />
		</Hall>
	);
};

// ======================= F02 =======================
// "La perdió sin mover una pieza": the clock runs out, a stamp over the empty chair.
export const F02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const per = cue('F02', 'perdió');
	const pie = cue('F02', 'pieza');
	const cam = useCam([
		[0, -60, 160, 1.6],
		[d, -80, 170, 1.66],
	]);
	return (
		<Hall id="f02" cam={cam}>
			<Match a={{look: L.fischer, absent: true}} b={{look: L.spassky, pose: sit({eye: [-0.6, 0.4]}), mood: f > pie ? 'sad' : 'calm'}} pos={START} clock={{tl: Math.min(1, 0.85 + f / 60), tr: 0.4}} />
			<Stamp x={330} y={1090} text="PERDIDA" p={prog(f, per, per + 8)} size={70} rot={-12} />
		</Hall>
	);
};

// ======================= F03 =======================
// "y aun así terminó siendo campeón."
export const F03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = cue('F03', 'campeón');
	const c = useCam([
		[0, 0, 100, 1.0],
		[d, 0, 60, 1.08],
	]);
	const G = 1560;
	const top = headTop(G, 1.3);
	const drop = prog(f, cam - 14, cam + 2);
	return (
		<Hall id="f03" cam={c} title="REIKIAVIK" sub="1972">
			<Toon x={190} ground={G - 40} s={1.0} look={L.arbiter} view="q" facing={1} mood="smile" seed={22} pose={{armN: [70 + Math.abs(Math.sin(f / 4)) * 20, 40], armF: [60, 50]}} />
			<Toon x={890} ground={G - 40} s={1.0} look={L.official} view="q" facing={-1} mood="smile" seed={23} pose={{armN: [70 + Math.abs(Math.cos(f / 4)) * 20, 40], armF: [60, 50]}} />
			<Confetti n={60} from={cam} seed={3} />
			<Toon x={540} ground={G} s={1.3} look={L.fischer} view="front" mood={f > cam ? 'grin' : 'smile'} seed={4} pose={{armN: [f > cam ? 100 : 10, 30], armF: [f > cam ? -100 : -10, -30], handN: 'fist', handF: 'fist'}} />
			<Crown x={540} y={lerp(top - 500, top - 18, drop)} s={0.7} rot={(1 - drop) * 20} />
		</Hall>
	);
};

// ======================= F04 =======================
// "Se llamaba Bobby Fischer."
export const F04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const n = cue('F04', 'bobby');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, -10, 1.04],
	]);
	return (
		<World
			cam={cam}
			bg="#7a5ab8"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={2720} fill="#6a4aa8" />
					{Array.from({length: 12}, (_, i) => (
						<Cut key={i} pts={rect(-200 + i * 130, -200, 70, 2400, i)} fill="#7656b4" edge={0} />
					))}
				</>
			}
			light={<Lighting id="f04" ambient={0.25} lights={[{k: 'cone', x: 300, y: 0, dir: 14, spread: 50, len: 1600, c: '#fff1c8'}]} />}
		>
			<HeroPiece k="K" x={130} y={1960} h={640} white={false} tilt={-4} />
			<HeroPiece k="Q" x={960} y={1960} h={600} white tilt={4} />
			<Toon x={540} ground={2120} s={3.0} r={3} look={L.fischer} view="q" facing={1} mood="smile" seed={5} talking={false} pose={{armN: [6, 10], armF: [-6, 10]}} />
			<Card x={540} y={300} w={640} h={140} size={88} text="BOBBY FISCHER" p={pop(f, n, 12)} c={PAL.gold} rot={-2} />
		</World>
	);
};

// ======================= F05 =======================
// "Había aprendido a jugar a los seis años, con un tablero que su hermana compró en una tienda de golosinas"
const Jars: React.FC<{y: number}> = ({y}) => {
	const cols = ['#ff6a8a', '#f6b72e', '#7ad0ff', '#9af07a', '#ff9a3a', '#c88aff'];
	return (
		<>
			{[0, 1, 2].map((row) => (
				<g key={row}>
					<Cut pts={rect(-100, y + row * 230, 1280, 22, row)} fill={PAL.wood} />
					{Array.from({length: 8}, (_, i) => {
						const x = -40 + i * 160;
						const yy = y + row * 230;
						return (
							<Obj key={i} r={4}>
								<Cut pts={[[x, yy], [x + 100, yy], [x + 110, yy - 120], [x + 90, yy - 150], [x + 10, yy - 150], [x - 10, yy - 120]]} fill="#e8f4ff" opacity={0.9} />
								{Array.from({length: 6}, (_, j) => (
									<Cut key={j} pts={ngon(x + 20 + (j % 3) * 30, yy - 20 - Math.floor(j / 3) * 34, 14, 14, 7, i * 9 + j)} fill={cols[(i + j + row) % cols.length]} edge={0} />
								))}
								<Cut pts={rect(x + 6, yy - 172, 88, 24, i + row * 10)} fill={cols[(i + row) % cols.length]} />
							</Obj>
						);
					})}
				</g>
			))}
		</>
	);
};
const ChessBox: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
	<Obj r={5}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={rect(-90, -60, 180, 60, 1)} fill="#b8402e" />
			<g transform={`rotate(${-open * 100} -90 -60)`}>
				<Cut pts={rect(-94, -76, 188, 22, 2)} fill="#d8503a" />
			</g>
			{[0, 1, 2, 3].map((i) => (
				<Cut key={i} pts={rect(-80 + i * 40, -58, 40, 40, i + 3)} fill={i % 2 ? '#f0dcb4' : '#7a4a2a'} edge={0} />
			))}
			<Label x={0} y={-24} text="AJEDREZ" size={26} font={SANS} weight={700} color={PAL.cream} />
		</g>
	</Obj>
);
// a low candy shelf in the foreground (we look over it into the shop)
const FrontShelf: React.FC = () => {
	const cols = ['#ff6a8a', '#f6b72e', '#7ad0ff', '#9af07a', '#ff9a3a', '#c88aff'];
	return (
		<>
			{Array.from({length: 9}, (_, i) => (
				<g key={i}>
					<Cut pts={strip([-60 + i * 140, 1700], [-80 + i * 140 + (i % 2) * 30, 1560 - (i % 3) * 30], 6, 6)} fill="#f2efe8" seed={i} />
					<Cut pts={ngon(-80 + i * 140 + (i % 2) * 30, 1540 - (i % 3) * 30, 42, 42, 14, i)} fill={cols[i % cols.length]} />
					<Cut pts={ngon(-80 + i * 140 + (i % 2) * 30, 1540 - (i % 3) * 30, 18, 18, 10, i + 20)} fill="#fff" edge={0} />
				</g>
			))}
			<Obj r={6}>
				<Cut pts={rect(-200, 1700, 1480, 400, 1)} fill="#d84b6a" />
				<Cut pts={rect(-200, 1690, 1480, 30, 2)} fill="#f6e6c8" />
				{Array.from({length: 8}, (_, i) => (
					<Cut key={i} pts={rect(-160 + i * 180, 1750, 140, 300, i + 4)} fill="#e86a84" />
				))}
			</Obj>
		</>
	);
};
export const F05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const seis = cue('F05', '6');
	const her = cue('F05', 'hermana');
	const gol = cue('F05', 'golosinas');
	const FL = 1500;
	const cam = useCam([
		[0, 0, -40, 1.1],
		[gol, 0, -50, 1.14],
		[d, 0, -60, 1.18],
	]);
	const buy = prog(f, her, her + 20); // the box moves from the counter to her hands
	return (
		<World
			cam={cam}
			fg={<FrontShelf />}
			bg="#f0d8b0"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={FL + 400} fill="#f6c8c8" />
					{Array.from({length: 10}, (_, i) => (
						<Cut key={i} pts={rect(-300 + i * 180, -400, 90, FL + 400, i)} fill="#fbd8d8" edge={0} />
					))}
					<Jars y={420} />
					<Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#c88a5a" edge={0} />
					{Array.from({length: 10}, (_, i) => (
						<Cut key={i} pts={rect(-400 + i * 200, FL, 100, 700, i + 40)} fill="#b87a4a" edge={0} />
					))}
				</>
			}
			light={<Lighting id="f05" ambient={0.15} lights={[{k: 'pt', x: 540, y: 200, r: 1400, c: '#fff1c8'}]} />}
		>
			{/* shopkeeper behind the counter */}
			<Toon x={820} ground={FL} s={1.1} look={SHOP} view="q" facing={-1} mood="smile" seed={7} pose={{armN: [40 - buy * 20, 40], armF: [20, 40]}} />
			<Obj r={6}>
				<Cut pts={rect(620, FL - 360, 420, 360, 1)} fill="#d84b6a" />
				<Cut pts={rect(600, FL - 380, 460, 30, 2)} fill="#f6e6c8" />
				{[0, 1, 2].map((i) => (
					<Cut key={i} pts={rect(640 + i * 136, FL - 330, 112, 290, i + 4)} fill="#e86a84" />
				))}
			</Obj>
			<ChessBox x={lerp(760, 380, buy)} y={lerp(FL - 380, FL - 470, buy) - Math.sin(buy * Math.PI) * 60} s={0.9} />
			<Toon x={360} ground={FL} s={0.95} look={L.sister} view="q" facing={1} mood="smile" seed={8} pose={{armN: [lerp(30, 70, buy), lerp(30, 60, buy)], armF: [lerp(-10, 60, buy), 50]}} />
			<Toon x={170} ground={FL} s={0.62} look={L.fKid} view="q" facing={1} mood={buy > 0.5 ? 'grin' : 'calm'} seed={9} pose={{armN: [buy > 0.5 ? 120 : 10, 20], eye: [0.6, -0.6]}} />
			<Card x={220} y={820} w={300} h={130} size={74} text="6 AÑOS" p={pop(f, seis, 12)} c={PAL.gold} rot={-4} />
		</World>
	);
};

// ======================= F06 =======================
// "y las instrucciones de la caja."
export const F06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ins = cue('F06', 'instrucciones');
	const FL = 1500;
	const cam = useCam([
		[0, 90, 80, 1.3],
		[d, 90, 90, 1.36],
	]);
	return (
		<World
			cam={cam}
			bg="#f6e6c8"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={FL + 400} fill="#9ac8a8" />
					{Array.from({length: 9}, (_, i) => (
						<Cut key={i} pts={rect(-300 + i * 200, -400, 100, FL + 400, i)} fill="#a8d4b4" edge={0} />
					))}
					<Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#b87a4a" edge={0} />
					{Array.from({length: 40}, (_, i) => ((i + Math.floor(i / 10)) % 2 ? <Cut key={i} pts={rect(-200 + (i % 10) * 150, FL + Math.floor(i / 10) * 110, 150, 110, i)} fill="#c88a5a" edge={0} /> : null))}
					{/* window with curtains */}
					<Cut pts={rect(150, 380, 360, 380, 5)} fill="#f6efe0" edge={0} />
					<rect x={174} y={404} width={312} height={332} fill="#9ad8ff" />
					<Cut pts={[[176, 736], [176, 660], [330, 700], [484, 650], [484, 736]]} fill="#6aa86a" edge={0} />
					<rect x={326} y={404} width={8} height={332} fill="#f6efe0" />
					<Cut pts={[[130, 360], [250, 360], [210, 800], [130, 800]]} fill="#e8604a" edge={0} />
					<Cut pts={[[410, 360], [530, 360], [530, 800], [450, 800]]} fill="#e8604a" edge={0} />
				</>
			}
			light={<Lighting id="f06" ambient={0.3} lights={[{k: 'cone', x: 540, y: 300, spread: 60, len: 1300, c: '#fff1c8'}]} />}
		>
			<Pendant x={540} y={300} seed={2} />
			<Obj r={6}>
				<Cut pts={ngon(960, 930, 60, 60, 18, 3)} fill="#f6efe0" />
				<Cut pts={strip([960, 930], [960, 886], 6, 4)} fill={PAL.ink} />
				<Cut pts={strip([960, 930], [992, 940], 6, 4)} fill={PAL.ink} />
			</Obj>
			{/* kitchen chair next to the boy */}
			<Obj r={6}>
				<Cut pts={rect(200, FL - 560, 24, 560, 7)} fill={PAL.wood} />
				<Cut pts={rect(200, FL - 300, 170, 26, 8)} fill={PAL.wood} />
				<Cut pts={rect(346, FL - 274, 22, 274, 9)} fill={tone(PAL.wood, 0.85)} />
			</Obj>
			{/* kitchen table with legs */}
			<Obj r={6}>
				<Cut pts={rect(560, FL - 420, 480, 34, 1)} fill={PAL.wood} />
				<Cut pts={rect(590, FL - 386, 26, 386, 2)} fill={tone(PAL.wood, 0.85)} />
				<Cut pts={rect(980, FL - 386, 26, 386, 3)} fill={tone(PAL.wood, 0.85)} />
			</Obj>
			<ChessBox x={860} y={FL - 420} s={0.9} open={1} />
			<Toon x={420} ground={FL} s={0.8} look={L.fKid} view="q" facing={1} mood="focus" seed={9} pose={{armN: [70, 40], armF: [60, 50], eye: [0.4, 0.5]}} />
			<Doc x={760} y={660} w={300} h={360} title="INSTRUCCIONES" size={30} lines={['♙ 1 casilla', '♘ en L', '♗ diagonal', '♖ recto']} p={prog(f, ins - 10, ins + 14)} rot={-6} />
		</World>
	);
};

// ======================= F07 =======================
// "A los catorce ganó el campeonato de Estados Unidos."
export const F07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const gan = cue('F07', 'ganó');
	const FL = 1500;
	const cam = useCam([
		[0, 0, 40, 1.0],
		[d, 0, 0, 1.08],
	]);
	const lift = prog(f, gan, gan + 14);
	return (
		<World cam={cam} bg="#2a3a7a" fg={<Spectators seed={7} />} under={<><rect x={-400} y={-400} width={1880} height={FL + 400} fill="#2a3a7a" /><Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#7a3a26" edge={0} /></>} light={<Lighting id="f07" ambient={0.35} lights={[{k: 'cone', x: 540, y: 100, spread: 50, len: 1600, c: '#fff1c8', dust: true}]} />}>
			<g transform={`translate(0 ${(1 - pop(f, 0, 16)) * -900})`}>
				<Obj r={6}>
					<Flag x={290} y={300} w={500} kind="usa" />
				</Obj>
			</g>
			{/* other boards of the championship behind him */}
			{[[-60, 330], [750, 1140]].map(([x0, x1], i) => (
				<g key={i}>
					<Obj r={6}>
						<Cut pts={rect(x0, FL - 300, x1 - x0, 300, 80 + i)} fill="#1d3f7a" />
						<Cut pts={rect(x0 - 10, FL - 320, x1 - x0 + 20, 26, 82 + i)} fill="#e9e1cc" />
					</Obj>
					<TableBoard cx={(x0 + x1) / 2} y={FL - 322} w={200} pos={LOCKED} />
				</g>
			))}
			{Array.from({length: 14}, (_, i) => {
				const t = i / 13;
				const x = -40 + t * 1160;
				const y = 160 + 4 * t * (1 - t) * 70;
				return <Cut key={i} pts={[[x - 34, y], [x + 34, y], [x, y + 70]]} fill={i % 3 === 0 ? PAL.red : i % 3 === 1 ? '#f2efe8' : '#2f5fa8'} seed={i} />;
			})}
			<Toon x={540} ground={FL} s={1.15} look={L.fTeen} view="q" facing={1} mood={lift > 0.5 ? 'grin' : 'smile'} seed={10} pose={{armN: [lerp(10, 150, lift), lerp(10, 20, lift)], armF: [lerp(-10, 140, lift), 20]}} />
			<g transform={`translate(540 ${lerp(1100, headTop(FL, 1.15) - 120, lift)}) scale(0.9)`}>
				<Cup s={1} shine={lift} />
			</g>
			<Card x={240} y={1260} w={300} h={130} size={72} text="14 AÑOS" p={pop(f, 2, 12)} c={PAL.gold} rot={-5} />
		</World>
	);
};

// ======================= F08 =======================
// "A los quince ya era gran maestro, el más joven de la historia hasta entonces." (ref: the teenager, hand on the cheek, US flag on the table)
export const F08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const gm = cue('F08', 'gran maestro');
	const mj = cue('F08', 'más joven');
	const cam = useCam([
		[0, -140, 180, 1.45],
		[gm, -60, 100, 1.2],
		[d, 0, 40, 1.0],
	]);
	return (
		<Hall id="f08" cam={cam}>
			<Match a={{look: L.fTeen, pose: think(f), mood: 'focus'}} b={{look: OPP, pose: sit({eye: [-0.4, 0.6]}), mood: 'tense'}} pos={LOCKED} front={<Flag x={360} y={1120} w={60} kind="usa" />} />
			<Card x={540} y={420} w={300} h={130} size={72} text="15 AÑOS" p={pop(f, 2, 12)} c={PAL.cream} rot={4} />
			<Card x={540} y={600} w={520} h={140} size={76} text="GRAN MAESTRO" p={pop(f, gm, 12)} c={PAL.gold} rot={-3} />
			<Stamp x={760} y={800} text="RÉCORD" p={prog(f, mj, mj + 8)} size={70} rot={10} />
		</Hall>
	);
};

// ======================= F09 =======================
const HOUSES = ['#d8413a', '#f6b72e', '#2f9bd0', '#4c9a3c', '#f2e6c8', '#d84b8a', '#ee7a22'];
const Town: React.FC<{gy: number; k?: number}> = ({gy, k = 1}) => (
	<>
		{Array.from({length: 7}, (_, i) => {
			const x = -20 + i * 160;
			const h = (220 + (i % 3) * 50) * k;
			return (
				<Obj key={i} r={5}>
					<Cut pts={rect(x, gy - h, 140, h, i)} fill={HOUSES[i]} />
					<Cut pts={[[x - 14, gy - h], [x + 70, gy - h - 80 * k], [x + 154, gy - h]]} fill={i % 2 ? '#3a3a52' : '#7a2a2a'} seed={i + 9} />
					<Cut pts={rect(x + 30, gy - h + 50 * k, 34, 44, i + 20)} fill="#fff1a8" />
					<Cut pts={rect(x + 80, gy - h + 50 * k, 34, 44, i + 30)} fill="#fff1a8" />
				</Obj>
			);
		})}
	</>
);
// snowy pines and a snowbank framing the bottom of the shot
const SnowBank: React.FC = () => (
	<>
		<Pine x={-20} y={2000} s={2.0} seed={5} snow />
		<Pine x={1110} y={2010} s={1.8} seed={6} snow />
		<Obj r={6}>
			<Cut pts={[[-200, 2100], [-200, 1880], [100, 1830], [380, 1870], [640, 1850], [900, 1880], [1280, 1840], [1280, 2100]]} fill="#f4f6ff" seed={3} />
		</Obj>
	</>
);
// "En Reikiavik, en plena Guerra Fría,"
export const F09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const gf = cue('F09', 'guerra');
	const GY = 1380;
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 0, 1.06],
	]);
	const meet = pop(f, gf, 16);
	return (
		<World
			cam={cam}
			fg={<SnowBank />}
			bg="#a8c8f0"
			sky={<rect x={-600} y={-600} width={2280} height={3200} fill="#a8c8f0" />}
			far={
				<>
					<Cut pts={[[-400, 1000], [0, 700], [300, 880], [600, 640], [900, 860], [1300, 700], [1500, 1000]]} fill="#8a9ac8" />
					<Cut pts={[[-60, 760], [0, 700], [60, 760], [30, 750]]} fill="#fff" edge={0} />
					<Cut pts={[[540, 700], [600, 640], [660, 700], [620, 690]]} fill="#fff" edge={0} />
				</>
			}
			under={<><Cut pts={rect(-600, GY, 2280, 1000, 1)} fill="#f4f6ff" edge={0} /><Cut pts={rect(-600, 980, 2280, 400, 2)} fill="#5a7ab8" edge={0} /></>}
			light={<Lighting id="f09" ambient={0.15} lights={[{k: 'pt', x: 300, y: 300, r: 1500, c: '#fff6e0'}]} />}
			vig={0.35}
		>
			<Town gy={GY} />
			<Pine x={60} y={GY + 40} s={0.9} seed={1} snow />
			<Pine x={1010} y={GY + 40} s={1} seed={2} snow />
			{[0, 1].map((i) => {
				const x = ((i ? 900 : 120) + (i ? -1 : 1) * f * 2.2) % 1200;
				const st = Math.sin(f / 5 + i * 2) * 22;
				return <Toon key={i} x={x} ground={GY + 230 + i * 50} s={0.85 + i * 0.1} look={i ? L.official : L.arbiter} view="q" facing={i ? -1 : 1} mood="calm" seed={30 + i} talking={false} pose={{armN: [st * 0.8, 10], armF: [-st * 0.8, 10], legN: [st, 0], legF: [-st, 0]}} />;
			})}
			<Card x={540} y={420} w={460} h={130} size={80} text="REIKIAVIK" p={pop(f, 2, 12)} c={PAL.cream} rot={-2} />
			<g transform={`translate(${lerp(-700, 0, meet)} 0)`}>
				<Obj r={6}>
					<Flag x={70} y={620} w={420} kind="usa" />
				</Obj>
			</g>
			<g transform={`translate(${lerp(700, 0, meet)} 0)`}>
				<Obj r={6}>
					<Flag x={590} y={620} w={420} kind="urss" />
				</Obj>
			</g>
			{/* snow */}
			{Array.from({length: 40}, (_, i) => (
				<circle key={i} cx={(rnd(i, 1) * 0.5 + 0.5) * 1080 + Math.sin(f / 20 + i) * 20} cy={((rnd(i, 2) * 0.5 + 0.5) * 1920 + f * (2 + (i % 3))) % 1920} r={4 + (i % 3) * 2} fill="#fff" opacity={0.85} />
			))}
		</World>
	);
};

// ======================= F10 =======================
// "lo esperaba el soviético Boris Spassky."
export const F10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const n = cue('F10', 'boris');
	const cam = useCam([
		[0, 140, 120, 1.35],
		[d, 160, 120, 1.42],
	]);
	const watch = Math.floor(f / 40) % 2 === 0;
	return (
		<Hall id="f10" cam={cam}>
			<Match a={{look: L.fischer, absent: true}} b={{look: L.spassky, pose: sit(watch ? {armN: [70, 100], eye: [-0.2, 0.9]} : {eye: [-0.9, 0]}), mood: 'calm'}} pos={START} behind={<Arb x={700} eye={[0.8, 0.3]} />} />
			<Card x={720} y={560} w={480} h={120} size={64} text="BORIS SPASSKY" p={pop(f, n, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Hall>
	);
};

// ======================= F11 =======================
// "Fischer perdió la primera partida"
export const F11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 80, 1.1],
		[d, 0, 60, 1.14],
	]);
	return (
		<Hall id="f11" cam={cam}>
			<Match a={{look: L.fischer, pose: sit({lean: 8, eye: [0.3, 0.8]}), mood: 'sad'}} b={{look: L.spassky, pose: sit({eye: [-0.5, 0.2]}), mood: 'smile'}} pos={LOCKED} behind={<Arb />} />
			<Score x={540} y={520} a="FISCHER" b="SPASSKY" sa="0" sb="1" hi="b" fa="usa" fb="urss" s={0.9 * pop(f, 6, 12)} />
		</Hall>
	);
};

// ======================= F12 =======================
// "y faltó a la segunda porque no quería jugar delante de las cámaras."
export const F12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const fal = cue('F12', 'faltó');
	const cams = cue('F12', 'cámaras');
	const out = prog(f, fal + 10, fal + 50);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[cams, 0, 40, 1.05],
		[d, 0, 40, 1.1],
	]);
	return (
		<Hall id="f12" cam={cam} lights={[{k: 'pt', x: 160, y: 1000, r: 300, c: '#ff6a6a', p: 0.5 + 0.5 * Math.sin(f / 6)}, {k: 'pt', x: 920, y: 1000, r: 300, c: '#ff6a6a', p: 0.5 + 0.5 * Math.cos(f / 6)}]}>
			{[160, 920].map((x, i) => (
				<g key={i}>
					<FilmCam x={x} floor={MFLOOR + 40} s={0.95} dir={i ? -1 : 1} seed={i * 9} />
				</g>
			))}
			<Toon x={lerp(540, 380, out)} ground={MFLOOR + 60} s={1.25} look={L.fischer} view="q" facing={-1} mood="tense" seed={4} pose={{armN: [100, 10], handN: 'point', armF: [-10, 30], lean: -4}} />
			<Bubble x={520} y={420} w={420} h={170} tx={560} ty={680} p={pop(f, cams, 10)} c={PAL.cream} seed={2}>
				<Label x={730} y={530} text="¡SIN CÁMARAS!" size={56} font={SANS} weight={700} color={PAL.red} />
			</Bubble>
		</Hall>
	);
};

// ======================= F13 =======================
// "Iba perdiendo dos a cero."
export const F13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const two = cue('F13', '2');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 0, 1.12],
	]);
	const sh = f > two && f < two + 12 ? Math.sin(f * 2.4) * 10 : 0;
	return (
		<Hall id="f13" cam={cam} amb={0.5}>
			<Match a={{look: L.fischer, absent: true}} b={{look: L.spassky, pose: sit(), mood: 'calm'}} pos={START} behind={<Arb eye={[-0.8, 0.3]} />} />
			<g transform={`translate(${sh} 0)`}>
				<Score x={540} y={620} a="FISCHER" b="SPASSKY" sa="0" sb={f > two ? '2' : '1'} hi="b" fa="usa" fb="urss" s={1.25 * pop(f, 0, 10)} />
			</g>
		</Hall>
	);
};

// ======================= F14 =======================
// "Spassky podía quedarse con esos puntos." He weighs two point tokens.
const Token: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<Obj r={5}>
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={ngon(0, 0, 44, 44, 14, 1)} fill={PAL.gold} />
			<Cut pts={ngon(0, 0, 34, 34, 14, 2)} fill={tone(PAL.gold, 1.2)} />
			<Label x={0} y={16} text="1" size={46} font={SANS} weight={700} color={PAL.ink} />
		</g>
	</Obj>
);
export const F14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const pts = cue('F14', 'puntos');
	const cam = useCam([
		[0, 0, -40, 1.25],
		[d, 0, -60, 1.32],
	]);
	const G = 1560;
	const sw = Math.sin(f / 10) * 18;
	return (
		<Hall id="f14" cam={cam}>
			<Match a={{look: L.fischer, absent: true}} b={{look: L.spassky, absent: true}} pos={LOCKED} behind={<Arb x={860} eye={[-0.8, 0.2]} />} />
			<Toon x={540} ground={G} s={1.3} look={L.spassky} view="front" mood="focus" seed={6} pose={{armN: [60, 50 + sw * 0.3], armF: [-60, -50 + sw * 0.3], eye: [0.6 * Math.sign(sw), -0.2]}} />
			<Token x={400} y={1080 - sw} s={pop(f, 4, 12)} />
			<Token x={680} y={1080 + sw} s={pop(f, 10, 12)} />
			<Bubble x={560} y={420} w={300} h={160} tx={600} ty={720} p={pop(f, pts, 10)} c={PAL.cream} seed={3}>
				<Label x={710} y={525} text="¿…?" size={84} font={SANS} weight={700} color={PAL.ink} />
			</Bubble>
		</Hall>
	);
};

// ======================= F15 =======================
// "En cambio, aceptó jugar la tercera en una sala trasera."
export const F15: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const sala = cue('F15', 'sala trasera');
	const ter = cue('F15', 'tercera');
	const cam = useCam([
		[0, 0, 100, 1.2],
		[d, 0, 110, 1.26],
	]);
	return (
		<World
			cam={cam}
			bg="#5a4a3a"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill="#7a6a52" />
					{Array.from({length: 9}, (_, i) => (
						<Cut key={i} pts={rect(-300 + i * 200, -400, 100, MFLOOR + 400, i)} fill="#847458" edge={0} />
					))}
					<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill="#5a4030" edge={0} />
					<Cut pts={[[140, MFLOOR + 30], [940, MFLOOR + 30], [1060, MFLOOR + 300], [20, MFLOOR + 300]]} fill="#8a3a3a" />
					<Cut pts={[[180, MFLOOR + 50], [900, MFLOOR + 50], [1000, MFLOOR + 276], [80, MFLOOR + 276]]} fill="#a04a44" edge={0} />
				</>
			}
			light={<Lighting id="f15" ambient={0.45} lights={[{k: 'cone', x: 540, y: 420, spread: 60, len: 1100, c: '#ffe6a8', dust: true}]} />}
		>
			{/* the back room: a door and a ping-pong table pushed against the wall */}
			<Obj r={6}>
				<Cut pts={rect(60, MFLOOR - 620, 240, 620, 1)} fill="#8a5a3a" />
				<Cut pts={rect(90, MFLOOR - 590, 180, 250, 2)} fill="#9a6a44" />
				<Cut pts={ngon(270, MFLOOR - 300, 12, 12, 8, 3)} fill={PAL.gold} />
			</Obj>
			<Obj r={6}>
				<Cut pts={rect(700, MFLOOR - 420, 380, 24, 4)} fill="#2a7a5a" />
				<Cut pts={rect(886, MFLOOR - 480, 8, 60, 5)} fill="#f2efe8" />
				<Cut pts={rect(730, MFLOOR - 396, 20, 396, 6)} fill="#3a3a48" />
				<Cut pts={rect(1040, MFLOOR - 396, 20, 396, 7)} fill="#3a3a48" />
			</Obj>
			<Pendant x={540} y={420} seed={4} />
			<Match a={{look: L.fischer, pose: think(f), mood: 'focus'}} b={{look: L.spassky, pose: sit({eye: [-0.4, 0.6]}), mood: 'focus'}} pos={LOCKED} chair="#5a3a2a" />
			<Card x={540} y={400} w={380} h={120} size={64} text="PARTIDA 3" p={pop(f, ter, 12)} c={PAL.gold} rot={-3} />
			<Card x={760} y={660} w={380} h={100} size={50} text="SALA TRASERA" p={pop(f, sala, 12)} c={PAL.cream} rot={4} />
		</World>
	);
};

// ======================= F16 =======================
// "Fischer la ganó, y ganó el match."
export const F16: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const m = cue('F16', 'match');
	const g1 = cue('F16', 'ganó');
	const tip = prog(f, g1 - 6, g1 + 8);
	const cam = useCam([
		[0, 0, 80, 1.15],
		[d, 0, 40, 1.05],
	]);
	// black king (index of K,w=false in LOCKED) falls over
	const ki = LOCKED.findIndex((p) => p.k === 'K' && !p.w);
	return (
		<Hall id="f16" cam={cam}>
			<Confetti n={50} from={m} seed={5} />
			<Match a={{look: L.fischer, pose: f > m ? sit({armN: [150, -10], handN: 'fist'}) : sit(), mood: f > g1 ? 'grin' : 'focus'}} b={{look: L.spassky, pose: sit({armN: [70, 40]}), mood: 'sad'}} pos={LOCKED} lift={{i: ki, dx: tip * 12, dy: tip * 10}} behind={<Arb />} />
			<Score x={540} y={520} a="FISCHER" b="SPASSKY" sa="12½" sb="8½" hi="a" fa="usa" fb="urss" s={0.95 * pop(f, m, 12)} />
		</Hall>
	);
};

// ======================= F17 =======================
// "Fue el primer estadounidense campeón del mundo, y desapareció."
export const F17: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const des = cue('F17', 'desapareció');
	const G = 1560;
	const gone = prog(f, des - 4, des + 12);
	const top = headTop(G, 1.3);
	const fall = prog(f, des + 4, des + 26);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Hall id="f17" cam={cam} title="CAMPEÓN" sub="1972">
			{gone < 1 && (
				<g transform={`translate(540 ${G}) scale(${1 - gone} ${1 + gone * 0.3}) translate(-540 ${-G})`} opacity={1 - gone}>
					<Toon x={540} ground={G} s={1.3} look={L.fischer} view="front" mood="smile" seed={4} pose={{armN: [20, 30], armF: [-20, -30]}} />
				</g>
			)}
			{/* puff where he stood */}
			{gone > 0 &&
				Array.from({length: 10}, (_, i) => {
					const t = clamp01((f - des) / 26);
					const a = (i / 10) * Math.PI * 2;
					return <circle key={i} cx={540 + Math.cos(a) * t * 200} cy={1200 + Math.sin(a) * t * 260} r={50 * (1 - t) + 10} fill="#fff" opacity={0.7 * (1 - t)} />;
				})}
			<Crown x={540} y={lerp(top - 18, G - 30, fall * fall)} s={0.7} rot={fall * 70} />
			<Card x={540} y={420} w={600} h={130} size={60} text="1.º DE EE. UU." p={pop(f, 6, 12)} c={PAL.gold} rot={-2} />
		</Hall>
	);
};

// ======================= F18 =======================
// "En 1975 exigió cambiar las reglas del siguiente match," — a long list of demands at the federation desk.
const FideDesk: React.FC<{x: number}> = ({x}) => (
	<Obj r={6}>
		<Cut pts={rect(x - 220, MFLOOR - 330, 440, 330, 1)} fill="#3a5a8a" />
		<Cut pts={rect(x - 240, MFLOOR - 350, 480, 30, 2)} fill="#5a7ab0" />
		<Label x={x} y={MFLOOR - 180} text="FEDERACIÓN" size={44} font={SANS} weight={700} color={PAL.cream} />
	</Obj>
);
const BUNT = ['#d8413a', '#f6b72e', '#2f9bd0', '#4c9a3c', '#f2efe8', '#7c5ad0'];
const FedRoom: React.FC<{id: string; cam: Cam; children: React.ReactNode}> = ({id, cam, children}) => (
	<World
		cam={cam}
		fg={<Spectators seed={11} />}
		bg="#2a3a5a"
		under={
			<>
				<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill="#c8b890" />
				{Array.from({length: 9}, (_, i) => (
					<Cut key={i} pts={rect(-300 + i * 200, -400, 100, MFLOOR + 400, i)} fill="#d2c49e" edge={0} />
				))}
				<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill="#6a4a3a" edge={0} />
				{/* two framed boards on the wall and a string of little flags */}
				{[150, 930].map((x, i) => (
					<g key={i}>
						<Cut pts={rect(x - 90, 520, 180, 180, i + 60)} fill="#6a4a2a" />
						{Array.from({length: 16}, (_, j) => (
							<rect key={j} x={x - 72 + (j % 4) * 36} y={538 + Math.floor(j / 4) * 36} width={36} height={36} fill={(j + Math.floor(j / 4)) % 2 ? '#3a2a20' : '#f0dcb4'} />
						))}
					</g>
				))}
				<path d="M -100 150 Q 540 260 1180 150" stroke="#3a2a2a" strokeWidth={5} fill="none" />
				{Array.from({length: 16}, (_, i) => {
					const t = i / 15;
					const x = -60 + t * 1200;
					const y = 150 + 4 * t * (1 - t) * 55;
					return <Cut key={i} pts={[[x - 30, y], [x + 30, y], [x, y + 64]]} fill={BUNT[i % BUNT.length]} seed={i} />;
				})}
			</>
		}
		light={<Lighting id={id} ambient={0.3} lights={[{k: 'cone', x: 540, y: 200, spread: 64, len: 1500, c: '#fff1c8', dust: true}]} />}
	>
		{children}
	</World>
);
export const F18: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const reg = cue('F18', 'reglas');
	const cam = useCam([
		[0, 30, -20, 1.15],
		[d, 30, -10, 1.2],
	]);
	return (
		<FedRoom id="f18" cam={cam}>
			<Toon x={780} hip={MFLOOR - 300} s={1.1} look={L.official} view="q" facing={-1} mood="calm" seed={3} pose={sit({armN: [60, 60], armF: [50, 60]})} />
			<FideDesk x={780} />
			<Toon x={300} ground={MFLOOR + 40} s={1.25} look={L.fischer} view="q" facing={1} mood="tense" seed={4} talking pose={{armN: [80, 20], armF: [60, 40]}} />
			<Doc x={500} y={900} w={320} h={640} title="CONDICIONES" size={38} lines={['1. 10 victorias', '2. sin límite', '   de partidas', '3. 9–9: sigo', '   campeón', '4. …']} p={prog(f, reg - 20, reg + 30)} rot={4} />
			<Card x={540} y={300} w={340} h={140} size={92} text="1975" p={pop(f, 2, 12)} c={PAL.gold} rot={-3} />
		</FedRoom>
	);
};

// ======================= F19 =======================
// "La federación no aceptó todas sus condiciones y el título pasó a Anatoli Kárpov sin que nadie moviera una pieza."
export const F19: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const no = cue('F19', 'no aceptó');
	const pas = cue('F19', 'pasó');
	const kar = cue('F19', 'karpov');
	const nad = cue('F19', 'nadie');
	const fly = prog(f, pas, kar + 10);
	const G = MFLOOR + 40;
	const top = headTop(G, 1.2);
	const cam = useCam([
		[0, 0, 40, 1.0],
		[kar, 0, 40, 1.0],
		[nad + 4, 0, 60, 1.0],
		[d, 0, 60, 1.06],
	]);
	return (
		<FedRoom id="f19" cam={cam}>
			{/* the board nobody played on: two empty chairs */}
			<Match a={{look: L.fischer, absent: true}} b={{look: L.karpov, absent: true}} pos={START} clock={{tl: 0, tr: 0}} />
			<Toon x={900} ground={G} s={1.2} look={L.karpov} view="q" facing={-1} mood={fly > 0.9 ? 'smile' : 'calm'} seed={8} pose={{armN: [10, 20], armF: [-10, 20]}} />
			<Crown x={lerp(160, 900, fly)} y={lerp(560, top - 14, fly) - Math.sin(fly * Math.PI) * 220} s={0.62} rot={(1 - fly) * -30} />
			<Doc x={260} y={560} w={300} h={320} title="CONDICIONES" size={34} lines={['1. …', '2. …', '3. …']} rot={-4} />
			<Stamp x={260} y={600} text="NO" p={prog(f, no, no + 8)} size={110} rot={-14} />
			<Card x={780} y={360} w={420} h={120} size={64} text="KÁRPOV · 1975" p={pop(f, kar, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
			<Card x={520} y={880} w={540} h={100} size={46} text="0 PIEZAS MOVIDAS" p={pop(f, nad, 12)} c={PAL.cream} rot={-2} />
		</FedRoom>
	);
};

// ======================= F20 =======================
// "En 1992 reapareció en Yugoslavia para jugar otra vez contra Spassky," — the rematch by the Adriatic.
export const F20: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const yu = cue('F20', 'yugoslavia');
	const sp = cue('F20', 'spassky');
	const cam = useCam([
		[0, 0, 20, 1.0],
		[d, 0, 60, 1.08],
	]);
	const appear = pop(f, 10, 16);
	return (
		<World
			cam={cam}
			bg="#7ac8f0"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill="#f2e4c8" />
					{/* big window onto the sea and the island town */}
					<Cut pts={rect(60, 260, 960, 640, 1)} fill="#f8f0dc" edge={0} />
					<rect x={90} y={290} width={900} height={580} fill="#8ad4ff" />
					<rect x={90} y={640} width={900} height={230} fill="#2a8ad0" />
					{Array.from({length: 8}, (_, i) => (
						<Cut key={i} pts={strip([110 + i * 120 + ((f * 0.6) % 60), 700 + (i % 3) * 50], [170 + i * 120 + ((f * 0.6) % 60), 700 + (i % 3) * 50], 4, 4)} fill="#bfe6ff" edge={0} seed={i} />
					))}
					<Cut pts={[[540, 650], [600, 560], [760, 540], [860, 600], [900, 650]]} fill="#d8c8a0" edge={0} />
					{Array.from({length: 6}, (_, i) => (
						<g key={i}>
							<Cut pts={rect(600 + i * 46, 600 - (i % 3) * 18, 40, 50, i)} fill="#f6efe0" edge={0} />
							<Cut pts={[[596 + i * 46, 600 - (i % 3) * 18], [620 + i * 46, 580 - (i % 3) * 18], [644 + i * 46, 600 - (i % 3) * 18]]} fill="#d8603a" edge={0} />
						</g>
					))}
					<rect x={536} y={290} width={8} height={580} fill="#f8f0dc" />
					<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill="#b8864a" edge={0} />
				</>
			}
			fg={<Spectators seed={20} />}
			light={<Lighting id="f20" ambient={0.15} lights={[{k: 'quad', pts: [[90, 290], [990, 290], [1200, MFLOOR], [-100, MFLOOR]], c: '#fff6d0'}]} />}
		>
			<g opacity={appear} transform={`translate(0 ${(1 - appear) * 40})`}>
				<Match a={{look: L.f92, pose: think(f, 2), mood: 'focus'}} b={{look: L.spassky92, pose: sit({eye: [-0.5, 0.6]}), mood: 'calm'}} pos={LOCKED} cloth="#2a6a8a" />
			</g>
			<Card x={260} y={1000} w={320} h={130} size={84} text="1992" p={pop(f, 2, 12)} c={PAL.gold} rot={-4} />
			<g transform={`translate(780 960) scale(${pop(f, yu, 12)})`}>
				<Obj r={6}>
					<Flag x={-110} y={-70} w={220} kind="yug" />
				</Obj>
			</g>
			<Card x={540} y={180} w={520} h={110} size={56} text="FISCHER vs SPASSKY" p={pop(f, sp, 12)} c={PAL.cream} rot={2} />
		</World>
	);
};

// ======================= F21 =======================
// "saltándose las sanciones de la ONU, y Estados Unidos ordenó su arresto."
export const F21: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const onu = cue('F21', 'onu');
	const arr = cue('F21', 'arresto');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, -20, 1.08],
	]);
	return (
		<World
			cam={cam}
			bg="#1e2a5a"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={2720} fill="#2a3660" />
					{Array.from({length: 15}, (_, i) => {
						const x = -40 + (i % 5) * 240 + (Math.floor(i / 5) % 2) * 60;
						const y = 160 + Math.floor(i / 5) * 420;
						return (
							<g key={i} transform={`rotate(${rnd(i, 1) * 6} ${x + 100} ${y + 150})`}>
								<Cut pts={rect(x, y, 210, 300, i)} fill="#ece6d6" />
								<rect x={x + 16} y={y + 18} width={178} height={30} fill="#2a2630" />
								{Array.from({length: 7}, (_, j) => (
									<rect key={j} x={x + 16 + (j % 2) * 92} y={y + 66 + Math.floor(j / 2) * 52} width={84} height={j % 3 ? 10 : 34} fill="#b8b0a0" />
								))}
							</g>
						);
					})}
					<Cut pts={rect(-400, 1640, 1880, 700, 2)} fill="#3a2e3a" edge={0} />
				</>
			}
			light={<Lighting id="f21" ambient={0.35} lights={[{k: 'pt', x: 540, y: 900, r: 1000, c: '#fff1c8'}]} />}
		>
			<g transform={`translate(780 520) scale(${pop(f, onu - 4, 12)}) rotate(6)`}>
				<Obj r={6}>
					<Cut pts={rect(-150, -100, 300, 200, 1)} fill="#4a9ad8" />
					<circle cx={0} cy={0} r={56} fill="none" stroke="#fff" strokeWidth={8} />
					<Cut pts={strip([-56, 0], [56, 0], 6, 6)} fill="#fff" edge={0} />
					<Cut pts={strip([0, -56], [0, 56], 6, 6)} fill="#fff" edge={0} />
					<Label x={0} y={150} text="SANCIONES ONU" size={34} font={SANS} weight={700} color={PAL.cream} />
				</Obj>
			</g>
			<Obj r={6}>
				<Cut pts={rect(90, 1250, 380, 270, 1)} fill="#2a2630" />
				<Cut pts={rect(116, 1274, 328, 200, 2)} fill="#3a6aa8" />
				<Cut pts={rect(116, 1420, 328, 54, 3)} fill={PAL.red} />
				<Label x={280} y={1458} text="ÚLTIMA HORA" size={34} font={SANS} weight={700} color="#fff" />
				<Label x={280} y={1370} text="FISCHER" size={56} font={SANS} weight={700} color="#fff" />
				<Cut pts={rect(150, 1520, 260, 24, 4)} fill="#5a4a3a" />
				<Cut pts={rect(170, 1544, 24, 110, 5)} fill="#4a3a2e" />
				<Cut pts={rect(366, 1544, 24, 110, 6)} fill="#4a3a2e" />
			</Obj>
			<Doc x={360} y={960} w={480} h={620} title="ORDEN DE ARRESTO" size={40} lines={['Robert J. Fischer', 'EE. UU., 1992']} p={prog(f, arr - 24, arr + 4)} rot={-4} />
			<Stamp x={360} y={1060} text="BUSCADO" p={prog(f, arr, arr + 8)} size={80} rot={-14} />
			<Toon x={840} ground={1760} s={1.45} look={L.f92} view="q" facing={-1} mood={f > arr ? 'shock' : 'calm'} seed={4} pose={{armN: [20, 30], armF: [-10, 30]}} />
		</World>
	);
};

// ======================= F22 =======================
// "En 2004 lo detuvieron en un aeropuerto de Japón con un pasaporte anulado."
export const F22: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const jap = cue('F22', 'japón');
	const an = cue('F22', 'anulado');
	const FL = 1500;
	const cam = useCam([
		[0, 0, -20, 1.12],
		[an - 10, 0, -10, 1.14],
		[an + 4, -120, 100, 1.3],
		[d, -120, 100, 1.32],
	]);
	return (
		<World
			cam={cam}
			bg="#d8e4f0"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={FL + 400} fill="#dfe8f2" />
					{Array.from({length: 6}, (_, i) => (
						<Cut key={i} pts={rect(-260 + i * 300, 200, 220, 760, i)} fill="#a8d0f0" edge={0} />
					))}
					<Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#9aa4b8" edge={0} />
					{Array.from({length: 10}, (_, i) => (
						<Cut key={i} pts={rect(-400 + i * 200, FL, 6, 700, i + 30)} fill="#8a94a8" edge={0} />
					))}
				</>
			}
			light={<Lighting id="f22" ambient={0.15} lights={[{k: 'pt', x: 540, y: 300, r: 1400, c: '#ffffff'}]} />}
		>
			{/* departures board */}
			<Obj r={6}>
				<Cut pts={rect(200, 120, 680, 200, 1)} fill="#1a1a2a" />
				<Label x={540} y={190} text="SALIDAS · 出発" size={40} font={SANS} weight={700} color={PAL.gold} />
				<Label x={540} y={260} text="TOKIO → MANILA   CANCELADO" size={30} font={SANS} color="#fff6e6" />
			</Obj>
			<g transform={`translate(830 470) scale(${pop(f, jap, 12)})`}>
				<Obj r={6}>
					<Flag x={-110} y={-70} w={220} kind="jpn" />
				</Obj>
			</g>
			<Toon x={760} hip={FL - 300} s={1.1} look={L.official} view="q" facing={-1} mood="calm" seed={3} pose={sit({armN: [60, 60]})} />
			<Obj r={6}>
				<Cut pts={rect(560, FL - 380, 420, 380, 1)} fill="#3a4a6a" />
				<Cut pts={rect(540, FL - 400, 460, 30, 2)} fill="#c8d0e0" />
			</Obj>
			<Toon x={340} ground={FL + 20} s={1.2} look={L.fOld} view="q" facing={1} mood={f > an ? 'tense' : 'calm'} seed={5} pose={{armN: [50, 40], armF: [10, 30]}} />
			<Obj r={6}>
				<Cut pts={rect(130, FL - 190, 150, 190, 41)} fill="#8a3a2a" />
				<Cut pts={rect(180, FL - 220, 50, 34, 42)} fill="#3a2a20" />
				<Cut pts={rect(420, FL - 120, 110, 120, 43)} fill="#2a5a7a" />
				<Cut pts={rect(455, FL - 140, 40, 24, 44)} fill="#1a2a3a" />
			</Obj>
			<Passport x={720} y={FL - 470} s={0.5} rot={-80} title="EE. UU." stamp="ANULADO" sp={prog(f, an, an + 8)} />
			<Card x={260} y={460} w={340} h={140} size={92} text="2004" p={pop(f, 2, 12)} c={PAL.gold} rot={-3} />
		</World>
	);
};

// ======================= F23 =======================
// "Islandia, el país de aquel match, le dio la ciudadanía."
export const F23: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ciu = cue('F23', 'ciudadanía');
	const G = 1560;
	const give = prog(f, ciu - 16, ciu + 6);
	const cam = useCam([
		[0, 0, 20, 1.1],
		[d, 0, 10, 1.16],
	]);
	return (
		<World cam={cam} bg="#2a5ab8" fg={<SnowBank />} under={<><rect x={-400} y={-400} width={1880} height={2720} fill="#7ab0e8" /><Cut pts={rect(-400, G, 1880, 700, 2)} fill="#f4f6ff" edge={0} /></>} light={<Lighting id="f23" ambient={0.12} lights={[{k: 'pt', x: 540, y: 300, r: 1400, c: '#fff6e0'}]} />}>
			<g transform={`translate(0 ${(1 - pop(f, 0, 16)) * -900})`}>
				<Obj r={6}>
					<Flag x={260} y={200} w={560} kind="isl" />
				</Obj>
			</g>
			<Town gy={G - 200} k={1.25} />
			<Toon x={300} ground={G} s={1.25} look={L.fOld} view="q" facing={1} mood={give > 0.8 ? 'grin' : 'smile'} seed={5} pose={{armN: [lerp(20, 70, give), 30], armF: [-10, 30]}} />
			<Toon x={820} ground={G} s={1.2} look={L.official} view="q" facing={-1} mood="smile" seed={6} pose={{armN: [lerp(70, 40, give), 30], armF: [-10, 30]}} />
			<Passport x={lerp(700, 470, give)} y={1150} s={0.55} rot={lerp(8, -6, give)} c="#2a3a8a" title="ÍSLAND" sub="VEGABRÉF" />
			<Card x={540} y={900} w={460} h={120} size={64} text="CIUDADANO" p={pop(f, ciu, 12)} c={PAL.red} ink={PAL.cream} rot={-3} />
		</World>
	);
};

// ======================= F24 =======================
// "Murió en Reikiavik en 2008, con sesenta y cuatro años," — by a snowy window, a board on the table.
export const F24: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const y8 = cue('F24', '2008');
	const FL = 1500;
	const cam = useCam([
		[0, 0, 60, 1.14],
		[d, 0, 90, 1.2],
	]);
	const dim = prog(f, y8 + 20, d);
	const b = mkBoard(760, 1110, 300, 140, 0.8);
	return (
		<World
			cam={cam}
			bg="#2a2a5a"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={FL + 400} fill="#6a4a6a" />
					<Cut pts={rect(160, 260, 760, 600, 1)} fill="#f2e4c8" edge={0} />
					<rect x={186} y={286} width={708} height={548} fill="#3a4a8a" />
					<rect x={536} y={286} width={8} height={548} fill="#f2e4c8" />
					{Array.from({length: 30}, (_, i) => (
						<circle key={i} cx={200 + (rnd(i, 1) * 0.5 + 0.5) * 680 + Math.sin(f / 20 + i) * 10} cy={290 + (((rnd(i, 2) * 0.5 + 0.5) * 540 + f * (1.5 + (i % 3))) % 540)} r={4 + (i % 3) * 2} fill="#fff" opacity={0.85} />
					))}
					<Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#5a3a3a" edge={0} />
					<Cut pts={[[80, FL + 30], [1000, FL + 30], [1100, FL + 280], [-20, FL + 280]]} fill="#2a4a6a" />
					<Cut pts={[[120, FL + 50], [960, FL + 50], [1050, FL + 258], [20, FL + 258]]} fill="#3a5a7a" edge={0} />
				</>
			}
			light={<Lighting id="f24" ambient={0.35 + dim * 0.3} lights={[{k: 'pt', x: 540, y: 560, r: 700, c: '#cfe0ff', p: 1 - dim * 0.5}]} />}
		>
			{/* bookshelf */}
			<Obj r={6}>
				<Cut pts={rect(940, FL - 760, 220, 760, 50)} fill="#6a3a2a" />
				{[0, 1, 2, 3].map((r) => (
					<g key={r}>
						<Cut pts={rect(956, FL - 740 + r * 180, 188, 14, 51 + r)} fill="#4a2a1e" edge={0} />
						{Array.from({length: 6}, (_, i) => (
							<Cut key={i} pts={rect(962 + i * 30, FL - 726 + r * 180 + (i % 3) * 8, 24, 150 - (i % 3) * 8, r * 9 + i)} fill={['#c33a52', '#2f6a9a', '#e8b82e', '#3a7a4a', '#7c5ad0', '#d8603a'][(i + r) % 6]} edge={0} />
						))}
					</g>
				))}
			</Obj>
			{/* armchair */}
			<Obj r={6}>
				<Cut pts={rect(150, FL - 560, 90, 560, 1)} fill="#8a3a4a" />
				<Cut pts={rect(150, FL - 300, 320, 110, 2)} fill="#9a4a5a" />
				<Cut pts={rect(170, FL - 190, 26, 190, 3)} fill="#5a2a2a" />
				<Cut pts={rect(430, FL - 190, 26, 190, 4)} fill="#5a2a2a" />
			</Obj>
			<Toon x={300} hip={FL - 300} s={1.1} look={L.fOld} view="q" facing={1} mood="calm" seed={5} pose={seated({armN: [40, 50], armF: [34, 54], eye: [0.6, 0.6]})} />
			<Obj r={6}>
				<Cut pts={rect(600, 1110, 340, 30, 5)} fill={PAL.wood} />
				<Cut pts={rect(760, 1140, 24, FL - 1140, 6)} fill={tone(PAL.wood, 0.85)} />
				<Cut pts={rect(700, FL - 20, 144, 20, 7)} fill={tone(PAL.wood, 0.85)} />
			</Obj>
			<BoardBase b={b} seed={4} />
			<Card x={540} y={380} w={480} h={130} size={70} text="1943 – 2008" p={pop(f, y8, 12)} c={PAL.cream} rot={-2} />
		</World>
	);
};

// ======================= F25 =======================
// "tantos como casillas tiene un tablero." — the squares light up one by one: 64.
export const F25: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const b = mkBoard(540, 1180, 820, 560, 0.85);
	const lit = Math.floor(clamp01(f / Math.max(1, d - 24)) * 64);
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 0, 1.06],
	]);
	return (
		<Hall id="f25" cam={cam} amb={0.35}>
			<BoardBase b={b} seed={2} />
			{Array.from({length: lit}, (_, i) => (
				<Sq key={i} b={b} c={i % 8} r={Math.floor(i / 8)} fill={PAL.gold} o={0.75} />
			))}
			<Card x={540} y={440} w={340} h={170} size={130} text={String(Math.max(1, lit))} p={pop(f, 0, 10)} c={PAL.gold} rot={-3} />
		</Hall>
	);
};

export const FISCHER_SCENES: Record<string, React.FC<{d: number}>> = {F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20, F21, F22, F23, F24, F25};
