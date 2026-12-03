import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting} from '../kit/light';
import {Look, LOOKS, nz, Toon, walkPose} from '../kit/toon';
import {RedX, Stamp} from '../kit/props';
import {Magnifier, TopHand} from '../kit/motion';
import {Calendar, Thought} from '../kit/sets2';
import {Bird, Cloud} from '../kit/world';
import {SANS, TYPE} from '../kit/fonts';
import {Cabinet, CoatRack, OfficeDesk, WallClock} from '../env/office';
import {Car, KERB, Pigeons, PostBox, ShopRow, StreetLamp, streetLights, StreetUnder, Tram} from '../env/street';
import {Bench, JarShelf, LabUnder, LFLOOR, labLights, Microscope, OpLamp, SlabBody, WallSign, XrayBox} from '../env/lab';
import {Board, Cloakroom, COUNTER, SFLOOR, StationClock, StationUnder, stationLights, Steam, Suitcase} from '../env/station';
import {On, Pencil, TopMug, handPath} from '../env/table';
import {SAND, WALL_TOP} from '../env/beach';
import {World, S, pop, prog, lerp} from './common';
import {Man, MAN_HIP, MAN_X, SeaBeach, WallBeach} from './beachShot';
import {Office, Table} from './s1';

const DOC2: Look = {...LOOKS.cleland, hair: '#5a3a24', style: 'short', glasses: false, skin: '#e2b08a'};
const CHEM: Look = {...LOOKS.cleland, hair: '#2a1b18', style: 'short', skin: '#c98b62'};
export const SEA_MAN = {x: 390, hip: 846};

// Mosquitoes / flies buzzing around a point, each on its own erratic path
const Buzz: React.FC<{x: number; y: number; n?: number; r?: number}> = ({x, y, n = 6, r = 70}) => {
	const f = useCurrentFrame();
	return (
		<g>
			{Array.from({length: n}, (_, i) => (
				<g key={i} transform={`translate(${x + nz(f / 9, i) * r} ${y + nz(f / 11, i + 20) * r * 0.6})`}>
					<circle r={3} fill="#1a1a22" />
					<ellipse cx={-3} cy={-3} rx={4} ry={2} fill="#ffffff" opacity={0.6 + Math.sin(f * 2 + i) * 0.3} />
				</g>
			))}
		</g>
	);
};

const Street: React.FC<{cam: {x: number; y: number; z: number}; id: string; night?: boolean; children: React.ReactNode; signs?: string[]; amb?: number}> = ({cam, id, night, children, signs, amb}) => {
	const f = useCurrentFrame();
	return (
		<World
			cam={cam}
			bg="#000"
			sky={!night ? <><Cloud x={200} y={120} s={0.8} seed={2} speed={0.4} /><Cloud x={1200} y={80} s={0.6} seed={5} speed={0.3} /><Bird x={900} y={160} s={0.5} seed={1} /></> : undefined}
			under={<StreetUnder night={night} />}
			light={<Lighting id={id} ambient={amb ?? (night ? 0.55 : 0.1)} lights={streetLights(night, [300, 1300])} />}
		>
			<Tram x={-400 + ((f * 2.2) % 2800)} y={460} />
			<ShopRow night={night} signs={signs} />
			<StreetLamp x={300} on={night} />
			<StreetLamp x={1300} on={night} />
			<PostBox x={1600} y={KERB - 10} />
			<Pigeons x={1040} y={KERB - 4} n={3} seed={2} />
			{children}
		</World>
	);
};

// S10 — 1948: everyone on the street wears a hat; he doesn't
export const S10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 40, 1.0], [d, 0, 80, 1.15]]);
	const ped = (x0: number, v: number, look: keyof typeof LOOKS, seed: number, gy: number, s = 0.95) => {
		const x = x0 + f * v;
		return <Toon key={seed} x={x} ground={gy} s={s} view="side" facing={v > 0 ? 1 : -1} look={LOOKS[look]} pose={walkPose(f / 24 + seed * 0.3, 1, seed)} seed={seed} />;
	};
	return (
		<Street cam={cam} id="st10" signs={['SOMBRERERÍA', 'TABACOS', 'CAFÉ', 'FARMACIA', 'SASTRERÍA']}>
			{ped(-100, 3.4, 'walker2', 51, KERB - 10, 0.9)}
			{ped(2000, -3.1, 'detective2', 52, KERB - 20, 0.9)}
			<Toon x={960} ground={KERB + 70} s={1.05} view="front" look={LOOKS.man} pose={{armN: [4, 8], armF: [-4, 8]}} seed={3} mood="calm" />
			{ped(400, 3.8, 'walker', 53, KERB + 90, 1.05)}
			{ped(1700, -3.6, 'woman2', 54, KERB + 100, 1.0)}
			<Car x={-500 + f * 9} y={KERB + 200} c="#5a2a2a" roll={f * 9} />
			{f > 14 && <ellipse cx={960} cy={KERB + 70 - 520} rx={80 * pop(f, 14)} ry={60 * pop(f, 14)} fill="none" stroke="#c0322a" strokeWidth={7} />}
			{f > 14 && <Label x={1080} y={KERB - 500} text="¿sombrero?" size={36} font={TYPE} color="#c0322a" anchor="start" o={prog(f, 14, 24)} />}
			{f > 51 && (
				<g transform={`translate(960 160) scale(${pop(f, 51, 14)})`}>
					<Obj r={6}><Cut pts={rect(-170, -50, 340, 100, 2)} fill="#f4e8c8" /><Label x={0} y={18} text="ADELAIDA, 1948" size={40} font={SANS} weight={700} color="#2a1a12" /></Obj>
				</g>
			)}
		</Street>
	);
};

