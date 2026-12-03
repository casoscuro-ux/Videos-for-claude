import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Light, Lighting} from '../kit/light';
import {Look, LOOKS, nz, seated, Toon, walkPose} from '../kit/toon';
import {Bag, Singlet, Stamp, Tie} from '../kit/props';
import {TopHand} from '../kit/motion';
import {AusMap, ausProj} from '../kit/maps';
import {Calendar, flashAt, Mic, Monitor, Thought} from '../kit/sets2';
import {Bird, Cloud, Confetti, Frame, Pine, Plant, Tree, Wall} from '../kit/world';
import {SANS, SERIF, TYPE} from '../kit/fonts';
import {Cabinet, Corkboard, Phone, Smoke, WallClock} from '../env/office';
import {Suitcase} from '../env/station';
import {Bench} from '../env/lab';
import {On, TopMug} from '../env/table';
import {World, S, pop, prog, lerp} from './common';
import {Office, Table} from './s1';
import {MAN_X, MAN_HIP, SeaBeach, WallBeach} from './beachShot';
import {SEA_MAN} from './s2';
import {Man} from './beachShot';

const WEBB = LOOKS.webb;
const DOT = LOOKS.dorothy;
const SISTER: Look = {...LOOKS.dorothy, hair: '#8a5a34', jacket: '#7a4a6a', skirt: '#7a4a6a'};
const CODE = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];

// Home interior 1940s (Melbourne), warm lamp
const Home: React.FC<{cam: {x: number; y: number; z: number}; id: string; night?: boolean; children: React.ReactNode; lights?: Light[]}> = ({cam, id, night, children, lights = []}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#c8a878" c2="#c0a070" stripe={50} wain="#7a5a3a" wainH={220} /><rect x={-800} y={940} width={3600} height={600} fill="#6a4a2e" /><rect x={300} y={980} width={1300} height={200} fill="#8a3a3a" /></>}
			light={<Lighting id={id} ambient={night ? 0.62 : 0.3} lights={[{k: 'pt', x: 1560, y: 520, r: 380, c: '#ffd8a0', p: 0.9 + nz(f / 5, 2) * 0.05}, ...(night ? [] : [{k: 'quad', pts: [[300, 200], [600, 200], [800, 1000], [200, 1000]], c: '#fff0c0', p: 0.7} as Light]), ...lights]} />}>
			<Obj r={6} dropO={0.3}><Cut pts={rect(300, 200, 300, 360, 1)} fill={night ? '#1a2460' : '#9ad0f0'} />{[0, 1].map((i) => <rect key={i} x={300} y={200 + i * 180} width={300} height={8} fill="#7a5a3a" />)}<rect x={446} y={200} width={8} height={360} fill="#7a5a3a" />{night && <circle cx={520} cy={270} r={22} fill="#fff4d0" />}</Obj>
			<Obj r={6} dropO={0.3}><Cut pts={rect(1540, 600, 30, 340, 1)} fill="#4a3a2a" /><Cut pts={[[1460, 600], [1650, 600], [1610, 490], [1500, 490]]} fill="#e8c890" /></Obj>
			<Halo x={1555} y={580} r={140} c="#ffd8a0" />
			<Frame x={860} y={200} w={200} h={150} c="#c89a3a"><Cut pts={[[880, 330], [960, 240], [1040, 330]]} fill="#6a8a5a" /></Frame>
			<WallClock x={1300} y={240} hh={night ? 23 : 16} mm={20} />
			<Plant x={180} y={940} s={1.1} seed={5} />
			{children}
		</World>
	);
};

// S51 — he worked as a maker of electrical instruments
export const S51: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 140, -40, 1.3]]);
	const solder = f > 20 && f % 30 < 18;
	return (
		<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#8a8a7a" /><rect x={-800} y={940} width={3600} height={600} fill="#4a4a42" /></>} light={<Lighting id="w51" ambient={0.4} lights={[{k: 'cone', x: 1000, y: 100, spread: 60, len: 800, c: '#fff0c0', dust: true}, ...(solder ? [{k: 'pt', x: 1080, y: 600, r: 120, c: '#a8d8ff', p: 0.8} as Light] : [])]} />}>
			{[0, 1, 2].map((r) => <Obj key={r} r={4}><Cut pts={rect(200, 200 + r * 120, 520, 12, r)} fill="#6a4a2a" />{Array.from({length: 4}, (_, i) => <g key={i}><Cut pts={rect(220 + i * 120, 120 + r * 120, 100, 80, i + r * 5)} fill="#2a2a2a" /><Cut pts={ngon(270 + i * 120, 160 + r * 120, 32, 22, 12, i)} fill="#f4eedc" /><line x1={270 + i * 120} y1={176 + r * 120} x2={270 + i * 120 + Math.sin(nz(f / 20, i + r * 4) * 1.4) * 28} y2={148 + r * 120} stroke="#c0322a" strokeWidth={3} /></g>)}</Obj>)}
			<Obj r={4}><Cut pts={rect(995, -200, 10, 300, 1)} fill="#3a3a3a" /><Cut pts={[[930, 100], [1070, 100], [1040, 60], [960, 60]]} fill="#3a6a4a" /></Obj>
			<Bench x={700} w={900} top={640} />
			{solder && <Halo x={1080} y={620} r={60} c="#d8f0ff" />}
			{solder && Array.from({length: 5}, (_, i) => <line key={i} x1={1080} y1={620} x2={1080 + Math.cos(i * 1.3 + f) * 40} y2={620 + Math.sin(i * 1.3 + f) * 40} stroke="#fff4a0" strokeWidth={3} />)}
			<Smoke x={1080} y={610} n={4} h={120} s={0.7} seed={8} />
			<Toon x={1260} ground={1000} s={1.05} view="q" facing={-1} look={{...WEBB, jacket: '#6a5a3a', tie: undefined}} pose={{armN: [80, 70], armF: [70 + Math.sin(f / 6) * 6, 80], lean: 14}} seed={461} mood="focus" />
			{f > 53 && <g transform={`translate(560 640) scale(${pop(f, 53, 14)})`}><Obj r={5}><Cut pts={rect(-230, -34, 460, 68, 1)} fill="#f4eedc" /><Label x={0} y={12} text="instrumentos eléctricos" size={32} font={TYPE} color="#2a1a12" /></Obj></g>}
		</World>
	);
};

