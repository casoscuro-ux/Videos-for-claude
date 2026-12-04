import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {Toon, nz, walkPose} from '../kit/toon';
import {Bubble, Bush, Cloud, Heart, PAL, Tree} from '../kit/world';
import {SANS} from '../kit/fonts';
import {Card, Phone} from '../kit/sets';
import {BlackBox, Cabinet, Callisto, Jupiter, Juno, KeyBeast, L, Ship, Stamp, Stars, Wave} from '../kit/sets3';
import {S, World, clamp01, lerp, pop, prog} from '../scenes/common';
import {makeTimeline} from '../tl';
import tl from './timeline.json';
import words from '../../scripts/words_jupiter.json';

export const TLJ = makeTimeline(tl, words);
const cue = TLJ.cue;
type Cam = {x: number; y: number; z: number};

// ---------- shared sets ----------
const SPACE = '#140c3a';
const Space: React.FC<{id: string; cam: Cam; far?: React.ReactNode; lights?: Light[]; amb?: number; fg?: React.ReactNode; children?: React.ReactNode; seed?: number}> = ({id, cam, far, lights = [], amb = 0.3, fg, children, seed = 0}) => (
	<World
		cam={cam}
		bg={SPACE}
		sky={
			<>
				<rect x={-600} y={-600} width={2280} height={3120} fill={SPACE} />
				<Cut pts={[[-600, 300], [1680, -200], [1680, 500], [-600, 1100]]} fill="#2a1a5a" opacity={0.6} edge={0} boil={0.4} />
				<Stars seed={seed} n={110} area={[-500, -500, 2080, 2920]} />
			</>
		}
		far={far}
		farDepth={0.4}
		fg={fg}
		light={<Lighting id={id} ambient={amb} lights={lights} />}
		vig={0.6}
	>
		{children}
	</World>
);

