import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';

export type Pt = [number, number];
export const W = 1080;
export const H = 1920;
export const EDGE = '#f7f1e3'; // white paper edge around every cut piece

// Deterministic hash in [-1, 1]
export const rnd = (a: number, b = 0, c = 0) => {
	const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
	return (s - Math.floor(s)) * 2 - 1;
};

// "Boiling": 3 hand-drawn poses looped at ~7.5 fps, small amplitude.
export const useBoil = () => Math.floor(useCurrentFrame() / 4) % 3;

const fmt = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

type CutProps = {
	pts: Pt[];
	fill: string;
	edge?: number; // visible white outline width, 0 = none
	seed?: number;
	boil?: number; // jitter amplitude in px
	opacity?: number;
	edgeColor?: string;
};

// One paper piece: irregular polygon, white edge drawn under the fill, boiling vertices.
export const Cut: React.FC<CutProps> = ({pts, fill, edge = 0, seed = 1, boil = 1.1, opacity, edgeColor = EDGE}) => {
	const b = useBoil();
	const p = pts.map(([x, y], i) => [x + rnd(seed, i, b) * boil, y + rnd(seed + 7, i, b) * boil] as Pt);
	return (
		<polygon
			points={fmt(p)}
			fill={fill}
			stroke={edge ? edgeColor : 'none'}
			strokeWidth={edge * 2}
			strokeLinejoin="miter"
			paintOrder="stroke"
			opacity={opacity}
		/>
	);
};

// Static irregularity: no perfect geometry.
export const irr = (pts: Pt[], seed: number, amt = 3): Pt[] =>
	pts.map(([x, y], i) => [x + rnd(seed, i, 99) * amt, y + rnd(seed, i, 98) * amt]);

export const rect = (x: number, y: number, w: number, h: number, seed = 0, amt = 2.5): Pt[] =>
	irr(
		[
			[x, y],
			[x + w, y],
			[x + w, y + h],
			[x, y + h],
		],
		seed,
		amt,
	);

// Angular approximation of an ellipse (paper cut with scissors).
export const ngon = (cx: number, cy: number, rx: number, ry = rx, n = 11, seed = 0, amt = 0.06, rot = 0): Pt[] =>
	Array.from({length: n}, (_, i) => {
		const a = rot + (i / n) * Math.PI * 2;
		const k = 1 + rnd(seed, i, 5) * amt;
		return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as Pt;
	});

