import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cut, Glow, k, Label, Layer, ngon, Pt, rect, Stage, strip, useCam} from '../kit/paper';
import {LEG, LOOKS, Person, shade} from '../kit/Person';
import {Card, P, TableTop} from '../kit/props';
import {idle, Magnifier, sit, TopHand, walk} from '../kit/motion';
import {BeachBack, BeachFore, wallFootY} from '../sets/Beach';
import {FLOOR, WallClock} from '../sets/Room';
import {Bench, LabRoom, PoisonBottle, SheetTable} from '../sets/Lab';
import {cue} from '../timeline';
import {SANS, TYPE} from '../kit/fonts';
import {Body, BODY_X, BODY_Y, S} from './A';

const PROM = 420; // promenade surface
const Bench2: React.FC<{x: number; dark?: number}> = ({x, dark = 1}) => (
	<g>
		<Cut pts={rect(x - 110, PROM - 112, 240, 14, 1)} fill={shade('#7a5134', dark)} seed={2100} />
		<Cut pts={rect(x - 110, PROM - 190, 14, 100, 2)} fill={shade('#6b4528', dark)} seed={2101} />
		{[0, 1, 2].map((i) => (
			<Cut key={i} pts={rect(x - 110, PROM - 190 + i * 28, 240, 14, i + 3)} fill={shade('#7a5134', dark)} seed={2102 + i} />
		))}
		<Cut pts={rect(x - 100, PROM - 98, 12, 98, 6)} fill={shade('#3a3028', dark)} seed={2106} />
		<Cut pts={rect(x + 110, PROM - 98, 12, 98, 7)} fill={shade('#3a3028', dark)} seed={2107} />
	</g>
);

// Small clock card for "time" beats
const ClockCard: React.FC<{x: number; y: number; h: number; m: number; s?: number; o?: number; night?: boolean}> = ({x, y, h, m, s = 1, o = 1, night}) => (
	<g opacity={o} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
		<Card w={220} h={220} color={night ? '#2a3150' : '#efe7d6'} seed={9} />
		<g transform={`translate(${x} ${y})`}>
			<WallClock x={0} y={0} r={80} h={h} m={m} />
		</g>
	</g>
);

// S12 — pathologist John Cleland: about 45, very fit, died around 2 a.m.
export const S12: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S12', 'unos 45');
	const c2 = cue('S12', 'excelente');
	const c3 = cue('S12', 'dos de la madrugada');
	const cam = useCam([[0, -120, 40, 1.25], [c2, 0, 0, 1.1], [d, 80, -20, 1.18]]);
	const write = Math.sin(f / 4) * 6;
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<LabRoom lampX={760} />
			</Layer>
			<Layer depth={1}>
				<SheetTable x={440} />
				<Person x={1250} y={FLOOR - LEG} facing={-1} look={LOOKS.cleland} pose={{...idle(f, 3), lean: 8, head: 10, armF: [44, 96 + write], armB: [36, 100]}} face={{eye: 'down', brow: 4}} seed={9} prop={(h) => <P x={h[0] + 6} y={h[1] + 4} r={-14}><Cut pts={rect(-36, -50, 72, 96, 1)} fill="#8a6a4a" seed={2110} /><Cut pts={rect(-30, -40, 60, 80, 2)} fill="#f6f1e6" edge={0} seed={2111} /></P>} />
			</Layer>
			<Layer depth={1.1}>
				<P x={1650} y={300} r={-4} s={k(f, [c1 - 4, c1 + 10], [0, 1])}>
					<Card w={260} h={170} seed={21}>
						<Label x={0} y={30} text="≈ 45" size={92} font={SANS} weight={700} color="#2a201a" />
						<Label x={0} y={70} text="años" size={30} font={TYPE} color="#7a1f1a" />
					</Card>
				</P>
				<P x={1650} y={540} r={3} s={k(f, [c2 - 4, c2 + 10], [0, 1])}>
					<Card w={260} h={170} seed={22}>
						{/* fitness meter, needle swings to the top */}
						<Cut pts={Array.from({length: 9}, (_, i) => [Math.cos(Math.PI + (i / 8) * Math.PI) * 90, 40 + Math.sin(Math.PI + (i / 8) * Math.PI) * 90] as Pt).concat([[60, 40], [-60, 40]])} fill="#cfe0c8" edge={2} seed={2112} />
						<g transform={`rotate(${k(f, [c2, c2 + 30], [-80, 60])} 0 40)`}>
							<Cut pts={strip([0, 40], [0, -36], 8, 3)} fill="#a8322a" edge={1} seed={2113} />
						</g>
					</Card>
				</P>
				<g opacity={k(f, [c3 - 4, c3 + 10], [0, 1])}>
					<ClockCard x={1650} y={800} h={2} m={0} night />
					<Cut pts={ngon(1730, 720, 22, 22, 9, 1)} fill="#efe6c4" seed={2114} />
					<Cut pts={ngon(1740, 714, 18, 20, 9, 2)} fill="#2a3150" edge={0} seed={2115} />
				</g>
			</Layer>
		</Stage>
	);
};