// S10b — a constable searches his pockets on the sand: no wallet, no papers
export const S10b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -40, 230, 1.7], [d, 0, 230, 1.85]]);
	const reach = (Math.sin(f / 7) * 0.5 + 0.5) * 30;
	return (
		<WallBeach tod="day" cam={cam}>
			<Toon x={MAN_X - 150} ground={SAND + 130} s={0.95} view="q" facing={1} look={LOOKS.police} pose={{lean: 28, legN: [14, 20], legF: [-8, 16], armN: [40 + reach, 20], armF: [30 + reach * 0.5, 30]}} seed={61} mood="focus" />
			{[{t: 5, x: MAN_X - 120, txt: 'CARTERA'}, {t: 35, x: MAN_X + 160, txt: 'DOCUMENTOS'}].map((it, i) =>
				f > it.t ? (
					<g key={i} transform={`translate(${it.x} ${SAND - 230}) scale(${pop(f, it.t, 14)}) rotate(${-6 + i * 10})`}>
						<Obj r={6}>
							<Cut pts={rect(-100, -70, 200, 140, i)} fill={i ? '#f4eedc' : '#7a4a2a'} />
							{i ? [0, 1, 2, 3].map((j) => <rect key={j} x={-70} y={-40 + j * 22} width={140 - j * 20} height={6} fill="#8a7a6a" />) : <Cut pts={rect(-100, -12, 200, 24, 5)} fill="#5a3a1e" />}
						</Obj>
						<RedX size={160} p={prog(f, it.t + 8, it.t + 20)} />
						<Label x={0} y={110} text={it.txt} size={30} font={SANS} weight={700} color="#fff4dc" />
					</g>
				) : null,
			)}
		</WallBeach>
	);
};

const Records: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => (
	<Office cam={cam} id={id} back={<>
		{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Cabinet key={i} x={-260 + i * 210} floor={930} open={i === 3 ? 1 : 0} />)}
		<WallClock x={1700} y={180} hh={10} mm={20} />
		<CoatRack x={1820} floor={930} />
		<WallSign x={540} y={150} text="POLICÍA DE AUSTRALIA DEL SUR" />
	</>}>
		{children}
	</Office>
);

// S11 — his fingerprints are not on the South Australian records
export const S11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 100, 40, 1.2]]);
	const flip = Math.floor(f / 6) % 4;
	return (
		<Records cam={cam} id="r11">
			<Toon x={470} ground={1000} s={1.0} view="q" facing={1} look={LOOKS.clerk} pose={{armN: [80 + Math.sin(f / 3) * 10, 40], armF: [70, 60], lean: 6}} seed={71} mood="focus" holdN={<Obj r={3}><Cut pts={rect(-30, -40 - flip * 2, 60, 40, flip)} fill="#f4eedc" /></Obj>} />
			<Toon x={1260} ground={1010} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [95, 60], armF: [80, 70], lean: 4}} seed={72} mood="focus" holdN={<g transform="scale(0.35)"><Magnifier x={0} y={-60} r={110} /></g>} />
			<g transform={`translate(1000 ${420 + nz(f / 30, 1) * 4}) scale(${pop(f, 8, 14)})`}>
				<Obj r={6}>
					<Cut pts={rect(-200, -120, 400, 240, 1)} fill="#f4eedc" />
					{[0, 1, 2, 3, 4].map((i) => (
						<g key={i}>{Array.from({length: 6}, (_, j) => <ellipse key={j} cx={-160 + i * 80} cy={-20} rx={8 + j * 5} ry={12 + j * 6} fill="none" stroke="#2a2a3a" strokeWidth={2} />)}</g>
					))}
					<Label x={0} y={90} text="HUELLAS — NN" size={28} font={TYPE} color="#2a1a12" />
				</Obj>
				{f > 52 && <Stamp text="NO FIGURA" p={prog(f, 52, 66)} w={380} />}
			</g>
		</Records>
	);
};