// Tapered strip between two points (limbs, poles, ropes).
export const strip = (a: Pt, b: Pt, wa: number, wb = wa): Pt[] => {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const l = Math.hypot(dx, dy) || 1;
	const nx = -dy / l;
	const ny = dx / l;
	return [
		[a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2],
		[b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
		[b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2],
		[a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
	];
};

export const ease = Easing.bezier(0.45, 0, 0.25, 1);
// Eased keyframe interpolation: k(frame, [f0, f1, ...], [v0, v1, ...])
export const k = (f: number, input: number[], output: number[], e = ease) =>
	interpolate(f, input, output, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// ---------- Camera + parallax layers ----------
type Cam = {x: number; y: number; z: number};
const CamCtx = createContext<Cam>({x: 0, y: 0, z: 1});
export const useStageCam = () => useContext(CamCtx);

// cam.x / cam.y: offset of camera focus from frame center (world px); cam.z: zoom.
export const Stage: React.FC<{cam?: Cam; bg?: string; children: React.ReactNode}> = ({cam = {x: 0, y: 0, z: 1}, bg = '#000', children}) => (
	<AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
		<CamCtx.Provider value={cam}>
			<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
				{children}
			</svg>
		</CamCtx.Provider>
	</AbsoluteFill>
);

// depth: 0 = sky (fixed), 1 = main action plane, >1 = foreground (moves faster).
export const Layer: React.FC<{depth?: number; shadow?: boolean; children: React.ReactNode}> = ({depth = 1, shadow = true, children}) => {
	const c = useContext(CamCtx);
	const s = 1 + (c.z - 1) * depth;
	return (
		<g
			transform={`translate(${W / 2} ${H / 2}) scale(${s}) translate(${-W / 2 - c.x * depth} ${-H / 2 - c.y * depth})`}
			style={shadow ? {filter: 'drop-shadow(3px 5px 4px rgba(20,12,6,0.35))'} : undefined}
		>
			{children}
		</g>
	);
};

// Camera keyframes: [frame, x, y, zoom]
export const useCam = (keys: [number, number, number, number][]): Cam => {
	const f = useCurrentFrame();
	const fr = keys.map((q) => q[0]);
	if (keys.length === 1) return {x: keys[0][1], y: keys[0][2], z: keys[0][3]};
	return {x: k(f, fr, keys.map((q) => q[1])), y: k(f, fr, keys.map((q) => q[2])), z: k(f, fr, keys.map((q) => q[3]))};
};

// Light that belongs to an emitter: always render it inside the emitter's own group.
let glowId = 0;
export const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number}> = ({x, y, r, color, o = 0.55}) => {
	const id = `g${(glowId = (glowId + 1) % 1e6)}_${Math.round(x)}_${Math.round(y)}_${Math.round(r)}`;
	return (
		<>
			<defs>
				<radialGradient id={id}>
					<stop offset="0" stopColor={color} stopOpacity={o} />
					<stop offset="1" stopColor={color} stopOpacity={0} />
				</radialGradient>
			</defs>
			<ellipse cx={x} cy={y} rx={r} ry={r} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
		</>
	);
};

// Light cone (lamp, torch, UV lamp) from apex toward a base.
export const Cone: React.FC<{apex: Pt; base: [Pt, Pt]; color: string; o?: number}> = ({apex, base, color, o = 0.35}) => {
	const id = `c_${Math.round(apex[0])}_${Math.round(apex[1])}_${Math.round(base[0][0])}`;
	const mid: Pt = [(base[0][0] + base[1][0]) / 2, (base[0][1] + base[1][1]) / 2];
	return (
		<>
			<defs>
				<linearGradient id={id} gradientUnits="userSpaceOnUse" x1={apex[0]} y1={apex[1]} x2={mid[0]} y2={mid[1]}>
					<stop offset="0" stopColor={color} stopOpacity={o} />
					<stop offset="1" stopColor={color} stopOpacity={0} />
				</linearGradient>
			</defs>
			<polygon points={fmt([apex, base[0], base[1]])} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
		</>
	);
};

// Soft contact / cast shadow on the ground.
export const Shadow: React.FC<{x: number; y: number; w: number; h?: number; o?: number; skew?: number}> = ({x, y, w, h = w * 0.12, o = 0.3, skew = 0}) => (
	<polygon points={fmt(ngon(x + skew / 2, y, w / 2, h / 2, 12, 3, 0.04))} fill="#1a0f08" opacity={o} />
);

// Full-frame color grade for time of day (multiply).
export const Grade: React.FC<{color: string; o: number}> = ({color, o}) => (
	<rect x={0} y={0} width={W} height={H} fill={color} opacity={o} style={{mixBlendMode: 'multiply'}} />
);

// Paper label / printed text with a slight hand-placed rotation.
export const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; font?: string; rot?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; o?: number; spacing?: number}> = ({
	x,
	y,
	text,
	size = 40,
	color = '#2b1d12',
	font = 'Special Elite',
	rot = 0,
	anchor = 'middle',
	weight = 400,
	o = 1,
	spacing = 0,
}) => (
	<text x={x} y={y} fontSize={size} fill={color} fontFamily={font} textAnchor={anchor} fontWeight={weight} opacity={o} letterSpacing={spacing} transform={`rotate(${rot} ${x} ${y})`}>
		{text}
	</text>
);