// inside the ship: panelled wall, round porthole with Jupiter, metal floor at y=1460
const RFLOOR = 1460;
const RoomUnder: React.FC<{alarm?: number}> = ({alarm = 0}) => {
	const f = useCurrentFrame();
	const red = alarm * (0.5 + 0.5 * Math.sin(f / 4));
	return (
		<>
			<rect x={-400} y={-400} width={1880} height={RFLOOR + 400} fill="#2c3a6e" />
			{Array.from({length: 7}, (_, i) => (
				<Cut key={i} pts={rect(-260 + i * 260, 120, 240, RFLOOR - 200, i)} fill={i % 2 ? '#34457e' : '#303f76'} edge={0} boil={0.4} />
			))}
			<Cut pts={rect(-400, 60, 1880, 40, 21)} fill="#5a6aa8" edge={0} />
			<Cut pts={rect(-400, RFLOOR, 1880, 700, 22)} fill="#4a4a6a" edge={0} />
			{Array.from({length: 9}, (_, i) => (
				<Cut key={i} pts={strip([-300 + i * 220, RFLOOR], [-500 + i * 280, RFLOOR + 600], 6, 10)} fill="#3a3a58" edge={0} seed={i + 30} />
			))}
			{/* pipes along the top of the wall, placards, floor hatch and hazard strip */}
			{[150, 196].map((y, i) => (
				<Cut key={i} pts={rect(-400, y, 1880, 26, 40 + i)} fill={i ? '#6a7ab8' : '#8a96c8'} edge={0} />
			))}
			{Array.from({length: 8}, (_, i) => (
				<Cut key={i} pts={rect(-300 + i * 240, 140, 30, 92, 50 + i)} fill="#4a5590" edge={0} />
			))}
			{[120, 960].map((x, i) => (
				<g key={i}>
					<Cut pts={rect(x - 70, 300, 140, 90, 60 + i)} fill={PAL.gold} edge={0} />
					<Label x={x} y={360} text={i ? 'O-9' : 'NIVEL 2'} size={36} font={SANS} weight={700} color={PAL.ink} />
				</g>
			))}
			{Array.from({length: 24}, (_, i) => (
				<Cut key={i} pts={[[-400 + i * 80, RFLOOR], [-360 + i * 80, RFLOOR], [-380 + i * 80, RFLOOR + 26], [-420 + i * 80, RFLOOR + 26]]} fill={i % 2 ? '#f2c230' : '#2a2a3a'} edge={0} />
			))}
			<Cut pts={[[300, RFLOOR + 120], [780, RFLOOR + 120], [840, RFLOOR + 300], [240, RFLOOR + 300]]} fill="#3e3e5e" edge={0} />
			<Cut pts={[[330, RFLOOR + 140], [750, RFLOOR + 140], [800, RFLOOR + 280], [280, RFLOOR + 280]]} fill="#55557a" edge={0} />
			<rect x={-400} y={-400} width={1880} height={2600} fill="#ff2a3a" opacity={red * 0.22} />
		</>
	);
};
const Porthole: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={7}>
			<Cut pts={ngon(x, y, r + 34, r + 34, 18, 1, 0.01)} fill="#8a96c8" />
			<defs>
				<clipPath id={`ph${x}`}>
					<circle cx={x} cy={y} r={r} />
				</clipPath>
			</defs>
			<circle cx={x} cy={y} r={r} fill={SPACE} />
			<g clipPath={`url(#ph${x})`}>
				<Stars seed={4} n={20} area={[x - r, y - r, 2 * r, 2 * r]} />
				<Jupiter x={x + r * 0.35} y={y + r * 0.4} r={r * 0.8} spin={f / 900} />
			</g>
			{Array.from({length: 10}, (_, i) => {
				const a = (i / 10) * Math.PI * 2;
				return <Cut key={i} pts={ngon(x + Math.cos(a) * (r + 17), y + Math.sin(a) * (r + 17), 6, 6, 6, i)} fill="#5a669a" edge={0} />;
			})}
		</Obj>
	);
};
const Console: React.FC<{x: number; w?: number}> = ({x, w = 420}) => {
	const f = useCurrentFrame();
	return (
		<Obj r={6}>
			<Cut pts={[[x - w / 2, RFLOOR - 300], [x + w / 2, RFLOOR - 300], [x + w / 2 + 30, RFLOOR - 240], [x + w / 2 + 30, RFLOOR], [x - w / 2 - 30, RFLOOR], [x - w / 2 - 30, RFLOOR - 240]]} fill="#5a6290" />
			<Cut pts={[[x - w / 2, RFLOOR - 300], [x + w / 2, RFLOOR - 300], [x + w / 2 + 30, RFLOOR - 240], [x - w / 2 - 30, RFLOOR - 240]]} fill="#7a84b8" />
			<Cut pts={rect(x - w / 2 + 20, RFLOOR - 520, w - 40, 200, 3)} fill="#2a2a44" />
			<rect x={x - w / 2 + 40} y={RFLOOR - 500} width={w - 80} height={160} fill="#0e1a2e" />
			<Wave x={x - w / 2 + 56} y={RFLOOR - 420} w={w - 112} h={110} n={22} seed={3} />
			{Array.from({length: 6}, (_, i) => (
				<circle key={i} cx={x - w / 2 + 40 + i * ((w - 80) / 5)} cy={RFLOOR - 270} r={10} fill={[PAL.red, PAL.gold, '#7af0a8'][i % 3]} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / (7 + i) + i))} />
			))}
		</Obj>
	);
};
const CabinFg: React.FC = () => (
	<>
		<Obj r={6}>
			<Cut pts={rect(-120, 1650, 330, 330, 1)} fill="#8a6a3a" />
			<Cut pts={rect(-100, 1670, 290, 290, 2)} fill="#9a7a44" />
			<Cut pts={strip([-100, 1670], [190, 1960], 10, 10)} fill="#7a5a30" />
			<Cut pts={rect(-60, 1520, 220, 140, 3)} fill="#6a7ab8" />
			<Label x={50} y={1606} text="O-9" size={44} font={SANS} weight={700} color={PAL.cream} />
		</Obj>
		<Obj r={6}>
			<Cut pts={rect(880, 1700, 320, 300, 4)} fill="#5a6290" />
			<Cut pts={rect(900, 1720, 280, 30, 5)} fill="#f2c230" />
			<Cut pts={rect(900, 1760, 280, 30, 6)} fill="#2a2a3a" />
		</Obj>
	</>
);
const roomLights = (extra: Light[] = []): Light[] => [{k: 'cone', x: 540, y: 60, spread: 70, len: 1500, c: '#cfe0ff', dust: true}, ...extra];

// gold tint for the copies
const GOLD = 'sepia(1) saturate(3.2) hue-rotate(-12deg) brightness(1.05)';

// ======================= J01 =======================
// "La grabación dura siete minutos y medio… una sola palabra: llaves." The recorder plays in the dark; at "llaves" it shouts.
export const J01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const siete = cue('J01', '7');
	const shout = cue('J01', 'llaves');
	const sec = Math.round(lerp(0, 450, prog(f, siete - 6, siete + 36)));
	const timer = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
	const shake = f > shout && f < shout + 14 ? Math.sin(f * 2.3) * 12 : 0;
	const cam = useCam([
		[0, 0, 60, 1.0],
		[shout - 4, 0, 20, 1.12],
		[shout + 6, 0, 0, 1.22],
		[d, 0, -10, 1.26],
	]);
	const peek = prog(f, shout + 10, shout + 40);
	return (
		<World
			cam={cam}
			bg="#2c3a6e"
			under={<RoomUnder alarm={f > shout ? 1 : 0} />} fg={<CabinFg />}
			light={
				<Lighting
					id="j01"
					ambient={0.6}
					lights={[
						{k: 'pt', x: 540 + shake, y: 900, r: 560, c: f > shout ? '#ff7a5a' : '#7af0a8', p: 1},
						{k: 'pt', x: 900, y: 1500 - peek * 200, r: 260, c: '#ffd76a', p: peek},
					]}
				/>
			}
		>
			<Porthole x={150} y={470} r={105} />
			<Console x={960} w={240} />
			<Obj r={6}>
				<Cut pts={rect(230, 1110, 620, 34, 61)} fill="#7a84b8" />
				<Cut pts={rect(270, 1144, 30, RFLOOR - 1144, 62)} fill="#5a6290" />
				<Cut pts={rect(780, 1144, 30, RFLOOR - 1144, 63)} fill="#5a6290" />
			</Obj>
			<BlackBox x={540 + shake} y={920} s={1.15} active={f > shout ? 1 : 0.55} timer={timer} />
			<Card x={540} y={420} w={520} h={130} size={84} text={timer} p={pop(f, siete, 12) * (f < shout ? 1 : 0)} c={PAL.cream} rot={-3} />
			<Bubble x={260} y={280} w={560} h={220} tx={480} ty={600} p={pop(f, shout, 10)} c={PAL.gold} seed={4}>
				<Label x={540} y={430} text="¡LLAVES!" size={120} font={SANS} weight={700} color={PAL.ink} />
			</Bubble>
			{/* something golden peeks in from below */}
			<KeyBeast x={900} y={2200 - peek * 840} s={0.8} rot={-14} mouth={0.2} look={[-1, -0.5]} />
		</World>
	);
};

