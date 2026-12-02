import React from 'react';
import {Cut, ngon, Pt, rect, strip} from './paper';
import {shade} from './Person';

export type PieceKind = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
const LIGHT = '#f1e9d6';
const DARK = '#2b2622';

// Staunton silhouettes, side view, base centre at (0,0), unit height ~1 (y up = negative).
const BODY: Record<PieceKind, Pt[]> = {
	P: [[-0.36, 0], [0.36, 0], [0.33, -0.1], [0.18, -0.16], [0.12, -0.44], [0.24, -0.5], [0.24, -0.55], [-0.24, -0.55], [-0.24, -0.5], [-0.12, -0.44], [-0.18, -0.16], [-0.33, -0.1]],
	R: [[-0.4, 0], [0.4, 0], [0.37, -0.12], [0.24, -0.18], [0.22, -0.68], [0.32, -0.72], [0.32, -0.92], [0.2, -0.92], [0.2, -0.84], [0.07, -0.84], [0.07, -0.92], [-0.07, -0.92], [-0.07, -0.84], [-0.2, -0.84], [-0.2, -0.92], [-0.32, -0.92], [-0.32, -0.72], [-0.22, -0.68], [-0.24, -0.18], [-0.37, -0.12]],
	B: [[-0.38, 0], [0.38, 0], [0.35, -0.11], [0.2, -0.17], [0.12, -0.5], [0.24, -0.56], [0.24, -0.6], [0.16, -0.62], [0.2, -0.8], [0.06, -0.98], [-0.08, -0.98], [-0.2, -0.82], [-0.16, -0.62], [-0.24, -0.6], [-0.24, -0.56], [-0.12, -0.5], [-0.2, -0.17], [-0.35, -0.11]],
	N: [[-0.4, 0], [0.4, 0], [0.37, -0.11], [0.24, -0.17], [0.2, -0.32], [0.3, -0.5], [0.34, -0.7], [0.3, -0.84], [0.18, -0.96], [0.02, -1.0], [-0.06, -0.92], [-0.24, -0.82], [-0.36, -0.68], [-0.38, -0.6], [-0.3, -0.56], [-0.14, -0.62], [-0.04, -0.6], [-0.22, -0.4], [-0.24, -0.17], [-0.37, -0.11]],
	Q: [[-0.42, 0], [0.42, 0], [0.38, -0.12], [0.22, -0.2], [0.14, -0.62], [0.26, -0.68], [0.26, -0.72], [0.18, -0.74], [0.3, -0.98], [0.16, -0.9], [0.08, -1.02], [0, -0.92], [-0.08, -1.02], [-0.16, -0.9], [-0.3, -0.98], [-0.18, -0.74], [-0.26, -0.72], [-0.26, -0.68], [-0.14, -0.62], [-0.22, -0.2], [-0.38, -0.12]],
	K: [[-0.42, 0], [0.42, 0], [0.38, -0.12], [0.22, -0.2], [0.14, -0.66], [0.26, -0.72], [0.26, -0.76], [0.2, -0.78], [0.26, -0.94], [0.06, -0.98], [0.06, -1.04], [0.14, -1.04], [0.14, -1.1], [0.06, -1.1], [0.06, -1.18], [-0.06, -1.18], [-0.06, -1.1], [-0.14, -1.1], [-0.14, -1.04], [-0.06, -1.04], [-0.06, -0.98], [-0.26, -0.94], [-0.2, -0.78], [-0.26, -0.76], [-0.26, -0.72], [-0.14, -0.66], [-0.22, -0.2], [-0.38, -0.12]],
};

