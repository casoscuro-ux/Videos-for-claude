import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, rect, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {LOOKS, Mood, Pose, Toon, nz, seated} from '../kit/toon';
import {Bubble, Confetti, PAL} from '../kit/world';
import {Piece, PieceKind} from '../kit/chess';
import {TopHand} from '../kit/motion';
import {BArrow, BK, BoardBase, BP, Coords, mkBoard, Pieces, Spark, Sq, START} from '../kit/boardkit';
import {Card, ChairBack, DenLamp, DenProps, DenTable, DenUnder, denLights} from '../kit/sets';
import {ChessClock} from '../kit/chess';
import {S, World, clamp01, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_ajedrez.json';

export const TLA = makeTimeline(tl, words);
const cue = TLA.cue;

const HOST = LOOKS.host;
const B0 = mkBoard(540, 1110, 800, 520, 0.8);
const FAR = {sleeve: HOST.jacket, skin: HOST.skin}; // the teacher's arm, from the far side (top of frame)
const NEAR = {sleeve: '#2f5fd0', skin: '#f3c9a0'}; // white's arm, from our side (bottom of frame)
const PH = 780; // teacher's hip (hidden by the table)

type Cam = {x: number; y: number; z: number};
// centre the camera on a world point
const on = (p: Pt, z: number, dy = 0): [number, number, number] => [p[0] - 540, p[1] - 960 + dy, z];

// piece travelling between squares a..b (frames), hopping h px at mid-way
const mv = (f: number, a: number, b: number, from: Pt, to: Pt, h = 0) => {
	const t = prog(f, a, b);
	return {c: lerp(from[0], to[0], t), r: lerp(from[1], to[1], t), hop: Math.sin(t * Math.PI) * h};
};

// ---------- the game room: teacher seated behind the table, board on top ----------
const Den: React.FC<{
	id: string;
	cam: Cam;
	b?: BK;
	ps?: BP[];
	plane?: React.ReactNode; // drawn on the board surface, under the pieces
	over?: React.ReactNode; // above the pieces
	pose?: Pose;
	mood?: Mood;
	talking?: boolean;
	lights?: Light[];
	amb?: number;
	fg?: React.ReactNode;
	noBoard?: boolean;
}> = ({id, cam, b = B0, ps = [], plane, over, pose, mood = 'smile', talking, lights = [], amb = 0.42, fg, noBoard}) => {
	const f = useCurrentFrame();
	return (
		<World
			cam={cam}
			bg="#2a1d4a"
			under={<DenUnder table={false} />}
			fg={fg}
			light={<Lighting id={id} ambient={amb} lights={denLights(f, lights)} />}
		>
			<DenProps />
			<DenLamp />
			<ChairBack x={540} hip={PH} c="#7a3a6a" w={340} />
			<Toon x={540} hip={PH} s={1.25} look={HOST} view="front" seed={5} pose={seated({armN: [30, 60], armF: [30, 60], ...pose})} mood={mood} talking={talking} r={7} />
			<DenTable />
			{!noBoard && <BoardBase b={b} seed={3} />}
			{plane}
			<Pieces b={b} ps={ps} />
			{over}
		</World>
	);
};

const Hand: React.FC<{from: Pt; to: Pt; pinch?: number; near?: boolean}> = ({from, to, pinch = 0, near}) => (
	<Obj r={7}>
		<TopHand from={from} to={to} pinch={pinch} {...(near ? NEAR : FAR)} />
	</Obj>
);

// red X stamp
const XMark: React.FC<{x: number; y: number; s?: number; p: number}> = ({x, y, s = 1, p}) =>
	p <= 0.01 ? null : (
		<Obj r={7}>
			<g transform={`translate(${x} ${y}) scale(${s * p}) rotate(${(1 - p) * -30})`}>
				<Cut pts={strip([-90, -90], [90, 90], 46, 40)} fill={PAL.red} seed={31} />
				<Cut pts={strip([90, -90], [-90, 90], 46, 40)} fill={PAL.red} seed={32} />
			</g>
		</Obj>
	);

const without = (ps: BP[], ...sq: Pt[]) => ps.filter((p) => !sq.some(([c, r]) => p.c === c && p.r === r));

// ======================= A01 =======================
// "Para ganar una partida… no necesitas capturar ni una sola pieza": captured pieces pile up, then a big X over the pile.
export const A01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cap = cue('A01', 'capturar');
	const nada = cue('A01', 'ni una sola');
	const cam = useCam([
		[0, 0, -120, 1.0],
		[d, 60, 10, 1.15],
	]);
	const caps: Pt[] = [[3, 6], [5, 6], [6, 7], [1, 7]];
	const pile: Pt[] = [[975, 1330], [1025, 1350], [990, 1270], [1040, 1290]];
	const ps: BP[] = without(START, ...caps);
	const flying = caps.map(([c, r], i) => {
		const t = prog(f, cap - 20 + i * 9, cap - 2 + i * 9);
		const [sx, sy] = B0.at(c, r);
		const [ex, ey] = pile[i];
		return {x: lerp(sx, ex, t), y: lerp(sy, ey, t) - Math.sin(t * Math.PI) * 220, k: START.find((p) => p.c === c && p.r === r)!.k, tilt: t * 80};
	});
	return (
		<Den
			id="a01"
			cam={cam}
			ps={ps}
			mood={f > nada ? 'grin' : 'smile'}
			talking={f < nada}
			pose={{armN: [-20 - Math.sin(f / 9) * 10, 50], eye: [0.4, 0.6]}}
			over={
				<>
					{flying.map((p, i) => (
						<Obj key={i} r={5}>
							<Piece kind={p.k as PieceKind} x={p.x} y={p.y} h={110} white={false} tilt={p.tilt} seed={i} />
						</Obj>
					))}
					<XMark x={1005} y={1250} s={0.75} p={pop(f, nada, 14)} />
				</>
			}
		/>
	);
};

