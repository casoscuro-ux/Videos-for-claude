import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cone, Cut, Glow, ngon, rect, strip} from '../kit/paper';
import {shade} from '../kit/Person';
import {FLOOR} from './Room';

// Tiled morgue / laboratory wall with a pendant lamp (its light hangs from it) and a sink.
export const LabRoom: React.FC<{lampX?: number; swing?: boolean}> = ({lampX = 960, swing = true}) => {
	const f = useCurrentFrame();
	const sw = swing ? Math.sin(f / 45) * 2.5 : 0;
	const lx = lampX + Math.sin((sw * Math.PI) / 180) * 300;
	return (
		<g>
			<rect x={-400} y={-300} width={2800} height={1800} fill="#cfd8cc" />
			{Array.from({length: 22}, (_, r) =>
				Array.from({length: 28}, (_, c) => (r + c) % 7 === 0 ? (
					<Cut key={`${r}-${c}`} pts={rect(-400 + c * 100 + (r % 2) * 50, -300 + r * 50, 96, 46, r * 31 + c, 0.8)} fill="#bfcbbd" edge={0} boil={0.3} seed={1300 + r * 28 + c} />
				) : null),
			)}
			{Array.from({length: 22}, (_, r) => (
				<Cut key={r} pts={rect(-400, -300 + r * 50, 2800, 3, r, 0.4)} fill="#aebaac" edge={0} boil={0.3} seed={1900 + r} />
			))}
			<Cut pts={rect(-400, FLOOR - 160, 2800, 160, 1)} fill="#6d8a78" seed={1950} />
			<Cut pts={[[-400, FLOOR], [2400, FLOOR], [2400, 1500], [-400, 1500]]} fill="#7d7a70" seed={1951} />
			{Array.from({length: 8}, (_, i) => (
				<Cut key={i} pts={rect(-400 + i * 360, FLOOR, 4, 600, i)} fill="#6b685f" edge={0} boil={0.3} seed={1952 + i} />
			))}
			{/* sink + taps */}
			<Cut pts={rect(1500, FLOOR - 330, 300, 90, 3)} fill="#e9ece6" seed={1960} />
			<Cut pts={rect(1520, FLOOR - 240, 40, 240, 4)} fill="#b8beb6" seed={1961} />
			<Cut pts={strip([1650, FLOOR - 330], [1650, FLOOR - 400], 10, 10)} fill="#9aa39a" seed={1962} />
			<Cut pts={strip([1650, FLOOR - 400], [1690, FLOOR - 390], 10, 8)} fill="#9aa39a" seed={1963} />
			{/* pendant lamp with its own light */}
			<g>
				<Cut pts={strip([lampX, -300], [lx, 170], 4, 4)} fill="#2a2a28" edge={1} seed={1970} />
				<Glow x={lx} y={230} r={520} color="#fff1c8" o={0.4} />
				<Cone apex={[lx, 215]} base={[[lx - 420, FLOOR], [lx + 420, FLOOR]]} color="#fff6d8" o={0.3} />
				<Cut pts={[[lx - 90, 230], [lx - 30, 170], [lx + 30, 170], [lx + 90, 230]]} fill="#3d5a46" seed={1971} />
				<Cut pts={[[lx - 60, 230], [lx + 60, 230], [lx + 40, 240], [lx - 40, 240]]} fill="#fff4cc" edge={0} seed={1972} />
			</g>
		</g>
	);
};

// Mortuary table with a body covered by a sheet (no remains shown)
export const SheetTable: React.FC<{x: number; w?: number}> = ({x, w = 620}) => (
	<g>
		<Cut pts={rect(x + 40, FLOOR - 260, 24, 260, 1)} fill="#8a918c" seed={1980} />
		<Cut pts={rect(x + w - 64, FLOOR - 260, 24, 260, 2)} fill="#8a918c" seed={1981} />
		<Cut pts={rect(x, FLOOR - 290, w, 34, 3)} fill="#c9cfc9" seed={1982} />
		<Cut pts={[[x + 10, FLOOR - 290], [x + 40, FLOOR - 340], [x + 140, FLOOR - 352], [x + 200, FLOOR - 330], [x + 330, FLOOR - 338], [x + 470, FLOOR - 326], [x + w - 80, FLOOR - 318], [x + w - 40, FLOOR - 360], [x + w - 20, FLOOR - 300], [x + w, FLOOR - 250], [x + 10, FLOOR - 250]]} fill="#efefe8" seed={1983} />
		<Cut pts={[[x + 120, FLOOR - 300], [x + 300, FLOOR - 310], [x + 300, FLOOR - 300], [x + 120, FLOOR - 292]]} fill="#d9dbd3" edge={0} seed={1984} />
		<Cut pts={[[x + w - 70, FLOOR - 320], [x + w - 40, FLOOR - 356], [x + w - 34, FLOOR - 300]]} fill="#d9dbd3" edge={0} seed={1985} />
	</g>
);

