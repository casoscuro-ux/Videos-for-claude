import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cone, Cut, Glow, k, Label, Layer, ngon, Pt, rect, Stage, strip, useCam} from '../kit/paper';
import {LEG, Look, LOOKS, Person} from '../kit/Person';
import {idle, walk} from '../kit/motion';
import {Board, boardMap, Piece, PieceKind} from '../kit/chess';
import {Audience, Card, Chair, Flag, FLOOR, GOLD, Hall, MAROON, Podium, SpaceBg, Table, TABLE, Trophy} from '../sets';
import {SANS, SERIF} from '../kit/fonts';
import {cue} from '../timeline';
import {Confetti, S, seatHip, sitPose} from './A';

const HK = LOOKS.hikaru;
const MC = LOOKS.carlsen;

// Home streaming room: player seated facing right at a desk with monitor (its glow lives with it), mic, LED strip.
const StreamRoom: React.FC<{look: Look; floor?: number; wall?: string; led?: string; slap?: number; nod?: number; talk?: boolean; screen?: React.ReactNode; seed?: number; face?: object}> = ({look, floor = FLOOR, wall = '#1d2470', led = '#b45cff', slap = 0, nod = 0, talk, screen, seed = 11, face}) => {
	const s = 1.3;
	const top = floor - 250;
	return (
		<>
			<Layer depth={0.7} shadow={false}>
				<rect x={-600} y={-1200} width={2300} height={floor + 1200} fill={wall} />
				<Cut pts={rect(-400, floor - 900, 1900, 10, 1, 1)} fill={led} edge={0} seed={6000} />
				<Glow x={540} y={floor - 895} r={500} color={led} o={0.35} />
				{/* shelf with books and a small trophy */}
				<Cut pts={rect(40, floor - 640, 320, 16, 2)} fill="#5a3a24" seed={6001} />
				{['#e23c4a', '#5fd3ff', GOLD, '#5bd67a', '#f4ecd8'].map((c, i) => (
					<Cut key={i} pts={rect(60 + i * 34, floor - 760 + (i % 2) * 14, 28, 120 - (i % 2) * 14, i)} fill={c} seed={6002 + i} />
				))}
				<Trophy x={300} y={floor - 640} s={0.45} />
				<Cut pts={rect(-400, floor - 10, 1900, 700, 3)} fill="#2a2030" seed={6010} />
			</Layer>
			<Layer depth={1}>
				<Chair x={180} floor={floor} s={s} color="#2a2a33" />
				<Person x={190} y={seatHip(s, floor)} s={s} look={look} pose={sitPose({lean: 10 + nod * 3, head: 4 + nod * 10, armF: [68 - slap * 20, 30 + slap * 30]})} face={{talk, eye: 'open', ...face}} seed={seed} />
				{/* desk */}
				<Cut pts={rect(330, top, 700, 26, 4)} fill="#3a2c26" seed={6020} />
				<Cut pts={rect(980, top + 26, 26, 224, 5)} fill="#2a201c" seed={6021} />
				<Cut pts={rect(360, top + 26, 26, 224, 6)} fill="#2a201c" seed={6022} />
				{/* monitor + its light */}
				<g>
					<Cut pts={rect(740, top - 40, 20, 40, 7)} fill="#1c1c22" seed={6030} />
					<Cut pts={rect(690, top - 6, 120, 10, 8)} fill="#1c1c22" seed={6031} />
					<Cut pts={rect(600, top - 330, 300, 290, 9)} fill="#14141a" seed={6032} />
					<Cut pts={rect(616, top - 314, 268, 250, 10, 1)} fill="#cfe8ff" edge={0} seed={6033} />
					<g>{screen}</g>
					<Cone apex={[610, top - 190]} base={[[300, top - 420], [300, top + 120]]} color="#bfe0ff" o={0.22} />
					<Glow x={700} y={top - 190} r={340} color="#bfe0ff" o={0.3} />
				</g>
				{/* mic on an arm */}
				<Cut pts={strip([560, top], [560, top - 180], 8)} fill="#2a2a30" edge={1.5} seed={6040} />
				<Cut pts={strip([560, top - 180], [420, top - 260], 8)} fill="#2a2a30" edge={1.5} seed={6041} />
				<Cut pts={ngon(410, top - 262, 22, 34, 9, 1)} fill="#121216" seed={6042} />
				{/* blitz clock under the slapping hand */}
				<g transform={`translate(470 ${top})`}>
					<Cut pts={[[-50, 0], [50, 0], [44, -46], [-44, -46]]} fill="#6b4328" seed={6050} />
					<Cut pts={rect(-36, -58 + (slap > 0.6 ? 6 : 0), 26, 12, 1)} fill="#c33a2e" seed={6051} />
					<Cut pts={rect(10, -58, 26, 12, 2)} fill="#c33a2e" seed={6052} />
				</g>
				<Cut pts={rect(840, top - 20, 120, 20, 11)} fill="#24242c" seed={6060} />
			</Layer>
		</>
	);
};

