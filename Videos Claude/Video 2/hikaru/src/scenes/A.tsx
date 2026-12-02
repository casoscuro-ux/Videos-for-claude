import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cone, Cut, Glow, k, Label, Layer, ngon, Pt, rect, rnd, Stage, strip, useCam} from '../kit/paper';
import {LEG, LOOKS, Person, Pose} from '../kit/Person';
import {idle, walk} from '../kit/motion';
import {Board, boardMap, ChessClock, Piece, PieceKind} from '../kit/chess';
import {Audience, Card, Chair, Crown, Flag, FLOOR, GOLD, Hall, Podium, SpaceBg, Stairs, stepTop, Table, TABLE, Trophy} from '../sets';
import {SANS, SERIF} from '../kit/fonts';
import {cue} from '../timeline';

export type S = {d: number};
const HK = LOOKS.hikaru;
const GK = LOOKS.gukesh;
const MC = LOOKS.carlsen;

// Seated on a Chair of the same scale: thighs horizontal, feet on the floor.
export const seatHip = (s: number, floor = FLOOR) => floor - 112 * s;
export const sitPose = (extra: Pose = {}): Pose => ({lean: 2, legF: [86, 88], legB: [80, 84], armF: [62, 40], armB: [56, 44], ...extra});

// Small paper name plate on the table front
const Plate: React.FC<{x: number; y: number; text: string}> = ({x, y, text}) => (
	<g>
		<Cut pts={rect(x - text.length * 11 - 16, y - 22, text.length * 22 + 32, 40, text.length, 2)} fill="#f8f2e2" seed={5000 + text.length} />
		<Label x={x} y={y + 9} text={text} size={26} font={SANS} weight={700} color="#1f2a5a" spacing={1} />
	</g>
);

// Chess set standing on a table top (side view: a thin board with small pieces)
const TableSet: React.FC<{x: number; top: number; s: number; moved?: number}> = ({x, top, s, moved = 0}) => {
	const w = 220 * s;
	const row: PieceKind[] = ['R', 'N', 'B', 'K', 'Q', 'B', 'N', 'R'];
	return (
		<g>
			<Cut pts={[[x - w / 2, top], [x + w / 2, top], [x + w / 2 - 8, top - 10 * s], [x - w / 2 + 8, top - 10 * s]]} fill="#8a5a3a" seed={5100} />
			{row.map((p, i) =>
				i % 2 === 0 ? <Piece key={i} kind={p} x={x - w / 2 + 16 * s + i * 12 * s} y={top - 9 * s} h={34 * s} white seed={5110 + i} /> : null,
			)}
			{row.map((p, i) =>
				i % 2 === 1 ? <Piece key={i} kind={p} x={x + w / 2 - 16 * s - (7 - i) * 12 * s} y={top - 9 * s} h={34 * s} white={false} seed={5130 + i} /> : null,
			)}
			<Piece kind="P" x={x - 20 * s + moved * 30 * s} y={top - 9 * s} h={26 * s} white seed={5150} />
			<Piece kind="P" x={x + 24 * s} y={top - 9 * s} h={26 * s} white={false} seed={5151} />
		</g>
	);
};