// ======================= J02 =======================
// "Según la historia, la nave Odyssey 9 viajó a Júpiter en 2011"
export const J02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const y11 = cue('J02', '2011');
	const t = f / d;
	const cam = useCam([
		[0, -60, 0, 1.0],
		[d, 60, 30, 1.08],
	]);
	return (
		<Space id="j02" cam={cam} amb={0.2} seed={2} far={<Jupiter x={760} y={1480} r={620} spin={f / 600} />} lights={[{k: 'pt', x: -200, y: 300, r: 1300, c: '#fff1c8'}]}>
			<path d="M -300 1200 Q 200 900 760 840" stroke="#cfd6ff" strokeWidth={6} strokeDasharray="22 18" fill="none" opacity={0.6} />
			<Obj r={5}>
				<Cut pts={ngon(170, 340, 70, 70, 16, 1)} fill="#e8d07a" />
				<Cut pts={ngon(150, 320, 20, 14, 9, 2)} fill="#c8a04a" edge={0} />
				<Cut pts={ngon(920, 300, 46, 46, 14, 3)} fill="#d8c8b0" />
				<Cut pts={ngon(380, 600, 28, 28, 12, 4)} fill="#a8a0a8" />
			</Obj>
			<Label x={170} y={450} text="ÍO" size={34} font={SANS} weight={700} color="#cfd6ff" />
			<Label x={920} y={390} text="EUROPA" size={30} font={SANS} weight={700} color="#cfd6ff" />
			<Ship x={lerp(-260, 760, t)} y={lerp(980, 820, t) + nz(f / 20) * 6} s={0.95} rot={-8} />
			<Card x={540} y={420} w={360} h={140} size={96} text="2011" p={pop(f, y11, 12)} c={PAL.gold} rot={3} />
		</Space>
	);
};

// ======================= J03 =======================
// "y se acercó a Calisto."
export const J03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cal = cue('J03', 'calisto');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 60, 1.25],
	]);
	return (
		<Space id="j03" cam={cam} amb={0.25} seed={3} far={<Jupiter x={180} y={500} r={420} spin={f / 600} />} lights={[{k: 'pt', x: -100, y: 400, r: 1400, c: '#fff1c8'}]}>
			<Callisto x={620} y={1080} r={360} />
			<Ship x={lerp(160, 300, f / d)} y={lerp(1560, 1420, f / d)} s={0.4} rot={-28} />
			<Card x={620} y={600} w={400} h={120} size={78} text="CALISTO" p={pop(f, cal, 12)} c={PAL.cream} rot={-3} />
		</Space>
	);
};