// Mini chess position shown on a monitor (top-down)
const ScreenBoard: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
	<g>
		{Array.from({length: 64}, (_, i) => ((i + Math.floor(i / 8)) % 2 ? <rect key={i} x={x + (i % 8) * (w / 8)} y={y + Math.floor(i / 8) * (w / 8)} width={w / 8} height={w / 8} fill="#6c8ebf" /> : null))}
		<rect x={x} y={y} width={w} height={w} fill="none" stroke="#2a3b5a" strokeWidth={3} />
	</g>
);

// Lightning bolt icon
const Bolt: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Cut pts={[[10, -90], [-40, 10], [0, 10], [-14, 90], [44, -16], [4, -16]]} fill={GOLD} seed={6100} />
	</g>
);

const Medal: React.FC<{x: number; y: number; n: string; p: number; color: string}> = ({x, y, n, p, color}) => (
	<g transform={`translate(${x} ${y}) scale(${p})`} opacity={p}>
		<Cut pts={[[-30, -110], [-6, -40], [6, -40], [30, -110], [12, -110], [0, -70], [-12, -110]]} fill="#e23c4a" seed={6110 + n.charCodeAt(0)} />
		<Cut pts={ngon(0, 0, 54, 54, 12, n.charCodeAt(0))} fill={color} seed={6120 + n.charCodeAt(0)} />
		<Label x={0} y={22} text={n} size={64} font={SERIF} weight={700} color="#4a2a12" />
	</g>
);