// H01 — 2024: one game away from a world-title match. Climbs the stairs toward the crown.
export const H01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cT = cue('H01', 'título mundial');
	const s = 1.25;
	const x0 = 60;
	const sw = 180;
	const sh = 120;
	// hop from step 1 to step 3 (two hops), each 22 frames
	const hop = (i: number) => k(f, [24 + i * 40, 46 + i * 40], [0, 1]);
	const stepF = 1 + hop(0) + hop(1);
	const i0 = Math.floor(Math.min(stepF, 2.999));
	const fr = stepF - i0;
	const a = stepTop(x0, i0, sw, sh);
	const b = stepTop(x0, Math.min(i0 + 1, 4), sw, sh);
	const px = a[0] + (b[0] - a[0]) * fr - 30;
	const py = a[1] + (b[1] - a[1]) * fr - Math.sin(fr * Math.PI) * 50 - LEG * s;
	const midHop = fr > 0.02 && fr < 0.98;
	const top = stepTop(x0, 4, sw, sh);
	const cam = useCam([[0, -40, 120, 1.0], [d, 120, -80, 1.22]]);
	return (
		<Stage cam={cam}>
			<SpaceBg seed={1} />
			<Layer depth={1}>
				<Stairs x0={x0} n={5} sw={sw} sh={sh} />
				<Cut pts={[[-400, FLOOR], [1500, FLOOR], [1500, 2400], [-400, 2400]]} fill="#141c6e" seed={5200} />
				{/* spotlight owned by its lamp above the crown */}
				<g>
					<Cut pts={strip([top[0], -500], [top[0], 260], 5)} fill="#070a2a" edge={0} seed={5201} />
					<Cone apex={[top[0], 300]} base={[[top[0] - 200, top[1]], [top[0] + 200, top[1]]]} color="#fff0b8" o={0.18 + 0.25 * k(f, [cT, cT + 12], [0, 1])} />
					<Cut pts={[[top[0] - 60, 300], [top[0] - 20, 250], [top[0] + 20, 250], [top[0] + 60, 300]]} fill="#26306a" seed={5202} />
					<Cut pts={[[top[0] - 40, 300], [top[0] + 40, 300], [top[0] + 28, 310], [top[0] - 28, 310]]} fill="#fff3c8" edge={0} seed={5203} />
				</g>
				<Cut pts={rect(top[0] - 60, top[1] - 34, 120, 34, 7)} fill="#6f2030" seed={5204} />
				<Crown x={top[0]} y={top[1] - 34} s={0.75 + 0.05 * Math.sin(f / 12)} glow={k(f, [cT, cT + 12], [0.15, 1])} />
				<Person x={px} y={py} s={s} look={HK} pose={midHop ? {lean: 12, head: -14, legF: [40, 70], legB: [-10, 40], armF: [60, 30], armB: [-30, 20]} : {...idle(f, 1), head: -18}} face={{eye: 'open', brow: 8, mouth: f > cT ? 'tight' : 'n'}} seed={11} />
			</Layer>
			<Card x={260} y={330} text="2024" p={k(f, [0, 10], [0.3, 1])} size={70} />
		</Stage>
	);
};

// Shared tournament table scene (H02, H05): Nakamura (white, left) vs Gukesh (black, right)
const Match: React.FC<{f: number; shake?: number; press?: number; s?: number; gap?: number}> = ({f, shake = 0, press = 0, s = 1.3, gap = 0}) => {
	const top = FLOOR - TABLE * s;
	const hip = seatHip(s);
	return (
		<>
			<Hall lamps={[540]} />
			<Layer depth={1}>
				<Chair x={180 + gap} s={s} />
				<Chair x={900 - gap} s={s} facing={-1} />
				<Person x={190 + gap} y={hip} s={s} look={HK} pose={sitPose({lean: 8 + shake * 14, head: 6, armF: [62 + shake * 34, 40 - shake * 36]})} face={{eye: shake > 0.5 ? 'open' : 'down', brow: 6, mouth: shake > 0.5 ? 'smile' : 'n'}} seed={11} />
				<Person x={890 - gap} y={hip} s={s} facing={-1} look={GK} pose={sitPose({lean: 6 + shake * 14, head: 4 + Math.sin(f / 40) * 2, armF: [62 + shake * 34, 40 - shake * 36]})} face={{eye: shake > 0.5 ? 'open' : 'down', mouth: shake > 0.5 ? 'smile' : 'n'}} seed={12} />
				<Table x={540} w={520} s={s} />
				<TableSet x={540} top={top} s={1.1} moved={k(f, [30, 50], [0, 1])} />
				<ChessClock x={700} y={top - 92} s={0.9} press={press} flagL={f / 300} flagR={0.2 + f / 500} />
				<Flag x={330} y={top} kind="usa" s={0.8} />
				<Flag x={740} y={top} kind="ind" s={0.8} />
				<Plate x={400} y={top + 75 * s} text="NAKAMURA" />
				<Plate x={680} y={top + 75 * s} text="GUKESH" />
			</Layer>
		</>
	);
};