// Dusk / night witnesses on the promenade
// S13 — the night before: witnesses saw a man, same posture, same place
export const S13: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S13', 'en esa misma postura');
	const cam = useCam([[0, -80, -80, 1.15], [c, -60, -30, 1.25], [d, -40, -10, 1.32]]);
	const same = k(f, [c, c + 12, c + 50, c + 70], [0, 1, 1, 0]);
	const people = [
		{look: LOOKS.detective2, x0: -260, v: 2.6, seed: 31},
		{look: LOOKS.walkerW, x0: -520, v: 2.4, seed: 32},
		{look: LOOKS.finder, x0: 620, v: -2.2, seed: 33},
	];
	return (
		<Stage cam={cam}>
			<BeachBack tod="dusk" />
			<Layer depth={1}>
				{people.map((p, i) => {
					const w = walk(f / 24 + i * 0.4);
					return <Person key={i} x={p.x0 + p.v * f} y={PROM - LEG * 0.82 + w.bob * 0.8} s={0.82} facing={p.v > 0 ? 1 : -1} look={{...p.look, hat: p.look.hat}} pose={{...w.pose, head: 18}} seed={p.seed} />;
				})}
				<Body cig={false} />
				{/* dashed outline: the same posture as next morning */}
				<g opacity={same}>
					<polygon points={ngon(BODY_X + 20, BODY_Y - 40, 230, 150, 14, 4, 0.05).map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff3d0" strokeWidth={5} strokeDasharray="16 10" />
				</g>
			</Layer>
			<BeachFore tod="dusk" />
		</Stage>
	);
};

// S14 — a couple at about 7 p.m. sees him stretch out his right arm and let it fall
export const S14: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S14', 'hacia las siete');
	const c2 = cue('S14', 'estirar');
	const c3 = cue('S14', 'dejarlo caer');
	const lift = k(f, [c2, c2 + 18, c3, c3 + 8], [0, 1, 1, 0]);
	const cam = useCam([[0, -220, -60, 1.1], [c2, -200, -20, 1.25], [d, -190, -10, 1.3]]);
	return (
		<Stage cam={cam}>
			<BeachBack tod="dusk" />
			<Layer depth={1}>
				<Person x={250} y={PROM - LEG * 0.84} s={0.84} look={LOOKS.walkerW} pose={{lean: 8, head: 24, armF: [40, 40], armB: [30, 50], legF: [4, 2], legB: [-4, 2]}} face={{eye: f > c2 ? 'wide' : 'down', mouth: f > c2 && f < c3 + 20 ? 'o' : 'n'}} seed={34} />
				<Person x={360} y={PROM - LEG * 0.86} s={0.86} look={LOOKS.walkerM} pose={{lean: 10, head: 26, armF: [f > c2 ? 70 : 30, 20], armB: [26, 50], legF: [4, 2], legB: [-4, 2]}} face={{eye: 'down', brow: -10}} seed={35} />
				<Body armLift={lift} cig={false} />
			</Layer>
			<BeachFore tod="dusk" />
			<ClockCard x={1680} y={220} h={7} m={0} s={0.8} o={k(f, [c1 - 6, c1 + 8], [0, 1])} />
		</Stage>
	);
};

