import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, k, Label, rect, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting} from '../kit/light';
import {LOOKS, nz, seated, Toon, walkPose} from '../kit/toon';
import {Bag, Jacket, Scissors, Singlet, Stamp, Tie} from '../kit/props';
import {Magnifier, TopHand} from '../kit/motion';
import {AusMap, WorldMap} from '../kit/maps';
import {Calendar, Thought} from '../kit/sets2';
import {OfficeChair} from '../kit/world';
import {SANS, TYPE} from '../kit/fonts';
import {FLOOR, OfficeBack, OfficeDesk, officeLights, OfficeUnder} from '../env/office';
import {EvTag, handPath, Notebook, On, Pencil, Photo, TableUnder, tableLights, TopAshtray, TopMug} from '../env/table';
import {SAND} from '../env/beach';
import {World, S, pop, prog, lerp} from './common';
import {MAN_HIP, MAN_X, NECK, WallBeach} from './beachShot';

export const OFF_AMB = 0.32;
export const SEAT = FLOOR - 160; // hip of someone sitting on an OfficeChair at FLOOR

// Shared top-down table frame
export const Table: React.FC<{cam: {x: number; y: number; z: number}; children: React.ReactNode; fg?: React.ReactNode; lamp?: [number, number]; amb?: number; cloth?: string; id?: string}> = ({cam, children, fg, lamp = [960, 520], amb = 0.45, cloth, id = 'tbl'}) => (
	<World cam={cam} bg="#000" under={<TableUnder cloth={cloth} />} fg={fg} fgDepth={1.15} light={<Lighting id={id} ambient={amb} tint="#2a1a40" lights={tableLights(lamp[0], lamp[1], 760)} blur={90} />} vig={0.6}>
		{children}
	</World>
);

// Office frame (side view) with its own light
export const Office: React.FC<{cam: {x: number; y: number; z: number}; night?: boolean; id: string; children: React.ReactNode; fg?: React.ReactNode; back?: React.ReactNode; amb?: number}> = ({cam, night, id, children, fg, back, amb = OFF_AMB}) => (
	<World cam={cam} bg="#000" under={<OfficeUnder night={night} />} fg={fg} light={<Lighting id={id} ambient={night ? 0.5 : amb} lights={officeLights(night)} />}>
		{back ?? <OfficeBack night={night} />}
		{children}
	</World>
);

// Somebody sitting on a chair behind the desk (desk drawn after hides the legs)
export const DeskSitter: React.FC<{x: number; look: keyof typeof LOOKS; facing?: 1 | -1; pose?: Parameters<typeof seated>[0]; seed: number; talking?: boolean; mood?: 'calm' | 'focus' | 'tense' | 'sad' | 'shock' | 'smile'; view?: 'q' | 'side' | 'front'}> = ({x, look, facing = 1, pose, seed, talking, mood, view = 'q'}) => (
	<>
		<OfficeChair x={x - facing * 20} y={FLOOR} c="#5a3a2a" facing={facing} />
		<Toon x={x} hip={SEAT} s={0.95} view={view} facing={facing} look={LOOKS[look]} pose={seated(pose)} seed={seed} talking={talking} mood={mood} />
	</>
);

