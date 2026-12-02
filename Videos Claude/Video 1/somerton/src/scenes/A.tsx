import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, k, Label, Layer, ngon, Pt, rect, rnd, Stage, useCam} from '../kit/paper';
import {LEG, LOOKS, Person} from '../kit/Person';
import {Bag, Card, Cigarette, Jacket, P, RedX, Scissors, Singlet, Stamp, TableTop, Tag, Tie} from '../kit/props';
import {Gull, idle, Magnifier, recline, SEAT_HIP, sit, TopHand, walk} from '../kit/motion';
import {BeachBack, BeachFore, wallFootY} from '../sets/Beach';
import {Cabinet, Chair, CoatRack, Desk, DeskLamp, FLOOR, Room, Shelf, WallClock, Window, WindowLight} from '../sets/Room';
import {Cork, KERB, Pin, RedString, StreetBack} from '../sets/Street';
import {AusMap, proj, WorldMap} from '../kit/maps';
import {cue} from '../timeline';
import {SANS, TYPE} from '../kit/fonts';

export type S = {d: number};

// The unknown man reclined against the seawall. Shared by every beach shot.
export const BODY_X = 700;
export const BODY_Y = wallFootY(BODY_X) - 22;
export const Body: React.FC<{armLift?: number; cig?: boolean}> = ({armLift = 0, cig = true}) => (
	<Person
		x={BODY_X}
		y={BODY_Y}
		look={LOOKS.unknown}
		pose={recline({armF: [30 + armLift * 70, 8 + armLift * 30]})}
		face={{eye: 'closed', mouth: 'n', blink: false}}
		seed={3}
		over={(T) => (cig ? <P x={T(26, 146)[0]} y={T(26, 146)[1]} r={-24} s={1.4}><Cigarette burn={0.5} /></P> : null)}
	/>
);

// 1948 police office, shared by several interior shots
export const Office: React.FC<{night?: boolean}> = ({night}) => (
	<>
		<Room wall="#b9a27c" wains="#6b4a30" dark={night ? 0.6 : 1} />
		<Window x={1180} y={220} night={night} />
		<Cabinet x={1560} />
		<Shelf x={-60} y={160} w={420} rows={3} seed={2} />
		<WallClock x={900} y={260} h={night ? 21 : 16} m={night ? 40 : 15} />
		<CoatRack x={1820} />
	</>
);

// S01 — scissors snip the labels off the jacket collar
export const S01: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -60, -200, 1.9], [d * 0.55, -20, -120, 1.45], [d, 0, -40, 1.15]]);
	const cutAt = [24, 62, 100];
	const cut = cutAt.filter((c) => f > c).length;
	const sx = k(f, [0, 30, 68, 106, 150], [820, 880, 930, 990, 1240]);
	const sy = k(f, [0, 30, 68, 106, 150], [330, 350, 360, 372, 300]);
	const open = 14 * Math.abs(Math.sin(f / 5));
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={560}>
					<Jacket holes={cut} />
				</P>
				{cutAt.map((c, i) => {
					const t = Math.max(0, f - c);
					return (
						<P key={i} x={960 - 26 + i * 18 + t * (3 + i)} y={560 - 204 + i * 8 + t * t * 0.08} r={t * (4 + i * 2)}>
							<Cut pts={rect(-30, -13, 60, 26, i)} fill="#efe7d6" edge={2} seed={60 + i} />
							<Cut pts={rect(-24, -3, 48, 6, i + 3, 0.4)} fill="#a8322a" edge={0} seed={63 + i} />
						</P>
					);
				})}
			</Layer>
			<Layer depth={1.2}>
				<TopHand from={[1700, -200]} to={[sx + 60, sy - 60]} sleeve="#2f2a26" skin="#c9946c" />
				<P x={sx} y={sy} r={200}>
					<Scissors open={open} />
				</P>
			</Layer>
		</Stage>
	);
};

