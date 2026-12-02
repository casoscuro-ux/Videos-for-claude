import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, k, Label, Layer, ngon, Pt, rect, rnd, Stage, strip, useCam} from '../kit/paper';
import {LEG, Look, LOOKS, Person, shade} from '../kit/Person';
import {Book, Bust, Card, P, Slip, TableTop} from '../kit/props';
import {idle, SEAT_HIP, sit, TopHand} from '../kit/motion';
import {Chair, Desk, FLOOR, Room, Shelf, Window} from '../sets/Room';
import {Cork, Pin, RedString} from '../sets/Street';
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

const CODE = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];
const CRYPTO1: Look = {skin: '#d6a47c', hair: '#5a3a22', hairStyle: 'wavy', top: '#7a5a2a', topDark: '#5e4520', shirt: '#e8d9a8', tie: '#8a3a1a', legs: '#5a4a3a', shoes: '#3a2414', glasses: true, mustache: true};
const CRYPTO2: Look = {skin: '#e2b08c', hair: '#2a1a10', hairStyle: 'curly', top: '#4a6a5a', topDark: '#3a5446', legs: '#3d3a46', shoes: '#1d1715', dress: true, glasses: true};

// S35 — never deciphered; 1978 Defence cryptographers: too few letters, maybe meaningless
export const S35: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S35', 'en 1978');
	const c2 = cue('S35', 'demasiado pocas');
	const c3 = cue('S35', 'carecer de sentido');
	const cam = useCam([[0, 0, -60, 1.25], [c1, 0, 0, 1.0], [c2, 260, -40, 1.2], [d, 300, -60, 1.3]]);
	const scramble = f > c3 ? Math.floor((f - c3) / 5) : -1;
	const bars = k(f, [c2 - 20, c2 + 20], [0, 1]);
	const reels = f * 6;
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#c8b98e" wains="#6a5a3a" floor="#7a5a3a" />
				{/* 1970s computer: tape-reel cabinet */}
				{[1380, 1600].map((x, i) => (
					<g key={i}>
						<Cut pts={rect(x, FLOOR - 520, 200, 520, i)} fill="#b9b3a2" seed={4500 + i} />
						{[0, 1].map((j) => (
							<g key={j} transform={`rotate(${(j ? -1 : 1) * reels} ${x + 100} ${FLOOR - 430 + j * 0})`}>
								<Cut pts={ngon(x + 55 + j * 90, FLOOR - 430, 38, 38, 10, i + j)} fill="#2a2a2e" seed={4510 + i * 2 + j} />
								<Cut pts={ngon(x + 55 + j * 90, FLOOR - 430, 12, 12, 6, i + j + 3)} fill="#c9c6bd" edge={0} seed={4520 + i * 2 + j} />
							</g>
						))}
						{Array.from({length: 6}, (_, j) => (
							<Cut key={j} pts={ngon(x + 30 + j * 28, FLOOR - 300, 6, 6, 6, j)} fill={(f + j * 5 + i * 3) % 20 < 10 ? '#e85a3a' : '#5a2a1a'} edge={0} seed={4530 + i * 6 + j} />
						))}
					</g>
				))}
				{/* blackboard with the letters */}
				<Cut pts={rect(180, 150, 760, 420, 1)} fill="#5a3b26" seed={4550} />
				<Cut pts={rect(200, 170, 720, 380, 2)} fill="#2f3d36" seed={4551} />
				{CODE.map((line, i) => {
					const txt = scramble >= 0 ? line.split('').map((ch, j) => line[(j + scramble * (i + 1)) % line.length]).join('') : line;
					return <Label key={i} x={560} y={240 + i * 66} text={txt} size={44} font={TYPE} color="#e9eee6" spacing={3} />;
				})}
				<Cut pts={rect(470, 280, 180, 5, 3)} fill="#e9eee6" edge={0} seed={4552} />
			</Layer>
			<Layer depth={1}>
				<Desk x={700} w={560} />
				<Chair x={760} facing={-1} />
				<Person x={770} y={SEAT_HIP} facing={-1} look={CRYPTO2} pose={sit({head: -8, armF: [70, 40 + Math.sin(f / 5) * 10], armB: [60, 50]})} face={{eye: 'down'}} seed={84} />
				<Person x={1200} y={FLOOR - LEG} facing={-1} look={CRYPTO1} pose={{...idle(f, 1), lean: 6, armF: [f > c2 ? 80 : 20, 30], armB: [10, 90]}} face={{talk: f > c1 && f < c3 + 30, brow: f > c3 ? -10 : 0}} seed={85} />
				{/* printout with a short letter-frequency chart: too few letters */}
				<P x={980} y={FLOOR - 190} r={-4} s={0.8}>
					<Card w={300} h={60} color="#f2f0e6" seed={1} />
				</P>
			</Layer>
			<Layer depth={1.1}>
				<g opacity={bars}>
					<P x={980} y={300}>
						<Card w={420} h={260} color="#f4f1e6" seed={12}>
							{Array.from({length: 12}, (_, i) => {
								const h = (0.2 + Math.abs(rnd(i, 4))) * 120 * bars;
								return <Cut key={i} pts={rect(-180 + i * 30, 90 - h, 20, h, i, 0.6)} fill={i % 3 ? '#4a6a8a' : '#c0322a'} edge={1} seed={4560 + i} />;
							})}
							<Cut pts={rect(-190, 90, 380, 4, 1)} fill="#2a2420" edge={0} seed={4580} />
						</Card>
					</P>
					<Label x={980} y={500} text="?" size={80} font={SANS} weight={700} color="#c0322a" o={k(f, [c3, c3 + 10], [0, 1])} />
				</g>
			</Layer>
			<DateCard x={1640} y={150} text="1978" p={k(f, [c1 - 4, c1 + 10], [0, 1])} />
		</Stage>
	);
};