// S01 — scissors snip the labels off the jacket collar
export const S01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -40, -160, 1.7], [d * 0.6, -10, -80, 1.35], [d, 0, -40, 1.2]]);
	const cutAt = [26, 62, 100];
	const cut = cutAt.filter((c) => f > c).length;
	const [sx, sy] = handPath(f, [[0, 760, 300], [26, 880, 352], [62, 930, 362], [100, 990, 372], [150, 1260, 260], [d, 1300, 250]], 1);
	const open = 14 * Math.abs(Math.sin(f / 4.5));
	return (
		<Table
			cam={cam}
			fg={
				<>
					<TopHand from={[1900, -160]} to={[sx + 60, sy - 60]} sleeve="#2f2a40" skin="#e0a880" />
					<On x={sx} y={sy} r={200} lift={0.3}>
						<Scissors open={open} />
					</On>
					<TopHand from={[300, 1300]} to={[640 + nz(f / 30, 2) * 6, 330]} sleeve="#2f2a40" skin="#e0a880" pinch={0.6} />
				</>
			}
		>
			<TopMug x={1560} y={760} />
			<TopAshtray x={380} y={820} />
			<Notebook x={1500} y={300} r={8} />
			<Pencil x={1340} y={880} r={-20} />
			<On x={960} y={560}>
				<Jacket holes={cut} color="#7a5638" />
			</On>
			{cutAt.map((c, i) => {
				const t = Math.max(0, f - c);
				if (f < c) return null;
				return (
					<On key={i} x={960 - 26 + i * 18 + t * (3.2 + i)} y={560 - 204 + i * 8 + t * t * 0.06} r={t * (4 + i * 2)} lift={Math.max(0, 0.6 - t / 40)}>
						<Cut pts={rect(-30, -13, 60, 26, i)} fill="#efe7d6" />
						<Cut pts={rect(-24, -3, 48, 6, i + 3, 0.4)} fill="#a8322a" />
					</On>
				);
			})}
			<g opacity={prog(f, 115, 130)}>
				<EvTag x={1260} y={680} r={-6} text="SIN ETIQUETA" s={1.2 * pop(f, 118)} />
			</g>
		</Table>
	);
};

// S02 — "almost": a tie, a laundry bag and a singlet slide onto the table
export const S02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -300, -60, 1.3], [60, -120, -40, 1.12], [d, 160, -10, 1.05]]);
	const slide = (t0: number, x: number, fromX: number) => ({x: lerp(fromX, x, prog(f, t0 - 22, t0)), lift: f < t0 ? 0.5 : Math.max(0, 0.5 - (f - t0) / 12)});
	const tie = slide(41, 470, -400);
	const bag = slide(84, 960, 2400);
	const sing = slide(124, 1460, 2400);
	const hand = handPath(f, [[0, 2200, 600], [62, 1900, 560], [84, 1080, 520], [100, 1700, 300], [124, 1560, 560], [d, 2200, 500]], 3);
	const hand2 = handPath(f, [[0, -600, 560], [20, -300, 600], [41, 520, 600], [70, -500, 700], [d, -600, 700]], 4);
	return (
		<Table cam={cam} id="t2" fg={<>
			<TopHand from={[2300, hand[1] + 200]} to={hand} sleeve="#2f2a40" skin="#e0a880" pinch={0.5} />
			<TopHand from={[-500, hand2[1] + 300]} to={hand2} sleeve="#3a2a20" skin="#d89870" pinch={0.4} />
		</>}>
			<TopMug x={1700} y={880} seed={2} />
			<Photo x={300} y={210} r={-8} kind="beach" />
			<Pencil x={760} y={900} r={12} />
			<On x={tie.x} y={560} r={-12} lift={tie.lift}><Tie c1="#7a3a2a" c2="#2f4b7a" /></On>
			<On x={bag.x} y={540} r={4} lift={bag.lift}><Bag /></On>
			<On x={sing.x} y={560} r={-4} lift={sing.lift}><Singlet /></On>
		</Table>
	);
};

