import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, k, Label, Layer, ngon, Pt, rect, rnd, Stage, strip, useCam} from '../kit/paper';
import {LEG, Look, LOOKS, Person, shade} from '../kit/Person';
import {Card, P, Stamp, TableTop, Tag} from '../kit/props';
import {idle, SEAT_HIP, sit, walk} from '../kit/motion';
import {Chair, Desk, DeskLamp, FLOOR, Room, Shelf, Window} from '../sets/Room';
import {KERB, StreetBack, Cork, Pin, RedString} from '../sets/Street';
import {BeachBack, BeachFore} from '../sets/Beach';
import {PoisonBottle} from '../sets/Lab';
import {LAND, ausProj} from '../kit/maps';
import {cue} from '../timeline';
import {SANS, SERIF, TYPE} from '../kit/fonts';
import {Body, S} from './A';

const DateCard: React.FC<{x: number; y: number; text: string; p: number; r?: number}> = ({x, y, text, p, r = -3}) => (
	<P x={x + (1 - p) * 400} y={y} r={r} o={p}>
		<Card w={text.length * 28 + 60} h={90} seed={text.length}>
			<Label x={0} y={16} text={text} size={44} font={TYPE} color="#7a1f1a" />
		</Card>
	</P>
);

const kid = (top: string, legs: string, dress = false, hair = '#6a4a2e'): Look => ({skin: '#e2b08c', hair, hairStyle: dress ? 'bun' : 'short', top, topDark: shade(top), legs: dress ? '#e2b08c' : legs, shoes: '#2a1c12', dress, shirt: dress ? undefined : '#efe7d6'});

// Victorian weatherboard cottage (Footscray)
const Cottage: React.FC<{x: number; c: string}> = ({x, c}) => (
	<g>
		<Cut pts={rect(x, 420, 420, FLOOR - 420, 1)} fill={c} seed={6500} />
		{Array.from({length: 12}, (_, i) => (
			<Cut key={i} pts={rect(x, 440 + i * 34, 420, 3, i, 0.4)} fill={shade(c, 0.85)} edge={0} boil={0.3} seed={6501 + i} />
		))}
		<Cut pts={[[x - 30, 430], [x + 210, 260], [x + 450, 430]]} fill="#7a8a8a" seed={6520} />
		<Cut pts={rect(x + 160, FLOOR - 250, 100, 250, 2)} fill="#5a3b26" seed={6521} />
		{[x + 40, x + 300].map((wx, i) => (
			<Cut key={i} pts={rect(wx, 520, 80, 120, i + 3)} fill="#7d97a8" edge={3} seed={6522 + i} />
		))}
		{/* iron lace verandah */}
		<Cut pts={[[x - 10, 470], [x + 430, 470], [x + 440, 490], [x - 20, 490]]} fill="#5a6a6a" seed={6530} />
		{Array.from({length: 8}, (_, i) => (
			<Cut key={i} pts={ngon(x + 20 + i * 54, 500, 14, 8, 6, i)} fill="none" edgeColor="#efe7d6" edge={1.5} seed={6531 + i} />
		))}
	</g>
);