// S11b — his teeth match nobody's dental records
export const S11b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -160, -60, 1.25], [d, -80, -40, 1.12]]);
	const cards = [10, 28, 46];
	return (
		<World cam={cam} bg="#000" under={<LabUnder c="#d8e4dc" />} light={<Lighting id="l11b" ambient={0.35} lights={labLights(700)} />}>
			<XrayBox x={700} y={330} kind="teeth" />
			<XrayBox x={1150} y={330} kind="skull" />
			<JarShelf x={1420} y={300} w={420} />
			<Bench x={200} w={1500} />
			<Toon x={900} ground={1010} s={1.0} view="q" facing={-1} look={DOC2} pose={{armF: [150, 20], handF: 'point', armN: [60, 80]}} seed={81} talking={f > 20 && f < 60} mood="focus" />
			{cards.map((t, i) =>
				f > t ? (
					<g key={i} transform={`translate(${380 + i * 150} ${560 - i * 6}) rotate(${-8 + i * 7}) scale(${pop(f, t, 12)})`}>
						<Obj r={4}>
							<Cut pts={rect(-60, -40, 120, 80, i)} fill="#f4eedc" />
							{Array.from({length: 6}, (_, j) => <rect key={j} x={-48 + j * 16} y={-14} width={12} height={20} fill="#c8d8e0" />)}
						</Obj>
						<RedX size={70} p={prog(f, t + 8, t + 16)} />
					</g>
				) : null,
			)}
			{f > 66 && <g transform="translate(960 160)"><Stamp text="SIN COINCIDENCIA" p={prog(f, 66, 80)} w={560} /></g>}
		</World>
	);
};

const Morgue: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode; uncover?: number; clock?: [number, number]; dark?: boolean}> = ({cam, id, children, uncover = 0, clock = [9, 15], dark}) => (
	<World cam={cam} bg="#000" under={<LabUnder dark={dark} />} light={<Lighting id={id} ambient={dark ? 0.55 : 0.38} lights={labLights(900)} />}>
		<JarShelf x={1400} y={260} w={460} />
		<WallClock x={300} y={200} hh={clock[0]} mm={clock[1]} />
		<WallSign x={960} y={120} text="DEPÓSITO · ADELAIDA" />
		<OpLamp x={900} y={220} />
		<SlabBody x={560} uncover={uncover} />
		<Microscope x={1600} y={LFLOOR - 330} s={0.9} />
		{children}
	</World>
);

// S12 — the pathologist John Cleland estimates he was about 45
export const S12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 200, 0, 1.25], [d, 60, 20, 1.1]]);
	return (
		<Morgue cam={cam} id="m12" uncover={prog(f, 40, 80) * 0.4}>
			<Toon x={1380} ground={1010} s={1.05} view="q" facing={-1} look={LOOKS.cleland} pose={{armN: [70, 60], armF: f > 40 && f < 80 ? [100, 20] : [50, 60], lean: 6}} seed={91} talking={f > 50} mood="focus" />
			{f > 21 && <g transform={`translate(1380 380) scale(${pop(f, 21, 14)})`}><Obj r={6}><Cut pts={rect(-170, -40, 340, 80, 2)} fill="#f4e8c8" /><Label x={0} y={14} text="Dr. John Cleland" size={34} font={TYPE} color="#2a1a12" /></Obj></g>}
			{f > 89 && <g transform={`translate(700 420) scale(${pop(f, 89, 14)}) rotate(-5)`}><Obj r={6}><Cut pts={ngon(0, 0, 110, 90, 12, 3)} fill="#c0322a" /><Label x={0} y={8} text="≈ 45" size={64} font={SANS} weight={700} color="#fff4dc" /><Label x={0} y={52} text="años" size={26} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</Morgue>
	);
};

// S12b — in excellent shape; died around two in the morning
export const S12b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -300, -80, 1.45], [d, -380, -150, 1.6]]);
	const ticks = [23, 35, 44];
	return (
		<Morgue cam={cam} id="m12b" uncover={0.4} clock={[2, 0]} dark={f > 81}>
			<Toon x={760} ground={1010} s={1.05} view="q" facing={1} look={LOOKS.cleland} pose={{armN: [80, 70], armF: [70 + Math.sin(f / 4) * 6, 80], lean: 4}} seed={92} talking={f < 60 || f > 85} mood="focus"
				holdN={<Obj r={3}><Cut pts={rect(-40, -100, 90, 120, 1)} fill="#f4eedc" />{ticks.map((t, i) => (f > t ? <path key={i} d={`M -20 ${-80 + i * 30} l 10 10 l 20 -22`} stroke="#2a8a3a" strokeWidth={5} fill="none" /> : null))}</Obj>} />
			{f > 23 && f < 80 && <g transform={`translate(560 220) scale(${pop(f, 23, 12)})`}><Obj r={5}><Cut pts={rect(-170, -40, 340, 80, 1)} fill="#3a8a4a" /><Label x={0} y={14} text="FORMA FÍSICA ✓" size={34} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			{f > 92 && <g transform={`translate(300 360) scale(${pop(f, 92, 14)})`}><Obj r={5}><Cut pts={rect(-110, -36, 220, 72, 2)} fill="#1a2460" /><Label x={0} y={14} text="02:00" size={44} font={SANS} weight={700} color="#ffd86a" /></Obj></g>}
		</Morgue>
	);
};

