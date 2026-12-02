import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, Layer, ngon, Pt, rect, rnd, strip} from '../kit/paper';
import {shade} from '../kit/Person';

export const KERB = 860; // pavement level where pedestrians stand

// 1940s Australian shop street: verandahs on posts, sandstone and brick, tram wires.
export const StreetBack: React.FC<{sky?: string; night?: boolean; seaside?: boolean}> = ({sky = '#9cc8e0', night = false, seaside = false}) => {
	const f = useCurrentFrame();
	const dk = night ? 0.45 : 1;
	const shops = [
		{x: -300, w: 420, h: 430, c: '#c9a476', sign: 'hat'},
		{x: 140, w: 360, h: 380, c: '#a0523a', sign: 'cup'},
		{x: 520, w: 460, h: 460, c: '#d4b88c', sign: 'scissors'},
		{x: 1000, w: 380, h: 400, c: '#8f6a4a', sign: 'shoe'},
		{x: 1400, w: 440, h: 440, c: '#c2a07a', sign: 'bread'},
		{x: 1860, w: 420, h: 390, c: '#9b5a40', sign: 'cup'},
	];
	return (
		<>
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill={night ? '#16213f' : sky} />
				<Cut pts={[[-200, 300], [2200, 260], [2200, 900], [-200, 900]]} fill={night ? '#1f2c50' : shade(sky, 1.08)} edge={0} seed={1000} />
				{!night &&
					[0, 1].map((i) => {
						const cx = ((200 + i * 1100 + f * 0.3) % 2400) - 200;
						return <Cut key={i} pts={[[cx - 150, 160 + i * 40], [cx - 60, 120 + i * 40], [cx + 40, 110 + i * 40], [cx + 150, 150 + i * 40]]} fill="#f4f7f6" seed={1001 + i} />;
					})}
			</Layer>
			<Layer depth={0.4}>
				{seaside && (
					<>
						<Cut pts={[[-200, 520], [2200, 500], [2200, 700], [-200, 700]]} fill={shade('#4f88a6', dk)} edge={0} seed={1010} />
						<Cut pts={rect(1200, 470, 700, 8, 1)} fill={shade('#5a4c3c', dk)} seed={1011} />
					</>
				)}
				{!seaside &&
					[[-100, 250], [300, 300], [800, 230], [1300, 280], [1700, 240]].map(([x, h], i) => (
						<Cut key={i} pts={rect(x, 620 - h, 300, h + 100, i)} fill={shade('#a8a39a', dk * 0.9)} seed={1012 + i} />
					))}
			</Layer>
			<Layer depth={0.95}>
				{shops.map((s, i) => (
					<g key={i}>
						<Cut pts={rect(s.x, KERB - 40 - s.h, s.w, s.h + 40, i, 2)} fill={shade(s.c, dk)} seed={1020 + i} />
						<Cut pts={rect(s.x - 10, KERB - 40 - s.h - 30, s.w + 20, 36, i + 3)} fill={shade(s.c, dk * 0.8)} seed={1030 + i} />
						{/* upper windows */}
						{[0.2, 0.55].map((q, j) => (
							<g key={j}>
								<Cut pts={rect(s.x + s.w * q, KERB - s.h + 10, s.w * 0.22, 110, i * 2 + j)} fill={night ? '#f2c766' : '#3d5266'} edge={2} seed={1040 + i * 2 + j} />
								{night && <Glow x={s.x + s.w * (q + 0.11)} y={KERB - s.h + 65} r={110} color="#ffcf70" o={0.3} />}
							</g>
						))}
						{/* shopfront glass and door */}
						<Cut pts={rect(s.x + 30, KERB - 260, s.w * 0.55, 220, i + 5)} fill={night ? '#e8b85a' : '#6f8ea0'} edge={2} seed={1050 + i} />
						<Cut pts={rect(s.x + 30 + s.w * 0.55 + 20, KERB - 280, s.w * 0.25, 240, i + 7)} fill={shade('#4a2f1e', dk)} seed={1060 + i} />
						<Cut pts={[[s.x + 40, KERB - 250], [s.x + 80, KERB - 250], [s.x + 50, KERB - 60], [s.x + 36, KERB - 60]]} fill="#fff" edge={0} opacity={0.25} seed={1070 + i} />
						<Sign kind={s.sign} x={s.x + 30 + s.w * 0.275} y={KERB - 150} dk={dk} />
						{/* verandah: roof strip + posts */}
						<Cut pts={[[s.x - 10, KERB - 330], [s.x + s.w + 10, KERB - 330], [s.x + s.w + 30, KERB - 300], [s.x - 30, KERB - 300]]} fill={shade(i % 2 ? '#6d7f6a' : '#8a4a3a', dk)} seed={1080 + i} />
						{Array.from({length: 6}, (_, j) => (
							<Cut key={j} pts={rect(s.x - 10 + (j * (s.w + 40)) / 6, KERB - 302, (s.w + 40) / 12, 14, j)} fill={shade('#efe2c4', dk)} edge={0} boil={0.5} seed={1090 + i * 6 + j} />
						))}
					</g>
				))}
				{/* pavement + kerb */}
				<Cut pts={[[-300, KERB - 40], [2300, KERB - 40], [2300, KERB + 30], [-300, KERB + 30]]} fill={shade('#b9ae9c', dk)} seed={1100} />
				<Cut pts={rect(-300, KERB + 26, 2600, 16, 2)} fill={shade('#8d8474', dk)} seed={1101} />
			</Layer>
			<Layer depth={1}>
				{/* tram wires and poles */}
				{[-100, 700, 1500].map((x, i) => (
					<g key={i}>
						<Cut pts={rect(x, KERB - 520, 14, 560, i)} fill={shade('#3a3a36', dk)} seed={1110 + i} />
						{night && <Glow x={x + 7} y={KERB - 500} r={160} color="#ffd98a" o={0.4} />}
						<Cut pts={[[x - 20, KERB - 520], [x + 40, KERB - 520], [x + 30, KERB - 500], [x - 10, KERB - 500]]} fill={night ? '#ffe9a8' : shade('#3a3a36', dk)} seed={1113 + i} />
					</g>
				))}
				<Cut pts={[[-300, KERB - 470], [2300, KERB - 480], [2300, KERB - 477], [-300, KERB - 467]]} fill="#2a2a28" edge={0} seed={1120} />
				<Cut pts={[[-300, KERB + 42], [2300, KERB + 42], [2300, 1500], [-300, 1500]]} fill={shade('#5a554d', dk)} edge={0} seed={1121} />
			</Layer>
		</>
	);
};