// 1940s brick bungalow with porch; window light belongs to the window
const House: React.FC<{x: number; night?: boolean; door?: number}> = ({x, night, door = 0}) => {
	const dk = night ? 0.55 : 1;
	return (
		<g>
			<Cut pts={rect(x, 360, 900, FLOOR - 360, 1)} fill={shade('#b5654a', dk)} seed={4600} />
			{Array.from({length: 14}, (_, i) => (
				<Cut key={i} pts={rect(x, 380 + i * 34, 900, 3, i, 0.4)} fill={shade('#9a523a', dk)} edge={0} boil={0.3} seed={4601 + i} />
			))}
			<Cut pts={[[x - 60, 370], [x + 450, 150], [x + 960, 370]]} fill={shade('#6a3a2e', dk)} seed={4620} />
			<Cut pts={[[x - 60, 370], [x + 960, 370], [x + 970, 392], [x - 70, 392]]} fill={shade('#efe2c4', dk)} seed={4621} />
			{/* porch with posts and roof */}
			<Cut pts={rect(x + 300, FLOOR - 40, 420, 40, 2)} fill={shade('#c9b79a', dk)} seed={4622} />
			{[x + 310, x + 700].map((px, i) => (
				<Cut key={i} pts={rect(px, 470, 18, FLOOR - 510, i)} fill={shade('#efe2c4', dk)} seed={4623 + i} />
			))}
			<Cut pts={[[x + 280, 470], [x + 740, 470], [x + 720, 440], [x + 300, 440]]} fill={shade('#6a3a2e', dk)} seed={4625} />
			{/* door */}
			<Cut pts={rect(x + 440, FLOOR - 330, 150, 290, 3)} fill={night ? '#f4d68a' : '#3a2a1e'} seed={4626} />
			<Cut pts={[[x + 440, FLOOR - 330], [x + 590 - door * 120, FLOOR - 330 - door * 14], [x + 590 - door * 120, FLOOR - 40 + door * 14], [x + 440, FLOOR - 40]]} fill={shade('#4a7a6a', dk)} seed={4627} />
			{night && door > 0 && <Glow x={x + 515} y={FLOOR - 190} r={300} color="#ffd98a" o={0.4 * door} />}
			{/* windows */}
			{[x + 90, x + 740].map((wx, i) => (
				<g key={i}>
					<Cut pts={rect(wx, 480, 120, 150, i + 4)} fill={night ? '#f2c766' : '#7d97a8'} edge={3} seed={4630 + i} />
					<Cut pts={rect(wx + 56, 480, 8, 150, i + 6, 0.5)} fill={shade('#efe2c4', dk)} edge={0} seed={4632 + i} />
					{night && <Glow x={wx + 60} y={555} r={200} color="#ffcf70" o={0.35} />}
				</g>
			))}
			{/* hedge + picket fence */}
			{Array.from({length: 8}, (_, i) => (
				<Cut key={i} pts={ngon(x - 200 + i * 70, FLOOR - 30, 60, 50, 9, i)} fill={shade('#4e6b3a', dk * (i % 2 ? 1 : 0.88))} seed={4640 + i} />
			))}
			{Array.from({length: 22}, (_, i) => (
				<Cut key={i} pts={[[x + 760 + i * 30, FLOOR + 40], [x + 760 + i * 30, FLOOR - 70], [x + 770 + i * 30, FLOOR - 84], [x + 780 + i * 30, FLOOR - 70], [x + 780 + i * 30, FLOOR + 40]]} fill={shade('#efe7d6', dk)} seed={4660 + i} />
			))}
		</g>
	);
};

const NightSky: React.FC = () => (
	<Layer depth={0} shadow={false}>
		<rect x={-200} y={-200} width={2400} height={1400} fill="#16213f" />
		{Array.from({length: 40}, (_, i) => (
			<Cut key={i} pts={ngon((rnd(i, 1) * 0.5 + 0.5) * 2200, (rnd(i, 2) * 0.5 + 0.5) * 380, 2.5, 2.5, 5, i)} fill="#f4eccf" edge={0} boil={0.3} seed={4700 + i} />
		))}
	</Layer>
);

const Ground: React.FC<{night?: boolean}> = ({night}) => (
	<>
		<Cut pts={[[-300, FLOOR], [2300, FLOOR], [2300, 1500], [-300, 1500]]} fill={night ? '#2f3a2a' : '#6d8a4a'} seed={4750} />
		<Cut pts={[[-300, FLOOR + 60], [2300, FLOOR + 50], [2300, 1500], [-300, 1500]]} fill={night ? '#3a3a3e' : '#9a958a'} seed={4751} />
	</>
);

// S36 — the number, however, led to someone
export const S36: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const p = k(f, [6, d - 20], [0, 1]);
	const cam = useCam([[0, -700, 0, 1.3], [d, 300, -40, 1.1]]);
	return (
		<Stage cam={cam}>
			<NightSky />
			<Layer depth={1}>
				<Ground night />
				<House x={1300} night door={0} />
				<P x={180} y={540} r={-4}>
					<Card w={300} h={110} color="#efe7d6" seed={3}>
						<Label x={0} y={20} text="X3239" size={64} font={TYPE} color="#2a201a" />
					</Card>
				</P>
				<RedString a={[330, 540]} b={[1750, 640]} p={p} />
				{p > 0.98 && <Pin x={1750} y={640} />}
			</Layer>
		</Stage>
	);
};

const NURSE: Look = {...LOOKS.jessica, top: '#f1efe8', topDark: '#d9d6cc', cap: '#f6f4ee', legs: '#d4a585'};