// S02b — magnifier sweeps the three items: each still carries the name KEANE
export const S02b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -300, -120, 1.7], [50, -150, -170, 1.6], [90, 0, -200, 1.55], [d, 300, -200, 1.7]]);
	const tags = [30, 60, 100];
	const mag = handPath(f, [[0, 300, 800], [30, 470, 360], [60, 960, 340], [100, 1460, 360], [d, 1520, 420]], 4);
	return (
		<Table cam={cam} id="t2b" amb={0.55} lamp={[mag[0], mag[1]]} fg={<>
			<On x={mag[0]} y={mag[1]} lift={0.4}><Magnifier x={0} y={0} r={130} /></On>
			<TopHand from={[mag[0] - 200, 1400]} to={[mag[0] - 60, mag[1] + 210]} sleeve="#2f2a40" skin="#e0a880" />
		</>}>
			<On x={470} y={560} r={-12}><Tie c1="#7a3a2a" c2="#2f4b7a" /></On>
			<On x={960} y={540} r={4}><Bag /></On>
			<On x={1460} y={560} r={-4}><Singlet /></On>
			<TopMug x={1700} y={880} seed={2} />
			{[470, 960, 1460].map((x, i) => {
				const p = pop(f, tags[i], 14);
				return f > tags[i] ? (
					<g key={i}>
						<EvTag x={x + 10} y={340} r={-4 + i * 4} text="KEANE" s={1.15 * p} />
						<ellipse cx={x + 10} cy={340} rx={130 * p} ry={56 * p} fill="none" stroke="#c0322a" strokeWidth={6} />
					</g>
				) : null;
			})}
			{f > 115 && <Label x={960} y={180} text="KEANE · KEANE · KEANE" size={46} font={TYPE} color="#f4e8c8" o={prog(f, 115, 125)} />}
		</Table>
	);
};

// S03 — police look for T. Keane in every English-speaking country: the wall map lights up
export const S03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -260, -120, 1.35], [d, -120, -60, 1.12]]);
	const lit = prog(f, 90, 135);
	const walk = Math.min(1, f / 60);
	const px = lerp(1500, 1180, walk);
	return (
		<Office cam={cam} id="o3" back={<OfficeBack board={false} clock={[11, 5]} />}>
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(130, 120, 980, 520, 2)} fill="#7a5030" />
				<g transform="translate(150 140)"><WorldMap w={940} h={480} lit={lit} /></g>
			</Obj>
			{f > 40 && <g transform={`translate(560 600) scale(${pop(f, 40, 14)})`}><Obj r={5}><Cut pts={rect(-170, -40, 340, 80, 2)} fill="#f4e8c8" /><Label x={0} y={14} text="BUSCADO: T. KEANE" size={30} font={TYPE} color="#7a1f1a" /></Obj></g>}
			<DeskSitter x={1400} look="police" facing={-1} pose={{armN: [70, 60], armF: [64, 62]}} seed={11} mood="focus" />
			<OfficeDesk x={1000} w={760} typing={f > 20} />
			<Toon x={px} ground={FLOOR + 40} s={1.05} view={walk < 1 ? 'side' : 'q'} facing={-1} look={LOOKS.detective} pose={walk < 1 ? walkPose(f / 26, 1, 2) : {armF: [120, 10], handF: 'point', lean: 2}} seed={12} mood="focus" talking={f > 70} />
		</Office>
	);
};

// S03b — telegrams come back one after another: nobody missing with that name
export const S03b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 140, 60, 1.45], [d, 200, 80, 1.6]]);
	const tg = [4, 22, 40, 58, 76];
	const ring = f < 14;
	return (
		<Office cam={cam} id="o3b">
			<DeskSitter x={1000} look="detective" facing={1} pose={{armN: ring ? [60, 70] : [140, 150], armF: [70, 60], handN: 'open'}} seed={13} mood={f > 20 ? 'tense' : 'focus'} talking={f > 30 && f < 70} />
			<OfficeDesk x={560} w={800} phoneLift={ring ? Math.abs(Math.sin(f)) * 0.1 : 0} />
			{tg.map((t, i) =>
				f > t ? (
					<g key={i} transform={`translate(${lerp(1900, 1150 + i * 26, prog(f, t, t + 14))} ${lerp(300, 640 - i * 8, prog(f, t, t + 14))}) rotate(${-8 + i * 5})`}>
						<Obj r={4}>
							<Cut pts={rect(-110, -60, 220, 120, i)} fill="#f4eedc" />
							<Label x={0} y={-24} text={['LONDRES', 'OTTAWA', 'WELLINGTON', 'DUBLÍN', 'WASHINGTON'][i]} size={20} font={TYPE} color="#2a1a12" />
							<Label x={0} y={18} text="NEGATIVO" size={30} font={SANS} weight={700} color="#c0322a" />
						</Obj>
					</g>
				) : null,
			)}
			{f > 83 && <g transform="translate(1250 360)"><Stamp text="NADIE DESAPARECIDO" p={prog(f, 83, 96)} w={600} /></g>}
		</Office>
	);
};