// S52 — in 1941 he married a pharmacist called Dorothy
export const S52: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -60, 1.0], [d, 0, 40, 1.15]]);
	const bell = Math.sin(f / 6) * 20;
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#a8d8f0" /><Cloud x={200} y={100} s={0.8} seed={2} speed={0.3} /><Bird x={1300} y={160} s={0.6} seed={2} /><Bird x={1360} y={130} s={0.4} seed={5} /></>}
			under={<><rect x={-800} y={900} width={3600} height={700} fill="#c8b898" /><rect x={-800} y={860} width={3600} height={40} fill="#6aa84a" /></>} light={<Lighting id="c52" ambient={0.06} lights={[{k: 'pt', x: 960, y: 300, r: 1500, c: '#fff4d8'}]} />}>
			<Obj r={7} dropO={0.25}>
				<Cut pts={rect(560, 300, 800, 600, 1)} fill="#e8dcc8" />
				<Cut pts={[[520, 310], [960, 60], [1400, 310]]} fill="#8a5a4a" />
				<Cut pts={rect(880, -160, 160, 240, 2)} fill="#e8dcc8" />
				<Cut pts={[[860, -150], [960, -300], [1060, -150]]} fill="#8a5a4a" />
				<g transform={`rotate(${bell} 960 -100)`}><Cut pts={[[930, -100], [990, -100], [1000, -30], [920, -30]]} fill="#d8b040" /></g>
				<path d="M 860 900 L 860 600 Q 960 480 1060 600 L 1060 900 Z" fill="#5a3a24" />
				<Cut pts={ngon(960, 420, 60, 60, 16, 3)} fill="#c8a8e8" />
			</Obj>
			<Tree x={300} y={880} s={1.2} seed={8} />
			<Tree x={1650} y={880} s={1.1} seed={9} />
			<Toon x={880} ground={980} s={1.05} view="q" facing={1} look={{...WEBB, jacket: '#2a2a3a'}} pose={{armN: [30, 30], armF: [60, 60]}} seed={471} mood="smile" />
			<Toon x={1040} ground={980} s={1.0} view="q" facing={-1} look={{...DOT, jacket: '#f4f4f0', skirt: '#f4f4f0', shirt: '#f4f4f0'}} pose={{armN: [60, 80], armF: [30, 30]}} seed={472} mood="smile" holdN={<Obj r={3}><Cut pts={ngon(0, 0, 26, 26, 9, 1)} fill="#e8608a" /></Obj>} />
			<Confetti n={50} from={10} seed={3} area={[400, 1520, 900]} />
			{f > 7 && <g transform={`translate(300 200) scale(${pop(f, 7, 14)})`}><Obj r={6}><Cut pts={rect(-110, -50, 220, 100, 1)} fill="#c0322a" /><Label x={0} y={20} text="1941" size={60} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			{f > 77 && <g transform={`translate(1560 220) scale(${pop(f, 77, 14)})`}><Obj r={6}><Cut pts={rect(-120, -60, 240, 120, 1)} fill="#f4eedc" /><Cut pts={[[-20, 30], [20, 30], [20, -10], [8, -24], [8, -40], [-8, -40], [-8, -24], [-20, -10]]} fill="#3a8a4a" /><Label x={0} y={86} text="farmacéutica" size={28} font={TYPE} color="#f4e8c8" /></Obj></g>}
			{f > 115 && <g transform={`translate(1250 360) scale(${pop(f, 115, 14)})`}><Obj r={5}><Cut pts={rect(-110, -30, 220, 60, 2)} fill="#f4eedc" /><Label x={0} y={12} text="Dorothy" size={34} font={SERIF} color="#2a1a12" /></Obj></g>}
		</World>
	);
};