// S13 — the evening before, witnesses on the promenade had seen a man down there
export const S13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 160, 20, 1.08], [d, 100, 0, 1.0]]);
	const w = (x0: number, v: number, look: keyof typeof LOOKS, seed: number) => <Toon key={seed} x={x0 + f * v} ground={WALL_TOP - 40} s={0.62} view="side" facing={v > 0 ? 1 : -1} look={LOOKS[look]} pose={f > 60 ? {armN: [60, 30], tilt: 14} : walkPose(f / 22, 1, seed)} seed={seed} talking={f > 50} />;
	return (
		<WallBeach tod="dusk" cam={cam} back={<>{w(1700, f > 60 ? 0 : -4, 'walker2', 101)}{w(1820, f > 60 ? 0 : -4, 'woman2', 102)}</>}>
			{f > 55 && <Label x={1500} y={240} text="TESTIGOS" size={36} font={SANS} weight={700} color="#fff4dc" o={prog(f, 55, 66)} />}
			{f > 98 && <ellipse cx={MAN_X + 60} cy={MAN_HIP - 60} rx={200 * pop(f, 98)} ry={110 * pop(f, 98)} fill="none" stroke="#fff4dc" strokeWidth={5} strokeDasharray="16 10" />}
		</WallBeach>
	);
};

// S13b — the same posture, the same place (night falls on the same spot)
export const S13b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -300, 120, 1.2], [d, -380, 160, 1.4]]);
	return (
		<SeaBeach tod="night" cam={cam} amb={0.5}>
			<Man x={SEA_MAN.x} hip={SEA_MAN.hip} view="side" cig={false} />
			{f > 26 && <g transform={`translate(${SEA_MAN.x + 60} ${SEA_MAN.hip - 300}) scale(${pop(f, 26, 14)})`}><Obj r={5}><Cut pts={rect(-150, -34, 300, 68, 1)} fill="#f4e8c8" /><Label x={0} y={12} text="misma postura" size={32} font={TYPE} color="#2a1a12" /></Obj></g>}
			{f > 63 && <g transform={`translate(${SEA_MAN.x + 340} ${SEA_MAN.hip - 200}) scale(${pop(f, 63, 14)})`}><Obj r={5}><Cut pts={rect(-140, -34, 280, 68, 1)} fill="#f4e8c8" /><Label x={0} y={12} text="mismo lugar" size={32} font={TYPE} color="#2a1a12" /></Obj></g>}
		</SeaBeach>
	);
};

// S14 — around seven, a couple sees him stretch out his right arm and let it fall
export const S14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 100, 80, 1.15], [70, 40, 160, 1.55], [d, 40, 170, 1.6]]);
	const up = prog(f, 72, 100) * (1 - prog(f, 118, 136));
	const sitPose = {legN: [80, 6] as [number, number], legF: [76, 10] as [number, number], lean: -8};
	return (
		<WallBeach tod="dusk" cam={cam} manPose={{armN: [12 + up * 120, 10 - up * 8]}}>
			<Toon x={1420} hip={SAND + 190} s={0.95} view="q" facing={-1} look={LOOKS.walker} pose={{...sitPose, armN: f > 80 ? [90, 20] : [30, 40], handN: 'point'}} seed={111} talking={f > 90} mood={f > 80 ? 'shock' : 'smile'} />
			<Toon x={1560} hip={SAND + 200} s={0.9} view="q" facing={-1} look={LOOKS.woman} pose={{...sitPose, armN: [40, 90], armF: [30, 80]}} seed={112} mood={f > 85 ? 'shock' : 'smile'} />
			{f > 38 && <g transform={`translate(1500 ${SAND - 140}) scale(${pop(f, 38, 14)})`}><Obj r={5}><Cut pts={ngon(0, 0, 70, 70, 16, 2)} fill="#f4eedc" /><line x1={0} y1={0} x2={0} y2={-50} stroke="#2a1a12" strokeWidth={6} /><line x1={0} y1={0} x2={-34} y2={24} stroke="#2a1a12" strokeWidth={8} /><Label x={0} y={104} text="19:00" size={32} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</WallBeach>
	);
};

// S15 — another couple watches for half an hour: he doesn't even swat the mosquitoes
export const S15: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -100, 60, 1.05], [d, -200, 120, 1.25]]);
	const mins = prog(f, 43, 100) * 30;
	return (
		<SeaBeach tod="dusk" cam={cam} amb={0.42}>
			<Man x={SEA_MAN.x} hip={SEA_MAN.hip} view="side" cig={false} />
			<Toon x={1300} hip={940} s={0.95} view="q" facing={-1} look={LOOKS.walker2} pose={{legN: [80, 70], legF: [74, 80], armN: [40, 70], lean: 4}} seed={121} talking={f > 20 && f < 60} />
			<Toon x={1440} hip={950} s={0.9} view="q" facing={-1} look={LOOKS.woman2} pose={{legN: [80, 70], legF: [76, 76], armN: [50, 100], armF: [44, 90], lean: 6}} seed={122} />
			{f > 120 && <Buzz x={SEA_MAN.x - 40} y={SEA_MAN.hip - 200} n={7} />}
			{f > 120 && <Label x={SEA_MAN.x + 60} y={SEA_MAN.hip - 320} text="mosquitos" size={28} font={TYPE} color="#fff4dc" o={prog(f, 126, 136)} />}
			{f > 43 && (
				<g transform={`translate(1370 560) scale(${pop(f, 43, 12)})`}>
					<Obj r={5}>
						<Cut pts={ngon(0, 0, 66, 66, 18, 1, 0.01)} fill="#f4eedc" />
						<path d={`M 0 0 L 0 -56 A 56 56 0 ${mins > 15 ? 1 : 0} 1 ${Math.sin((mins / 60) * Math.PI * 2) * 56} ${-Math.cos((mins / 60) * Math.PI * 2) * 56} Z`} fill="#c0322a" opacity={0.7} />
					</Obj>
					<Label x={0} y={104} text="30 min" size={30} font={SANS} weight={700} color="#fff4dc" />
				</g>
			)}
		</SeaBeach>
	);
};

