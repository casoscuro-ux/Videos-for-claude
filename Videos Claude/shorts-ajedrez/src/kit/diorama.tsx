// 2.5D diorama grammar in paper (no 3D): tilt-shift (blurred far and near layers, a sharp band), practical lights with bloom,
// pieces that rise like a pop-up book, an RPG dialogue box with typed text, chapter cards, a night town whose windows light one by one.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cut, H, Label, Layer, Pt, Stage, W, ngon, rect, rnd} from './paper';
import {ObjDefs, Obj, Passes, Vignette} from './obj';
import {Halo} from './light';
import {tone, nz} from './toon';
import {SANS, SERIF} from './fonts';

type Cam = {x: number; y: number; z: number};
const cl = (v: number) => Math.max(0, Math.min(1, v));

// Tilt-shift world: sky and far layers blurred (far side of the band), foreground blurred harder (near side), the action plane sharp.
// fog: one colour per set laid over the far layer, so a cut to a new place reads at once.
export const TiltWorld: React.FC<{
	id: string;
	cam: Cam;
	bg: string;
	sky?: React.ReactNode;
	far?: React.ReactNode;
	farDepth?: number;
	under?: React.ReactNode;
	fg?: React.ReactNode;
	fgDepth?: number;
	light?: React.ReactNode;
	over?: React.ReactNode;
	fog?: string;
	fogO?: number;
	blurFar?: number;
	blurFg?: number;
	vig?: number;
	children?: React.ReactNode;
}> = ({id, cam, bg, sky, far, farDepth = 0.55, under, fg, fgDepth = 1.3, light, over, fog, fogO = 0.3, blurFar = 4, blurFg = 9, vig = 0.6, children}) => (
	<Stage cam={cam} bg={bg}>
		<ObjDefs />
		<defs>
			<filter id={`${id}bf`} x="-20%" y="-20%" width="140%" height="140%">
				<feGaussianBlur stdDeviation={blurFar} />
			</filter>
			<filter id={`${id}bs`} x="-20%" y="-20%" width="140%" height="140%">
				<feGaussianBlur stdDeviation={blurFar * 1.8} />
			</filter>
			<filter id={`${id}bn`} x="-20%" y="-20%" width="140%" height="140%">
				<feGaussianBlur stdDeviation={blurFg} />
			</filter>
		</defs>
		{sky && (
			<Layer depth={0.15} shadow={false}>
				<g filter={`url(#${id}bs)`}>{sky}</g>
			</Layer>
		)}
		{far && (
			<Layer depth={farDepth} shadow={false}>
				<g filter={`url(#${id}bf)`}>
					<Passes>{far}</Passes>
					{fog && <rect x={-2000} y={-2000} width={5000} height={6000} fill={fog} opacity={fogO} />}
				</g>
			</Layer>
		)}
		<Layer depth={1} shadow={false}>
			<Passes under={under}>{children}</Passes>
		</Layer>
		{light && (
			<Layer depth={1} shadow={false}>
				{light}
			</Layer>
		)}
		{fg && (
			<Layer depth={fgDepth} shadow={false}>
				<g filter={`url(#${id}bn)`}>
					<Passes>{fg}</Passes>
				</g>
			</Layer>
		)}
		{over}
		<Vignette o={vig} />
	</Stage>
);

// Pop-up book piece: folds up from its base line (y) with a little overshoot, like card stock standing up when the page opens.
export const Rise: React.FC<{at: number; y: number; x?: number; len?: number; children: React.ReactNode}> = ({at, y, x = 540, len = 14, children}) => {
	const f = useCurrentFrame();
	const t = cl((f - at) / len);
	if (t <= 0) return null;
	const p = 1 - (1 - t) ** 3 * Math.cos(t * Math.PI * 1.4);
	const sk = (1 - t) * 18;
	return <g transform={`translate(${x} ${y}) skewX(${sk}) scale(1 ${Math.max(0.02, p)}) translate(${-x} ${-y})`}>{children}</g>;
};

// Typed text over [a, b] frames, with a caret while typing
const typed = (text: string, f: number, a: number, b: number) => {
	const n = Math.floor(cl((f - a) / Math.max(1, b - a)) * text.length);
	return text.slice(0, n);
};