// S53 — she later said he was a loner with changing moods
export const S53: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, -120, 20, 1.15]]);
	const moods = ['calm', 'smile', 'tense', 'sad', 'smile', 'tense'] as const;
	const m = moods[Math.floor(Math.max(0, f - 85) / 8) % moods.length];
	return (
		<Home cam={cam} id="h53">
			<Obj r={6} dropO={0.35}><Cut pts={[[600, 940], [600, 700], [640, 560], [940, 560], [980, 700], [980, 940]]} fill="#6a3a4a" /><Cut pts={rect(560, 760, 460, 100, 1)} fill="#7a4a5a" /></Obj>
			<Toon x={790} hip={790} s={1.0} view="q" facing={1} look={{...WEBB, tie: undefined, sweater: true}} pose={seated({armN: [50, 90], armF: [40, 80]})} seed={481} mood={f > 85 ? m : 'calm'} />
			<Toon x={1500} ground={1000} s={1.0} view="q" facing={-1} look={DOT} pose={{armN: [20, 60], armF: [40, 100], tilt: -6}} seed={482} talking={f < 70} mood="sad" />
			{f > 57 && <g transform={`translate(790 300) scale(${pop(f, 57, 14)})`}><Obj r={5}><Cut pts={rect(-110, -30, 220, 60, 2)} fill="#f4eedc" /><Label x={0} y={12} text="solitario" size={34} font={TYPE} color="#2a1a12" /></Obj></g>}
			{f > 89 && <g transform={`translate(1100 250) scale(${pop(f, 89, 12)})`}>{Math.floor(f / 8) % 2 ? <Obj r={5}><Cut pts={ngon(0, 0, 50, 50, 12, 1)} fill="#f4d04a" /></Obj> : <Obj r={5}><Cut pts={ngon(0, 0, 70, 40, 12, 2)} fill="#8a8aa0" /><path d="M -20 40 l -10 24 M 10 40 l -10 24" stroke="#5a8ad0" strokeWidth={5} /></Obj>}</g>}
		</Home>
	);
};

// S53b — who wrote poems, almost all about death
export const S53b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 140, 60, 1.3], [d, 180, 40, 1.5]]);
	const lines = Math.floor(prog(f, 7, 80) * 6);
	return (
		<Home cam={cam} id="h53b" night lights={[{k: 'pt', x: 1100, y: 640, r: 300, c: '#ffc070', p: 0.9 + nz(f / 3, 1) * 0.1}]}>
			<Obj r={6} dropO={0.35}><Cut pts={rect(860, 700, 520, 240, 1)} fill="#5a3a24" /><Cut pts={rect(840, 680, 560, 26, 2)} fill="#7a4e30" /></Obj>
			<Obj r={4}><Cut pts={rect(1090, 610, 22, 70, 1)} fill="#f4eedc" /><Cut pts={[[1101, 560 + nz(f / 3, 2) * 4], [1112, 600], [1101, 612], [1090, 600]]} fill="#ffd040" /></Obj>
			<Halo x={1101} y={590} r={90} c="#ffc070" />
			<Toon x={960} hip={830} s={1.0} view="q" facing={1} look={{...WEBB, tie: undefined, sweater: true}} pose={seated({armN: [80, 70], armF: [70 + Math.sin(f / 3) * 4, 76], lean: 14})} seed={491} mood="sad" />
			<Obj r={4}><Cut pts={rect(1160, 640, 180, 40, 3)} fill="#f4eedc" /></Obj>
			{f > 17 && <g transform={`translate(1400 340) scale(${pop(f, 17, 14)}) rotate(4)`}>
				<Obj r={6}><Cut pts={rect(-180, -200, 360, 400, 1)} fill="#f4eedc" />{Array.from({length: lines}, (_, i) => <rect key={i} x={-140} y={-150 + i * 50} width={260 - (i % 3) * 50} height={5} fill="#3a3a5a" />)}
					{f > 80 && <Label x={0} y={170} text="…la muerte…" size={34} font={SERIF} color="#7a1f1a" />}</Obj>
			</g>}
			{[0, 1, 2].map((i) => (f > 40 + i * 15 ? <Obj key={i} r={4}><Cut pts={ngon(700 - i * 70, 920, 22, 20, 9, i, 0.25)} fill="#f4eedc" /></Obj> : null))}
		</Home>
	);
};

// S54 — in 1946 she left him
export const S54: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, -100, 0, 1.1]]);
	const x = Math.max(-200, 1100 - Math.max(0, f - 30) * 12);
	return (
		<Home cam={cam} id="h54">
			<Toon x={1500} ground={1000} s={1.0} view="q" facing={-1} look={{...WEBB, tie: undefined, sweater: true}} pose={{armN: [f > 44 ? 60 : 20, 60]}} seed={501} mood="sad" />
			<Toon x={x} ground={1000} s={1.0} view="side" facing={-1} look={{...DOT, jacket: '#5a3a2a', skirt: '#5a3a2a', hat: 'fedora', hatC: '#5a3a2a'}} pose={walkPose(f / 20, f > 30 ? 1 : 0, 4)} seed={502} mood="tense" holdN={<g transform="translate(0 40) scale(0.45)"><Suitcase x={0} y={0} /></g>} />
			<Calendar x={960} y={150} from="1945" to="1946" p={prog(f, 6, 18)} s={0.8} />
		</Home>
	);
};