// S37 — a nurse, Jessica Thomson, about 400 metres from where the body was found
export const S37: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S37', '400 metros');
	const cam = useCam([[0, 200, 40, 1.35], [c - 20, 100, 0, 1.15], [d, 0, 0, 1.08]]);
	const map = k(f, [c - 10, c + 10], [0, 1]);
	const line = k(f, [c, c + 30], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill="#a9d0e4" />
			</Layer>
			<Layer depth={1}>
				<Ground />
				<House x={1000} />
				<Person x={900} y={FLOOR - LEG * 0.95} s={0.95} facing={1} look={NURSE} pose={idle(f, 3)} face={{eye: 'open', mouth: 'n'}} seed={90} />
			</Layer>
			<Layer depth={1.1}>
				<P x={420} y={420} r={-3} s={0.6 + map * 0.4} o={map}>
					<Card w={620} h={460} color="#d7c39a" seed={50}>
						<Cut pts={[[-310, -230], [-130, -230], [-110, -60], [-100, 230], [-310, 230]]} fill="#8fb9cc" edge={2} seed={4800} />
						{[[-30, -150], [80, -120], [180, -40], [40, 60], [190, 130]].map(([x, y], i) => (
							<Cut key={i} pts={rect(x - 40, y - 26, 80, 52, i)} fill="#c3ad85" edge={1.5} seed={4801 + i} />
						))}
						<Cut pts={ngon(-104, 40, 14, 14, 7, 1)} fill="#c0322a" seed={4810} />
						<Cut pts={[[200, -40], [224, -64], [248, -40], [242, -40], [242, -16], [206, -16], [206, -40]]} fill="#efe7d6" seed={4811} />
						{Array.from({length: Math.floor(line * 12)}, (_, i) => (
							<Cut key={i} pts={ngon(-90 + (i / 12) * 310, 34 - (i / 12) * 70, 5, 5, 6, i)} fill="#2a201a" edge={0} seed={4820 + i} />
						))}
						<Label x={80} y={60} text="≈ 400 m" size={48} font={SANS} weight={700} color="#2a201a" o={line} />
					</Card>
				</P>
			</Layer>
		</Stage>
	);
};

// S38 — at her door she tells the police she did not know the man
export const S38: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const shake = Math.sin(f / 3) * 14 * k(f, [10, 30, d - 20, d], [0, 1, 1, 0]);
	const cam = useCam([[0, 260, 60, 1.6], [d, 280, 50, 1.7]]);
	return (
		<Stage cam={cam}>
			<NightSky />
			<Layer depth={1}>
				<Ground night />
				<House x={1000} night door={1} />
				<Person x={1520} y={FLOOR - 40 - LEG * 0.94} s={0.94} facing={-1} look={LOOKS.jessica} pose={{...idle(f, 2), head: shake * 0.35, armF: [20, 80], armB: [10, 90]}} face={{eye: 'open', mouth: 'tight', brow: -10}} seed={91} />
				<Person x={1180} y={FLOOR - LEG} facing={1} look={LOOKS.detective} pose={{...idle(f, 1), armF: [30, 60], armB: [20, 40]}} face={{talk: f < 30, brow: 4}} seed={92} />
			</Layer>
			{/* "no" — head shake shown as motion arcs */}
			<Layer depth={1}>
				<g opacity={Math.abs(shake) / 14}>
					<polyline points="1460,470 1480,460 1500,470" fill="none" stroke="#efe7d6" strokeWidth={4} transform={`translate(${shake} 0)`} />
				</g>
			</Layer>
		</Stage>
	);
};

const MOLDER: Look = {skin: '#d19c74', hair: '#3a2a1e', hairStyle: 'short', top: '#5a5a52', topDark: '#44443e', shirt: '#e8e2d2', legs: '#4a4640', shoes: '#22180f', apron: '#e9e3d2'};

// S39 — shown the plaster bust, she seems about to faint and looks away for good
export const S39: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S39', 'a punto de desmayarse');
	const c2 = cue('S39', 'apartó la mirada');
	const faint = k(f, [c1 - 10, c1 + 20, c1 + 70, c1 + 100], [0, 1, 1, 0.3]);
	const away = f > c2;
	const sway = Math.sin(f / 7) * 6 * faint;
	const cam = useCam([[0, 0, 40, 1.15], [c1, 160, 20, 1.45], [c2, 120, 20, 1.3], [d, 100, 20, 1.35]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#d6c29a" wains="#7a5a3a" />
				<Window x={300} y={200} night />
				<Shelf x={1500} y={180} w={400} rows={3} seed={7} />
			</Layer>
			<Layer depth={1}>
				{/* small table with the bust */}
				<Cut pts={rect(780, FLOOR - 170, 300, 22, 1)} fill="#5e3d26" seed={4900} />
				<Cut pts={rect(800, FLOOR - 150, 20, 150, 2)} fill="#4a2f1e" seed={4901} />
				<Cut pts={rect(1040, FLOOR - 150, 20, 150, 3)} fill="#4a2f1e" seed={4902} />
				<P x={930} y={FLOOR - 320} s={0.9}>
					<Bust />
				</P>
				<Person x={600} y={FLOOR - LEG} look={LOOKS.detective} pose={{...idle(f, 2), armF: [50, 40], armB: [10, 30]}} face={{eye: 'open', brow: -4}} seed={93} />
				<Person x={1200} y={FLOOR - LEG * 0.94} s={0.94} facing={away ? 1 : -1} look={LOOKS.jessica} pose={{lean: (away ? 4 : -8 * faint) + sway, head: away ? 18 : -6 * faint, armF: away ? [20, 110] : [40 + faint * 90, 60 + faint * 70], armB: [10, 30], legF: [4 + sway * 0.5, 2], legB: [-4, 4]}} face={{eye: away ? 'down' : faint > 0.4 ? 'squint' : 'wide', mouth: faint > 0.4 ? 'o' : 'tight', brow: -16}} seed={91} />
				<Person x={1520} y={FLOOR - LEG} facing={-1} look={MOLDER} pose={{...idle(f, 4), armF: [10, 30], armB: [0, 20]}} face={{eye: 'open', brow: -6}} seed={94} />
			</Layer>
		</Stage>
	);
};

