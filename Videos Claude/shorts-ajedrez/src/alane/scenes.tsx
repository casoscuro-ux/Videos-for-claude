// Alanecuatro: 2.5D diorama grammar (tilt-shift, practical lights that pop on, pop-up pieces, RPG box, chapter cards) in paper cut-out.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Lighting, Light} from '../kit/light';
import {Look, Mood, Pose, Toon, nz, seated, walkPose} from '../kit/toon';
import {Cloud, CityWindow, Confetti, Desk, DeskLamp, Emoji, Frame, Heart, OfficeChair, PAL, Pine, Plant, Shelf, Tree} from '../kit/world';
import {SANS} from '../kit/fonts';
import {Card, CatAvatar, Fireworks, MiniBoard, StageCurtains, StageUnder} from '../kit/sets';
import {Bolt, Mic, Monitor, Pendant, SEAT_H, START as POS0, TableBoard, TourChair} from '../kit/sets2';
import {BoardBase, HeroPiece, Pieces, START, mkBoard} from '../kit/boardkit';
import {Piece} from '../kit/chess';
import {ChkDefs, L, MatchTable, MFLOOR, Spectators, Stars} from '../kit/sets3';
import {Cat} from '../kit/cat';
import {Chapter, Count, DialogBox, HERO, HOUSES, OpenBook, Rise, Skull, Snow, SpainMap, TiltBand, TiltWorld, Town, VideoCard} from '../kit/diorama';
import {S, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_alane.json';

export const TLAL = makeTimeline(tl, words);
const cue = TLAL.cue;
type Cam = {x: number; y: number; z: number};

// Alan: generic paper streamer (no real likeness), orange hoodie
const ALAN: Look = {skin: '#efc29c', hair: '#2a1c18', style: 'swept', jacket: '#ff5a2c', shirt: '#fff4e0', pants: '#2c2f4a', shoe: '#f2efe8', sweater: true};
const BIO = 'Juego ajedrez y dicen que me van a funar';
const FANS: Look[] = [
	{skin: '#f0c8a0', hair: '#3a2418', style: 'short', jacket: '#d8413a', shirt: '#fff', pants: '#2c2a44', shoe: '#2a1d1a', sweater: true},
	{skin: '#c98b62', hair: '#1c1830', style: 'bun', jacket: '#f6b72e', shirt: '#fff', pants: '#3a3a52', shoe: '#3a1f1a', sweater: true},
	{skin: '#e8b892', hair: '#8a5a30', style: 'curly', jacket: '#2f9bd0', shirt: '#fff', pants: '#2c2a44', shoe: '#2a1d1a', sweater: true},
	{skin: '#8a5534', hair: '#1c1830', style: 'short', jacket: '#4c9a3c', shirt: '#fff', pants: '#3a3a52', shoe: '#2a1d1a', sweater: true},
	{skin: '#f3c9a0', hair: '#c98a3e', style: 'long', jacket: '#d84b8a', shirt: '#fff', pants: '#2c2a44', shoe: '#3a1f1a', sweater: true},
];

// round channel avatar: Alan from the front inside a gold ring
const AlanAvatar: React.FC<{x: number; y: number; r: number; id: string; mood?: Mood}> = ({x, y, r, id, mood = 'grin'}) => {
	const s = r / 100;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<circle cx={x} cy={y} r={r} />
				</clipPath>
			</defs>
			<circle cx={x} cy={y} r={r * 1.09} fill={PAL.gold} />
			<circle cx={x} cy={y} r={r} fill="#2f5fd0" />
			<g clipPath={`url(#${id})`}>
				<Toon x={x} ground={y + 500 * s} s={s} look={ALAN} view="front" mood={mood} seed={9} r={3} breathe={false} />
			</g>
		</g>
	);
};