// S04 — the detectives wonder whether whoever cut the labels overlooked those three
export const S04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 60, 30, 1.1]]);
	const th = prog(f, 80, 96);
	return (
		<Office cam={cam} id="o4" back={<OfficeBack clock={[15, 40]} />}>
			<DeskSitter x={760} look="detective2" pose={{armN: [80, 70], armF: f > 57 && f < 80 ? [100, 40] : [70, 60], handF: f > 57 && f < 80 ? 'fist' : 'open', lean: 8}} seed={21} talking={f < 60} mood="focus" />
			<OfficeDesk x={560} w={800} />
			<Toon x={1500} ground={FLOOR + 40} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [30 + nz(f / 30, 1) * 10, 80], armF: f > 120 ? [90, 30] : [10, 30], handF: 'point', lean: -2}} seed={22} talking={f > 60} mood="calm" />
			<Thought x={380} y={40} w={360} h={230} tx={760} ty={430} p={th} seed={1}>
				<g transform="translate(560 155)">
					<Cut pts={rect(-80, -30, 160, 60, 2)} fill="#efe7d6" />
					<Label x={0} y={10} text="¿se le pasó?" size={26} font={TYPE} color="#7a1f1a" />
				</g>
			</Thought>
			{[0, 1, 2].map((i) => (f > 123 + i * 4 ? <g key={i} transform={`translate(${880 + i * 120} 560) scale(${pop(f, 123 + i * 4, 10)})`}><Obj r={4}><Cut pts={[[-46, -22], [34, -22], [52, 0], [34, 22], [-46, 22]]} fill="#f4e8c8" /><Label x={-4} y={9} text="KEANE" size={20} font={TYPE} color="#7a1f1a" /></Obj></g> : null))}
			{f > 123 && <Label x={1000} y={500} text="3" size={90} font={SANS} weight={700} color="#c0322a" o={prog(f, 123, 130)} />}
		</Office>
	);
};

// S04b — or left on purpose, knowing the name wasn't his
export const S04b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 480, -40, 1.7], [d, 440, -80, 1.85]]);
	return (
		<Office cam={cam} id="o4b" back={<OfficeBack clock={[15, 41]} />}>
			<OfficeDesk x={560} w={800} />
			<Toon x={1460} ground={FLOOR + 40} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [40 + nz(f / 25, 1) * 10, 90], armF: f > 55 ? [100, 30] : [60, 70], handF: f > 55 ? 'point' : 'fist', lean: -3, tilt: nz(f / 30, 2) * 4}} seed={22} talking mood={f > 60 ? 'tense' : 'focus'} />
			<Thought x={1080} y={60} w={420} h={260} tx={1400} ty={420} p={prog(f, 4, 18)} seed={3}>
				<g transform="translate(1290 180) rotate(30) scale(0.5)">
					<Scissors open={10 + Math.sin(f / 4) * 10} />
				</g>
				<g transform="translate(1380 150) scale(0.8)" opacity={prog(f, 21, 30)}><Label x={0} y={0} text="a propósito" size={30} font={TYPE} color="#7a1f1a" /></g>
			</Thought>
			{f > 62 && (
				<g transform={`translate(1600 680) scale(${pop(f, 62, 14)}) rotate(-4)`}>
					<Obj r={6}>
						<Cut pts={rect(-200, -56, 400, 112, 3)} fill="#f4e8c8" />
						<Label x={-40} y={20} text="T. KEANE" size={54} font={TYPE} color="#2a1a12" />
						<Label x={160} y={30} text="?" size={86} font={SANS} weight={700} color="#c0322a" />
					</Obj>
					{f > 96 && <path d="M -190 0 L 110 -6" stroke="#c0322a" strokeWidth={10} strokeDasharray={`${prog(f, 96, 110) * 320} 400`} />}
				</g>
			)}
		</Office>
	);
};

