import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {Pose, Toon, seated, tone} from '../kit/toon';
import {Bubble, PAL} from '../kit/world';
import {SANS} from '../kit/fonts';
import {Card} from '../kit/sets';
import {HallBack, HallFloor, Pendant, LOCKED, BoardPos} from '../kit/sets2';
import {BArrow, BoardBase, BP, mkBoard, Pieces, HeroPiece} from '../kit/boardkit';
import {Crt, DeepBlue, Doc, L, Match, MFLOOR, PoleFlag, Score, Spectators, Stamp} from '../kit/sets3';
import {S, World, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_kasparov.json';

export const TLK = makeTimeline(tl, words);
const cue = TLK.cue;
type Cam = {x: number; y: number; z: number};

const sit = (p: Pose = {}) => seated({armN: [40, 50], armF: [34, 54], ...p});
const think = (p: Pose = {}) => sit({lean: 12, armN: [150, -130], armF: [36, 60], handN: 'fist', eye: [0.5, 0.7], ...p});
const kingI = (pos: BoardPos, white: boolean) => pos.findIndex((p) => p.k === 'K' && p.w === white);

// ---------- New York 1997: the match hall ----------
const Hall: React.FC<{id: string; cam: Cam; children?: React.ReactNode; lights?: Light[]; amb?: number}> = ({id, cam, children, lights = [], amb = 0.4}) => (
	<World
		cam={cam}
		bg="#17507a"
		fg={<Spectators seed={id.charCodeAt(2) * 5} />}
		under={<><HallBack floor={MFLOOR} title="" sub="" /><HallFloor floor={MFLOOR} /></>}
		light={<Lighting id={id} ambient={amb} lights={[{k: 'cone', x: 540, y: 340, spread: 50, len: 1100, c: '#ffe6a8', dust: true}, ...lights]} />}
	>
		<Pendant x={540} y={280} seed={1} />
		<PoleFlag x={70} floor={MFLOOR - 40} kind="urss" seed={1} w={150} />
		<PoleFlag x={1000} floor={MFLOOR - 40} kind="usa" seed={2} w={150} />
		{children}
	</World>
);
// Kasparov (left) vs the operator who moves for Deep Blue (right), CRT beside the board
const Game: React.FC<{f: number; k?: Pose; kMood?: 'calm' | 'focus' | 'tense' | 'sad' | 'shock' | 'smile' | 'grin'; standing?: number; pos?: BoardPos; lift?: {i: number; dx: number; dy: number}; crt?: string}> = ({f, k, kMood = 'focus', standing, pos = LOCKED, lift, crt}) => (
	<Match
		a={{look: L.kasparov, pose: k ?? think({eye: [0.5, 0.7 + Math.sin(f / 40) * 0.1]}), mood: kMood, standing}}
		b={{look: L.hsu, pose: sit({eye: [0.6, 0.2]}), mood: 'calm'}}
		pos={pos}
		lift={lift}
		cloth="#1d3f7a"
		front={<Crt x={700} y={1180} s={0.62} text={crt} />}
	/>
);

// server room
const Machine: React.FC<{id: string; cam: Cam; err?: number; children?: React.ReactNode; lights?: Light[]}> = ({id, cam, err = 0, children, lights = []}) => (
	<World
		cam={cam}
		bg="#141a3a"
		fg={<Spectators seed={id.charCodeAt(2) * 3 + 1} />}
		under={
			<>
				<rect x={-400} y={-400} width={1880} height={MFLOOR + 400} fill="#1c2450" />
				{Array.from({length: 12}, (_, i) => (
					<Cut key={i} pts={rect(-300 + i * 150, -400, 70, MFLOOR + 400, i)} fill="#202a5a" edge={0} />
				))}
				<Cut pts={rect(-400, MFLOOR, 1880, 700, 2)} fill="#2a2a44" edge={0} />
				{Array.from({length: 10}, (_, i) => (
					<Cut key={i} pts={rect(-400 + i * 200, MFLOOR, 6, 700, i + 30)} fill="#3a3a58" edge={0} />
				))}
			</>
		}
		light={<Lighting id={id} ambient={0.45} lights={[{k: 'pt', x: 540, y: 900, r: 700, c: err > 0.5 ? '#ff6a5a' : '#7ab0ff'}, ...lights]} />}
	>
		{children}
	</World>
);

// ======================= K01 =======================
// "La máquina que venció al campeón del mundo pudo hacer su jugada más extraña por un error de programación."
export const K01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ext = cue('K01', 'extraña');
	const err = cue('K01', 'error');
	const e = f > err ? 1 : 0;
	const cam = useCam([
		[0, 0, 200, 1.25],
		[ext, 0, 100, 1.1],
		[d, 0, 60, 1.0],
	]);
	return (
		<Machine id="k01" cam={cam} err={e}>
			<DeepBlue x={540} floor={MFLOOR} err={e} />
			<g transform={`translate(${e ? Math.sin(f * 2.1) * 6 : 0} 0)`}>
				<HeroPiece k="N" x={540} y={1480} h={240} white={false} tilt={Math.sin(f / 9) * 10} />
			</g>
			<Card x={760} y={1260} w={200} h={160} size={120} text="?!" p={pop(f, ext, 12)} c={PAL.gold} rot={6} />
			<Card x={540} y={300} w={420} h={140} size={92} text="ERROR" p={pop(f, err, 12)} c={PAL.red} ink={PAL.cream} rot={-3} />
		</Machine>
	);
};

