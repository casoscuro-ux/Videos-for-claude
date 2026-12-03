import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light, Lighting} from '../kit/light';
import {Look, LOOKS, nz, seated, Toon, walkPose} from '../kit/toon';
import {Book, Bust, Stamp} from '../kit/props';
import {TopHand} from '../kit/motion';
import {Calendar, flashAt, Mic, Monitor} from '../kit/sets2';
import {Bird, Cloud, Crowd, Plant, Tree, Wall} from '../kit/world';
import {SANS, SERIF, TYPE} from '../kit/fonts';
import {BankerLamp, Corkboard, Smoke, WallClock} from '../env/office';
import {Fence, HouseFront, Pigeons, StreetLamp} from '../env/street';
import {Suitcase} from '../env/station';
import {Bench, LabUnder, labLights, Microscope, OpLamp} from '../env/lab';
import {EvTag, handPath, On, Pencil, TopMug} from '../env/table';
import {World, S, pop, prog, lerp} from './common';
import {Office, Table} from './s1';

const JESS = LOOKS.jessica;
const KID = (i: number): Look => ({...LOOKS.webb, hair: ['#a8622e', '#5a3a24', '#c8843a', '#3a2a24', '#8a5a34', '#a8622e'][i], jacket: ['#6a5a4a', '#4a5a6a', '#7a4a3a', '#5a6a4a', '#6a4a5a', '#8a7a5a'][i], tie: undefined, sweater: true});

// Moseley Street, Glenelg: house front with garden, pavement, lamp
const Moseley: React.FC<{cam: {x: number; y: number; z: number}; id: string; door?: number; night?: boolean; children: React.ReactNode; lights?: Light[]}> = ({cam, id, door = 0, night, children, lights = []}) => (
	<World
		cam={cam}
		bg="#000"
		sky={<><rect x={-800} y={-600} width={3600} height={1800} fill={night ? '#1a2460' : '#9ad0f0'} />{!night && <><Cloud x={100} y={90} s={0.8} seed={4} speed={0.3} /><Bird x={1300} y={150} s={0.5} seed={3} /></>}</>}
		under={<><rect x={-800} y={940} width={3600} height={600} fill="#d8ccb4" /><rect x={-800} y={760} width={3600} height={180} fill="#6aa84a" /><rect x={-800} y={1000} width={3600} height={14} fill="#e8e0cc" /><rect x={-800} y={1014} width={3600} height={600} fill="#6a6a78" /></>}
		light={<Lighting id={id} ambient={night ? 0.55 : 0.08} lights={night ? [{k: 'cone', x: 1765, y: 600, spread: 70, len: 520, c: '#ffd98a'}, {k: 'pt', x: 1100, y: 700, r: 200, c: '#ffd98a'}, ...lights] : [{k: 'pt', x: 960, y: 300, r: 1500, c: '#fff4d8'}, ...lights]} />}
	>
		<HouseFront x={960} ground={880} door={door} night={night} />
		<Fence x0={-700} x1={2600} y={960} gap={[820, 1100]} />
		<Obj r={4}><Cut pts={rect(1150, 820, 150, 40, 1)} fill="#f4eedc" /><Label x={1225} y={850} text="MOSELEY ST" size={20} font={SANS} weight={700} color="#2a3a4a" /></Obj>
		<StreetLamp x={1700} on={night} />
		{children}
	</World>
);

// S37 — the number belonged to a nurse called Jessica Thomson
export const S37: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 80, 1.0], [d, 0, 80, 1.1]]);
	const x = Math.max(980, 1900 - f * 10);
	return (
		<Moseley cam={cam} id="m37" door={x <= 980 ? prog(f, 92, 110) : 0}>
			<Toon x={x} ground={985} s={1.05} view={x > 980 ? 'side' : 'back'} facing={-1} look={JESS} pose={x > 980 ? walkPose(f / 22, 1, 3) : {armN: [70, 30]}} seed={321} mood="calm" />
			{f > 22 && <g transform={`translate(560 300) scale(${pop(f, 22, 14)})`}><Obj r={6}><Cut pts={rect(-200, -50, 400, 100, 2)} fill="#f4eedc" /><Label x={0} y={-10} text="enfermera" size={30} font={TYPE} color="#7a1f1a" /><Label x={0} y={30} text={f > 53 ? 'Jessica Thomson' : '…'} size={38} font={SERIF} color="#2a1a12" /></Obj></g>}
		</Moseley>
	);
};

// S37b — she lived about 400 metres from where the body was found
export const S37b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.15], [d, 0, 0, 1.0]]);
	const r = prog(f, 25, 64);
	const hand = handPath(f, [[0, 1700, 1200], [25, 760, 520], [64, 760 + 420 * 0.9, 520 + 420 * 0.3], [d, 1400, 900]], 4);
	return (
		<Table cam={cam} id="t37b" cloth="#c8c0a8" fg={<TopHand from={[1900, 1300]} to={[hand[0] + 40, hand[1] + 40]} sleeve="#2f2a40" skin="#e0a880" pinch={0.8} />}>
			<On x={960} y={540}>
				<Cut pts={rect(-700, -420, 1400, 840, 1)} fill="#efe6cf" />
				<Cut pts={[[-700, -420], [-380, -420], [-300, 420], [-700, 420]]} fill="#8fb9cc" />
				<Cut pts={[[-380, -420], [-330, -420], [-250, 420], [-300, 420]]} fill="#e8d4a0" />
				{Array.from({length: 7}, (_, i) => <rect key={i} x={-240} y={-380 + i * 120} width={920} height={14} fill="#d8c8a8" />)}
				{Array.from({length: 6}, (_, i) => <rect key={i} x={-200 + i * 160} y={-420} width={14} height={840} fill="#d8c8a8" />)}
				<Label x={-500} y={0} text="Golfo" size={30} font={TYPE} color="#2a4a6a" rot={-80} />
				<Label x={200} y={-300} text="Moseley St" size={26} font={TYPE} color="#5a4a3a" />
			</On>
			<On x={640} y={600}><Cut pts={ngon(0, 0, 18, 18, 8, 1)} fill="#c0322a" /></On>
			<Label x={640} y={660} text="cuerpo" size={26} font={TYPE} color="#7a1f1a" />
			<On x={1018} y={726}><Cut pts={[[-26, 10], [0, -18], [26, 10], [20, 26], [-20, 26]]} fill="#3a6a9a" /></On>
			<Label x={1060} y={780} text="casa de Jessica" size={26} font={TYPE} color="#2a3a6a" anchor="start" />
			<line x1={640} y1={600} x2={lerp(640, 1018, r)} y2={lerp(600, 726, r)} stroke="#c0322a" strokeWidth={6} strokeDasharray="14 8" />
			{f > 39 && <g transform={`translate(860 580) rotate(18) scale(${pop(f, 39, 12)})`}><Obj r={5}><Cut pts={rect(-80, -30, 160, 60, 1)} fill="#c0322a" /><Label x={0} y={12} text="400 m" size={34} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			<TopMug x={1700} y={260} seed={2} />
		</Table>
	);
};