// ———————————————— the streamer room (A01, A02, A13) ————————————————
const RFL = 1500;
const HIP = RFL - 166;
const LED = '#d050ff';
const Screen: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<rect width={420} height={260} fill="#141a3a" />
			<MiniBoard x={16} y={16} w={228} pieces={[{k: 'K', c: 6, r: 0, w: true}, {k: 'Q', c: 3, r: 3, w: false}, {k: 'N', c: 5, r: 2, w: true}, {k: 'K', c: 4, r: 7, w: false}, {k: 'P', c: 4, r: 3, w: true}, {k: 'R', c: 0, r: 7, w: false}]} />
			<rect x={256} y={16} width={150} height={228} fill="#22285a" />
			{Array.from({length: 7}, (_, i) => {
				const y = 40 + ((i * 34 - f * 1.4) % 238 + 238) % 238;
				return <rect key={i} x={266} y={y} width={50 + (i * 37) % 80} height={12} rx={6} fill={['#ff5a2c', '#7ad0ff', '#f6b72e', '#9af07a'][i % 4]} opacity={0.85} />;
			})}
			<rect x={266} y={22} width={46} height={16} rx={4} fill="#e8303a" />
		</>
	);
};
const Room: React.FC<{id: string; cam: Cam; on?: number; alan: React.ReactNode}> = ({id, cam, on = -99, alan}) => {
	const f = useCurrentFrame();
	// practical lights pop on one by one, with a stutter
	const sw = (t: number) => (f < t ? 0.04 : f < t + 6 ? ((f - t) % 3 ? 0.35 : 1) : 1);
	const led = sw(on);
	const lamp = sw(on + 10);
	const mon = sw(on + 20);
	const lights: Light[] = [
		{k: 'quad', pts: [[-700, 240], [1800, 240], [1800, 780], [-700, 780]], c: LED, p: 0.5 * led},
		{k: 'pt', x: 790, y: 1050, r: 440, c: '#8ac8ff', p: (0.85 + nz(f / 8, 1) * 0.1) * mon},
		{k: 'cone', x: 1110, y: 1112, dir: -38, spread: 64, len: 560, c: '#ffd080', p: 0.95 * lamp},
		{k: 'quad', pts: [[60, 380], [360, 380], [480, 1150], [60, 1150]], c: '#5a7aff', p: 0.45},
	];
	return (
		<TiltWorld
			id={id}
			cam={cam}
			bg="#140c34"
			under={
				<>
					<rect x={-700} y={-700} width={2600} height={RFL + 700} fill="#2b2d6e" />
					{Array.from({length: 28}, (_, i) => (
						<rect key={i} x={-700 + i * 96} y={-700} width={44} height={RFL + 700} fill="#30337a" />
					))}
					<rect x={-700} y={RFL - 260} width={2600} height={260} fill="#23245a" />
					<rect x={-700} y={RFL} width={2600} height={900} fill="#4a2e52" />
					{Array.from({length: 16}, (_, i) => (
						<rect key={i} x={-700 + i * 170} y={RFL} width={8} height={900} fill="#3a2244" />
					))}
					<rect x={-700} y={246} width={2600} height={12} fill={LED} opacity={0.3 + 0.7 * led} />
				</>
			}
			fg={
				<>
					<Plant x={-30} y={1830} s={1.7} seed={3} pot="#2f9bd0" />
					<Obj r={8}>
						<Piece kind="P" x={1060} y={1900} h={420} white={false} seed={4} />
					</Obj>
				</>
			}
			light={<Lighting id={id} ambient={0.42} lights={lights} />}
			vig={0.55}
		>
			{Array.from({length: 7}, (_, i) => (
				<Halo key={i} x={-300 + i * 300} y={256} r={170} c={LED} o={0.45 * led} />
			))}
			<CityWindow x={60} y={390} w={300} h={420} night seed={2} />
			<Frame x={640} y={330} w={170} h={210} c={LED} seed={3}>
				<Piece kind="N" x={725} y={520} h={170} seed={1} />
			</Frame>
			<Frame x={860} y={360} w={160} h={160} c="#2f9bd0" seed={5}>
				<g transform="translate(940 440) scale(0.8) translate(-940 -440)">
					<Skull x={940} y={436} s={0.9} seed={2} />
				</g>
			</Frame>
			<Shelf x={600} y={660} w={430} seed={4} />
			<OfficeChair x={330} y={RFL} c="#2f5fd0" />
			{alan}
			<Desk x={500} y={1250} w={620} floor={RFL} c="#6a4a9a" />
			<Monitor x={790} y={1250} w={420} h={260}>
				<g opacity={mon}>
					<Screen />
				</g>
			</Monitor>
			<Obj r={4}>
				<Cut pts={[[540, 1250], [720, 1250], [708, 1234], [552, 1234]]} fill="#1c1830" />
				<rect x={560} y={1238} width={140} height={5} fill={LED} opacity={0.9 * led} />
			</Obj>
			<Mic x={560} y={1250} to={[480, 1070]} />
			<DeskLamp x={1040} y={1250} c={PAL.gold} />
			<Halo x={1110} y={1112} r={100} c="#ffe0a0" o={0.65 * lamp} />
			<Halo x={790} y={1050} r={320} c="#7ab0ff" o={0.3 * mon} />
		</TiltWorld>
	);
};
const typing = (f: number): Pose => seated({lean: 12, armN: [74 + nz(f / 2.2, 1) * 6, 34], armF: [66 + nz(f / 2.6, 2) * 6, 44], eye: [0.7, 0.2]});

export const A01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A01', 'juego');
	const b = cue('A01', 'funar', 'end');
	const cam = useCam([[0, 30, 40, 1.0], [d, 90, 150, 1.16]]);
	const done = f > b + 4;
	return (
		<>
			<Room id="a01" cam={cam} on={2} alan={<Toon x={350} hip={HIP} look={ALAN} view="q" facing={1} seed={1} pose={done ? seated({armN: [60, 40], armF: [50, 50], eye: [-0.6, 0]}) : typing(f)} mood={done ? 'grin' : 'focus'} r={7} />} />
			<DialogBox name="ALANECUATRO" text={BIO} a={a} b={b} y={1160} />
		</>
	);
};

