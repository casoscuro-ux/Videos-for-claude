import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, Layer, ngon, Pt, rect, rnd, Cone} from '../kit/paper';
import {shade} from '../kit/Person';

export type Tod = 'dawn' | 'dusk' | 'night' | 'day';

const PAL: Record<Tod, {sky: string[]; sea: string; seaFar: string; sand: string; sandDark: string; wall: string; wallFace: string; far: string; tree: string; lamp: boolean}> = {
	dawn: {sky: ['#43507c', '#7f6f96', '#d99a8e', '#f3c690'], sea: '#5c7f98', seaFar: '#9aa9b6', sand: '#d8b88d', sandDark: '#bf9c72', wall: '#9d958a', wallFace: '#857d73', far: '#6a6380', tree: '#3f4a52', lamp: false},
	day: {sky: ['#5e9ccc', '#7fb4d9', '#a9cfe4', '#d6e7ec'], sea: '#3f86a8', seaFar: '#79b3c9', sand: '#e6c995', sandDark: '#cfae78', wall: '#b9b1a3', wallFace: '#a39b8d', far: '#7f9a8a', tree: '#3f6a4c', lamp: false},
	dusk: {sky: ['#3b3466', '#8a4f6e', '#e17a58', '#f7c36a'], sea: '#4c5d84', seaFar: '#e6a06a', sand: '#d39f73', sandDark: '#b7835c', wall: '#a8877a', wallFace: '#8d7067', far: '#5d4766', tree: '#33293d', lamp: true},
	night: {sky: ['#0b1328', '#16234a', '#22335f', '#33456f'], sea: '#1c2c4b', seaFar: '#2b3d63', sand: '#4d5068', sandDark: '#3d3f56', wall: '#4b4d61', wallFace: '#3c3e51', far: '#1a2240', tree: '#121a2c', lamp: true},
};

export const HORIZON = 560;
export const WALL_X = 560; // near corner of the seawall
// Ground (sand) level against the receding wall face at x
export const wallFootY = (x: number) => 760 - ((x - WALL_X) / 590) * 168;

