import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip} from './paper';
import {Obj} from './obj';
import {Halo, Light} from './light';
import {nz, tone} from './toon';
import {CityWindow, Curtain, Frame, PAL, Plant, Shelf} from './world';
import {Pendant} from './sets2';
import {Piece} from './chess';
import {SANS} from './fonts';
import {CAT, CatHead} from './cat';

// ---------- Den: the game room at night (wall, window, shelf, framed knight, wood table with a pendant lamp) ----------
export const DEN_TABLE: Pt[] = [[-60, 1470], [1140, 1470], [990, 720], [90, 720]];
export const DenUnder: React.FC<{wall?: string; table?: boolean; floor?: number}> = ({wall = '#5a3a9a', table = true, floor = 1760}) => (
	<>
		<rect x={-900} y={-1200} width={2900} height={floor + 1200} fill={wall} />
		{Array.from({length: 24}, (_, i) => (
			<rect key={i} x={-900 + i * 120} y={-1200} width={44} height={floor + 1200} fill={tone(wall, 1.08)} />
		))}
		<rect x={-900} y={floor - 420} width={2900} height={420} fill={tone(wall, 0.78)} />
		<rect x={-900} y={floor - 430} width={2900} height={18} fill={tone(wall, 1.25)} />
		<rect x={-900} y={floor} width={2900} height={900} fill="#7a3f24" />
		{Array.from({length: 18}, (_, i) => (
			<rect key={i} x={-900 + i * 170} y={floor} width={8} height={900} fill="#6a361e" />
		))}
		{table && <DenTable />}
	</>
);
// Wooden table top in perspective (drawn as an object so a seated player can sit behind it)
export const DenTable: React.FC = () => (
	<>
		<Cut pts={[[-20, 1514], [30, 1514], [30, 1920], [-20, 1920]]} fill="#6a3a1c" boil={0.3} />
		<Cut pts={[[1050, 1514], [1100, 1514], [1100, 1920], [1050, 1920]]} fill="#6a3a1c" boil={0.3} seed={2} />
		<Cut pts={DEN_TABLE} fill="#b8662f" boil={0.3} seed={3} />
		<Cut pts={[[90, 720], [990, 720], [1000, 740], [80, 740]]} fill="#d07c3c" boil={0.3} seed={4} />
		<Cut pts={[[-60, 1470], [1140, 1470], [1140, 1514], [-60, 1514]]} fill="#8a4a22" boil={0.3} seed={5} />
	</>
);
// Chair back seen from the front, behind a seated player (hip y)
export const ChairBack: React.FC<{x: number; hip: number; c?: string; w?: number}> = ({x, hip, c = '#8a3a2a', w = 300}) => (
	<Obj r={5}>
		<Cut pts={[[x - w / 2, hip - 420], [x + w / 2, hip - 420], [x + w / 2 - 10, hip], [x - w / 2 + 10, hip]]} fill={c} seed={70} />
		<Cut pts={[[x - w / 2 + 24, hip - 396], [x + w / 2 - 24, hip - 396], [x + w / 2 - 34, hip - 300], [x - w / 2 + 34, hip - 300]]} fill={tone(c, 1.25)} seed={71} />
	</Obj>
);
export const DenProps: React.FC<{seed?: number}> = ({seed = 0}) => (
	<>
		<CityWindow x={-40} y={60} w={330} h={420} night seed={seed + 1} />
		<Shelf x={700} y={380} w={330} seed={seed + 2} />
		<Frame x={760} y={70} w={180} h={220} c={PAL.gold} seed={seed + 3}>
			<Piece kind="N" x={850} y={260} h={150} white seed={9} />
		</Frame>
		<Plant x={1010} y={720} s={0.9} seed={seed + 4} />
	</>
);
export const denLights = (f: number, extra: Light[] = []): Light[] => [
	{k: 'cone', x: 540 + nz(f / 50, 0) * 6, y: 160, dir: nz(f / 50, 0) * 1.2, spread: 62, len: 1500, c: '#ffe2a0', dust: true},
	{k: 'pt', x: 120, y: 260, r: 320, c: '#9ab8ff', p: 0.5},
	...extra,
];
export const DenLamp: React.FC = () => <Pendant x={540} y={100} c={PAL.gold} />;