// S02 — tie, laundry bag and singlet arrive; each keeps the name KEANE
export const S02: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const items = [
		{c: cue('S02', 'corbata'), x: 560, y: 560, r: -8, el: <Tie />, tag: 'T. KEANE', ty: -250},
		{c: cue('S02', 'bolsa'), x: 980, y: 580, r: 4, el: <Bag />, tag: 'KEANE', ty: -210},
		{c: cue('S02', 'camiseta'), x: 1400, y: 560, r: -3, el: <Singlet />, tag: 'KEANE', ty: -170},
	];
	const kc = cue('S02', 'mismo apellido');
	const cam = useCam([[0, -380, 0, 1.3], [items[1].c, 0, 0, 1.25], [items[2].c + 10, 380, 0, 1.25], [kc, 0, -60, 1.05], [d, 0, -80, 1.1]]);
	const mag = k(f, [kc + 20, d - 10], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				{items.map((it, i) => {
					const p = k(f, [it.c - 14, it.c + 10], [0, 1]);
					const tp = k(f, [kc + i * 8, kc + i * 8 + 10], [0, 1]);
					return (
						<g key={i}>
							<P x={it.x} y={it.y + (1 - p) * 700} r={it.r + (1 - p) * 12}>
								{it.el}
							</P>
							<P x={it.x + 30} y={it.y + it.ty} r={-6 + i * 5} s={0.6 + tp * 0.6} o={tp}>
								<Tag text={it.tag} w={it.tag.length > 6 ? 190 : 140} seed={i + 1} />
							</P>
						</g>
					);
				})}
			</Layer>
			<Layer depth={1.2}>
				{items.map((it, i) => {
					const h = k(f, [it.c - 16, it.c + 8, it.c + 30], [0, 1, 0]);
					return h > 0.01 ? <TopHand key={i} from={[it.x + 40, 1500]} to={[it.x + 20, it.y + 250 + (1 - h) * 500]} sleeve="#3f4a5a" /> : null;
				})}
				{mag > 0 && <Magnifier x={k(mag, [0, 0.33, 0.66, 1], [590, 1010, 1430, 1430], (t) => t)} y={k(mag, [0, 0.33, 0.66, 1], [310, 370, 390, 390], (t) => t)} r={90} />}
			</Layer>
		</Stage>
	);
};

// S03 — police search every English-speaking country: strings go out, nothing comes back
const MAP_X = 210;
const MAP_Y = 170;
const MW = 1500;
const MH = 740;
const mp = (ll: [number, number]): Pt => {
	const q = proj(MW, MH)(ll);
	return [q[0] + MAP_X, q[1] + MAP_Y];
};
export const S03: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S03', 'buscó');
	const c2 = cue('S03', 'de habla inglesa');
	const c3 = cue('S03', 'y no encontró');
	const ad = mp([138.6, -34.9]);
	const targets: [number, number][] = [[-0.1, 51.5], [-6.3, 53.3], [-74, 40.7], [-79.4, 43.7], [174.8, -41.3], [18.4, -33.9]];
	const cam = useCam([[0, ad[0] - 960, ad[1] - 540, 1.8], [c2 - 10, 0, 0, 1.02], [d, 0, 0, 1.08]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<Cork />
				<P x={MAP_X} y={MAP_Y}>
					<WorldMap w={MW} h={MH} lit={k(f, [c2, c2 + 20], [0, 1])} />
				</P>
				{[[MAP_X, MAP_Y], [MAP_X + MW, MAP_Y], [MAP_X, MAP_Y + MH], [MAP_X + MW, MAP_Y + MH]].map(([x, y], i) => (
					<Pin key={i} x={x} y={y} color="#3a5a8a" />
				))}
				{targets.map((t, i) => {
					const s = c1 + i * 10;
					const p = k(f, [s, s + 26], [0, 1]);
					const b = mp(t);
					const env = k(f, [s, s + 26], [0, 1]);
					const x = k(f, [c3 + i * 9, c3 + i * 9 + 12], [0, 1]);
					return (
						<g key={i}>
							<RedString a={ad} b={b} p={p} />
							{p > 0 && p < 1 && (
								<P x={ad[0] + (b[0] - ad[0]) * env} y={ad[1] + (b[1] - ad[1]) * env} r={-10}>
									<Card w={46} h={30} color="#f1e6c8" seed={i}>
										<Cut pts={[[-23, -15], [0, 4], [23, -15]]} fill="#d8c79c" edge={1} seed={i + 5} />
									</Card>
								</P>
							)}
							{p >= 1 && <Pin x={b[0]} y={b[1]} />}
							{x > 0 && (
								<P x={b[0]} y={b[1]} s={0.4}>
									<RedX p={x} />
								</P>
							)}
						</g>
					);
				})}
				<Pin x={ad[0]} y={ad[1]} color="#e8c23a" />
			</Layer>
		</Stage>
	);
};

