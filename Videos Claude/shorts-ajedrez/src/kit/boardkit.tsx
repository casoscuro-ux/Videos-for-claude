import React from 'react';
import {Cut, Label, ngon, Pt, strip} from './paper';
import {Obj} from './obj';
import {Board, boardMap, Piece, PieceKind} from './chess';
import {SANS} from './fonts';

// Board in perspective + helpers to place pieces, highlight squares and draw arrows on its plane.
// Squares use (c, r): c = file 0..7 (a..h, left to right), r = rank 0..7 (white's side = 0, nearest).
export type BK = ReturnType<typeof mkBoard>;
export const mkBoard = (cx: number, cy: number, w: number, depth: number, persp = 0.8) => {
	const m = boardMap(cx, cy, w, depth, persp);
	const at = (c: number, r: number): Pt => m.P(c + 0.5, r + 0.5);
	const quad = (c: number, r: number, inset = 0): Pt[] => [m.P(c + inset, r + inset), m.P(c + 1 - inset, r + inset), m.P(c + 1 - inset, r + 1 - inset), m.P(c + inset, r + 1 - inset)];
	const ph = (r: number) => (w / 8) * 1.08 * m.scale(r + 0.5); // piece height on rank r
	return {cx, cy, w, depth, persp, P: m.P, at, quad, ph, scale: m.scale};
};

export const BoardBase: React.FC<{b: BK; seed?: number; light?: string; dark?: string}> = ({b, seed = 0, light, dark}) => (
	<Obj r={6}>
		<Board cx={b.cx} cy={b.cy} w={b.w} depth={b.depth} persp={b.persp} seed={seed} light={light} dark={dark} />
	</Obj>
);

export const Sq: React.FC<{b: BK; c: number; r: number; fill: string; o?: number; inset?: number}> = ({b, c, r, fill, o = 0.75, inset = 0.04}) => (
	<Cut pts={b.quad(c, r, inset)} fill={fill} opacity={o} edge={0} boil={0.4} seed={c * 8 + r + 500} />
);

// Arrow lying on the board plane from square a to square b (p = draw progress 0..1)
export const BArrow: React.FC<{b: BK; from: Pt; to: Pt; c?: string; p?: number; w?: number; via?: Pt}> = ({b, from, to, c = '#f6b72e', p = 1, w = 16, via}) => {
	if (p <= 0.01) return null;
	const pts: Pt[] = via ? [from, via, to] : [from, to];
	// walk along the polyline up to p of its length
	const segs = pts.slice(1).map((q, i) => [pts[i], q] as [Pt, Pt]);
	const L = segs.map(([a, e]) => Math.hypot(e[0] - a[0], e[1] - a[1]));
	let left = (L.reduce((s, x) => s + x, 0)) * p;
	const path: Pt[] = [b.at(pts[0][0], pts[0][1])];
	let last = pts[0];
	let dir: Pt = [0, 0];
	for (let i = 0; i < segs.length && left > 0; i++) {
		const [a, e] = segs[i];
		const t = Math.min(1, left / L[i]);
		last = [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t];
		path.push(b.at(last[0], last[1]));
		dir = [e[0] - a[0], e[1] - a[1]];
		left -= L[i];
	}
	const tip = b.at(last[0], last[1]);
	const dl = Math.hypot(dir[0], dir[1]) || 1;
	const back = b.at(last[0] - (dir[0] / dl) * 0.34, last[1] - (dir[1] / dl) * 0.34);
	const nx = -(tip[1] - back[1]);
	const ny = tip[0] - back[0];
	const nl = Math.hypot(nx, ny) || 1;
	const hw = w * 1.6;
	return (
		<g opacity={0.92}>
			{path.slice(1).map((q, i) => (
				<Cut key={i} pts={strip(path[i], q, w / 2, w / 2)} fill={c} edge={0} boil={0.4} seed={600 + i} />
			))}
			<Cut pts={[tip, [back[0] + (nx / nl) * hw, back[1] + (ny / nl) * hw], [back[0] - (nx / nl) * hw, back[1] - (ny / nl) * hw]]} fill={c} edge={0} boil={0.4} seed={610} />
		</g>
	);
};

export type BP = {k: PieceKind; c: number; r: number; w: boolean; hop?: number; tilt?: number; o?: number; s?: number; id?: string};

// Pieces standing on the board, drawn far-to-near. Fractional c/r allowed (moving pieces); hop lifts a piece.
export const Pieces: React.FC<{b: BK; ps: BP[]; r?: number}> = ({b, ps, r = 5}) => (
	<>
		{[...ps]
			.sort((p, q) => q.r - p.r)
			.map((p, i) => {
				const [x, y] = b.at(p.c, p.r);
				const h = b.ph(p.r) * (p.s ?? 1);
				if ((p.o ?? 1) <= 0.01) return null;
				return (
					<g key={p.id ?? `${p.k}${p.c}${p.r}${i}`} opacity={p.o ?? 1}>
						<Obj r={r}>
							<Piece kind={p.k} x={x} y={y + h * 0.12 - (p.hop ?? 0)} h={h} white={p.w} seed={i * 7 + (p.w ? 0 : 3)} tilt={p.tilt ?? 0} />
						</Obj>
					</g>
				);
			})}
	</>
);

export const START: BP[] = (() => {
	const back: PieceKind[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
	const out: BP[] = [];
	for (let c = 0; c < 8; c++) {
		out.push({k: back[c], c, r: 0, w: true}, {k: 'P', c, r: 1, w: true}, {k: 'P', c, r: 6, w: false}, {k: back[c], c, r: 7, w: false});
	}
	return out;
})();

// File letters / rank numbers along the near and left edges
export const Coords: React.FC<{b: BK; o?: number}> = ({b, o = 0.9}) => (
	<g opacity={o}>
		{'abcdefgh'.split('').map((ch, i) => {
			const [x, y] = b.P(i + 0.5, -0.32);
			return <Label key={ch} x={x} y={y + 10} text={ch} size={30} font={SANS} weight={700} color="#fff4dc" />;
		})}
		{Array.from({length: 8}, (_, i) => {
			const [x, y] = b.P(-0.35, i + 0.5);
			return <Label key={i} x={x} y={y + 10} text={String(i + 1)} size={28 * b.scale(i + 0.5)} font={SANS} weight={700} color="#fff4dc" />;
		})}
	</g>
);

// Big cut-out piece standing alone (for hero shots), with a soft ground ellipse removed per no-shadow rule
export const HeroPiece: React.FC<{k: PieceKind; x: number; y: number; h: number; white?: boolean; tilt?: number; r?: number}> = ({k, x, y, h, white = true, tilt = 0, r = 7}) => (
	<Obj r={r}>
		<Piece kind={k} x={x} y={y} h={h} white={white} tilt={tilt} />
	</Obj>
);

export const Spark: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#fff6c8'}) => (
	<Cut pts={ngon(x, y, 40 * s, 40 * s, 8, 3, 0.6)} fill={c} edge={0} boil={0.8} />
);