// S40 — she asked that her name not be recorded; the police agreed
export const S40: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const strike = k(f, [20, 70], [0, 1]);
	const cam = useCam([[0, 0, 0, 1.4], [d, 40, 20, 1.55]]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<TableTop />
				<P x={960} y={560} r={-3}>
					<Card w={640} h={760} color="#f2ecd9" seed={60}>
						{Array.from({length: 12}, (_, i) => (
							<Cut key={i} pts={rect(-280, -330 + i * 56, 560, 2, i, 0.3)} fill="#a9c2d4" edge={0} seed={5000 + i} />
						))}
						<Cut pts={rect(-250, -330, 3, 720, 1, 0.3)} fill="#d49a9a" edge={0} seed={5013} />
						{[0, 1, 3, 4, 5].map((i) => (
							<Cut key={i} pts={rect(-220, -310 + i * 56, 380 - (i % 3) * 60, 8, i)} fill="#5a5a6a" edge={0} seed={5020 + i} />
						))}
						<Label x={-220} y={-122} text="Sra. J. T." size={40} font={TYPE} color="#3a3a4a" anchor="start" />
						<Cut pts={rect(-230, -150, 420 * strike, 40, 2)} fill="#1d1a22" edge={0} seed={5030} />
					</Card>
				</P>
			</Layer>
			<Layer depth={1.2}>
				{strike < 1 && <TopHand from={[1500, 1300]} to={[730 + strike * 420, 440]} sleeve="#3f4a5a" />}
			</Layer>
		</Stage>
	);
};

// S41 — decades later, her daughter said on television she believed her mother knew who he was
export const S41: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const cam = useCam([[0, 0, 0, 1.05], [d, 140, -40, 1.5]]);
	const talk = Math.floor(f / 4) % 2;
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#8fa3a6" wains="#4f5f62" floor="#7a6a5a" dark={0.8} />
				<Window x={200} y={200} night blinds={false} />
			</Layer>
			<Layer depth={1}>
				{/* TV cabinet + flat screen */}
				<Cut pts={rect(860, FLOOR - 140, 500, 140, 1)} fill="#3a3030" seed={5100} />
				<Cut pts={rect(840, 300, 540, 330, 2)} fill="#16161a" seed={5101} />
				<Cut pts={rect(860, 318, 500, 294, 3)} fill="#4a5a7a" edge={0} seed={5102} />
				<Cut pts={rect(860, 318, 500, 120, 4)} fill="#6a7a9a" edge={0} seed={5103} />
				{/* interviewee on screen */}
				<g>
					<Cut pts={[[1010, 612], [1030, 520], [1080, 500], [1140, 500], [1190, 520], [1210, 612]]} fill="#7a3a4a" edge={1.5} seed={5104} />
					<Cut pts={ngon(1110, 450, 44, 52, 10, 1)} fill="#e6b893" edge={1.5} seed={5105} />
					<Cut pts={[[1060, 440], [1066, 396], [1110, 384], [1156, 396], [1164, 440], [1150, 420], [1110, 410], [1070, 424]]} fill="#6a4a2a" edge={0} seed={5106} />
					<Cut pts={[[1100, 476], [1124, 476], [1122, 480 + talk * 6], [1102, 480 + talk * 6]]} fill="#5b1f1a" edge={0} seed={5107} />
					<Cut pts={rect(880, 560, 260, 34, 5)} fill="#c0322a" edge={0} seed={5108} />
					<Cut pts={rect(890, 570, 180, 8, 6)} fill="#efe7d6" edge={0} seed={5109} />
				</g>
				<Glow x={1110} y={460} r={500} color="#9ab4ff" o={0.25} />
				{/* sofa seen from behind */}
				<Cut pts={rect(520, FLOOR - 220, 560, 220, 7)} fill="#6a4a4a" seed={5110} />
				<Cut pts={rect(500, FLOOR - 250, 600, 60, 8)} fill="#7a5a5a" seed={5111} />
			</Layer>
			<P x={1640} y={160} r={-3}>
				<Card w={200} h={90} seed={4}>
					<Label x={0} y={16} text="2013" size={46} font={TYPE} color="#7a1f1a" />
				</Card>
			</P>
		</Stage>
	);
};

// Sydney Harbour Bridge silhouette (steel arch, pylons)
const HarbourBridge: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#6a7f8f'}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Cut pts={rect(-520, -40, 1040, 14, 1)} fill={color} seed={5200} />
		{[-560, 500].map((px, i) => (
			<Cut key={i} pts={rect(px, -150, 60, 190, i)} fill={shade(color, 1.15)} seed={5201 + i} />
		))}
		<Cut pts={Array.from({length: 17}, (_, i) => {
			const t = i / 16;
			return [-500 + t * 1000, -26 - Math.sin(t * Math.PI) * 220] as Pt;
		}).concat(Array.from({length: 17}, (_, i) => {
			const t = 1 - i / 16;
			return [-500 + t * 1000, -26 - Math.sin(t * Math.PI) * 180] as Pt;
		}))} fill={color} seed={5203} />
		{Array.from({length: 11}, (_, i) => {
			const t = (i + 1) / 12;
			const top = -26 - Math.sin(t * Math.PI) * 180;
			return <Cut key={i} pts={rect(-500 + t * 1000 - 2, top, 4, -26 - top + 20, i, 0.3)} fill={color} edge={0} seed={5210 + i} />;
		})}
	</g>
);