// ======================= K02 =======================
// "En 1997, Garry Kasparov llevaba doce años como campeón" (ref: thick dark hair, heavy brows, behind a row of pieces)
export const K02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const g = cue('K02', 'garry');
	const doce = cue('K02', '12');
	const cam = useCam([
		[0, 0, 60, 1.2],
		[d, 0, 40, 1.26],
	]);
	return (
		<World
			cam={cam}
			bg="#3a3048"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={2720} fill="#4a3e58" />
					{/* big piece silhouettes on the wall behind, as in the photo */}
					{(['R', 'B', 'K', 'Q', 'N'] as const).map((k, i) => (
						<g key={i} opacity={0.35}>
							<HeroPiece k={k} x={160 + i * 190} y={760} h={360} white={false} r={1} />
						</g>
					))}
				</>
			}
			light={<Lighting id="k02" ambient={0.3} lights={[{k: 'cone', x: 300, y: 0, dir: 12, spread: 50, len: 1600, c: '#ffe6c0'}]} />}
		>
			<Toon x={540} hip={1400} s={1.3} look={L.kasparov} view="front" mood="focus" seed={3} pose={sit({armN: [40, 60], armF: [-40, -60], eye: [0, 0.2]})} />
			<Obj r={6}>
				<Cut pts={rect(-200, 1520, 1480, 900, 2)} fill="#6a3e24" />
				<Cut pts={rect(-200, 1520, 1480, 40, 3)} fill="#8a5a34" />
			</Obj>
			{(['R', 'N', 'B', 'K', 'Q', 'B', 'N'] as const).map((k, i) => (
				<HeroPiece key={i} k={k} x={150 + i * 130} y={1530} h={k === 'K' || k === 'Q' ? 170 : 140} white />
			))}
			<Card x={540} y={500} w={340} h={140} size={92} text="1997" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
			<Card x={540} y={660} w={520} h={120} size={58} text="GARRY KASPAROV" p={pop(f, g, 12)} c={PAL.red} ink={PAL.cream} rot={2} />
			<Card x={800} y={920} w={300} h={170} size={70} text="12 AÑOS" sub="CAMPEÓN" p={pop(f, doce, 12)} c={PAL.gold} rot={5} />
		</World>
	);
};

// ======================= K03 =======================
// "y le había ganado un match a Deep Blue, la computadora de IBM." (1996: 4–2)
export const K03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const m = cue('K03', 'match');
	const ibm = cue('K03', 'ibm');
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Machine id="k03" cam={cam}>
			<DeepBlue x={760} floor={MFLOOR} s={0.85} />
			<Toon x={280} ground={MFLOOR + 40} s={1.2} look={L.kasparov} view="q" facing={1} mood={f > m ? 'smile' : 'calm'} seed={3} pose={{armN: [f > m ? 140 : 10, 10], handN: 'fist', armF: [-10, 20]}} />
			<Score x={540} y={440} a="KASPAROV" b="DEEP BLUE" sa="4" sb="2" hi="a" fa="urss" s={0.9 * pop(f, m, 12)} />
			<Card x={540} y={180} w={300} h={110} size={74} text="1996" p={pop(f, m, 12)} c={PAL.cream} rot={-3} />
			<Card x={760} y={1260} w={240} h={110} size={74} text="IBM" p={pop(f, ibm, 12)} c={PAL.blue} ink={PAL.cream} rot={3} />
		</Machine>
	);
};