// ======================= A02 =======================
// "Basta con atrapar a una": iris onto the black king, a cage drops around it.
export const A02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const k = B0.at(4, 7);
	const cam = useCam([
		[0, ...on(k, 1.7, -120)],
		[d, ...on(k, 1.9, -140)],
	]);
	const drop = pop(f, cue('A02', 'atrapar') - 4, 14);
	const cy = lerp(-400, 0, drop);
	const shake = f > 30 ? Math.sin(f * 1.3) * 3 : 0;
	return (
		<Den
			id="a02"
			cam={cam}
			ps={START.map((p) => (p.k === 'K' && !p.w ? {...p, tilt: shake} : p))}
			mood="grin"
			pose={{armN: [-130, 20], handN: 'point'}}
			over={
				<Obj r={6}>
					<g transform={`translate(0 ${cy})`}>
						<Cut pts={ngon(k[0], k[1] - 210, 80, 22, 12, 4)} fill="#c9a640" />
						{[-60, -30, 0, 30, 60].map((dx, i) => (
							<Cut key={i} pts={strip([k[0] + dx * 1.1, k[1] - 205], [k[0] + dx * 1.25, k[1] + 12], 9, 9)} fill="#e8c860" seed={i + 40} />
						))}
						<Cut pts={ngon(k[0], k[1] + 12, 92, 18, 12, 5)} fill="#a8862a" />
						<Cut pts={strip([k[0], k[1] - 230], [k[0], k[1] - 600], 6, 6)} fill="#2a2440" />
					</g>
				</Obj>
			}
		/>
	);
};

// ======================= A03 =======================
// "El tablero tiene 64 casillas": squares pop in rank by rank, a counter climbs to 64.
export const A03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const n = Math.floor(clamp01(f / (d * 0.7)) * 64);
	const cam = useCam([
		[0, 0, 120, 1.25],
		[d, 0, 90, 1.15],
	]);
	return (
		<Den
			id="a03"
			cam={cam}
			noBoard
			mood="smile"
			talking
			pose={{armN: [-60 + Math.sin(f / 6) * 15, 40], handN: 'point'}}
			plane={
				<>
					<Obj r={6}>
						<Cut pts={[B0.P(0, 0), B0.P(8, 0), [B0.P(8, 0)[0], B0.P(8, 0)[1] + 30], [B0.P(0, 0)[0], B0.P(0, 0)[1] + 30]]} fill="#5a3a24" />
						<Cut pts={[B0.P(0, 0), B0.P(8, 0), B0.P(8, 8), B0.P(0, 8)]} fill="#4a2e1c" />
					</Obj>
					{Array.from({length: n}, (_, i) => {
						const c = i % 8;
						const r = Math.floor(i / 8);
						return <Sq key={i} b={B0} c={c} r={r} fill={(c + r) % 2 ? '#e9d6ae' : '#8a5a3a'} o={1} inset={0.03} />;
					})}
				</>
			}
			over={<Card x={540} y={560} w={300} h={170} size={130} text={String(n)} p={pop(f, 2, 12)} c={PAL.gold} />}
		/>
	);
};

// ======================= A04 =======================
// "La esquina de tu derecha siempre es blanca": over the shoulder of white's player, h1 glows.
export const A04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const h1 = B0.at(7, 0);
	const glow = prog(f, cue('A04', 'esquina'), cue('A04', 'esquina') + 14);
	const cam = useCam([
		[0, 60, 150, 1.15],
		[d, 120, 170, 1.25],
	]);
	return (
		<Den
			id="a04"
			cam={cam}
			mood="smile"
			pose={{armN: [20, 70], eye: [0.6, 1]}}
			plane={
				<>
					<Sq b={B0} c={7} r={0} fill="#fffbe6" o={glow} inset={-0.02} />
					<Spark x={h1[0]} y={h1[1]} s={glow * (1 + Math.sin(f / 5) * 0.15)} />
				</>
			}
			over={<Card x={h1[0] - 120} y={h1[1] - 300} w={330} h={120} size={70} text="BLANCA" p={pop(f, cue('A04', 'blanca'), 12)} rot={-4} />}
			lights={[{k: 'pt', x: h1[0], y: h1[1], r: 200, c: '#fff6c8', p: glow}]}
			fg={
				<>
					<Toon x={260} hip={1990} s={1.7} look={LOOKS.runner} view="back" seed={8} pose={seated({armN: [70, 30], armF: [40, 50], tilt: 6})} r={8} />
					<Hand from={[980, 2200]} to={[h1[0] + 80, h1[1] + 200 - prog(f, 10, 40) * 80]} near />
				</>
			}
		/>
	);
};