// S50 — born 1905 in Footscray, Melbourne, the youngest of six
export const S50: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S50', 'footscray');
	const c2 = cue('S50', 'el menor de seis');
	const cam = useCam([[0, 0, -40, 1.05], [c2, 120, 60, 1.25], [d, 260, 80, 1.4]]);
	const kids = [
		{s: 0.92, look: kid('#5a6a8a', '#3a3a40')},
		{s: 0.86, look: kid('#8a4a4a', '#e2b08c', true, '#3a2414')},
		{s: 0.8, look: kid('#4a6a4a', '#3a3a40')},
		{s: 0.72, look: kid('#a0804a', '#e2b08c', true, '#8a5a2a')},
		{s: 0.64, look: kid('#6a5a7a', '#4a4040')},
		{s: 0.5, look: {...kid('#d9c9a6', '#4a4040'), hair: LOOKS.webb.hair}},
	];
	return (
		<Stage cam={cam}>
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill="#d9d2b8" />
				<Cut pts={[[-200, 380], [2200, 360], [2200, 700], [-200, 700]]} fill="#cfc6a6" edge={0} seed={6550} />
			</Layer>
			<Layer depth={0.5}>
				{[0, 1, 2, 3].map((i) => (
					<Cut key={i} pts={rect(-200 + i * 600, 400 + (i % 2) * 30, 300, 300, i)} fill="#b9ae94" seed={6560 + i} />
				))}
				<Cut pts={strip([1700, 700], [1700, 260], 40, 30)} fill="#8a7a6a" seed={6565} />
				{Array.from({length: 3}, (_, i) => {
					const t = ((f / 40 + i / 3) % 1);
					return <Cut key={i} pts={ngon(1700 + t * 60, 240 - t * 160, 20 + t * 40, 16 + t * 30, 9, i)} fill="#d8d4cc" edge={0} opacity={1 - t} seed={6566 + i} />;
				})}
			</Layer>
			<Layer depth={1}>
				<Cut pts={[[-300, FLOOR], [2300, FLOOR], [2300, 1500], [-300, 1500]]} fill="#a89a7a" seed={6570} />
				<Cottage x={150} c="#c9b28a" />
				<Cottage x={700} c="#9fb0a8" />
				<Cottage x={1250} c="#d2a88a" />
				{kids.map((kd, i) => {
					const pop = k(f, [c2 + i * 5, c2 + i * 5 + 10], [0, 1]);
					return (
						<g key={i} opacity={0.35 + pop * 0.65}>
							<Person x={760 + i * 120} y={FLOOR + 20 - LEG * kd.s} s={kd.s} look={kd.look} pose={idle(f, i)} face={{eye: 'open', mouth: i === 5 ? 'smile' : 'n'}} seed={110 + i} />
						</g>
					);
				})}
				<P x={1360} y={FLOOR - 150} s={k(f, [c2 + 40, c2 + 56], [0, 1])}>
					<Cut pts={[[0, 0], [20, -40], [-20, -40]]} fill="#c0322a" seed={6580} />
				</P>
			</Layer>
			<DateCard x={1480} y={150} text="FOOTSCRAY 1905" p={k(f, [c1 - 6, c1 + 10], [0, 1])} />
		</Stage>
	);
};

// S51 — he worked making electrical instruments
export const S51: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 40, 1.3], [d, 80, 20, 1.45]]);
	const needle = Math.sin(f / 9) * 50;
	const spark = f % 11 < 3;
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#8f8a74" wains="#5a523e" floor="#5a4a38" />
				<Shelf x={1300} y={220} w={500} rows={3} seed={9} />
				{/* pegboard with tools */}
				<Cut pts={rect(200, 200, 700, 300, 1)} fill="#b89a6a" seed={6600} />
				{[[260, 260, 'p'], [360, 240, 'h'], [480, 250, 's'], [620, 240, 'p'], [760, 260, 'h']].map(([x, y], i) => (
					<Cut key={i} pts={strip([x as number, y as number], [(x as number) + 10, (y as number) + 150], 12, 10)} fill={['#6a6a70', '#8a5a30', '#c0322a'][i % 3]} seed={6601 + i} />
				))}
			</Layer>
			<Layer depth={1}>
				{/* the hanging bulb owns its light */}
				<g>
					<Cut pts={strip([740, -200], [740, 300], 3, 3)} fill="#2a2420" edge={0} seed={6610} />
					<Glow x={740} y={330} r={420} color="#ffe0a0" o={0.45} />
					<Cut pts={ngon(740, 330, 22, 28, 9, 1)} fill="#fff1c0" seed={6611} />
				</g>
				<Desk x={420} w={700} />
				<Person x={560} y={FLOOR - LEG} look={{...LOOKS.webb, apron: '#7a6a52'}} pose={{lean: 20, head: 14, armF: [70, 40 + Math.sin(f / 5) * 10], armB: [60, 50], legF: [6, 4], legB: [-4, 2]}} face={{eye: 'down'}} seed={102} />
				{/* meter under construction */}
				<P x={900} y={FLOOR - 230}>
					<Cut pts={rect(-110, -100, 220, 110, 1)} fill="#2d2d33" seed={6620} />
					<Cut pts={[[-90, -10], [-80, -60], [-40, -86], [40, -86], [80, -60], [90, -10]]} fill="#efe7d6" seed={6621} />
					{Array.from({length: 7}, (_, i) => {
						const a = (-60 + i * 20) * (Math.PI / 180);
						return <Cut key={i} pts={strip([Math.sin(a) * 66, -12 - Math.cos(a) * 66], [Math.sin(a) * 78, -12 - Math.cos(a) * 78], 3, 3)} fill="#2a2420" edge={0} seed={6622 + i} />;
					})}
					<g transform={`rotate(${needle} 0 -12)`}>
						<Cut pts={strip([0, -12], [0, -78], 4, 2)} fill="#c0322a" edge={0} seed={6630} />
					</g>
				</P>
				<Cut pts={strip([1000, FLOOR - 170], [1110, FLOOR - 190], 4, 4)} fill="#c0622a" edge={1} seed={6631} />
				<Cut pts={strip([1000, FLOOR - 176], [1100, FLOOR - 210], 4, 4)} fill="#3a6a9a" edge={1} seed={6632} />
				{spark && <Cut pts={[[1110, FLOOR - 210], [1130, FLOOR - 230], [1118, FLOOR - 206], [1140, FLOOR - 200], [1114, FLOOR - 196]]} fill="#ffe28a" edge={0} seed={6633} />}
			</Layer>
		</Stage>
	);
};