// S05 — to get to those clothes we go back: the wall clock winds back to half past six
export const S05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -60, -100, 1.4], [70, -60, -250, 1.9], [d, -60, -260, 2.05]]);
	const spin = -k(f, [10, 90], [0, 9 * 60 + 40]);
	return (
		<Office cam={cam} id="o5" night back={<OfficeBack night clock={[16, 10]} spin={spin} />}>
			<Calendar x={1110} y={130} from="13" to="13" p={0} month="ENE 1949" s={0.6} />
			<OfficeDesk x={560} w={800} />
			<Toon x={760} ground={FLOOR + 30} s={1.05} view="q" facing={1} look={LOOKS.detective} pose={{armN: [60 + nz(f / 30, 4) * 8, 110], eye: [0.6, -0.8], lean: -4, tilt: -10 + nz(f / 40, 5) * 3}} seed={31} mood={f > 80 ? 'shock' : 'focus'} />
		</Office>
	);
};

// S05b — the calendar pages fly off backwards to 1 December 1948
export const S05b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 190, -260, 1.7], [d, 190, -250, 1.8]]);
	const flips = [0, 5, 10, 15];
	const dates = ['13', '31', '25', '15', '1'];
	const n = flips.filter((t) => f > t).length;
	const cur = Math.min(n, 4);
	return (
		<Office cam={cam} id="o5b" night back={<OfficeBack night clock={[6, 30]} />}>
			<Calendar x={1110} y={130} from={dates[cur]} to={f > 19 ? '1' : dates[cur]} p={f > 19 ? prog(f, 19, 26) : 0} month={f > 30 ? 'DIC' : n > 1 ? 'DIC' : 'ENE'} s={0.6} />
			{flips.map((t, i) => {
				const u = f - t;
				if (u < 0 || u > 50) return null;
				return (
					<g key={i} transform={`translate(${1110 + u * 7 + i * 10} ${200 + u * u * 0.15}) rotate(${u * (6 + i)})`}>
						<Obj r={3}><Cut pts={rect(-60, -50, 120, 100, i)} fill="#f4eedc" /><Label x={0} y={20} text={dates[i]} size={50} font={SANS} weight={700} color="#2a1a12" /></Obj>
					</g>
				);
			})}
			{f > 51 && <g transform={`translate(1110 315) scale(${pop(f, 51, 12)})`}><Obj r={4}><Cut pts={rect(-90, -26, 180, 52, 2)} fill="#c0322a" /><Label x={0} y={14} text="1948" size={38} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			<Toon x={1300} ground={FLOOR + 30} s={1.05} view="back" facing={-1} look={LOOKS.detective} pose={{armN: [20, 40], armF: [90 + nz(f / 20, 1) * 10, 30], handF: 'point', tilt: -6}} seed={31} />
		</Office>
	);
};