// S15b — they thought he was asleep, or drunk
export const S15b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 420, 180, 1.8], [d, 440, 170, 1.95]]);
	return (
		<SeaBeach tod="dusk" cam={cam} amb={0.45}>
			<Toon x={1300} hip={940} s={0.95} view="q" facing={-1} look={LOOKS.walker2} pose={{legN: [80, 70], legF: [74, 80], armN: [40, 70], lean: 4, tilt: -6}} seed={121} talking={f < 40} />
			<Toon x={1440} hip={950} s={0.9} view="q" facing={-1} look={LOOKS.woman2} pose={{legN: [80, 70], legF: [76, 76], armN: [120, 140], lean: 10, tilt: 8}} seed={122} talking={f > 40} />
			<Thought x={1000} y={330} w={300} h={180} tx={1270} ty={520} p={prog(f, 19, 30)} seed={4}>
				<Label x={1150} y={440} text="Zzz" size={70} font={SANS} weight={700} color="#5a5aa8" />
			</Thought>
			<Thought x={1500} y={300} w={300} h={180} tx={1450} ty={520} p={prog(f, 50, 60)} seed={5}>
				<g transform="translate(1650 400) rotate(20)">
					<Cut pts={[[-20, 60], [20, 60], [20, -10], [8, -30], [8, -60], [-8, -60], [-8, -30], [-20, -10]]} fill="#3a8a4a" />
				</g>
			</Thought>
		</SeaBeach>
	);
};

// S16 — nobody saw his face: night, the lamp lights only his legs
export const S16: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -100, 140, 1.7], [d, -130, 120, 1.9]]);
	return (
		<WallBeach tod="night" cam={cam} amb={0.78} lights={[{k: 'pt', x: MAN_X + 200, y: MAN_HIP + 20, r: 140, c: '#ffd98a', p: 0.8}]} fg={
			<>
				<Toon x={1380} ground={1240} s={1.4} view="back" facing={-1} look={LOOKS.walker2} pose={{armN: [10, 20]}} seed={131} />
				<Toon x={1580} ground={1260} s={1.35} view="back" facing={-1} look={LOOKS.woman2} pose={{armN: [20, 40]}} seed={132} />
			</>
		}>
			{[0, 1, 2].map((i) => (f > 8 + i * 6 ? <Label key={i} x={MAN_X - 80 + i * 70} y={MAN_HIP - 300 - i * 20 + Math.sin(f / 8 + i) * 6} text="?" size={70 - i * 10} font={SANS} weight={700} color="#fff4dc" o={prog(f, 8 + i * 6, 16 + i * 6)} /> : null))}
		</WallBeach>
	);
};

// S17 — autopsy: no foreign substance found
export const S17: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, -60, 30, 1.12]]);
	const tubes = [40, 50, 60, 70];
	return (
		<Morgue cam={cam} id="m17" uncover={0.3}>
			<Toon x={1360} ground={1010} s={1.0} view="q" facing={-1} look={LOOKS.cleland} pose={{armN: [90, 50], armF: [80, 60], lean: 10}} seed={141} mood="focus" />
			<Toon x={420} ground={1010} s={0.95} view="q" facing={1} look={DOC2} pose={{armN: [100, 20], armF: [60, 70]}} seed={142} mood="focus" holdN={<Obj r={3}><Cut pts={rect(-8, -70, 16, 70, 1)} fill="#dff0f4" /></Obj>} />
			{tubes.map((t, i) =>
				f > t ? (
					<g key={i} transform={`translate(${780 + i * 110} 300) scale(${pop(f, t, 10)})`}>
						<Obj r={4}><Cut pts={rect(-14, -70, 28, 100, i)} fill="#dff0f4" /><rect x={-10} y={-10} width={20} height={36} fill="#c8d8e0" /></Obj>
						<Label x={0} y={70} text="—" size={40} font={SANS} weight={700} color="#2a3a4a" />
					</g>
				) : null,
			)}
			{f > 74 && <g transform="translate(960 160)"><Stamp text="NINGUNA SUSTANCIA" p={prog(f, 74, 90)} w={600} /></g>}
		</Morgue>
	);
};