// S04 — detectives: overlooked, or left on purpose?
export const S04: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S04', 'pasó por alto');
	const c2 = cue('S04', 'a propósito');
	const c3 = cue('S04', 'sabiendo');
	const cam = useCam([[0, 120, 60, 1.15], [c2, 40, 30, 1.22], [d, -40, 40, 1.3]]);
	const think = k(f, [16, 34], [0, 1]);
	const skip = k(f, [c1, c1 + 40], [0, 1]);
	const place = k(f, [c2, c2 + 24], [0, 1]);
	const doubt = k(f, [c3 + 10, c3 + 30], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Office />
				<WindowLight x={1180} y={220} dx={-320} />
			</Layer>
			<Layer depth={1}>
				<Chair x={560} />
				<Person x={560} y={SEAT_HIP} look={{...LOOKS.detective, hat: undefined, coat: false}} pose={sit({head: 6 + Math.sin(f / 30) * 2, armF: [60, 70 + Math.sin(f / 18) * 4], armB: [50, 90]})} face={{eye: f > c2 ? 'squint' : 'down', brow: 10}} seed={7} prop={(h) => <P x={h[0] + 18} y={h[1] - 8} r={-20} s={0.55}><Tag text="KEANE" w={140} /></P>} />
				<Desk x={700} w={560} />
				<DeskLamp x={1150} y={FLOOR - 165} />
				<Person x={1420} y={FLOOR - LEG} facing={-1} look={LOOKS.detective2} pose={{...idle(f, 2), lean: 6, armF: [40 + Math.sin(f / 9) * 10, 50], armB: [-6, 20]}} face={{talk: f > 10 && f < c2 + 30, brow: -6}} seed={8} />
			</Layer>
			{/* thought card above the seated detective */}
			<Layer depth={1}>
				<g opacity={think}>
					<P x={660} y={430} s={0.7 + think * 0.1}>
						<Cut pts={[[-250, -120], [-120, -170], [100, -175], [250, -110], [270, 60], [120, 120], [-140, 120], [-270, 50]]} fill="#efe7d6" seed={3000} />
						<Cut pts={ngon(-110, 170, 20, 18, 8, 1)} fill="#efe7d6" seed={3001} />
						<Cut pts={ngon(-80, 215, 12, 11, 7, 2)} fill="#efe7d6" seed={3002} />
						{[0, 1, 2].map((i) => (
							<P key={i} x={-130 + i * 120} y={-20 + (i === 1 ? -10 : 0)} r={-6 + i * 6}>
								<Card w={90} h={44} color="#f6f0e2" seed={i + 10}>
									<Cut pts={rect(-34, -4, 68, 8, i)} fill="#a8322a" edge={0} seed={3010 + i} />
								</Card>
							</P>
						))}
						{place < 0.5 ? (
							<P x={-210 + skip * 420} y={60 - Math.abs(Math.sin(skip * Math.PI * 3)) * 70} r={190} s={0.45}>
								<Scissors open={10} />
							</P>
						) : (
							<P x={140} y={60 - place * 30} r={-30} s={0.5}>
								<TopHand from={[260, 260]} to={[0, 0]} sleeve="#555" />
							</P>
						)}
						<Label x={0} y={110} text="?" size={70} font={SANS} color="#c0322a" o={doubt} />
					</P>
				</g>
			</Layer>
		</Stage>
	);
};