const HarbourBack: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill="#f2c38a" />
				<Cut pts={[[-200, 0], [2200, 0], [2200, 380], [-200, 420]]} fill="#e6a77a" edge={0} seed={5250} />
			</Layer>
			<Layer depth={0.25} shadow={false}>
				<Cut pts={[[-200, 560], [2200, 540], [2200, 1400], [-200, 1400]]} fill="#4f7f9a" edge={0} seed={5251} />
				<HarbourBridge x={1200} y={560} s={0.7} />
				{Array.from({length: 6}, (_, i) => (
					<Cut key={i} pts={rect(((i * 330 + f * 0.8) % 2400) - 200, 600 + i * 24, 80, 4, i)} fill="#cfe2ea" edge={0} opacity={0.6} seed={5252 + i} />
				))}
			</Layer>
		</>
	);
};

// S42 — in 1945 she had given a copy of the Rubaiyat to an army lieutenant, Alf Boxall
export const S42: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S42', '1945');
	const c2 = cue('S42', 'un teniente');
	const give = k(f, [c1 + 10, c2], [0, 1]);
	const cam = useCam([[0, 0, 0, 1.05], [c2, 60, 40, 1.3], [d, 80, 40, 1.38]]);
	return (
		<Stage cam={cam}>
			<HarbourBack />
			<Layer depth={1}>
				<Cut pts={[[-300, 760], [2300, 740], [2300, 1400], [-300, 1400]]} fill="#c9a87a" seed={5300} />
				<Cut pts={rect(-300, 650, 2600, 12, 1)} fill="#efe7d6" seed={5301} />
				{Array.from({length: 18}, (_, i) => (
					<Cut key={i} pts={rect(-280 + i * 150, 650, 10, 110, i)} fill="#efe7d6" seed={5302 + i} />
				))}
				<Person x={800} y={770 - LEG * 0.94} s={0.94} look={LOOKS.jessica} pose={{...idle(f, 1), lean: 4, armF: [20 + give * 60, 30], armB: [10, 30]}} face={{eye: 'open', mouth: 'smile'}} seed={95} prop={(h) => (give < 0.95 ? <P x={h[0] + 10} y={h[1]} r={-10} s={0.2}><Book /></P> : null)} />
				<Person x={1110} y={770 - LEG} facing={-1} look={LOOKS.boxall} pose={{...idle(f, 2), armF: [20 + give * 60, 30], armB: [0, 20]}} face={{eye: 'open', mouth: give > 0.9 ? 'smile' : 'n'}} seed={96} prop={(h) => (give >= 0.95 ? <P x={h[0] + 10} y={h[1]} r={-10} s={0.2}><Book /></P> : null)} />
			</Layer>
			<DateCard x={1620} y={150} text="SÍDNEY 1945" p={k(f, [c1 - 4, c1 + 10], [0, 1])} />
			<P x={1110} y={260} r={3} s={k(f, [c2 + 10, c2 + 24], [0, 1])}>
				<Card w={300} h={80} seed={10}>
					<Label x={0} y={14} text="Alf Boxall" size={44} font={TYPE} color="#2a201a" />
				</Card>
			</P>
		</Stage>
	);
};

const Portrait: React.FC<{look: Look; seed: number; w?: number; h?: number; dead?: boolean}> = ({look, seed, w = 220, h = 270, dead}) => (
	<Card w={w} h={h} color="#e9e2cf" seed={seed}>
		<g transform={`translate(0 ${h * 0.95}) scale(0.9)`}>
			<Person x={0} y={-160} facing={1} look={look} pose={{lean: 0, armF: [4, 6], armB: [-4, 6], legF: [2, 0], legB: [-2, 0]}} face={{eye: dead ? 'closed' : 'open', blink: !dead}} seed={seed} />
		</g>
	</Card>
);

// S43 — police thought the dead man was him; Boxall turned up alive in Sydney, his book intact
export const S43: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S43', 'lo encontraron vivo');
	const c2 = cue('S43', 'con su libro');
	const c3 = cue('S43', 'la última página');
	const cam = useCam([[0, 0, 0, 1.2], [c1, 0, 0, 1.05], [c2, 300, 0, 1.2], [d, 320, 0, 1.3]]);
	const cut = k(f, [c1, c1 + 14], [0, 1]);
	const open = k(f, [c2, c2 + 24], [0, 1]);
	return (
		<Stage cam={cam}>
			<Layer depth={1}>
				<Cork />
				<P x={520} y={400} r={-4}>
					<Portrait look={LOOKS.unknown} seed={3} dead />
				</P>
				<P x={1000} y={400} r={4}>
					<Portrait look={LOOKS.boxall} seed={96} />
				</P>
				<Pin x={520} y={280} />
				<Pin x={1000} y={280} />
				<RedString a={[620, 400]} b={[900, 400]} p={1 - cut} />
				<Label x={760} y={380} text="?" size={90} font={SANS} weight={700} color="#c0322a" o={1 - cut} />
				<P x={1000} y={620} r={-6} s={cut}>
					<Card w={200} h={70} color="#3d6a4a" seed={7}>
						<Label x={0} y={14} text="VIVO" size={44} font={SANS} weight={700} color="#efe7d6" spacing={3} />
					</Card>
				</P>
				{/* his own copy: last page still there */}
				<P x={1450} y={560} s={0.9}>
					<Cut pts={[[-260 * open, -200], [0, -194], [0, 200], [-260 * open, 206]]} fill="#f2e9d3" seed={5400} />
					<Cut pts={[[0, -194], [260, -200], [264, 206], [0, 200]]} fill="#efe4cb" seed={5401} />
					{Array.from({length: 6}, (_, i) => (
						<Cut key={i} pts={rect(30, -160 + i * 36, 190 - (i % 3) * 30, 7, i)} fill="#a8987c" edge={0} seed={5402 + i} />
					))}
					<P x={130} y={130} s={0.6}>
						<Slip />
					</P>
					<Cut pts={rect(-10, -200, 270, 410, 9)} fill="#5b3a2a" opacity={1 - open} seed={5410} />
				</P>
				<P x={1450} y={560} s={k(f, [c3, c3 + 14], [0, 1])}>
					<Cut pts={ngon(115, 130, 150, 70, 14, 2, 0.04)} fill="none" edgeColor="#3d8a4a" edge={4} seed={5420} />
				</P>
			</Layer>
		</Stage>
	);
};