export const A02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -190, 120, 1.9], [d, -190, 100, 2.15]]);
	const wave = Math.sin(f / 2.6) * 18;
	return (
		<Room
			id="a02"
			cam={cam}
			alan={
				<>
					<Toon x={350} hip={HIP} look={ALAN} view={f < 5 ? 'q' : 'front'} facing={1} seed={1} pose={f < 5 ? typing(f) : seated({armN: [20, 30], armF: [150 + wave, 20], handF: 'open'})} mood="grin" talking r={7} />
					<Card x={455} y={900} w={210} h={92} size={60} text="ALAN" p={pop(f, cue('A02', 'alan'), 10)} c={PAL.gold} rot={4} />
				</>
			}
		/>
	);
};

// ———————————————— A03: the pop-up book: Spain rises, then the channel card ————————————————
export const A03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cA = cue('A03', 'abril');
	const cE = cue('A03', 'espana');
	const cC = cue('A03', 'alanecuatro');
	const cam = useCam([[0, 0, 30, 1.0], [cC, 0, 110, 1.07], [d, 0, 150, 1.13]]);
	const glow = prog(f, cE, cE + 12);
	return (
		<>
			<TiltWorld
				id="a03"
				cam={cam}
				bg="#3a1e1a"
				under={
					<>
						<rect x={-700} y={-700} width={2600} height={3600} fill="#5a2e22" />
						{Array.from({length: 14}, (_, i) => (
							<rect key={i} x={-700} y={-600 + i * 230} width={2600} height={10} fill="#4a2418" />
						))}
						<OpenBook cx={540} cy={1060} w={1000} h={1180} />
					</>
				}
				fg={
					<>
						<Obj r={6}>
							<Cut pts={strip([-80, 1900], [330, 1700], 30, 30)} fill={PAL.gold} />
							<Cut pts={[[330, 1672], [395, 1672], [338, 1728]]} fill="#f2d8b0" />
						</Obj>
						<Obj r={8}>
							<Cut pts={ngon(1040, 230, 150, 140, 16, 3)} fill="#fff4dc" />
							<Cut pts={ngon(1040, 230, 118, 108, 16, 4)} fill="#5a2a1a" />
						</Obj>
					</>
				}
				light={<Lighting id="a03" ambient={0.32} lights={[{k: 'pt', x: 380, y: 620, r: 1250, c: '#fff0c0'}]} />}
				vig={0.6}
			>
				<Rise at={4} y={1267} len={16}>
					<SpainMap cx={540} cy={900} k={70} />
				</Rise>
				<Halo x={540} y={930} r={520} c="#ffd060" o={0.45 * glow} />
				<Rise at={cE} y={900} x={540} len={12}>
					<Obj r={5}>
						<Cut pts={strip([540, 900], [540, 700], 6, 6)} fill="#3a3456" />
						<Cut pts={rect(546, 700, 120, 26, 1)} fill="#d8303a" />
						<Cut pts={rect(546, 726, 120, 30, 2)} fill="#f6c02e" />
						<Cut pts={rect(546, 756, 120, 26, 3)} fill="#d8303a" />
					</Obj>
				</Rise>
				<Rise at={12} y={790} x={960} len={12}>
					<Obj r={6}>
						<Piece kind="K" x={960} y={790} h={210} seed={2} />
					</Obj>
				</Rise>
				<Rise at={18} y={1290} x={140} len={12}>
					<Obj r={6}>
						<Piece kind="N" x={140} y={1290} h={180} white={false} seed={3} />
					</Obj>
				</Rise>
				<Rise at={cC - 3} y={1600} len={14}>
					<Obj r={8}>
						<Cut pts={rect(110, 1360, 860, 240, 4)} fill="#fff4dc" />
						<Cut pts={rect(110, 1574, 860, 26, 5)} fill="#e2d2b0" />
						<AlanAvatar x={235} y={1474} r={90} id="a03av" />
						<Label x={370} y={1494} text="ALANECUATRO" size={74} font={SANS} weight={700} color={PAL.ink} anchor="start" />
						<Label x={372} y={1548} text="CANAL" size={34} font={SANS} weight={700} color="#6a5aa8" anchor="start" spacing={6} />
						<Cut pts={rect(860, 1512, 84, 54, 6)} fill="#e8303a" edge={0} />
						<polygon points="892,1524 918,1539 892,1554" fill="#fff" />
					</Obj>
				</Rise>
			</TiltWorld>
			<Chapter text="ABRIL · 2023" at={cA - 2} />
		</>
	);
};