// S05 — back in time: the clock winds back to 6:30, calendar to 1 December 1948
export const S05: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S05', 'seis y media');
	const c2 = cue('S05', 'diciembre');
	const spin = k(f, [0, c1 + 6], [1, 0]);
	const minutes = 390 + spin * 60 * 30;
	const cam = useCam([[0, 0, 0, 1.0], [c2, 0, 0, 1.05], [d, -330, 0, 2.4]]);
	const pages = ['14 ENE 1949', '30 NOV 1948', '3 MAR 1950', '19 JUN 1949', '8 AGO 1949'];
	const flip = Math.floor(k(f, [0, c2], [0, pages.length], (t) => t));
	const settled = f >= c2;
	const sunrise = k(f, [c2 + 20, d], [0, 1]);
	return (
		<Stage cam={cam} bg="#1c2440">
			<Layer depth={0.3} shadow={false}>
				<rect x={-400} y={-400} width={2700} height={1900} fill="#1c2440" />
				{[0, 1, 2, 3, 4].map((i) => (
					<g key={i} transform={`rotate(${(i % 2 ? -1 : 1) * f * (0.5 + i * 0.2) * spin * 4} 630 540)`}>
						<Cut pts={ngon(630, 540, 330 + i * 160, 330 + i * 160, 28, i, 0.015)} fill="none" edgeColor="#3c4a78" edge={3} seed={3100 + i} />
					</g>
				))}
				<Glow x={1300} y={900} r={900} color="#f6b26b" o={sunrise * 0.6} />
			</Layer>
			<Layer depth={1}>
				<WallClock x={630} y={540} r={230} h={Math.floor(minutes / 60)} m={minutes % 60} />
				<P x={1320} y={540} r={3}>
					<Card w={380} h={460} color="#efe7d6" seed={5}>
						<Cut pts={rect(-190, -230, 380, 90, 6)} fill="#a8322a" seed={3110} />
						{[-120, -60, 0, 60, 120].map((x, i) => (
							<Cut key={i} pts={ngon(x, -230, 9, 9, 7, i)} fill="#3a2a1e" seed={3111 + i} />
						))}
						{settled ? (
							<>
								<Label x={0} y={-170} text="DICIEMBRE" size={44} font={SANS} weight={700} color="#efe7d6" spacing={4} />
								<Label x={0} y={60} text="1" size={220} font={SANS} weight={700} color="#2a201a" />
								<Label x={0} y={170} text="1948" size={64} font={TYPE} color="#7a1f1a" o={k(f, [c2 + 8, c2 + 20], [0, 1])} />
							</>
						) : (
							<Label x={0} y={40} text={pages[flip % pages.length]} size={56} font={TYPE} color="#2a201a" />
						)}
					</Card>
					{/* the torn page flying away */}
					{!settled && (
						<P x={0} y={-(f % 8) * 40} r={(f % 8) * 9} o={1 - (f % 8) / 8}>
							<Card w={380} h={300} color="#e6dcc6" seed={f % 8} />
						</P>
					)}
				</P>
			</Layer>
		</Stage>
	);
};