// S44 — the case went cold for decades; the suitcase was destroyed in 1986
export const S44: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c = cue('S44', 'la maleta');
	const year = Math.round(k(f, [0, c + 20], [1950, 1986], (t) => t));
	const cam = useCam([[0, -200, 0, 1.2], [c, 200, 0, 1.2], [d, 260, 20, 1.35]]);
	const throwP = k(f, [c + 10, c + 40], [0, 1]);
	const fire = 0.6 + Math.sin(f / 3) * 0.2;
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#8a8478" wains="#5a564c" floor="#5a5048" dark={0.8} />
				{[0, 1, 2].map((r) => (
					<g key={r}>
						<Cut pts={rect(-100, 240 + r * 180, 900, 14, r)} fill="#4a3a2a" seed={5500 + r} />
						{Array.from({length: 6}, (_, i) => (
							<Cut key={i} pts={rect(-80 + i * 145, 140 + r * 180, 130, 100, i + r * 7)} fill={['#b9a27c', '#a8916c', '#c2ab84'][(i + r) % 3]} seed={5510 + r * 6 + i} />
						))}
					</g>
				))}
				{/* dust drifting in the archive */}
				{Array.from({length: 20}, (_, i) => (
					<Cut key={i} pts={ngon((rnd(i, 1) * 0.5 + 0.5) * 900, ((rnd(i, 2) * 0.5 + 0.5) * 700 + f * 0.4) % 700 + 100, 3, 3, 5, i)} fill="#efe7d6" edge={0} opacity={0.5} seed={5550 + i} />
				))}
			</Layer>
			<Layer depth={1}>
				{/* incinerator: the glow belongs to the open hatch */}
				<g>
					<Cut pts={rect(1250, FLOOR - 420, 380, 420, 1)} fill="#3a3632" seed={5600} />
					<Cut pts={rect(1340, FLOOR - 300, 200, 150, 2)} fill="#1a1412" seed={5601} />
					<Cut pts={[[1350, FLOOR - 160], [1380, FLOOR - 230], [1420, FLOOR - 190], [1450, FLOOR - 260], [1490, FLOOR - 200], [1530, FLOOR - 160]]} fill="#f08a2e" edge={0} opacity={fire} seed={5602} />
					<Glow x={1440} y={FLOOR - 220} r={360} color="#ff9a3a" o={0.45 * fire} />
					<Cut pts={strip([1440, FLOOR - 420], [1440, -200], 70, 70)} fill="#2e2a26" seed={5603} />
				</g>
				<P x={k(throwP, [0, 1], [900, 1440], (t) => t)} y={k(throwP, [0, 0.5, 1], [FLOOR - 220, FLOOR - 420, FLOOR - 220], (t) => t)} r={throwP * 200} s={0.7} o={1 - k(throwP, [0.85, 1], [0, 1], (t) => t)}>
					<Cut pts={rect(-110, -70, 220, 140, 1)} fill="#7a4a2a" seed={5610} />
					<Cut pts={rect(-110, -70, 220, 20, 2)} fill="#5e3820" edge={0} seed={5611} />
				</P>
				<Person x={820} y={FLOOR - LEG} look={{...LOOKS.spokes, top: '#5a5a62', topDark: '#44444a', legs: '#3a3a40'}} pose={{lean: 10, armF: [throwP > 0 && throwP < 0.4 ? 120 : 40, 20], armB: [20, 40], legF: [10, 4], legB: [-8, 2]}} face={{eye: 'open'}} seed={97} />
			</Layer>
			<P x={300} y={150} r={-3}>
				<Card w={220} h={100} seed={11}>
					<Label x={0} y={20} text={String(year)} size={60} font={TYPE} color="#7a1f1a" />
				</Card>
			</P>
		</Stage>
	);
};