// Background: sky, sea, distant shore, houses, seawall, sand. Characters go in a Layer after this.
export const BeachBack: React.FC<{tod: Tod}> = ({tod}) => {
	const f = useCurrentFrame();
	const p = PAL[tod];
	const sun: Pt = tod === 'dusk' ? [1560, HORIZON - 40] : [210, 300];
	return (
		<>
			{/* sky in paper bands */}
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={2400} height={1400} fill={p.sky[0]} />
				<Cut pts={[[-200, 120], [600, 160], [1300, 110], [2200, 150], [2200, 700], [-200, 700]]} fill={p.sky[1]} edge={0} boil={0.6} seed={2} />
				<Cut pts={[[-200, 330], [500, 360], [1200, 320], [2200, 350], [2200, 700], [-200, 700]]} fill={p.sky[2]} edge={0} boil={0.6} seed={3} />
				<Cut pts={[[-200, 470], [700, 490], [1400, 460], [2200, 480], [2200, 700], [-200, 700]]} fill={p.sky[3]} edge={0} boil={0.6} seed={4} />
				{tod === 'night' &&
					Array.from({length: 60}, (_, i) => {
						const x = (rnd(i, 1) * 0.5 + 0.5) * 2200 - 140;
						const y = (rnd(i, 2) * 0.5 + 0.5) * 420 - 40;
						const tw = 0.5 + 0.5 * Math.sin(f / 9 + i * 1.7);
						return <Cut key={i} pts={ngon(x, y, 2 + (i % 3), 2 + (i % 3), 5, i, 0.2)} fill="#f4eccf" edge={0} boil={0.3} opacity={0.4 + 0.6 * tw} seed={i} />;
					})}
				{tod === 'night' && (
					<g>
						<Glow x={1500} y={170} r={150} color="#cfd8f0" o={0.35} />
						<Cut pts={ngon(1500, 170, 42, 42, 12, 4, 0.03)} fill="#ece6cc" seed={7} />
						<Cut pts={ngon(1516, 160, 36, 38, 12, 5, 0.03)} fill={p.sky[0]} edge={0} seed={8} />
					</g>
				)}
				{(tod === 'dusk' || tod === 'dawn') && (
					<g>
						<Glow x={sun[0]} y={sun[1]} r={tod === 'dusk' ? 360 : 260} color="#ffd38a" o={0.6} />
						<Cut pts={ngon(sun[0], sun[1], 62, 62, 14, 9, 0.02)} fill="#ffe2a0" seed={9} />
					</g>
				)}
				{/* clouds */}
				{[0, 1, 2].map((i) => {
					const cx = ((300 + i * 720 + f * (0.25 + i * 0.08)) % 2400) - 240;
					const cy = 150 + i * 70;
					return (
						<Cut
							key={i}
							pts={[[cx - 160, cy + 10], [cx - 110, cy - 22], [cx - 40, cy - 30], [cx + 20, cy - 52], [cx + 90, cy - 30], [cx + 160, cy - 14], [cx + 190, cy + 12]]}
							fill={tod === 'night' ? '#2a3a63' : tod === 'dusk' ? '#f0a882' : tod === 'dawn' ? '#e8b4a8' : '#f3f6f6'}
							seed={30 + i}
							opacity={0.95}
						/>
					);
				})}
			</Layer>
			{/* sea and far shore */}
			<Layer depth={0.2} shadow={false}>
				<Cut pts={[[900, HORIZON], [2300, HORIZON - 4], [2300, 1000], [900, 1000]]} fill={p.sea} edge={0} seed={40} />
				<Cut pts={[[1000, HORIZON], [2300, HORIZON - 4], [2300, HORIZON + 22], [1000, HORIZON + 14]]} fill={p.seaFar} edge={0} seed={41} />
				{tod === 'dusk' && <Cut pts={[[1490, HORIZON + 10], [1630, HORIZON + 10], [1700, 760], [1420, 760]]} fill="#f2b06e" edge={0} opacity={0.5} seed={42} />}
				{tod === 'night' && <Cut pts={[[1470, HORIZON + 12], [1530, HORIZON + 12], [1580, 760], [1420, 760]]} fill="#7d8db8" edge={0} opacity={0.35} seed={42} />}
				{/* Glenelg jetty far to the north, a thin pier on piles */}
				<g>
					<Cut pts={[[1680, HORIZON - 14], [2060, HORIZON - 10], [2060, HORIZON - 5], [1680, HORIZON - 9]]} fill={shade(p.far, 0.9)} edge={1.5} seed={43} />
					{Array.from({length: 12}, (_, i) => (
						<rect key={i} x={1690 + i * 32} y={HORIZON - 9} width={3} height={12} fill={shade(p.far, 0.9)} />
					))}
				</g>
				{/* wave lines on the open sea */}
				{Array.from({length: 9}, (_, i) => {
					const y = HORIZON + 30 + i * 22 + i * i * 2;
					const x = 1080 + ((i * 197 + f * (0.6 + i * 0.1)) % 900);
					return <Cut key={i} pts={rect(x, y, 70 + i * 10, 3 + i * 0.4, i)} fill={tod === 'night' ? '#4a5d86' : '#dfe9ee'} edge={0} boil={0.4} opacity={0.55} seed={50 + i} />;
				})}
			</Layer>
			{/* inland: houses and Norfolk Island pines above the promenade */}
			<Layer depth={0.55}>
				{[[120, 300, 230], [330, 330, 200], [700, 380, 160], [880, 420, 120], [1010, 452, 90]].map(([x, y, w], i) => (
					<g key={i}>
						<Cut pts={rect(x, y, w, 160, i)} fill={shade(p.far, 1.15)} seed={60 + i} />
						<Cut pts={[[x - 14, y + 2], [x + w / 2, y - w * 0.32], [x + w + 14, y + 2]]} fill={shade('#8a3f32', tod === 'night' ? 0.4 : tod === 'dusk' ? 0.8 : 0.95)} seed={70 + i} />
						{[0.22, 0.62].map((q, j) => (
							<g key={j}>
								<Cut pts={rect(x + w * q, y + 40, w * 0.2, w * 0.22, i * 3 + j)} fill={p.lamp ? '#f6c768' : shade(p.far, 0.8)} edge={1.5} seed={80 + i * 2 + j} />
								{p.lamp && <Glow x={x + w * q + w * 0.1} y={y + 40 + w * 0.11} r={w * 0.35} color="#ffc768" o={0.35} />}
							</g>
						))}
					</g>
				))}
				{/* Norfolk Island pines: tiered, layered silhouettes */}
				{[[60, 470, 1], [470, 500, 0.9], [960, 520, 0.6]].map(([x, base, sc], i) => (
					<g key={i}>
						<Cut pts={rect(x - 6 * sc, base - 380 * sc, 12 * sc, 380 * sc, i)} fill={shade(p.tree, 0.7)} seed={90 + i} />
						{Array.from({length: 7}, (_, t) => {
							const ty = base - 360 * sc + t * 48 * sc;
							const tw = (28 + t * 13) * sc;
							const sway = Math.sin(f / 30 + t * 0.5 + i) * 3;
							return <Cut key={t} pts={[[x - tw + sway, ty + 22 * sc], [x, ty - 8 * sc], [x + tw + sway, ty + 22 * sc], [x + tw * 0.4, ty + 14 * sc], [x - tw * 0.4, ty + 14 * sc]]} fill={t % 2 ? p.tree : shade(p.tree, 1.18)} seed={100 + i * 10 + t} />;
						})}
					</g>
				))}
			</Layer>
			{/* the seawall: near block + receding face + promenade */}
			<Layer depth={0.92}>
				<Cut pts={[[WALL_X, 430], [1150, 550], [1150, 592], [WALL_X, 760]]} fill={p.wallFace} seed={110} />
				{Array.from({length: 7}, (_, i) => {
					const t = (i + 1) / 8;
					const q = t * t * 0.4 + t * 0.6;
					const x = WALL_X + q * 590;
					return <Cut key={i} pts={[[x, 430 + q * 120], [x + 4, 430 + q * 120], [x + 4, 760 - q * 168], [x, 760 - q * 168]]} fill={shade(p.wallFace, 0.8)} edge={0} boil={0.5} seed={120 + i} />;
				})}
				{/* stains and weathering, at the foot of the wall */}
				<Cut pts={[[WALL_X, 700], [1150, 580], [1150, 592], [WALL_X, 760]]} fill={shade(p.wallFace, 0.84)} edge={0} seed={130} />
				<Cut pts={[[WALL_X - 40, 418], [1150, 545], [1150, 552], [WALL_X - 40, 432]]} fill={shade(p.wall, 1.15)} seed={131} />
				{/* promenade railing: posts and two rails receding */}
				{Array.from({length: 9}, (_, i) => {
					const t = i / 8;
					const q = t * t * 0.4 + t * 0.6;
					const x = WALL_X - 30 + q * 620;
					const top = 424 + q * 122;
					const h = 70 * (1 - q * 0.8);
					return <Cut key={i} pts={rect(x, top - h, 6 * (1 - q * 0.6), h, i, 0.5)} fill="#4a4038" edge={1.5} seed={140 + i} />;
				})}
				<Cut pts={[[WALL_X - 30, 354], [1150, 532], [1150, 535], [WALL_X - 30, 360]]} fill="#4a4038" edge={1.5} seed={150} />
				<Cut pts={[[WALL_X - 30, 390], [1150, 540], [1150, 542], [WALL_X - 30, 395]]} fill="#4a4038" edge={1.5} seed={151} />
			</Layer>
			<Layer depth={1}>
				{/* near block of the wall (cross-section) with stair to the sand */}
				<Cut pts={[[-200, 430], [WALL_X, 430], [WALL_X, 760], [-200, 760]]} fill={p.wall} seed={160} />
				{[0, 1, 2, 3].map((r) => (
					<Cut key={r} pts={rect(-200, 470 + r * 74, WALL_X + 200, 3, r, 0.6)} fill={shade(p.wall, 0.82)} edge={0} boil={0.5} seed={161 + r} />
				))}
				{[80, 260, 430].map((x, r) => (
					<Cut key={r} pts={rect(x, 430, 3, 330, r, 0.6)} fill={shade(p.wall, 0.82)} edge={0} boil={0.5} seed={170 + r} />
				))}
				<Cut pts={[[-200, 418], [WALL_X + 6, 418], [WALL_X + 6, 434], [-200, 434]]} fill={shade(p.wall, 1.18)} seed={175} />
				{/* streetlamp on the promenade: light is a child of the lamp */}
				<g>
					<Cut pts={rect(468, 170, 9, 252, 1, 0.5)} fill="#2f2924" seed={176} />
					<Cut pts={[[452, 170], [494, 170], [486, 150], [460, 150]]} fill="#2f2924" seed={177} />
					<Cut pts={[[458, 176], [488, 176], [484, 196], [462, 196]]} fill={p.lamp ? '#ffe9a8' : '#cfc7b0'} seed={178} />
					{p.lamp && (
						<>
							<Glow x={473} y={186} r={170} color="#ffd98a" o={0.55} />
							<Cone apex={[473, 196]} base={[[330, 420], [640, 420]]} color="#ffd98a" o={0.28} />
						</>
					)}
				</g>
				{/* sand */}
				<Cut pts={[[WALL_X, 760], [1150, 592], [1380, 610], [1920, 840], [2200, 860], [2200, 1300], [-200, 1300], [-200, 760]]} fill={p.sand} seed={180} />
				<Cut pts={[[WALL_X, 760], [1150, 592], [1150, 606], [WALL_X + 120, 778], [WALL_X, 790]]} fill={p.sandDark} edge={0} seed={181} />
				{/* wet sand band and foam at the waterline */}
				<Cut pts={[[1150, 592], [1380, 610], [1920, 840], [2200, 860], [2200, 900], [1900, 880], [1340, 622], [1150, 600]]} fill={shade(p.sand, 0.86)} edge={0} seed={182} />
				{[0, 1].map((i) => {
					const o = Math.sin(f / 26 + i * 2.2) * 14;
					return <Cut key={i} pts={[[1180 + o, 598 + i * 5], [1390 + o, 616 + i * 6], [1930 + o * 2, 852 + i * 10], [1930 + o * 2, 862 + i * 10], [1380 + o, 626 + i * 6], [1180 + o, 606 + i * 5]]} fill="#f3efe4" edge={0} opacity={0.8} seed={183 + i} />;
				})}
			</Layer>
		</>
	);
};