// H02 — last round of the Candidates, Gukesh across the board
export const H02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cG = cue('H02', 'gukesh');
	const cam = useCam([[0, -260, 160, 1.45], [cG - 10, -200, 160, 1.45], [cG + 14, 240, 140, 1.45], [d, 260, 120, 1.4]]);
	return (
		<Stage cam={cam}>
			<Match f={f} />
			<Audience y={1820} />
			<Card x={540} y={260} text="ÚLTIMA RONDA" p={k(f, [6, 18], [0, 1])} size={46} />
		</Stage>
	);
};

// H03 — a win would leave him first on his own: a dashed "what if" Nakamura on the top step
export const H03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const s = 1.35;
	const ghost = k(f, [10, 30], [0, 1]);
	const cam = useCam([[0, 0, 120, 1.05], [d, 0, -60, 1.18]]);
	return (
		<Stage cam={cam}>
			<Hall lamps={[540]} banner={false} wall="#1a2a70" />
			<Layer depth={1}>
				<Podium x={250} w={250} h={240} n="2" color="#b9c2d6" />
				<Podium x={540} w={280} h={380} n="1" />
				<Podium x={830} w={250} h={170} n="3" color="#c98a5a" />
				{/* the hypothetical: a translucent paper silhouette */}
				<g opacity={0.45 * ghost}>
					<Person x={530} y={FLOOR - 380 - 22 - LEG * s + (1 - ghost) * 40} s={s} look={{...HK, top: '#8fa6ff', topDark: '#7088e6', legs: '#8fa6ff', hair: '#6f86e6', skin: '#b9c8ff', shoes: '#6f86e6', shirt: '#dfe6ff'}} pose={{...idle(f, 3), armF: [150, 20]}} seed={13} />
				</g>
				<Person x={110} y={FLOOR - LEG * s} s={s} look={HK} pose={{...idle(f, 1), head: -22}} face={{eye: 'open', brow: 10}} seed={11} />
			</Layer>
			<Audience y={1830} seed={4} />
		</Stage>
	);
};

// H04 — Gukesh gives nothing: black pawn wall; the white knight finds no way in
export const H04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const {P, scale} = boardMap(540, 1260, 980, 520, 0.68);
	const cam = useCam([[0, 0, 0, 1.08], [d, 0, 40, 1.18]]);
	// knight tries two squares and bounces back each time
	const tryA = k(f, [8, 22], [0, 1]) - k(f, [26, 38], [0, 1]);
	const tryB = k(f, [40, 54], [0, 1]) - k(f, [58, 68], [0, 1]);
	const kn = P(3.5 + tryA * 1 - tryB * 1, 2.5 + (tryA + tryB) * 2);
	const hop = Math.sin(Math.max(tryA, tryB) * Math.PI) * 50;
	const wall = [1, 2, 3, 4, 5, 6];
	return (
		<Stage cam={cam}>
			<Layer depth={0.5} shadow={false}>
				<rect x={-500} y={-500} width={2100} height={3000} fill="#16245e" />
				<Glow x={540} y={380} r={700} color="#ffe2a0" o={0.25} />
			</Layer>
			<Layer depth={0.8}>
				{/* Gukesh behind the board, calm */}
				<Person x={600} y={1010} s={2.1} facing={-1} look={GK} pose={{lean: 14, head: 10, armF: [40, 70], armB: [34, 76], legF: [86, 88], legB: [80, 84]}} face={{eye: 'down', mouth: 'n', brow: 4}} seed={12} />
			</Layer>
			<Layer depth={1}>
				<Cut pts={[[-500, 1050], [1600, 1050], [1600, 2600], [-500, 2600]]} fill="#6b4328" seed={5300} />
				<Board cx={540} cy={1260} w={980} depth={520} persp={0.68} seed={5310} />
				{wall.map((c, i) => {
					const p = P(c + 0.5, 4.5 + (i % 2) * 0.6);
					return <Piece key={i} kind="P" x={p[0]} y={p[1]} h={110 * scale(4.5)} white={false} seed={5320 + i} />;
				})}
				{[1.5, 6.5].map((c, i) => {
					const p = P(c, 6.5);
					return <Piece key={i} kind={i ? 'R' : 'B'} x={p[0]} y={p[1]} h={130 * scale(6.5)} white={false} seed={5330 + i} />;
				})}
				{tryA > 0.6 && <Cut pts={ngon(kn[0], kn[1] - 120, 34, 34, 4, 1, 0, Math.PI / 4)} fill="#d8323a" edge={2} seed={5340} />}
				{tryB > 0.6 && <Cut pts={ngon(kn[0], kn[1] - 120, 34, 34, 4, 2, 0, Math.PI / 4)} fill="#d8323a" edge={2} seed={5341} />}
				<Piece kind="N" x={kn[0]} y={kn[1] - hop} h={150} white seed={5350} />
				<Piece kind="P" x={P(2.5, 1.5)[0]} y={P(2.5, 1.5)[1]} h={120} white seed={5351} />
				<Piece kind="P" x={P(5.5, 1.5)[0]} y={P(5.5, 1.5)[1]} h={120} white seed={5352} />
			</Layer>
		</Stage>
	);
};