// ======================= K04 =======================
// "En la revancha ganó la primera partida." (ref: the operator moves for the machine, CRT on the table)
export const K04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const g = cue('K04', 'ganó');
	const cam = useCam([
		[0, 0, 40, 1.0],
		[d, 0, 60, 1.06],
	]);
	return (
		<Hall id="k04" cam={cam}>
			<Game f={f} k={f > g ? sit({armN: [60, 60]}) : undefined} kMood={f > g ? 'smile' : 'focus'} />
			<Score x={540} y={540} a="KASPAROV" b="DEEP BLUE" sa="1" sb="0" hi="a" s={0.85 * pop(f, g, 12)} />
		</Hall>
	);
};

// ======================= K05 =======================
// "En la jugada cuarenta y cuatro, la máquina hizo un movimiento que no tenía sentido."
export const K05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const j44 = cue('K05', '44');
	const mov = cue('K05', 'movimiento');
	const sen = cue('K05', 'sentido');
	const b = mkBoard(540, 1100, 860, 600, 0.85);
	const t = prog(f, mov, mov + 18);
	const ps: BP[] = [
		{k: 'K', c: 6, r: 0, w: true},
		{k: 'R', c: 3, r: 0, w: true},
		{k: 'P', c: 5, r: 1, w: true},
		{k: 'P', c: 6, r: 1, w: true},
		{k: 'Q', c: 4, r: 3, w: true},
		{k: 'K', c: 6, r: 7, w: false},
		{k: 'R', c: lerp(4, 3, t), r: lerp(7, 7, t), w: false, hop: Math.sin(t * Math.PI) * 50, id: 'r'},
		{k: 'P', c: 5, r: 6, w: false},
		{k: 'P', c: 6, r: 5, w: false},
		{k: 'Q', c: 1, r: 4, w: false},
	];
	const cam = useCam([
		[0, 0, 80, 1.0],
		[d, 0, 60, 1.08],
	]);
	return (
		<World cam={cam} bg="#17507a" under={<rect x={-400} y={-400} width={1880} height={2720} fill="#1d3f7a" />} light={<Lighting id="k05" ambient={0.25} lights={[{k: 'pt', x: 540, y: 1000, r: 900, c: '#fff1c8'}]} />}>
			<BoardBase b={b} seed={3} />
			<BArrow b={b} from={[4, 7]} to={[3, 7]} c={PAL.red} p={prog(f, mov - 6, mov + 6)} w={22} />
			<Pieces b={b} ps={ps} />
			<Card x={540} y={360} w={460} h={140} size={80} text="JUGADA 44" p={pop(f, j44, 12)} c={PAL.cream} rot={-3} />
			<Card x={820} y={560} w={200} h={160} size={120} text="?!" p={pop(f, sen, 12)} c={PAL.gold} rot={6} />
		</World>
	);
};

// ======================= K06 =======================
// "Años después, uno de sus programadores contó que un fallo la obligó a jugar al azar."
const Die: React.FC<{x: number; y: number; s?: number; rot?: number; face: number}> = ({x, y, s = 1, rot = 0, face}) => {
	const dots: Record<number, [number, number][]> = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]};
	return (
		<Obj r={6}>
			<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
				<Cut pts={rect(-70, -70, 140, 140, 1, 4)} fill={PAL.cream} />
				{dots[face].map(([a, b], i) => (
					<Cut key={i} pts={ngon(a * 36, b * 36, 13, 13, 8, i)} fill={PAL.red} edge={0} />
				))}
			</g>
		</Obj>
	);
};
export const K06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const fal = cue('K06', 'fallo');
	const az = cue('K06', 'azar');
	const roll = prog(f, az - 20, az + 10);
	const FL = MFLOOR;
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Machine id="k06" cam={cam} err={f > fal ? 1 : 0}>
			<DeepBlue x={880} floor={FL} s={0.6} err={f > fal ? 1 : 0} label={false} />
			{/* programmer at his desk */}
			<Obj r={6}>
				<Cut pts={rect(80, FL - 300, 2 * 230, 26, 1)} fill={PAL.wood} />
				<Cut pts={rect(100, FL - 274, 22, 274, 2)} fill={tone(PAL.wood, 0.85)} />
				<Cut pts={rect(500, FL - 274, 22, 274, 3)} fill={tone(PAL.wood, 0.85)} />
			</Obj>
			<Crt x={330} y={FL - 300} s={1} text={f > fal ? 'BUG' : 'if (...)'} c={f > fal ? '#ff6a5a' : '#7af0a8'} />
			<Obj r={5}>
				<Cut pts={rect(560, FL - 132, 130, 18, 1)} fill="#3a3a52" />
				<Cut pts={rect(616, FL - 114, 16, 114, 2)} fill="#2a2a3e" />
				<Cut pts={rect(674, FL - 380, 18, 260, 3)} fill="#3a3a52" />
			</Obj>
			<Toon x={620} hip={FL - 146} s={1} look={L.coder} view="q" facing={-1} mood={f > fal ? 'tense' : 'calm'} talking={f < fal} seed={4} pose={sit({armN: [70, 30], armF: [60, 40]})} />
			<Die x={lerp(300, 540, roll)} y={lerp(500, 820, roll) - Math.sin(roll * Math.PI) * 200} rot={roll * 540} face={f > az ? 6 : 1 + (Math.floor(f / 3) % 6)} s={pop(f, az - 20, 10)} />
			<Card x={540} y={320} w={360} h={130} size={84} text="AL AZAR" p={pop(f, az, 12)} c={PAL.gold} rot={-3} />
		</Machine>
	);
};