const BRIDE: Look = {...LOOKS.dorothy, top: '#efe9dc', topDark: '#d9d2c2'};

// S52 — 1941: he marries Dorothy, a pharmacist
export const S52: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S52', 'farmacéutica');
	const cam = useCam([[0, 0, 20, 1.1], [c, 160, 20, 1.2], [d, 220, 20, 1.28]]);
	return (
		<Stage cam={cam}>
			<StreetBack sky="#bcd6e2" />
			<Layer depth={0.97}>
				{/* pharmacy front: bottles in the window, mortar and pestle sign */}
				<Cut pts={rect(1100, 380, 640, 440, 1)} fill="#3d6a5a" seed={6700} />
				<Cut pts={rect(1140, 560, 360, 220, 2)} fill="#cfe0e6" edge={2} seed={6701} />
				{['#c0322a', '#3a6a9a', '#e8c23a', '#3d8a4a', '#8a4a9a'].map((col, i) => (
					<g key={i}>
						<Cut pts={[[1170 + i * 66, 760], [1210 + i * 66, 760], [1206 + i * 66, 680], [1196 + i * 66, 660], [1184 + i * 66, 660], [1174 + i * 66, 680]]} fill={col} opacity={0.85} seed={6702 + i} />
						<Glow x={1190 + i * 66} y={710} r={40} color={col} o={0.25} />
					</g>
				))}
				<Cut pts={[[1580, 420], [1680, 420], [1660, 500], [1600, 500]]} fill="#efe7d6" seed={6710} />
				<Cut pts={strip([1640, 440], [1690, 380], 12, 10)} fill="#efe7d6" seed={6711} />
			</Layer>
			<Layer depth={1}>
				<Person x={820} y={KERB + 30 - LEG} look={{...LOOKS.webb, top: '#2f3036', topDark: '#232428', legs: '#2f3036'}} pose={{...idle(f, 1), armF: [16, 40], armB: [0, 10]}} face={{eye: 'open', mouth: 'smile'}} seed={103} />
				<Person x={960} y={KERB + 30 - LEG * 0.95} s={0.95} facing={-1} look={BRIDE} pose={{...idle(f, 2), armF: [30, 70], armB: [10, 30]}} face={{eye: 'open', mouth: 'smile'}} seed={104} prop={(h) => (
					<g>
						{[0, 1, 2, 3, 4].map((i) => (
							<Cut key={i} pts={ngon(h[0] + 10 + (i % 3) * 12, h[1] - 10 - Math.floor(i / 3) * 12, 9, 9, 7, i)} fill={i % 2 ? '#f2c6c6' : '#fbf3e6'} seed={6720 + i} />
						))}
					</g>
				)} />
				{/* confetti */}
				{Array.from({length: 24}, (_, i) => {
					const t = ((f + i * 9) % 90) / 90;
					return <Cut key={i} pts={rect(700 + rnd(i, 1) * 300, 200 + t * 600, 10, 6, i, 0.5)} fill={['#e8c23a', '#f2c6c6', '#9ac4e0'][i % 3]} edge={0} opacity={1 - t} seed={6730 + i} />;
				})}
				<P x={1450} y={330} s={k(f, [c - 4, c + 10], [0, 1])} r={4}>
					<Card w={220} h={70} seed={3}>
						<Label x={0} y={14} text="Dorothy" size={44} font={SERIF} color="#2a201a" />
					</Card>
				</P>
			</Layer>
			<DateCard x={360} y={150} text="1941" p={k(f, [0, 14], [0, 1])} />
		</Stage>
	);
};