// H05 — the game ends in a draw: handshake over the board
export const H05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const sh = k(f, [8, 26], [0, 1]);
	const cam = useCam([[0, 0, 140, 1.5], [d, 0, 120, 1.62]]);
	return (
		<Stage cam={cam}>
			<Match f={f} shake={sh} press={f > 6 ? 1 : 0} gap={70} />
			<Card x={540} y={560} text="½ – ½" p={k(f, [30, 42], [0, 1])} size={64} r={2} />
		</Stage>
	);
};

// Confetti falling (deterministic)
export const Confetti: React.FC<{n?: number; from?: number; seed?: number}> = ({n = 60, from = 0, seed = 0}) => {
	const f = useCurrentFrame() - from;
	if (f < 0) return null;
	return (
		<>
			{Array.from({length: n}, (_, i) => (
				<g key={i} transform={`translate(${(rnd(seed, i, 1) * 0.5 + 0.5) * 1300 - 110 + Math.sin(f / 10 + i) * 20} ${-100 + ((f * (5 + (i % 4)) + i * 47) % 2100)}) rotate(${f * 6 + i * 33})`}>
					<Cut pts={rect(-9, -5, 18, 10, i, 1)} fill={[GOLD, '#e23c4a', '#5fd3ff', '#5bd67a', '#ffffff'][i % 5]} edge={0} seed={seed + i} boil={0.3} />
				</g>
			))}
		</>
	);
};

// H06 — Gukesh wins the tournament, the youngest challenger ever
export const H06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cY = cue('H06', 'el aspirante');
	const lift = k(f, [10, 30], [0, 1]);
	const s = 1.6;
	const cam = useCam([[0, 0, 60, 1.0], [d, 0, -40, 1.25]]);
	return (
		<Stage cam={cam}>
			<Hall lamps={[540]} />
			<Layer depth={1}>
				<Cut pts={rect(140, FLOOR - 60, 800, 60, 1)} fill="#3a1820" seed={5400} />
				<Person x={540} y={FLOOR - 60 - LEG * s} s={s} look={GK} pose={{...idle(f, 2), armF: [30 + lift * 140, 20], armB: [10 + lift * 120, 30]}} face={{eye: 'open', mouth: 'smile'}} seed={12} prop={(h) => <Trophy x={h[0]} y={h[1] + 30} s={0.5 + lift * 0.1} />} />
				<Confetti from={8} seed={60} />
			</Layer>
			<Audience y={1800} seed={2} />
			<g>
				<Crown x={250} y={640} s={0.5 * k(f, [cY - 6, cY + 8], [0, 1])} glow={k(f, [cY, cY + 10], [0, 0.8])} />
				<Card x={250} y={720} text="EL MÁS JOVEN" p={k(f, [cY, cY + 12], [0, 1])} size={44} />
			</g>
		</Stage>
	);
};