// S54b — and in 1947 his trail is lost
export const S54b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 200, -40, 1.15]]);
	const x = 400 + f * 7;
	const fade = 1 - prog(f, 75, 120);
	return (
		<World cam={cam} bg="#000" sky={<rect x={-800} y={-600} width={3600} height={1800} fill="#b8bcc8" />}
			under={<><rect x={-800} y={800} width={3600} height={800} fill="#8a8a7a" /><path d="M -800 960 L 2800 960" stroke="#6a6a5a" strokeWidth={80} /></>}
			light={<Lighting id="r54" ambient={0.25} lights={[{k: 'pt', x: 960, y: 400, r: 1200, c: '#f0f0f0'}]} />}>
			{[-200, 300, 1600, 2100].map((x0, i) => <Pine key={i} x={x0} y={800} s={1.1} seed={30 + i} leaf="#4a5a5a" />)}
			{Array.from({length: Math.floor(f / 6)}, (_, i) => <ellipse key={i} cx={400 + i * 42} cy={960 + (i % 2) * 14} rx={12} ry={6} fill="#5a5a4a" opacity={0.6 * (1 - (Math.floor(f / 6) - i) / 20)} />)}
			<g opacity={fade}><Toon x={x} ground={960} s={1.0} view="side" facing={1} look={{...WEBB, hat: 'fedora', hatC: '#3a3a3a', jacket: '#3a3a4a'}} pose={walkPose(f / 22, 1, 6)} seed={511} /></g>
			{Array.from({length: 6}, (_, i) => <ellipse key={i} cx={((i * 400 + f * (1 + i * 0.3)) % 2600) - 300} cy={700 + i * 50} rx={500} ry={70} fill="#e8eaf0" opacity={0.25 + prog(f, 40, 110) * 0.3} />)}
			{f > 14 && <g transform={`translate(400 200) scale(${pop(f, 14, 14)})`}><Obj r={6}><Cut pts={rect(-110, -50, 220, 100, 1)} fill="#c0322a" /><Label x={0} y={20} text="1947" size={60} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			{f > 87 && <Label x={1400} y={300} text="se pierde el rastro" size={44} font={TYPE} color="#2a2a3a" o={prog(f, 87, 100)} />}
		</World>
	);
};

// S55 — Dorothy had settled in South Australia
export const S55: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 0, 0, 1.1]]);
	const p = ausProj(380, 310);
	const mel = p([144.96, -37.81]);
	const ad = p([138.6, -34.93]);
	const t = prog(f, 20, 60);
	const S = 2.2;
	const toW = (q: [number, number]) => [960 + (q[0] - 190) * S, 540 + (q[1] - 170) * S] as [number, number];
	const [mx, my] = toW(mel);
	const [ax, ay] = toW(ad);
	return (
		<Table cam={cam} id="t55" cloth="#4a5a6a" fg={<TopHand from={[1900, 1300]} to={[lerp(mx, ax, t) + 40, lerp(my, ay, t) + 40]} sleeve="#3a8a5a" skin="#f1c7a4" pinch={1} />}>
			<On x={960} y={540} s={S}><AusMap /></On>
			<path d={`M ${mx} ${my} Q ${(mx + ax) / 2} ${Math.min(my, ay) - 120} ${lerp(mx, ax, t)} ${lerp(my, ay, t)}`} stroke="#3a8a5a" strokeWidth={6} strokeDasharray="14 8" fill="none" />
			<On x={mx} y={my}><Cut pts={ngon(0, 0, 14, 14, 8, 1)} fill="#2a3a6a" /></On>
			<Label x={mx + 20} y={my + 40} text="Melbourne" size={26} font={TYPE} anchor="start" color="#2a3a6a" />
			<On x={lerp(mx, ax, t)} y={lerp(my, ay, t)}><Cut pts={[[-20, 10], [0, -16], [20, 10], [14, 24], [-14, 24]]} fill="#3a8a5a" /></On>
			{f > 44 && <Label x={960} y={140} text="AUSTRALIA DEL SUR" size={50} font={SANS} weight={700} color="#f4e8c8" o={prog(f, 44, 56)} />}
			<TopMug x={300} y={860} seed={4} />
		</Table>
	);
};

// S55b — Abbott believes Webb may have travelled to Adelaide to look for her (night train)
export const S55b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 60, 40, 1.12]]);
	const ox = (f * 14) % 400;
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#1a2460" />{Array.from({length: 50}, (_, i) => <circle key={i} cx={(rnd(i, 1) * 0.5 + 0.5) * 2200 - 140} cy={(rnd(i, 2) * 0.5 + 0.5) * 500} r={2} fill="#fff4d0" opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />)}<circle cx={1600} cy={160} r={50} fill="#fff4d0" /></>}
			under={<><rect x={-800} y={760} width={3600} height={800} fill="#2a3a2a" /><rect x={-800} y={830} width={3600} height={20} fill="#5a5a5a" />{Array.from({length: 40}, (_, i) => <rect key={i} x={-800 + i * 100 - ox} y={846} width={40} height={14} fill="#4a3a2a" />)}</>}
			light={<Lighting id="n55" ambient={0.55} lights={[{k: 'pt', x: 900, y: 640, r: 600, c: '#ffd86a', p: 0.7}, {k: 'cone', x: 1580, y: 700, dir: 90, spread: 30, len: 900, c: '#fff0a0'}]} />}>
			{[0, 1, 2].map((i) => <Pine key={i} x={((i * 900 - f * 6) % 2700 + 2700) % 2700 - 400} y={760} s={0.9} seed={i} leaf="#1a3a3a" />)}
			<Obj r={6} dropO={0.2}>
				<Cut pts={rect(1300, 560, 300, 260, 1)} fill="#1a1a22" />
				<Cut pts={rect(1420, 460, 60, 110, 2)} fill="#1a1a22" />
				<Cut pts={ngon(1580, 700, 20, 20, 10, 3)} fill="#fff0a0" />
				<Cut pts={rect(300, 600, 980, 220, 4)} fill="#5a2a2a" />
				{Array.from({length: 6}, (_, i) => <Cut key={i} pts={rect(340 + i * 155, 640, 110, 90, i + 5)} fill="#ffd86a" />)}
				{[400, 700, 1000, 1360, 1500].map((x) => <Cut key={x} pts={ngon(x, 830, 34, 34, 12, x)} fill="#2a2a2a" />)}
			</Obj>
			<svg x={650} y={640} width={110} height={90} overflow="hidden"><g><Toon x={55} hip={190} s={0.5} view="q" facing={1} look={{...WEBB, hat: 'fedora', hatC: '#3a3a3a'}} pose={seated({armN: [40, 80]})} seed={521} mood="focus" /></g></svg>
			<Smoke x={1450} y={460} n={8} h={300} s={2} c="#c8c8d0" seed={5} />
			{f > 66 && <g transform={`translate(960 240) scale(${pop(f, 66, 14)})`}><Obj r={6}><Cut pts={rect(-190, -44, 380, 88, 1)} fill="#f4eedc" /><Label x={0} y={14} text="→ ADELAIDA" size={44} font={SANS} weight={700} color="#2a1a12" /></Obj></g>}
			{f > 88 && <Label x={960} y={380} text="¿para buscarla?" size={40} font={TYPE} color="#f4e8c8" o={prog(f, 88, 100)} />}
		</World>
	);
};