// S15 — night: another couple watches him for half an hour; he doesn't even swat the mosquitoes
export const S15: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S15', 'media hora');
	const c2 = cue('S15', 'mosquitos');
	const c3 = cue('S15', 'dormía');
	const c4 = cue('S15', 'borracho');
	const cam = useCam([[0, -260, -60, 1.2], [c2, -280, 20, 1.6], [c3, -200, -60, 1.3], [d, -180, -60, 1.32]]);
	const minutes = 40 + k(f, [c1, c2 + 20], [0, 30]);
	const swarm = k(f, [c2 - 30, c2], [0, 1]);
	return (
		<Stage cam={cam}>
			<BeachBack tod="night" />
			<Layer depth={1}>
				<Bench2 x={230} dark={0.55} />
				<Person x={180} y={PROM - 112} s={1} look={LOOKS.detective2} pose={sit({head: 20, armF: [40, 50], armB: [30, 60]})} face={{eye: 'down'}} seed={36} />
				<Person x={290} y={PROM - 112} s={0.95} look={LOOKS.walkerW} pose={sit({head: 22, armF: [30, 80], armB: [20, 70]})} face={{eye: 'down', talk: f > c3 && f < c4 + 20}} seed={37} />
				<Body cig={false} />
				{/* mosquitoes circling his face and hands */}
				<g opacity={swarm}>
					{Array.from({length: 14}, (_, i) => {
						const a = f / (6 + (i % 4)) + i * 1.9;
						const cx = (i % 2 ? 620 : 760) + Math.cos(a) * (30 + (i % 5) * 8);
						const cy = (i % 2 ? 520 : 650) + Math.sin(a * 1.3) * (22 + (i % 3) * 8);
						const wing = f % 2 ? 6 : 2;
						return (
							<g key={i}>
								<Cut pts={[[cx - 4, cy], [cx + 4, cy - 1], [cx + 4, cy + 2], [cx - 4, cy + 2]]} fill="#1b1b22" edge={0} boil={0.2} seed={2200 + i} />
								<Cut pts={[[cx - 1, cy], [cx - 6, cy - wing], [cx + 2, cy - 1]]} fill="#c9d0e0" edge={0} opacity={0.7} boil={0.2} seed={2220 + i} />
							</g>
						);
					})}
				</g>
			</Layer>
			<BeachFore tod="night" />
			<Layer depth={1}>
				<g opacity={k(f, [c3 - 4, c3 + 8], [0, 1])}>
					<P x={300} y={130}>
						<Cut pts={[[-120, -60], [-40, -90], [80, -84], [130, -20], [90, 50], [-80, 50], [-130, 0]]} fill="#efe7d6" seed={2240} />
						<Label x={-30} y={20} text="Zz" size={60} font={SANS} weight={700} color="#3a4a78" />
						<g opacity={k(f, [c4 - 4, c4 + 8], [0, 1])}>
							<Cut pts={[[50, 30], [80, 30], [78, -20], [70, -30], [70, -50], [60, -50], [60, -30], [52, -20]]} fill="#6a4a2a" seed={2241} />
						</g>
					</P>
					<Cut pts={ngon(250, 210, 14, 12, 7, 1)} fill="#efe7d6" seed={2242} />
				</g>
			</Layer>
			<ClockCard x={1700} y={200} h={Math.floor(minutes / 60) + 7} m={minutes % 60} s={0.75} night o={k(f, [c1 - 6, c1 + 6, c2 + 30, c2 + 40], [0, 1, 1, 0])} />
		</Stage>
	);
};