// ======================= J04 =======================
// "Allí aparecieron unas criaturas con forma de llave antigua, con cara y demasiadas patas."
const Ground: React.FC<{y: number}> = ({y}) => (
	<>
		<Cut pts={[[-600, y], [200, y - 40], [700, y - 10], [1680, y - 50], [1680, 2600], [-600, 2600]]} fill="#6a5a5a" edge={0} />
		<Cut pts={[[-600, y + 160], [400, y + 120], [1680, y + 180], [1680, 2600], [-600, 2600]]} fill="#5a4a52" edge={0} />
		{Array.from({length: 9}, (_, i) => {
			const cx = -200 + i * 190 + rnd(i, 4) * 60;
			const cy = y + 70 + (i % 3) * 120;
			const r = 60 + Math.abs(rnd(i, 5)) * 50;
			return (
				<g key={i}>
					<Cut pts={ngon(cx, cy, r, r * 0.3, 12, i)} fill="#8a7a72" edge={0} />
					<Cut pts={ngon(cx + 6, cy + 4, r * 0.78, r * 0.2, 11, i + 9)} fill="#3e3046" edge={0} />
				</g>
			);
		})}
	</>
);
export const J04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ap = cue('J04', 'aparecieron');
	const cara = cue('J04', 'cara');
	const mas = cue('J04', 'demasiadas');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[cara - 6, 0, 0, 1.0],
		[cara + 6, 120, -120, 1.35],
		[mas - 10, 120, -120, 1.35],
		[mas + 6, 0, 40, 1.0],
		[d, 0, 60, 1.08],
	]);
	const GY = 1300;
	// three keys rise out of the craters, then more and more of them (no legs: they float)
	const keys = [
		{x: 300, y: 1000, t: ap, s: 0.85},
		{x: 660, y: 960, t: ap + 8, s: 1.05},
		{x: 900, y: 1040, t: ap + 16, s: 0.75},
		{x: 140, y: 1180, t: mas, s: 0.6},
		{x: 480, y: 1200, t: mas + 4, s: 0.55},
		{x: 820, y: 1220, t: mas + 8, s: 0.6},
		{x: 1000, y: 820, t: mas + 12, s: 0.5},
		{x: 80, y: 860, t: mas + 16, s: 0.5},
	];
	return (
		<World cam={cam} bg={SPACE} fg={<Obj r={6}><Cut pts={ngon(40, 1900, 260, 150, 14, 1)} fill="#7a6a6a" /><Cut pts={ngon(1060, 1880, 230, 170, 14, 2)} fill="#6a5a5a" /><Cut pts={ngon(560, 2010, 200, 90, 12, 3)} fill="#5a4a52" /></Obj>} sky={<><rect x={-600} y={-600} width={2280} height={3120} fill={SPACE} /><Stars seed={5} /></>} far={<Jupiter x={540} y={520} r={520} spin={f / 600} />} farDepth={0.3} under={<Ground y={GY} />} light={<Lighting id="j04" ambient={0.35} lights={[{k: 'pt', x: 540, y: 520, r: 1100, c: '#ffcf8a'}]} />} vig={0.6}>
			{keys.map((kk, i) => {
				const rise = pop(f, kk.t, 16);
				const bob = Math.sin(f / 14 + i * 1.7) * 14;
				return rise > 0.01 ? <KeyBeast key={i} x={kk.x} y={kk.y + bob + (1 - rise) * 260} s={kk.s * clamp01(rise)} rot={Math.sin(f / 20 + i) * 6} mouth={0.25 + 0.2 * Math.abs(Math.sin(f / 8 + i))} seed={i * 7} look={[i % 2 ? 1 : -0.6, 0.2]} /> : null;
			})}
		</World>
	);
};

// ======================= J05 =======================
// "Primero copiaban la voz de un tripulante": the astronaut talks, the key at the porthole repeats the same wave.
export const J05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const voz = cue('J05', 'voz');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 40, 0, 1.06],
	]);
	return (
		<World cam={cam} bg="#2c3a6e" under={<RoomUnder />} fg={<CabinFg />} light={<Lighting id="j05" ambient={0.35} lights={roomLights()} />}>
			<Porthole x={760} y={560} r={190} />
			<Console x={260} w={360} />
			<Toon x={420} ground={RFLOOR} s={1.25} look={L.astro} view="q" facing={1} talking={f < voz + 30} mood="calm" seed={3} pose={{armN: [40, 50], armF: [-10, 30], handN: 'open'}} />
			{/* the copy, outside the porthole glass */}
			<KeyBeast x={790} y={520} s={0.55} mouth={0.2 + 0.6 * Math.abs(Math.sin(f / 3))} look={[-1, 0]} />
			<Bubble x={140} y={180} w={330} h={150} tx={400} ty={420} p={pop(f, 2, 10)} c={PAL.cream} seed={1}>
				<Wave x={170} y={255} w={270} h={80} n={18} c="#3a7ad0" seed={8} />
			</Bubble>
			<Bubble x={640} y={880} w={330} h={150} tx={760} ty={700} p={pop(f, voz, 10)} c={PAL.gold} seed={2}>
				<Wave x={670} y={955} w={270} h={80} n={18} c={PAL.ink} seed={8} />
			</Bubble>
		</World>
	);
};