// S18 — the doctors confer at the X-ray box: this death was not natural
export const S18: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 100, -30, 1.2], [d, 0, -10, 1.08]]);
	return (
		<World cam={cam} bg="#000" under={<LabUnder c="#c8d8e0" />} light={<Lighting id="l18" ambient={0.5} lights={[{k: 'pt', x: 960, y: 380, r: 520, c: '#dff4ff'}, {k: 'pt', x: 960, y: 800, r: 700, c: '#fff0d0', p: 0.5}]} />}>
			<XrayBox x={760} y={360} kind="skull" />
			<XrayBox x={1160} y={360} kind="print" />
			<Toon x={560} ground={1010} s={1.0} view="q" facing={1} look={LOOKS.cleland} pose={{armN: [130, 20], handN: 'point'}} seed={151} talking={f > 30 && f < 90} mood="focus" />
			<Toon x={1000} ground={1030} s={1.0} view="back" look={DOC2} pose={{armN: [60, 100], armF: [60, 100]}} seed={152} />
			<Toon x={1400} ground={1010} s={1.0} view="q" facing={-1} look={CHEM} pose={{armN: [40, 110], armF: [30, 100], tilt: nz(f / 20, 1) * 6}} seed={153} talking={f > 90} mood="tense" />
			{f > 91 && (
				<g transform={`translate(960 160) scale(${pop(f, 91, 14)})`}>
					<Obj r={6}><Cut pts={rect(-200, -50, 400, 100, 2)} fill="#f4e8c8" /><Label x={0} y={18} text="¿NATURAL?" size={50} font={SANS} weight={700} color="#2a1a12" /></Obj>
					<RedX size={140} p={prog(f, 116, 128)} />
				</g>
			)}
		</World>
	);
};

// S18b — they suspected a poison the tests of the day could not detect
export const S18b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -100, 60, 1.25], [d, 120, 40, 1.4]]);
	return (
		<World cam={cam} bg="#000" under={<LabUnder c="#d0e0d4" />} light={<Lighting id="l18b" ambient={0.4} lights={labLights(1100)} />}>
			<JarShelf x={180} y={240} w={500} seed={3} />
			<OpLamp x={1100} y={200} />
			<Bench x={300} w={1500} />
			<Microscope x={1150} y={LFLOOR - 330} />
			{f > 30 && (
				<g transform={`translate(760 ${LFLOOR - 330}) scale(${pop(f, 30, 14)})`}>
					<Obj r={5}>
						<Cut pts={[[-30, 0], [30, 0], [30, -60], [14, -80], [14, -110], [-14, -110], [-14, -80], [-30, -60]]} fill="#5a3a7a" />
						<Cut pts={rect(-26, -56, 52, 40, 1)} fill="#f4eedc" />
						<Cut pts={ngon(0, -40, 10, 9, 8, 2)} fill="#2a1a12" />
					</Obj>
				</g>
			)}
			<Toon x={1300} ground={1010} s={1.0} view="q" facing={-1} look={CHEM} pose={{lean: 24, armN: [80, 70], armF: [70, 80], tilt: f > 85 ? Math.sin(f / 4) * 10 : 0}} seed={161} mood={f > 85 ? 'tense' : 'focus'} />
			{f > 54 && (
				<g transform={`translate(560 330) scale(${pop(f, 54, 14)})`}>
					<Obj r={7}><Cut pts={ngon(0, 0, 150, 150, 24, 3, 0.01)} fill="#e8f4e8" />{Array.from({length: 7}, (_, i) => <Cut key={i} pts={ngon(nz(f / 30, i) * 80, nz(f / 33, i + 9) * 80, 14, 10, 8, i)} fill="#8ac07a" />)}</Obj>
					<Label x={0} y={20} text="?" size={110} font={SANS} weight={700} color="#c0322a" o={prog(f, 97, 109)} />
				</g>
			)}
		</World>
	);
};

// S19 — Cleland noticed something that didn't fit
export const S19: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -40, 1.1], [d, 260, 40, 1.4]]);
	return (
		<Morgue cam={cam} id="m19" uncover={0.4}>
			<Toon x={1380} ground={1010} s={1.05} view="q" facing={-1} look={LOOKS.cleland} pose={{armN: [40, 120], armF: [20, 30], lean: 8, tilt: 10 + nz(f / 25, 3) * 4}} seed={171} mood="focus" talking={f > 85} />
			<Thought x={1320} y={40} w={380} h={240} tx={1390} ty={380} p={prog(f, 53, 66)} seed={6}>
				<Label x={1510} y={190} text="no encaja..." size={40} font={TYPE} color="#7a1f1a" />
			</Thought>
		</Morgue>
	);
};

// S19b — a man who supposedly spent the day walking along the coast
export const S19b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -200, 100, 1.1], [d, 100, 100, 1.2]]);
	const x = 400 + f * 6;
	return (
		<SeaBeach tod="day" cam={cam}>
			{Array.from({length: Math.floor(f / 6)}, (_, i) => <ellipse key={i} cx={400 + i * 36 + (i % 2) * 10} cy={960 + (i % 2) * 14} rx={12} ry={6} fill="#c8a878" opacity={0.7} />)}
			<Toon x={x} ground={960} s={1.0} view="side" facing={1} look={LOOKS.man} pose={walkPose(f / 22, 1, 3)} seed={3} mood="calm" />
			<Label x={1400} y={300} text="¿todo el día?" size={44} font={TYPE} color="#2a1a12" o={prog(f, 20, 34)} />
		</SeaBeach>
	);
};