// ———————————————— A04: chess, humour, memes, chaos ————————————————
const B4 = mkBoard(540, 1180, 900, 620, 0.78);
export const A04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cH = cue('A04', 'humor');
	const cM = cue('A04', 'memes');
	const cK = cue('A04', 'caos');
	const amp = lerp(6, 34, prog(f, 0, cK)) + (f > cK ? 70 * Math.exp(-(f - cK) / 14) : 0);
	const ps = START.map((p, i) => ({
		...p,
		hop: Math.max(0, Math.sin(f / 4 + i * 1.7)) * amp * (0.6 + Math.abs(rnd(i, 3))),
		tilt: nz(f / 6, i) * (8 + (f > cK ? 30 : 0)),
		c: p.c + (f > cK ? nz(f / 9, i + 40) * 0.5 : 0),
	}));
	const shake = f > cK ? Math.exp(-(f - cK) / 10) * 22 : 0;
	const cam = useCam([[0, 0, 160, 1.0], [d, 0, 90, 1.12]]);
	const kp = pop(f, 4, 12);
	const kh = 470;
	return (
		<TiltWorld
			id="a04"
			cam={{x: cam.x + Math.sin(f * 1.9) * shake, y: cam.y + Math.cos(f * 2.3) * shake, z: cam.z}}
			bg="#2a1a6a"
			sky={
				<>
					<rect x={-700} y={-700} width={2600} height={3600} fill="#3a1e8a" />
					{Array.from({length: 18}, (_, i) => {
						const a = (i / 18) * Math.PI * 2 + f / 90;
						return <polygon key={i} points={`540,700 ${540 + Math.cos(a) * 2200},${700 + Math.sin(a) * 2200} ${540 + Math.cos(a + 0.17) * 2200},${700 + Math.sin(a + 0.17) * 2200}`} fill="#4a2ea8" />;
					})}
				</>
			}
			fg={
				<>
					{[0, 1, 2].map((i) => (
						<g key={i} opacity={prog(f, cH + i * 3, cH + i * 3 + 6)}>
							<Emoji x={[60, 1020, 980][i]} y={[1780, 1700, 420][i] + nz(f / 10, i) * 14} s={2.4} kind="laugh" seed={i} />
						</g>
					))}
				</>
			}
			light={<Lighting id="a04" ambient={0.25} lights={[{k: 'cone', x: 540, y: -200, dir: 0, spread: 48, len: 1900, c: '#fff0c8'}]} />}
			vig={0.55}
		>
			<BoardBase b={B4} seed={2} light="#f2e0b8" dark="#5a8a4a" />
			<Pieces b={B4} ps={ps} />
			{kp > 0.01 && (
				<g transform={`translate(540 1190) scale(${kp}) rotate(${nz(f / 7, 9) * 6}) translate(-540 -1190)`}>
					<HeroPiece k="N" x={540} y={1190} h={kh} white={false} />
					<Obj r={4}>
						<Cut pts={rect(540 - 0.06 * kh, 1190 - 0.87 * kh, 0.2 * kh, 0.1 * kh, 1)} fill="#0e0a1e" />
						<Cut pts={rect(540 + 0.16 * kh, 1190 - 0.87 * kh, 0.16 * kh, 0.1 * kh, 2)} fill="#0e0a1e" />
						<Cut pts={rect(540 - 0.12 * kh, 1190 - 0.86 * kh, 0.46 * kh, 0.025 * kh, 3)} fill="#0e0a1e" />
						<rect x={540 - 0.03 * kh} y={1190 - 0.85 * kh} width={0.06 * kh} height={0.02 * kh} fill="#ffffff" opacity={0.8} />
					</Obj>
				</g>
			)}
			{[0, 1, 2, 3].map((i) => {
				const p = pop(f, cM + i * 4, 10);
				return p > 0.01 ? <Skull key={i} x={[180, 900, 140, 930][i]} y={[620, 640, 1000, 1010][i]} s={p * 1.1} rot={nz(f / 8, i) * 14 + (i % 2 ? 12 : -12)} seed={i} /> : null;
			})}
			{f > cK && [0, 1, 2].map((i) => <Bolt key={i} x={[260, 820, 540][i]} y={[420, 460, 330][i]} s={pop(f, cK + i * 3, 8) * 1.3} rot={i * 20 - 20} c={PAL.gold} />)}
		</TiltWorld>
	);
};

// ———————————————— night town (A05, A09, A11) ————————————————
const TownWorld: React.FC<{id: string; cam: Cam; lit: number; snow?: boolean; heroGlow?: number; fireworks?: boolean; children?: React.ReactNode}> = ({id, cam, lit, snow, heroGlow, fireworks, children}) => (
	<TiltWorld
		id={id}
		cam={cam}
		bg="#0e1040"
		sky={
			<>
				<rect x={-900} y={-900} width={2900} height={3800} fill="#121652" />
				<rect x={-900} y={300} width={2900} height={500} fill="#1e2468" />
				<Stars n={70} seed={4} area={[-300, -300, 1700, 1200]} />
				<circle cx={860} cy={200} r={60} fill="#fff1c0" />
				<Halo x={860} y={200} r={200} c="#fff1c0" o={0.35} />
				{fireworks && <Fireworks x0={80} x1={1000} y0={60} y1={420} n={8} seed={3} />}
			</>
		}
		blurFar={4}
		vig={0.55}
	>
		<TiltBand id={id} y0={520} y1={860} y2={1300} y3={1720} blur={5}>
			<Town lit={lit} snow={snow} heroGlow={heroGlow} />
		</TiltBand>
		{children}
	</TiltWorld>
);
const hero = HOUSES[HERO];

