import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cone, Cut, Glow, k, Label, Layer, Pt, rect, Stage, strip, useCam} from '../kit/paper';
import {LEG, Look, LOOKS, Person, shade} from '../kit/Person';
import {Book, Brush, Card, Knife, P, RedX, Scissors, Slip, Spool, TableTop, Trousers} from '../kit/props';
import {idle, Magnifier, TopHand, walk} from '../kit/motion';
import {Door, FLOOR, Room, Shelf, WallClock, Window} from '../sets/Room';
import {Car, KERB, StreetBack} from '../sets/Street';
import {LAND, ausProj} from '../kit/maps';
import {cue} from '../timeline';
import {SANS, SERIF, TYPE} from '../kit/fonts';
import {S} from './A';

const DateCard: React.FC<{x: number; y: number; text: string; p: number; r?: number}> = ({x, y, text, p, r = -3}) => (
	<P x={x + (1 - p) * 400} y={y} r={r} o={p}>
		<Card w={text.length * 30 + 60} h={90} seed={text.length}>
			<Label x={0} y={16} text={text} size={46} font={TYPE} color="#7a1f1a" />
		</Card>
	</P>
);

// Adelaide Railway Station: long sandstone neoclassical front with a Corinthian colonnade
const Station: React.FC = () => (
	<g>
		<Cut pts={rect(-200, 180, 2320, 680, 1)} fill="#d8c29a" seed={3500} />
		<Cut pts={rect(-220, 150, 2360, 60, 2)} fill="#cdb489" seed={3501} />
		<Cut pts={rect(-220, 130, 2360, 26, 3)} fill="#e6d3ad" seed={3502} />
		{/* central portico */}
		<Cut pts={[[560, 130], [1360, 130], [1340, 90], [580, 90]]} fill="#e6d3ad" seed={3503} />
		<Cut pts={rect(560, 160, 800, 80, 4)} fill="#c9ae80" seed={3504} />
		{Array.from({length: 8}, (_, i) => {
			const x = 600 + i * 104;
			return (
				<g key={i}>
					<Cut pts={rect(x - 26, 236, 52, 26, i)} fill="#e6d3ad" seed={3510 + i} />
					<Cut pts={rect(x - 20, 260, 40, 520, i + 9, 1.5)} fill="#efe0bf" seed={3520 + i} />
					{[0, 1, 2].map((j) => (
						<Cut key={j} pts={rect(x - 12 + j * 10, 268, 3, 500, j, 0.4)} fill="#d6c29b" edge={0} boil={0.3} seed={3530 + i * 3 + j} />
					))}
					<Cut pts={rect(x - 28, 776, 56, 24, i + 20)} fill="#e6d3ad" seed={3560 + i} />
				</g>
			);
		})}
		{/* tall windows along the wings */}
		{[-120, 60, 240, 400, 1480, 1640, 1800, 1960].map((x, i) => (
			<g key={i}>
				<Cut pts={rect(x, 300, 90, 220, i)} fill="#3d5266" edge={2} seed={3570 + i} />
				<Cut pts={[[x - 10, 300], [x + 45, 270], [x + 100, 300]]} fill="#c9ae80" seed={3580 + i} />
			</g>
		))}
		<Cut pts={rect(620, 560, 680, 240, 5)} fill="#5a3b26" seed={3590} />
		{[0, 1, 2].map((i) => (
			<Cut key={i} pts={rect(650 + i * 220, 580, 180, 220, i)} fill="#2f2620" edge={1.5} seed={3591 + i} />
		))}
		<Cut pts={rect(-220, 800, 2360, 60, 6)} fill="#b9a780" seed={3595} />
	</g>
);