// ======================= A05 =======================
// "Cada jugador recibe 16 piezas": pieces drop in, two 16 plaques.
export const A05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 40, 1.05],
		[d, 0, 60, 1.12],
	]);
	const ps = START.map((p, i) => {
		const order = (p.w ? 0 : 16) + (p.r % 2 ? 8 : 0) + p.c;
		const t = pop(f, 4 + order * 1.3 + (i % 3), 10);
		return {...p, hop: (1 - t) * 500, o: t > 0.01 ? 1 : 0};
	});
	return (
		<Den
			id="a05"
			cam={cam}
			ps={ps}
			mood="smile"
			talking
			pose={{armN: [-40, 60], armF: [-40, 60], handN: 'open', handF: 'open'}}
			over={
				<>
					<Card x={170} y={1460} w={200} h={120} size={90} text="16" p={pop(f, cue('A05', '16'), 12)} rot={-5} />
					<Card x={910} y={760} w={200} h={120} size={90} text="16" p={pop(f, cue('A05', '16') + 6, 12)} c={PAL.ink} ink={PAL.cream} rot={5} />
				</>
			}
		/>
	);
};

// ======================= A06 =======================
// "Las blancas mueven primero": e2-e4 by our hand, then the clock is pressed.
export const A06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A06', 'blancas');
	const m = mv(f, a, a + 18, [4, 1], [4, 3], 50);
	const ps = START.map((p) => (p.k === 'P' && p.w && p.c === 4 ? {...p, c: m.c, r: m.r, hop: m.hop} : p));
	const pawn = B0.at(m.c, m.r);
	const press = f > a + 26 ? 1 : 0;
	const cam = useCam([
		[0, 0, 200, 1.35],
		[d, 40, 160, 1.42],
	]);
	const reach = f < a + 22 ? prog(f, 0, a) : 1 - prog(f, a + 22, a + 36);
	const handTo: Pt = f < a + 22 ? [pawn[0] + 20, pawn[1] - 70 - m.hop] : [lerp(pawn[0] + 20, 940, prog(f, a + 20, a + 28)), lerp(pawn[1] - 70, 1250, prog(f, a + 20, a + 28))];
	return (
		<Den
			id="a06"
			cam={cam}
			ps={ps}
			mood="focus"
			pose={{armN: [40, 70], eye: [0.2, 1]}}
			plane={<BArrow b={B0} from={[4, 1]} to={[4, 3]} p={prog(f, a - 10, a + 4)} />}
			over={
				<>
					<Obj r={6}>
						<ChessClock x={940} y={1300} s={1.6} press={press ? 1 : -1} />
					</Obj>
					<Card x={540} y={560} w={520} h={130} size={74} text="BLANCAS PRIMERO" p={pop(f, cue('A06', 'primero'), 12)} />
					<Hand from={[900, 2200]} to={[lerp(800, handTo[0], reach), lerp(1800, handTo[1], reach)]} pinch={f > a - 4 && f < a + 20 ? 1 : 0} near />
				</>
			}
		/>
	);
};

// ======================= A07 =======================
// "Los peones ocupan la segunda fila": rank 2 lights up, pawns hop in a wave.
export const A07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const lit = prog(f, 6, 24);
	const ps: BP[] = Array.from({length: 8}, (_, c) => ({k: 'P' as PieceKind, c, r: 1, w: true, hop: Math.max(0, Math.sin((f - c * 5) / 7)) * 30 * lit}));
	const cam = useCam([
		[0, 0, 210, 1.45],
		[d, 0, 180, 1.38],
	]);
	return (
		<Den
			id="a07"
			cam={cam}
			ps={[...ps, ...START.filter((p) => !p.w)]}
			mood="smile"
			talking
			pose={{armN: [-30, 60], handN: 'point'}}
			plane={
				<>
					{Array.from({length: 8}, (_, c) => (
						<Sq key={c} b={B0} c={c} r={1} fill={PAL.gold} o={0.65 * lit} />
					))}
					<Coords b={B0} />
				</>
			}
			over={<Card x={300} y={1440} w={200} h={110} size={60} text="FILA 2" p={pop(f, 14, 12)} rot={-6} />}
		/>
	);
};

// ======================= A08 =======================
// "Avanzan una casilla, o dos en su primer movimiento"
export const A08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A08', 'una casilla');
	const b = cue('A08', 'o dos');
	const m1 = mv(f, a, a + 14, [2, 1], [2, 2], 30);
	const m2 = mv(f, b, b + 18, [5, 1], [5, 3], 50);
	const ps: BP[] = Array.from({length: 8}, (_, c) => {
		const m = c === 2 ? m1 : c === 5 ? m2 : {c, r: 1, hop: 0};
		return {k: 'P' as PieceKind, c: m.c, r: m.r, w: true, hop: m.hop};
	});
	const cam = useCam([
		[0, -60, 170, 1.5],
		[a + 10, -60, 170, 1.5],
		[b + 4, 70, 140, 1.5],
		[d, 70, 130, 1.55],
	]);
	const tgt = f < b - 4 ? B0.at(2, 2) : B0.at(5, 3);
	return (
		<Den
			id="a08"
			cam={cam}
			ps={[...ps, ...START.filter((p) => !p.w)]}
			mood="focus"
			pose={{armN: [30, 70], eye: [lerp(-0.6, 0.6, prog(f, b - 6, b + 4)), 1]}}
			plane={
				<>
					<Sq b={B0} c={2} r={2} fill={PAL.teal} o={0.7 * prog(f, a - 10, a)} />
					<BArrow b={B0} from={[2, 1]} to={[2, 2]} p={prog(f, a - 10, a)} w={14} />
					<Sq b={B0} c={5} r={2} fill={PAL.teal} o={0.5 * prog(f, b - 10, b)} />
					<Sq b={B0} c={5} r={3} fill={PAL.teal} o={0.7 * prog(f, b - 10, b)} />
					<BArrow b={B0} from={[5, 1]} to={[5, 3]} p={prog(f, b - 12, b)} w={14} />
				</>
			}
			over={
				<>
					<Card x={340} y={720} w={140} h={120} size={90} text="1" p={pop(f, a, 12)} />
					<Card x={830} y={720} w={140} h={120} size={90} text="2" p={pop(f, b, 12)} c={PAL.gold} />
					<Hand from={[lerp(400, 900, prog(f, a + 10, b)), 2200]} to={[tgt[0] + 30, tgt[1] - 90]} near />
				</>
			}
		/>
	);
};