// S38 — at her door, she told police she didn't know that man
export const S38: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 100, 40, 1.25], [d, 60, 40, 1.4]]);
	const no = f > 44 ? Math.sin(f / 4) * 10 : 0;
	return (
		<Moseley cam={cam} id="m38" door={1} night>
			<Toon x={960} ground={880} s={1.0} view="q" facing={1} look={JESS} pose={{armN: [20, 100], armF: [30, 110], tilt: no}} seed={331} talking={f < 90} mood="tense" />
			<Toon x={1300} ground={985} s={1.05} view="q" facing={-1} look={LOOKS.police} pose={{armN: [90, 20]}} seed={332} holdN={<g transform="translate(10 -10)"><Obj r={3}><Cut pts={rect(-36, -26, 72, 52, 1)} fill="#f8f4ea" /><rect x={-28} y={-18} width={56} height={36} fill="#a8a094" /></Obj></g>} />
			<Toon x={1460} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [20, 60]}} seed={333} mood="focus" />
			{f > 44 && <g transform={`translate(760 360) scale(${pop(f, 44, 14)})`}><Obj r={6}><Cut pts={ngon(0, 0, 170, 70, 14, 3)} fill="#f4eedc" /><Label x={0} y={12} text="No lo conozco." size={34} font={TYPE} color="#2a1a12" /></Obj></g>}
		</Moseley>
	);
};

// Police room where the plaster bust is kept under a cloth
const BustRoom: React.FC<{cam: {x: number; y: number; z: number}; id: string; cloth?: number; children: React.ReactNode}> = ({cam, id, cloth = 0, children}) => (
	<Office cam={cam} id={id} night back={<><WallClock x={300} y={200} hh={15} mm={20} /><Corkboard x={1300} y={160} w={420} h={300} items={5} seed={4} /></>}>
		<Obj r={6} dropO={0.35}><Cut pts={rect(700, 700, 520, 240, 1)} fill="#6a4228" /><Cut pts={rect(680, 680, 560, 30, 2)} fill="#8a5a3a" /></Obj>
		<g transform="translate(960 680) scale(0.9)"><Obj r={6}><Bust /></Obj></g>
		{cloth < 1 && (
			<g transform={`translate(${cloth * 500} ${-cloth * 120}) rotate(${cloth * 40} 960 600)`}>
				<Obj r={5}><Cut pts={[[820, 690], [860, 520], [920, 490], [1000, 490], [1060, 520], [1100, 690]]} fill="#e8e4dc" /></Obj>
			</g>
		)}
		<BankerLamp x={760} y={680} />
		{children}
	</Office>
);

// S39 — the detective showed her the plaster bust made with the dead man's face
export const S39: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 40, 1.05], [d, 0, -20, 1.3]]);
	const cloth = prog(f, 43, 63);
	return (
		<BustRoom cam={cam} id="b39" cloth={cloth}>
			<Toon x={1330} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: f > 40 && f < 70 ? [100, 20] : [30, 60]}} seed={341} talking={f < 40} mood="focus" />
			<Toon x={560} ground={1000} s={1.0} view="q" facing={1} look={JESS} pose={{armN: [20, 30], armF: [10, 30], eye: [0.8, 0.2]}} seed={342} mood={f > 80 ? 'shock' : 'calm'} />
			{f > 87 && <g transform={`translate(960 320) scale(${pop(f, 87, 12)})`}><Obj r={5}><Cut pts={rect(-150, -30, 300, 60, 2)} fill="#f4eedc" /><Label x={0} y={12} text="rostro del muerto" size={30} font={TYPE} color="#7a1f1a" /></Obj></g>}
		</BustRoom>
	);
};

// S39b — he described her as close to fainting; the technician who made the cast...
export const S39b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -360, 40, 1.6], [70, -380, 40, 1.7], [76, 0, 40, 1.05], [d, 60, 40, 1.12]]);
	const sway = f < 76 ? Math.sin(f / 7) * prog(f, 30, 50) * 14 : 0;
	const tx = Math.min(1600, -300 + Math.max(0, f - 76) * 30);
	return (
		<BustRoom cam={cam} id="b39b" cloth={1}>
			<Toon x={560} ground={1000} s={1.0} view="q" facing={1} look={JESS} pose={{armN: [150, 150], armF: [20, 30], lean: -sway, tilt: sway * 0.6}} seed={342} mood="shock" closed={f > 44 && f < 70} />
			<Toon x={1330} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [80 + sway, 20], armF: [60, 30]}} seed={341} mood="tense" />
			{f > 44 && f < 76 && [0, 1, 2].map((i) => <circle key={i} cx={560 + Math.cos(f / 5 + i * 2) * 60} cy={430 + Math.sin(f / 5 + i * 2) * 20} r={8} fill="#f4d04a" />)}
			{f > 76 && <Toon x={tx} ground={1010} s={1.0} view={tx < 1600 ? 'side' : 'q'} facing={tx < 1600 ? 1 : -1} look={{...LOOKS.cleland, hair: '#3a2a24', style: 'short', glasses: false}} pose={tx < 1600 ? walkPose(f / 20, 1, 4) : {armN: [100, 20], handN: 'point'}} seed={343} talking={f > 100} />}
			{f > 90 && <g transform={`translate(1580 300) scale(${pop(f, 90, 14)})`}><Obj r={5}><Cut pts={rect(-140, -30, 280, 60, 2)} fill="#f4eedc" /><Label x={0} y={12} text="el técnico" size={32} font={TYPE} color="#7a1f1a" /></Obj></g>}
		</BustRoom>
	);
};

// S39c — she looked away and never looked at it again
export const S39c: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -200, 60, 1.35], [d, -240, 60, 1.45]]);
	const turn = f > 26;
	return (
		<BustRoom cam={cam} id="b39c" cloth={1}>
			<Toon x={560} ground={1000} s={1.0} view={turn ? 'q' : 'q'} facing={turn ? -1 : 1} look={JESS} pose={{armN: [130, 150], armF: [40, 80], lean: turn ? 6 : 0}} seed={342} mood="sad" closed={f > 67} />
			<Toon x={1330} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [30, 50]}} seed={341} mood="focus" />
			{f > 67 && <Label x={560} y={330} text="no volvió a mirarlo" size={36} font={TYPE} color="#f4e8c8" o={prog(f, 67, 80)} />}
		</BustRoom>
	);
};