// S21 — 14 January 1949: a suitcase turns up in the cloakroom of Adelaide station
export const S21: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, -40, 1.0], [d, 0, 80, 1.35]]);
	const c1 = cue('S21', '14 de enero');
	const c2 = cue('S21', 'una maleta');
	return (
		<Stage cam={cam}>
			<StreetBack sky="#a9d0e4" />
			<Layer depth={0.96}>
				<Station />
				<WallClock x={960} y={200} r={46} h={9} m={40} />
			</Layer>
			<Layer depth={1}>
				{[0, 1, 2, 3].map((i) => {
					const v = i % 2 ? -2.6 : 2.4;
					const x = (i % 2 ? 2100 : -200) + v * f + i * 160;
					const w = walk(f / 23 + i * 0.3);
					const looks = [LOOKS.walkerM, LOOKS.walkerW, LOOKS.finder, LOOKS.detective2];
					return <Person key={i} x={x} y={KERB + 20 - LEG + w.bob} facing={v > 0 ? 1 : -1} look={looks[i]} pose={w.pose} seed={60 + i} />;
				})}
				<Car x={2200 - f * 8} y={KERB + 140} color="#6b2e24" />
			</Layer>
			<DateCard x={1560} y={160} text="14 ENE 1949" p={k(f, [c1 - 4, c1 + 10], [0, 1])} />
			<P x={360} y={860} s={k(f, [c2 - 4, c2 + 10], [0, 1])} r={-4}>
				<Card w={200} h={150} seed={4}>
					<Cut pts={rect(-70, -40, 140, 90, 3)} fill="#7a4a2a" seed={3600} />
					<Cut pts={rect(-24, -56, 48, 18, 4)} fill="#4a2f1e" seed={3601} />
				</Card>
			</P>
		</Stage>
	);
};

const SHADOW: Look = {skin: '#3a302c', hair: '#1d1714', hairStyle: 'short', top: '#2b2724', topDark: '#211e1b', legs: '#2b2724', shoes: '#141210', hat: '#26221f', coat: true};

// Brown suitcase, side view (carried)
const Case: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Cut pts={rect(-110, -70, 220, 140, 1)} fill="#7a4a2a" seed={3610} />
		<Cut pts={rect(-110, -70, 220, 20, 2)} fill="#5e3820" edge={0} seed={3611} />
		<Cut pts={[[-30, -70], [-24, -96], [24, -96], [30, -70], [18, -70], [14, -86], [-14, -86], [-18, -70]]} fill="#3a2414" seed={3612} />
		{[-70, 70].map((cx, i) => (
			<Cut key={i} pts={rect(cx - 10, -72, 20, 24, i)} fill="#c9a85a" seed={3613 + i} />
		))}
	</g>
);

// S22 — left there shortly after 11 a.m. on 30 November, the day before the body was found
export const S22: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S22', 'once de la mañana');
	const c2 = cue('S22', '30 de noviembre');
	const c3 = cue('S22', 'el día anterior');
	const cam = useCam([[0, 100, 20, 1.15], [c2, 0, 0, 1.2], [d, -60, -20, 1.28]]);
	const hand = k(f, [20, 70], [0, 1]);
	const leave = k(f, [90, 150], [0, 1]);
	const sx = 1300 - leave * 900;
	const ws = walk(f / 22);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#c9b08a" wains="#5a3b26" />
				{[0, 1, 2].map((r) => (
					<g key={r}>
						<Cut pts={rect(200, 280 + r * 130, 900, 16, r)} fill="#5e3d26" seed={3620 + r} />
						{Array.from({length: 6}, (_, i) => (
							<Cut key={i} pts={rect(220 + i * 145 + (r % 2) * 30, 200 + r * 130, 110 + (i % 3) * 10, 80, i + r * 6)} fill={['#7a4a2a', '#5e3820', '#8a5a30', '#3d4a5a'][(i + r) % 4]} seed={3630 + r * 6 + i} />
						))}
					</g>
				))}
				<WallClock x={1450} y={250} r={60} h={11} m={k(f, [0, d], [3, 8])} />
				<P x={1700} y={260} r={3}>
					<Card w={200} h={220} seed={8}>
						<Cut pts={rect(-100, -110, 200, 50, 2)} fill="#a8322a" seed={3660} />
						<Label x={0} y={-74} text={f > c3 ? 'DIC' : 'NOV'} size={30} font={SANS} weight={700} color="#efe7d6" />
						<Label x={0} y={50} text={f > c3 ? '1' : '30'} size={110} font={SANS} weight={700} color="#2a201a" o={f > c3 ? k(f, [c3, c3 + 10], [0, 1]) : 1} />
					</Card>
				</P>
			</Layer>
			<Layer depth={1}>
				<Person x={760} y={FLOOR - LEG} look={LOOKS.clerk} pose={{...idle(f, 2), lean: 6 * hand, armF: [20 + hand * 60, 20], armB: [10, 30]}} face={{eye: 'open', talk: f < 60}} seed={61} prop={(h) => (hand > 0.6 ? <Case x={h[0] + 80} y={h[1] + 30} s={0.8} /> : null)} />
				{/* counter */}
				<Cut pts={rect(560, FLOOR - 230, 720, 230, 1)} fill="#6a4528" seed={3670} />
				<Cut pts={rect(540, FLOOR - 250, 760, 26, 2)} fill="#7a5134" seed={3671} />
				{[0, 1, 2, 3].map((i) => (
					<Cut key={i} pts={rect(590 + i * 175, FLOOR - 200, 140, 170, i)} fill="#5e3d26" edge={1.5} seed={3672 + i} />
				))}
				{hand < 0.6 && <Case x={1120} y={FLOOR - 320} s={0.9} />}
				{/* the man who left it: seen only as a silhouette, face never shown */}
				<Person x={sx} y={FLOOR - LEG} facing={leave > 0 ? -1 : -1} look={SHADOW} pose={leave > 0 ? ws.pose : {lean: 6, armF: [70 - hand * 20, 10], armB: [0, 20], legF: [6, 2], legB: [-4, 2]}} face={{eye: 'closed', blink: false}} seed={62} />
			</Layer>
			<Layer depth={1.1}>
				<g opacity={k(f, [c1 - 6, c1 + 6], [0, 1])}>
					<P x={1450} y={250} s={1.1}>
						<Glow x={0} y={0} r={120} color="#ffe9a8" o={0.4} />
					</P>
				</g>
				<Label x={1700} y={420} text="1948" size={36} font={TYPE} color="#7a1f1a" o={k(f, [c2 - 4, c2 + 8], [0, 1])} />
			</Layer>
		</Stage>
	);
};