// ======================= A09 =======================
// "Pero capturan en diagonal": e4 takes d5, the black pawn spins off the board.
export const A09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A09', 'diagonal') - 6;
	const m = mv(f, a, a + 16, [4, 3], [3, 4], 60);
	const t = prog(f, a + 12, a + 34);
	const [bx, by] = B0.at(3, 4);
	const cam = useCam([
		[0, ...on(B0.at(3.5, 3.6), 1.7, -40)],
		[d, ...on(B0.at(3.5, 3.6), 1.85, -60)],
	]);
	return (
		<Den
			id="a09"
			cam={cam}
			ps={[
				{k: 'P', c: m.c, r: m.r, w: true, hop: m.hop},
				...(f < a + 12 ? [{k: 'P' as PieceKind, c: 3, r: 4, w: false}] : []),
				{k: 'P', c: 2, r: 5, w: false},
				{k: 'P', c: 5, r: 2, w: true},
				{k: 'N', c: 5, r: 5, w: false},
			]}
			mood={f > a + 12 ? 'shock' : 'focus'}
			pose={{armN: [20, 70], eye: [-0.3, 1]}}
			plane={
				<>
					<Sq b={B0} c={3} r={4} fill={PAL.red} o={0.6 * prog(f, 0, 14)} />
					<Sq b={B0} c={4} r={4} fill="#3a3456" o={0.5 * prog(f, 0, 14)} />
					<BArrow b={B0} from={[4, 3]} to={[3, 4]} p={prog(f, 4, a)} c={PAL.red} />
				</>
			}
			over={
				f >= a + 12 && (
					<Obj r={5}>
						<Piece kind="P" x={bx - t * 420} y={by - Math.sin(t * Math.PI) * 300 + t * 120} h={B0.ph(4)} white={false} tilt={-t * 400} />
					</Obj>
				)
			}
		/>
	);
};

// ======================= A10 =======================
// "Si uno llega al otro extremo, se convierte en la pieza que elijas": promotion.
export const A10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A10', 'llega');
	const conv = cue('A10', 'se convierte');
	const pick = cue('A10', 'elijas');
	const m = mv(f, a - 6, a + 12, [0, 6], [0, 7], 50);
	const q = f > pick;
	const sq = B0.at(0, 7);
	const cam = useCam([
		[0, ...on(B0.at(1.8, 6.5), 1.3, -100)],
		[d, ...on(B0.at(1.8, 6.5), 1.38, -120)],
	]);
	const opts: PieceKind[] = ['Q', 'R', 'B', 'N'];
	const sel = Math.floor(clamp01((f - conv - 6) / (pick - conv - 6)) * 3.99);
	return (
		<Den
			id="a10"
			cam={cam}
			ps={[{k: q ? 'Q' : 'P', c: m.c, r: m.r, w: true, hop: m.hop + (q ? pop(f, pick, 10) * 0 : 0), s: q ? 0.8 + pop(f, pick, 14) * 0.2 : 1}, {k: 'K', c: 6, r: 7, w: false}, {k: 'P', c: 6, r: 6, w: false}, {k: 'P', c: 7, r: 6, w: false}]}
			mood={q ? 'grin' : 'smile'}
			pose={{armN: q ? [-150, 0] : [20, 60], handN: q ? 'open' : 'fist'}}
			plane={
				<>
					{[1, 2, 3, 4, 5, 6, 7].map((r) => (
						<Sq key={r} b={B0} c={0} r={r} fill={PAL.gold} o={0.35 * prog(f, 0, 12) * (r === 7 ? 2 : 1)} />
					))}
				</>
			}
			over={
				<>
					{f > pick && f < pick + 16 && <Spark x={sq[0]} y={sq[1] - 60} s={1.6 * Math.sin(((f - pick) / 16) * Math.PI)} />}
					<Bubble x={sq[0] + 90} y={sq[1] + 70} w={380} h={170} tx={sq[0] + 20} ty={sq[1] - 20} p={prog(f, conv - 4, conv + 8) * (f > pick + 10 ? 1 - prog(f, pick + 10, pick + 20) : 1)} seed={4}>
						{opts.map((k, i) => (
							<g key={k}>
								{i === sel && <Cut pts={rect(sq[0] + 102 + i * 90, sq[1] + 82, 86, 140, i + 60)} fill={PAL.gold} edge={0} />}
								<Piece kind={k} x={sq[0] + 145 + i * 90} y={sq[1] + 210} h={110} white seed={i} />
							</g>
						))}
					</Bubble>
				</>
			}
		/>
	);
};