// S40 — she asked that her name not be recorded, and police agreed
export const S40: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.1], [d, 0, 0, 1.0]]);
	const black = prog(f, 35, 67);
	const pen = handPath(f, [[0, 1600, 900], [35, 780, 520], [67, 1180, 520], [d, 1500, 800]], 3);
	return (
		<Table cam={cam} id="t40" fg={<TopHand from={[1900, 1300]} to={[pen[0] + 60, pen[1] + 60]} sleeve="#4a5a7a" skin="#e8b892" pinch={0.8} />}>
			<On x={960} y={540} r={-2}>
				<Cut pts={rect(-500, -320, 1000, 640, 1)} fill="#f4eedc" />
				<Label x={-460} y={-250} text="DECLARACIONES · CASO SOMERTON" size={28} font={TYPE} anchor="start" color="#7a1f1a" />
				{Array.from({length: 8}, (_, i) => <rect key={i} x={-460} y={-190 + i * 60} width={900 - (i % 3) * 120} height={6} fill="#8a7a6a" />)}
				<Label x={-180} y={-12} text="Jessica Thomson" size={40} font={SERIF} anchor="start" color="#2a1a12" />
				<rect x={-190} y={-50} width={440 * black} height={52} fill="#1a1a22" />
			</On>
			<Pencil x={pen[0]} y={pen[1]} r={-30} />
			{f > 91 && <g transform="translate(1300 850)"><Stamp text="ACEPTADO" p={prog(f, 91, 106)} w={360} /></g>}
			<TopMug x={260} y={860} seed={9} />
		</Table>
	);
};

// S41 — decades later her daughter said on television that her mother knew who he was
export const S41: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d * 0.5, 0, 0, 1.08], [d, -40, -120, 1.5]]);
	const flick = 0.85 + nz(f / 3, 2) * 0.15;
	return (
		<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#c89a6a" c2="#c0926a" stripe={60} /><rect x={-800} y={940} width={3600} height={600} fill="#7a5a3a" /></>} light={<Lighting id="v41" ambient={0.55} lights={[{k: 'cone', x: 960, y: 420, dir: 0, spread: 100, len: 700, c: '#a8c8ff', p: flick}, {k: 'pt', x: 1600, y: 500, r: 300, c: '#ffd8a0'}]} />}>
			<Obj r={6} dropO={0.3}><Cut pts={rect(1500, 560, 30, 380, 1)} fill="#4a3a2a" /><Cut pts={[[1420, 560], [1610, 560], [1570, 450], [1460, 450]]} fill="#e8c890" /></Obj>
			<Halo x={1515} y={540} r={120} c="#ffd8a0" />
			<Plant x={200} y={940} s={1.2} seed={3} />
			<Obj r={6} dropO={0.35}><Cut pts={rect(660, 640, 600, 300, 1)} fill="#6a4a2a" /></Obj>
			<Monitor x={960} y={720} w={480} h={320}>
				<rect width={480} height={320} fill="#4a5a8a" opacity={flick} />
				<g transform="translate(240 320)"><Cut pts={[[-140, 0], [-120, -120], [120, -120], [140, 0]]} fill="#5a3a7a" /><Cut pts={ngon(0, -170, 56, 64, 12, 2)} fill="#efc3a0" /><Cut pts={[[-60, -210], [0, -240], [60, -210], [56, -180], [-56, -180]]} fill="#8a8078" /><rect x={-30} y={-180} width={24} height={6} fill="#2a2a2a" /><rect x={6} y={-180} width={24} height={6} fill="#2a2a2a" /><ellipse cx={0} cy={-140} rx={14} ry={4 + Math.abs(Math.sin(f / 3)) * 6} fill="#7a2a2a" /></g>
				<rect y={270} width={480} height={50} fill="#c0322a" />
				<text x={20} y={304} fontSize={26} fontFamily={SANS} fontWeight={700} fill="#fff">LA HIJA DE JESSICA</text>
			</Monitor>
			<Toon x={480} hip={1000} s={1.1} view="back" look={{...LOOKS.walker, hat: undefined}} pose={seated()} seed={351} />
			<Toon x={1440} hip={1000} s={1.05} view="back" look={LOOKS.woman2} pose={seated()} seed={352} />
			{f > 135 && <g transform={`translate(960 160) scale(${pop(f, 135, 14)})`}><Obj r={6}><Cut pts={ngon(0, 0, 330, 80, 16, 3)} fill="#f4eedc" /><Label x={0} y={14} text="«Mi madre sabía quién era»" size={38} font={SERIF} color="#2a1a12" /></Obj></g>}
			{f < 30 && <Label x={960} y={160} text="DÉCADAS DESPUÉS" size={52} font={SANS} weight={700} color="#f4e8c8" o={prog(f, 0, 10) * (1 - prog(f, 22, 30))} />}
		</World>
	);
};

// Sydney 1945: the harbour and the bridge
const Sydney: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode; dusk?: boolean}> = ({cam, id, children, dusk}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000"
			sky={<><rect x={-800} y={-600} width={3600} height={1800} fill={dusk ? '#e8a080' : '#8ac8e8'} /><Cloud x={300} y={100} s={0.8} seed={9} speed={0.3} /><Bird x={1100} y={200} s={0.5} seed={4} /></>}
			far={<Obj r={5} dropO={0}><path d="M 300 560 Q 960 120 1620 560" stroke="#5a5a6a" strokeWidth={30} fill="none" /><path d="M 360 560 Q 960 200 1560 560" stroke="#5a5a6a" strokeWidth={14} fill="none" />{Array.from({length: 16}, (_, i) => <line key={i} x1={400 + i * 75} y1={560} x2={400 + i * 75} y2={560 - Math.sin(((i + 0.5) / 16) * Math.PI) * 300} stroke="#5a5a6a" strokeWidth={6} />)}<Cut pts={rect(200, 420, 120, 160, 1)} fill="#b8a888" /><Cut pts={rect(1600, 420, 120, 160, 2)} fill="#b8a888" /><Cut pts={rect(100, 560, 1720, 18, 3)} fill="#4a4a5a" /></Obj>}
			farDepth={0.5}
			under={<><rect x={-800} y={580} width={3600} height={300} fill="#3a7ab8" />{Array.from({length: 5}, (_, i) => <rect key={i} x={-800 + ((f * (1 + i * 0.3)) % 200)} y={600 + i * 50} width={3600} height={3} fill="#d8f0ff" opacity={0.4} />)}<rect x={-800} y={880} width={3600} height={700} fill="#c8b898" />{Array.from({length: 30}, (_, i) => <rect key={i} x={-800 + i * 130} y={880} width={4} height={700} fill="#a89878" />)}</>}
			light={<Lighting id={id} ambient={0.08} lights={[{k: 'pt', x: 960, y: 300, r: 1500, c: dusk ? '#ffc890' : '#fff4d8'}]} />}>
			<Obj r={4}><Cut pts={rect(-800, 860, 3600, 12, 1)} fill="#f4eedc" />{Array.from({length: 40}, (_, i) => <Cut key={i} pts={rect(-800 + i * 90, 800, 8, 70, i)} fill="#f4eedc" />)}</Obj>
			<Pigeons x={1500} y={990} n={3} seed={5} />
			{children}
		</World>
	);
};