// S19c — his shoes were clean, as if freshly polished
export const S19c: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.25], [d, 0, 0, 1.1]]);
	const hand = handPath(f, [[0, 1700, 1200], [30, 1180, 640], [80, 1300, 560], [d, 1500, 900]], 9);
	return (
		<Table cam={cam} id="t19c" cloth="#5a5a6a" fg={<><TopHand from={[1900, 1300]} to={hand} sleeve="#f2f4f6" skin="#efc3a0" /><On x={hand[0] - 60} y={hand[1] - 120} lift={0.3}><Magnifier x={0} y={0} r={120} /></On></>}>
			{[-1, 1].map((sd) => (
				<On key={sd} x={960 + sd * 170} y={540} r={sd * 8}>
					<Cut pts={[[-70, 160], [-80, -60], [-50, -170], [50, -170], [80, -60], [70, 160]]} fill="#1e1418" />
					<Cut pts={[[-40, -150], [40, -150], [30, -60], [-30, -60]]} fill="#3a2a2a" />
					<ellipse cx={-30} cy={-100} rx={18} ry={40} fill="#ffffff" opacity={0.35} />
				</On>
			))}
			{f > 32 && Array.from({length: 5}, (_, i) => {
				const t = (f + i * 9) % 30;
				const sc = Math.sin((t / 30) * Math.PI);
				return <path key={i} transform={`translate(${800 + (i * 97) % 340} ${400 + (i * 61) % 300}) scale(${sc * 1.4})`} d="M 0 -20 L 5 -5 L 20 0 L 5 5 L 0 20 L -5 5 L -20 0 L -5 -5 Z" fill="#ffffff" />;
			})}
			{f > 79 && (
				<On x={480} y={300} s={pop(f, 79, 12)}>
					<Cut pts={ngon(0, 0, 70, 70, 16, 1)} fill="#c8a040" />
					<Cut pts={ngon(0, 0, 54, 54, 16, 2)} fill="#2a1a12" />
					<Label x={0} y={8} text="BETÚN" size={20} font={SANS} weight={700} color="#c8a040" />
				</On>
			)}
			<TopMug x={300} y={860} seed={8} />
			<Pencil x={1600} y={260} r={-40} />
		</Table>
	);
};

// S20 — maybe he died somewhere else... only a conjecture
export const S20: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 40, 20, 1.08]]);
	const carP = prog(f, 75, 140);
	return (
		<Office cam={cam} id="o20">
			<Toon x={420} ground={1000} s={1.05} view="q" facing={1} look={LOOKS.cleland} pose={{armN: f > 40 ? [110, 30] : [40, 80], armF: [30, 60], handN: 'open'}} seed={181} talking={f < 140} mood="focus" />
			<OfficeDesk x={760} w={760} />
			<Toon x={1640} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [50, 100], armF: [40, 110], tilt: nz(f / 30, 2) * 5}} seed={182} mood={f > 146 ? 'tense' : 'focus'} />
			<Thought x={560} y={30} w={760} h={330} tx={500} ty={420} p={prog(f, 52, 66)} seed={7}>
				<rect x={560} y={240} width={760} height={140} fill="#e8c890" />
				<rect x={560} y={30} width={760} height={210} fill="#1a2460" />
				<g transform={`translate(${lerp(640, 1180, carP)} 300) scale(0.5)`}><Car x={0} y={0} c="#2a2a3a" roll={f * 8} /></g>
				<path d={`M 700 300 Q 940 200 1200 300`} stroke="#c0322a" strokeWidth={5} strokeDasharray="12 10" fill="none" />
				<Label x={700} y={110} text="¿otro sitio?" size={36} font={TYPE} color="#fff4dc" />
			</Thought>
			{f > 146 && <g transform="translate(960 560)"><Stamp text="SOLO UNA CONJETURA" p={prog(f, 146, 160)} w={620} /></g>}
		</Office>
	);
};

const Station: React.FC<{cam: {x: number; y: number; z: number}; id: string; clock?: [number, number]; children: React.ReactNode; clerk?: React.ReactNode}> = ({cam, id, clock = [10, 5], children, clerk}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000" under={<StationUnder />} light={<Lighting id={id} ambient={0.3} lights={stationLights()} />}>
			<StationClock x={960} y={-10} hh={clock[0]} mm={clock[1]} />
			<Board x={260} y={140} rows={['10:40 MELBOURNE', '11:15 PT ADELAIDE', '11:50 GLENELG']} />
			<Cloakroom x={700} w={900} behind={clerk} />
			<Steam x={1800} y={500} />
			<Pigeons x={150 + (f % 200) * 0.2} y={SFLOOR + 30} n={3} seed={4} />
			{children}
		</World>
	);
};