// ======================= J06 =======================
// "y después su cuerpo": the key melts into a golden copy of the astronaut.
export const J06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('J06', 'cuerpo');
	const m = prog(f, c - 10, c + 12);
	const cam = useCam([
		[0, 0, 20, 1.05],
		[d, 0, -20, 1.15],
	]);
	return (
		<World cam={cam} bg="#2c3a6e" under={<RoomUnder alarm={m} />} fg={<CabinFg />} light={<Lighting id="j06" ambient={0.35} lights={roomLights([{k: 'pt', x: 760, y: 1100, r: 420, c: '#ffcf5a', p: m}])} />}>
			<Console x={120} w={300} />
			<Toon x={330} ground={RFLOOR} s={1.2} look={L.astro} view="q" facing={1} mood={m > 0.5 ? 'shock' : 'calm'} seed={3} pose={{armN: [20 + m * 40, 30], armF: [-10, 30]}} />
			{m < 1 && (
				<g transform={`translate(760 ${RFLOOR}) scale(${1 + m * 0.3} ${1 - m}) translate(-760 ${-RFLOOR})`}>
					<KeyBeast x={760} y={RFLOOR - 300} s={1} mouth={0.4} />
				</g>
			)}
			{m > 0 && (
				<g style={{filter: GOLD}} transform={`translate(760 ${RFLOOR}) scale(${1} ${m}) translate(-760 ${-RFLOOR})`}>
					<Toon x={760} ground={RFLOOR} s={1.2} look={L.astro} view="q" facing={-1} mood="calm" seed={9} pose={{armN: [10, 20], armF: [-6, 20]}} />
				</g>
			)}
		</World>
	);
};

// ======================= J07 =======================
// "Dispararles no servía."
export const J07: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const shots = [4, 14, 24, 34];
	const flash = Math.max(...shots.map((s) => (f >= s && f < s + 4 ? 1 - (f - s) / 4 : 0)));
	const hit = Math.max(...shots.map((s) => (f >= s + 3 && f < s + 9 ? 1 : 0)));
	const cam = useCam([
		[0, 0, 0, 1.1],
		[d, 0, 0, 1.16],
	]);
	const gun = (
		<Obj r={4}>
			<Cut pts={[[-10, -8], [70, -14], [74, 6], [-10, 12]]} fill="#5a6290" />
			<Cut pts={rect(-6, 6, 18, 34, 2)} fill="#3a3a58" />
		</Obj>
	);
	return (
		<World cam={cam} bg="#2c3a6e" under={<RoomUnder alarm={1} />} fg={<CabinFg />} light={<Lighting id="j07" ambient={0.4} lights={roomLights([{k: 'pt', x: 600, y: 985, r: 300, c: '#fff1a8', p: flash}])} />}>
			<Toon x={300} ground={RFLOOR} s={1.2} look={L.astro} view="side" facing={1} mood="tense" seed={3} pose={{armN: [92, -4], armF: [86, 2], lean: -4, legN: [14, 8], legF: [-16, 6]}} holdN={gun} />
			{flash > 0 && <Cut pts={ngon(600, 985, 40 * flash + 10, 26 * flash + 6, 9, f)} fill="#fff1a8" edge={0} boil={2} />}
			<g style={{filter: GOLD}} transform={hit ? `translate(${Math.sin(f * 3) * 6} 0)` : undefined}>
				<Toon x={800} ground={RFLOOR} s={1.2} look={L.astro} view="q" facing={-1} mood="calm" seed={9} pose={{armN: [10, 20], armF: [-6, 20]}} />
			</g>
			{hit > 0 && <Cut pts={ngon(780, 1060, 30, 30, 8, f)} fill="#fff6c8" edge={0} boil={2} />}
		</World>
	);
};

// ======================= J08 =======================
// "Las balas rompían la copia de fuera, y la persona seguía atrapada dentro."
export const J08: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const rompe = cue('J08', 'rompían');
	const persona = cue('J08', 'persona');
	const atr = cue('J08', 'atrapada');
	const br = prog(f, rompe, rompe + 26);
	const cam = useCam([
		[0, 0, 40, 1.05],
		[persona - 6, 0, 40, 1.05],
		[atr + 6, 0, 80, 1.5],
		[d, 0, 70, 1.55],
	]);
	const knock = Math.max(0, Math.sin(f / 4)) * prog(f, persona, persona + 6);
	return (
		<World cam={cam} bg="#2c3a6e" under={<RoomUnder alarm={0.5} />} fg={<CabinFg />} light={<Lighting id="j08" ambient={0.4} lights={roomLights([{k: 'pt', x: 540, y: 900, r: 460, c: '#ffcf5a', p: 0.6 + br * 0.4}])} />}>
			<Porthole x={540} y={430} r={140} />
			<Console x={130} w={220} />
			<Console x={950} w={220} />
			{/* the shell: two golden halves flying apart */}
			{br < 1 &&
				[-1, 1].map((sd) => (
					<g key={sd} style={{filter: GOLD}} opacity={1 - br} transform={`translate(${sd * br * 420} ${-Math.sin(br * Math.PI) * 120 + br * br * 300}) rotate(${sd * br * 50} 540 1100)`}>
						<defs>
							<clipPath id={`half${sd}`}>
								<rect x={sd < 0 ? 0 : 540} y={0} width={540} height={1920} />
							</clipPath>
						</defs>
						<g clipPath={`url(#half${sd})`}>
							<Toon x={540} ground={RFLOOR} s={1.3} look={L.astro} view="front" mood="calm" seed={9} breathe={false} />
						</g>
					</g>
				))}
			{/* what was inside: the key itself, with the crew member trapped in its bow */}
			{br > 0.15 && (
				<g opacity={clamp01((br - 0.15) * 3)}>
					<KeyBeast x={540} y={1150} s={1.6} mouth={0.15} look={[0, -0.4]} />
					<defs>
						<clipPath id="bow">
							<ellipse cx={540} cy={1038} rx={118} ry={132} />
						</clipPath>
					</defs>
					<ellipse cx={540} cy={1038} rx={118} ry={132} fill="#4a3a7a" />
					<g clipPath="url(#bow)">
						<Toon x={540} ground={1150} s={0.42} look={L.astro} view="front" mood="shock" seed={4} pose={{armN: [150 - knock * 30, -20], armF: [-150 + knock * 30, 20], handN: 'fist', handF: 'fist'}} />
					</g>
					<ellipse cx={540} cy={1038} rx={118} ry={132} fill="#ffd76a" opacity={0.25} />
					<Cut pts={[[470, 940], [520, 920], [480, 1000]]} fill="#fff" opacity={0.6} edge={0} />
				</g>
			)}
		</World>
	);
};