// S42 — Thomson also said that in 1945...
export const S42: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -100, 1.0], [d, 0, 40, 1.1]]);
	return (
		<Sydney cam={cam} id="y42">
			<Toon x={760} ground={1000} s={1.05} view="q" facing={1} look={{...JESS, jacket: '#c8403a', skirt: '#c8403a'}} pose={walkPose(f / 26, 0.6, 2)} seed={361} talking mood="smile" />
			<Toon x={1160} ground={1010} s={1.1} view="q" facing={-1} look={LOOKS.boxall} pose={{armN: [20, 40], armF: [10, 30]}} seed={362} mood="smile" />
			{f > 50 && <g transform={`translate(1600 200) scale(${pop(f, 50, 14)})`}><Obj r={6}><Cut pts={rect(-140, -60, 280, 120, 1)} fill="#f4eedc" /><Label x={0} y={-12} text="SÍDNEY" size={30} font={SANS} weight={700} color="#2a3a6a" /><Label x={0} y={40} text="1945" size={56} font={SANS} weight={700} color="#c0322a" /></Obj></g>}
		</Sydney>
	);
};

// S42b — she had given a copy of the Rubaiyat to a lieutenant called Alf Boxall
export const S42b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 60, 1.35], [d, 0, 40, 1.45]]);
	const give = prog(f, 18, 40);
	return (
		<Sydney cam={cam} id="y42b" dusk>
			<Toon x={800} ground={1000} s={1.05} view="q" facing={1} look={{...JESS, jacket: '#c8403a', skirt: '#c8403a'}} pose={{armN: [40 + give * 50, 20]}} seed={361} mood="smile" holdN={give < 1 ? <g transform="scale(0.25)"><Book /></g> : undefined} />
			<Toon x={1120} ground={1010} s={1.1} view="q" facing={-1} look={LOOKS.boxall} pose={{armN: [give >= 1 ? 80 : 20, 40]}} seed={362} mood="grin" talking={f > 60 && f < 90} holdN={give >= 1 ? <g transform="scale(0.25)"><Book /></g> : undefined} />
			{f > 72 && <g transform={`translate(1150 260) scale(${pop(f, 72, 14)})`}><Obj r={6}><Cut pts={rect(-180, -44, 360, 88, 1)} fill="#f4eedc" /><Label x={0} y={14} text={f > 101 ? 'Tte. Alf Boxall' : 'Teniente…'} size={38} font={SERIF} color="#2a1a12" /></Obj></g>}
			{f > 30 && [0, 1, 2].map((i) => <g key={i} transform={`translate(${960 + i * 30} ${520 - ((f - 30 + i * 15) % 45) * 3}) scale(0.4)`} opacity={1 - ((f - 30 + i * 15) % 45) / 45}><Cut pts={[[0, 10], [-20, -10], [-10, -22], [0, -12], [10, -22], [20, -10]]} fill="#e8435a" /></g>)}
		</Sydney>
	);
};

// S43 — police suspected the dead man was him
export const S43: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -200, -60, 1.3], [d, -100, -40, 1.2]]);
	return (
		<Office cam={cam} id="o43">
			<Obj r={6}>
				<Cut pts={rect(300, 200, 260, 320, 1)} fill="#f8f4ea" /><rect x={320} y={220} width={220} height={240} fill="#a8a094" /><Cut pts={ngon(430, 320, 60, 70, 12, 1)} fill="#d8c8b0" /><Cut pts={[[380, 290], [430, 260], [480, 290], [480, 270], [380, 270]]} fill="#6a6038" /><Label x={430} y={500} text="BOXALL" size={26} font={TYPE} color="#2a1a12" />
			</Obj>
			<Obj r={6}>
				<Cut pts={rect(760, 200, 260, 320, 2)} fill="#f8f4ea" /><rect x={780} y={220} width={220} height={240} fill="#a8a094" /><Cut pts={ngon(890, 320, 60, 70, 12, 2)} fill="#d8c8b0" /><Cut pts={[[840, 280], [890, 256], [940, 280], [940, 270], [840, 270]]} fill="#a8622e" /><Label x={890} y={500} text="SOMERTON" size={26} font={TYPE} color="#2a1a12" />
			</Obj>
			<Label x={660} y={380} text={f > 61 ? '=' : '?'} size={90} font={SANS} weight={700} color="#c0322a" />
			<Toon x={1260} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [130, 10], handN: 'point', lean: -2}} seed={371} talking={f < 80} mood="focus" />
			{f > 70 && <Label x={660} y={620} text="¿es él?" size={50} font={TYPE} color="#c0322a" o={prog(f, 70, 80)} />}
		</Office>
	);
};

// S43b — they found him alive in Sydney, with his book intact
export const S43b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 60, 1.05], [d, 60, 60, 1.2]]);
	return (
		<Moseley cam={cam} id="m43b" door={prog(f, 4, 20)}>
			<Toon x={960} ground={880} s={1.0} view="front" look={LOOKS.boxallOld} pose={{armN: [f > 82 ? 90 : 20, 30], armF: [10, 20]}} seed={381} mood="smile" talking={f > 30 && f < 70} holdN={f > 82 ? <g transform="scale(0.28)"><Book /></g> : undefined} />
			<Toon x={1320} ground={985} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [20, 40]}} seed={382} mood={f > 22 ? 'shock' : 'focus'} />
			<Toon x={1500} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective2} pose={{armN: [40, 90]}} seed={383} mood="shock" />
			{f > 22 && <g transform="translate(1500 300)"><Stamp text="VIVO" p={prog(f, 22, 36)} w={300} color="#2a8a3a" /></g>}
			{f > 49 && <Label x={1500} y={420} text="Sídney" size={40} font={TYPE} color="#2a1a12" o={prog(f, 49, 60)} />}
		</Moseley>
	);
};