// S06 — dawn: a couple walking the shore finds the body; map card locates Somerton Park
export const S06: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const stop = 110;
	const cam = useCam([[0, 120, -40, 1.12], [stop, 40, 0, 1.18], [d, 0, 20, 1.24]]);
	const walking = Math.min(f, stop);
	const mx = 1560 - walking * 3.1;
	const w = walk(walking / 26, f < stop ? 1 : Math.max(0, 1 - (f - stop) / 10));
	const notice = k(f, [stop - 20, stop + 10], [0, 1]);
	const mapIn = k(f, [cue('S06', 'en la arena') - 6, cue('S06', 'en la arena') + 14], [0, 1]);
	const zoomIn = k(f, [cue('S06', 'un barrio'), cue('S06', 'un barrio') + 30], [0, 1]);
	return (
		<Stage cam={cam}>
			<BeachBack tod="dawn" />
			<Layer depth={1}>
				<Footprints x0={mx + 60} x1={1950} y={812} />
				<Gull x={1050 - f * 0.4} y={770} s={0.8} facing={-1} seed={2} />
				<Body />
				<Person x={mx + 120} y={800 - LEG * 0.95 + w.bob} s={0.95} facing={-1} look={LOOKS.walkerW} pose={notice > 0.5 ? {lean: 4, armF: [80 * notice, 10], armB: [-10, 40], legF: [6, 2], legB: [-6, 2]} : w.pose} face={{eye: notice > 0.5 ? 'wide' : 'open', mouth: notice > 0.5 ? 'o' : 'n'}} seed={5} />
				<Person x={mx} y={812 - LEG + w.bob} facing={-1} look={LOOKS.walkerM} pose={notice > 0.5 ? {lean: 14 * notice, armF: [20, 60], armB: [10, 70], legF: [14, 10], legB: [-8, 4]} : walk(walking / 26 + 0.5).pose} face={{eye: notice > 0.5 ? 'wide' : 'open', brow: -20 * notice}} seed={6} />
			</Layer>
			<BeachFore tod="dawn" />
			<g transform={`translate(${1660 + (1 - mapIn) * 500} 210) rotate(${3 - mapIn * 2}) scale(0.7)`} opacity={mapIn}>
				<AusMap zoom={zoomIn} />
			</g>
		</Stage>
	);
};

const Footprints: React.FC<{x0: number; x1: number; y: number}> = ({x0, x1, y}) => (
	<g>
		{Array.from({length: Math.max(0, Math.floor((x1 - x0) / 46))}, (_, i) => (
			<Cut key={i} pts={ngon(x0 + i * 46, y + (i % 2 ? 10 : -6), 12, 5, 7, i)} fill="#b8946a" edge={0} boil={0.4} seed={3200 + i} />
		))}
	</g>
);

// S08 — reclined against the promenade wall, legs out, feet crossed
export const S08: React.FC<S> = ({d}) => {
	const c = cue('S08', 'con las piernas');
	const cam = useCam([[0, -240, -40, 2.1], [c, -140, 20, 1.9], [d, 60, 60, 1.75]]);
	return (
		<Stage cam={cam}>
			<BeachBack tod="dawn" />
			<Layer depth={1}>
				<Body />
				<Gull x={1180} y={wallFootY(1180) + 70} s={0.75} facing={-1} seed={4} />
			</Layer>
			<BeachFore tod="dawn" />
		</Stage>
	);
};

// S09 — extreme close-up: half-smoked cigarette resting on the coat collar
export const S09: React.FC<S> = ({d}) => {
	const cam = useCam([[0, -270, 10, 3.0], [d, -290, 20, 3.6]]);
	return (
		<Stage cam={cam}>
			<BeachBack tod="dawn" />
			<Layer depth={1}>
				<Body />
			</Layer>
		</Stage>
	);
};