// ======================= A11 =======================
// "Las torres ocupan las esquinas y se mueven en línea recta"
export const A11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const tw = cue('A11', 'las torres');
	const mvA = cue('A11', 'se mueven');
	const up = mv(f, mvA, mvA + 18, [0, 0], [0, 4]);
	const side = mv(f, mvA + 26, mvA + 46, [0, 4], [4, 4]);
	const rook = f < mvA + 26 ? up : side;
	const corners: Pt[] = [[0, 0], [7, 0], [0, 7], [7, 7]];
	const ps: BP[] = corners.map(([c, r], i) => {
		const t = pop(f, tw + i * 4, 12);
		const moving = i === 0 && f > mvA;
		return {k: 'R', c: moving ? rook.c : c, r: moving ? rook.r : r, w: r === 0, hop: (1 - t) * 400, o: t > 0.01 ? 1 : 0};
	});
	const cam = useCam([
		[0, 0, 110, 1.15],
		[mvA, 0, 110, 1.15],
		[d, -80, 130, 1.3],
	]);
	return (
		<Den
			id="a11"
			cam={cam}
			ps={ps}
			mood="smile"
			talking
			pose={{armN: [-40 + nz(f / 20, 3) * 20, 50], handN: 'point'}}
			plane={
				<>
					{corners.map(([c, r], i) => (
						<Sq key={i} b={B0} c={c} r={r} fill={PAL.gold} o={0.6 * prog(f, tw + i * 4, tw + i * 4 + 10)} />
					))}
					<BArrow b={B0} from={[0, 0]} to={[0, 4]} p={prog(f, mvA - 12, mvA + 4)} c={PAL.teal} />
					<BArrow b={B0} from={[0, 4]} to={[4, 4]} p={prog(f, mvA + 18, mvA + 30)} c={PAL.teal} />
				</>
			}
			over={<Card x={540} y={560} w={420} h={130} size={74} text="LÍNEA RECTA" p={pop(f, mvA + 8, 12)} rot={-3} />}
		/>
	);
};

// ======================= A12 =======================
// "Los caballos saltan en forma de ele": g1 → f3 along an L.
export const A12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A12', 'saltan');
	const m = mv(f, a, a + 20, [6, 0], [5, 2], 120);
	const ps: BP[] = [
		{k: 'N', c: 1, r: 0, w: true},
		{k: 'N', c: m.c, r: m.r, w: true, hop: m.hop, tilt: Math.sin(prog(f, a, a + 20) * Math.PI) * -20},
		{k: 'N', c: 1, r: 7, w: false},
		{k: 'N', c: 6, r: 7, w: false},
	];
	const cam = useCam([
		[0, ...on(B0.at(4.5, 2), 1.3, -160)],
		[d, ...on(B0.at(5, 1.8), 1.4, -180)],
	]);
	return (
		<Den
			id="a12"
			cam={cam}
			ps={ps}
			mood="grin"
			pose={{armN: [-120, 30], handN: 'open'}}
			plane={
				<>
					{[[6, 0], [6, 1], [6, 2], [5, 2]].map(([c, r], i) => (
						<Sq key={i} b={B0} c={c} r={r} fill={i === 3 ? PAL.gold : PAL.teal} o={0.55 * prog(f, 4 + i * 5, 14 + i * 5)} />
					))}
					<BArrow b={B0} from={[6, 0]} via={[6, 2]} to={[5, 2]} p={prog(f, 4, a)} />
				</>
			}
			over={<Card x={820} y={560} w={160} h={150} size={120} text="L" p={pop(f, cue('A12', 'forma de l'), 12)} c={PAL.gold} rot={6} />}
		/>
	);
};

// ======================= A13 =======================
// "Las únicas que pasan por encima de otras": b1 knight jumps over the pawn wall to c3.
export const A13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A13', 'pasan') - 4;
	const m = mv(f, a, a + 24, [1, 0], [2, 2], 220);
	const ps = START.filter((p) => p.w && p.r <= 1).map((p) => (p.k === 'N' && p.c === 1 ? {...p, c: m.c, r: m.r, hop: m.hop, tilt: Math.sin(prog(f, a, a + 24) * Math.PI * 2) * 15} : p));
	const cam = useCam([
		[0, ...on(B0.at(1.8, 1.2), 1.45, -250)],
		[d, ...on(B0.at(2, 1.4), 1.55, -270)],
	]);
	return (
		<Den
			id="a13"
			cam={cam}
			ps={ps}
			mood={f > a && f < a + 30 ? 'shock' : 'smile'}
			pose={{armN: [-140, 10], armF: [-140, 10], handN: 'open', handF: 'open'}}
			plane={<BArrow b={B0} from={[1, 0]} to={[2, 2]} p={prog(f, a - 16, a)} c={PAL.gold} />}
			over={
				f > a + 4 && f < a + 22 ? (
					<>
						{[0, 1, 2].map((i) => (
							<Spark key={i} x={B0.at(1.5, 1)[0] + (i - 1) * 60} y={B0.at(1.5, 1)[1] - 200 - i * 20} s={0.4} />
						))}
					</>
				) : null
			}
		/>
	);
};