// Open suitcase seen from above with its lining. contents rendered as children.
const OpenCase: React.FC<{children?: React.ReactNode}> = ({children}) => (
	<g>
		<Cut pts={rect(-520, -560, 1040, 480, 1)} fill="#7a4a2a" seed={3700} />
		<Cut pts={rect(-490, -530, 980, 420, 2)} fill="#a0523a" edge={0} seed={3701} />
		{Array.from({length: 8}, (_, i) => (
			<Cut key={i} pts={rect(-490 + i * 122, -530, 3, 420, i, 0.5)} fill="#8a4430" edge={0} boil={0.3} seed={3702 + i} />
		))}
		<Cut pts={rect(-520, -80, 1040, 520, 3)} fill="#7a4a2a" seed={3710} />
		<Cut pts={rect(-490, -50, 980, 460, 4)} fill="#b56048" edge={0} seed={3711} />
		{[-300, 300].map((x, i) => (
			<Cut key={i} pts={rect(x - 22, -96, 44, 30, i)} fill="#c9a85a" seed={3712 + i} />
		))}
		{children}
	</g>
);

// S23 — inside: sharpened scissors, a cut-down table knife and a stencil brush
export const S23: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const items = [
		{c: cue('S23', 'tijeras'), x: -260, y: 140, r: -14, el: <Scissors open={4} />},
		{c: cue('S23', 'cuchillo'), x: 60, y: 220, r: 8, el: <Knife />},
		{c: cue('S23', 'pincel'), x: 300, y: 120, r: -30, el: <Brush />},
	];
	const cam = useCam([[0, 0, 0, 1.0], [items[0].c, -220, 120, 1.45], [items[1].c + 10, 40, 180, 1.45], [items[2].c + 10, 280, 120, 1.5], [d, 280, 110, 1.6]]);
	const tips = k(f, [items[0].c + 20, items[0].c + 40, items[1].c - 10], [0, 1, 0]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={560}>
					<OpenCase>
						{items.map((it, i) => {
							const p = k(f, [it.c - 16, it.c + 4], [0, 1]);
							return (
								<P key={i} x={it.x} y={it.y - (1 - p) * 400} r={it.r} o={Math.min(1, p * 3)}>
									{it.el}
								</P>
							);
						})}
						{/* sharpened tips glint */}
						<Cut pts={[[-60, 100 - 20 * tips], [-56, 96], [-40, 92], [-56, 88], [-60, 72 + 20 * (1 - tips)], [-64, 88], [-80, 92], [-64, 96]]} fill="#fffbe6" edge={0} opacity={tips} seed={3720} />
					</OpenCase>
				</P>
			</Layer>
			<Layer depth={1.2}>
				{items.map((it, i) => {
					const h = k(f, [it.c - 18, it.c + 2, it.c + 22], [0, 1, 0]);
					return h > 0.02 ? <TopHand key={i} from={[960 + it.x + 300, -400]} to={[960 + it.x + 60, 560 + it.y - 40 - (1 - h) * 500]} sleeve="#3f4a5a" /> : null;
				})}
			</Layer>
		</Stage>
	);
};

