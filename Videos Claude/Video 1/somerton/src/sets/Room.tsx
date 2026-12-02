import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cone, Cut, Glow, Label, ngon, rect, strip} from '../kit/paper';
import {shade} from '../kit/Person';
import {TYPE} from '../kit/fonts';

export const FLOOR = 840; // floor line in interiors

// Back wall with wainscot + floorboards. Content goes on top.
export const Room: React.FC<{wall?: string; wains?: string; floor?: string; dark?: number}> = ({wall = '#c9b48f', wains = '#7a5236', floor = '#6a4a30', dark = 1}) => (
	<g>
		<rect x={-400} y={-300} width={2800} height={1800} fill={shade(wall, dark)} />
		{Array.from({length: 12}, (_, i) => (
			<Cut key={i} pts={rect(-400 + i * 240, -300, 6, FLOOR - 300 + 300 - 260, i, 1)} fill={shade(wall, dark * 0.93)} edge={0} boil={0.4} seed={500 + i} />
		))}
		<Cut pts={rect(-400, FLOOR - 250, 2800, 250, 1, 2)} fill={shade(wains, dark)} seed={520} />
		<Cut pts={rect(-400, FLOOR - 262, 2800, 16, 2, 1.5)} fill={shade(wains, dark * 1.2)} seed={521} />
		{Array.from({length: 12}, (_, i) => (
			<Cut key={i} pts={rect(-380 + i * 240, FLOOR - 220, 200, 180, i + 3, 2)} fill={shade(wains, dark * 0.88)} edge={0} boil={0.4} seed={522 + i} />
		))}
		<Cut pts={[[-400, FLOOR], [2400, FLOOR], [2400, 1500], [-400, 1500]]} fill={shade(floor, dark)} seed={540} />
		{Array.from({length: 9}, (_, i) => (
			<Cut key={i} pts={rect(-400, FLOOR + 18 + i * i * 7 + i * 10, 2800, 3, i, 1)} fill={shade(floor, dark * 0.8)} edge={0} boil={0.4} seed={541 + i} />
		))}
	</g>
);

export const Window: React.FC<{x: number; y: number; w?: number; h?: number; sky?: string; blinds?: boolean; night?: boolean}> = ({x, y, w = 300, h = 340, sky = '#9cc4dc', blinds = true, night = false}) => {
	const f = useCurrentFrame();
	return (
		<g>
			<Cut pts={rect(x - 16, y - 16, w + 32, h + 32, 1)} fill="#5a3b26" seed={560} />
			<Cut pts={rect(x, y, w, h, 2, 1)} fill={night ? '#1b2747' : sky} edge={0} seed={561} />
			{!night && <Cut pts={[[x, y + h * 0.7], [x + w * 0.3, y + h * 0.55], [x + w * 0.7, y + h * 0.62], [x + w, y + h * 0.5], [x + w, y + h], [x, y + h]]} fill="#8a9a8a" edge={0} seed={562} />}
			{night && <Cut pts={ngon(x + w * 0.7, y + h * 0.25, 18, 18, 9, 1)} fill="#efe8cc" edge={0} seed={563} />}
			<Cut pts={rect(x + w / 2 - 5, y, 10, h, 3, 0.5)} fill="#5a3b26" edge={0} seed={564} />
			<Cut pts={rect(x, y + h / 2 - 5, w, 10, 4, 0.5)} fill="#5a3b26" edge={0} seed={565} />
			{blinds &&
				Array.from({length: 9}, (_, i) => (
					<Cut key={i} pts={rect(x - 6, y + i * 22 + Math.sin(f / 40 + i) * 1.2, w + 12, 12, i, 0.6)} fill="#d8c9a6" edge={1} boil={0.4} seed={566 + i} />
				))}
			<Cut pts={rect(x - 26, y + h + 10, w + 52, 18, 5)} fill="#6b4a30" seed={580} />
		</g>
	);
};

// Light shafts through a window onto the floor (anchored to the window).
export const WindowLight: React.FC<{x: number; y: number; w?: number; h?: number; dx?: number; color?: string; o?: number}> = ({x, y, w = 300, h = 340, dx = 260, color = '#ffe2a6', o = 0.22}) => (
	<polygon points={`${x},${y} ${x + w},${y} ${x + w + dx},${FLOOR + 160} ${x + dx},${FLOOR + 160}`} fill={color} opacity={o} style={{mixBlendMode: 'screen'}} />
);