const Sign: React.FC<{kind: string; x: number; y: number; dk: number}> = ({kind, x, y, dk}) => {
	const c = shade('#efe2c4', dk);
	if (kind === 'hat')
		return (
			<g>
				<Cut pts={[[x - 60, y + 10], [x + 60, y + 8], [x + 62, y + 18], [x - 58, y + 20]]} fill={c} seed={1130} />
				<Cut pts={[[x - 36, y + 12], [x - 34, y - 26], [x, y - 34], [x + 34, y - 26], [x + 36, y + 12]]} fill={c} seed={1131} />
			</g>
		);
	if (kind === 'cup') return <Cut pts={[[x - 36, y - 30], [x + 36, y - 30], [x + 28, y + 26], [x - 28, y + 26]]} fill={c} seed={1132} />;
	if (kind === 'scissors') return <Cut pts={[[x - 50, y - 10], [x + 50, y + 20], [x + 46, y + 26], [x - 54, y - 2]]} fill={c} seed={1133} />;
	if (kind === 'shoe') return <Cut pts={[[x - 50, y - 30], [x - 20, y - 30], [x - 14, y], [x + 50, y + 10], [x + 52, y + 24], [x - 50, y + 24]]} fill={c} seed={1134} />;
	return <Cut pts={ngon(x, y, 50, 28, 10, 1)} fill={c} seed={1135} />;
};