// S53 — a loner with changing moods who wrote poems, almost all about death
export const S53: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S53', 'de humor cambiante');
	const c2 = cue('S53', 'escribía poemas');
	const c3 = cue('S53', 'sobre la muerte');
	const cam = useCam([[0, 0, 0, 1.1], [c2, 120, 40, 1.35], [d, 160, 60, 1.45]]);
	const mood = f > c1 ? Math.floor((f - c1) / 24) % 2 : 0;
	const pen = Math.sin(f / 3) * 5;
	const wilt = k(f, [c3, c3 + 30], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#6a6a7a" wains="#3e3e4c" floor="#4a3e36" dark={0.7} />
				<Window x={1300} y={180} night />
				<Shelf x={-80} y={180} w={420} rows={3} seed={11} />
			</Layer>
			<Layer depth={1}>
				<Chair x={640} />
				<Person x={640} y={SEAT_HIP} look={LOOKS.webb} pose={sit({lean: 14, head: 16, armF: [70, 50 + pen], armB: [60, 70]})} face={{eye: 'down', brow: mood ? -14 : 6, mouth: mood ? 'sad' : 'tight'}} seed={105} />
				<Desk x={760} w={520} />
				<DeskLamp x={1180} y={FLOOR - 165} facing={-1} />
				{/* pages of poems */}
				{[0, 1, 2].map((i) => (
					<P key={i} x={900 + i * 70} y={FLOOR - 172} r={-6 + i * 5}>
						<Cut pts={rect(-50, -4, 100, 6, i)} fill="#efe7d6" seed={6800 + i} />
					</P>
				))}
				{/* vase with a flower that wilts */}
				<Cut pts={[[1040, FLOOR - 165], [1080, FLOOR - 165], [1086, FLOOR - 220], [1034, FLOOR - 220]]} fill="#5a6a8a" seed={6810} />
				<g transform={`rotate(${wilt * 70} 1060 ${FLOOR - 220})`}>
					<Cut pts={strip([1060, FLOOR - 220], [1060, FLOOR - 320], 4, 4)} fill="#4e6b3a" edge={1} seed={6811} />
					<Cut pts={ngon(1060, FLOOR - 330, 18, 14, 7, 1)} fill={wilt > 0.5 ? '#8a5a5a' : '#d0623f'} seed={6812} />
				</g>
			</Layer>
			<Layer depth={1.1}>
				{/* mood cloud above his head: sun / rain */}
				<g opacity={k(f, [c1 - 6, c1 + 6], [0, 1])}>
					<P x={600} y={300}>
						<Cut pts={[[-110, 20], [-80, -30], [-20, -50], [40, -40], [100, -10], [110, 30]]} fill={mood ? '#6a7a8a' : '#efe7d6'} seed={6820} />
						{mood ? (
							Array.from({length: 5}, (_, i) => <Cut key={i} pts={strip([-70 + i * 35, 40 + ((f * 3 + i * 13) % 40)], [-76 + i * 35, 60 + ((f * 3 + i * 13) % 40)], 4, 3)} fill="#8ab4d6" edge={0} seed={6821 + i} />)
						) : (
							<Cut pts={ngon(60, -40, 30, 30, 10, 2)} fill="#f2c64a" seed={6830} />
						)}
					</P>
				</g>
				<P x={1100} y={340} s={k(f, [c2 - 4, c2 + 10], [0, 1])} r={4}>
					<Card w={300} h={220} color="#f2ecd9" seed={20}>
						{[0, 1, 2, 3, 4].map((i) => (
							<Cut key={i} pts={rect(-110, -80 + i * 34, 220 - (i % 2) * 60, 5, i)} fill="#4a4a5a" edge={0} seed={6840 + i} />
						))}
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S54 — 1946: she leaves him; 1947: his trail goes cold
export const S54: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S54', 'y en 1947');
	const cam = useCam([[0, -200, 0, 1.15], [c, 0, 0, 1.05], [d, 260, 0, 1.15]]);
	const w = walk(f / 22);
	const dx = -200 + Math.min(f, c) * -2.6 + 600;
	const wx = 700 + Math.max(0, f - c) * 3;
	const gone = k(f, [c + 30, d - 10], [1, 0]);
	return (
		<Stage cam={cam}>
			<StreetBack night />
			<Layer depth={1}>
				<Person x={dx} y={KERB + 30 - LEG * 0.95 + (f < c ? w.bob : 0)} s={0.95} facing={-1} look={LOOKS.dorothy} pose={f < c ? {...w.pose, armF: [4, 10]} : idle(f, 2)} face={{eye: 'open', mouth: 'tight'}} seed={104} prop={(h) => <g transform={`translate(${h[0]} ${h[1] + 40}) scale(0.5)`}><Cut pts={rect(-110, -70, 220, 140, 1)} fill="#7a4a2a" seed={6900} /><Cut pts={rect(-30, -90, 60, 20, 2)} fill="#3a2414" seed={6901} /></g>} />
				<g opacity={gone}>
					<Person x={f < c ? 900 : wx} y={KERB + 30 - LEG + (f > c ? w.bob : 0)} facing={1} look={{...LOOKS.webb, hat: '#3a3a3a', coat: true}} pose={f > c ? w.pose : {...idle(f, 1), head: 20}} face={{eye: 'down', mouth: 'sad'}} seed={105} />
				</g>
				{/* his footprints, fading out */}
				{Array.from({length: 10}, (_, i) => (
					<Cut key={i} pts={ngon(940 + i * 70, KERB + 44, 14, 5, 7, i)} fill="#2a2a30" edge={0} opacity={f > c ? (1 - i / 10) * gone : 0} seed={6910 + i} />
				))}
			</Layer>
			<DateCard x={330} y={150} text={f < c ? '1946' : '1947'} p={1} />
		</Stage>
	);
};