// S56 — Webb's older sister had married a Keane
export const S56: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 60, -20, 1.2]]);
	const card = (x: number, y: number, name: string, t: number, hl?: boolean) =>
		f > t ? (
			<g transform={`translate(${x} ${y}) scale(${pop(f, t, 14)})`}>
				<Obj r={6}><Cut pts={rect(-130, -90, 260, 180, x)} fill={hl ? '#f4d04a' : '#f4eedc'} /><Cut pts={ngon(0, -20, 34, 40, 10, x)} fill="#d8c8b0" /><Label x={0} y={70} text={name} size={30} font={TYPE} color="#2a1a12" /></Obj>
			</g>
		) : null;
	return (
		<Office cam={cam} id="o56" back={<><Corkboard x={140} y={120} w={1300} h={600} items={0} title="FAMILIA WEBB" /><WallClock x={1700} y={180} hh={14} mm={5} /><Cabinet x={1600} floor={930} /></>}>
			{card(420, 380, 'Webb', 0)}
			{card(800, 380, 'hermana', 5)}
			{card(1180, 380, 'KEANE', 75, true)}
			{f > 20 && <path d="M 550 380 L 670 380" stroke="#c0322a" strokeWidth={6} />}
			{f > 60 && <path d={`M 930 380 L ${930 + prog(f, 60, 75) * 120} 380`} stroke="#c0322a" strokeWidth={6} />}
			{f > 60 && <Label x={990} y={350} text="❤" size={40} font={SANS} color="#e8435a" />}
			<Toon x={1500} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [120, 10], handN: 'point'}} seed={531} talking={f > 40} mood="focus" />
			{f > 79 && <ellipse cx={1180} cy={380} rx={170 * pop(f, 79)} ry={120 * pop(f, 79)} fill="none" stroke="#c0322a" strokeWidth={7} />}
		</Office>
	);
};

// S57 — their son, John Keane, died in 1943
export const S57: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.15], [d, 0, -20, 1.3]]);
	return (
		<Home cam={cam} id="h57" night lights={[{k: 'pt', x: 960, y: 640, r: 260, c: '#ffc070'}]}>
			<Obj r={6} dropO={0.35}><Cut pts={rect(700, 700, 520, 240, 1)} fill="#5a3a24" /><Cut pts={rect(680, 680, 560, 26, 2)} fill="#7a4e30" /></Obj>
			<Obj r={6}><Cut pts={rect(860, 420, 200, 260, 1)} fill="#c89a3a" /><Cut pts={rect(880, 440, 160, 220, 2)} fill="#d8d0c0" /><Cut pts={ngon(960, 530, 40, 48, 10, 3)} fill="#efc3a0" /><Cut pts={[[910, 500], [960, 470], [1010, 500], [1010, 488], [910, 488]]} fill="#3a4a6a" /><Cut pts={rect(900, 590, 120, 70, 4)} fill="#4a6a9a" /><Cut pts={[[860, 420], [900, 420], [860, 470]]} fill="#1a1a1a" /></Obj>
			<Obj r={4}><Cut pts={rect(1100, 610, 20, 70, 1)} fill="#f4eedc" /><Cut pts={[[1110, 570 + nz(f / 3, 1) * 3], [1120, 600], [1110, 612], [1100, 600]]} fill="#ffd040" /></Obj>
			<Halo x={1110} y={590} r={80} c="#ffc070" />
			<Toon x={560} ground={1000} s={1.0} view="q" facing={1} look={SISTER} pose={{armN: [130, 150], armF: [40, 60], lean: 6}} seed={541} mood="sad" closed />
			{f > 37 && <g transform={`translate(960 300) scale(${pop(f, 37, 14)})`}><Obj r={5}><Cut pts={rect(-140, -30, 280, 60, 2)} fill="#f4eedc" /><Label x={0} y={12} text="John Keane" size={34} font={SERIF} color="#2a1a12" /></Obj></g>}
			{f > 82 && <g transform={`translate(1450 300) scale(${pop(f, 82, 14)})`}><Obj r={6}><Cut pts={rect(-110, -50, 220, 100, 1)} fill="#1a1a1a" /><Label x={0} y={20} text="† 1943" size={54} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</Home>
	);
};