// ======================= K07 =======================
// "En la segunda partida, Kasparov se rindió en una posición que…"
export const K07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const r = cue('K07', 'rindió');
	const up = prog(f, r, r + 16);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, -60, 60, 1.1],
	]);
	return (
		<Hall id="k07" cam={cam}>
			<Game f={f} standing={up} k={up > 0 ? {armN: [10, 20], armF: [-10, 20]} : undefined} kMood={up > 0.3 ? 'tense' : 'focus'} lift={{i: kingI(LOCKED, true), dx: -up * 12, dy: up * 10}} />
			<Card x={540} y={560} w={420} h={130} size={74} text="PARTIDA 2" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
			<Card x={300} y={760} w={320} h={110} size={64} text="SE RINDE" p={pop(f, r, 12)} c={PAL.red} ink={PAL.cream} rot={4} />
		</Hall>
	);
};

// ======================= K08 =======================
// "…según análisis posteriores, aún era tablas."
export const K08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const tab = cue('K08', 'tablas');
	const b = mkBoard(540, 1100, 820, 560, 0.85);
	const ps: BP[] = LOCKED.map((p) => ({...p}));
	const cam = useCam([
		[0, 0, 80, 1.0],
		[d, 0, 60, 1.06],
	]);
	return (
		<World cam={cam} bg="#2a2a5a" under={<rect x={-400} y={-400} width={1880} height={2720} fill="#2e2e64" />} light={<Lighting id="k08" ambient={0.25} lights={[{k: 'pt', x: 540, y: 1000, r: 900, c: '#fff1c8'}]} />}>
			<BoardBase b={b} seed={4} />
			<Pieces b={b} ps={ps} />
			{/* analysis bar: swings, then settles at the middle (= draw) */}
			<Obj r={6}>
				<Cut pts={rect(120, 380, 840, 70, 1)} fill="#1a1820" />
				<Cut pts={rect(120, 380, 840 * lerp(0.5 + Math.sin(f / 5) * 0.3, 0.5, prog(f, tab - 20, tab)), 70, 2)} fill="#f4f2ee" />
				<Cut pts={rect(536, 360, 8, 110, 3)} fill={PAL.gold} />
			</Obj>
			<Card x={540} y={600} w={400} h={150} size={96} text="TABLAS" p={pop(f, tab, 12)} c={PAL.gold} rot={-3} />
		</World>
	);
};

// ======================= K09 =======================
// "Después acusó a IBM de recibir ayuda humana."
export const K09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ac = cue('K09', 'acusó');
	const hum = cue('K09', 'humana');
	const peek = prog(f, hum - 6, hum + 10);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Machine id="k09" cam={cam}>
			{/* a hand-drawn "someone" peeking from behind the machine */}
			<g transform={`translate(${lerp(0, 150, peek)} 0)`}>
				<Toon x={760} ground={MFLOOR} s={1.0} look={{...L.coder, jacket: '#4a4a62'}} view="q" facing={-1} mood="shock" seed={8} />
			</g>
			<DeepBlue x={760} floor={MFLOOR} s={0.8} />
			<Toon x={240} ground={MFLOOR + 40} s={1.2} look={L.kasparov} view="q" facing={1} mood="tense" talking={f > ac} seed={3} pose={{armN: [96, 4], handN: 'point', armF: [-10, 30]}} />
			<Bubble x={80} y={460} w={500} h={170} tx={260} ty={760} p={pop(f, ac, 10)} c={PAL.cream} seed={3}>
				<Label x={330} y={565} text="¿AYUDA HUMANA?" size={52} font={SANS} weight={700} color={PAL.red} />
			</Bubble>
		</Machine>
	);
};