// S21 — 14 January 1949
export const S21: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -200, 20, 1.15], [d, 0, 0, 1.0]]);
	const ped = (x0: number, v: number, look: keyof typeof LOOKS, seed: number, gy: number) => <Toon key={seed} x={x0 + f * v} ground={gy} s={1.0} view="side" facing={v > 0 ? 1 : -1} look={LOOKS[look]} pose={walkPose(f / 22 + seed, 1, seed)} seed={seed} holdN={seed % 2 ? <Suitcase x={0} y={60} s={0.4} seed={seed} /> : undefined} />;
	return (
		<Station cam={cam} id="s21">
			{ped(-200, 4, 'walker', 191, 1060)}
			{ped(2100, -3.6, 'woman', 192, 1080)}
			{ped(600, 3, 'walker2', 193, 1040)}
			<Calendar x={1500} y={260} from="1" to={f > 30 ? '14' : '1'} p={prog(f, 20, 36)} month={f > 24 ? 'ENE 1949' : 'DIC 1948'} s={0.9} />
		</Station>
	);
};

// S21b — a suitcase in the cloakroom of Adelaide station
export const S21b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 60, 1.35], [d, 60, 80, 1.5]]);
	const lift = prog(f, 5, 25);
	return (
		<Station cam={cam} id="s21b" clerk={<Toon x={1080} ground={COUNTER + 200} s={0.95} view="front" look={LOOKS.clerk} pose={{armN: [60 + lift * 30, 60], armF: [60 + lift * 30, 60]}} seed={201} talking={f > 50} />}>
			<Suitcase x={1080} y={COUNTER - 12 - (1 - lift) * 140} s={1.2} tag="Nº 13" />
			<Toon x={1500} ground={1060} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [40 + nz(f / 30, 1) * 10, 80]}} seed={202} mood="focus" />
			{f > 52 && <Label x={1080} y={300} text="ESTACIÓN DE ADELAIDA" size={40} font={SANS} weight={700} color="#4a3424" o={prog(f, 52, 64)} />}
		</Station>
	);
};

// S22 — someone had left it there just after eleven in the morning
export const S22: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 100, 0, 1.2], [d, 0, 30, 1.25]]);
	const x = Math.min(1180, 1900 - f * 9);
	const handed = f > 90;
	return (
		<Station cam={cam} id="s22" clock={[11, 5]} clerk={<Toon x={1000} ground={COUNTER + 200} s={0.95} view="q" facing={1} look={LOOKS.clerk} pose={{armN: handed ? [80, 30] : [30, 60]}} seed={211} talking={f > 40 && f < 80} />}>
			<Toon x={x} ground={1060} s={1.05} view={x > 1180 ? 'side' : 'back'} facing={-1} look={{...LOOKS.man, jacket: '#3a3446'}} pose={x > 1180 ? walkPose(f / 22, 1, 4) : {armN: [handed ? 10 : 70, 30]}} seed={212} />
			<Suitcase x={handed ? 1080 : x - 60} y={handed ? COUNTER - 12 : 1000} s={handed ? 1 : 0.7} />
			{f > 77 && <g transform={`translate(1500 180) scale(${pop(f, 77, 14)})`}><Obj r={5}><Cut pts={rect(-110, -40, 220, 80, 1)} fill="#2a2a2a" /><Label x={0} y={16} text="11:05" size={46} font={SANS} weight={700} color="#f4d060" /></Obj></g>}
		</Station>
	);
};

// S22b — 30 November: the day before the body was found
export const S22b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.2], [d, 0, 0, 1.08]]);
	const write = prog(f, 0, 40);
	const hand = handPath(f, [[0, 900, 640], [40, 1280, 640], [60, 1400, 900], [d, 1800, 1300]], 3);
	return (
		<Table cam={cam} id="t22b" fg={<TopHand from={[1900, 1300]} to={hand} sleeve="#3a3a52" skin="#e2b08a" pinch={0.8} />}>
			<On x={900} y={520} r={-3}>
				<Cut pts={rect(-480, -300, 960, 600, 1)} fill="#f4eedc" />
				<rect x={-2} y={-300} width={4} height={600} fill="#c8b890" />
				{Array.from({length: 12}, (_, i) => <rect key={i} x={-460} y={-250 + i * 44} width={920} height={2} fill="#9ab8d8" />)}
				<Label x={-440} y={-270} text="CONSIGNA · REGISTRO" size={26} font={TYPE} anchor="start" color="#7a1f1a" />
				<Label x={40} y={100} text="30 nov 1948 · 11:05 · maleta marrón" size={30} font={TYPE} anchor="start" color="#2a3a6a" o={write} />
			</On>
			{f > 49 && (
				<g transform={`translate(400 280) scale(${pop(f, 49, 14)})`}>
					<Obj r={6}>
						<Cut pts={rect(-110, -70, 220, 160, 1)} fill="#f4eedc" />
						<Label x={0} y={50} text="30 NOV" size={50} font={SANS} weight={700} color="#2a1a12" />
					</Obj>
					<path d="M 120 0 L 330 0" stroke="#c0322a" strokeWidth={8} strokeDasharray={`${prog(f, 56, 74) * 210} 300`} />
					{f > 74 && <g transform={`translate(440 0) scale(${pop(f, 74, 12)})`}><Obj r={6}><Cut pts={rect(-110, -70, 220, 160, 2)} fill="#c0322a" /><Label x={0} y={50} text="1 DIC" size={50} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
				</g>
			)}
			<TopMug x={1650} y={300} seed={5} />
		</Table>
	);
};