export const A05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c0 = cue('A05', 'ochocientos');
	const c1 = cue('A05', 'suscriptores', 'end');
	const cam = useCam([[0, 0, -60, 1.0], [d, 0, 40, 1.12]]);
	return (
		<>
			<TownWorld id="a05" cam={cam} lit={lerp(0, 0.24, prog(f, 4, c1))} snow>
				<Count x={540} y={370} from={0} to={873000} f0={c0} f1={c1} sub="SUSCRIPTORES" p={pop(f, c0 - 4, 12)} />
			</TownWorld>
			<Chapter text="ENERO · 2024" at={cue('A05', 'enero') - 2} out={c0 - 10} />
		</>
	);
};

// ———————————————— A06: Alan vs Mittens ————————————————
export const A06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cP = cue('A06', 'partida');
	const cMi = cue('A06', 'mittens');
	const cC = cue('A06', 'chesscom');
	const cam = useCam([[0, 0, 80, 1.0], [cMi, 70, 120, 1.12], [d, 20, 150, 1.18]]);
	const seat = MFLOOR - SEAT_H - 14;
	const think = seated({lean: 14, armN: [150, -130], armF: [40, 60], handN: 'fist', eye: [0.6, 0.6]});
	const lift = f > cMi + 14 ? {i: 12, dx: prog(f, cMi + 14, cMi + 30) * 30, dy: -Math.sin(prog(f, cMi + 14, cMi + 30) * Math.PI) * 40} : undefined;
	return (
		<TiltWorld
			id="a06"
			cam={cam}
			bg="#140c34"
			under={<StageUnder floor={MFLOOR} back="#2a1f5a" />}
			fg={<Spectators y={2010} seed={5} />}
			light={
				<Lighting
					id="a06"
					ambient={0.5}
					lights={[
						{k: 'cone', x: 205, y: -60, dir: 0, spread: 24, len: 1600, c: '#ffd8a0', p: prog(f, 0, 8)},
						{k: 'cone', x: 880, y: -60, dir: 0, spread: 24, len: 1600, c: '#c8a8ff', p: prog(f, 6, 14)},
						{k: 'pt', x: 540, y: 1150, r: 380, c: '#fff0c8', p: 0.8},
					]}
				/>
			}
			vig={0.6}
		>
			<Pendant x={540} y={140} c={PAL.gold} />
			<TourChair x={195} floor={MFLOOR} facing={1} c="#2f5fd0" />
			<TourChair x={885} floor={MFLOOR} facing={-1} c="#d84b8a" />
			<Toon x={210} hip={seat} look={ALAN} view="q" facing={1} seed={1} pose={f > cMi ? think : seated({lean: 10})} mood={f > cMi + 20 ? 'tense' : 'focus'} r={7} />
			<Cat x={880} y={MFLOOR - SEAT_H} s={0.62} facing={-1} mood={f > cMi + 20 ? 'smug' : 'cute'} paw={f > cMi + 10 ? prog(f, cMi + 10, cMi + 20) * 0.7 : 0} look={[-0.6, 0.3]} seed={2} />
			<MatchTable x0={330} x1={750} top={1200} floor={MFLOOR} c="#2a4a8a" />
			<TableBoard cx={540} y={1176} w={250} pos={POS0} lift={lift} />
			<Card x={230} y={850} w={200} h={80} size={48} text="ALAN" p={pop(f, cP - 6, 10)} c={PAL.cream} rot={-3} />
			<Card x={850} y={900} w={270} h={80} size={48} text="MITTENS" p={pop(f, cMi, 10)} c={PAL.gold} rot={3} />
			<Card x={540} y={560} w={420} h={104} size={60} text="CHESS.COM" p={pop(f, cC, 10)} c={PAL.cream} ink="#2f6a2a" rot={-2} />
		</TiltWorld>
	);
};