// ======================= A14 =======================
// "Los alfiles recorren las diagonales… casillas de un solo color"
export const A14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A14', 'recorren');
	const col = cue('A14', 'un solo color');
	const m = mv(f, a, a + 26, [2, 0], [7, 5]);
	const ps: BP[] = [
		{k: 'B', c: m.c, r: m.r, w: true},
		{k: 'B', c: 5, r: 0, w: true},
		{k: 'B', c: 2, r: 7, w: false},
		{k: 'B', c: 5, r: 7, w: false},
	];
	const darkO = prog(f, col - 30, col - 10);
	const lightO = prog(f, col - 4, col + 12);
	const cam = useCam([
		[0, 0, 140, 1.2],
		[d, 0, 110, 1.12],
	]);
	return (
		<Den
			id="a14"
			cam={cam}
			ps={ps}
			mood="smile"
			talking
			pose={{armN: [-60 + Math.sin(f / 12) * 20, 40], handN: 'point', eye: [0.3, 1]}}
			plane={
				<>
					{Array.from({length: 64}, (_, i) => {
						const c = i % 8;
						const r = Math.floor(i / 8);
						const dark = (c + r) % 2 === 0;
						return <Sq key={i} b={B0} c={c} r={r} fill={dark ? '#3a8ad8' : PAL.gold} o={(dark ? darkO : lightO) * 0.55} />;
					})}
					<BArrow b={B0} from={[2, 0]} to={[7, 5]} p={prog(f, a - 14, a + 2)} c={PAL.cream} />
				</>
			}
			over={
				<>
					<Card x={250} y={540} w={260} h={110} size={56} text="OSCURAS" p={pop(f, col - 24, 12)} c="#3a8ad8" ink={PAL.cream} rot={-4} />
					<Card x={830} y={540} w={260} h={110} size={56} text="CLARAS" p={pop(f, col, 12)} c={PAL.gold} rot={4} />
				</>
			}
		/>
	);
};

// ======================= A15 =======================
// "La dama empieza en la casilla de su mismo color": d1 light, d8 dark.
export const A15: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A15', 'empieza');
	const t1 = pop(f, a, 12);
	const t2 = pop(f, a + 10, 12);
	const cam = useCam([
		[0, 0, 60, 1.1],
		[d, 0, 80, 1.2],
	]);
	return (
		<Den
			id="a15"
			cam={cam}
			ps={[
				{k: 'Q', c: 3, r: 0, w: true, hop: (1 - t1) * 400, o: t1 > 0.01 ? 1 : 0},
				{k: 'Q', c: 3, r: 7, w: false, hop: (1 - t2) * 400, o: t2 > 0.01 ? 1 : 0},
				{k: 'K', c: 4, r: 0, w: true},
				{k: 'K', c: 4, r: 7, w: false},
			]}
			mood="smile"
			talking
			pose={{armN: [-50, 50], handN: 'point'}}
			plane={
				<>
					<Sq b={B0} c={3} r={0} fill="#fffbe6" o={prog(f, cue('A15', 'mismo color'), cue('A15', 'mismo color') + 10)} inset={-0.05} />
					<Sq b={B0} c={3} r={7} fill="#3a2a1a" o={prog(f, cue('A15', 'mismo color') + 6, cue('A15', 'mismo color') + 16)} inset={-0.05} />
				</>
			}
			over={<Card x={540} y={1530} w={420} h={110} size={62} text="SU MISMO COLOR" p={pop(f, cue('A15', 'mismo color'), 12)} />}
		/>
	);
};

// ======================= A16 =======================
// "Se mueve como una torre y un alfil a la vez": 8 arrows from d4.
export const A16: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const t = cue('A16', 'torre');
	const al = cue('A16', 'alfil');
	const Q: Pt = [3, 3];
	const straight: Pt[] = [[3, 7], [3, 0], [0, 3], [7, 3]];
	const diag: Pt[] = [[7, 7], [0, 6], [0, 0], [6, 0]];
	const cam = useCam([
		[0, ...on(B0.at(3.5, 3.5), 1.15, -40)],
		[d, ...on(B0.at(3.5, 3.5), 1.25, -40)],
	]);
	return (
		<Den
			id="a16"
			cam={cam}
			ps={[{k: 'Q', c: 3, r: 3, w: true, hop: Math.max(0, Math.sin(f / 6)) * 12}]}
			mood="grin"
			pose={{armN: [-150, 10], armF: [-150, 10], handN: 'open', handF: 'open'}}
			plane={
				<>
					{straight.map((p, i) => (
						<BArrow key={i} b={B0} from={Q} to={p} p={prog(f, t - 6 + i * 2, t + 10 + i * 2)} c={PAL.teal} w={14} />
					))}
					{diag.map((p, i) => (
						<BArrow key={i} b={B0} from={Q} to={p} p={prog(f, al - 6 + i * 2, al + 10 + i * 2)} c={PAL.gold} w={14} />
					))}
				</>
			}
			over={
				<>
					<Card x={230} y={560} w={250} h={110} size={60} text="TORRE" p={pop(f, t, 12)} c={PAL.teal} ink={PAL.cream} rot={-4} />
					<Card x={850} y={560} w={250} h={110} size={60} text="ALFIL" p={pop(f, al, 12)} c={PAL.gold} rot={4} />
				</>
			}
		/>
	);
};