// S57b — serving in the Royal Australian Air Force
export const S57b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 100, 0, 1.1]]);
	const px = -500 + f * 20;
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#9ac8e8" /><Cloud x={100} y={150} s={1} seed={4} speed={0.5} /><Cloud x={1300} y={90} s={0.8} seed={6} speed={0.6} /></>}
			under={<><rect x={-800} y={780} width={3600} height={800} fill="#8aa86a" /><rect x={-800} y={860} width={3600} height={80} fill="#7a7a7a" />{Array.from({length: 20}, (_, i) => <rect key={i} x={-800 + i * 200} y={896} width={100} height={8} fill="#f4f4f0" />)}</>}
			light={<Lighting id="a57" ambient={0.08} lights={[{k: 'pt', x: 960, y: 300, r: 1500, c: '#fff4d8'}]} />}>
			<Obj r={6} dropO={0.3}><Cut pts={[[-200, 780], [-200, 520], [300, 420], [800, 520], [800, 780]]} fill="#8a8a7a" /><Cut pts={rect(0, 600, 600, 180, 1)} fill="#4a4a42" /></Obj>
			<Obj r={6} dropO={0.2}>
				<g transform={`translate(${px} ${300 - f * 0.6}) rotate(-4)`}>
					<Cut pts={[[-160, 0], [140, -10], [180, 10], [140, 26], [-160, 20]]} fill="#6a7a5a" />
					<Cut pts={[[-20, 0], [60, 0], [10, 120], [-40, 120]]} fill="#5a6a4a" />
					<Cut pts={[[-20, 10], [60, 10], [10, -100], [-40, -100]]} fill="#5a6a4a" />
					<Cut pts={[[-160, 0], [-130, -60], [-110, 0]]} fill="#5a6a4a" />
					<circle cx={10} cy={70} r={18} fill="#1f2a6a" /><circle cx={10} cy={70} r={8} fill="#c0322a" />
					<g transform={`scale(1 ${Math.sin(f)})`}><rect x={176} y={-40} width={6} height={80} fill="#3a3a3a" /></g>
				</g>
			</Obj>
			<Toon x={1300} ground={980} s={1.1} view="q" facing={-1} look={LOOKS.keane} pose={{armN: f > 30 ? [150, 150] : [20, 40], handN: 'open'}} seed={551} mood="smile" />
			{f > 35 && <g transform={`translate(1500 220) scale(${pop(f, 35, 14)})`}><Obj r={6}><Cut pts={rect(-260, -44, 520, 88, 1)} fill="#1f2a6a" /><Label x={0} y={14} text="FUERZA AÉREA AUSTRALIANA" size={30} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</World>
	);
};

// S58 — a relative says the nephew's clothes passed to his uncle after the war
export const S58: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 0, 40, 1.12]]);
	const items = [{el: <Tie c1="#7a3a2a" c2="#2f4b7a" />, s: 0.4}, {el: <Bag />, s: 0.35}, {el: <Singlet />, s: 0.4}];
	return (
		<Home cam={cam} id="h58">
			<Toon x={560} ground={1000} s={1.0} view="q" facing={1} look={SISTER} pose={{armN: [80, 40], armF: [70, 50]}} seed={561} talking={f > 30 && f < 100} mood="sad" />
			<Obj r={6}><Cut pts={rect(640, 640, 220, 150, 1)} fill="#b88a5a" /><Cut pts={[[640, 640], [700, 590], [920, 590], [860, 640]]} fill="#c89a6a" /></Obj>
			<Toon x={1400} ground={1000} s={1.05} view="q" facing={-1} look={{...WEBB, tie: undefined}} pose={{armN: [f > 104 ? 70 : 20, 50]}} seed={562} mood="calm" />
			{items.map((it, i) => {
				const t = prog(f, 84 + i * 12, 110 + i * 12);
				if (t <= 0) return null;
				const x = lerp(750, 1240 - i * 40, t);
				const y = lerp(620, 600 + i * 70, t) - Math.sin(t * Math.PI) * 180;
				return (
					<g key={i} transform={`translate(${x} ${y}) rotate(${(1 - t) * 40}) scale(${it.s})`}>
						<Obj r={8}>{it.el}</Obj>
						{t > 0.6 && <g transform="translate(0 -260) scale(2.4)"><Obj r={3}><Cut pts={[[-40, -14], [30, -14], [44, 0], [30, 14], [-40, 14]]} fill="#f4e8c8" /><Label x={-4} y={7} text="KEANE" size={16} font={TYPE} color="#7a1f1a" /></Obj></g>}
					</g>
				);
			})}
			{f > 71 && <Label x={960} y={160} text="la ropa del sobrino" size={46} font={TYPE} color="#2a1a12" o={prog(f, 71, 84)} />}
			{f > 111 && <g transform={`translate(1650 300) scale(${pop(f, 111, 14)})`}><Obj r={5}><Cut pts={rect(-140, -34, 280, 68, 2)} fill="#c0322a" /><Label x={0} y={12} text="tras la guerra" size={30} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</Home>
	);
};