// S10 — 1948 street: every man wears a hat except him; no wallet, no papers
export const S10: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c2 = cue('S10', 'algo raro');
	const c3 = cue('S10', 'ni cartera');
	const c4 = cue('S10', 'documentos');
	const cam = useCam([[0, 0, -60, 1.25], [c2, 0, 0, 1.0], [c3, 160, -40, 1.2], [d, 200, -50, 1.25]]);
	const walkers = [
		{look: LOOKS.detective2, x0: -200, v: 3.2, dir: 1 as const, seed: 21},
		{look: LOOKS.finder, x0: 2100, v: -2.8, dir: -1 as const, seed: 22},
		{look: LOOKS.walkerM, x0: 300, v: 2.6, dir: 1 as const, seed: 23},
		{look: LOOKS.detective, x0: 1700, v: -3.4, dir: -1 as const, seed: 24},
	];
	const hatX = k(f, [6, 26], [0, 1]);
	return (
		<Stage cam={cam}>
			<StreetBack />
			<Layer depth={1}>
				{walkers.slice(0, 2).map((w, i) => {
					const x = w.x0 + w.v * f;
					const ww = walk(f / 24 + i * 0.3);
					return <Person key={i} x={x} y={KERB - 46 - LEG + ww.bob} s={0.92} facing={w.dir} look={w.look} pose={ww.pose} seed={w.seed} />;
				})}
				<Person x={960} y={KERB - 30 - LEG} look={LOOKS.unknown} pose={idle(f, 1)} face={{eye: 'open'}} seed={3} />
				{/* missing hat: dashed outline crossed out */}
				<g opacity={hatX}>
					<polygon points="896,450 1026,446 1028,456 898,460" fill="none" stroke="#efe7d6" strokeWidth={5} strokeDasharray="12 8" />
					<polygon points="918,452 920,404 960,394 1000,404 1004,450" fill="none" stroke="#efe7d6" strokeWidth={5} strokeDasharray="12 8" />
					<P x={962} y={430} s={0.6}>
						<RedX p={k(f, [20, 36], [0, 1])} />
					</P>
				</g>
				{walkers.slice(2).map((w, i) => {
					const x = w.x0 + w.v * f;
					const ww = walk(f / 22 + i * 0.6);
					return <Person key={i} x={x} y={KERB + 10 - LEG * 1.05 + ww.bob} s={1.05} facing={w.dir} look={w.look} pose={ww.pose} seed={w.seed} />;
				})}
				{/* wallet and identity papers */}
				<P x={1230} y={540} r={-6} s={k(f, [c3 - 6, c3 + 8], [0, 1])}>
					<Cut pts={rect(-80, -50, 160, 100, 1)} fill="#6b3e22" seed={3300} />
					<Cut pts={rect(-80, -50, 160, 30, 2)} fill="#58321b" edge={0} seed={3301} />
					<P x={0} y={0} s={0.8}>
						<RedX p={k(f, [c3 + 6, c3 + 20], [0, 1])} />
					</P>
				</P>
				<P x={1420} y={560} r={5} s={k(f, [c4 - 6, c4 + 8], [0, 1])}>
					<Card w={170} h={120} seed={7}>
						<Cut pts={rect(-70, -40, 50, 60, 8)} fill="#c9b79a" edge={1} seed={3302} />
						{[0, 1, 2].map((i) => (
							<Cut key={i} pts={rect(-8, -36 + i * 24, 80, 6, i)} fill="#8a7a62" edge={0} seed={3303 + i} />
						))}
					</Card>
					<P x={0} y={0} s={0.8}>
						<RedX p={k(f, [c4 + 6, c4 + 20], [0, 1])} />
					</P>
				</P>
			</Layer>
		</Stage>
	);
};

// Fingerprint whorl drawn as nested irregular loops
const Print: React.FC<{x: number; y: number; s?: number; seed?: number}> = ({x, y, s = 1, seed = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<polygon key={i} points={ngon(rnd(seed, i) * 3, rnd(seed, i, 2) * 3, 34 - i * 5.5, 44 - i * 7, 13, seed + i, 0.08).map((q) => q.join(',')).join(' ')} fill="none" stroke="#3a3038" strokeWidth={3} />
		))}
	</g>
);