// RPG dialogue box in screen space: dark plate, thin gold border, corner diamonds, name plate on the top edge, typed italic serif.
export const DialogBox: React.FC<{name: string; text: string; a: number; b: number; y?: number; out?: number; size?: number; lines?: number}> = ({name, text, a, b, y = 1180, out = 1e9, size = 46, lines = 2}) => {
	const f = useCurrentFrame();
	const pIn = cl((f - (a - 8)) / 8);
	const pOut = cl((f - out) / 6);
	const p = pIn * (1 - pOut);
	if (p <= 0) return null;
	const w = 940;
	const h = 120 + lines * size * 1.25;
	const x = (W - w) / 2;
	const shown = typed(text, f, a, b);
	// wrap by words into `lines` lines of ~equal length
	const words = shown.split(' ');
	const full = text.split(' ');
	const per = Math.ceil(full.length / lines);
	const rows = Array.from({length: lines}, (_, i) => words.slice(i * per, (i + 1) * per).join(' '));
	const caret = f < b + 30 && Math.floor(f / 8) % 2 === 0;
	const gold = '#e8c36a';
	const dia = (cx: number, cy: number) => <polygon points={`${cx},${cy - 12} ${cx + 12},${cy} ${cx},${cy + 12} ${cx - 12},${cy}`} fill={gold} />;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={W} height={H}>
				<g opacity={p} transform={`translate(0 ${(1 - pIn) * 30})`}>
					<rect x={x} y={y} width={w} height={h} rx={10} fill="#120c2e" opacity={0.86} />
					<rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={6} fill="none" stroke={gold} strokeWidth={3} />
					{dia(x + 10, y + 10)}
					{dia(x + w - 10, y + 10)}
					{dia(x + 10, y + h - 10)}
					{dia(x + w - 10, y + h - 10)}
					<g transform={`translate(${x + 60} ${y - 34})`}>
						<rect x={0} y={0} width={name.length * 26 + 60} height={62} rx={6} fill="#2a1f5a" stroke={gold} strokeWidth={3} />
						<text x={30} y={43} fontFamily={SERIF} fontSize={32} fill={gold} letterSpacing={4}>
							{name}
						</text>
					</g>
					{rows.map((r, i) => (
						<text key={i} x={x + 60} y={y + 92 + i * size * 1.25} fontFamily={SERIF} fontStyle="italic" fontSize={size} fill="#fbf2dc">
							{r}
							{caret && i === Math.min(lines - 1, Math.floor(Math.max(0, words.length - 1) / per)) ? '▍' : ''}
						</text>
					))}
				</g>
			</svg>
		</AbsoluteFill>
	);
};

// Chapter card: inscriptional serif caps on a dark plate with gold rules, top of frame
export const Chapter: React.FC<{text: string; at: number; out?: number; y?: number}> = ({text, at, out = 1e9, y = 250}) => {
	const f = useCurrentFrame();
	const p = cl((f - at) / 10) * (1 - cl((f - out) / 8));
	if (p <= 0) return null;
	const w = text.length * 40 + 160;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={W} height={H}>
				<g opacity={p} transform={`translate(540 ${y}) scale(${0.9 + 0.1 * p}) translate(-540 ${-y})`}>
					<rect x={540 - w / 2} y={y - 60} width={w} height={110} fill="#120c2e" opacity={0.78} />
					<rect x={540 - w / 2 + 14} y={y - 46} width={w - 28} height={2} fill="#e8c36a" />
					<rect x={540 - w / 2 + 14} y={y + 34} width={w - 28} height={2} fill="#e8c36a" />
					<text x={540} y={y + 18} textAnchor="middle" fontFamily={SERIF} fontSize={52} fill="#f6dc96" letterSpacing={10}>
						{text}
					</text>
				</g>
			</svg>
		</AbsoluteFill>
	);
};

// Counter that rolls from a to b over frames [f0, f1]
export const Count: React.FC<{x: number; y: number; from: number; to: number; f0: number; f1: number; size?: number; sub?: string; c?: string; plus?: boolean; p?: number}> = ({x, y, from, to, f0, f1, size = 110, sub, c = '#f6b72e', plus, p = 1}) => {
	const f = useCurrentFrame();
	if (p <= 0.01) return null;
	const t = cl((f - f0) / Math.max(1, f1 - f0));
	const e = 1 - (1 - t) ** 3;
	const n = Math.round(from + (to - from) * e);
	const s = (plus ? '+' : '') + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
	const w = Math.max(420, s.length * size * 0.52 + 80);
	return (
		<Obj r={7}>
			<g transform={`translate(${x} ${y}) scale(${p}) rotate(-2)`}>
				<Cut pts={rect(-w / 2, -size * 0.8, w, size * (sub ? 1.75 : 1.3), 3)} fill="#fff4dc" />
				<Cut pts={rect(-w / 2, -size * 0.8, 26, size * (sub ? 1.75 : 1.3), 4)} fill={c} />
				<Label x={14} y={size * 0.28} text={s} size={size} font={SANS} weight={700} color="#1f1740" />
				{sub && <Label x={14} y={size * 0.28 + size * 0.62} text={sub} size={size * 0.36} font={SANS} weight={700} color="#6a5aa8" spacing={3} />}
			</g>
		</Obj>
	);
};