// Thought bubble (stacked paper ovals)
const Bubble: React.FC<{x: number; y: number; w: number; h: number; p: number; tail: Pt}> = ({x, y, w, h, p, tail}) => (
	<g opacity={p} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * p}) translate(${-x} ${-y})`}>
		<Cut pts={ngon(tail[0], tail[1], 14, 12, 9, 1)} fill="#f8f2e2" seed={6130} />
		<Cut pts={ngon((tail[0] + x) / 2, (tail[1] + y + h / 2) / 2, 24, 20, 9, 2)} fill="#f8f2e2" seed={6131} />
		<Cut pts={ngon(x, y, w / 2, h / 2, 16, 3)} fill="#f8f2e2" seed={6132} />
	</g>
);

// H12 — 2020: in blitz, maybe the best or second best ever
export const H12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cB = cue('H12', 'blitz');
	const c1 = cue('H12', 'el mejor');
	const c2 = cue('H12', 'el segundo');
	const slap = f > cB - 6 ? Math.max(0, Math.sin(f / 2.2)) : 0;
	const cam = useCam([[0, 120, 200, 1.35], [c1 - 10, 60, 40, 1.15], [d, 40, 0, 1.12]]);
	return (
		<Stage cam={cam}>
			<StreamRoom look={HK} slap={slap} talk={f < cB + 20} screen={<ScreenBoard x={650} y={FLOOR - 250 - 300} w={200} />} />
			<Bubble x={540} y={520} w={600} h={300} p={k(f, [c1 - 10, c1 + 4], [0, 1])} tail={[300, 820]} />
			<Medal x={420} y={540} n="1" p={k(f, [c1, c1 + 10], [0, 1])} color={GOLD} />
			<Label x={540} y={560} text="o" size={60} font={SERIF} color="#4a2a12" o={k(f, [c2 - 4, c2 + 4], [0, 1])} />
			<Medal x={660} y={540} n="2" p={k(f, [c2, c2 + 10], [0, 1])} color="#c8d2e8" />
			<g opacity={k(f, [cB - 4, cB + 6], [0, 1])}>
				<Bolt x={880} y={300} s={0.9 + 0.08 * Math.sin(f / 3)} />
				<Card x={880} y={430} text="BLITZ" size={40} r={4} />
			</g>
			<Card x={200} y={240} text="2020" p={k(f, [0, 10], [0.3, 1])} size={64} />
		</Stage>
	);
};

// H13 — 2022: beats Carlsen in the Speed Chess Championship final, 14,5–13,5 (online: split screen)
export const H13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cS = cue('H13', 'por 14');
	const p = k(f, [20, cS], [0, 1], (x) => x);
	// both scores climb game by game, ending 14,5 – 13,5
	const nak = Math.floor(p * 29) / 2;
	const mag = Math.min(13.5, Math.floor(p * 27) / 2);
	const fmt = (v: number) => (v % 1 ? `${Math.floor(v)},5` : `${v}`);
	const camT = useCam([[0, 60, 470, 1.15], [d, 30, 440, 1.2]]);
	const camB = useCam([[0, 60, -420, 1.15], [d, 90, -450, 1.2]]);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{clipPath: 'inset(0 0 50% 0)'}}>
				<Stage cam={camT}>
					<StreamRoom look={HK} slap={Math.max(0, Math.sin(f / 2.5))} screen={<ScreenBoard x={650} y={FLOOR - 550} w={200} />} />
				</Stage>
			</AbsoluteFill>
			<AbsoluteFill style={{clipPath: 'inset(50% 0 0 0)'}}>
				<Stage cam={camB}>
					<StreamRoom look={MC} wall="#203a6a" led="#43d6c2" slap={Math.max(0, Math.sin(f / 2.5 + 1.3))} seed={14} screen={<ScreenBoard x={650} y={FLOOR - 550} w={200} />} />
				</Stage>
			</AbsoluteFill>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<Cut pts={rect(-10, 930, 1100, 60, 1, 1)} fill="#0c1356" seed={6200} />
				<Cut pts={rect(300, 880, 480, 160, 2)} fill="#16205e" seed={6201} />
				<Label x={420} y={995} text={fmt(nak)} size={84} font={SANS} weight={700} color={GOLD} />
				<Label x={540} y={990} text="–" size={70} font={SANS} weight={700} color="#f4ecd8" />
				<Label x={660} y={995} text={fmt(mag)} size={84} font={SANS} weight={700} color="#c8d2e8" />
				<Label x={150} y={900} text="NAKAMURA" size={34} font={SANS} weight={700} color="#f4ecd8" />
				<Label x={930} y={1080} text="CARLSEN" size={34} font={SANS} weight={700} color="#f4ecd8" />
				<Card x={170} y={110} text="2022" p={k(f, [0, 10], [0.3, 1])} size={56} />
			</svg>
		</AbsoluteFill>
	);
};

// H14 — that October, world champion of… (Fischer Random: the back ranks shuffle)
export const H14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const {P, scale} = boardMap(540, 1180, 920, 560, 0.7);
	const order: PieceKind[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
	const perm = [3, 6, 0, 7, 1, 4, 2, 5]; // a shuffled Chess960-style back rank (bishops on opposite colours, king between rooks)
	const t = k(f, [14, 50], [0, 1]);
	const cam = useCam([[0, 0, 80, 1.0], [d, 0, 120, 1.1]]);
	const rank = (row: number, white: boolean) =>
		order.map((p, i) => {
			const a = P(i + 0.5, row + 0.5);
			const b = P(perm[i] + 0.5, row + 0.5);
			const x = a[0] + (b[0] - a[0]) * t;
			const y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * (80 + (i % 3) * 30);
			return <Piece key={`${row}${i}`} kind={p} x={x} y={y} h={150 * scale(row + 0.5)} white={white} seed={6300 + row * 10 + i} />;
		});
	return (
		<Stage cam={cam}>
			<SpaceBg seed={7} />
			<Layer depth={1}>
				<Cut pts={[[-500, 920], [1600, 920], [1600, 2600], [-500, 2600]]} fill="#5a3a24" seed={6310} />
				<Board cx={540} cy={1180} w={920} depth={560} persp={0.7} seed={6320} />
				{rank(7, false)}
				{Array.from({length: 8}, (_, i) => {
					const p = P(i + 0.5, 6.5);
					return <Piece key={`bp${i}`} kind="P" x={p[0]} y={p[1]} h={110 * scale(6.5)} white={false} seed={6340 + i} />;
				})}
				{Array.from({length: 8}, (_, i) => {
					const p = P(i + 0.5, 1.5);
					return <Piece key={`wp${i}`} kind="P" x={p[0]} y={p[1]} h={110 * scale(1.5)} white seed={6350 + i} />;
				})}
				{rank(0, true)}
			</Layer>
			<Card x={540} y={300} text="OCTUBRE" p={k(f, [0, 10], [0.3, 1])} size={60} />
		</Stage>
	);
};

// H15 — Fischer Random world champion, ahead of Carlsen (runner-up left unnamed)
export const H15: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const s = 1.05;
	const lift = k(f, [8, 26], [0, 1]);
	const cam = useCam([[0, 0, -40, 1.12], [d, 0, 40, 1.0]]);
	const anon: Look = {...LOOKS.other};
	return (
		<Stage cam={cam}>
			<Hall lamps={[540]} />
			<Layer depth={1}>
				<Podium x={230} w={260} h={250} n="2" color="#c8d2e8" />
				<Podium x={540} w={280} h={380} n="1" />
				<Podium x={850} w={260} h={170} n="3" color="#c98a5a" />
				<g opacity={0.9}>
					<Person x={230} y={FLOOR - 250 - 22 - LEG * s} s={s} look={anon} pose={idle(f, 4)} face={{eye: 'open'}} seed={15} />
				</g>
				<Person x={540} y={FLOOR - 380 - 22 - LEG * s} s={s} look={HK} pose={{...idle(f, 1), armF: [40 + lift * 120, 20]}} face={{eye: 'open', mouth: 'smile'}} seed={11} prop={(h) => <Trophy x={h[0]} y={h[1] + 30} s={0.45} />} />
				<Person x={850} y={FLOOR - 170 - 22 - LEG * s} s={s} facing={-1} look={MC} pose={{...idle(f, 5), armF: [10, 40]}} face={{eye: 'open', mouth: 'n'}} seed={14} />
				<Confetti from={0} seed={80} n={40} />
			</Layer>
			<Audience y={1830} seed={9} />
			<Card x={540} y={300} text="FISCHER RANDOM" p={k(f, [0, 12], [0.3, 1])} size={46} />
		</Stage>
	);
};

// Standings / seeding board on the hall wall: rows with an optional highlighted name
const ListBoard: React.FC<{x: number; y: number; rows: number; hi: number; name: string; p?: number}> = ({x, y, rows, hi, name, p = 1}) => (
	<g>
		<Cut pts={rect(x - 380, y, 760, rows * 96 + 60, 1)} fill="#2b1d17" seed={6400} />
		{Array.from({length: rows}, (_, i) => (
			<g key={i}>
				<Label x={x - 320} y={y + 90 + i * 96} text={`${i + 1}`} size={56} font={SERIF} weight={700} color={GOLD} />
				<Cut pts={rect(x - 270, y + 40 + i * 96, 610, 70, i + 2)} fill={i + 1 === hi ? (p > 0.5 ? '#f4ecd8' : '#6b5a50') : '#6b5a50'} seed={6410 + i} />
				{i + 1 === hi && <Label x={x - 240} y={y + 92 + i * 96} text={name} size={44} font={SANS} weight={700} color="#2b1d12" anchor="start" o={p} />}
			</g>
		))}
	</g>
);

// H16 — April 2026: back at the Candidates as top seed
export const H16: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cS = cue('H16', 'primer cabeza');
	const s = 1.25;
	const w = walk(f / 18);
	const x = k(f, [0, 110], [-120, 300], (q) => q);
	const walking = f < 110;
	const cam = useCam([[0, -80, 120, 1.1], [d, 40, 40, 1.15]]);
	return (
		<Stage cam={cam}>
			<Hall lamps={[200, 880]} wall="#123a5a" />
			<Layer depth={0.9}>
				<ListBoard x={600} y={420} rows={8} hi={1} name="NAKAMURA" p={k(f, [cS - 4, cS + 8], [0, 1])} />
			</Layer>
			<Layer depth={1}>
				<Person x={x} y={FLOOR - LEG * s + (walking ? w.bob : 0)} s={s} look={HK} pose={walking ? w.pose : {...idle(f, 1), head: -10}} face={{eye: 'open', mouth: 'smile', brow: 6}} seed={11} />
			</Layer>
			<Audience y={1850} seed={11} />
			<Card x={540} y={260} text="ABRIL 2026" p={k(f, [0, 10], [0.3, 1])} size={56} />
		</Stage>
	);
};

// H17 — he lost two of his first five games: five kings, two topple
export const H17: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('H17', 'dos');
	const c2 = cue('H17', 'cinco');
	const fall = [0, k(f, [c1, c1 + 10], [0, 1]), 0, k(f, [c2, c2 + 10], [0, 1]), 0];
	const s = 1.2;
	const cam = useCam([[0, 0, 60, 1.2], [d, 0, 20, 1.1]]);
	const top = FLOOR - TABLE * s;
	return (
		<Stage cam={cam}>
			<Hall lamps={[540]} banner={false} wall="#123a5a" />
			<Layer depth={0.95}>
				<Person x={540} y={FLOOR - 120 - LEG * s} s={s} facing={-1} look={HK} pose={{...idle(f, 1), lean: 10, head: 14, armF: [70, 100], armB: [60, 100]}} face={{eye: 'down', mouth: 'sad', brow: -10}} seed={11} />
			</Layer>
			<Layer depth={1}>
				<Table x={540} w={980} s={s} />
				{fall.map((t, i) => {
					const x = 160 + i * 190;
					return (
						<g key={i}>
							<Cut pts={rect(x - 70, top - 12, 140, 12, i)} fill="#8a5a3a" seed={6500 + i} />
							<Piece kind="K" x={x + t * 40} y={top - 12} h={150} white tilt={t * 88} seed={6510 + i} />
							<Label x={x} y={top + 90} text={`${i + 1}`} size={40} font={SANS} weight={700} color="#7a2433" />
						</g>
					);
				})}
			</Layer>
		</Stage>
	);
};

// H18 — finished fifth and lost the most rating points of anyone
export const H18: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cR = cue('H18', 'el participante');
	const draw = k(f, [cR, cR + 50], [0, 1]);
	const pts: Pt[] = [[150, 1150], [290, 1170], [430, 1240], [570, 1260], [710, 1340], [850, 1420]];
	const n = Math.max(2, Math.ceil(draw * pts.length));
	const vis = pts.slice(0, n);
	const cam = useCam([[0, 0, -200, 1.12], [cR, 0, 0, 1.0], [d, 0, 40, 1.04]]);
	return (
		<Stage cam={cam}>
			<Hall lamps={[300]} banner={false} wall="#123a5a" />
			<Layer depth={0.9}>
				<ListBoard x={540} y={240} rows={6} hi={5} name="NAKAMURA" p={k(f, [4, 14], [0, 1])} />
				{/* rating chart */}
				<g opacity={k(f, [cR - 6, cR + 6], [0, 1])}>
					<Cut pts={rect(100, 1020, 880, 480, 3)} fill="#f4ecd8" seed={6600} />
					{[0, 1, 2, 3].map((i) => (
						<Cut key={i} pts={rect(130, 1090 + i * 100, 820, 3, i, 0.5)} fill="#d9cfb8" edge={0} seed={6601 + i} />
					))}
					<polyline points={vis.map((p) => p.join(',')).join(' ')} fill="none" stroke="#d8323a" strokeWidth={12} strokeLinejoin="miter" />
					{draw > 0.95 && <Cut pts={[[850, 1470], [810, 1400], [890, 1400]]} fill="#d8323a" seed={6610} />}
				</g>
			</Layer>
			<Layer depth={1}>
				<Person x={940} y={FLOOR + 60 - LEG * 1.1} s={1.1} facing={-1} look={HK} pose={{...idle(f, 1), lean: 8, head: 16}} face={{eye: 'down', mouth: 'sad', brow: -10}} seed={11} />
			</Layer>
		</Stage>
	);
};

// Mini head-and-shoulders portrait in a paper frame
let pid = 0;
const Portrait: React.FC<{x: number; y: number; look: Look; s?: number; seed: number; size?: number}> = ({x, y, look, s = 1.6, seed, size = 200}) => {
	const id = `p${seed}_${(pid = (pid + 1) % 1e6)}`;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<rect x={x - size / 2} y={y - size / 2} width={size} height={size} />
				</clipPath>
			</defs>
			<Cut pts={rect(x - size / 2 - 12, y - size / 2 - 12, size + 24, size + 24, seed)} fill="#f4ecd8" seed={6700 + seed} />
			<rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill="#c8d6f0" />
			<g clipPath={`url(#${id})`}>
				<Person x={x - 20} y={y + 170 * s * 0.6 + 160} s={s} look={look} pose={{armF: [4, 6], armB: [-4, 6]}} face={{eye: 'open'}} seed={seed} />
			</g>
		</g>
	);
};