// S16 — nobody saw his face: darkness swallows it
export const S16: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -330, -40, 2.6], [d, -340, -30, 3.2]]);
	const dark = k(f, [0, d * 0.6], [0.3, 0.92]);
	return (
		<Stage cam={cam}>
			<BeachBack tod="night" />
			<Layer depth={1}>
				<Body cig={false} />
				<Cut pts={[[BODY_X - 150, BODY_Y - 250], [BODY_X - 40, BODY_Y - 262], [BODY_X - 10, BODY_Y - 150], [BODY_X - 70, BODY_Y - 120], [BODY_X - 160, BODY_Y - 150]]} fill="#070a16" edge={0} opacity={dark} seed={2260} />
			</Layer>
			<Layer depth={0} shadow={false}>
				<rect x={0} y={0} width={1920} height={1080} fill="#05070f" opacity={dark * 0.45} />
			</Layer>
		</Stage>
	);
};

// S17 — the autopsy found no foreign substance
export const S17: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 200, 60, 1.35], [d, 260, 40, 1.45]]);
	const lift = k(f, [6, 40], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<LabRoom lampX={1100} />
			</Layer>
			<Layer depth={1}>
				<Bench x={760} />
				<Person x={1520} y={FLOOR - LEG} facing={-1} look={LOOKS.cleland} pose={{lean: 4, head: -10 + lift * 6, armF: [60 + lift * 60, 70 - lift * 40], armB: [30, 90], legF: [4, 2], legB: [-4, 2]}} face={{eye: 'open', brow: -4}} seed={9} prop={(h) => <P x={h[0]} y={h[1]} r={-10}><Cut pts={rect(-10, -80, 22, 110, 1)} fill="#e7f0f2" opacity={0.9} seed={2300} /><Cut pts={rect(-8, -20, 18, 46, 2)} fill="#cfe3ea" edge={0} seed={2301} /></P>} />
			</Layer>
			<Layer depth={1.1}>
				<P x={1180} y={260} s={k(f, [d * 0.45, d * 0.6], [0, 1])} r={-3}>
					<Card w={300} h={150} seed={23}>
						{[0, 1, 2, 3].map((i) => (
							<g key={i}>
								<Cut pts={rect(-120, -50 + i * 28, 140, 6, i)} fill="#8a7a62" edge={0} seed={2310 + i} />
								<Label x={70} y={-40 + i * 28} text="—" size={30} font={SANS} color="#3d6a4a" />
							</g>
						))}
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S18 — not a natural death; a poison the tests of the time could not detect
export const S18: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S18', 'veneno');
	const c2 = cue('S18', 'no podían detectar');
	const cam = useCam([[0, -200, 40, 1.2], [c1, 200, -20, 1.25], [d, 240, -40, 1.45]]);
	const scan = k(f, [c1 + 30, c2 + 20], [0, 1]);
	const vanish = k(f, [c2 - 10, c2 + 30], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<LabRoom lampX={900} />
			</Layer>
			<Layer depth={1}>
				<SheetTable x={260} w={520} />
				<Person x={800} y={FLOOR - LEG} look={LOOKS.cleland} pose={{...idle(f, 1), lean: 4, armF: [30 + Math.sin(f / 10) * 8, 70], armB: [10, 30]}} face={{talk: f < c1, brow: 6}} seed={9} />
				<Person x={1040} y={FLOOR - LEG * 0.98} s={0.98} facing={-1} look={{...LOOKS.detective, hat: undefined, coat: false, apron: '#f1efe8', glasses: true, hairStyle: 'slick'}} pose={{...idle(f, 4), armF: [20, 100], armB: [10, 90]}} face={{eye: f > c1 ? 'squint' : 'open', brow: -8}} seed={41} />
			</Layer>
			<Layer depth={1.1}>
				<g opacity={k(f, [c1 - 10, c1 + 6], [0, 1])}>
					<P x={1450} y={540}>
						<Glow x={0} y={0} r={260} color="#7ae0a0" o={0.25 * (1 - vanish)} />
						<PoisonBottle vanish={vanish} />
						<Label x={0} y={70} text="?" size={110} font={SANS} weight={700} color="#efe7d6" o={vanish} />
					</P>
					{/* test-tube scan beam passes through without catching it */}
					<g opacity={scan > 0 && scan < 1 ? 1 : 0}>
						<Cut pts={rect(1250 + scan * 400, 300, 10, 480, 1)} fill="#ffe28a" edge={0} opacity={0.8} seed={2320} />
						<Glow x={1255 + scan * 400} y={540} r={120} color="#ffe28a" o={0.4} />
					</g>
				</g>
			</Layer>
		</Stage>
	);
};