// S55 — Dorothy had settled in South Australia; Webb may have gone to Adelaide to find her
export const S55: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S55', 'webb pudo');
	const ap = ausProj(1300, 1060);
	const mel = ap([144.96, -37.81]);
	const ade = ap([138.6, -34.93]);
	const p = k(f, [c, d - 10], [0, 1]);
	const cam = useCam([[0, 0, 0, 1.0], [d, 200, 120, 1.6]]);
	const tx = mel[0] + (ade[0] - mel[0]) * p + 300;
	const ty = mel[1] + (ade[1] - mel[1]) * p - 120 - Math.sin(p * Math.PI) * 40;
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<Cork />
				<P x={300} y={-120}>
					<Cut pts={LAND.australia.map(ap)} fill="#d7b98a" seed={7000} />
					<Cut pts={LAND.tasmania.map(ap)} fill="#d7b98a" seed={7001} />
					<Cut pts={[ap([129, -26]), ap([141, -26]), ap([141, -38]), ap([140, -38]), ap([138, -35.5]), ap([135, -35]), ap([131, -31.5]), ap([129, -31.7])]} fill="#c99a6a" edge={2} seed={7002} />
				</P>
				<Pin x={mel[0] + 300} y={mel[1] - 120} color="#3a5a8a" />
				<Pin x={ade[0] + 300} y={ade[1] - 120} />
				<Label x={mel[0] + 300} y={mel[1] - 80} text="Melbourne" size={34} font={TYPE} />
				<Label x={ade[0] + 200} y={ade[1] - 50} text="Adelaida" size={34} font={TYPE} />
				{/* Dorothy already there */}
				<P x={ade[0] + 230} y={ade[1] - 260} r={-5} s={k(f, [4, 18], [0, 1]) * 0.6}>
					<Card w={200} h={70} seed={5}>
						<Label x={0} y={14} text="Dorothy" size={40} font={SERIF} color="#2a201a" />
					</Card>
				</P>
				{/* dashed route + small steam train */}
				{Array.from({length: Math.floor(p * 16)}, (_, i) => {
					const t = i / 16;
					return <Cut key={i} pts={ngon(mel[0] + 300 + (ade[0] - mel[0]) * t, mel[1] - 120 + (ade[1] - mel[1]) * t - Math.sin(t * Math.PI) * 40, 6, 6, 6, i)} fill="#7a1f1a" edge={0} seed={7010 + i} />;
				})}
				{p > 0 && p < 1 && (
					<g transform={`translate(${tx} ${ty}) scale(-0.6 0.6)`}>
						<Cut pts={rect(-60, -40, 120, 50, 1)} fill="#2a2a30" seed={7030} />
						<Cut pts={rect(20, -80, 40, 40, 2)} fill="#2a2a30" seed={7031} />
						<Cut pts={rect(-50, -70, 16, 30, 3)} fill="#2a2a30" seed={7032} />
						{[-40, 0, 40].map((x, i) => <Cut key={i} pts={ngon(x, 14, 14, 14, 8, i)} fill="#c0322a" seed={7033 + i} />)}
						<Cut pts={ngon(-42, -90 - (f % 10), 14, 10, 7, 1)} fill="#efe7d6" edge={0} opacity={0.8} seed={7040} />
					</g>
				)}
				<Label x={(mel[0] + ade[0]) / 2 + 300} y={(mel[1] + ade[1]) / 2 - 200} text="?" size={80} font={SANS} weight={700} color="#c0322a" o={k(f, [d - 30, d - 10], [0, 1])} />
			</Layer>
		</Stage>
	);
};

const SISTER: Look = {...LOOKS.dorothy, top: '#4a6a4a', topDark: '#3a523a', hair: '#8b6a45', hairStyle: 'wavy'};
const MR_KEANE: Look = {...LOOKS.walkerM, hat: undefined, top: '#4a4a5a', topDark: '#3a3a46', tie: '#6a2a2a'};
const RAAF: Look = {...LOOKS.john, top: '#4a5f7e'};