// ———— Night town seen from high three-quarter: rows of paper houses receding up the frame; windows light one by one ————
// lit 0..1 = share of windows on; hero = the house in the middle (red roof, always lit); snow
type House = {x: number; y: number; s: number; w: number; h: number; c: string; roof: string; win: Pt[]; seed: number};
const HOUSE_C = ['#3a4a8a', '#4a3a7a', '#2f5a7a', '#5a4a8a', '#3a5a6a', '#4a4a6a'];
const ROOF_C = ['#24285a', '#2e2050', '#1e3650', '#3a2a5a'];
export const HOUSES: House[] = (() => {
	const out: House[] = [];
	for (let r = 0; r < 7; r++) {
		const s = 0.42 + r * 0.11; // rows nearer the bottom are bigger
		const y = 640 + r * r * 13 + r * 120;
		const n = 9 - Math.floor(r / 2);
		for (let i = 0; i < n; i++) {
			const seed = r * 20 + i;
			const w = (150 + Math.abs(rnd(seed, 1)) * 70) * s;
			const h = (150 + Math.abs(rnd(seed, 2)) * 120) * s;
			const x = -260 + (i + 0.5 + rnd(seed, 3) * 0.2 + (r % 2) * 0.5) * (1600 / n);
			const win: Pt[] = [];
			const cols = Math.max(1, Math.floor(w / (46 * s)));
			const rows = Math.max(1, Math.floor((h - 30 * s) / (60 * s)));
			for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) win.push([x - w / 2 + (a + 0.5) * (w / cols) - 9 * s, y - h + 26 * s + b * 60 * s]);
			out.push({x, y, s, w, h, c: HOUSE_C[seed % HOUSE_C.length], roof: ROOF_C[seed % ROOF_C.length], win, seed});
		}
	}
	return out;
})();
export const HERO = HOUSES.findIndex((h) => h.y > 1150 && Math.abs(h.x - 540) < 120);
// window order: deterministic shuffle, hero first
const ORDER = (() => {
	const ids: [number, number, number][] = [];
	HOUSES.forEach((h, i) => h.win.forEach((_, j) => ids.push([i, j, i === HERO ? -2 : rnd(i, j, 7)])));
	ids.sort((a, b) => a[2] - b[2]);
	const m = new Map<string, number>();
	ids.forEach(([i, j], n) => m.set(`${i}_${j}`, n / ids.length));
	return m;
})();

