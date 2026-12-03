import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Halo, Lighting} from '../kit/light';
import {Look, LOOKS, nz, seated, Toon, walkPose} from '../kit/toon';
import {Book, Brush, Knife, RedX, Scissors, Slip, Spool, Stamp, Trousers} from '../kit/props';
import {Gull, Magnifier, TopHand} from '../kit/motion';
import {AusMap} from '../kit/maps';
import {Calendar} from '../kit/sets2';
import {Bird, Cloud, Shelf, Wall} from '../kit/world';
import {SANS, SERIF, TYPE} from '../kit/fonts';
import {BankerLamp, Cabinet, Mug, Papers, Phone, Smoke, Typewriter, WallClock} from '../env/office';
import {Car, Fence, KERB, StreetLamp, StreetUnder} from '../env/street';
import {EvTag, handPath, Notebook, On, Pencil, Photo, TopAshtray, TopMug} from '../env/table';
import {World, S, pop, prog, lerp} from './common';
import {Office, Table} from './s1';

const GLOVE = {sleeve: '#2f2a40', skin: '#e9e4d8', glove: true};
const OFFICER: Look = {...LOOKS.keane, jacket: '#1f2a4a', pants: '#1f2a4a', hatC: '#f4f4f0', hat: 'cap', tie: '#14182a'};
const CODE = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];

// Open suitcase seen from above (lid at top), contents drawn by the scene
const OpenCase: React.FC<{children?: React.ReactNode}> = ({children}) => (
	<>
		<On x={960} y={250}>
			<Cut pts={rect(-520, -180, 1040, 300, 1)} fill="#8a5a34" />
			<Cut pts={rect(-490, -150, 980, 240, 2)} fill="#b88a5a" />
			{[0, 1, 2].map((i) => <rect key={i} x={-470} y={-130 + i * 70} width={940} height={4} fill="#a87a4a" />)}
		</On>
		<On x={960} y={680}>
			<Cut pts={rect(-540, -260, 1080, 520, 3)} fill="#7a4a2a" />
			<Cut pts={rect(-500, -224, 1000, 448, 4)} fill="#c8a878" />
			{[-300, 0, 300].map((x, i) => <Cut key={i} pts={rect(x - 140, -200, 280, 400, i + 9)} fill={['#d8c8a8', '#c8b898', '#e0d0b0'][i]} />)}
		</On>
		{children}
	</>
);

// S23 — inside the case: a pair of scissors with sharpened points
export const S23: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 60, 1.0], [d, 100, 40, 1.15]]);
	const up = prog(f, 30, 50);
	const h = handPath(f, [[0, 1700, 1300], [30, 1060, 700], [50, 1100, 560], [d, 1120, 540]], 2);
	return (
		<Table cam={cam} id="t23" fg={<TopHand from={[1900, 1300]} to={h} {...GLOVE} pinch={f > 30 ? 1 : 0} />}>
			<OpenCase>
				<On x={lerp(960, h[0] - 120, up)} y={lerp(700, h[1] - 40, up)} r={-20 + up * 20} s={1.5} lift={up * 0.6}><Scissors open={4} /></On>
				{f > 62 && [0, 1].map((i) => {
					const t = (f - 62 + i * 8) % 24;
					return <path key={i} transform={`translate(${h[0] + 70 + i * 6} ${h[1] - 50 + i * 16}) scale(${Math.sin((t / 24) * Math.PI) * 1.6})`} d="M 0 -20 L 5 -5 L 20 0 L 5 5 L 0 20 L -5 5 L -20 0 L -5 -5 Z" fill="#ffffff" />;
				})}
			</OpenCase>
			{f > 62 && <EvTag x={1500} y={300} text="PUNTAS AFILADAS" s={pop(f, 62, 12) * 1.1} r={6} />}
		</Table>
	);
};

// S23b — a table knife cut down to a short blade, and a stencil brush
export const S23b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -260, 0, 1.3], [80, 0, 0, 1.2], [d, 280, 0, 1.3]]);
	const items = [{t: 5, x: 560, el: <Knife />, tag: 'CUCHILLO RECORTADO'}, {t: 60, x: 960, el: <Scissors open={8} />, tag: 'TIJERAS'}, {t: 124, x: 1380, el: <Brush />, tag: 'PINCEL DE ESTARCIR'}];
	const h = handPath(f, [[0, 300, 1300], [5, 560, 620], [40, 560, 620], [60, 960, 640], [110, 960, 640], [124, 1380, 640], [d, 1380, 640]], 3);
	return (
		<Table cam={cam} id="t23b" cloth="#3a4a5a" fg={<TopHand from={[h[0] - 200, 1400]} to={[h[0], h[1] + 60]} {...GLOVE} pinch={0.4} />}>
			{items.map((it, i) => {
				const p = pop(f, it.t, 14);
				return (
					<g key={i}>
						<On x={it.x} y={520 - (f > it.t && f < it.t + 30 ? 20 : 0)} r={-30 + i * 10} s={1.2} lift={f > it.t && f < it.t + 30 ? 0.4 : 0}>{it.el}</On>
						{f > it.t && <EvTag x={it.x} y={320} text={it.tag} s={0.9 * p} r={-4 + i * 4} />}
					</g>
				);
			})}
			{f > 81 && <ellipse cx={600} cy={512} rx={70 * pop(f, 81)} ry={40 * pop(f, 81)} fill="none" stroke="#c0322a" strokeWidth={5} />}
			<TopAshtray x={300} y={880} seed={4} />
			<TopMug x={1680} y={860} seed={7} />
		</Table>
	);
};