// S45 — 2021: police exhume the body (West Terrace Cemetery)
export const S45: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const dig = Math.sin(f / 6);
	const cam = useCam([[0, -80, 0, 1.1], [d, 0, 20, 1.22]]);
	return (
		<Stage cam={cam}>
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill="#b8c8d0" />
			</Layer>
			<Layer depth={0.5}>
				{Array.from({length: 12}, (_, i) => (
					<Cut key={i} pts={[[-100 + i * 190, 640], [-100 + i * 190, 560], [-70 + i * 190, 540], [-40 + i * 190, 560], [-40 + i * 190, 640]]} fill="#a8a49c" seed={5700 + i} />
				))}
				{[100, 600, 1500].map((x, i) => (
					<g key={i}>
						<Cut pts={rect(x - 8, 380, 16, 260, i)} fill="#4a3a2a" seed={5720 + i} />
						<Cut pts={ngon(x, 360, 90, 70, 10, i)} fill="#5a7a4a" seed={5723 + i} />
					</g>
				))}
			</Layer>
			<Layer depth={1}>
				<Cut pts={[[-300, 680], [2300, 660], [2300, 1400], [-300, 1400]]} fill="#7a8a5a" seed={5730} />
				{/* forensic tent */}
				<Cut pts={[[700, 760], [760, 420], [1200, 400], [1280, 760]]} fill="#f2f2ee" seed={5731} />
				<Cut pts={[[760, 420], [980, 330], [1200, 400]]} fill="#e2e2dc" seed={5732} />
				<Cut pts={[[900, 760], [960, 520], [1040, 520], [1100, 760]]} fill="#3a3a36" seed={5733} />
				{/* the headstone */}
				<Cut pts={[[1400, 760], [1400, 560], [1440, 530], [1540, 530], [1580, 560], [1580, 760]]} fill="#b9b3a6" seed={5734} />
				{[0, 1, 2].map((i) => (
					<Cut key={i} pts={rect(1430, 580 + i * 30, 120 - i * 20, 6, i)} fill="#8a857a" edge={0} seed={5735 + i} />
				))}
				<Cut pts={[[1300, 780], [1640, 780], [1620, 820], [1320, 820]]} fill="#5a4030" seed={5738} />
				{[[600, 1], [1700, -1]].map(([x, fc], i) => (
					<Person key={i} x={x} y={790 - LEG} facing={fc as 1 | -1} look={{...LOOKS.spokes, top: '#2a3a5a', topDark: '#1f2c44', legs: '#2a3a5a', cap: '#2a3a5a'}} pose={{lean: 30 + dig * 6, armF: [30 + dig * 12, 40], armB: [24 + dig * 12, 50], legF: [16, 12], legB: [-6, 4]}} seed={98 + i} prop={(h) => <g><Cut pts={strip([h[0] - 20, h[1] - 60], [h[0] + 26, h[1] + 120], 8, 8)} fill="#6a5a4a" seed={5740 + i} /><Cut pts={[[h[0] + 8, h[1] + 110], [h[0] + 46, h[1] + 104], [h[0] + 52, h[1] + 150], [h[0] + 22, h[1] + 160]]} fill="#8a8f94" seed={5745 + i} /></g>} />
				))}
			</Layer>
			<P x={1650} y={160} r={-3}>
				<Card w={200} h={90} seed={4}>
					<Label x={0} y={16} text="2021" size={46} font={TYPE} color="#7a1f1a" />
				</Card>
			</P>
		</Stage>
	);
};

// S46 — July 2022: Derek Abbott and Colleen Fitzpatrick announce a name
export const S46: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const c1 = cue('S46', 'derek abbott');
	const c2 = cue('S46', 'colleen');
	const cam = useCam([[0, 0, 0, 1.05], [c1, -180, 20, 1.3], [c2, 180, 20, 1.3], [d, 0, 0, 1.15]]);
	const flash = (f % 37 < 2 && f > 10) || (f % 53 < 2 && f > 20);
	return (
		<Stage cam={cam}>
			<Layer depth={0.9}>
				<Room wall="#2f3b4c" wains="#232c39" floor="#3a3a40" />
				<Cut pts={rect(400, 140, 1120, 420, 1)} fill="#3d4d62" seed={5800} />
				{/* backdrop: abstract DNA ribbon */}
				{Array.from({length: 14}, (_, i) => {
					const x = 470 + i * 70;
					return (
						<g key={i}>
							<Cut pts={ngon(x, 350 + Math.sin(i * 0.8 + f / 20) * 110, 12, 12, 7, i)} fill="#7ab0d6" edge={1} seed={5801 + i} />
							<Cut pts={ngon(x, 350 - Math.sin(i * 0.8 + f / 20) * 110, 12, 12, 7, i + 20)} fill="#d67a7a" edge={1} seed={5820 + i} />
						</g>
					);
				})}
			</Layer>
			<Layer depth={1}>
				<Cut pts={rect(500, FLOOR - 200, 920, 30, 1)} fill="#5a4a3a" seed={5840} />
				<Cut pts={rect(520, FLOOR - 170, 880, 170, 2)} fill="#4a3a2e" seed={5841} />
				{[760, 1160].map((x, i) => (
					<g key={i}>
						<Cut pts={strip([x, FLOOR - 200], [x - 20, FLOOR - 290], 4, 4)} fill="#2a2a2a" seed={5842 + i} />
						<Cut pts={ngon(x - 22, FLOOR - 296, 10, 14, 7, i)} fill="#1a1a1a" seed={5844 + i} />
					</g>
				))}
				<Person x={780} y={FLOOR - LEG} look={LOOKS.abbott} pose={{...idle(f, 1), armF: [f > c1 && f < c2 ? 50 : 20, 50], armB: [10, 20]}} face={{talk: f > c1 && f < c2}} seed={99} />
				<Person x={1140} y={FLOOR - LEG * 0.94} s={0.94} facing={-1} look={LOOKS.colleen} pose={{...idle(f, 2), armF: [f > c2 ? 50 : 20, 50], armB: [10, 20]}} face={{talk: f > c2}} seed={100} />
			</Layer>
			<Layer depth={0} shadow={false}>
				<rect x={0} y={0} width={1920} height={1080} fill="#fff" opacity={flash ? 0.25 : 0} />
			</Layer>
			<P x={1620} y={150} r={-3}>
				<Card w={300} h={90} seed={12}>
					<Label x={0} y={16} text="JULIO 2022" size={46} font={TYPE} color="#7a1f1a" />
				</Card>
			</P>
		</Stage>
	);
};