// S24 — merchant-ship officers used such brushes to stencil the cargo
export const S24: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 120, -20, 1.25]]);
	const dab = Math.abs(Math.sin(f / 4)) * 14;
	const paint = k(f, [20, d - 20], [0, 1]);
	const roll = Math.sin(f / 30) * 1.2;
	return (
		<Stage cam={cam} bg="#9cc8e0">
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill="#a6d1e6" />
				<Cut pts={[[-200, 560], [2200, 540], [2200, 1400], [-200, 1400]]} fill="#3f86a8" edge={0} seed={3800} />
				{Array.from({length: 8}, (_, i) => (
					<Cut key={i} pts={rect(((i * 260 + f * 1.5) % 2400) - 200, 600 + i * 30, 90, 4, i)} fill="#dfe9ee" edge={0} opacity={0.6} seed={3801 + i} />
				))}
				{/* Port Adelaide skyline far away */}
				{[100, 300, 520].map((x, i) => (
					<Cut key={i} pts={rect(x, 470 - i * 20, 120, 90 + i * 20, i)} fill="#7f9aa8" seed={3810 + i} />
				))}
			</Layer>
			<Layer depth={1}>
				<g transform={`rotate(${roll} 960 900)`}>
					{/* deck, railing, crane */}
					<Cut pts={[[-300, 840], [2300, 840], [2300, 1400], [-300, 1400]]} fill="#8a6a4a" seed={3820} />
					{Array.from({length: 12}, (_, i) => (
						<Cut key={i} pts={rect(-300, 860 + i * 30, 2600, 3, i)} fill="#6b5038" edge={0} boil={0.3} seed={3821 + i} />
					))}
					<Cut pts={rect(-300, 680, 2600, 10, 1)} fill="#efe7d6" seed={3840} />
					{Array.from({length: 16}, (_, i) => (
						<Cut key={i} pts={rect(-280 + i * 170, 680, 10, 160, i)} fill="#efe7d6" seed={3841 + i} />
					))}
					<Cut pts={strip([1700, 840], [1700, 120], 40, 30)} fill="#c0322a" seed={3860} />
					<Cut pts={strip([1700, 160], [1200, 300], 26, 18)} fill="#c0322a" seed={3861} />
					<Cut pts={strip([1220, 300], [1220, 520 + Math.sin(f / 20) * 10], 3, 3)} fill="#2a2420" edge={0} seed={3862} />
					{/* stacked crates */}
					{[[300, 640, 300, 200], [620, 700, 260, 140], [300, 520, 220, 120], [900, 660, 300, 180]].map(([x, y, w, h], i) => (
						<g key={i}>
							<Cut pts={rect(x, y, w, h, i)} fill={['#c9a06a', '#b48a58', '#d2ad78', '#bf9762'][i]} seed={3870 + i} />
							{[0.33, 0.66].map((q, j) => (
								<Cut key={j} pts={rect(x + w * q, y, 6, h, i * 2 + j)} fill="#8a6a40" edge={0} seed={3880 + i * 2 + j} />
							))}
						</g>
					))}
					{/* stencilled cargo marks appear on the crate being painted */}
					<g opacity={paint}>
						<Label x={1050} y={760} text="ADL" size={70} font={SANS} weight={700} color="#2a2420" o={paint} />
						<Cut pts={[[960, 800], [1000, 790], [990, 820]]} fill="#2a2420" edge={0} seed={3890} />
					</g>
					<Person x={1300} y={840 - LEG} facing={-1} look={{...LOOKS.boxall, top: '#1f2a44', topDark: '#172036', legs: '#1f2a44', cap: '#1f2a44', shirt: '#efe7d6', tie: '#1d1d22'}} pose={{lean: 14, head: 8, armF: [80, 10 + dab], armB: [70, 40], legF: [10, 6], legB: [-6, 2]}} face={{eye: 'down'}} seed={63} prop={(h) => <P x={h[0] + 10} y={h[1]} r={12} s={0.55}><Brush /></P>} propB={(h) => <Cut pts={rect(h[0] - 10, h[1] - 80, 14, 160, 1)} fill="#c9c6bd" seed={3891} />} />
				</g>
			</Layer>
		</Stage>
	);
};