// S11 — fingerprints and teeth match no record
export const S11: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c2 = cue('S11', 'y su dentadura');
	const cam = useCam([[0, -420, 0, 1.35], [c2 - 10, -380, 0, 1.3], [c2 + 20, 380, 0, 1.3], [d, 420, 20, 1.35]]);
	const flip1 = Math.floor(Math.max(0, f - 10) / 7);
	const flip2 = Math.floor(Math.max(0, f - c2 - 10) / 7);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				{/* fingerprint card */}
				<P x={380} y={420} r={-4}>
					<Card w={420} h={260} seed={11}>
						{Array.from({length: 10}, (_, i) => (
							<g key={i}>
								<Cut pts={rect(-196 + (i % 5) * 78, -110 + Math.floor(i / 5) * 118, 72, 104, i, 1)} fill="#f8f3e8" edge={1} seed={3400 + i} />
								<Print x={-160 + (i % 5) * 78} y={-58 + Math.floor(i / 5) * 118} s={0.8} seed={i + 1} />
							</g>
						))}
					</Card>
				</P>
				{/* record cards flipping in the file box */}
				<P x={600} y={760}>
					<Cut pts={rect(-160, -60, 320, 200, 1)} fill="#6b4a30" seed={3420} />
					{Array.from({length: 6}, (_, i) => (
						<Cut key={i} pts={rect(-140, -100 + i * 10, 280, 60, i)} fill="#efe7d6" edge={1.5} seed={3421 + i} />
					))}
					<P x={0} y={-160 - (f % 7) * 6} r={(f % 7) * 4 - 10}>
						<Card w={280} h={170} seed={flip1}>
							<Print x={-80} y={0} s={0.9} seed={flip1 + 30} />
							{[0, 1, 2].map((i) => (
								<Cut key={i} pts={rect(10, -40 + i * 30, 110, 6, i + flip1)} fill="#8a7a62" edge={0} seed={3430 + i} />
							))}
						</Card>
					</P>
				</P>
				<P x={380} y={420} s={0.9}>
					<RedX p={k(f, [c2 - 30, c2 - 10], [0, 1])} />
				</P>
				{/* dental chart */}
				<P x={1500} y={430} r={3}>
					<Card w={460} h={300} seed={12}>
						{Array.from({length: 16}, (_, i) => {
							const a = Math.PI * (0.1 + (i / 15) * 0.8);
							return <Cut key={i} pts={rect(Math.cos(a) * -170 - 11, -10 - Math.sin(a) * 90 - 14, 22, 28, i, 1)} fill="#fbf8f1" edge={1.5} seed={3440 + i} />;
						})}
						{Array.from({length: 16}, (_, i) => {
							const a = Math.PI * (0.1 + (i / 15) * 0.8);
							return <Cut key={i} pts={rect(Math.cos(a) * -170 - 11, 20 + Math.sin(a) * 90 - 14, 22, 28, i + 20, 1)} fill={i === 4 || i === 11 ? '#3a3030' : '#fbf8f1'} edge={1.5} seed={3460 + i} />;
						})}
					</Card>
				</P>
				<P x={1260} y={800}>
					<Cut pts={rect(-160, -60, 320, 200, 2)} fill="#6b4a30" seed={3480} />
					{f > c2 && (
						<P x={0} y={-160 - (f % 7) * 6} r={(f % 7) * 4 - 10}>
							<Card w={260} h={170} color="#2b3440" seed={flip2}>
								{Array.from({length: 8}, (_, i) => (
									<Cut key={i} pts={rect(-110 + i * 28, -30 + rnd(flip2, i) * 8, 20, 50, i, 1)} fill="#c9d3dc" edge={0} seed={3490 + i} />
								))}
							</Card>
						</P>
					)}
				</P>
				<P x={1500} y={430} s={0.9}>
					<RedX p={k(f, [d - 50, d - 30], [0, 1])} />
				</P>
			</Layer>
			<Layer depth={1.2}>
				<Magnifier x={k(f, [0, c2 - 20, c2 + 30, d], [420, 380, 1480, 1500])} y={k(f, [0, c2 - 20, c2 + 30, d], [420, 400, 420, 450])} r={100} />
			</Layer>
		</Stage>
	);
};

export const Placeholder: React.FC<S & {id: string}> = ({id}) => (
	<Stage bg="#2a2420">
		<Label x={960} y={540} text={id} size={80} color="#efe7d6" font={TYPE} />
		<Stamp text="PENDIENTE" p={1} />
	</Stage>
);