// S47 — DNA from hairs caught in the plaster bust
export const S47: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const pull = k(f, [6, 40], [0, 1]);
	const helix = k(f, [40, 80], [0, 1]);
	const cam = useCam([[0, -100, -40, 1.6], [d, 200, 0, 1.2]]);
	return (
		<Stage cam={cam} bg="#20283a">
			<Layer depth={0.5} shadow={false}>
				<rect x={-400} y={-400} width={2800} height={1900} fill="#20283a" />
			</Layer>
			<Layer depth={1}>
				<P x={760} y={600} s={1.6}>
					<Bust />
				</P>
				{/* hair strand drawn out by tweezers */}
				<Cut pts={strip([700, 380], [700 + pull * 300, 380 - pull * 120], 3, 3)} fill="#8b6a45" edge={0} seed={5900} />
				<g opacity={helix}>
					{Array.from({length: 18}, (_, i) => {
						const x = 1050 + i * 40;
						const a = i * 0.6 + f / 10;
						return (
							<g key={i}>
								<Cut pts={strip([x, 540 + Math.sin(a) * 120], [x, 540 - Math.sin(a) * 120], 4, 4)} fill="#c9d3dc" edge={0} opacity={0.6} seed={5910 + i} />
								<Cut pts={ngon(x, 540 + Math.sin(a) * 120, 12, 12, 7, i)} fill="#7ab0d6" edge={1} seed={5930 + i} />
								<Cut pts={ngon(x, 540 - Math.sin(a) * 120, 12, 12, 7, i + 30)} fill="#d67a7a" edge={1} seed={5950 + i} />
							</g>
						);
					})}
				</g>
			</Layer>
			<Layer depth={1.2}>
				<g transform={`translate(${700 + pull * 300} ${380 - pull * 120}) rotate(-30)`}>
					<Cut pts={[[0, -6], [240, -18], [240, -10], [0, 0]]} fill="#b9c0c6" seed={5970} />
					<Cut pts={[[0, 6], [240, 18], [240, 10], [0, 0]]} fill="#a5adb3" seed={5971} />
				</g>
			</Layer>
		</Stage>
	);
};

// Family tree growth: deterministic branching graph
type Node = {x: number; y: number; px: number; py: number; depth: number};
const TREE: Node[] = (() => {
	const out: Node[] = [];
	const grow = (x: number, y: number, depth: number, spread: number, seed: number) => {
		if (depth > 6) return;
		const kids = depth < 2 ? 3 : 2;
		for (let i = 0; i < kids; i++) {
			const nx = x + (i - (kids - 1) / 2) * spread + rnd(seed, i) * spread * 0.2;
			const ny = y + 120;
			out.push({x: nx, y: ny, px: x, py: y, depth});
			grow(nx, ny, depth + 1, spread / kids, seed * 3 + i);
		}
	};
	grow(960, 100, 0, 600, 1);
	return out;
})();

// S48 — a family tree of more than 4,000 people
export const S48: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const g = k(f, [0, d - 20], [0, 7], (t) => t);
	const count = Math.round(k(f, [0, d - 20], [1, 4000]));
	const cam = useCam([[0, 0, -300, 1.8], [d, 0, 40, 1.0]]);
	return (
		<Stage cam={cam} bg="#e9e2cf">
			<Layer depth={1}>
				<rect x={-400} y={-400} width={2800} height={1900} fill="#e9e2cf" />
				<Cut pts={ngon(960, 100, 22, 22, 9, 1)} fill="#7a1f1a" seed={6000} />
				{TREE.filter((n) => n.depth < g).map((n, i) => (
					<g key={i}>
						<Cut pts={strip([n.px, n.py], [n.x, n.y], 3, 3)} fill="#8a7a62" edge={0} boil={0.4} seed={6001 + i} />
						<Cut pts={ngon(n.x, n.y, 12 - n.depth, 12 - n.depth, 7, i)} fill={n.depth % 2 ? '#4a6a8a' : '#c0622a'} edge={1.5} seed={6200 + i} />
					</g>
				))}
			</Layer>
			<P x={1650} y={150} r={-3}>
				<Card w={300} h={110} seed={13}>
					<Label x={0} y={24} text={count >= 4000 ? '+4.000' : count.toLocaleString('es-ES')} size={64} font={SANS} weight={700} color="#2a201a" />
				</Card>
			</P>
		</Stage>
	);
};

// S49 — at the end of the tree, a name: Carl "Charles" Webb
export const S49: React.FC<S> = ({d}) => {
	const f = useCurrentFrame();
	const leaf = TREE[TREE.length - 1];
	const cam = useCam([[0, 0, 40, 1.0], [40, leaf.x - 960, leaf.y - 540, 2.6], [d, leaf.x - 960, leaf.y - 560, 2.8]]);
	const show = k(f, [36, 56], [0, 1]);
	return (
		<Stage cam={cam} bg="#e9e2cf">
			<Layer depth={1}>
				<rect x={-400} y={-400} width={2800} height={1900} fill="#e9e2cf" />
				{TREE.map((n, i) => (
					<g key={i}>
						<Cut pts={strip([n.px, n.py], [n.x, n.y], 3, 3)} fill="#8a7a62" edge={0} boil={0.4} seed={6001 + i} />
						<Cut pts={ngon(n.x, n.y, 12 - n.depth, 12 - n.depth, 7, i)} fill={i === TREE.length - 1 ? '#e8c23a' : n.depth % 2 ? '#4a6a8a' : '#c0622a'} edge={1.5} seed={6200 + i} />
					</g>
				))}
				<P x={leaf.x} y={leaf.y - 70} s={show * 0.42} r={-2}>
					<Portrait look={LOOKS.webb} seed={101} />
					<P x={0} y={170}>
						<Card w={420} h={70} seed={2}>
							<Label x={0} y={14} text="Carl «Charles» Webb" size={36} font={SERIF} color="#2a201a" />
						</Card>
					</P>
				</P>
			</Layer>
		</Stage>
	);
};