export const Town: React.FC<{lit: number; snow?: boolean; heroGlow?: number; flash?: number}> = ({lit, snow, heroGlow = 1}) => {
	const f = useCurrentFrame();
	return (
		<>
			{/* ground plane of the diorama */}
			<Cut pts={[[-500, 560], [1580, 560], [1900, 2300], [-820, 2300]]} fill={snow ? '#c8d4f0' : '#2a3a5a'} edge={0} />
			{Array.from({length: 7}, (_, r) => (
				<Cut key={r} pts={rect(-600, 640 + r * r * 13 + r * 120 + 6, 2300, 14 + r * 3, r)} fill={snow ? '#aab6de' : '#24305a'} edge={0} />
			))}
			{HOUSES.map((h, i) => {
				const hero = i === HERO;
				return (
					<Obj key={i} r={h.s > 0.7 ? 5 : 3}>
						<Cut pts={rect(h.x - h.w / 2, h.y - h.h, h.w, h.h, h.seed)} fill={hero ? '#5a5a9a' : h.c} />
						<Cut pts={[[h.x - h.w / 2 - 12 * h.s, h.y - h.h + 4], [h.x, h.y - h.h - 70 * h.s], [h.x + h.w / 2 + 12 * h.s, h.y - h.h + 4]]} fill={hero ? '#e8543a' : h.roof} seed={h.seed + 3} />
						{snow && <Cut pts={[[h.x - h.w / 2 - 6 * h.s, h.y - h.h - 4], [h.x, h.y - h.h - 74 * h.s], [h.x + h.w / 2 + 6 * h.s, h.y - h.h - 4], [h.x, h.y - h.h - 52 * h.s]]} fill="#f4f6ff" seed={h.seed + 4} edge={0} />}
						{h.win.map(([wx, wy], j) => {
							const on = hero ? heroGlow > 0 : (ORDER.get(`${i}_${j}`) ?? 1) < lit;
							const fl = on ? 0.85 + 0.15 * nz(f / 9, i * 7 + j) : 0;
							return <rect key={j} x={wx} y={wy} width={18 * h.s} height={26 * h.s} fill={on ? `rgba(255,${200 + 30 * fl},${90 + 40 * fl},1)` : '#1a1f48'} />;
						})}
					</Obj>
				);
			})}
			{/* bloom on lit windows: one halo per lit house, scaled with how many windows are on */}
			{HOUSES.map((h, i) => {
				const n = h.win.filter((_, j) => (i === HERO ? heroGlow > 0 : (ORDER.get(`${i}_${j}`) ?? 1) < lit)).length;
				if (!n) return null;
				return <Halo key={i} x={h.x} y={h.y - h.h / 2} r={(70 + 30 * n) * h.s * (i === HERO ? 1.6 * heroGlow : 1)} c="#ffb84a" o={Math.min(0.55, 0.12 + n * 0.06)} />;
			})}
			{snow && <Snow />}
		</>
	);
};

export const Snow: React.FC<{n?: number; seed?: number}> = ({n = 90, seed = 0}) => {
	const f = useCurrentFrame();
	return (
		<>
			{Array.from({length: n}, (_, i) => {
				const sp = 1.2 + Math.abs(rnd(seed, i, 1)) * 2;
				const x = -200 + ((Math.abs(rnd(seed, i, 2)) * 1500 + Math.sin(f / 30 + i) * 30) % 1500);
				const y = -200 + ((Math.abs(rnd(seed, i, 3)) * 2400 + f * sp) % 2400);
				return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill="#ffffff" opacity={0.85} />;
			})}
		</>
	);
};

// Spain (mainland + Mallorca), from lon/lat to a paper outline; k = px per degree
const SPAIN: [number, number][] = [
	[-9.3, 43.0], [-8.2, 43.7], [-5.8, 43.6], [-3.8, 43.5], [-1.8, 43.4], [-0.6, 42.8], [1.4, 42.6], [3.2, 42.4], [3.0, 41.8], [2.1, 41.3], [0.9, 41.0], [0.2, 40.2], [-0.3, 39.5],
	[0.2, 38.8], [-0.5, 38.3], [-0.8, 37.6], [-1.9, 36.9], [-2.9, 36.7], [-4.4, 36.7], [-5.6, 36.0], [-6.3, 36.5], [-7.4, 37.2], [-7.5, 37.6], [-7.0, 38.2], [-7.3, 39.0], [-7.0, 39.7],
	[-6.9, 40.3], [-6.8, 41.0], [-6.2, 41.6], [-7.0, 41.9], [-8.2, 42.0], [-8.9, 42.6],
];
const MALLORCA: [number, number][] = [[2.35, 39.55], [2.7, 39.95], [3.2, 39.9], [3.45, 39.65], [3.1, 39.3], [2.6, 39.4]];
export const spainPts = (cx: number, cy: number, k: number, set = SPAIN): Pt[] => set.map(([lo, la]) => [cx + (lo + 2.8) * k, cy + (40.2 - la) * k * 1.25]);
export const SpainMap: React.FC<{cx: number; cy: number; k: number; c?: string}> = ({cx, cy, k, c = '#f2c46a'}) => (
	<Obj r={6}>
		<Cut pts={spainPts(cx, cy, k)} fill={c} seed={5} />
		<Cut pts={spainPts(cx, cy, k, MALLORCA)} fill={c} seed={6} />
		{/* relief: a darker plateau and the Pyrenees */}
		<Cut pts={spainPts(cx, cy, k, [[-6, 41.6], [-3, 41.8], [-1.6, 41.0], [-2.2, 39.0], [-4.5, 38.4], [-6.2, 39.2]])} fill={tone(c, 0.9)} seed={7} edge={0} />
		<Cut pts={spainPts(cx, cy, k, [[-1.6, 43.1], [0.5, 42.9], [2.6, 42.6], [1.8, 42.3], [-0.6, 42.4]])} fill={tone(c, 0.8)} seed={8} edge={0} />
	</Obj>
);