// S24 — like those used by merchant ship officers to mark cargo
export const S24: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 200, 0, 1.15], [d, -60, 40, 1.05]]);
	const crane = nz(f / 60, 3) * 8;
	const letters = 'ADELAIDE'.slice(0, Math.max(0, Math.floor((f - 84) / 4)));
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#8ac8e8" /><Cloud x={200} y={100} s={0.9} seed={3} speed={0.3} /><Cloud x={1300} y={160} s={0.7} seed={4} speed={0.35} /><Bird x={700} y={200} s={0.5} seed={2} /></>}
			under={<><rect x={-800} y={560} width={3600} height={200} fill="#3a7ab8" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M -800 ${580 + i * 26} q 120 ${8 + Math.sin(f / 15 + i) * 6} 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0 t 240 0`} stroke="#d8f0ff" strokeOpacity={0.5} strokeWidth={3} fill="none" />)}<rect x={-800} y={760} width={3600} height={600} fill="#8a7a6a" />{Array.from({length: 30}, (_, i) => <rect key={i} x={-800 + i * 130} y={760} width={4} height={600} fill="#7a6a5a" />)}</>}
			light={<Lighting id="d24" ambient={0.08} lights={[{k: 'pt', x: 960, y: 300, r: 1400, c: '#fff4d8'}]} />}>
			<Obj r={7} dropO={0.25}>
				<g transform={`translate(0 ${Math.sin(f / 30) * 4})`}>
					<Cut pts={[[-500, 740], [1300, 740], [1400, 520], [-560, 520]]} fill="#2a2a3a" />
					<Cut pts={rect(-540, 500, 1930, 40, 1)} fill="#c0322a" />
					<Cut pts={rect(200, 300, 520, 200, 2)} fill="#f4f4f0" />
					{Array.from({length: 7}, (_, i) => <Cut key={i} pts={ngon(250 + i * 70, 380, 16, 16, 10, i)} fill="#2a4a6a" />)}
					<Cut pts={rect(420, 140, 70, 160, 3)} fill="#d8862a" />
					<Label x={-200} y={660} text="S.S. MERCANTE" size={40} font={SANS} weight={700} color="#f4f4f0" />
				</g>
			</Obj>
			<Smoke x={455} y={140} n={7} h={260} s={1.6} c="#c8c8d0" seed={2} />
			<Obj r={5} dropO={0.3}>
				<Cut pts={rect(1500, -100, 30, 860, 1)} fill="#d8a028" />
				<g transform={`rotate(${crane} 1515 0)`}>
					<Cut pts={strip([1515, 0], [900, 60], 16, 10)} fill="#d8a028" />
					<line x1={920} y1={60} x2={920} y2={420} stroke="#2a2a2a" strokeWidth={4} />
					<Cut pts={rect(840, 420, 160, 110, 4)} fill="#a87a4a" />
				</g>
			</Obj>
			{[[1080, 940, 1.2], [1320, 940, 1], [1250, 820, 0.9]].map(([x, y, s], i) => (
				<Obj key={i} r={5} dropO={0.3}>
					<Cut pts={rect(x - 110 * s, y - 180 * s, 220 * s, 180 * s, i)} fill="#b88a5a" />
					{[0, 1, 2].map((j) => <rect key={j} x={x - 110 * s} y={y - 180 * s + j * 60 * s} width={220 * s} height={5} fill="#8a6a3a" />)}
				</Obj>
			))}
			<Label x={1080} y={860} text={letters} size={42} font={SANS} weight={700} color="#2a1a12" />
			<Toon x={850} ground={1000} s={1.05} view="q" facing={1} look={OFFICER} pose={{armF: [90 + Math.sin(f / 3) * 12, 30], armN: [30, 40], lean: 6}} seed={231} mood="focus" holdF={<g transform="rotate(90) scale(0.5)"><Brush /></g>} />
			<Gull x={1700} y={1000} s={0.8} facing={-1} seed={2} />
			{f > 29 && <Label x={850} y={420} text="oficial de marina mercante" size={32} font={TYPE} color="#2a1a12" o={prog(f, 29, 40)} />}
		</World>
	);
};

// S25 — a reel of orange waxed thread, of a British brand
export const S25: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.4], [d, 0, 0, 1.15]]);
	const tail = prog(f, 26, 80) * 600;
	return (
		<Table cam={cam} id="t25" cloth="#3a5a4a" fg={<TopHand from={[1900, 900]} to={[1060 + tail * 0.9, 600 + tail * 0.1]} {...GLOVE} pinch={1} />}>
			<On x={900} y={540} s={1.6} r={f * 1.2}><Spool tail={0} /></On>
			<path d={`M 990 580 Q ${1000 + tail * 0.45} ${640 + Math.sin(f / 8) * 20} ${1000 + tail * 0.9} ${600 + tail * 0.1}`} stroke="#e9852e" strokeWidth={6} fill="none" />
			{f > 95 && (
				<g transform={`translate(700 240) scale(${pop(f, 95, 14)})`}>
					<Obj r={5}><Cut pts={rect(-180, -40, 360, 80, 2)} fill="#f4e8c8" /><Label x={30} y={14} text="HECHO EN GB" size={34} font={SANS} weight={700} color="#2a1a12" /></Obj>
					<g transform="translate(-150 -16)"><Cut pts={rect(0, 0, 50, 32, 1)} fill="#1f2a6a" /><path d="M 0 0 L 50 32 M 50 0 L 0 32" stroke="#f4f4f0" strokeWidth={6} /><path d="M 25 0 L 25 32 M 0 16 L 50 16" stroke="#c0322a" strokeWidth={6} /></g>
				</g>
			)}
			{f > 44 && <EvTag x={1500} y={260} text="HILO ENCERADO" s={pop(f, 44, 12)} r={8} />}
			<TopMug x={300} y={860} seed={3} />
		</Table>
	);
};

// S25b — not sold in Australia; and the same thread...
export const S25b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.1], [d, 200, 0, 1.2]]);
	return (
		<Table cam={cam} id="t25b" cloth="#4a5a6a" fg={<TopHand from={[1900, 1200]} to={handPath(f, [[0, 1600, 900], [70, 1300, 620], [d, 1380, 600]], 2)} sleeve="#2f2a40" skin="#e0a880" />}>
			<On x={620} y={520} s={1.7} r={-3}><AusMap /></On>
			<On x={620} y={500} s={0.9}><Spool /></On>
			<g transform="translate(620 500)"><RedX size={220} p={prog(f, 19, 34)} /></g>
			{f > 70 && (
				<>
					<On x={1380} y={560} s={0.7} r={8}><Trousers color="#5c4a3a" /></On>
					<path d={`M 700 520 Q 1000 ${300 + Math.sin(f / 10) * 20} 1300 ${420}`} stroke="#e9852e" strokeWidth={8} strokeDasharray={`${prog(f, 70, 96) * 800} 900`} fill="none" />
					{f > 96 && <Label x={1000} y={300} text="EL MISMO HILO" size={40} font={SANS} weight={700} color="#f4e8c8" o={prog(f, 96, 104)} />}
				</>
			)}
		</Table>
	);
};

// S25c — that had mended the pocket of the dead man's trousers
export const S25c: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 200, -220, 1.9]]);
	const st = Math.floor(prog(f, 20, 60) * 8);
	const mag = handPath(f, [[0, 300, 1200], [43, 1100, 340], [d, 1150, 320]], 4);
	return (
		<Table cam={cam} id="t25c" fg={<><On x={mag[0]} y={mag[1]} lift={0.4}><Magnifier x={0} y={0} r={130} /></On><TopHand from={[mag[0] - 300, 1400]} to={[mag[0] - 80, mag[1] + 200]} sleeve="#2f2a40" skin="#e0a880" /></>}>
			<On x={960} y={560}><Trousers color="#5c4a3a" /></On>
			{Array.from({length: st}, (_, i) => <line key={i} x1={1080 + i * 10} y1={340 - 6} x2={1086 + i * 10} y2={340 + 10} stroke="#e9852e" strokeWidth={5} />)}
			<Photo x={400} y={260} r={-10} kind="beach" />
			<Pencil x={1600} y={860} r={40} />
			{f > 83 && <EvTag x={1500} y={760} text="DEL MUERTO" s={pop(f, 83, 12)} r={-6} />}
		</Table>
	);
};

// S26 — no letters and no spare socks
export const S26: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 100, 1.1], [d, 0, 60, 1.0]]);
	const rum = Math.sin(f / 4) * 30;
	return (
		<Table cam={cam} id="t26" fg={<><TopHand from={[1900, 1300]} to={[1200 + rum, 700 + rum * 0.5]} {...GLOVE} /><TopHand from={[0, 1300]} to={[720 - rum, 720]} {...GLOVE} /></>}>
			<OpenCase />
			{[{t: 14, x: 700, el: <><Cut pts={rect(-90, -60, 180, 120, 1)} fill="#f4eedc" /><path d="M -90 -60 L 0 10 L 90 -60" stroke="#c8b890" strokeWidth={5} fill="none" /></>, n: 'CARTAS'}, {t: 38, x: 1220, el: <Cut pts={[[-30, -80], [30, -80], [30, 30], [80, 60], [70, 90], [-30, 60]]} fill="#6a6a8a" />, n: 'CALCETINES'}].map((it, i) =>
				f > it.t ? (
					<g key={i} transform={`translate(${it.x} 260) scale(${pop(f, it.t, 14)})`}>
						<Obj r={6}>{it.el}</Obj>
						<RedX size={200} p={prog(f, it.t + 10, it.t + 22)} />
						<Label x={0} y={150} text={it.n} size={34} font={SANS} weight={700} color="#f4e8c8" />
					</g>
				) : null,
			)}
		</Table>
	);
};

// Coroner's court, 1949
const Court: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => (
	<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#8a5a3a" c2="#7a4e30" stripe={120} wain="#5a3420" wainH={320} /><rect x={-800} y={940} width={3600} height={600} fill="#6a3a24" /></>} light={<Lighting id={id} ambient={0.35} lights={[{k: 'quad', pts: [[1300, 100], [1600, 100], [1400, 1000], [900, 1000]], c: '#fff0c0'}, {k: 'pt', x: 960, y: 400, r: 700, c: '#ffe8c0', p: 0.6}]} />}>
		<Obj r={6} dropO={0.3}>
			<Cut pts={rect(1300, 100, 300, 420, 1)} fill="#cfe4ee" />
			{[0, 1, 2].map((i) => <rect key={i} x={1300} y={100 + i * 140} width={300} height={8} fill="#5a3420" />)}
			<rect x={1446} y={100} width={8} height={420} fill="#5a3420" />
		</Obj>
		<Obj r={6} dropO={0.3}>
			<Cut pts={ngon(960, 150, 70, 70, 16, 1)} fill="#d8b040" />
			<Cut pts={ngon(960, 150, 50, 50, 16, 2)} fill="#8a5a3a" />
			<Label x={960} y={162} text="SA" size={34} font={SERIF} color="#d8b040" />
		</Obj>
		{children}
	</World>
);

// S27 — June, just before the inquest resumed
export const S27: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 40, 1.0], [d, 0, 0, 1.08]]);
	return (
		<Court cam={cam} id="c27">
			<Toon x={960} hip={560} s={0.95} view="front" look={{...LOOKS.clerk, jacket: '#1a1a22', hat: undefined}} pose={seated({armN: [60, 80], armF: [60, 80]})} seed={241} talking={f > 84} />
			<Obj r={7} dropO={0.35}>
				<Cut pts={rect(560, 560, 800, 380, 1)} fill="#6a3a24" />
				{[0, 1, 2, 3].map((i) => <Cut key={i} pts={rect(590 + i * 190, 600, 170, 300, i + 2)} fill="#5a3020" />)}
				<Cut pts={rect(540, 540, 840, 30, 9)} fill="#8a5a3a" />
			</Obj>
			<BankerLamp x={700} y={540} />
			<Papers x={1180} y={540} seed={2} />
			<Calendar x={300} y={160} from="ENE" to="JUN" p={prog(f, 4, 20)} month="1949" s={0.9} />
			<Toon x={260} hip={980} s={1.1} view="back" look={LOOKS.detective} pose={seated()} seed={242} />
			<Toon x={1650} hip={980} s={1.1} view="back" look={LOOKS.woman2} pose={seated()} seed={243} />
			{f > 84 && <Label x={960} y={380} text="INVESTIGACIÓN JUDICIAL" size={44} font={SANS} weight={700} color="#f4e0b0" o={prog(f, 84, 100)} />}
		</Court>
	);
};

// S27b — another detail was discovered
export const S27b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.2], [d, 0, 0, 1.35]]);
	return (
		<Office cam={cam} id="o27b">
			<Toon x={960} ground={1000} s={1.15} view="front" look={LOOKS.detective2} pose={{armN: [110, 30], armF: [110, 30], tilt: nz(f / 20, 1) * 5}} seed={251} mood={f > 11 ? 'shock' : 'focus'} holdN={<g transform="translate(60 0) scale(0.35)"><Trousers color="#5c4a3a" /></g>} />
			{f > 11 && <Label x={960 + 160} y={330 - pop(f, 11, 10) * 20} text="!" size={140} font={SANS} weight={700} color="#c0322a" />}
		</Office>
	);
};

// S28 — inside a hidden pocket of the trousers: a rolled-up paper
export const S28: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [50, -180, -260, 2.0], [d, -120, -230, 2.2]]);
	const pull = prog(f, 70, 110);
	return (
		<Table cam={cam} id="t28" fg={<TopHand from={[1900, -200]} to={[820 + pull * 200, 300 - pull * 60]} {...GLOVE} pinch={1} />}>
			<On x={960} y={560}><Trousers color="#5c4a3a" /></On>
			{f > 17 && <rect x={812} y={316} width={76} height={40} fill="none" stroke="#f4e8c8" strokeWidth={4} strokeDasharray="8 6" opacity={prog(f, 17, 30)} />}
			<On x={760 + pull * 200} y={330 - pull * 70} r={-10} lift={pull * 0.5} o={pull > 0 ? 1 : 0}><g transform="scale(0.5)"><Slip unroll={0} /></g></On>
			{f > 34 && <EvTag x={1300} y={240} text="BOLSILLO OCULTO" s={pop(f, 34, 12)} r={6} />}
		</Table>
	);
};

// S28b — two words, in Persian: TAMÁM SHUD
export const S28b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.1], [d, 0, 0, 1.4]]);
	const un = prog(f, 4, 40);
	return (
		<Table cam={cam} id="t28b" amb={0.6} lamp={[960, 540]} fg={<><TopHand from={[-200, 900]} to={[960 - 40 - 150 * un, 560]} {...GLOVE} pinch={1} /><TopHand from={[2100, 900]} to={[960 + 40 + 150 * un, 560]} {...GLOVE} pinch={1} /></>}>
			<On x={960} y={540} s={2.2}><Slip unroll={un} /></On>
			{f > 77 && <rect x={680} y={500} width={300} height={80} fill="none" stroke="#c0322a" strokeWidth={5} opacity={f < 95 ? 1 : 0.4} />}
			{f > 95 && <rect x={1000} y={500} width={260} height={80} fill="none" stroke="#c0322a" strokeWidth={5} />}
			{f > 21 && <Label x={960} y={300} text="PERSA" size={40} font={SANS} weight={700} color="#f4e8c8" spacing={6} o={prog(f, 21, 32)} />}
		</Table>
	);
};

// S29 — they mean "ended"
export const S29: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.3], [d, 0, 0, 1.45]]);
	const w = prog(f, 18, 40);
	return (
		<Table cam={cam} id="t29" amb={0.6} fg={<TopHand from={[1900, 1100]} to={[700 + w * 520, 760]} sleeve="#2f2a40" skin="#e0a880" pinch={0.8} />}>
			<On x={960} y={460} s={2}><Slip unroll={1} /></On>
			<Label x={960} y={790} text={'= TERMINADO'.slice(0, Math.floor(w * 11))} size={72} font={TYPE} color="#f4e8c8" />
			<Pencil x={700 + w * 520 - 40} y={780} r={-30} />
		</Table>
	);
};

const Library: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => (
	<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#5a3a2a" /><rect x={-800} y={940} width={3600} height={600} fill="#7a2a2a" /></>} light={<Lighting id={id} ambient={0.4} lights={[{k: 'cone', x: 960, y: 0, spread: 70, len: 1000, c: '#ffe8b0', dust: true}, {k: 'pt', x: 960, y: 700, r: 500, c: '#ffe8b0', p: 0.6}]} />}>
		{[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => <Shelf key={`${r}${c}`} x={-300 + c * 640} y={140 + r * 170} w={560} seed={r * 7 + c} wood="#6a4228" />))}
		<Obj r={4}><Cut pts={rect(955, -200, 10, 200, 1)} fill="#3a3a3a" /><Cut pts={[[900, 0], [1020, 0], [990, -40], [930, -40]]} fill="#2a6a4a" /></Obj>
		<Halo x={960} y={0} r={80} c="#ffe8b0" />
		{children}
	</World>
);

// S30 — public library staff recognised the words as the last of...
export const S30: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 0, 40, 1.12]]);
	return (
		<Library cam={cam} id="lb30">
			<Toon x={760} ground={1000} s={1.05} view="q" facing={1} look={LOOKS.librarian} pose={{armN: f > 68 ? [120, 30] : [80, 60], handN: f > 68 ? 'point' : 'open', tilt: f > 68 ? 8 : 0}} seed={261} talking={f > 68} mood={f > 68 ? 'smile' : 'focus'} />
			<Obj r={6} dropO={0.35}><Cut pts={rect(560, 760, 800, 240, 1)} fill="#6a4228" /><Cut pts={rect(540, 740, 840, 30, 2)} fill="#8a5a3a" /></Obj>
			<Toon x={1180} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [80, 40]}} seed={262} talking={f < 50} holdN={<g transform="scale(0.4)"><Slip unroll={1} /></g>} />
			<Toon x={1600} ground={1000} s={0.95} view="q" facing={-1} look={{...LOOKS.librarian, hair: '#3a2a24', glasses: false, skirt: '#2f5a7a', jacket: '#2f5a7a'}} pose={{armN: [40, 120], tilt: -8}} seed={263} mood="focus" />
			<Mug x={650} y={740} seed={4} />
			{f > 100 && <Label x={960} y={500} text="últimas palabras de..." size={40} font={TYPE} color="#f4e8c8" o={prog(f, 100, 112)} />}
		</Library>
	);
};

// S30b — the Rubaiyat of Omar Khayyam, a book of poems
export const S30b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.3], [d, 0, 0, 1.1]]);
	const open = prog(f, 60, 80);
	const turn = (f - 80) / 12;
	return (
		<Table cam={cam} id="t30b" cloth="#5a2a2a" fg={<TopHand from={[1900, 1100]} to={[1240 - open * 100, 700]} sleeve="#8a4a6a" skin="#f1c7a4" />}>
			<On x={960 - open * 160} y={540} s={1.5}><Book /></On>
			{open > 0 && (
				<On x={960 + 160} y={540} s={1.5}>
					<g transform={`scale(${open} 1)`}>
						<Cut pts={rect(-150, -210, 300, 420, 7)} fill="#f4eedc" />
						{Array.from({length: 8}, (_, i) => <rect key={i} x={-110} y={-150 + i * 40} width={200 - (i % 3) * 40} height={5} fill="#8a7a6a" />)}
					</g>
				</On>
			)}
			{f > 80 && Array.from({length: 3}, (_, i) => {
				const t = turn - i;
				if (t < 0 || t > 1) return null;
				return <On key={i} x={960 + 160 - t * 160} y={540} s={1.5}><g transform={`scale(${Math.cos(t * Math.PI)} 1)`}><Cut pts={rect(0, -210, 150, 420, i)} fill="#ece4cc" /></g></On>;
			})}
			{f > 25 && <Label x={960} y={160} text="RUBAIYAT · OMAR KHAYYAM" size={44} font={SERIF} color="#e9cf8a" o={prog(f, 25, 40)} />}
			{f > 68 && <EvTag x={1600} y={900} text="POEMAS" s={pop(f, 68, 12)} r={-6} />}
			<Notebook x={300} y={820} r={-8} lines={['Tamám Shud', '= terminado', 'Rubaiyat']} />
		</Table>
	);
};

// S31 — police appeal for the copy whose last page had been torn out
export const S31: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 200, 1.6], [60, 0, 0, 1.1], [d, 0, 0, 1.05]]);
	const spin = Math.max(0, 1 - f / 40);
	return (
		<Table cam={cam} id="t31" cloth="#6a5a4a" fg={<TopHand from={[1900, 1300]} to={[1400, 900]} sleeve="#3a3a52" skin="#e2b08a" />}>
			<g transform={`translate(960 520) rotate(${spin * 720}) scale(${1 - spin * 0.8})`}>
				<On x={0} y={0}>
					<Cut pts={rect(-560, -360, 1120, 720, 1)} fill="#ece4cc" />
					<Label x={0} y={-270} text="THE ADVERTISER · ADELAIDA" size={34} font={SERIF} color="#2a1a12" />
					<rect x={-520} y={-240} width={1040} height={4} fill="#2a1a12" />
					<Label x={0} y={-160} text="LA POLICÍA PIDE AYUDA" size={60} font={SANS} weight={700} color="#2a1a12" />
					<Label x={0} y={-90} text="¿Quién tiene este libro?" size={36} font={SERIF} color="#2a1a12" />
					<g transform="translate(-260 120) scale(0.7)"><Book /></g>
					<g transform="translate(-155 -20)"><Cut pts={[[0, 0], [60, 0], [60, 120], [20, 90]]} fill="#ece4cc" /></g>
					{Array.from({length: 9}, (_, i) => <rect key={i} x={0} y={-20 + i * 36} width={460 - (i % 3) * 60} height={8} fill="#8a7a6a" />)}
				</On>
			</g>
			{f > 105 && <ellipse cx={720} cy={500} rx={150 * pop(f, 105)} ry={200 * pop(f, 105)} fill="none" stroke="#c0322a" strokeWidth={7} />}
			<TopMug x={260} y={860} seed={6} />
		</Table>
	);
};

// Police front counter
const FrontDesk: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode; behind?: React.ReactNode}> = ({cam, id, children, behind}) => (
	<Office cam={cam} id={id} back={<><Cabinet x={1500} floor={930} /><Cabinet x={1700} floor={930} /><WallClock x={300} y={200} hh={10} mm={40} /><Calendar x={560} y={150} from="JUL" to="JUL" p={0} month="1949" s={0.7} /></>}>
		{behind}
		<Obj r={7} dropO={0.35}><Cut pts={rect(700, 640, 1000, 300, 1)} fill="#6a4228" /><Cut pts={rect(680, 620, 1040, 30, 2)} fill="#8a5a3a" /><Cut pts={rect(980, 660, 440, 60, 3)} fill="#f4e8c8" /></Obj>
		<Label x={1200} y={702} text="POLICÍA · OBJETOS" size={30} font={SANS} weight={700} color="#2a1a12" />
		<Phone x={1550} y={620} />
		{children}
	</Office>
);

// S32 — in July a man brought in a copy
export const S32: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 20, 1.05], [d, -40, 20, 1.12]]);
	const x = Math.max(560, -200 + f * 9);
	const give = prog(f, 40, 60);
	return (
		<FrontDesk cam={cam} id="f32" behind={<Toon x={1150} ground={1060} s={1.0} view="q" facing={-1} look={LOOKS.police} pose={{armN: [40 + give * 50, 40]}} seed={271} talking={f > 70} />}>
			<Toon x={x} ground={1010} s={1.05} view={x > 560 ? 'side' : 'q'} facing={1} look={LOOKS.walker} pose={x > 560 && f < 90 ? walkPose(f / 22, 1, 2) : {armN: [80 * give, 20]}} seed={272} talking={f > 60} holdN={give < 1 ? <g transform="scale(0.25)"><Book /></g> : undefined} />
			{give >= 1 && <On x={880} y={600} s={0.3} r={-8}><Book /></On>}
			{f > 7 && <Label x={960} y={140} text="JULIO 1949" size={44} font={SANS} weight={700} color="#2a1a12" o={prog(f, 7, 18)} />}
		</FrontDesk>
	);
};

// S32b — found in an unlocked car parked in Glenelg, a few streets from the beach
export const S32b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 60, 1.0], [d, 140, 120, 1.25]]);
	return (
		<World cam={cam} bg="#000" sky={<><rect x={-800} y={-600} width={3600} height={1800} fill="#9ad0f0" /><Cloud x={300} y={100} s={0.8} seed={8} speed={0.3} /></>} under={<StreetUnder sky="#9ad0f0" />} light={<Lighting id="g32" ambient={0.08} lights={[{k: 'pt', x: 960, y: 300, r: 1500, c: '#fff4d8'}]} />}>
			<rect x={1400} y={300} width={1200} height={500} fill="#4a9ad0" />
			<Fence x0={-600} x1={1400} y={800} />
			{[[-300, '#e8d0b0'], [500, '#c8d8e8']].map(([x, c], i) => (
				<Obj key={i} r={6}><Cut pts={[[Number(x) - 200, 650], [Number(x) + 100, 450], [Number(x) + 400, 650]]} fill="#a8483a" /><Cut pts={rect(Number(x) - 180, 650, 560, 150, i)} fill={String(c)} /></Obj>
			))}
			<StreetLamp x={1300} />
			<Car x={960} y={KERB + 150} c="#2a5a4a" door={prog(f, 10, 30)} s={1.3} />
			{f > 30 && <On x={980} y={KERB - 20} s={0.25} r={-20}><Book /></On>}
			<Toon x={1400} ground={KERB + 200} s={1.0} view="q" facing={-1} look={LOOKS.walker} pose={{armN: [100, 20], handN: 'point'}} seed={272} mood="shock" />
			{f > 32 && <g transform={`translate(1700 200) scale(${pop(f, 32, 14)})`}><Obj r={5}><Cut pts={rect(-120, -40, 240, 80, 1)} fill="#f4e8c8" /><Label x={0} y={14} text="GLENELG" size={40} font={SANS} weight={700} color="#2a1a12" /></Obj></g>}
			{f > 84 && <Label x={1900} y={420} text="playa →" size={40} font={TYPE} color="#f4f4f0" o={prog(f, 84, 96)} />}
		</World>
	);
};

// S33 — exactly those two words were missing
export const S33: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.15], [d, 0, 0, 1.4]]);
	const fit = prog(f, 40, 70);
	return (
		<Table cam={cam} id="t33" amb={0.6} fg={<TopHand from={[1900, 400]} to={[lerp(1500, 1110, fit) + 80, lerp(300, 650, fit)]} {...GLOVE} pinch={1} />}>
			<On x={960} y={540} s={1.6}>
				<Cut pts={[[-150, -210], [150, -210], [150, 110], [60, 210], [-150, 210]]} fill="#f4eedc" />
				{Array.from({length: 7}, (_, i) => <rect key={i} x={-110} y={-160 + i * 40} width={200 - (i % 2) * 50} height={5} fill="#8a7a6a" />)}
			</On>
			<On x={lerp(1500, 1110, fit)} y={lerp(300, 650, fit)} r={lerp(30, -48, fit)} s={0.6} lift={(1 - fit) * 0.5}><Slip unroll={1} /></On>
			{fit >= 1 && <ellipse cx={1110} cy={650} rx={180} ry={110} fill="none" stroke="#3a8a4a" strokeWidth={6} opacity={prog(f, 70, 80)} />}
			{f > 58 && <Label x={960} y={140} text="encaja exactamente" size={44} font={TYPE} color="#f4e8c8" o={prog(f, 58, 70)} />}
		</Table>
	);
};

// UV darkroom
const UV: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode; on?: number}> = ({cam, id, children, on = 1}) => (
	<World cam={cam} bg="#000" under={<><rect x={-800} y={-500} width={3600} height={2200} fill="#1a1430" /><rect x={-800} y={760} width={3600} height={800} fill="#2a2040" /></>} light={<Lighting id={id} ambient={0.6} tint="#0a0620" lights={[{k: 'cone', x: 960, y: 60, spread: 70, len: 900, c: '#9a5aff', p: on}]} />}>
		<Obj r={5}><Cut pts={rect(955, -300, 10, 330, 1)} fill="#3a3a4a" /><Cut pts={[[880, 60], [1040, 60], [1010, 0], [910, 0]]} fill="#4a3a6a" /><Cut pts={rect(890, 56, 140, 10, 2)} fill={on > 0.5 ? '#c89aff' : '#5a5a6a'} /></Obj>
		{on > 0.5 && <Halo x={960} y={64} r={120} c="#b080ff" />}
		<Obj r={6} dropO={0.3}><Cut pts={rect(300, 760, 1320, 40, 3)} fill="#4a3a3a" /></Obj>
		{children}
	</World>
);

// The back cover of the book seen straight on, with the UV-revealed code
const BackCover: React.FC<{lines: number; strike?: number; phone?: number; scramble?: number}> = ({lines, strike = 0, phone = 0, scramble = 0}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={6}>
			<Cut pts={rect(-330, -420, 660, 840, 1)} fill="#4a3a5a" />
			<Cut pts={rect(-300, -390, 600, 780, 2)} fill="#5a4a6a" />
			{CODE.slice(0, lines).map((l, i) => {
				const txt = scramble > 0 ? l.split('').map((c, j) => (nz(f / 3, i * 20 + j) > 0.2 ? String.fromCharCode(65 + Math.floor((rnd(i, j, Math.floor(f / 3)) * 0.5 + 0.5) * 26)) : c)).join('') : l;
				return <Label key={i} x={0} y={-240 + i * 90} text={txt} size={46} font={TYPE} color="#e8d8ff" spacing={4} />;
			})}
			{strike > 0 && <line x1={-140} y1={-160} x2={-140 + 280 * strike} y2={-166} stroke="#e8d8ff" strokeWidth={6} />}
			{phone > 0 && <Label x={0} y={300} text="X 3239" size={48} font={TYPE} color="#e8d8ff" o={phone} />}
		</Obj>
	);
};

// S34 — on the back cover, under ultraviolet light
export const S34: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 0, -60, 1.2]]);
	const on = prog(f, 45, 60);
	return (
		<UV cam={cam} id="u34" on={on}>
			<Toon x={600} ground={1060} s={1.05} view="q" facing={1} look={{...LOOKS.cleland, jacket: '#e8e8f0'}} pose={{armN: [90, 30], armF: [80, 40]}} seed={281} mood="focus" />
			<g transform="translate(980 560) scale(0.55) rotate(-4)"><BackCover lines={0} /></g>
			<Toon x={1400} ground={1060} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: f > 44 ? [140, 10] : [20, 40], handN: 'point'}} seed={282} mood="focus" />
			{f > 16 && <Label x={980} y={200} text="CONTRAPORTADA" size={38} font={SANS} weight={700} color="#e8d8ff" o={prog(f, 16, 28)} />}
		</UV>
	);
};

// S34b — writing marks appear: five lines of capital letters
export const S34b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.15], [d, 0, 0, 1.3]]);
	const lines = f < 67 ? 0 : Math.min(5, 1 + Math.floor((f - 67) / 12));
	return (
		<UV cam={cam} id="u34b">
			<g transform="translate(960 560) scale(1.05)"><BackCover lines={lines} /></g>
			<TopHand from={[-300, 1300]} to={[620, 880]} sleeve="#e8e8f0" skin="#e9e4d8" glove />
			<TopHand from={[2200, 1300]} to={[1300, 880]} sleeve="#e8e8f0" skin="#e9e4d8" glove />
			{f > 10 && f < 67 && Array.from({length: 12}, (_, i) => <circle key={i} cx={700 + (i * 47) % 520} cy={300 + (i * 71) % 500} r={3 + (f % 7)} fill="#e8d8ff" opacity={0.3 * Math.abs(Math.sin(f / 5 + i))} />)}
			{f > 80 && <Label x={1500} y={300} text="5 líneas" size={40} font={TYPE} color="#e8d8ff" o={prog(f, 80, 92)} />}
		</UV>
	);
};

// S34c — one line crossed out, and a telephone number
export const S34c: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -60, 1.35], [50, 0, 50, 1.35], [d, 0, 200, 1.7]]);
	return (
		<UV cam={cam} id="u34c">
			<g transform="translate(960 560) scale(1.05)"><BackCover lines={5} strike={prog(f, 19, 34)} phone={prog(f, 59, 76)} /></g>
			{f > 76 && <ellipse cx={960} cy={860} rx={220 * pop(f, 76)} ry={70 * pop(f, 76)} fill="none" stroke="#ff6a8a" strokeWidth={6} />}
			<TopHand from={[2200, 1300]} to={[1300, 900]} sleeve="#e8e8f0" skin="#e9e4d8" glove />
		</UV>
	);
};

// S35 — the letters were never deciphered
export const S35: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 0, 0, 1.1]]);
	return (
		<Office cam={cam} id="o35" night>
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(200, 140, 900, 460, 1)} fill="#2a3a2a" />
				{CODE.map((l, i) => <Label key={i} x={650} y={230 + i * 78} text={l.split('').map((c, j) => (f < 60 && nz(f / 4, i * 20 + j) > 0.3 ? String.fromCharCode(65 + ((j * 7 + i + Math.floor(f / 4)) % 26)) : c)).join('')} size={48} font={TYPE} color="#f4f4e8" spacing={5} />)}
			</Obj>
			<Toon x={1260} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective2} pose={{armN: [40, 120], armF: [20, 40], tilt: nz(f / 20, 2) * 8}} seed={291} mood="tense" />
			<TopCrumple f={f} />
			{f > 43 && <g transform="translate(650 420)"><Stamp text="SIN DESCIFRAR" p={prog(f, 43, 56)} w={520} /></g>}
			{f > 89 && <g transform={`translate(1500 200) scale(${pop(f, 89, 14)})`}><Obj r={5}><Cut pts={rect(-100, -44, 200, 88, 2)} fill="#c0322a" /><Label x={0} y={18} text="1978" size={56} font={SANS} weight={700} color="#fff4dc" /></Obj></g>}
		</Office>
	);
};
const TopCrumple: React.FC<{f: number}> = ({f}) => (
	<>
		{[0, 1, 2, 3].map((i) => (f > 20 + i * 14 ? <Obj key={i} r={4}><Cut pts={ngon(1400 + i * 60 + (f - 20 - i * 14) * 0.6, 900 + Math.min(40, (f - 20 - i * 14) * 2), 22, 20, 9, i, 0.25)} fill="#f4eedc" /></Obj> : null))}
	</>
);

// Defence crypto room 1978: tape reels, teletype, analysts
const Crypto: React.FC<{cam: {x: number; y: number; z: number}; id: string; children: React.ReactNode}> = ({cam, id, children}) => {
	const f = useCurrentFrame();
	return (
		<World cam={cam} bg="#000" under={<><Wall x={-800} y={-500} w={3600} h={1440} c="#6a7a6a" c2="#647464" stripe={100} /><rect x={-800} y={940} width={3600} height={600} fill="#4a4a4a" /></>} light={<Lighting id={id} ambient={0.42} lights={[{k: 'cone', x: 600, y: 0, spread: 50, len: 1000, c: '#e0f0ff'}, {k: 'cone', x: 1400, y: 0, spread: 50, len: 1000, c: '#e0f0ff'}]} />}>
			{[0, 1, 2, 3].map((i) => (
				<Obj key={i} r={6} dropO={0.3}>
					<Cut pts={rect(-200 + i * 240, 300, 200, 640, i)} fill="#b8b8a8" />
					{[0, 1].map((j) => (
						<g key={j} transform={`rotate(${f * (3 + i) * (j ? -1 : 1)} ${-100 + i * 240} ${400 + j * 160})`}>
							<Cut pts={ngon(-100 + i * 240, 400 + j * 160, 60, 60, 12, i + j)} fill="#3a3a3a" />
							<rect x={-104 + i * 240} y={346 + j * 160} width={8} height={108} fill="#8a8a8a" />
						</g>
					))}
					{Array.from({length: 4}, (_, j) => <circle key={j} cx={-160 + i * 240 + j * 30} cy={740} r={7} fill={nz(f / 6, i * 4 + j) > 0 ? '#ff5a3a' : '#5a2a2a'} />)}
				</Obj>
			))}
			<Obj r={5}><Cut pts={rect(1500, 180, 340, 200, 1)} fill="#f4eedc" /><Label x={1670} y={230} text="DEPARTAMENTO" size={24} font={SANS} weight={700} color="#2a3a2a" /><Label x={1670} y={262} text="DE DEFENSA" size={24} font={SANS} weight={700} color="#2a3a2a" /><Cut pts={ngon(1670, 320, 28, 28, 6, 2)} fill="#c8a040" /></Obj>
			{children}
		</World>
	);
};

// S35b — Defence Department cryptographers: too few letters to extract...
export const S35b: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.0], [d, 120, 20, 1.1]]);
	const out = Math.min(20, Math.floor(f / 4));
	return (
		<Crypto cam={cam} id="k35b">
			<Obj r={6} dropO={0.35}><Cut pts={rect(900, 720, 800, 220, 1)} fill="#8a8a7a" /><Cut pts={rect(880, 700, 840, 26, 2)} fill="#a8a898" /></Obj>
			<Typewriter x={1300} y={700} typing />
			<Obj r={4}><Cut pts={rect(1220, 700 - 160 - out * 8, 160, 160 + out * 8, 1)} fill="#f4eedc" /></Obj>
			<Toon x={1060} hip={860} s={0.95} view="q" facing={1} look={{...LOOKS.abbott, hair: '#5a3a24', jacket: '#8a8a6a'}} pose={seated({armN: [80, 60], armF: [76, 66]})} seed={301} mood="focus" />
			<Toon x={1600} ground={1020} s={1.0} view="q" facing={-1} look={{...LOOKS.fitz, jacket: '#6a7a8a', glasses: true}} pose={{armN: [130, 10], handN: 'point'}} seed={302} talking={f > 62} mood="focus" />
			<Obj r={5} dropO={0.3}>
				<Cut pts={rect(1000, 80, 540, 260, 3)} fill="#2a3a2a" />
				{Array.from({length: 13}, (_, i) => <rect key={i} x={1030 + i * 38} y={300 - (rnd(i, 4) * 0.5 + 0.5) * 160 * prog(f, 92, 120)} width={26} height={(rnd(i, 4) * 0.5 + 0.5) * 160 * prog(f, 92, 120)} fill="#f4f4e8" />)}
			</Obj>
			{f > 111 && <Label x={1270} y={380} text="DEMASIADO POCAS" size={34} font={SANS} weight={700} color="#c0322a" o={prog(f, 111, 122)} />}
		</Crypto>
	);
};

// S35c — not enough for a clear message; maybe meaningless
export const S35c: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 300, 60, 1.4], [d, 320, 60, 1.5]]);
	const fall = prog(f, 64, 120);
	return (
		<Crypto cam={cam} id="k35c">
			<Toon x={1500} ground={1020} s={1.05} view="front" look={{...LOOKS.fitz, jacket: '#6a7a8a', glasses: true}} pose={{armN: [f > 70 ? 60 : 20, f > 70 ? 120 : 30], armF: [f > 70 ? 60 : 20, f > 70 ? 120 : 30], tilt: f > 70 ? 10 : 0}} seed={302} talking={f < 60} mood={f > 77 ? 'sad' : 'focus'} />
			{CODE.join('').slice(0, 30).split('').map((c, i) => {
				const x0 = 900 + (i % 10) * 70;
				const y0 = 200 + Math.floor(i / 10) * 90;
				const dy = fall * (300 + rnd(i, 2) * 200) * (rnd(i, 5) > -0.3 ? 1 : 0);
				return <Label key={i} x={x0 + nz(f / 30, i) * 10 * fall} y={y0 + dy} text={c} size={60} font={TYPE} color="#f4f4e8" rot={fall * rnd(i, 3) * 120} />;
			})}
			{f > 19 && f < 60 && <Label x={1250} y={140} text="¿mensaje claro?" size={40} font={TYPE} color="#f4e8c8" o={prog(f, 19, 30)} />}
			{f > 97 && <Label x={1250} y={140} text="¿sin sentido?" size={48} font={SANS} weight={700} color="#c0322a" o={prog(f, 97, 108)} />}
		</Crypto>
	);
};

// S36 — the number, on the other hand, led to someone: switchboard connects the call
export const S36: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 120, 40, 1.2]]);
	const plug = prog(f, 20, 45);
	return (
		<Office cam={cam} id="o36" back={<WallClock x={1700} y={180} hh={9} mm={10} />}>
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(500, 120, 900, 640, 1)} fill="#5a3a24" />
				{Array.from({length: 6}, (_, r) => Array.from({length: 12}, (_, c) => <circle key={`${r}${c}`} cx={560 + c * 70} cy={180 + r * 70} r={12} fill={r === 3 && c === 7 && f > 45 ? '#ffd040' : '#1a1a1a'} />))}
				<Label x={950} y={640} text="CENTRALITA · GLENELG" size={30} font={SANS} weight={700} color="#e8d0a0" />
			</Obj>
			<path d={`M 760 800 Q 820 ${700 - plug * 100} ${lerp(800, 1050, plug)} ${lerp(760, 390, plug)}`} stroke="#c0322a" strokeWidth={7} fill="none" />
			<Toon x={760} hip={880} s={1.0} view="back" look={{...LOOKS.nurse, jacket: '#5a6a8a', skirt: '#5a6a8a'}} pose={seated({armN: [100 + plug * 40, 20], armF: [60, 60]})} seed={311} />
			<Toon x={1480} ground={1000} s={1.05} view="q" facing={-1} look={LOOKS.detective} pose={{armN: [130, 140]}} seed={312} talking={f > 50} holdN={<g transform="translate(-10 -30)"><Cut pts={rect(-12, -50, 24, 70, 1)} fill="#1a1a22" /></g>} />
			{f > 52 && <g transform={`translate(1100 240) scale(${pop(f, 52, 14)})`}><Obj r={6}><Cut pts={ngon(0, 0, 100, 70, 14, 3)} fill="#f4e8c8" /><Label x={0} y={20} text="¿quién?" size={46} font={TYPE} color="#7a1f1a" /></Obj></g>}
		</Office>
	);
};