// H19 — Carlsen had called him the second-best player in the world
export const H19: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c2 = cue('H19', 'segundo');
	const s = 1.35;
	const top = FLOOR - TABLE * s;
	const cam = useCam([[0, 80, 60, 1.18], [d, 0, 0, 1.08]]);
	return (
		<Stage cam={cam}>
			<Hall lamps={[540]} banner={false} wall="#203a6a" />
			<Layer depth={1}>
				<Chair x={420} s={s} />
				<Person x={430} y={seatHip(s)} s={s} look={MC} pose={sitPose({lean: 10, armF: [70, 60]})} face={{talk: true, eye: 'open'}} seed={14} />
				<Table x={640} w={560} s={s} cloth="#1d2a6e" />
				<Cut pts={strip([620, top], [600, top - 120], 6)} fill="#2a2a30" edge={1.5} seed={6800} />
				<Cut pts={ngon(596, top - 130, 16, 22, 9, 1)} fill="#121216" seed={6801} />
				<Flag x={820} y={top} kind="nor" s={0.8} />
			</Layer>
			<Bubble x={640} y={520} w={620} h={360} p={k(f, [6, 18], [0, 1])} tail={[520, 900]} />
			<g opacity={k(f, [c2 - 8, c2 + 4], [0, 1])}>
				<Portrait x={520} y={520} look={HK} seed={11} size={190} />
				<Medal x={760} y={540} n="2" p={k(f, [c2, c2 + 10], [0, 1])} color="#c8d2e8" />
			</g>
		</Stage>
	);
};