// S25 — orange waxed thread, a British brand not sold in Australia; same thread as the trouser-pocket repair
export const S25: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S25', 'británica');
	const c2 = cue('S25', 'en australia');
	const c3 = cue('S25', 'el mismo hilo');
	const c4 = cue('S25', 'bolsillo');
	const cam = useCam([[0, -300, 0, 1.4], [c1, -200, -40, 1.2], [c3, 0, 0, 1.0], [c4 + 10, 380, 40, 1.45], [d, 400, 40, 1.5]]);
	const tail = k(f, [c3, c4 + 10], [0, 1]);
	const uk = k(f, [c1 - 6, c1 + 10], [0, 1]);
	const au = k(f, [c2 - 6, c2 + 10], [0, 1]);
	const glow = k(f, [c4 + 10, c4 + 30], [0, 1]);
	const thread: Pt[] = Array.from({length: 30}, (_, i) => {
		const t = i / 29;
		return [700 + t * 600, 560 + Math.sin(t * 6) * 40 - t * 60];
	});
	const n = Math.floor(tail * thread.length);
	const ap = ausProj(260, 210);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={1440} y={640} r={4}>
					<Trousers />
					{/* the mended pocket */}
					<g opacity={0.4 + glow * 0.6}>
						{Array.from({length: 7}, (_, i) => (
							<Cut key={i} pts={rect(80 + i * 11, -236 + (i % 2) * 6, 8, 3, i, 0.3)} fill="#e9852e" edge={0} seed={3900 + i} />
						))}
					</g>
					<Glow x={115} y={-230} r={90} color="#f6a04a" o={glow * 0.6} />
				</P>
				<P x={640} y={560}>
					<Spool />
				</P>
				{thread.slice(1, n).map((q, i) => (
					<Cut key={i} pts={strip(thread[i], q, 5, 5)} fill="#e9852e" edge={1} seed={3910 + i} />
				))}
				{/* maker: Britain yes, Australia no */}
				<P x={400} y={260} r={-5} s={uk}>
					<Card w={240} h={180} color="#d9e4e0" seed={14}>
						<g transform="translate(-60 -70) scale(4)">
							<Cut pts={LAND.uk.map(([lo, la]) => [(lo + 8) * 4, (60 - la) * 4] as Pt)} fill="#d0623f" edge={0.6} seed={3950} />
						</g>
					</Card>
				</P>
				<P x={720} y={250} r={4} s={au}>
					<Card w={260} h={210} color="#d9e4e0" seed={15}>
						<g transform="translate(-130 -105)">
							<Cut pts={LAND.australia.map(ap)} fill="#d7b98a" edge={1.5} seed={3951} />
						</g>
						<RedX p={k(f, [c2 + 6, c2 + 20], [0, 1])} size={140} />
					</Card>
				</P>
			</Layer>
			<Layer depth={1.2}>{f > c4 && <Magnifier x={1555} y={410} r={95} />}</Layer>
		</Stage>
	);
};

// S26 — no letters, no spare socks
export const S26: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S26', 'calcetines');
	const cam = useCam([[0, 0, 60, 1.3], [d, 0, 40, 1.4]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={560}>
					<OpenCase>
						<g>
							<polygon points="-380,40 -120,40 -120,220 -380,220" fill="none" stroke="#efe7d6" strokeWidth={6} strokeDasharray="16 10" />
							<polyline points="-380,40 -250,140 -120,40" fill="none" stroke="#efe7d6" strokeWidth={6} strokeDasharray="16 10" />
							<P x={-250} y={130} s={1.1}>
								<RedX p={k(f, [6, 22], [0, 1])} />
							</P>
						</g>
						<g>
							<polygon points="120,20 200,20 200,170 300,190 300,250 120,250" fill="none" stroke="#efe7d6" strokeWidth={6} strokeDasharray="16 10" />
							<polygon points="240,0 320,0 320,150 420,170 420,230 240,230" fill="none" stroke="#efe7d6" strokeWidth={6} strokeDasharray="16 10" />
							<P x={270} y={130} s={1.1}>
								<RedX p={k(f, [c, c + 16], [0, 1])} />
							</P>
						</g>
					</OpenCase>
				</P>
			</Layer>
		</Stage>
	);
};