// ---------- Stage: curtains, wooden floor, spot cans ----------
export const StageUnder: React.FC<{floor?: number; back?: string}> = ({floor = 1500, back = '#1d2a6a'}) => (
	<>
		<rect x={-900} y={-1200} width={2900} height={floor + 1200} fill={back} />
		{Array.from({length: 26}, (_, i) => (
			<rect key={i} x={-900 + i * 120} y={-1200} width={54} height={floor + 1200} fill={tone(back, 1.12)} />
		))}
		<rect x={-900} y={floor} width={2900} height={900} fill="#7a3f24" />
		{Array.from({length: 22}, (_, i) => (
			<rect key={i} x={-900 + i * 140} y={floor} width={70} height={900} fill="#86482a" />
		))}
		<rect x={-900} y={floor} width={2900} height={16} fill="#b0643a" />
	</>
);
export const StageCurtains: React.FC = () => (
	<>
		{[-170, 1250].map((cx, i) => (
			<Curtain key={i} x={cx - 240} y={-1200} w={480} h={2700} c="#a82a3e" seed={i * 7} />
		))}
		<Cut pts={rect(-400, -20, 1880, 120, 3)} fill="#8a1f32" />
		{Array.from({length: 12}, (_, i) => (
			<Cut key={i} pts={[[-400 + i * 160, 100], [-240 + i * 160, 100], [-320 + i * 160, 150]]} fill="#8a1f32" seed={i} />
		))}
	</>
);

// ---------- streamer room: desk wall, LED strip, shelf ----------
export const StreamUnder: React.FC<{wall?: string; floor?: number; led?: string}> = ({wall = '#24305e', floor = 1640, led = '#c040ff'}) => {
	const f = useCurrentFrame();
	return (
		<>
			<rect x={-900} y={-1200} width={2900} height={floor + 1200} fill={wall} />
			{Array.from({length: 30}, (_, i) => (
				<rect key={i} x={-900 + i * 100} y={-1200} width={6} height={floor + 1200} fill={tone(wall, 1.18)} />
			))}
			<rect x={-900} y={260} width={2900} height={10} fill={led} opacity={0.75 + nz(f / 12, 2) * 0.2} />
			<rect x={-900} y={floor} width={2900} height={900} fill="#3a2a4a" />
			{Array.from({length: 20}, (_, i) => (
				<rect key={i} x={-900 + i * 150} y={floor} width={6} height={900} fill="#2a1e38" />
			))}
		</>
	);
};

// Big monitor seen from the front; children drawn in screen space (0..w, 0..h)
export const BigScreen: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; glow?: string}> = ({x, y, w, h, children, glow = '#8ab4ff'}) => (
	<>
		<Obj r={6}>
			<Cut pts={rect(x - 60, y + h + 70, 120, 18, 1)} fill="#2a2440" />
			<Cut pts={strip([x, y + h + 10], [x, y + h + 72], 26, 30)} fill="#3a3456" />
			<Cut pts={rect(x - w / 2 - 16, y - 16, w + 32, h + 32, 2)} fill="#1c1830" />
			<rect x={x - w / 2} y={y} width={w} height={h} fill="#101a40" />
			<svg x={x - w / 2} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
				{children}
			</svg>
		</Obj>
		<Halo x={x} y={y + h / 2} r={w * 0.7} c={glow} o={0.25} />
	</>
);

// Flat mini board for screens / icons
export const MiniBoard: React.FC<{x: number; y: number; w: number; light?: string; dark?: string; pieces?: {k: 'K' | 'Q' | 'R' | 'B' | 'N' | 'P'; c: number; r: number; w: boolean}[]}> = ({x, y, w, light = '#efe0c0', dark = '#7a9a5a', pieces = []}) => {
	const s = w / 8;
	return (
		<g>
			<rect x={x} y={y} width={w} height={w} fill={light} />
			{Array.from({length: 64}, (_, i) => {
				const c = i % 8;
				const r = Math.floor(i / 8);
				return (c + r) % 2 ? <rect key={i} x={x + c * s} y={y + r * s} width={s} height={s} fill={dark} /> : null;
			})}
			{pieces.map((p, i) => (
				<Piece key={i} kind={p.k} x={x + (p.c + 0.5) * s} y={y + (7 - p.r + 0.9) * s} h={s * 0.95} white={p.w} seed={i} />
			))}
		</g>
	);
};

// Cat avatar disc (for screens, chat, profile)
export const CatAvatar: React.FC<{x: number; y: number; s?: number; mood?: 'cute' | 'smug' | 'happy' | 'shock' | 'sad'; ring?: string}> = ({x, y, s = 1, mood = 'cute', ring = PAL.gold}) => {
	const id = `av${Math.round(x)}${Math.round(y)}`;
	return (
		<g>
			<defs>
				<clipPath id={id}>
					<circle cx={x} cy={y} r={92 * s} />
				</clipPath>
			</defs>
			<circle cx={x} cy={y} r={100 * s} fill={ring} />
			<circle cx={x} cy={y} r={92 * s} fill="#3a2f6a" />
			<g clipPath={`url(#${id})`}>
				<g transform={`translate(${x} ${y + 36 * s}) scale(${0.62 * s})`}>
					<CatHead mood={mood} seed={3} />
				</g>
			</g>
		</g>
	);
};