// ======================= A17 =======================
// "Junto a ella está el rey, que avanza de una en una": neighbours light up, one step.
export const A17: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A17', 'avanza');
	const m = mv(f, a + 8, a + 22, [4, 3], [4, 4], 40);
	const cam = useCam([
		[0, ...on(B0.at(4, 3.5), 1.5, -60)],
		[d, ...on(B0.at(4, 4), 1.6, -80)],
	]);
	const nb: Pt[] = [];
	for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) if (dc || dr) nb.push([4 + dc, 3 + dr]);
	return (
		<Den
			id="a17"
			cam={cam}
			ps={[
				{k: 'Q', c: 3, r: 3, w: true},
				{k: 'K', c: m.c, r: m.r, w: true, hop: m.hop},
			]}
			mood="smile"
			talking
			pose={{armN: [20, 70], eye: [0.2, 1]}}
			plane={
				<>
					{nb.map(([c, r], i) => (
						<Sq key={i} b={B0} c={c} r={r} fill={PAL.gold} o={0.6 * prog(f, a - 16 + i * 2, a - 6 + i * 2)} />
					))}
					<BArrow b={B0} from={[4, 3]} to={[4, 4]} p={prog(f, a, a + 8)} w={12} />
				</>
			}
			over={<Card x={830} y={640} w={160} h={130} size={100} text="1" p={pop(f, cue('A17', 'de una'), 12)} c={PAL.gold} rot={5} />}
		/>
	);
};

// ======================= A18 =======================
// "Y nunca puede pisar una casilla atacada": a black rook's beam; the king bounces back.
export const A18: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A18', 'pisar');
	const tryT = prog(f, a - 4, a + 8) * (1 - prog(f, a + 10, a + 20));
	const beam = prog(f, 4, 20);
	const cam = useCam([
		[0, ...on(B0.at(3.5, 4), 1.4, -60)],
		[d, ...on(B0.at(4, 4), 1.5, -60)],
	]);
	const x = B0.at(4, 4);
	return (
		<Den
			id="a18"
			cam={cam}
			ps={[
				{k: 'R', c: 0, r: 4, w: false},
				{k: 'K', c: 4, r: 3 + tryT * 0.45, w: true, hop: tryT * 30, tilt: f > a + 8 && f < a + 20 ? Math.sin(f) * 8 : 0},
			]}
			mood={f > a + 8 ? 'tense' : 'focus'}
			pose={{armN: [30, 70], eye: [-0.6, 1]}}
			plane={
				<>
					{[1, 2, 3, 4, 5, 6, 7].map((c) => (
						<Sq key={c} b={B0} c={c} r={4} fill={PAL.red} o={0.55 * beam} />
					))}
					<BArrow b={B0} from={[0, 4]} to={[7, 4]} p={beam} c={PAL.red} w={10} />
				</>
			}
			over={
				<>
					<XMark x={x[0]} y={x[1] - 40} s={0.45} p={pop(f, a + 8, 12)} />
					<Card x={540} y={1560} w={360} h={110} size={64} text="ATACADA" p={pop(f, cue('A18', 'atacada'), 12)} c={PAL.red} ink={PAL.cream} />
				</>
			}
		/>
	);
};

// ======================= A19 =======================
// "Una vez por partida… el enroque, si ninguno de los dos se ha movido": O-O.
export const A19: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A19', 'refugiarse');
	const k = mv(f, a, a + 18, [4, 0], [6, 0], 30);
	const r = mv(f, a + 14, a + 34, [7, 0], [5, 0], 120);
	const ninguno = cue('A19', 'si ninguno');
	const ps: BP[] = [
		{k: 'K', c: k.c, r: 0, w: true, hop: k.hop},
		{k: 'R', c: r.c, r: 0, w: true, hop: r.hop},
		{k: 'R', c: 0, r: 0, w: true},
		...[0, 1, 2, 3, 4, 5, 6, 7].map((c) => ({k: 'P' as PieceKind, c, r: 1, w: true})),
		{k: 'K', c: 4, r: 7, w: false},
	];
	const cam = useCam([
		[0, ...on(B0.at(5.5, 0.6), 1.55, -60)],
		[a, ...on(B0.at(5.5, 0.6), 1.55, -60)],
		[d, ...on(B0.at(5.5, 0.8), 1.4, -100)],
	]);
	const kk = B0.at(6, 0);
	const rr = B0.at(5, 0);
	return (
		<Den
			id="a19"
			cam={cam}
			ps={ps}
			mood="smile"
			talking
			pose={{armN: [-40, 60], handN: 'point'}}
			plane={
				<>
					<BArrow b={B0} from={[4, 0]} to={[6, 0]} p={prog(f, a - 14, a)} c={PAL.gold} w={12} />
					<BArrow b={B0} from={[7, 0]} to={[5, 0]} p={prog(f, a, a + 14)} c={PAL.teal} w={12} />
				</>
			}
			over={
				<>
					<Card x={540} y={640} w={400} h={130} size={80} text="ENROQUE" p={pop(f, cue('A19', 'enroque'), 12)} c={PAL.gold} />
					<Card x={(kk[0] + rr[0]) / 2} y={kk[1] - 430} w={360} h={110} size={60} text="SIN MOVERSE" p={pop(f, ninguno, 12)} c={PAL.teal} ink={PAL.cream} rot={3} />
				</>
			}
		/>
	);
};