// H07 — Nakamura second, half a point behind
export const H07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cH = cue('H07', 'medio punto');
	const g1 = k(f, [4, 30], [0, 1]);
	const g2 = k(f, [14, 40], [0, 1]);
	const cam = useCam([[0, 0, 40, 1.02], [d, 40, 0, 1.12]]);
	const s = 1.3;
	const L1 = 560;
	const L2 = 500;
	return (
		<Stage cam={cam}>
			<Hall lamps={[300]} banner={false} />
			<Layer depth={0.9}>
				{/* standings board */}
				<Cut pts={rect(90, 380, 900, 520, 1)} fill="#2b1d17" seed={5500} />
				<Cut pts={rect(110, 400, 860, 480, 2)} fill="#3a2a22" seed={5501} />
				{[0, 1].map((i) => (
					<g key={i}>
						<Label x={160} y={540 + i * 180} text={`${i + 1}`} size={80} font={SERIF} weight={700} color={GOLD} />
						<Cut pts={rect(220, 470 + i * 180, (i ? L2 * g2 : L1 * g1) + 20, 100, i + 4)} fill={i ? '#f4ecd8' : GOLD} seed={5510 + i} />
						<Label x={250} y={538 + i * 180} text={i ? 'NAKAMURA' : 'GUKESH'} size={48} font={SANS} weight={700} color="#2b1d12" anchor="start" o={i ? g2 : g1} />
					</g>
				))}
				{/* the half-point gap */}
				<g opacity={k(f, [cH - 4, cH + 8], [0, 1])}>
					<Cut pts={strip([240 + L2, 650 + 25], [240 + L2, 650 + 40], 4)} fill="#e23c4a" edge={0} seed={5520} />
					<Cut pts={rect(240 + L2, 560, L1 - L2, 6, 1, 0.5)} fill="#e23c4a" edge={0} seed={5521} />
					<Cut pts={rect(240 + L2 - 2, 560, 6, 120, 2, 0.5)} fill="#e23c4a" edge={0} seed={5522} />
					<Cut pts={rect(240 + L1 - 2, 520, 6, 46, 3, 0.5)} fill="#e23c4a" edge={0} seed={5523} />
					<Card x={260 + L2 + (L1 - L2) / 2 + 60} y={760} text="½" size={60} r={4} />
				</g>
			</Layer>
			<Layer depth={1}>
				<Person x={260} y={FLOOR - LEG * s} s={s} look={HK} pose={{...idle(f, 1), head: -16, armF: [20, 60]}} face={{eye: 'open', brow: -6, mouth: 'sad'}} seed={11} />
			</Layer>
			<Audience y={1840} seed={7} />
		</Stage>
	);
};

// H08 — not the first time one step short: back on the stairs, the crown just above
export const H08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const s = 1.25;
	const x0 = 60;
	const sw = 180;
	const sh = 120;
	const top = stepTop(x0, 4, sw, sh);
	const st = stepTop(x0, 3, sw, sh);
	const reach = k(f, [20, 60], [0, 1]);
	const cam = useCam([[0, 260, -260, 1.7], [d, 220, -300, 1.85]]);
	return (
		<Stage cam={cam}>
			<SpaceBg seed={1} />
			<Layer depth={1}>
				<Stairs x0={x0} n={5} sw={sw} sh={sh} />
				<Cut pts={rect(top[0] - 60, top[1] - 34, 120, 34, 7)} fill="#6f2030" seed={5204} />
				<Crown x={top[0]} y={top[1] - 34} s={0.75 + 0.05 * Math.sin(f / 12)} glow={0.6} />
				<Person x={st[0] - 30} y={st[1] - LEG * s} s={s} look={HK} pose={{...idle(f, 1), lean: 6 * reach, head: -20, armF: [40 + reach * 70, 10]}} face={{eye: 'open', brow: -8, mouth: 'tight'}} seed={11} />
			</Layer>
		</Stage>
	);
};