// ======================= J09 =======================
// "Nada de eso aparece en los archivos de la NASA."
export const J09: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const arch = cue('J09', 'archivos');
	const nasa = cue('J09', 'nasa');
	const open = prog(f, arch - 6, arch + 10);
	const FL = 1500;
	const cam = useCam([
		[0, 0, -40, 1.0],
		[d, 60, 40, 1.12],
	]);
	return (
		<World
			cam={cam}
			bg="#e8dcc0"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={FL + 400} fill="#d8c8a0" />
					{Array.from({length: 12}, (_, i) => (
						<Cut key={i} pts={rect(-300 + i * 150, -100, 8, FL + 100, i)} fill="#cdb890" edge={0} />
					))}
					<Cut pts={rect(-400, FL, 1880, 700, 2)} fill="#8a6a4a" edge={0} />
					<Cut pts={rect(80, 240, 920, 120, 3)} fill={PAL.navy} edge={0} />
					<Label x={540} y={325} text="ARCHIVO · NASA" size={72} font={SANS} weight={700} color={PAL.cream} spacing={4} />
				</>
			}
			light={<Lighting id="j09" ambient={0.35} lights={[{k: 'cone', x: 540, y: 380, spread: 60, len: 1300, c: '#ffeec0', dust: true}]} />}
		>
			<Cabinet x={200} floor={FL} labels={['2007', '2008', '2009', '2010']} seed={1} />
			<Cabinet x={540} floor={FL} open={open} seed={2} />
			<Cabinet x={880} floor={FL} labels={['2013', '2014', '2015', '2016']} seed={3} />
			{/* the open drawer is empty: dust puff */}
			{open > 0.5 &&
				Array.from({length: 6}, (_, i) => {
					const t = clamp01((f - arch - 6 - i * 2) / 30);
					return <circle key={i} cx={580 + rnd(i, 1) * 80} cy={1110 - t * 120 - i * 8} r={10 + t * 16} fill="#fff" opacity={0.5 * (1 - t)} />;
				})}
			<Stamp x={560} y={820} text="SIN REGISTROS" p={prog(f, nasa, nasa + 8)} size={74} rot={-8} />
		</World>
	);
};