// ======================= A20 =======================
// "Cuando una pieza ataca al rey, es jaque, y hay que salir de él enseguida."
export const A20: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A20', 'ataca');
	const q = mv(f, a - 10, a + 10, [0, 0], [4, 4], 60);
	const out = cue('A20', 'salir');
	const k = mv(f, out, out + 14, [4, 7], [5, 7], 40);
	const check = f > a + 10 && f < out + 8;
	const cam = useCam([
		[0, ...on(B0.at(4, 5), 1.3, -120)],
		[d, ...on(B0.at(4.5, 6), 1.45, -140)],
	]);
	const kp = B0.at(k.c, 7);
	return (
		<Den
			id="a20"
			cam={cam}
			ps={[
				{k: 'Q', c: q.c, r: q.r, w: true, hop: q.hop},
				{k: 'K', c: k.c, r: 7, w: false, hop: k.hop, tilt: check ? Math.sin(f * 1.4) * 6 : 0},
				{k: 'P', c: 3, r: 6, w: false},
				{k: 'K', c: 6, r: 0, w: true},
			]}
			mood={check ? 'shock' : 'smile'}
			pose={{armN: check ? [-150, 10] : [30, 60], handN: 'open', eye: [0, -0.6]}}
			plane={
				<>
					{check && [5, 6].map((r) => <Sq key={r} b={B0} c={4} r={r} fill={PAL.red} o={0.6} />)}
					{check && <Sq b={B0} c={4} r={7} fill={PAL.red} o={0.6 + Math.sin(f / 3) * 0.2} />}
					<BArrow b={B0} from={[4, 4]} to={[4, 7]} p={check ? 1 : 0} c={PAL.red} w={10} />
					<BArrow b={B0} from={[4, 7]} to={[5, 7]} p={prog(f, out - 12, out)} c={PAL.teal} w={10} />
				</>
			}
			over={<Card x={kp[0]} y={kp[1] - 300} w={300} h={130} size={90} text="JAQUE" p={pop(f, cue('A20', 'es jaque'), 12)} c={PAL.red} ink={PAL.cream} rot={-5} />}
		/>
	);
};

// ======================= A21 =======================
// "Si no existe ninguna salida, es jaque mate": back-rank mate, the king topples.
export const A21: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const r = mv(f, 0, 18, [0, 3], [0, 7]);
	const mate = cue('A21', 'jaque mate');
	const fall = prog(f, mate, mate + 14);
	const cam = useCam([
		[0, ...on(B0.at(5, 6.5), 1.5, -120)],
		[d, ...on(B0.at(5.5, 6.8), 1.7, -140)],
	]);
	const kp = B0.at(6, 7);
	return (
		<Den
			id="a21"
			cam={cam}
			ps={[
				{k: 'R', c: r.c, r: r.r, w: true},
				{k: 'K', c: 6, r: 7, w: false, tilt: fall * 82},
				{k: 'P', c: 5, r: 6, w: false},
				{k: 'P', c: 6, r: 6, w: false},
				{k: 'P', c: 7, r: 6, w: false},
			]}
			mood={f > mate ? 'grin' : 'focus'}
			pose={{armN: f > mate ? [-160, 0] : [30, 60], armF: f > mate ? [-160, 0] : [30, 60], handN: 'fist', handF: 'fist'}}
			plane={
				<>
					{[1, 2, 3, 4, 5, 7].map((c) => (
						<Sq key={c} b={B0} c={c} r={7} fill={PAL.red} o={0.55 * prog(f, 16, 28)} />
					))}
					<BArrow b={B0} from={[0, 7]} to={[7, 7]} p={prog(f, 16, 30)} c={PAL.red} w={10} />
				</>
			}
			over={<Card x={kp[0] - 120} y={kp[1] - 330} w={440} h={140} size={84} text="JAQUE MATE" p={pop(f, mate, 12)} c={PAL.red} ink={PAL.cream} rot={-4} />}
		/>
	);
};

// ======================= A22 =======================
// "…aunque nadie haya capturado nada": wide room, a full board, the black king lies down; both players celebrate the game.
export const A22: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 160, 1.35],
		[d, 0, 0, 1.0],
	]);
	// a quick mate with all 32 pieces still on the board (fool's-mate-like setup)
	const ps: BP[] = START.map((p) => {
		if (p.k === 'K' && !p.w) return {...p, tilt: 82};
		if (p.k === 'Q' && p.w) return {...p, c: 7, r: 4};
		if (p.k === 'P' && p.w && p.c === 4) return {...p, r: 3};
		if (p.k === 'P' && !p.w && p.c === 5) return {...p, r: 5};
		if (p.k === 'P' && !p.w && p.c === 6) return {...p, r: 4};
		return p;
	});
	return (
		<Den
			id="a22"
			cam={cam}
			ps={ps}
			mood="grin"
			pose={{armN: [-160 + Math.sin(f / 7) * 10, 0], armF: [-150, 10], handN: 'open', handF: 'open'}}
			plane={<Sq b={B0} c={4} r={7} fill={PAL.red} o={0.6} />}
			over={
				<>
					<Card x={830} y={250} w={360} h={130} size={74} text="0 CAPTURAS" p={pop(f, cue('A22', 'nadie'), 12)} c={PAL.gold} />
					<Confetti n={40} from={cue('A22', 'capturado')} seed={5} area={[0, 1080, 1500]} />
				</>
			}
			fg={<Toon x={860} hip={2000} s={1.7} look={LOOKS.runner} view="back" seed={8} pose={seated({armN: [-150, 10], armF: [-150, 10], handN: 'open', handF: 'open'})} r={8} />}
		/>
	);
};

export const AJEDREZ_SCENES: Record<string, React.FC<{d: number}>> = {A01, A02, A03, A04, A05, A06, A07, A08, A09, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22};