// Cat paw reaching in from a screen edge: from (shoulder, off-screen) to the paw tip
export const CatPaw: React.FC<{from: Pt; to: Pt; w?: number}> = ({from, to, w = 70}) => {
	const dx = to[0] - from[0];
	const dy = to[1] - from[1];
	const L = Math.hypot(dx, dy) || 1;
	const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
	return (
		<Obj r={7}>
			<g transform={`translate(${from[0]} ${from[1]}) rotate(${ang})`}>
				<Cut pts={[[-40, -w / 2], [L - 30, -w * 0.45], [L - 30, w * 0.45], [-40, w / 2]]} fill={CAT.fur} />
				{Array.from({length: Math.max(1, Math.floor(L / 110))}, (_, i) => (
					<Cut key={i} pts={[[40 + i * 110, -w / 2], [70 + i * 110, -w / 2], [56 + i * 110, w * 0.2], [30 + i * 110, w * 0.25]]} fill={CAT.orange} seed={i + 3} />
				))}
				<Cut pts={ngon(L - 10, 0, w * 0.62, w * 0.58, 12, 4)} fill={CAT.white} />
				{[-1, 0, 1].map((t) => (
					<Cut key={t} pts={strip([L + 6, t * w * 0.26], [L + w * 0.42, t * w * 0.3], 2, 2)} fill={CAT.furD} seed={t + 9} />
				))}
				<Cut pts={ngon(L - 4, 0, w * 0.2, w * 0.17, 8, 5)} fill={CAT.pink} />
			</g>
		</Obj>
	);
};

// Smartphone held upright; children in screen space (0..300, 0..560)
export const Phone: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode}> = ({x, y, s = 1, rot = 0, children}) => (
	<Obj r={7}>
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<Cut pts={rect(-170, -310, 340, 620, 1, 3)} fill="#1c1830" />
			<rect x={-150} y={-280} width={300} height={560} fill="#f4efe6" />
			<svg x={-150} y={-280} width={300} height={560} viewBox="0 0 300 560">
				{children}
			</svg>
			<Cut pts={rect(-40, -300, 80, 12, 2)} fill="#3a3456" />
		</g>
	</Obj>
);

// Paper fireworks: bursts with their own timing
export const Fireworks: React.FC<{x0: number; x1: number; y0: number; y1: number; n?: number; seed?: number}> = ({x0, x1, y0, y1, n = 5, seed = 0}) => {
	const f = useCurrentFrame();
	const cols = [PAL.gold, '#ff6a8a', '#7ad0ff', '#9af07a', '#ffffff'];
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const per = 40 + Math.abs(rnd(seed, i)) * 30;
				const t = ((f + Math.abs(rnd(seed, i, 2)) * per) % per) / per;
				const cx = x0 + Math.abs(rnd(seed, i, 3)) * (x1 - x0);
				const cy = y0 + Math.abs(rnd(seed, i, 4)) * (y1 - y0);
				const c = cols[i % cols.length];
				const rr = 20 + t * 110;
				return (
					<g key={i} opacity={t < 0.75 ? 1 : (1 - t) * 4}>
						{Array.from({length: 10}, (_, j) => {
							const a = (j / 10) * Math.PI * 2;
							return <Cut key={j} pts={strip([cx + Math.cos(a) * rr * 0.55, cy + Math.sin(a) * rr * 0.55], [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], 4, 1)} fill={c} edge={0} boil={0.5} seed={i * 10 + j} />;
						})}
					</g>
				);
			})}
		</>
	);
};

// A number that counts up between frames a..b, formatted with thousands dots
export const fmtN = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// Big label card with text, popped in with scale p (0..1)
export const Card: React.FC<{x: number; y: number; text: string; w: number; h: number; p?: number; c?: string; ink?: string; size?: number; rot?: number; sub?: string}> = ({x, y, text, w, h, p = 1, c = PAL.cream, ink = PAL.ink, size = 80, rot = 0, sub}) => {
	if (p <= 0.01) return null;
	return (
		<Obj r={7}>
			<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`}>
				<Cut pts={rect(-w / 2, -h / 2, w, h, 3)} fill={c} />
				<Cut pts={rect(-w / 2, h / 2 - 14, w, 14, 4)} fill={tone(c, 0.82)} />
				<Label x={0} y={(sub ? -10 : 0) + size * 0.36} text={text} size={size} font={SANS} weight={700} color={ink} />
				{sub && <Label x={0} y={size * 0.36 + 40} text={sub} size={size * 0.38} font={SANS} weight={700} color={tone(ink, 1.6)} />}
			</g>
		</Obj>
	);
};