// H20 — in May Nakamura agreed: "I think the ratings don't actually lie"
export const H20: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cQ = cue('H20', 'i think');
	const nod = f > cue('H20', 'de acuerdo') ? Math.max(0, Math.sin(f / 5)) : 0;
	const cam = useCam([[0, 0, 40, 1.12], [cQ, -170, 200, 1.4], [d, -190, 210, 1.45]]);
	const screen = (
		<g>
			<Cut pts={rect(640, FLOOR - 540, 220, 40, 1, 1)} fill={GOLD} edge={1} seed={6900} />
			<Cut pts={rect(640, FLOOR - 480, 200, 40, 2, 1)} fill={MAROON} edge={1} seed={6901} />
			<Label x={650} y={FLOOR - 510} text="1" size={30} font={SANS} weight={700} anchor="start" color="#2b1d12" />
			<Label x={650} y={FLOOR - 450} text="2" size={30} font={SANS} weight={700} anchor="start" color="#f4ecd8" />
		</g>
	);
	return (
		<Stage cam={cam}>
			<StreamRoom look={HK} nod={nod} talk={f > cQ - 4} screen={screen} face={{mouth: 'smile'}} />
			<Card x={200} y={240} text="MAYO" p={k(f, [0, 10], [0.3, 1])} size={60} />
		</Stage>
	);
};