export const Piece: React.FC<{kind: PieceKind; x: number; y: number; h: number; white?: boolean; seed?: number; tilt?: number; facing?: 1 | -1; ghost?: boolean}> = ({kind, x, y, h, white = true, seed = 0, tilt = 0, facing = 1, ghost}) => {
	const fill = white ? LIGHT : DARK;
	const pts = BODY[kind].map(([px, py]) => [px * h * facing, py * h] as Pt);
	return (
		<g transform={`translate(${x} ${y}) rotate(${tilt})`} opacity={ghost ? 0.35 : 1}>
			<Cut pts={pts} fill={fill} edge={Math.max(1.5, h * 0.025)} seed={seed} boil={0.6} edgeColor={white ? '#3a2f28' : '#f7f1e3'} />
			{/* 2.5D: lit side strip + shade on the far side */}
			<Cut pts={[[-0.3 * h, -0.02 * h], [-0.1 * h, -0.02 * h], [-0.08 * h, -0.5 * h], [-0.16 * h, -0.52 * h]]} fill={shade(fill, white ? 0.86 : 1.6)} edge={0} boil={0.4} seed={seed + 1} opacity={white ? 1 : 0.5} />
			{kind === 'P' && <Cut pts={ngon(0, -0.72 * h, 0.2 * h, 0.2 * h, 10, seed)} fill={fill} edge={Math.max(1.5, h * 0.025)} edgeColor={white ? '#3a2f28' : '#f7f1e3'} seed={seed + 2} boil={0.6} />}
			{kind === 'Q' && <Cut pts={ngon(0, -1.06 * h, 0.07 * h, 0.07 * h, 7, seed)} fill={fill} edge={1.5} edgeColor={white ? '#3a2f28' : '#f7f1e3'} seed={seed + 3} boil={0.4} />}
			{kind === 'B' && <Cut pts={strip([0.1 * h, -0.86 * h], [-0.02 * h, -0.72 * h], 0.03 * h)} fill={white ? '#3a2f28' : '#f7f1e3'} edge={0} seed={seed + 4} boil={0.3} />}
			{kind === 'N' && <Cut pts={ngon(0.12 * h * facing, -0.82 * h, 0.03 * h, 0.03 * h, 6, seed)} fill={white ? '#3a2f28' : '#f7f1e3'} edge={0} seed={seed + 5} boil={0.3} />}
		</g>
	);
};

// Board seen from a raised camera: trapezoid in perspective. Returns square-centre mapper too.
export const boardMap = (cx: number, cy: number, w: number, depth: number, persp = 0.72) => {
	// row 0 = nearest edge (bottom), row 8 = far edge (top)
	const P = (c: number, r: number): Pt => {
		const t = r / 8;
		const sc = 1 - (1 - persp) * t;
		const yy = cy + depth / 2 - depth * (t * (1 + (1 - persp) * 0.6 * (1 - t)));
		return [cx + (c / 8 - 0.5) * w * sc, yy];
	};
	const scale = (r: number) => 1 - (1 - persp) * (r / 8);
	return {P, scale};
};

export const Board: React.FC<{cx: number; cy: number; w: number; depth: number; persp?: number; seed?: number; light?: string; dark?: string}> = ({cx, cy, w, depth, persp = 0.72, seed = 0, light = '#e9d6ae', dark = '#8a5a3a'}) => {
	const {P} = boardMap(cx, cy, w, depth, persp);
	const sq: React.ReactNode[] = [];
	for (let r = 0; r < 8; r++)
		for (let c = 0; c < 8; c++)
			if ((r + c) % 2 === 0) sq.push(<Cut key={`${r}${c}`} pts={[P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)]} fill={dark} edge={0} boil={0.3} seed={seed + r * 8 + c} />);
	const a = P(0, 0);
	const b = P(8, 0);
	return (
		<g>
			{/* board thickness (front edge) */}
			<Cut pts={[a, b, [b[0], b[1] + depth * 0.06], [a[0], a[1] + depth * 0.06]]} fill="#5a3a24" seed={seed + 90} />
			<Cut pts={[P(0, 0), P(8, 0), P(8, 8), P(0, 8)]} fill={light} edge={3} seed={seed + 91} />
			{sq}
		</g>
	);
};

// Two-faced chess clock with push buttons. press: -1 left down, 1 right down.
export const ChessClock: React.FC<{x: number; y: number; s?: number; press?: number; flagL?: number; flagR?: number}> = ({x, y, s = 1, press = 0, flagL = 0, flagR = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Cut pts={rect(-36, -14 + (press < 0 ? 5 : 0), 22, 12, 1)} fill="#c33a2e" seed={4400} />
		<Cut pts={rect(14, -14 + (press > 0 ? 5 : 0), 22, 12, 2)} fill="#c33a2e" seed={4401} />
		<Cut pts={[[-62, 0], [62, 0], [66, 70], [-66, 70]]} fill="#6b4328" seed={4402} />
		{[-30, 30].map((cx, i) => (
			<g key={i}>
				<Cut pts={ngon(cx, 34, 24, 24, 12, i)} fill="#f4ecd8" seed={4403 + i} />
				<Cut pts={strip([cx, 34], [cx + Math.sin((i ? flagR : flagL) * 6.28) * 18, 34 - Math.cos((i ? flagR : flagL) * 6.28) * 18], 3, 2)} fill="#2a2420" edge={0} seed={4405 + i} />
			</g>
		))}
	</g>
);