// Ranking mountain (H09, H10): 2.5D paper peak with a zig-zag path; returns path points.
const PATH: Pt[] = [[540, 1700], [260, 1450], [760, 1180], [360, 920], [690, 660], [470, 470], [540, 330]];
export const pathAt = (t: number): Pt => {
	const n = PATH.length - 1;
	const u = Math.max(0, Math.min(0.9999, t)) * n;
	const i = Math.floor(u);
	const fr = u - i;
	return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * fr, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * fr];
};
const T2 = 0.93; // path position of the #2 flag
const Mountain: React.FC<{carlsen: number; nakT: number; walking: boolean}> = ({carlsen, nakT, walking}) => {
	const f = useCurrentFrame();
	const n = pathAt(nakT);
	const w = walk(f / 18, walking ? 0.8 : 0);
	const p2 = pathAt(T2);
	return (
		<>
			<SpaceBg seed={3} />
			<Layer depth={0.45} shadow={false}>
				<Cut pts={[[-300, 1500], [80, 900], [300, 1200], [480, 1050], [900, 1400], [1400, 1500]]} fill="#1b2a7a" seed={5600} />
			</Layer>
			<Layer depth={1}>
				{/* peak: lit face, shaded face, snow */}
				<Cut pts={[[-200, 1950], [540, 250], [1300, 1950]]} fill="#2f8a5a" seed={5610} />
				<Cut pts={[[540, 250], [1300, 1950], [700, 1950], [640, 1000]]} fill="#246b47" edge={0} seed={5611} />
				<Cut pts={[[540, 250], [460, 430], [510, 410], [560, 450], [610, 420], [640, 470]]} fill="#f4f0e6" seed={5612} />
				<polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke="#f2d9a0" strokeWidth={26} strokeLinejoin="miter" />
				<polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke="#c9a96a" strokeWidth={8} strokeDasharray="22 16" />
				{[[120, 1650], [920, 1500], [200, 1250], [880, 1100]].map(([x, y], i) => (
					<Cut key={i} pts={[[x, y - 160], [x + 60, y], [x - 60, y]]} fill="#1e5a3a" seed={5620 + i} />
				))}
				{/* flags: #1 summit, #2 just below */}
				<Cut pts={strip([548, 330], [548, 190], 6)} fill="#e9dcc0" edge={1.5} seed={5630} />
				<Cut pts={[[551, 190], [640, 212], [551, 236]]} fill={GOLD} seed={5631} />
				<Label x={585} y={226} text="1" size={30} font={SANS} weight={700} color="#4a2a12" />
				<Cut pts={strip([p2[0] + 40, p2[1]], [p2[0] + 40, p2[1] - 130], 6)} fill="#e9dcc0" edge={1.5} seed={5632} />
				<Cut pts={[[p2[0] + 43, p2[1] - 130], [p2[0] + 125, p2[1] - 110], [p2[0] + 43, p2[1] - 88]]} fill="#c8d2e8" seed={5633} />
				<Label x={p2[0] + 76} y={p2[1] - 98} text="2" size={30} font={SANS} weight={700} color="#2a2f4a" />
				{carlsen > 0 && (
					<g opacity={carlsen}>
						<Person x={520} y={330 - LEG * 0.7 - (1 - carlsen) * 30} s={0.7} facing={-1} look={MC} pose={idle(f, 5)} face={{eye: 'open', mouth: 'n'}} seed={14} />
					</g>
				)}
				<Person x={n[0]} y={n[1] - LEG * 0.7 + w.bob * 0.7} s={0.7} facing={1} look={HK} pose={walking ? w.pose : {...idle(f, 1), head: -16}} face={{eye: 'open', brow: 6}} seed={11} />
			</Layer>
		</>
	);
};