// ======================= J10 =======================
// "La historia nació en TikTok en noviembre de 2026, con grabaciones falsas de caja negra"
export const J10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const nov = cue('J10', 'noviembre');
	const fal = cue('J10', 'falsas');
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 0, 0, 1.08],
	]);
	const hearts = Array.from({length: 8}, (_, i) => {
		const t = ((f + i * 11) % 60) / 60;
		return {x: 255 + rnd(i, 2) * 14, y: 460 - t * 240, o: 1 - t, s: 0.25 + t * 0.15};
	});
	return (
		<World
			cam={cam}
			bg="#1e1450"
			under={
				<>
					<rect x={-400} y={-400} width={1880} height={2720} fill="#2a1a6a" />
					{Array.from({length: 14}, (_, i) => (
						<Cut key={i} pts={ngon(rnd(i, 1) * 600 + 540, rnd(i, 2) * 900 + 960, 40 + Math.abs(rnd(i, 3)) * 50, 40 + Math.abs(rnd(i, 3)) * 50, 9, i)} fill={['#3a2a8a', '#4a2a7a', '#2a3a8a'][i % 3]} edge={0} />
					))}
				</>
			}
			light={<Lighting id="j10" ambient={0.25} lights={[{k: 'pt', x: 540, y: 900, r: 700, c: '#c8a8ff'}]} />}
		>
			{/* likes / comments / shares column and viewer comments */}
			{[['♥', '2,1 M', '#e8435a'], ['…', '48 K', '#cfd6ff'], ['➦', '310 K', '#7af0a8']].map(([ic, n, c], i) => (
				<g key={i} transform={`translate(910 ${760 + i * 200}) scale(${pop(f, 6 + i * 5, 10)})`}>
					<Obj r={5}>
						<Cut pts={ngon(0, 0, 66, 66, 16, i)} fill="#2a1a5a" />
					</Obj>
					<Label x={0} y={22} text={ic} size={64} font={SANS} weight={700} color={c} />
					<Label x={0} y={112} text={n} size={36} font={SANS} weight={700} color="#fff" />
				</g>
			))}
			{[['¿¿ES REAL??', 640], ['QUÉ MIEDO', 1150], ['#llaves', 1400]].map(([t, y], i) => (
				<g key={i} transform={`translate(0 ${(1 - pop(f, 12 + i * 10, 12)) * 60})`} opacity={pop(f, 12 + i * 10, 12)}>
					<Obj r={5}>
						<Cut pts={rect(40, Number(y) - 50, 250, 76, 70 + i)} fill={PAL.cream} />
					</Obj>
					<Label x={165} y={Number(y) + 2} text={String(t)} size={32} font={SANS} weight={700} color={PAL.ink} />
				</g>
			))}
			<Card x={540} y={1440} w={420} h={110} size={56} text="12 M VISTAS" p={pop(f, nov + 10, 12)} c={PAL.red} ink={PAL.cream} rot={-2} />
			<Phone x={540} y={900} s={1.45} rot={-3}>
				<rect width={300} height={560} fill="#120c24" />
				<BlackBox x={150} y={250} s={0.42} active={0.9} timer="07:30" stamp={prog(f, fal, fal + 8)} />
				{hearts.map((h, i) => (
					<g key={i} opacity={h.o}>
						<Heart x={h.x} y={h.y} s={h.s} seed={i} />
					</g>
				))}
				<rect x={0} y={470} width={300} height={90} fill="#000" opacity={0.4} />
				<Label x={16} y={505} text="@caja_negra_o9" size={20} font={SANS} weight={700} color="#fff" anchor="start" />
				<Label x={16} y={535} text="#llaves #júpiter" size={18} font={SANS} color="#cfd6ff" anchor="start" />
			</Phone>
			<Card x={820} y={330} w={340} h={200} size={70} text="NOV" sub="2026" p={pop(f, nov, 12)} c={PAL.gold} rot={6} />
		</World>
	);
};

// ======================= J11 =======================
// "y en días ya había versiones hechas con inteligencia artificial": the AI clip — a man running through a park from flying keys.
export const J11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const ia = cue('J11', 'inteligencia');
	const GY = 1430;
	const ph = f / 14;
	const run = walkPose(ph, 1.6);
	const cam = useCam([
		[0, 0, 0, 1.0],
		[d, 40, -20, 1.08],
	]);
	const manX = 700 + nz(f / 30) * 10;
	return (
		<World
			cam={cam}
			bg="#9ad8ff"
			sky={
				<>
					<rect x={-600} y={-600} width={2280} height={3200} fill="#9ad8ff" />
					<Cloud x={200} y={240} s={1.2} seed={1} />
					<Cloud x={820} y={180} s={0.9} seed={2} />
				</>
			}
			far={
				<>
					{Array.from({length: 6}, (_, i) => (
						<Cut key={i} pts={rect(-100 + i * 220, 520 - (i % 3) * 120, 150, 500 + (i % 3) * 120, i)} fill={['#b8c8e0', '#a8b8d8', '#c8d4e8'][i % 3]} />
					))}
					{[0, 1, 2, 3, 4].map((i) => (
						<Tree key={i} x={-60 + i * 300} y={1060} s={1.3} seed={i + 3} leaf="#3f9a4a" />
					))}
				</>
			}
			farDepth={0.5}
			under={
				<>
					<Cut pts={rect(-600, 1040, 2280, 1600, 1)} fill="#6ab84a" edge={0} />
					<Cut pts={[[300, 1040], [560, 1040], [900, GY + 600], [-200, GY + 600]]} fill="#d8b888" edge={0} />
					{Array.from({length: 20}, (_, i) => (
						<Cut key={i} pts={ngon(rnd(i, 1) * 600 + 540, 1100 + Math.abs(rnd(i, 2)) * 500, 8, 4, 6, i)} fill="#c89a58" edge={0} />
					))}
				</>
			}
			light={<Lighting id="j11" ambient={0.12} lights={[{k: 'pt', x: 900, y: 100, r: 1600, c: '#fff4c8'}]} />}
			vig={0.3}
		>
			<Bush x={980} y={1180} s={1.1} seed={2} />
			<Bush x={80} y={1220} s={1.2} seed={4} />
			{/* dust kicked up behind each key */}
			{[0, 1, 2].map((i) => {
				const kx = 120 + i * 190;
				return Array.from({length: 4}, (_, j) => {
					const t = ((f + j * 9 + i * 5) % 36) / 36;
					return <circle key={`${i}${j}`} cx={kx - t * 160} cy={1290 + i * 30 - t * 40} r={20 + t * 40} fill="#e8d4b0" opacity={0.55 * (1 - t)} />;
				});
			})}
			{[0, 1, 2].map((i) => (
				<KeyBeast key={i} x={110 + i * 190 + nz(f / 12, i) * 14} y={820 + (i % 2) * 90 + Math.sin(f / 6 + i) * 18} s={0.95 - i * 0.08} rot={-18 + nz(f / 10, i) * 6} mouth={0.2} look={[1, 0]} seed={i * 5} />
			))}
			<Toon x={manX} ground={GY + walkBob(ph)} s={1.35} look={L.keyMan} view="q" facing={1} mood="shock" seed={6} pose={{...run, lean: 12, armN: [run.armN![0] * 1.6, 70], armF: [run.armF![0] * 1.6, 70], handN: 'fist', handF: 'open'}} />
			<g transform={`translate(0 ${(1 - pop(f, ia, 12)) * -300})`}>
				<Obj r={5}>
					<Cut pts={rect(60, 110, 420, 76, 2)} fill="#1c1830" />
					<Label x={270} y={162} text="GENERADO CON IA" size={42} font={SANS} weight={700} color="#fff" />
				</Obj>
			</g>
		</World>
	);
};
const walkBob = (phase: number) => -Math.abs(Math.cos(phase * Math.PI * 2)) * 14;