// Open book on a table (pop-up book reference): two cream pages with a gutter shadow, seen from above
export const OpenBook: React.FC<{cx?: number; cy?: number; w?: number; h?: number}> = ({cx = 540, cy = 1060, w = 1000, h = 1180}) => (
	<>
		<Cut pts={rect(cx - w / 2 - 26, cy - h / 2 - 20, w + 52, h + 46, 2)} fill="#8a2a3a" edge={0} />
		<Cut pts={[[cx - w / 2, cy - h / 2], [cx - 6, cy - h / 2 + 18], [cx - 6, cy + h / 2 + 10], [cx - w / 2, cy + h / 2]]} fill="#fbf1da" edge={0} />
		<Cut pts={[[cx + 6, cy - h / 2 + 18], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx + 6, cy + h / 2 + 10]]} fill="#f7ead0" edge={0} />
		<rect x={cx - 40} y={cy - h / 2} width={80} height={h + 10} fill="#c8a880" opacity={0.35} />
	</>
);

// Generic play-button card (a video), thumbnail drawn by children in 0..w,0..h
export const VideoCard: React.FC<{x: number; y: number; w: number; s?: number; rot?: number; children?: React.ReactNode; seed?: number}> = ({x, y, w, s = 1, rot = 0, children, seed = 0}) => {
	const h = w * 0.5625;
	return (
		<Obj r={5}>
			<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
				<Cut pts={rect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, seed)} fill="#fff4dc" />
				<svg x={-w / 2} y={-h / 2} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
					<rect width={w} height={h} fill="#2a3a7a" />
					{children}
				</svg>
				<Cut pts={ngon(0, 0, w * 0.11, w * 0.08, 10, seed)} fill="#e8303a" edge={0} />
				<polygon points={`${-w * 0.03},${-w * 0.045} ${w * 0.05},0 ${-w * 0.03},${w * 0.045}`} fill="#fff" />
			</g>
		</Obj>
	);
};

// Paper skull sticker (the 💀 of the memes)
export const Skull: React.FC<{x: number; y: number; s?: number; rot?: number; seed?: number}> = ({x, y, s = 1, rot = 0, seed = 0}) => (
	<Obj r={5}>
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<Cut pts={ngon(0, -10, 62, 56, 12, seed)} fill="#f4f0e6" />
			<Cut pts={rect(-34, 30, 68, 36, seed + 1)} fill="#f4f0e6" />
			<Cut pts={ngon(-24, -6, 17, 19, 8, seed + 2)} fill="#1f1740" edge={0} />
			<Cut pts={ngon(24, -6, 17, 19, 8, seed + 3)} fill="#1f1740" edge={0} />
			<Cut pts={[[-6, 20], [0, 8], [6, 20]]} fill="#1f1740" edge={0} />
			{[-18, -6, 6, 18].map((dx) => (
				<rect key={dx} x={dx - 2} y={44} width={4} height={22} fill="#1f1740" />
			))}
		</g>
	</Obj>
);

// Tilt-shift inside one plane: a blurred copy underneath, the sharp copy shown only in a feathered band (y0..y1 fade in, y2..y3 fade out).
export const TiltBand: React.FC<{id: string; y0: number; y1: number; y2: number; y3: number; blur?: number; children: React.ReactNode}> = ({id, y0, y1, y2, y3, blur = 5, children}) => {
	const span = y3 - y0;
	return (
		<>
			<defs>
				<filter id={`${id}tb`} x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation={blur} />
				</filter>
				<linearGradient id={`${id}tg`} gradientUnits="userSpaceOnUse" x1={0} y1={y0} x2={0} y2={y3}>
					<stop offset={0} stopColor="#fff" stopOpacity={0} />
					<stop offset={(y1 - y0) / span} stopColor="#fff" stopOpacity={1} />
					<stop offset={(y2 - y0) / span} stopColor="#fff" stopOpacity={1} />
					<stop offset={1} stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<mask id={`${id}tm`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={7000} height={8000}>
					<rect x={-3000} y={-3000} width={7000} height={8000} fill={`url(#${id}tg)`} />
				</mask>
			</defs>
			<g filter={`url(#${id}tb)`}>{children}</g>
			<g mask={`url(#${id}tm)`}>{children}</g>
		</>
	);
};