// H09 — 2015: world number two, only behind Magnus Carlsen
export const H09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cM = cue('H09', 'magnus');
	const t = k(f, [0, 110], [0.78, T2]);
	const cam = useCam([[0, 0, 150, 1.0], [70, 0, -330, 1.35], [d, 0, -360, 1.4]]);
	return (
		<Stage cam={cam}>
			<Mountain carlsen={k(f, [cM - 4, cM + 10], [0, 1])} nakT={t} walking={f < 110} />
			<Card x={200} y={240} text="2015" p={k(f, [0, 10], [0.3, 1])} size={64} />
		</Stage>
	);
};

// H10 — 2023: back to number two for the first time since then (dip, then climb back)
export const H10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c23 = cue('H10', 'volvió');
	const t = f < c23 - 10 ? k(f, [0, c23 - 10], [T2, 0.62]) : k(f, [c23 - 10, d - 30], [0.62, T2]);
	const year = Math.round(k(f, [0, c23], [2015, 2023], (x) => x));
	const cam = useCam([[0, 0, -260, 1.25], [50, 0, -80, 1.05], [d, 0, -300, 1.3]]);
	return (
		<Stage cam={cam}>
			<Mountain carlsen={1} nakT={t} walking={f < d - 30} />
			<Card x={200} y={240} text={`${year}`} size={64} />
		</Stage>
	);
};

// H11 — in other formats the hierarchy changed: the two podiums swap heights
export const H11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const sw = k(f, [24, 60], [0, 1]);
	const s = 1.15;
	const hC = 360 - sw * 200;
	const hN = 160 + sw * 200;
	const cam = useCam([[0, 0, 80, 1.05], [d, 0, 0, 1.12]]);
	return (
		<Stage cam={cam}>
			<SpaceBg seed={5} tint="#101a66" />
			<Layer depth={1}>
				<Cut pts={[[-400, FLOOR], [1500, FLOOR], [1500, 2400], [-400, 2400]]} fill="#141c6e" seed={5700} />
				<Podium x={300} w={300} h={hC} n=" " color="#c8d2e8" />
				<Podium x={780} w={300} h={hN} n=" " color={GOLD} />
				<Person x={300} y={FLOOR - hC - 22 - LEG * s} s={s} facing={1} look={MC} pose={idle(f, 5)} face={{eye: 'open', mouth: sw > 0.5 ? 'tight' : 'n'}} seed={14} />
				<Person x={780} y={FLOOR - hN - 22 - LEG * s} s={s} facing={-1} look={HK} pose={{...idle(f, 1), armF: [sw * 150, 20]}} face={{eye: 'open', mouth: sw > 0.5 ? 'smile' : 'n'}} seed={11} />
				{/* clock face whose hands start racing (faster formats) */}
				<g transform="translate(540 360)">
					<Cut pts={ngon(0, 0, 110, 110, 14, 1)} fill="#f4ecd8" seed={5710} />
					<Cut pts={ngon(0, 0, 110, 110, 14, 1).map(([x, y]) => [x * 0.86, y * 0.86] as Pt)} fill="#fffaf0" edge={0} seed={5711} />
					<Cut pts={strip([0, 0], [Math.sin(f * (0.02 + sw * 0.4)) * 80, -Math.cos(f * (0.02 + sw * 0.4)) * 80], 8, 4)} fill="#c33a2e" edge={0} seed={5712} />
					<Cut pts={strip([0, 0], [Math.sin(f * (0.002 + sw * 0.05)) * 55, -Math.cos(f * (0.002 + sw * 0.05)) * 55], 10, 6)} fill="#2a2420" edge={0} seed={5713} />
					<Cut pts={rect(-20, -150, 40, 30, 2)} fill="#c33a2e" seed={5714} />
				</g>
			</Layer>
		</Stage>
	);
};