// ======================= J12 =======================
// "La única nave que salió hacia Júpiter en 2011 fue Juno, una sonda sin nadie a bordo."
export const J12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const juno = cue('J12', 'juno');
	const sin = cue('J12', 'sin nadie');
	const t = f / d;
	const cam = useCam([
		[0, 0, 60, 1.0],
		[juno, 0, 0, 1.1],
		[d, 0, -20, 1.18],
	]);
	return (
		<Space id="j12" cam={cam} amb={0.2} seed={7} far={<Jupiter x={540} y={1650} r={760} spin={f / 600} />} lights={[{k: 'pt', x: -300, y: 200, r: 1500, c: '#fff1c8'}]}>
			<path d="M -200 420 Q 300 700 700 860" stroke="#cfd6ff" strokeWidth={6} strokeDasharray="22 18" fill="none" opacity={0.6} />
			<Obj r={5}>
				<Cut pts={ngon(110, 300, 56, 56, 16, 5)} fill="#3a8ad0" />
				<Cut pts={ngon(90, 290, 26, 18, 9, 6)} fill="#4c9a3c" edge={0} />
				<Cut pts={ngon(930, 620, 40, 40, 14, 7)} fill="#e8d07a" />
				<Cut pts={ngon(860, 200, 30, 30, 12, 8)} fill="#d8c8b0" />
			</Obj>
			<Label x={110} y={400} text="TIERRA" size={32} font={SANS} weight={700} color="#cfd6ff" />
			<Juno x={lerp(380, 700, t)} y={lerp(980, 860, t)} s={0.95} spin={f / 260} />
			<Card x={540} y={380} w={460} h={140} size={80} text="JUNO" sub="2011" p={pop(f, juno, 12)} c={PAL.gold} rot={-3} />
			<Card x={760} y={1300} w={440} h={110} size={50} text="0 TRIPULANTES" p={pop(f, sin, 12)} c={PAL.cream} rot={4} />
		</Space>
	);
};

// ======================= J13 =======================
// "Aun así, en internet sigue sonando la grabación." Phones everywhere, all playing it.
export const J13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const son = cue('J13', 'sonando');
	const cam = useCam([
		[0, 0, 0, 1.25],
		[d, 0, 0, 1.0],
	]);
	const phones: [number, number, number, number][] = [
		[540, 900, 1.05, -2],
		[180, 560, 0.62, -10],
		[900, 560, 0.62, 9],
		[160, 1340, 0.6, 8],
		[920, 1340, 0.6, -7],
		[540, 1740, 0.5, 4],
		[80, 960, 0.48, -6],
		[1000, 960, 0.48, 7],
	];
	return (
		<World cam={cam} bg="#1e1450" under={<rect x={-600} y={-600} width={2280} height={3200} fill="#241660" />} light={<Lighting id="j13" ambient={0.3} lights={phones.map(([x, y], i) => ({k: 'pt', x, y, r: 360, c: '#7af0a8', p: 0.7} as Light))} />}>
			{phones.map(([x, y, s, r], i) => (
				<Phone key={i} x={x} y={y} s={s * pop(f, i * 4, 12)} rot={r}>
					<rect width={300} height={560} fill="#0e1a2e" />
					<Wave x={30} y={280} w={240} h={160} n={18} seed={i * 3} />
					<Label x={150} y={120} text="07:30" size={54} font={SANS} weight={700} color="#7af0a8" />
				</Phone>
			))}
			<Bubble x={300} y={250} w={480} h={180} tx={520} ty={480} p={pop(f, son, 10)} c={PAL.gold} seed={4}>
				<Label x={540} y={370} text="¡LLAVES!" size={100} font={SANS} weight={700} color={PAL.ink} />
			</Bubble>
		</World>
	);
};

export const JUPITER_SCENES: Record<string, React.FC<{d: number}>> = {J01, J02, J03, J04, J05, J06, J07, J08, J09, J10, J11, J12, J13};