// S43c — the last page was still in place
export const S43c: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.15], [d, 120, 120, 1.6]]);
	return (
		<Table cam={cam} id="t43c" fg={<TopHand from={[1900, 1200]} to={[1300, 760]} sleeve="#4a5a4a" skin="#efc3a0" />}>
			<On x={800} y={540} s={1.5}><Book /></On>
			<On x={1100} y={540} s={1.5}>
				<Cut pts={rect(-150, -210, 300, 420, 3)} fill="#f4eedc" />
				{Array.from({length: 6}, (_, i) => <rect key={i} x={-110} y={-160 + i * 40} width={200 - (i % 2) * 50} height={5} fill="#8a7a6a" />)}
				<Label x={20} y={140} text="Tamám Shud" size={30} font={SERIF} color="#2a1a12" />
			</On>
			{f > 16 && <ellipse cx={1130} cy={750} rx={150 * pop(f, 16)} ry={50 * pop(f, 16)} fill="none" stroke="#2a8a3a" strokeWidth={6} />}
			{f > 31 && <path d="M 1300 820 l 30 30 l 60 -70" stroke="#2a8a3a" strokeWidth={14} fill="none" strokeDasharray={`${prog(f, 31, 45) * 140} 200`} />}
			<TopMug x={300} y={860} seed={1} />
		</Table>
	);
};

// Archive with boxes, dust and cobwebs; years fly on the calendar; the suitcase is burnt in 1986
export const S44: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const fire = f >= 85;
	const cam = useCam([[0, 0, 0, 1.0], [80, 0, 0, 1.08], [85, 300, 80, 1.3], [d, 340, 80, 1.4]]);
	const year = Math.round(lerp(1949, 1986, prog(f, 10, 125)));
	const push = prog(f, 90, 125);
	return (
		<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#7a7468" /><rect x={-800} y={940} width={3600} height={600} fill="#5a5448" /></>} light={<Lighting id="a44" ambient={0.5} lights={[{k: 'cone', x: 500, y: 0, spread: 50, len: 1000, c: '#fff0c0', dust: true}, ...(fire ? [{k: 'pt', x: 1400, y: 760, r: 520, c: '#ff8a3a', p: 0.9 + nz(f / 3, 1) * 0.1} as Light] : [])]} />}>
			{[0, 1, 2, 3].map((r) => (
				<Obj key={r} r={5} dropO={0.3}>
					<Cut pts={rect(-200, 220 + r * 190, 1100, 16, r)} fill="#6a5a4a" />
					{Array.from({length: 7}, (_, i) => <g key={i}><Cut pts={rect(-180 + i * 155, 220 + r * 190 - 120, 140, 120, i + r * 9)} fill={['#c8a878', '#b89868', '#d8b888'][(i + r) % 3]} /><Cut pts={rect(-140 + i * 155, 220 + r * 190 - 90, 60, 26, i + 40)} fill="#f4eedc" /></g>)}
				</Obj>
			))}
			<path d="M -200 100 L 0 300 M -200 200 L 0 300 M -100 100 L 0 300" stroke="#e8e4dc" strokeWidth={2} opacity={0.6} />
			<Calendar x={1200} y={150} from={String(year - 1)} to={String(year)} p={(f % 4) / 4} s={0.9} />
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(1300, 600, 300, 340, 1)} fill="#3a3a3a" />
				<Cut pts={rect(1340, 660, 220, 160, 2)} fill={fire ? '#ff8a3a' : '#1a1a1a'} />
				<Cut pts={rect(1420, 200, 60, 400, 3)} fill="#4a4a4a" />
			</Obj>
			{fire && <Smoke x={1450} y={200} n={6} h={240} s={1.5} c="#8a8a8a" seed={3} />}
			{fire && Array.from({length: 6}, (_, i) => <Cut key={i} pts={[[1360 + i * 30, 820], [1375 + i * 30, 760 - Math.abs(nz(f / 4, i)) * 60], [1390 + i * 30, 820]]} fill={i % 2 ? '#ffd040' : '#ff6a2a'} />)}
			{fire && <Halo x={1450} y={740} r={200} c="#ff9a4a" />}
			<Toon x={lerp(900, 1180, push)} ground={1000} s={1.05} view={push < 1 ? 'side' : 'q'} facing={1} look={{...LOOKS.clerk, hat: undefined, jacket: '#5a5a6a'}} pose={fire ? {armN: [70, 20], armF: [60, 20], lean: 10} : {armN: [20, 40]}} seed={391} />
			{fire && <Suitcase x={lerp(1050, 1300, push)} y={lerp(1000, 780, push)} s={0.7} />}
			{!fire && <Label x={1200} y={460} text="EL CASO SE ENFRÍA" size={40} font={SANS} weight={700} color="#f4e8c8" o={prog(f, 5, 25) * (1 - prog(f, 78, 85))} />}
			{f > 112 && <g transform="translate(900 460)"><Stamp text="DESTRUIDA 1986" p={prog(f, 112, 130)} w={520} /></g>}
		</World>
	);
};