const Portrait: React.FC<{look: Look; seed: number}> = ({look, seed}) => (
	<Card w={200} h={250} color="#e9e2cf" seed={seed}>
		<g transform="translate(0 230) scale(0.82)">
			<Person x={0} y={-160} look={look} pose={{armF: [4, 6], armB: [-4, 6], legF: [2, 0], legB: [-2, 0]}} seed={seed} />
		</g>
	</Card>
);

// S56 — Webb's older sister married a Keane
export const S56: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S56', 'keane');
	const cam = useCam([[0, -200, 0, 1.2], [d, 0, 0, 1.1]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<Cork />
				<P x={420} y={420} r={-3}>
					<Portrait look={LOOKS.webb} seed={105} />
				</P>
				<P x={840} y={420} r={3}>
					<Portrait look={SISTER} seed={120} />
				</P>
				<RedString a={[520, 420]} b={[740, 420]} />
				<P x={1300} y={420} r={-2} s={k(f, [c - 6, c + 10], [0, 1])}>
					<Portrait look={MR_KEANE} seed={121} />
					<P x={0} y={150}>
						<Tag text="KEANE" w={140} />
					</P>
				</P>
				<RedString a={[940, 420]} b={[1200, 420]} p={k(f, [c, c + 16], [0, 1])} />
				<P x={1070} y={420} s={k(f, [c + 10, c + 20], [0, 1])}>
					<Cut pts={ngon(-14, 0, 22, 22, 10, 1)} fill="none" edgeColor="#e8c23a" edge={4} seed={7100} />
					<Cut pts={ngon(14, 0, 22, 22, 10, 2)} fill="none" edgeColor="#e8c23a" edge={4} seed={7101} />
				</P>
				{[420, 840, 1300].map((x) => (
					<Pin key={x} x={x} y={300} />
				))}
			</Layer>
		</Stage>
	);
};

// WWII RAAF aircraft (twin-engine bomber silhouette), side view facing right
const Plane: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Cut pts={[[-300, -10], [-260, -40], [200, -44], [300, -20], [310, 0], [260, 16], [-260, 14]]} fill="#6a7a6a" seed={7200} />
		<Cut pts={[[-300, -10], [-330, -110], [-290, -110], [-240, -36]]} fill="#5e6e5e" seed={7201} />
		<Cut pts={[[180, -40], [250, -36], [240, -20], [180, -24]]} fill="#9ab4c4" edge={1.5} seed={7202} />
		<Cut pts={[[-60, -4], [120, -8], [140, 10], [-50, 14]]} fill="#5e6e5e" seed={7203} />
		<Cut pts={rect(60, -30, 80, 40, 1)} fill="#4e5e4e" seed={7204} />
		<Cut pts={ngon(-120, -14, 20, 20, 10, 1)} fill="#2f4b7a" seed={7205} />
		<Cut pts={ngon(-120, -14, 9, 9, 8, 2)} fill="#efe7d6" edge={0} seed={7206} />
	</g>
);

// S57 — their son John Keane died in 1943 serving with the RAAF
export const S57: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S57', 'murió en 1943');
	const fly = k(f, [c - 20, d], [0, 1]);
	const cam = useCam([[0, 0, 0, 1.15], [c, 120, -60, 1.05], [d, 260, -160, 1.1]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill="#b9cbd6" />
				{[0, 1, 2].map((i) => (
					<Cut key={i} pts={[[((i * 700 + f) % 2400) - 300, 200 + i * 80], [((i * 700 + f) % 2400) - 150, 150 + i * 80], [((i * 700 + f) % 2400) + 40, 170 + i * 80], [((i * 700 + f) % 2400) + 120, 210 + i * 80]]} fill="#eef2f4" seed={7300 + i} />
				))}
			</Layer>
			<Layer depth={1}>
				<Cut pts={[[-300, FLOOR], [2300, FLOOR], [2300, 1500], [-300, 1500]]} fill="#8a9a6a" seed={7310} />
				<Cut pts={rect(-300, FLOOR + 40, 2600, 80, 1)} fill="#6a6a62" seed={7311} />
				<Plane x={1000 + fly * 800} y={FLOOR - 60 - fly * 420} s={1 - fly * 0.4} />
				<Person x={600} y={FLOOR - LEG} look={RAAF} pose={{...idle(f, 2), armF: [f > c ? 160 : 10, f > c ? 30 : 10], armB: [0, 10]}} face={{eye: 'open', mouth: 'n'}} seed={122} />
			</Layer>
			<P x={420} y={240} r={-3} s={k(f, [10, 24], [0, 1])}>
				<Card w={300} h={80} seed={9}>
					<Label x={0} y={14} text="John Keane" size={42} font={TYPE} color="#2a201a" />
				</Card>
			</P>
			<P x={1560} y={260} r={3} s={k(f, [c, c + 14], [0, 1])}>
				<Card w={220} h={200} seed={10}>
					<Label x={0} y={-30} text="1943" size={52} font={TYPE} color="#7a1f1a" />
					{/* poppy */}
					<Cut pts={ngon(0, 50, 34, 30, 9, 1)} fill="#c0322a" seed={7320} />
					<Cut pts={ngon(0, 50, 10, 10, 7, 2)} fill="#1d1a17" edge={0} seed={7321} />
				</Card>
			</P>
		</Stage>
	);
};