// ———————————————— A07: the video passes a million views ————————————————
export const A07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c0 = cue('A07', 'paso');
	const cM = cue('A07', 'millon');
	const c1 = cue('A07', 'visitas', 'end');
	const shake = f > cM ? Math.exp(-(f - cM) / 9) * 16 : 0;
	const cam = useCam([[0, 0, 0, 1.0], [d, 0, 20, 1.1]]);
	return (
		<TiltWorld
			id="a07"
			cam={{x: cam.x + Math.sin(f * 2.1) * shake, y: cam.y + Math.cos(f * 1.7) * shake, z: cam.z}}
			bg="#5a1e8a"
			sky={
				<>
					<rect x={-900} y={-900} width={2900} height={3800} fill="#6a2a9a" />
					{Array.from({length: 20}, (_, i) => {
						const a = (i / 20) * Math.PI * 2 - f / 60;
						return <polygon key={i} points={`540,860 ${540 + Math.cos(a) * 2400},${860 + Math.sin(a) * 2400} ${540 + Math.cos(a + 0.16) * 2400},${860 + Math.sin(a + 0.16) * 2400}`} fill="#8a3ab8" />;
					})}
				</>
			}
			fg={
				<>
					{Array.from({length: 6}, (_, i) => (
						<Heart key={i} x={[80, 1000, 160, 960, 60, 1040][i] + nz(f / 12, i) * 30} y={2000 - ((f * (7 + i) + i * 300) % 1900)} s={2.2} seed={i} />
					))}
				</>
			}
			vig={0.5}
		>
			<g transform={`translate(540 820) scale(${pop(f, 0, 10)}) translate(-540 -820)`}>
				<VideoCard x={540} y={820} w={780} seed={3}>
					<rect width={780} height={439} fill="#2a3a8a" />
					<rect y={300} width={780} height={139} fill="#3a4aa0" />
					<AlanAvatar x={190} y={210} r={120} id="a07av" mood="tense" />
					<text x={390} y={250} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={96} fill={PAL.gold}>
						VS
					</text>
					<CatAvatar x={590} y={210} s={1.3} mood="smug" />
				</VideoCard>
			</g>
			<Count x={540} y={1320} from={0} to={1000000} f0={c0} f1={c1} sub="VISITAS" c={PAL.red} p={pop(f, c0 - 4, 10)} />
			<Confetti from={cM} n={90} seed={4} area={[0, 1080, 2000]} />
		</TiltWorld>
	);
};

// ———————————————— A08: summer, «Me están robando todos mis vídeos» ————————————————
const GR = 1180;
const THIEF: Look = {skin: '#d9a47c', hair: '#1c1830', style: 'short', jacket: '#2a2a3a', shirt: '#2a2a3a', pants: '#1e1e28', shoe: '#1a1618', sweater: true, glasses: true};
export const A08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A08', 'me');
	const b = cue('A08', 'videos', 'end');
	const cam = useCam([[0, -20, 10, 1.0], [d, 60, 40, 1.08]]);
	const wall = '#f2b48a';
	return (
		<>
			<TiltWorld
				id="a08"
				cam={cam}
				bg="#8ad0ff"
				sky={
					<>
						<rect x={-900} y={-900} width={2900} height={3800} fill="#8ad0ff" />
						<circle cx={900} cy={160} r={80} fill="#fff1a0" />
						<Halo x={900} y={160} r={260} c="#fff1a0" o={0.6} />
						<Cloud x={200} y={150} s={1} seed={2} />
						<Cloud x={640} y={250} s={0.7} seed={5} />
					</>
				}
				far={
					<>
						{Array.from({length: 7}, (_, i) => (
							<Cut key={i} pts={rect(-300 + i * 260, 520 - (i % 3) * 90, 240, 900, i)} fill={['#e8c8a8', '#d8b0c8', '#f0d8a8', '#c8d0e8'][i % 4]} />
						))}
					</>
				}
				fog="#bfe6ff"
				fogO={0.35}
				under={
					<>
						<rect x={-900} y={GR} width={2900} height={300} fill="#d8d0c4" />
						{Array.from({length: 18}, (_, i) => (
							<rect key={i} x={-900 + i * 170} y={GR} width={6} height={300} fill="#bcb2a4" />
						))}
						<rect x={-900} y={GR + 300} width={2900} height={1200} fill="#4a4a5e" />
						{Array.from({length: 10}, (_, i) => (
							<rect key={i} x={-900 + i * 320} y={GR + 520} width={160} height={18} fill="#f2efe8" />
						))}
					</>
				}
				fg={
					<>
						<Tree x={-60} y={1980} s={1.5} seed={4} />
						<Tree x={1150} y={2010} s={1.4} seed={7} />
					</>
				}
				light={<Lighting id="a08" ambient={0.08} lights={[{k: 'pt', x: 900, y: 160, r: 1800, c: '#fff4c8'}]} />}
				vig={0.3}
			>
				{/* house front */}
				<Obj r={7}>
					<Cut pts={rect(100, 300, 880, GR - 300, 1)} fill={wall} />
					<Cut pts={[[60, 310], [540, 90], [1020, 310]]} fill="#e8543a" seed={2} />
					<Cut pts={rect(170, 390, 360, 340, 3)} fill="#2a2a5a" />
					<Cut pts={rect(640, 400, 260, 240, 4)} fill="#8ac0e8" />
					<Cut pts={rect(660, 840, 180, GR - 840, 5)} fill="#7a3a2a" />
				</Obj>
				<Toon x={350} ground={1000} s={0.95} look={ALAN} view="front" seed={1} pose={f > a ? {armN: [160, 120], armF: [160, 120]} : {armN: [10, 10], armF: [-10, 10]}} mood={f > a ? 'shock' : 'calm'} r={6} />
				<Obj r={7}>
					<Cut pts={rect(150, 730, 400, 220, 6)} fill={wall} />
					<Cut pts={rect(150, 726, 400, 26, 7)} fill="#fff4dc" />
					<Cut pts={rect(160, 380, 380, 18, 8)} fill="#fff4dc" />
					<Cut pts={rect(160, 380, 18, 350, 9)} fill="#fff4dc" />
					<Cut pts={rect(522, 380, 18, 350, 10)} fill="#fff4dc" />
					<Cut pts={rect(630, 390, 280, 16, 11)} fill="#fff4dc" />
					<Cut pts={rect(630, 630, 280, 20, 12)} fill="#fff4dc" />
					<Cut pts={rect(762, 400, 14, 240, 13)} fill="#fff4dc" />
				</Obj>
				{[0, 1, 2].map((i) => {
					const t0 = a - 24 + i * 22;
					const x = lerp(1350, -420, Math.max(0, Math.min(1, (f - t0) / 95)));
					if (f < t0) return null;
					const ph = (f - t0) / 9 + i * 0.3;
					const run = walkPose(ph, 1.6, i);
					return (
						<Toon
							key={i}
							x={x}
							ground={GR + 130 + i * 40}
							s={0.78}
							look={THIEF}
							view="q"
							facing={-1}
							seed={10 + i}
							pose={{...run, lean: 14, armN: [168, 14], armF: [160, 20]}}
							mood="grin"
							holdN={<VideoCard x={0} y={-70} w={170} seed={i} />}
							r={6}
						/>
					);
				})}
			</TiltWorld>
			<Chapter text="VERANO · 2024" at={cue('A08', 'verano') - 2} out={a - 10} />
			<DialogBox name="NUEVO VÍDEO" text="«Me están robando todos mis vídeos»" a={a} b={b} y={1250} lines={1} size={44} />
		</>
	);
};