// S27 — June, just before the inquest resumed: another detail
export const S27: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S27', 'se descubrió');
	const cam = useCam([[0, 0, 40, 1.0], [c, 0, 20, 1.15], [d, 0, -40, 1.6]]);
	return (
		<Stage cam={cam}>
			<StreetBack sky="#b6c9d6" />
			<Layer depth={0.97}>
				{/* the coroner's court: stone front with pediment and steps */}
				<Cut pts={rect(460, 200, 1000, 620, 1)} fill="#d3c4a6" seed={4000} />
				<Cut pts={[[420, 210], [960, 60], [1500, 210]]} fill="#e2d4b6" seed={4001} />
				<Cut pts={[[520, 196], [960, 90], [1400, 196]]} fill="#c9b892" edge={0} seed={4002} />
				{Array.from({length: 6}, (_, i) => (
					<Cut key={i} pts={rect(540 + i * 170, 240, 50, 520, i, 1.5)} fill="#efe4cb" seed={4010 + i} />
				))}
				{Array.from({length: 4}, (_, i) => (
					<Cut key={i} pts={rect(440 - i * 30, 760 + i * 26, 1040 + i * 60, 28, i)} fill={shade('#cdbd9c', 1 - i * 0.04)} seed={4020 + i} />
				))}
				<Door x={850} open={0.4} />
			</Layer>
			<Layer depth={1}>
				{[0, 1, 2].map((i) => {
					const w = walk(f / 24 + i * 0.4);
					const x = 200 + i * 140 + f * 2.2;
					return <Person key={i} x={Math.min(x, 900 + i * 30)} y={KERB + 30 - LEG + w.bob} look={[LOOKS.detective, LOOKS.detective2, LOOKS.cleland][i]} pose={x < 900 + i * 30 ? w.pose : idle(f, i)} seed={70 + i} />;
				})}
			</Layer>
			<DateCard x={1600} y={160} text="JUNIO 1949" p={k(f, [4, 18], [0, 1])} />
		</Stage>
	);
};

// S28 — a rolled slip hidden in a secret pocket of the trousers: Tamám Shud
export const S28: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S28', 'papel enrollado');
	const c2 = cue('S28', 'tamam');
	const pull = k(f, [c1 - 20, c1 + 20], [0, 1]);
	const unroll = k(f, [c2 - 20, c2 + 4], [0, 1]);
	const cam = useCam([[0, -105, -122, 2.4], [c1, -80, -150, 2.0], [c2 - 20, -40, -150, 1.4], [d, 0, -150, 1.5]]);
	const slipX = k(pull, [0, 1], [960 - 105 + 4, 960 - 60]);
	const slipY = k(pull, [0, 1], [640 - 222, 360]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={640}>
					<Trousers />
				</P>
				<P x={slipX + unroll * 60} y={slipY} r={-90 + pull * 90} s={0.6 + unroll * 0.7}>
					<Slip unroll={unroll} />
				</P>
			</Layer>
			<Layer depth={1.2}>
				{pull < 1 && <TopHand from={[600, -500]} to={[slipX + 10, slipY - 70]} sleeve="#3f4a5a" pinch={1} />}
			</Layer>
		</Stage>
	);
};