// S19 — a man who walked the coast all day... but the shoes are clean and freshly polished
export const S19: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cz = cue('S19', 'sus zapatos');
	const cl = cue('S19', 'recién lustrados');
	const slide = k(f, [cz - 14, cz], [0, 1]);
	const camA = useCam([[0, 0, 0, 1.1], [cz, 200, 40, 1.2]]);
	const camB = useCam([[cz, 0, 0, 1.2], [d, 0, 20, 1.38]]);
	const w = walk(f / 22);
	return (
		<>
			<Stage cam={camA}>
				<BeachBack tod="day" />
				<Layer depth={1}>
					{/* the supposed day-long walk along the shore, sand puffs at each step */}
					<Person x={1500 - f * 2.4} y={wallFootY(1500 - f * 2.4) + 120 - LEG + w.bob} s={0.9} facing={-1} look={LOOKS.unknown} pose={w.pose} seed={3} />
					{Array.from({length: 4}, (_, i) => {
						const t = ((f + i * 8) % 32) / 32;
						const x = 1500 - (f - t * 32) * 2.4 + 30;
						return <Cut key={i} pts={ngon(x, wallFootY(x) + 150 - t * 20, 10 + t * 16, 6 + t * 8, 8, i)} fill="#e6d2a8" edge={0} opacity={1 - t} seed={2400 + i} />;
					})}
				</Layer>
				<BeachFore tod="day" />
			</Stage>
			<AbsoluteFill style={{translate: `${(1 - slide) * 100}% 0`}}>
				{slide > 0 && (
					<Stage cam={camB}>
						<Layer depth={1}>
							<TableTop tone="#6a4a30" />
							<Shoe x={760} y={640} r={-4} />
							<Shoe x={1180} y={660} r={3} flip />
							{/* polish sparkles */}
							{[[690, 560], [880, 580], [1110, 585], [1300, 600], [780, 620]].map(([x, y], i) => {
								const t = (f - cl + i * 7) % 28;
								const s = f > cl - 10 ? Math.max(0, Math.sin((t / 28) * Math.PI)) : 0;
								return <Cut key={i} pts={[[x, y - 30 * s], [x + 6 * s, y - 6 * s], [x + 30 * s, y], [x + 6 * s, y + 6 * s], [x, y + 30 * s], [x - 6 * s, y + 6 * s], [x - 30 * s, y], [x - 6 * s, y - 6 * s]]} fill="#fffbe6" edge={0} seed={2410 + i} />;
							})}
						</Layer>
						<Layer depth={1.2}>
							<Magnifier x={k(f, [cz, d], [600, 1250])} y={k(f, [cz, d], [460, 520])} r={90} />
						</Layer>
					</Stage>
				)}
			</AbsoluteFill>
		</>
	);
};