// S58 — a relative says the nephew's clothes passed to his uncle after the war
export const S58: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const give = k(f, [20, 80], [0, 1]);
	const cam = useCam([[0, 0, 40, 1.2], [d, 60, 40, 1.35]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#c9b48f" wains="#6b4a30" />
				<Window x={760} y={200} />
			</Layer>
			<Layer depth={1}>
				<Person x={620} y={FLOOR - LEG * 0.95} s={0.95} look={SISTER} pose={{...idle(f, 2), armF: [60 - give * 10, 40], armB: [56 - give * 10, 50]}} face={{eye: 'down', mouth: 'sad'}} seed={120} />
				<Person x={1260} y={FLOOR - LEG} facing={-1} look={LOOKS.webb} pose={{...idle(f, 1), armF: [30 + give * 30, 40], armB: [26 + give * 30, 50]}} face={{eye: 'open'}} seed={105} />
				{/* the box of clothes moving from her to him */}
				<P x={780 + give * 300} y={FLOOR - 260 - Math.sin(give * Math.PI) * 30}>
					<Cut pts={rect(-110, -60, 220, 120, 1)} fill="#b8925a" seed={7400} />
					<Cut pts={[[-110, -60], [-130, -90], [0, -96], [-20, -60]]} fill="#a07e4a" seed={7401} />
					<Cut pts={[[-70, -60], [-50, -110], [60, -120], [80, -60]]} fill="#6e6a62" seed={7402} />
					<Cut pts={[[0, -100], [16, -100], [24, -40], [8, -30], [-6, -40]]} fill="#2f4b7a" seed={7403} />
					<P x={60} y={20} r={-6} s={0.7}>
						<Tag text="KEANE" w={140} />
					</P>
				</P>
			</Layer>
		</Stage>
	);
};

// S59 — SA Police have never verified the identification
export const S59: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.25], [d, 0, 20, 1.4]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={560} r={-2}>
					<Card w={760} h={600} color="#d9c9a0" seed={70}>
						<Cut pts={rect(-380, -300, 220, 40, 1)} fill="#c9b78a" seed={7500} />
						<P x={-180} y={-20} s={1.1}>
							<Portrait look={LOOKS.webb} seed={105} />
						</P>
						{Array.from({length: 6}, (_, i) => (
							<Cut key={i} pts={rect(0, -180 + i * 50, 300 - (i % 3) * 50, 10, i)} fill="#8a7a62" edge={0} seed={7510 + i} />
						))}
					</Card>
				</P>
				<P x={1100} y={720}>
					<Stamp text="SIN VERIFICAR" p={k(f, [30, 46], [0, 1])} w={520} />
				</P>
			</Layer>
		</Stage>
	);
};

// S60 — this July the ABC asked whether the report had gone to the coroner: "complex and ongoing"
export const S60: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S60', 'un portavoz');
	const c2 = cue('S60', 'compleja');
	const cam = useCam([[0, -200, 20, 1.2], [c1, 160, 20, 1.25], [c2, 0, -40, 1.05], [d, 0, -60, 1.1]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#3a4a62" wains="#2a364a" floor="#33363e" />
				{/* police crest-like emblem without text */}
				<Cut pts={[[1360, 200], [1500, 200], [1500, 320], [1430, 380], [1360, 320]]} fill="#c9a85a" seed={7600} />
				<Cut pts={ngon(1430, 280, 36, 36, 8, 1)} fill="#2a364a" edge={0} seed={7601} />
			</Layer>
			<Layer depth={1}>
				<Person x={620} y={FLOOR - LEG * 0.95} s={0.95} look={{...LOOKS.colleen, glasses: false, top: '#8a3a3a', topDark: '#6a2c2c', hair: '#3a2414', hairStyle: 'bun'}} pose={{...idle(f, 1), armF: [80, 10], armB: [10, 40]}} face={{talk: f < c1}} seed={130} prop={(h) => <g><Cut pts={strip([h[0], h[1]], [h[0] + 60, h[1] - 10], 10, 10)} fill="#2a2a2e" seed={7610} /><Cut pts={ngon(h[0] + 70, h[1] - 12, 16, 16, 8, 1)} fill="#1a1a1e" seed={7611} /></g>} />
				<Person x={1300} y={FLOOR - LEG} facing={-1} look={LOOKS.spokes} pose={{...idle(f, 2), armF: [f > c1 ? 40 : 10, 50], armB: [0, 20]}} face={{talk: f > c1}} seed={131} />
			</Layer>
			<Layer depth={1.1}>
				<P x={960} y={250} s={k(f, [c2 - 6, c2 + 10], [0, 1])} r={-2}>
					<Card w={760} h={130} color="#f6f0e2" seed={14}>
						<Label x={0} y={22} text="«compleja y continúa»" size={56} font={SERIF} color="#2a201a" />
					</Card>
				</P>
			</Layer>
			<DateCard x={1620} y={150} text="JULIO" p={k(f, [0, 14], [0, 1])} />
		</Stage>
	);
};