// S06 — dawn: a couple walking on the sand finds a body
export const S06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 300, 120, 1.25], [60, 120, 100, 1.1], [d, 20, 80, 1.05]]);
	const stop = 40;
	const wf = Math.min(f, stop);
	const cx = 1700 - wf * 6.2;
	return (
		<WallBeach tod="dawn" cam={cam}>
			<Toon x={cx} ground={SAND + 220} s={1.0} view={f < stop ? 'side' : 'q'} facing={-1} look={LOOKS.walker} pose={f < stop ? walkPose(f / 24, 1, 5) : {armN: [100, 20], handN: 'point', lean: 6}} seed={41} mood={f > 54 ? 'shock' : 'calm'} talking={f > 60 && f < 90} />
			<Toon x={cx + 130} ground={SAND + 200} s={0.95} view={f < stop ? 'side' : 'q'} facing={-1} look={LOOKS.woman} pose={f < stop ? walkPose(f / 24 + 0.4, 1, 6) : {armN: [150, 140], armF: [140, 130], lean: -6}} seed={42} mood={f > 50 ? 'shock' : 'smile'} talking={f < stop} />
			{f > 88 && <Label x={MAN_X} y={SAND - 200} text="SOMERTON PARK" size={52} font={SANS} weight={700} color="#fff4dc" spacing={4} o={prog(f, 88, 100)} />}
		</WallBeach>
	);
};

// S06b — a hand pins the place on the map: coastal suburb of Adelaide, Australia
export const S06b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.15], [d, 0, 0, 1.0]]);
	const zoom = 1 - prog(f, 31, 61);
	const hand = handPath(f, [[0, 1500, 1200], [12, 1240, 720], [30, 1240, 720], [45, 1700, 1300], [d, 1800, 1400]], 6);
	return (
		<Table cam={cam} id="t6b" cloth="#4a5a6a" fg={<TopHand from={[1900, 1500]} to={hand} sleeve="#2f2a40" skin="#e0a880" pinch={f < 30 ? 1 : 0} />}>
			<On x={960} y={540} s={2.2} r={-2}><AusMap zoom={zoom} /></On>
			<TopMug x={300} y={860} seed={4} />
			<Notebook x={1620} y={300} r={10} lines={['Somerton Park', 'Glenelg', 'Adelaida']} />
			<Pencil x={420} y={200} r={30} />
			{f > 31 && <Label x={960} y={1000} text="AUSTRALIA" size={60} font={SANS} weight={700} color="#f4e8c8" spacing={6} o={prog(f, 55, 66)} />}
		</Table>
	);
};

// S08 — reclined against the promenade wall, legs stretched, feet crossed
export const S08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -80, 220, 1.6], [40, -160, 40, 1.45], [75, -160, 30, 1.45], [105, 40, 270, 1.9], [140, 120, 300, 2.3], [d, 130, 305, 2.35]]);
	return (
		<WallBeach tod="dawn" cam={cam}>
			<g opacity={prog(f, 100, 112) * (1 - prog(f, 140, 150))}>
				<path d={`M ${MAN_X + 40} ${MAN_HIP + 10} L ${MAN_X + 250} ${MAN_HIP + 10}`} stroke="#fff4dc" strokeWidth={5} strokeDasharray="14 10" />
			</g>
			{f > 144 && <ellipse cx={MAN_X + 262} cy={MAN_HIP + 14} rx={46 * pop(f, 144)} ry={26 * pop(f, 144)} fill="none" stroke="#c0322a" strokeWidth={5} />}
		</WallBeach>
	);
};

// S09 — extreme close-up: the half-smoked cigarette on his collar
export const S09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, NECK[0] - 960 + 40, NECK[1] - 540 - 60, 2.4], [d, NECK[0] - 960, NECK[1] - 540, 3.2]]);
	return (
		<WallBeach tod="dawn" cam={cam} vig={0.65} lights={[{k: 'pt', x: NECK[0], y: NECK[1], r: 220, c: '#ffe0b0', p: 0.6}]}>
			{f > 76 && f < 140 && <ellipse cx={NECK[0]} cy={NECK[1]} rx={50 * pop(f, 76)} ry={34 * pop(f, 76)} fill="none" stroke="#c0322a" strokeWidth={3} />}
		</WallBeach>
	);
};