// S45 — in 2021 police exhumed the body (West Terrace Cemetery)
export const S45: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -60, 1.0], [d, 100, 40, 1.15]]);
	const dig = Math.sin(f / 6);
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#b8c8d8" /><Cloud x={200} y={120} s={1} seed={6} speed={0.2} c="#e8ecf0" /><Cloud x={1300} y={80} s={0.8} seed={7} speed={0.25} c="#e8ecf0" /></>}
			under={<><rect x={-800} y={620} width={3600} height={1000} fill="#6a9a4a" />{Array.from({length: 40}, (_, i) => <path key={i} d={`M ${-700 + i * 90} ${700 + (i % 5) * 60} l 6 -18 l 6 18`} stroke="#4a7a3a" strokeWidth={3} fill="none" />)}</>}
			light={<Lighting id="c45" ambient={0.15} lights={[{k: 'pt', x: 960, y: 300, r: 1500, c: '#f0f4ff'}]} />}>
			{[-300, 1700, 2200].map((x, i) => <Tree key={i} x={x} y={640} s={1.3} seed={20 + i} leaf="#3a6a3a" />)}
			{Array.from({length: 7}, (_, i) => (
				<Obj key={i} r={5} dropO={0.3}><Cut pts={[[-200 + i * 300, 680], [-200 + i * 300, 560], [-160 + i * 300, 530], [-120 + i * 300, 560], [-120 + i * 300, 680]]} fill="#a8a8a0" /></Obj>
			))}
			<Obj r={6} dropO={0.3}>
				<Cut pts={[[500, 760], [700, 420], [1300, 420], [1500, 760]]} fill="#f4f4f0" />
				<Cut pts={rect(520, 760, 20, 200, 1)} fill="#8a8a8a" /><Cut pts={rect(1460, 760, 20, 200, 2)} fill="#8a8a8a" />
			</Obj>
			<Obj r={6}><Cut pts={[[700, 900], [1300, 900], [1260, 820], [740, 820]]} fill="#4a3424" /><Cut pts={ngon(1400, 920, 120, 50, 12, 3)} fill="#6a4a2a" /></Obj>
			<Obj r={5}><Cut pts={[[860, 820], [860, 680], [900, 650], [940, 680], [940, 820]]} fill="#c8c8c0" /><Label x={900} y={740} text="DESCONOCIDO" size={14} font={SANS} weight={700} color="#4a4a4a" /></Obj>
			<Toon x={760} ground={960} s={1.0} view="q" facing={1} look={{...LOOKS.police, hat: 'cap', jacket: '#3a4a6a'}} pose={{armN: [60 + dig * 30, 40], armF: [50 + dig * 30, 50], lean: 20 + dig * 8}} seed={401} holdN={<g transform="rotate(-30)"><Cut pts={strip([0, 0], [0, 160], 8, 8)} fill="#6a4a2a" /><Cut pts={rect(-24, 150, 48, 50, 1)} fill="#8a8a8a" /></g>} />
			<Toon x={1240} ground={970} s={1.0} view="q" facing={-1} look={{...LOOKS.police, jacket: '#3a4a6a'}} pose={{armN: [60 - dig * 30, 40], lean: 20 - dig * 8}} seed={402} />
			<Toon x={1640} ground={1010} s={1.05} view="q" facing={-1} look={LOOKS.detective2} pose={{armN: [40, 90]}} seed={403} mood="focus" />
			{f > 6 && <g transform={`translate(400 240) scale(${pop(f, 6, 14)})`}><Obj r={6}><Cut pts={rect(-110, -50, 220, 100, 1)} fill="#c0322a" /><Label x={0} y={20} text="2021" size={60} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			{f > 56 && <Label x={1000} y={360} text="EXHUMACIÓN" size={46} font={SANS} weight={700} color="#2a3a4a" o={prog(f, 56, 68)} />}
		</World>
	);
};

// Press conference room (2022)
const Press: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000" under={<><rect x={-800} y={-500} width={3600} height={1440} fill="#2a3a6a" />{Array.from({length: 20}, (_, i) => <rect key={i} x={-800 + i * 200} y={-500} width={100} height={1440} fill="#2f4070" />)}<rect x={-800} y={940} width={3600} height={600} fill="#3a3a4a" /></>}
			light={<Lighting id={id} ambient={0.45} lights={[{k: 'cone', x: 960, y: 0, spread: 60, len: 1000, c: '#fff8e0'}, ...[0, 1, 2].map((i) => ({k: 'pt', x: 500 + i * 450, y: 820, r: 500, c: '#ffffff', p: flashAt(f, i + 3) * 1.5}) as Light)]} />}>
			<Obj r={6}><Cut pts={rect(560, 120, 800, 150, 1)} fill="#f4eedc" /><Label x={960} y={210} text="CASO SOMERTON · 2022" size={48} font={SANS} weight={700} color="#2a3a6a" /></Obj>
			{children}
			<Crowd x0={100} x1={1820} y={1120} rows={2} s={0.9} seed={7} hype={0.3} phones />
		</World>
	);
};

const Podium: React.FC<{x: number}> = ({x}) => (
	<>
		<Obj r={6} dropO={0.35}><Cut pts={[[x - 130, 1000], [x + 130, 1000], [x + 110, 700], [x - 110, 700]]} fill="#6a4a2a" /><Cut pts={rect(x - 140, 690, 280, 26, 1)} fill="#8a5a3a" /><Cut pts={ngon(x, 840, 50, 50, 12, 2)} fill="#d8b040" /></Obj>
		<Mic x={x} y={690} to={[x - 20, 560]} />
	</>
);

// S46 — July 2022: Professor Derek Abbott and the genetic...
export const S46: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, -180, -60, 1.3]]);
	return (
		<Press cam={cam} id="p46">
			<Toon x={760} ground={1000} s={1.05} view="q" facing={1} look={LOOKS.abbott} pose={{armN: [60 + nz(f / 20, 1) * 20, 60]}} seed={411} talking={f > 77} mood="calm" />
			<Podium x={960} />
			<Toon x={1260} ground={1000} s={1.0} view="q" facing={-1} look={LOOKS.fitz} pose={{armN: [20, 40]}} seed={412} mood="smile" />
			{f > 23 && <g transform={`translate(1600 360) scale(${pop(f, 23, 14)})`}><Obj r={6}><Cut pts={rect(-140, -50, 280, 100, 1)} fill="#c0322a" /><Label x={0} y={16} text="JULIO 2022" size={40} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			{f > 92 && <g transform={`translate(560 440) scale(${pop(f, 92, 14)})`}><Obj r={5}><Cut pts={rect(-180, -36, 360, 72, 1)} fill="#f4eedc" /><Label x={0} y={13} text="Prof. Derek Abbott" size={32} font={TYPE} color="#2a1a12" /></Obj></g>}
		</Press>
	);
};

// S46b — genetic genealogist Colleen Fitzpatrick announced a name
export const S46b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 300, -80, 1.45], [d, 340, -100, 1.55]]);
	const open = prog(f, 70, 96);
	return (
		<Press cam={cam} id="p46b">
			<Podium x={960} />
			<Toon x={1260} ground={1000} s={1.0} view="q" facing={-1} look={LOOKS.fitz} pose={{armN: [70, 50], armF: [60, 50]}} seed={412} talking={f > 64} mood="smile" holdN={<Obj r={3}><Cut pts={rect(-50, -36, 100, 72, 1)} fill="#f4eedc" /><Cut pts={[[-50, -36], [0, -36 + 40 * (1 - open)], [50, -36]]} fill="#e8dcc0" /></Obj>} />
			{f > 25 && <g transform={`translate(1600 360) scale(${pop(f, 25, 14)})`}><Obj r={5}><Cut pts={rect(-200, -36, 400, 72, 1)} fill="#f4eedc" /><Label x={0} y={13} text="Colleen Fitzpatrick" size={32} font={TYPE} color="#2a1a12" /></Obj></g>}
			{f > 96 && <g transform={`translate(1260 360) scale(${pop(f, 96, 14)})`}><Obj r={6}><Cut pts={ngon(0, 0, 120, 70, 14, 2)} fill="#f4d04a" /><Label x={0} y={24} text="?" size={80} font={SANS} weight={700} color="#2a1a12" /></Obj></g>}
		</Press>
	);
};