// 1940s sedan, side view, facing right. door: 0..1 open (front door swings toward camera)
export const Car: React.FC<{x: number; y: number; color?: string; door?: number; s?: number; night?: boolean}> = ({x, y, color = '#3c4a5a', door = 0, s = 1, night}) => {
	const dk = night ? 0.5 : 1;
	const c = shade(color, dk);
	const wheel = (wx: number) => (
		<g>
			<Cut pts={ngon(wx, -48, 52, 52, 14, wx, 0.02)} fill="#1d1b19" seed={1140 + wx} />
			<Cut pts={ngon(wx, -48, 26, 26, 10, wx + 1, 0.02)} fill={shade('#c9c6bd', dk)} seed={1141 + wx} />
			<Cut pts={ngon(wx, -48, 10, 10, 7, wx + 2)} fill={shade('#8a877e', dk)} edge={0} seed={1142 + wx} />
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<Cut pts={[[-300, -60], [-310, -130], [-250, -160], [-160, -170], [-110, -270], [90, -275], [170, -175], [300, -160], [330, -120], [326, -60]]} fill={c} seed={1150} />
			{/* fenders */}
			<Cut pts={[[-280, -60], [-270, -120], [-200, -140], [-120, -120], [-110, -60]]} fill={shade(color, dk * 0.82)} seed={1151} />
			<Cut pts={[[120, -60], [130, -125], [210, -145], [300, -125], [316, -60]]} fill={shade(color, dk * 0.82)} seed={1152} />
			{/* windows */}
			<Cut pts={[[-96, -255], [-10, -258], [-10, -180], [-150, -176]]} fill={night ? '#22304a' : '#93b3c4'} edge={2} seed={1153} />
			<Cut pts={[[4, -258], [84, -256], [150, -180], [4, -180]]} fill={night ? '#22304a' : '#93b3c4'} edge={2} seed={1154} />
			<Cut pts={rect(-300, -84, 630, 12, 3)} fill={shade('#d9d6cc', dk)} seed={1155} />
			{wheel(-195)}
			{wheel(215)}
			<Cut pts={ngon(316, -136, 14, 16, 8, 3)} fill={night ? '#fff3c0' : '#efe7c8'} seed={1156} />
			{/* front door (rear-hinged look), opens toward camera by skewing wider */}
			<g>
				<Cut pts={[[4, -180], [150, -180], [150 + door * 120, -96 + door * 10], [4 + door * 40, -84]]} fill={door > 0 ? '#2a2622' : c} edge={door > 0 ? 0 : 2} seed={1157} />
				<Cut pts={[[4, -260 + door * 0], [4 + door * 10, -260], [150 + door * 180, -190 - door * 30], [150 + door * 180, -84 + door * 30], [4 + door * 60, -76]]} fill={shade(color, dk * (1 - door * 0.15))} seed={1158} opacity={door > 0 ? 1 : 0} />
			</g>
			<Cut pts={[[-300, -60], [326, -60], [320, -40], [-296, -40]]} fill={shade('#1d1b19', 1)} edge={0} seed={1159} />
		</g>
	);
};

// Investigation cork board
export const Cork: React.FC = () => (
	<g>
		<rect x={-500} y={-500} width={2920} height={2080} fill="#9c7048" />
		{Array.from({length: 220}, (_, i) => (
			<polygon key={i} points={ngon((rnd(i, 1) * 0.5 + 0.5) * 2920 - 500, (rnd(i, 2) * 0.5 + 0.5) * 2080 - 500, 3 + (i % 4), 3, 5, i).map((q) => q.join(',')).join(' ')} fill={i % 2 ? '#7d5634' : '#b38556'} opacity={0.7} />
		))}
	</g>
);

export const Pin: React.FC<{x: number; y: number; color?: string}> = ({x, y, color = '#c0322a'}) => (
	<g>
		<Cut pts={ngon(x + 3, y + 4, 10, 10, 8, x)} fill="#000" edge={0} opacity={0.25} seed={1170} />
		<Cut pts={ngon(x, y, 11, 11, 8, x + y)} fill={color} seed={1171} />
		<Cut pts={ngon(x - 3, y - 3, 4, 4, 6, y)} fill="#fff" edge={0} opacity={0.6} seed={1172} />
	</g>
);

// Red string between two pins, drawn to fraction p.
export const RedString: React.FC<{a: Pt; b: Pt; p?: number}> = ({a, b, p = 1}) => {
	if (p <= 0) return null;
	const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
	return <Cut pts={strip(a, e, 5, 5)} fill="#b8231c" edge={1} seed={1180 + Math.round(a[0] + b[1])} />;
};