export const A09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c0 = cue('A09', 'cuatro');
	const c1 = cue('A09', 'millones', 'end');
	const cam = useCam([[0, -140, 80, 1.25], [d, 60, 60, 1.18]]);
	return (
		<>
			<TownWorld id="a09" cam={cam} lit={lerp(0.5, 0.62, prog(f, 0, d))} snow>
				<Count x={540 - 20} y={560} from={873000} to={4000000} f0={c0} f1={c1} sub="SUSCRIPTORES" p={pop(f, c0 - 4, 10)} />
			</TownWorld>
			<Chapter text="DICIEMBRE · 2024" at={cue('A09', 'diciembre') - 2} out={c0 - 8} />
		</>
	);
};

// ———————————————— A10: January 2025, people walk into the hero house ————————————————
const HG = 1400;
export const A10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c0 = cue('A10', 'setecientos');
	const c1 = cue('A10', 'mas', 'end');
	const cam = useCam([[0, 0, 40, 1.0], [d, 0, 90, 1.1]]);
	return (
		<>
			<TiltWorld
				id="a10"
				cam={cam}
				bg="#0e1040"
				sky={
					<>
						<rect x={-900} y={-900} width={2900} height={3800} fill="#121652" />
						<Stars n={60} seed={8} area={[-300, -300, 1700, 900]} />
					</>
				}
				far={
					<g transform="translate(0 -330)">
						<Town lit={0.6} snow />
					</g>
				}
				farDepth={0.6}
				fog="#2a2a7a"
				fogO={0.35}
				under={
					<>
						<Cut pts={[[-900, 1080], [2000, 1080], [2000, 2600], [-900, 2600]]} fill="#d4dcf4" edge={0} />
						<Cut pts={[[480, HG], [600, HG], [760, 2600], [320, 2600]]} fill="#b8c2e2" edge={0} />
					</>
				}
				fg={<Snow n={60} seed={4} />}
				blurFg={4}
				light={<Lighting id="a10" ambient={0.38} lights={[{k: 'pt', x: 540, y: 1250, r: 520, c: '#ffc870'}, {k: 'pt', x: 540, y: 820, r: 420, c: '#ffd890'}]} />}
				vig={0.55}
			>
				<Pine x={90} y={HG - 40} s={1.4} seed={2} snow />
				<Pine x={1000} y={HG - 30} s={1.3} seed={5} snow />
				<Obj r={8}>
					<Cut pts={rect(250, 700, 580, HG - 700, 1)} fill="#5a5a9a" />
					<Cut pts={[[200, 712], [540, 430], [880, 712]]} fill="#e8543a" seed={2} />
					<Cut pts={[[214, 700], [540, 440], [866, 700], [540, 480]]} fill="#f4f6ff" seed={3} edge={0} />
					{[[310, 780], [620, 780], [310, 1000], [620, 1000]].map(([x, y], i) => (
						<Cut key={i} pts={rect(x, y, 150, 130, 4 + i)} fill="#ffd36a" />
					))}
					<Cut pts={rect(470, 1150, 140, HG - 1150, 9)} fill="#ffc050" />
				</Obj>
				{[[385, 845], [695, 845], [385, 1065], [695, 1065], [540, 1270]].map(([x, y], i) => (
					<Halo key={i} x={x} y={y} r={170} c="#ffb84a" o={0.5} />
				))}
				{Array.from({length: 10}, (_, i) => {
					const side = i % 2 ? 1 : -1;
					const t0 = i * 11;
					const t = (f - t0) / 70;
					if (t < 0 || t > 1.12) return null;
					const x = lerp(540 + side * 760, 540, Math.min(1, t));
					const sc = t > 1 ? Math.max(0, 1 - (t - 1) / 0.12) : 1;
					return (
						<g key={i} transform={`translate(${x} ${HG + 20}) scale(${sc}) translate(${-x} ${-(HG + 20)})`}>
							<Toon x={x} ground={HG + 20} s={0.5} look={FANS[i % FANS.length]} view="q" facing={side > 0 ? -1 : 1} seed={20 + i} pose={walkPose(f / 10 + i * 0.37, 1, i)} mood="smile" r={5} />
						</g>
					);
				})}
				<Count x={540} y={330} from={0} to={700000} f0={c0} f1={c1} plus p={pop(f, c0 - 4, 10)} c={PAL.green} />
			</TiltWorld>
			<Chapter text="ENERO · 2025" at={cue('A10', 'enero') - 2} out={c0 - 8} />
		</>
	);
};