// ======================= K10 =======================
// "En la sexta se rindió tras diecinueve jugadas."
export const K10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const r = cue('K10', 'rindió');
	const n = cue('K10', '19');
	const up = prog(f, r, r + 14);
	const cam = useCam([
		[0, 0, 60, 1.05],
		[d, 0, 60, 1.1],
	]);
	return (
		<Hall id="k10" cam={cam}>
			<Game f={f} standing={up} k={up > 0 ? {armN: [10, 20], armF: [-10, 20]} : undefined} kMood={up > 0.3 ? 'sad' : 'tense'} lift={{i: kingI(LOCKED, true), dx: -up * 12, dy: up * 10}} />
			<Card x={540} y={540} w={420} h={130} size={74} text="PARTIDA 6" p={pop(f, 2, 12)} c={PAL.cream} rot={-3} />
			<Card x={760} y={740} w={380} h={130} size={70} text="19 JUGADAS" p={pop(f, n, 12)} c={PAL.gold} rot={4} />
		</Hall>
	);
};

// ======================= K11 =======================
// "Deep Blue ganó el match tres y medio a dos y medio."
export const K11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const m = cue('K11', 'match');
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.06],
	]);
	return (
		<Machine id="k11" cam={cam}>
			<DeepBlue x={720} floor={MFLOOR} s={0.85} />
			<Toon x={240} ground={MFLOOR + 40} s={1.15} look={L.kasparov} view="q" facing={1} mood="sad" seed={3} pose={{armN: [10, 20], armF: [-10, 20], tilt: 8, eye: [0.3, 0.8]}} />
			<Score x={540} y={440} a="KASPAROV" b="DEEP BLUE" sa="2½" sb="3½" hi="b" fa="urss" s={0.9 * pop(f, m - 4, 12)} />
			{Array.from({length: 14}, (_, i) => {
				const t = ((f + i * 7) % 40) / 40;
				return f > m ? <circle key={i} cx={720 + rnd(i, 1) * 200} cy={500 - t * 200} r={6} fill="#7ad0ff" opacity={1 - t} /> : null;
			})}
		</Machine>
	);
};

// ======================= K12 =======================
// "Kasparov pidió otra revancha, pero IBM se negó y retiró la máquina."
export const K12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const neg = cue('K12', 'negó');
	const ret = cue('K12', 'retiró');
	const go = prog(f, ret - 4, d - 4);
	const cam = useCam([
		[0, 0, 60, 1.0],
		[d, 0, 40, 1.04],
	]);
	return (
		<Machine id="k12" cam={cam}>
			<g transform={`translate(${go * 900} 0)`}>
				<DeepBlue x={720} floor={MFLOOR - 40} s={0.8} />
				<Obj r={5}>
					<Cut pts={rect(500, MFLOOR - 40, 440, 30, 1)} fill="#6a6a82" />
					{[540, 900].map((x, i) => (
						<Cut key={i} pts={ngon(x, MFLOOR - 4, 20, 20, 9, i)} fill="#2a2a3a" />
					))}
				</Obj>
			</g>
			<Toon x={260} ground={MFLOOR + 40} s={1.2} look={L.kasparov} view="q" facing={1} mood={f > neg ? 'sad' : 'tense'} talking={f < neg} seed={3} pose={{armN: [70, 40], armF: [50, 50]}} />
			<Doc x={520} y={1060} w={280} h={220} title="REVANCHA" size={40} rot={-6} />
			<Stamp x={520} y={1080} text="NO" p={prog(f, neg, neg + 8)} size={100} rot={-14} />
			<Card x={720} y={300} w={360} h={120} size={66} text="RETIRADA" p={pop(f, ret, 12)} c={PAL.red} ink={PAL.cream} rot={3} />
		</Machine>
	);
};

export const KASPAROV_SCENES: Record<string, React.FC<{d: number}>> = {K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12};