// H21 — July list: 31 points apart, 2823 vs 2792
export const H21: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cD = cue('H21', '31');
	const cA = cue('H21', '2 823');
	const cB = cue('H21', '2 792');
	const base = 2700;
	const sc = 5; // px per rating point above base
	const vA = Math.round(k(f, [cA - 30, cA + 6], [base, 2823]));
	const vB = Math.round(k(f, [cB - 30, cB + 6], [base, 2792]));
	const grow = k(f, [10, cD - 6], [0.2, 1]);
	const hA = 2823 - base;
	const hB = 2792 - base;
	const yb = 1330;
	const cam = useCam([[0, 0, 160, 1.0], [cD, 0, -60, 1.08], [d, 0, -100, 1.16]]);
	return (
		<Stage cam={cam}>
			<SpaceBg seed={9} />
			<Layer depth={1}>
				<Cut pts={[[-400, yb], [1500, yb], [1500, 2400], [-400, 2400]]} fill="#141c6e" seed={7000} />
				<Cut pts={rect(260, yb - hA * sc * grow, 220, hA * sc * grow, 1)} fill="#c8d2e8" seed={7001} />
				<Cut pts={rect(600, yb - hB * sc * grow, 220, hB * sc * grow, 2)} fill={MAROON} seed={7002} />
				<Cut pts={rect(440, yb - hA * sc * grow + 6, 34, hA * sc * grow - 12, 3, 1)} fill="#a8b4cc" edge={0} seed={7003} />
				<Cut pts={rect(780, yb - hB * sc * grow + 6, 34, hB * sc * grow - 12, 4, 1)} fill="#5c1a26" edge={0} seed={7004} />
				<Portrait x={370} y={yb - hA * sc * grow - 140} look={MC} seed={14} size={170} />
				<Portrait x={710} y={yb - hB * sc * grow - 140} look={HK} seed={11} size={170} />
				<Label x={370} y={yb + 80} text="CARLSEN" size={40} font={SANS} weight={700} color="#f4ecd8" />
				<Label x={710} y={yb + 80} text="NAKAMURA" size={40} font={SANS} weight={700} color="#f4ecd8" />
				<Label x={370} y={yb - 40} text={`${vA}`} size={58} font={SANS} weight={700} color="#1d2a5a" o={k(f, [cA - 30, cA - 20], [0, 1])} />
				<Label x={710} y={yb - 40} text={`${vB}`} size={58} font={SANS} weight={700} color="#f4ecd8" o={k(f, [cB - 30, cB - 20], [0, 1])} />
				{/* the 31-point gap */}
				<g opacity={k(f, [cD - 4, cD + 8], [0, 1])}>
					<Cut pts={rect(480, yb - hA * sc - 3, 130, 6, 1, 0.5)} fill={GOLD} edge={0} seed={7010} />
					<Cut pts={rect(560, yb - hA * sc, 6, (hA - hB) * sc, 2, 0.5)} fill={GOLD} edge={0} seed={7011} />
					<Card x={540} y={yb - hA * sc - 330} text="31" size={64} color={GOLD} ink="#3a2210" />
				</g>
			</Layer>
			<Card x={540} y={240} text="JULIO" p={k(f, [0, 10], [0.3, 1])} size={60} />
		</Stage>
	);
};