// S61 — Abbott says he is 99.99% sure
export const S61: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const v = k(f, [10, d - 30], [0, 99.99]);
	const cam = useCam([[0, 0, 0, 1.1], [d, 120, 0, 1.2]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#2f3b4c" wains="#232c39" floor="#3a3a40" />
			</Layer>
			<Layer depth={1}>
				<Person x={600} y={FLOOR - LEG} look={LOOKS.abbott} pose={{...idle(f, 1), armF: [70, 30], armB: [10, 20]}} face={{talk: true, mouth: 'smile'}} seed={99} />
				<P x={1200} y={500}>
					<Card w={560} h={420} color="#f4f1e6" seed={16}>
						<Cut pts={Array.from({length: 13}, (_, i) => [Math.cos(Math.PI + (i / 12) * Math.PI) * 200, 80 + Math.sin(Math.PI + (i / 12) * Math.PI) * 200] as Pt).concat([[150, 80], [-150, 80]])} fill="#dfe8d8" edge={2} seed={7700} />
						<g transform={`rotate(${-90 + (v / 100) * 180} 0 80)`}>
							<Cut pts={strip([0, 80], [0, -100], 10, 4)} fill="#c0322a" edge={1} seed={7701} />
						</g>
						<Cut pts={ngon(0, 80, 16, 16, 8, 1)} fill="#2a2420" seed={7702} />
						<Label x={0} y={170} text={`${v.toFixed(2).replace('.', ',')} %`} size={70} font={SANS} weight={700} color="#2a201a" />
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S62 — cause of death never established; the letters still undeciphered
export const S62: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S62', 'y las letras');
	const cam = useCam([[0, -260, 0, 1.3], [c, 260, 0, 1.3], [d, 0, 0, 1.05]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<Cork />
				<P x={560} y={540} s={1.1}>
					<PoisonBottle vanish={0.7} />
				</P>
				<Label x={560} y={590} text="?" size={160} font={SANS} weight={700} color="#c0322a" o={k(f, [6, 20], [0, 1])} />
				<P x={1340} y={520} r={3}>
					<Card w={560} h={400} color="#efe7d6" seed={17}>
						{['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'].map((line, i) => (
							<Label key={i} x={0} y={-120 + i * 60} text={line} size={42} font={TYPE} color="#2a201a" spacing={3} />
						))}
						<Cut pts={rect(-80, -142, 160, 4, 1)} fill="#2a201a" edge={0} seed={7800} />
					</Card>
				</P>
				<Label x={1700} y={460} text="?" size={160} font={SANS} weight={700} color="#c0322a" o={k(f, [c, c + 14], [0, 1])} />
				<Pin x={1340} y={330} />
				<Pin x={560} y={330} />
				<RedString a={[560, 330]} b={[1340, 330]} />
			</Layer>
		</Stage>
	);
};

// S63 — officially, the man on Somerton beach still has no name
export const S63: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, -240, 0, 1.9], [d, 0, -20, 1.0]]);
	const flutter = Math.sin(f / 6) * 8;
	return (
		<Stage cam={cam}>
			<BeachBack tod="dusk" />
			<Layer depth={1}>
				<Body cig={false} />
				{/* a blank name tag lifted by the sea breeze */}
				<P x={760 + f * 1.6} y={520 - f * 0.9 + flutter} r={flutter * 2}>
					<Card w={150} h={60} color="#f4eddc" seed={18}>
						<Label x={0} y={14} text="?" size={44} font={SANS} weight={700} color="#7a1f1a" />
					</Card>
				</P>
			</Layer>
			<BeachFore tod="dusk" />
		</Stage>
	);
};