// S29 — they mean "finished"
export const S29: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S29', 'terminado');
	const cam = useCam([[0, 0, -80, 1.5], [d, 0, -40, 1.6]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={460} s={1.3}>
					<Slip />
				</P>
				<P x={960} y={600} r={-2} s={k(f, [c - 6, c + 8], [0.6, 1])} o={k(f, [c - 6, c + 4], [0, 1])}>
					<Card w={420} h={90} color="#f6f0e2" seed={6}>
						<Label x={0} y={18} text="«terminado»" size={50} font={TYPE} color="#7a1f1a" />
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S30 — public library staff recognize the words: last line of Omar Khayyam's Rubaiyat
export const S30: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S30', 'rubayat');
	const open = k(f, [c1 - 10, c1 + 20], [0, 1]);
	const cam = useCam([[0, -120, 0, 1.12], [c1, 60, 40, 1.25], [d, 120, 60, 1.35]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#cdb995" wains="#5a3b26" />
				<Shelf x={-120} y={120} w={560} rows={5} seed={3} />
				<Shelf x={1460} y={120} w={560} rows={5} seed={5} />
				<Window x={760} y={160} w={380} h={360} blinds={false} />
			</Layer>
			<Layer depth={1}>
				<Cut pts={rect(560, FLOOR - 165, 820, 26, 1)} fill="#5e3d26" seed={4100} />
				<Cut pts={rect(600, FLOOR - 140, 30, 140, 2)} fill="#4a2f1e" seed={4101} />
				<Cut pts={rect(1310, FLOOR - 140, 30, 140, 3)} fill="#4a2f1e" seed={4102} />
				<Person x={620} y={FLOOR - LEG * 0.95} s={0.95} look={LOOKS.librarian} pose={{...idle(f, 2), lean: 8, armF: [50 + open * 20, 50], armB: [40, 60]}} face={{talk: f < c1 + 20, eye: f > c1 ? 'down' : 'open'}} seed={80} />
				<Person x={1320} y={FLOOR - LEG} facing={-1} look={LOOKS.detective} pose={{...idle(f, 1), lean: 10, armF: [40, 60], armB: [30, 40]}} face={{eye: 'down', brow: -6}} seed={81} prop={(h) => <P x={h[0]} y={h[1]} r={-10} s={0.35}><Slip /></P>} />
				{/* the book on the counter, opening */}
				<P x={960} y={FLOOR - 190} s={0.7}>
					<Cut pts={[[-220 * open - 10, -20], [0, -26], [0, 10], [-220 * open - 10, 16]]} fill="#f2e9d3" seed={4110} />
					<Cut pts={[[0, -26], [230, -20], [230, 16], [0, 10]]} fill="#efe4cb" seed={4111} />
					<Cut pts={rect(-10, -30, 250, 14, 4)} fill="#5b3a2a" opacity={1 - open} seed={4112} />
				</P>
			</Layer>
			<Layer depth={1.1}>
				<P x={960} y={300} s={open} r={-2}>
					<Card w={520} h={300} color="#f2e9d3" seed={30}>
						<Cut pts={rect(-240, -130, 480, 260, 1)} fill="none" edgeColor="#b88a4a" edge={2} seed={4120} />
						{[0, 1, 2, 3].map((i) => (
							<Cut key={i} pts={rect(-180, -96 + i * 30, 360 - (i % 2) * 60, 6, i)} fill="#a8987c" edge={0} seed={4121 + i} />
						))}
						<Label x={0} y={90} text="Tamám Shud" size={48} font={SERIF} color="#2a201a" />
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S31 — police appeal for the copy the page was torn from
export const S31: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.5], [d, 0, 0, 1.1]]);
	const spin = k(f, [0, 30], [1, 0]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={540} r={spin * 540 - 3} s={1 - spin * 0.8}>
					<Card w={900} h={640} color="#ece6d8" seed={40}>
						<Label x={0} y={-210} text="SE BUSCA UN LIBRO" size={70} font={SANS} weight={700} color="#1d1a17" spacing={2} />
						<Cut pts={rect(-420, -180, 840, 6, 1)} fill="#1d1a17" edge={0} seed={4200} />
						<P x={-200} y={60} s={0.9}>
							<Book />
						</P>
						{/* torn corner */}
						<Cut pts={[[-120, -130], [-60, -140], [-50, -100], [-80, -110], [-100, -80]]} fill="#ece6d8" edge={2} seed={4201} />
						{Array.from({length: 9}, (_, i) => (
							<Cut key={i} pts={rect(20, -120 + i * 36, 360 - (i % 3) * 40, 10, i)} fill="#8a8274" edge={0} seed={4202 + i} />
						))}
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S32 — July: a man hands in a copy found in an unlocked car parked in Glenelg
export const S32: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S32', 'coche');
	const c2 = cue('S32', 'a pocas calles');
	const door = k(f, [c1 - 30, c1], [0, 1]);
	const handOver = k(f, [c2, c2 + 40], [0, 1]);
	const cam = useCam([[0, 0, 0, 1.1], [c1, -160, 40, 1.3], [c2, 200, 20, 1.25], [d, 260, 20, 1.3]]);
	const fx = k(f, [0, c1 - 30, c2, c2 + 40], [200, 640, 640, 1160]);
	const walking = (f < c1 - 30) || (f > c2 && f < c2 + 40);
	const w = walk(f / 22);
	return (
		<Stage cam={cam}>
			<StreetBack seaside sky="#a6d1e6" />
			<Layer depth={1}>
				<Car x={620} y={KERB + 150} color="#2f5a4a" door={door} />
				<Person x={fx} y={KERB + 30 - LEG + (walking ? w.bob : 0)} facing={1} look={LOOKS.finder} pose={walking ? w.pose : {lean: 18 * door, armF: [60 + door * 20, 30], armB: [10, 20], legF: [8, 4], legB: [-6, 2]}} face={{eye: 'open', brow: 4}} seed={82} prop={(h) => (f > c1 + 10 ? <P x={h[0] + 10} y={h[1]} r={-10} s={0.22}><Book /></P> : null)} />
				<Person x={1420} y={KERB + 30 - LEG} facing={-1} look={LOOKS.detective} pose={{...idle(f, 2), armF: [20 + handOver * 50, 20], armB: [-4, 10]}} face={{talk: handOver > 0.5}} seed={83} />
			</Layer>
			<DateCard x={1600} y={160} text="JULIO 1949" p={k(f, [4, 18], [0, 1])} />
			<P x={300} y={180} r={-4} s={k(f, [c1 + 30, c1 + 44], [0, 1])}>
				<Card w={260} h={80} seed={9}>
					<Label x={0} y={14} text="Glenelg" size={44} font={TYPE} color="#2a201a" />
				</Card>
			</P>
		</Stage>
	);
};

// S33 — exactly those two words were missing
export const S33: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const fit = k(f, [10, d - 30], [0, 1]);
	const cam = useCam([[0, 0, 0, 1.3], [d, 0, 40, 1.7]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={540}>
					{/* open last page with a torn gap at the bottom */}
					<Cut pts={[[-460, -300], [0, -290], [0, 300], [-460, 310]]} fill="#f2e9d3" seed={4300} />
					<Cut pts={[[0, -290], [460, -300], [470, 310], [0, 300]]} fill="#efe4cb" seed={4301} />
					{Array.from({length: 8}, (_, i) => (
						<Cut key={i} pts={rect(60, -240 + i * 40, 340 - (i % 3) * 40, 8, i)} fill="#a8987c" edge={0} seed={4302 + i} />
					))}
					<Cut pts={[[90, 120], [400, 116], [396, 210], [94, 214]]} fill="#7a5134" edge={0} seed={4320} />
				</P>
				<P x={960 + 245} y={540 + 166 - (1 - fit) * 260} r={(1 - fit) * 14}>
					<Slip />
				</P>
			</Layer>
		</Stage>
	);
};

// S34 — on the back cover under ultraviolet light: five lines of capitals, one struck out, and a phone number
const CODE = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];
export const S34: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S34', 'bajo luz');
	const c2 = cue('S34', 'cinco líneas');
	const c3 = cue('S34', 'tachada');
	const c4 = cue('S34', 'número de teléfono');
	const uv = k(f, [c1 - 6, c1 + 14], [0, 1]);
	const lampX = k(f, [0, c1, d], [1500, 1180, 1080]);
	const cam = useCam([[0, 0, 0, 1.0], [c2, 0, 0, 1.15], [c4, 0, 120, 1.25], [d, 0, 140, 1.3]]);
	return (
		<Stage cam={cam} bg="#0d0b14">
			<Layer depth={1}>
				<g opacity={1 - uv * 0.75}>
					<TableTop night />
				</g>
				<rect x={-400} y={-400} width={2800} height={1900} fill="#140f22" opacity={uv * 0.8} />
				<P x={960} y={560} s={2.2} r={-2}>
					<Book back color="#4a3326" />
				</P>
				<g opacity={uv}>
					<Glow x={lampX - 100} y={520} r={700} color="#9a5cff" o={0.45} />
					{CODE.map((line, i) => {
						const t = k(f, [c2 + i * 8, c2 + i * 8 + 10], [0, 1]);
						return (
							<g key={i}>
								<Label x={960} y={330 + i * 70} text={line} size={52} font={TYPE} color="#e6dcff" o={t} spacing={4} rot={-2} />
								{i === 1 && <Cut pts={rect(860, 330 + i * 70 - 22, 200 * k(f, [c3, c3 + 10], [0, 1]), 6, 1)} fill="#e6dcff" edge={0} seed={4400} />}
							</g>
						);
					})}
					<Label x={960} y={760} text="X3239" size={64} font={TYPE} color="#f3ecff" o={k(f, [c4 - 4, c4 + 10], [0, 1])} rot={-2} />
				</g>
			</Layer>
			<Layer depth={1.15}>
				{/* the UV lamp; its violet light is a child of the lamp */}
				<g>
					<Cone apex={[lampX, 120]} base={[[lampX - 640, 900], [lampX + 140, 900]]} color="#a36bff" o={0.35 * uv} />
					<Cut pts={[[lampX - 80, 60], [lampX + 120, 30], [lampX + 140, 100], [lampX - 60, 130]]} fill="#2d2d33" seed={4410} />
					<Cut pts={[[lampX - 60, 118], [lampX + 130, 92], [lampX + 134, 104], [lampX - 56, 130]]} fill={uv > 0.1 ? '#c9a0ff' : '#6a6a70'} edge={0} seed={4411} />
					<Cut pts={strip([lampX + 40, 40], [lampX + 120, -300], 20, 20)} fill="#2d2d33" seed={4412} />
				</g>
			</Layer>
		</Stage>
	);
};