// S59 — South Australia Police has never verified the identification
export const S59: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 60, 40, 1.15]]);
	return (
		<Office cam={cam} id="o59" back={<>{[0, 1, 2, 3, 4].map((i) => <Cabinet key={i} x={1000 + i * 200} floor={930} open={i === 2 ? prog(f, 100, 130) : 0} />)}<WallClock x={500} y={180} hh={11} mm={30} /></>}>
			<Obj r={6}><Cut pts={rect(200, 300, 600, 110, 1)} fill="#1f2a5a" /><Label x={500} y={370} text="POLICÍA DE AUSTRALIA DEL SUR" size={30} font={SANS} weight={700} color="#f4f4f0" /></Obj>
			<Toon x={1400} ground={1010} s={1.05} view="q" facing={-1} look={{...LOOKS.police, jacket: '#2a3a6a'}} pose={{armN: [90, 40], armF: [80, 50]}} seed={571} mood="focus" holdN={<Obj r={4}><Cut pts={rect(-70, -50, 140, 100, 1)} fill="#d8b878" /><Label x={0} y={8} text="SOMERTON" size={18} font={TYPE} color="#2a1a12" /></Obj>} />
			{f > 70 && <g transform="translate(560 620)"><Stamp text="SIN VERIFICAR" p={prog(f, 70, 86)} w={480} /></g>}
			{f > 92 && <Label x={560} y={760} text="identificación" size={36} font={TYPE} color="#2a1a12" o={prog(f, 92, 104)} />}
		</Office>
	);
};

// Newsroom
const News: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000" under={<><rect x={-800} y={-500} width={3600} height={1440} fill="#2a2a3a" /><rect x={-800} y={940} width={3600} height={600} fill="#3a3a4a" /></>} light={<Lighting id={id} ambient={0.4} lights={[{k: 'pt', x: 960, y: 400, r: 900, c: '#e8f0ff'}]} />}>
			{[0, 1, 2].map((i) => <Monitor key={i} x={360 + i * 600} y={560} w={420} h={260}><rect width={420} height={260} fill={['#c0322a', '#2a6ad8', '#f4d04a'][i]} opacity={0.6 + nz(f / 20, i) * 0.2} /><text x={210} y={150} fontSize={64} fontFamily={SANS} fontWeight={700} fill="#fff" textAnchor="middle">{['ABC', 'NOTICIAS', 'SOMERTON'][i]}</text></Monitor>)}
			<Obj r={6} dropO={0.35}><Cut pts={rect(200, 760, 1520, 180, 1)} fill="#4a4a5a" /><Cut pts={rect(180, 740, 1560, 26, 2)} fill="#6a6a7a" /></Obj>
			{children}
		</World>
	);
};

// S60 — in July this year, the ABC asked whether he had delivered his report to the coroner
export const S60: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, -160, 40, 1.2]]);
	return (
		<News cam={cam} id="n60">
			<Toon x={760} hip={880} s={1.0} view="q" facing={1} look={LOOKS.reporter} pose={seated({armN: [140, 150], armF: [70, 70]})} seed={581} talking={f > 69 && f < 120} mood="focus" holdN={<Cut pts={rect(-12, -50, 24, 70, 1)} fill="#1a1a22" />} />
			<Phone x={1000} y={740} lift={1} />
			{f > 7 && <g transform={`translate(1500 280) scale(${pop(f, 7, 14)})`}><Obj r={6}><Cut pts={rect(-150, -50, 300, 100, 1)} fill="#c0322a" /><Label x={0} y={18} text="JULIO" size={44} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
			<Thought x={1180} y={420} w={420} h={220} tx={900} ty={560} p={prog(f, 100, 115)} seed={9}>
				<g transform="translate(1390 540)"><Obj r={4}><Cut pts={rect(-90, -70, 180, 140, 1)} fill="#d8b878" /><Label x={0} y={0} text="INFORME" size={26} font={SANS} weight={700} color="#2a1a12" /><Label x={0} y={36} text="al forense" size={22} font={TYPE} color="#2a1a12" /></Obj></g>
				<Label x={1520} y={480} text="?" size={60} font={SANS} weight={700} color="#c0322a" />
			</Thought>
		</News>
	);
};

// S60b — a spokesperson answered: the investigation is complex and ongoing
export const S60b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 0, -20, 1.2]]);
	return (
		<World cam={cam} bg="#000" under={<><rect x={-800} y={-500} width={3600} height={1440} fill="#1f2a5a" /><rect x={-800} y={940} width={3600} height={600} fill="#2a2a3a" /></>} light={<Lighting id="s60b" ambient={0.4} lights={[{k: 'cone', x: 960, y: 0, spread: 60, len: 1000, c: '#fff8e0'}, ...[0, 1].map((i) => ({k: 'pt', x: 500 + i * 900, y: 820, r: 500, c: '#ffffff', p: flashAt(f, i + 7) * 1.5}) as Light)]} />}>
			<Obj r={6}><Cut pts={ngon(960, 230, 90, 90, 16, 1)} fill="#d8b040" /><Label x={960} y={248} text="SAPOL" size={40} font={SANS} weight={700} color="#1f2a5a" /></Obj>
			<Toon x={960} ground={1000} s={1.05} view="front" look={{...LOOKS.police, jacket: '#1a2448'}} pose={{armN: [40 + nz(f / 15, 1) * 20, 60]}} seed={591} talking={f > 5} mood="calm" />
			<Obj r={6} dropO={0.35}><Cut pts={[[830, 1000], [1090, 1000], [1070, 720], [850, 720]]} fill="#4a3a2a" /><Cut pts={rect(820, 710, 280, 26, 1)} fill="#6a5a4a" /></Obj>
			<Mic x={960} y={710} to={[940, 580]} />
			{f > 82 && <g transform={`translate(440 420) scale(${pop(f, 82, 14)}) rotate(-4)`}><Obj r={6}><Cut pts={rect(-160, -44, 320, 88, 1)} fill="#f4eedc" /><Label x={0} y={16} text="«COMPLEJA»" size={40} font={SANS} weight={700} color="#2a1a12" /></Obj></g>}
			{f > 119 && <g transform={`translate(1480 420) scale(${pop(f, 119, 14)}) rotate(4)`}><Obj r={6}><Cut pts={rect(-160, -44, 320, 88, 1)} fill="#f4d04a" /><Label x={0} y={16} text="«CONTINÚA»" size={40} font={SANS} weight={700} color="#2a1a12" /></Obj></g>}
		</World>
	);
};