// Foreground: seaweed, shells and grass tufts that move faster than the action plane.
export const BeachFore: React.FC<{tod: Tod}> = ({tod}) => {
	const f = useCurrentFrame();
	const dark = tod === 'night' ? 0.45 : tod === 'dusk' ? 0.8 : 1;
	return (
		<Layer depth={1.35}>
			<Cut pts={[[-200, 1010], [500, 990], [1100, 1020], [2200, 1000], [2200, 1400], [-200, 1400]]} fill={shade('#c9a77b', dark)} seed={200} />
			{[[160, 1000], [880, 1014], [1520, 1004]].map(([x, y], i) => (
				<g key={i}>
					{Array.from({length: 5}, (_, j) => {
						const sway = Math.sin(f / 18 + j + i) * 6;
						return <Cut key={j} pts={[[x + j * 14 - 6, y], [x + j * 14 + sway, y - 70 - j * 8], [x + j * 14 + 6, y]]} fill={shade('#6f7a3c', dark * (j % 2 ? 1 : 0.85))} seed={210 + i * 10 + j} />;
					})}
				</g>
			))}
			<Cut pts={[[1220, 1040], [1300, 1028], [1340, 1046], [1260, 1056]]} fill={shade('#4f5a2e', dark)} seed={240} />
			<Cut pts={ngon(640, 1040, 16, 10, 7, 4)} fill={shade('#e8d9c4', dark)} seed={241} />
		</Layer>
	);
};