// Bench with flasks, test-tube rack and microscope
export const Bench: React.FC<{x: number; w?: number; tubes?: string[]}> = ({x, w = 640, tubes = ['#9bc4a8', '#e6c87a', '#b8a6d6', '#9bc4a8', '#e8a98a']}) => {
	const f = useCurrentFrame();
	const top = FLOOR - 230;
	return (
		<g>
			<Cut pts={rect(x, top, w, 30, 1)} fill="#4a4a44" seed={2000} />
			<Cut pts={rect(x + 20, top + 30, w - 40, FLOOR - top - 30, 2)} fill="#6a6a60" seed={2001} />
			{[0, 1, 2].map((i) => (
				<Cut key={i} pts={rect(x + 40 + i * ((w - 80) / 3), top + 50, (w - 80) / 3 - 20, FLOOR - top - 80, i + 3)} fill="#77776c" edge={1.5} seed={2002 + i} />
			))}
			{/* rack */}
			<Cut pts={rect(x + 40, top - 60, 220, 14, 4)} fill="#7a5134" seed={2010} />
			{tubes.map((c, i) => (
				<g key={i}>
					<Cut pts={rect(x + 56 + i * 40, top - 140, 22, 130, i)} fill="#e7f0f2" opacity={0.85} seed={2011 + i} />
					<Cut pts={rect(x + 58 + i * 40, top - 70 - (i % 3) * 18, 18, 56 + (i % 3) * 18, i + 9)} fill={c} edge={0} seed={2020 + i} />
				</g>
			))}
			<Cut pts={rect(x + 40, top - 14, 220, 14, 5)} fill="#7a5134" seed={2030} />
			{/* flask with bubbles */}
			<Cut pts={[[x + 330, top], [x + 430, top], [x + 400, top - 80], [x + 396, top - 150], [x + 364, top - 150], [x + 360, top - 80]]} fill="#e7f0f2" opacity={0.9} seed={2031} />
			<Cut pts={[[x + 336, top - 4], [x + 424, top - 4], [x + 405, top - 50], [x + 355, top - 50]]} fill="#d78a7a" edge={0} seed={2032} />
			{[0, 1, 2].map((i) => {
				const t = (f / 30 + i / 3) % 1;
				return <Cut key={i} pts={ngon(x + 372 + i * 8, top - 40 - t * 110, 4 + i, 4 + i, 6, i)} fill="#f2f6f6" edge={0} opacity={1 - t} seed={2033 + i} />;
			})}
			{/* microscope */}
			<g>
				<Cut pts={rect(x + 480, top - 20, 120, 20, 6)} fill="#2d2d33" seed={2040} />
				<Cut pts={[[x + 560, top - 20], [x + 590, top - 20], [x + 580, top - 150], [x + 548, top - 130]]} fill="#2d2d33" seed={2041} />
				<Cut pts={strip([x + 540, top - 60], [x + 500, top - 190], 30, 26)} fill="#3d3d45" seed={2042} />
				<Cut pts={strip([x + 500, top - 190], [x + 490, top - 220], 18, 18)} fill="#1d1d22" seed={2043} />
				<Cut pts={rect(x + 500, top - 70, 70, 10, 7)} fill="#c9c6bd" seed={2044} />
			</g>
		</g>
	);
};

// Glass poison bottle, side view. vanish 0..1 makes it fade to an outline (undetectable).
export const PoisonBottle: React.FC<{vanish?: number}> = ({vanish = 0}) => (
	<g>
		<Cut pts={[[-70, 160], [70, 160], [76, -40], [40, -90], [30, -140], [-30, -140], [-40, -90], [-76, -40]]} fill="#3f6e5a" opacity={1 - vanish * 0.85} seed={2050} />
		<Cut pts={rect(-36, -190, 72, 54, 1)} fill="#5a3b26" opacity={1 - vanish * 0.85} seed={2051} />
		<Cut pts={[[-50, -20], [-30, -50], [-24, 120], [-44, 130]]} fill="#fff" edge={0} opacity={0.35 * (1 - vanish)} seed={2052} />
		<Cut pts={rect(-50, 0, 100, 90, 2)} fill={shade('#efe7d6', 1)} opacity={1 - vanish} seed={2053} />
		<polygon points="-70,160 70,160 76,-40 40,-90 30,-140 -30,-140 -40,-90 -76,-40" fill="none" stroke="#efe7d6" strokeWidth={4} strokeDasharray="14 10" opacity={vanish} />
	</g>
);