// S47 — DNA from hairs trapped in the plaster bust
export const S47: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [60, -100, -40, 1.4], [d, -120, -60, 1.5]]);
	const pull = prog(f, 62, 86);
	return (
		<World cam={cam} bg="#000" under={<LabUnder c="#d8e4ec" />} light={<Lighting id="l47" ambient={0.4} lights={labLights(860)} />}>
			<OpLamp x={860} y={200} />
			<Bench x={200} w={1500} />
			<g transform={`translate(860 ${610}) scale(0.85)`}><Obj r={6}><Bust /></Obj></g>
			<path d={`M 830 470 q ${-30 - pull * 60} ${-20 - pull * 60} ${-60 - pull * 120} ${-10 - pull * 80}`} stroke="#a8622e" strokeWidth={3} fill="none" />
			<Toon x={600} ground={1010} s={1.0} view="q" facing={1} look={{...LOOKS.fitz, jacket: '#f4f4f0'}} pose={{armN: [110 + pull * 10, 40], lean: 6}} seed={421} mood="focus" holdN={<Cut pts={strip([0, 0], [40, -20], 3, 2)} fill="#c8c8d0" />} />
			<Microscope x={1400} y={610} />
			{f > 29 && (
				<g transform={`translate(1500 300) scale(${pop(f, 29, 14)})`}>
					<Obj r={6}>
						<Cut pts={ngon(0, 0, 150, 150, 20, 2, 0.01)} fill="#1a2a4a" />
						{Array.from({length: 12}, (_, i) => {
							const y = -110 + i * 20;
							const a = Math.sin(i * 0.6 + f / 8) * 60;
							return <g key={i}><line x1={-a} y1={y} x2={a} y2={y} stroke="#8ad0f0" strokeWidth={4} /><circle cx={-a} cy={y} r={7} fill="#f4d04a" /><circle cx={a} cy={y} r={7} fill="#e8608a" /></g>;
						})}
					</Obj>
					<Label x={0} y={200} text="ADN" size={50} font={SANS} weight={700} color="#2a3a4a" />
				</g>
			)}
			{f > 97 && <EvTag x={860} y={260} text="BUSTO DE YESO" s={pop(f, 97, 12)} />}
		</World>
	);
};

// A family tree wall growing node by node
const Tree4000: React.FC<{p: number; focus?: number}> = ({p, focus = 0}) => {
	const f = useCurrentFrame();
	const nodes: [number, number, number][] = [];
	let id = 0;
	for (let lv = 0; lv < 6; lv++) {
		const n = Math.pow(2, lv + 1) + lv * 3;
		for (let i = 0; i < n; i++) nodes.push([80 + ((i + 0.5) / n) * 1760, 120 + lv * 150, id++]);
	}
	const shown = Math.floor(p * nodes.length);
	return (
		<g>
			{nodes.slice(0, shown).map(([x, y, i]) => {
				const lv = Math.floor((y - 120) / 150);
				if (lv === 0) return null;
				const parent = nodes.find((q) => Math.floor((q[1] - 120) / 150) === lv - 1 && Math.abs(q[0] - x) < 1760 / Math.pow(2, lv) + 40);
				return parent ? <line key={`l${i}`} x1={parent[0]} y1={parent[1]} x2={x} y2={y} stroke="#c8a878" strokeWidth={2} /> : null;
			})}
			{nodes.slice(0, shown).map(([x, y, i]) => (
				<Obj key={i} r={3}><Cut pts={rect(x - 14, y - 10, 28, 20, i)} fill={i === nodes.length - 1 && focus > 0 ? '#c0322a' : rnd(i, 1) > 0 ? '#f4eedc' : '#e8dcc0'} /></Obj>
			))}
			{focus > 0 && <circle cx={nodes[nodes.length - 1][0]} cy={nodes[nodes.length - 1][1]} r={40 + Math.sin(f / 5) * 6} fill="none" stroke="#c0322a" strokeWidth={5} opacity={focus} />}
		</g>
	);
};

// S48 — and built a family tree of more than 4,000 people
export const S48: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -100, 1.2], [d, 0, 0, 1.0]]);
	const p = prog(f, 20, 100);
	const n = Math.round(p * 4000);
	return (
		<World cam={cam} bg="#000" under={<><rect x={-800} y={-500} width={3600} height={1440} fill="#3a4a5a" /><rect x={-800} y={940} width={3600} height={600} fill="#2a2a3a" /></>} light={<Lighting id="g48" ambient={0.4} lights={[{k: 'pt', x: 960, y: 500, r: 1000, c: '#fff0d0'}]} />}>
			<Obj r={4}><Cut pts={rect(40, 60, 1840, 880, 1)} fill="#5a4a3a" /></Obj>
			<Tree4000 p={p} />
			<Toon x={1600} ground={1060} s={1.05} view="q" facing={-1} look={LOOKS.fitz} pose={{armN: [130 + Math.sin(f / 10) * 20, 20], handN: 'point'}} seed={431} talking mood="focus" />
			<g transform={`translate(400 960)`}><Obj r={6}><Cut pts={rect(-200, -60, 400, 120, 1)} fill="#c0322a" /><Label x={0} y={22} text={`+${n.toLocaleString('es-ES')}`} size={64} font={SANS} weight={700} color="#fff4dc" /></Obj></g>
			{f > 97 && <Label x={400} y={860} text="personas" size={40} font={TYPE} color="#f4e8c8" o={prog(f, 97, 108)} />}
		</World>
	);
};