// S61 — Abbott says he is 99.99% sure
export const S61: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, -120, -20, 1.15]]);
	const p = prog(f, 40, 100);
	const v = (p * 99.99).toFixed(2).replace('.', ',');
	return (
		<Home cam={cam} id="h61">
			<Obj r={6} dropO={0.35}><Cut pts={rect(560, 700, 600, 240, 1)} fill="#5a3a24" /><Cut pts={rect(540, 680, 640, 26, 2)} fill="#7a4e30" /></Obj>
			<Toon x={760} ground={1000} s={1.05} view="q" facing={1} look={LOOKS.abbott} pose={{armN: f > 47 ? [120, 20] : [60, 70], handN: f > 47 ? 'thumb' : 'open'}} seed={601} talking={f < 60} mood={f > 72 ? 'grin' : 'calm'} />
			<Obj r={6}>
				<Cut pts={rect(1200, 200, 140, 600, 1)} fill="#f4eedc" />
				<rect x={1220} y={220 + 560 * (1 - p)} width={100} height={560 * p} fill="#3a8a4a" />
			</Obj>
			<g transform={`translate(1500 400) scale(${1 + (f > 100 ? Math.sin((f - 100) / 4) * 0.04 : 0)})`}><Obj r={7}><Cut pts={rect(-170, -70, 340, 140, 2)} fill="#f4eedc" /><Label x={0} y={30} text={`${v}%`} size={84} font={SANS} weight={700} color="#2a8a3a" /></Obj></g>
			{f > 28 && <Label x={1500} y={240} text="seguro" size={44} font={TYPE} color="#2a1a12" o={prog(f, 28, 40)} />}
		</Home>
	);
};

// S62 — the cause of death was never determined; the letters remain undeciphered
export const S62: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -100, 80, 1.15], [d, 0, -40, 1.0]]);
	return (
		<SeaBeach tod="dusk" cam={cam}>
			<Man x={SEA_MAN.x} hip={SEA_MAN.hip} view="side" cig={false} />
			{f > 20 && <g transform={`translate(900 220) scale(${pop(f, 20, 14)})`}><Obj r={6}><Cut pts={rect(-240, -44, 480, 88, 1)} fill="#f4eedc" /><Label x={0} y={14} text="CAUSA DE LA MUERTE" size={34} font={SANS} weight={700} color="#2a1a12" /></Obj>{f > 68 && <Label x={0} y={84} text="nunca se determinó" size={36} font={TYPE} color="#fff4dc" />}</g>}
			{f > 103 && CODE.map((l, i) => <Label key={i} x={1250 + nz(f / 40, i) * 30} y={120 + i * 52 + Math.sin(f / 20 + i) * 8} text={l} size={40} font={TYPE} color="#fff4dc" o={prog(f, 103 + i * 6, 115 + i * 6) * 0.9} spacing={4} />)}
			{f > 145 && <Label x={1250} y={410} text="sin descifrar" size={40} font={SANS} weight={700} color="#c0322a" o={prog(f, 145, 156)} />}
		</SeaBeach>
	);
};

// S63 — officially, the Somerton beach man is still nameless
export const S63: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, MAN_X - 960, MAN_HIP - 540 - 100, 1.8], [d * 0.7, -40, 120, 1.0], [d, -40, 120, 0.98]]);
	return (
		<WallBeach tod="night" cam={cam} amb={0.6} lights={[{k: 'pt', x: MAN_X, y: MAN_HIP - 80, r: 260, c: '#ffd98a', p: 0.8}]}>
			{f > 32 && <g transform={`translate(${MAN_X + 40} 300) scale(${pop(f, 32, 16)})`}><Obj r={7}><Cut pts={rect(-330, -60, 660, 120, 1)} fill="#f4eedc" /><Label x={0} y={18} text="EL HOMBRE DE SOMERTON" size={46} font={SANS} weight={700} color="#2a1a12" spacing={3} /></Obj></g>}
			{f > 96 && <g transform={`translate(${MAN_X + 40} 430) scale(${pop(f, 96, 14)})`}><Obj r={6}><Cut pts={rect(-200, -40, 400, 80, 2)} fill="#c0322a" /><Label x={0} y={14} text="SIGUE SIN NOMBRE" size={36} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</WallBeach>
	);
};