// ———————————————— A11: today, the whole town lit ————————————————
export const A11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c0 = cue('A11', 'ocho');
	const c1 = cue('A11', 'medio', 'end');
	const c2 = cue('A11', 'doce');
	const c3 = cue('A11', 'visitas', 'end');
	const hx = hero.x - 540;
	const hy = hero.y - hero.h / 2 - 960;
	const cam = useCam([[0, hx, hy, 1.6], [c0 + 6, 0, 0, 1.0], [d, 0, 20, 1.04]]);
	return (
		<>
			<TownWorld id="a11" cam={cam} lit={1} heroGlow={1.6} fireworks>
				<Count x={540} y={300} from={4700000} to={8500000} f0={c0} f1={c1} sub="SUSCRIPTORES" p={pop(f, c0 - 2, 10)} />
				<Count x={540} y={590} from={0} to={12000000000} f0={c2} f1={c3} sub="VISITAS" size={96} c={PAL.red} p={pop(f, c2 - 4, 10)} />
			</TownWorld>
			<Chapter text="HOY" at={cue('A11', 'hoy') - 2} out={c0 - 4} />
		</>
	);
};

// ———————————————— A12: "friend of Rey Enigma" ————————————————
export const A12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cR = cue('A12', 'rey');
	const cam = useCam([[0, 0, 60, 1.05], [d, 0, 30, 1.16]]);
	const sp = prog(f, 0, 6);
	return (
		<TiltWorld
			id="a12"
			cam={cam}
			bg="#140c34"
			under={<StageUnder floor={1500} back="#1d2a6a" />}
			fg={<Spectators y={2030} seed={9} />}
			light={<Lighting id="a12" ambient={0.62} lights={[{k: 'cone', x: 540, y: -100, dir: 0, spread: 34, len: 1700, c: '#fff0c8', p: sp, dust: true}]} />}
			vig={0.6}
		>
			<ChkDefs />
			<StageCurtains />
			<Toon x={420} ground={1500} look={ALAN} view="q" facing={1} seed={1} pose={{armN: [100, 14], armF: [-10, 20], handN: 'open'}} mood="grin" talking={f < cR} r={7} />
			<Toon x={660} ground={1500} look={L.enigma} view="q" facing={-1} seed={4} pose={{armN: [130, 40], armF: [-8, 16], handN: 'thumb'}} r={7} />
			<Card x={540} y={560} w={480} h={110} size={64} text="REY ENIGMA" p={pop(f, cR, 10)} c={PAL.cream} rot={-3} />
		</TiltWorld>
	);
};

export const A13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const a = cue('A13', 'avisando');
	const b = cue('A13', 'funar', 'end');
	const cam = useCam([[0, -120, 200, 1.28], [d, -110, 180, 1.36]]);
	const shrug = prog(f, b - 6, b + 4);
	return (
		<>
			<Room
				id="a13"
				cam={cam}
				alan={<Toon x={350} hip={HIP} look={ALAN} view="front" seed={1} pose={seated({armN: [20 + shrug * 30, 20 + shrug * 70], armF: [20 + shrug * 30, 20 + shrug * 70], handN: 'open', handF: 'open'})} mood="grin" talking={f > a - 20 && f < b} r={7} />}
			/>
			<DialogBox name="ALANECUATRO" text={BIO} a={a - 16} b={b} y={1160} />
		</>
	);
};

export const ALANE_SCENES: Record<string, React.FC<S>> = {A01, A02, A03, A04, A05, A06, A07, A08, A09, A10, A11, A12, A13};