// Desk seen from the side. Top surface at y.
export const Desk: React.FC<{x: number; w?: number; y?: number; color?: string}> = ({x, w = 520, y = FLOOR - 165, color = '#5e3d26'}) => (
	<g>
		<Cut pts={rect(x + 20, y + 20, 160, FLOOR - y - 20, 1)} fill={shade(color, 0.85)} seed={600} />
		{Array.from({length: Math.max(1, Math.floor((FLOOR - y - 40) / 58))}, (_, i) => (
			<g key={i}>
				<Cut pts={rect(x + 32, y + 40 + i * 58, 136, 46, i + 2, 1)} fill={shade(color, 0.95)} edge={1.5} seed={601 + i} />
				<Cut pts={rect(x + 88, y + 58 + i * 58, 24, 8, i + 5, 0.5)} fill="#c9a85a" edge={0} seed={605 + i} />
			</g>
		))}
		<Cut pts={rect(x + w - 40, y + 20, 22, FLOOR - y - 20, 7)} fill={shade(color, 0.8)} seed={610} />
		<Cut pts={rect(x - 14, y, w + 28, 26, 8, 1.5)} fill={color} seed={611} />
	</g>
);

export const Chair: React.FC<{x: number; facing?: 1 | -1; color?: string}> = ({x, facing = 1, color = '#4a2f1e'}) => (
	<g transform={`translate(${x} 0) scale(${facing} 1)`}>
		<Cut pts={rect(-60, FLOOR - 300, 16, 300, 1)} fill={color} seed={620} />
		<Cut pts={rect(-60, FLOOR - 290, 16, 120, 2)} fill={shade(color, 1.2)} edge={0} seed={621} />
		<Cut pts={rect(-60, FLOOR - 100, 130, 18, 3)} fill={shade(color, 1.1)} seed={622} />
		<Cut pts={rect(56, FLOOR - 86, 12, 86, 4)} fill={color} seed={623} />
		<Cut pts={rect(-56, FLOOR - 86, 12, 86, 5)} fill={shade(color, 0.85)} seed={624} />
	</g>
);