// Polished oxford shoe, side view (top-down table but shown in profile as laid on its side)
const Shoe: React.FC<{x: number; y: number; r?: number; flip?: boolean}> = ({x, y, r = 0, flip}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -1 : 1} 1)`}>
		<Cut pts={[[-170, 40], [-176, -40], [-150, -70], [-60, -74], [20, -40], [120, -20], [180, 0], [190, 30], [170, 50], [-160, 54]]} fill="#3a2418" seed={2420} />
		<Cut pts={[[-176, 46], [190, 34], [186, 56], [-172, 64]]} fill="#1d130d" seed={2421} />
		<Cut pts={[[-60, -74], [20, -40], [-10, -30], [-70, -58]]} fill="#4f3324" edge={1.5} seed={2422} />
		{[0, 1, 2].map((i) => (
			<Cut key={i} pts={strip([-50 + i * 18, -60 + i * 8], [-30 + i * 18, -66 + i * 8], 3, 3)} fill="#d9c9a6" edge={0} seed={2423 + i} />
		))}
		<Cut pts={[[60, -24], [150, -6], [140, 2], [60, -14]]} fill="#fff" edge={0} opacity={0.55} seed={2427} />
		<Cut pts={[[-150, -60], [-110, -64], [-118, -56], [-150, -52]]} fill="#fff" edge={0} opacity={0.45} seed={2428} />
	</g>
);

// S20 — maybe he died somewhere else... only a conjecture
export const S20: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S20', 'en otro sitio');
	const c2 = cue('S20', 'conjetura');
	const cam = useCam([[0, 0, 0, 1.15], [d, 60, 0, 1.25]]);
	const draw = k(f, [c1 - 10, c2], [0, 1]);
	const fade = k(f, [c2, c2 + 30], [0, 1]);
	// dotted path from an unknown house to the seawall
	const path: Pt[] = Array.from({length: 26}, (_, i) => {
		const t = i / 25;
		return [520 + t * 860, 380 + Math.sin(t * 4) * 90 + t * 230];
	});
	const n = Math.floor(draw * path.length);
	const pen = path[Math.min(path.length - 1, n)];
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop tone="#5e4028" night />
				<P x={960} y={540} r={-2}>
					<Card w={1200} h={760} color="#efe7d6" seed={31} />
				</P>
				{/* house sketch */}
				<g>
					<Cut pts={rect(420, 330, 160, 120, 1)} fill="#d9cdb4" edge={2} seed={2500} />
					<Cut pts={[[400, 332], [500, 260], [600, 332]]} fill="#b9876a" seed={2501} />
					<Label x={500} y={500} text="?" size={80} font={SANS} weight={700} color="#7a1f1a" />
				</g>
				{/* seawall sketch with the reclining figure */}
				<g>
					<Cut pts={rect(1300, 560, 260, 60, 2)} fill="#a8a094" edge={2} seed={2502} />
					<Cut pts={[[1300, 620], [1560, 620], [1600, 720], [1260, 720]]} fill="#e2c89c" edge={2} seed={2503} />
					<Cut pts={[[1360, 610], [1380, 560], [1400, 560], [1420, 612], [1500, 612], [1500, 624], [1370, 624]]} fill="#6e6a62" seed={2504} />
				</g>
				{path.slice(0, n).map(([x, y], i) => (i % 2 ? null : <Cut key={i} pts={ngon(x, y, 8, 8, 6, i)} fill="#7a1f1a" edge={0} opacity={1 - fade * 0.6} seed={2510 + i} />))}
				<Label x={960} y={880} text="CONJETURA" size={60} font={TYPE} color="#7a1f1a" o={fade} rot={-3} />
			</Layer>
			<Layer depth={1.2}>
				{draw > 0 && draw < 1 && (
					<g>
						<TopHand from={[pen[0] + 600, pen[1] + 700]} to={[pen[0] + 40, pen[1] + 50]} sleeve="#f1efe8" skin="#e0b28c" />
						<Cut pts={strip([pen[0], pen[1]], [pen[0] + 60, pen[1] + 70], 10, 12)} fill="#c9a85a" seed={2560} />
					</g>
				)}
			</Layer>
		</Stage>
	);
};