// S49 — at the end of the tree, a name: Carl "Charles" Webb
export const S49: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [50, 800, 300, 2.2], [d, 800, 300, 2.3]]);
	return (
		<World cam={cam} bg="#000" under={<><rect x={-800} y={-500} width={3600} height={1440} fill="#3a4a5a" /><rect x={-800} y={940} width={3600} height={600} fill="#2a2a3a" /></>} light={<Lighting id="g49" ambient={0.5} lights={[{k: 'pt', x: 1760, y: 870, r: 400, c: '#fff0d0'}, {k: 'pt', x: 960, y: 500, r: 1000, c: '#fff0d0', p: 0.5}]} />}>
			<Obj r={4}><Cut pts={rect(40, 60, 1840, 880, 1)} fill="#5a4a3a" /></Obj>
			<Tree4000 p={1} focus={prog(f, 30, 50)} />
			<TopHand from={[2200, 1300]} to={[1800, 900]} sleeve="#c8403a" skin="#efc3a0" />
			{f > 55 && (
				<g transform={`translate(1700 760) scale(${pop(f, 55, 14) * 0.5})`}>
					<Obj r={6}>
						<Cut pts={rect(-300, -90, 600, 180, 1)} fill="#f4eedc" />
						<Label x={0} y={-20} text={f > 101 ? 'Carl «Charles»' : f > 91 ? 'Carl' : '…'} size={54} font={SERIF} color="#2a1a12" />
						{f > 133 && <Label x={0} y={56} text="WEBB" size={70} font={SANS} weight={700} color="#c0322a" spacing={8} />}
					</Obj>
				</g>
			)}
		</World>
	);
};

// Footscray, Melbourne, 1905 (sepia street)
const Footscray: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#e8d0a8" /><Cloud x={300} y={100} s={0.9} seed={3} speed={0.2} c="#f4e8d0" /></>}
			under={<><rect x={-800} y={860} width={3600} height={700} fill="#a8906a" />{Array.from({length: 8}, (_, i) => <path key={i} d={`M ${-800 + i * 500} ${920 + (i % 3) * 50} q 100 -10 200 0`} stroke="#8a7050" strokeWidth={4} fill="none" />)}</>}
			light={<Lighting id={id} ambient={0.18} tint="#5a3a2a" lights={[{k: 'pt', x: 960, y: 300, r: 1500, c: '#ffe8c0'}]} />}>
			{[0, 1, 2, 3, 4].map((i) => (
				<Obj key={i} r={5} dropO={0.25}>
					<Cut pts={[[-400 + i * 520, 560], [-160 + i * 520, 400], [80 + i * 520, 560]]} fill="#8a5a3a" />
					<Cut pts={rect(-380 + i * 520, 560, 440, 300, i)} fill={['#d8c0a0', '#c8b090', '#e0c8a8'][i % 3]} />
					<Cut pts={rect(-330 + i * 520, 620, 100, 120, i + 9)} fill="#8ab0c0" />
					<Cut pts={rect(-150 + i * 520, 680, 80, 180, i + 19)} fill="#6a4a2a" />
					<Cut pts={rect(-380 + i * 520, 800, 440, 60, i + 29)} fill="#b8a080" />
					{Array.from({length: 11}, (_, j) => <rect key={j} x={-380 + i * 520 + j * 40} y={800} width={6} height={60} fill="#f4eedc" />)}
				</Obj>
			))}
			<Obj r={5}><g transform={`translate(${-300 + f * 3} 930)`}><Cut pts={rect(-140, -140, 220, 100, 1)} fill="#6a4a2a" /><Cut pts={ngon(-110, -30, 34, 34, 12, 2)} fill="#3a2a1a" /><Cut pts={ngon(40, -30, 34, 34, 12, 3)} fill="#3a2a1a" /><Cut pts={[[80, -110], [220, -90], [220, -70], [80, -80]]} fill="#4a3a2a" /></g></Obj>
			{children}
		</World>
	);
};

// S50 — Webb was born in 1905 in Footscray
export const S50: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 100, 60, 1.12]]);
	return (
		<Footscray cam={cam} id="fs50">
			<Toon x={1100} ground={980} s={1.0} view="q" facing={-1} look={{...LOOKS.dorothy, jacket: '#6a4a3a', skirt: '#5a3a2a'}} pose={{armN: [60, 80], armF: [60, 80], lean: 6}} seed={441} mood="smile" talking={f > 50} holdN={<Obj r={3}><Cut pts={ngon(0, 0, 40, 30, 10, 1)} fill="#f4eedc" /><Cut pts={ngon(-14, -8, 16, 16, 9, 2)} fill="#efc6a2" /></Obj>} />
			<Toon x={1300} ground={990} s={1.05} view="q" facing={-1} look={{...LOOKS.walker2, jacket: '#3a3a3a', hatC: '#2a2a2a'}} pose={{armN: [30, 40]}} seed={442} mood="smile" />
			{f > 38 && <g transform={`translate(560 260) scale(${pop(f, 38, 14)})`}><Obj r={6}><Cut pts={rect(-110, -50, 220, 100, 1)} fill="#c0322a" /><Label x={0} y={20} text="1905" size={60} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			{f > 80 && <g transform={`translate(560 400) scale(${pop(f, 80, 14)})`}><Obj r={5}><Cut pts={rect(-150, -34, 300, 68, 2)} fill="#f4eedc" /><Label x={0} y={12} text="FOOTSCRAY" size={34} font={SANS} weight={700} color="#2a1a12" /></Obj></g>}
		</Footscray>
	);
};

// S50b — a suburb of Melbourne; the youngest of six siblings
export const S50b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 120, 60, 1.25]]);
	return (
		<Footscray cam={cam} id="fs50b">
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Toon key={i} x={560 + i * 160} ground={990} s={0.95 - i * 0.07} view="front" look={KID(i)} pose={{armN: [10 + nz(f / 30, i) * 8, 20], armF: [-10, 20]}} seed={450 + i} mood={i === 5 ? 'grin' : 'smile'} />
			))}
			{f > 63 && <Label x={960} y={260} text="6 hermanos" size={50} font={SANS} weight={700} color="#2a1a12" o={prog(f, 63, 74)} />}
			{f > 49 && <g transform={`translate(1360 ${990 - 380})`}><path d={`M 0 -${60 + pop(f, 49) * 20} l 0 40`} stroke="#c0322a" strokeWidth={8} /><path d="M -18 -40 L 0 -16 L 18 -40" stroke="#c0322a" strokeWidth={8} fill="none" /><Label x={0} y={-100} text="el menor" size={36} font={TYPE} color="#c0322a" /></g>}
			{f > 17 && f < 50 && <Label x={960} y={260} text="MELBOURNE" size={50} font={SANS} weight={700} color="#2a1a12" o={prog(f, 17, 28)} />}
		</Footscray>
	);
};