export const DeskLamp: React.FC<{x: number; y: number; on?: boolean; color?: string; facing?: 1 | -1}> = ({x, y, on = true, color = '#2f5a42', facing = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
		<Cut pts={ngon(0, -6, 46, 10, 8, 1)} fill="#3a3028" seed={630} />
		<Cut pts={strip([0, -10], [10, -120], 8, 8)} fill="#8a7a5a" seed={631} />
		<Cut pts={[[-30, -150], [70, -136], [60, -108], [-24, -118]]} fill={color} seed={632} />
		<Cut pts={[[-18, -116], [56, -106], [52, -100], [-16, -110]]} fill={on ? '#fff0b8' : '#bbb'} edge={0} seed={633} />
		{on && (
			<>
				<Glow x={20} y={-100} r={300} color="#ffd68a" o={0.45} />
				<Cone apex={[18, -106]} base={[[-110, 10], [200, 10]]} color="#ffe3a0" o={0.3} />
			</>
		)}
	</g>
);

export const Cabinet: React.FC<{x: number; h?: number; color?: string}> = ({x, h = 420, color = '#6b6a5a'}) => (
	<g>
		<Cut pts={rect(x, FLOOR - h, 170, h, 1)} fill={color} seed={640} />
		{Array.from({length: 4}, (_, i) => (
			<g key={i}>
				<Cut pts={rect(x + 12, FLOOR - h + 14 + i * (h / 4), 146, h / 4 - 22, i, 1)} fill={shade(color, 1.08)} edge={1.5} seed={641 + i} />
				<Cut pts={rect(x + 64, FLOOR - h + 30 + i * (h / 4), 42, 10, i + 4, 0.5)} fill="#c9b27a" edge={0} seed={646 + i} />
				<Cut pts={rect(x + 70, FLOOR - h + 48 + i * (h / 4), 30, 16, i + 8, 0.5)} fill="#efe7d6" edge={0} seed={650 + i} />
			</g>
		))}
	</g>
);

export const WallClock: React.FC<{x: number; y: number; r?: number; h: number; m: number}> = ({x, y, r = 60, h, m}) => {
	const ma = (m / 60) * 360;
	const ha = ((h % 12) / 12) * 360 + m / 2;
	return (
		<g>
			<Cut pts={ngon(x, y, r + 10, r + 10, 14, 1, 0.02)} fill="#5a3b26" seed={660} />
			<Cut pts={ngon(x, y, r, r, 14, 2, 0.02)} fill="#f2ead6" seed={661} />
			{Array.from({length: 12}, (_, i) => {
				const a = (i / 12) * Math.PI * 2;
				return <Cut key={i} pts={strip([x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78], [x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9], 3, 3)} fill="#3a2a1e" edge={0} boil={0.3} seed={662 + i} />;
			})}
			<g transform={`rotate(${ha} ${x} ${y})`}>
				<Cut pts={strip([x, y + 8], [x, y - r * 0.5], 7, 4)} fill="#2a1d14" edge={0} boil={0.3} seed={680} />
			</g>
			<g transform={`rotate(${ma} ${x} ${y})`}>
				<Cut pts={strip([x, y + 10], [x, y - r * 0.78], 5, 3)} fill="#2a1d14" edge={0} boil={0.3} seed={681} />
			</g>
			<Cut pts={ngon(x, y, 6, 6, 6, 3)} fill="#2a1d14" edge={0} seed={682} />
		</g>
	);
};

export const CoatRack: React.FC<{x: number; hat?: string; coat?: string}> = ({x, hat = '#4b3f33', coat = '#5d5242'}) => (
	<g>
		<Cut pts={rect(x - 6, FLOOR - 470, 12, 470, 1)} fill="#4a2f1e" seed={690} />
		<Cut pts={[[x - 60, FLOOR], [x + 60, FLOOR], [x + 10, FLOOR - 30], [x - 10, FLOOR - 30]]} fill="#4a2f1e" seed={691} />
		{coat && <Cut pts={[[x - 20, FLOOR - 440], [x + 30, FLOOR - 440], [x + 60, FLOOR - 200], [x - 50, FLOOR - 190]]} fill={coat} seed={692} />}
		{hat && (
			<>
				<Cut pts={[[x - 50, FLOOR - 456], [x + 50, FLOOR - 458], [x + 52, FLOOR - 450], [x - 48, FLOOR - 448]]} fill={shade(hat, 0.85)} seed={693} />
				<Cut pts={[[x - 32, FLOOR - 455], [x - 30, FLOOR - 492], [x, FLOOR - 500], [x + 32, FLOOR - 490], [x + 34, FLOOR - 456]]} fill={hat} seed={694} />
			</>
		)}
	</g>
);

export const Shelf: React.FC<{x: number; y: number; w: number; rows?: number; seed?: number}> = ({x, y, w, rows = 4, seed = 1}) => {
	const cols = ['#7a2e24', '#2f4b7a', '#5b3a2a', '#3d5a46', '#8a6a2a', '#5b4a6a', '#a0522d'];
	return (
		<g>
			<Cut pts={rect(x - 14, y - 14, w + 28, rows * 120 + 28, seed)} fill="#4a2f1e" seed={700} />
			{Array.from({length: rows}, (_, r) => {
				let cx = x + 6;
				const books: React.ReactNode[] = [];
				let i = 0;
				while (cx < x + w - 30) {
					const bw = 18 + ((i * 7 + r * 5 + seed) % 4) * 6;
					const bh = 80 + ((i * 3 + r + seed) % 3) * 10;
					books.push(<Cut key={i} pts={rect(cx, y + r * 120 + 104 - bh, bw, bh, i + r * 20, 1)} fill={cols[(i + r * 3 + seed) % cols.length]} edge={1.5} boil={0.6} seed={710 + r * 40 + i} />);
					cx += bw + 3;
					i++;
				}
				return (
					<g key={r}>
						{books}
						<Cut pts={rect(x - 10, y + r * 120 + 104, w + 20, 14, r)} fill="#5e3d26" seed={705 + r} />
					</g>
				);
			})}
		</g>
	);
};

export const Door: React.FC<{x: number; open?: number; color?: string; light?: string}> = ({x, open = 0, color = '#6a4528', light = '#f4dca0'}) => (
	<g>
		<Cut pts={rect(x - 14, FLOOR - 470, 248, 470, 1)} fill="#3e2a1a" seed={720} />
		<Cut pts={rect(x, FLOOR - 456, 220, 456, 2, 1)} fill={light} edge={0} seed={721} />
		<Cut pts={[[x, FLOOR - 456], [x + 220 * (1 - open), FLOOR - 456 - open * 20], [x + 220 * (1 - open), FLOOR + open * 20], [x, FLOOR]]} fill={color} seed={722} />
		<Cut pts={ngon(x + 190 * (1 - open), FLOOR - 220, 9, 9, 7, 3)} fill="#c9a85a" seed={723} />
	</g>
);

export const Plaque: React.FC<{x: number; y: number; text: string; w?: number}> = ({x, y, text, w = 260}) => (
	<g>
		<Cut pts={rect(x - w / 2, y - 30, w, 60, 1)} fill="#c9a85a" seed={730} />
		<Label x={x} y={y + 10} text={text} size={26} font={TYPE} color="#3a2a1a" />
	</g>
);

