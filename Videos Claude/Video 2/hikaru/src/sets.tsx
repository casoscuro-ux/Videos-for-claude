import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cone, Cut, Glow, Label, Layer, ngon, Pt, rect, rnd, strip, W} from './kit/paper';
import {shade} from './kit/Person';
import {SERIF} from './kit/fonts';

export const FLOOR = 1430;
// Palette borrowed from the Earth reference: deep navy, royal blue, saturated green, mustard
export const NAVY = '#0c1356';
export const GOLD = '#f2b632';
export const MAROON = '#7a2433';

// 4-point sparkle star
const star = (x: number, y: number, r: number): Pt[] => [[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]];

// Navy "space" backdrop: big translucent discs, concentric orbit rings, twinkling sparkles.
export const SpaceBg: React.FC<{seed?: number; tint?: string}> = ({seed = 0, tint = NAVY}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Layer depth={0} shadow={false}>
				<rect x={-600} y={-600} width={W + 1200} height={3200} fill={tint} />
			</Layer>
			<Layer depth={0.15} shadow={false}>
				<Cut pts={ngon(860, 160, 480, 480, 22, seed)} fill="#1a2390" opacity={0.55} edge={0} boil={0.6} seed={seed + 1} />
				<Cut pts={ngon(120, 1500, 640, 640, 24, seed + 1)} fill="#18208a" opacity={0.5} edge={0} boil={0.6} seed={seed + 2} />
				{[700, 980, 1260].map((r, i) => (
					<ellipse key={i} cx={540} cy={900} rx={r} ry={r} fill="none" stroke="#3343b8" strokeWidth={3} opacity={0.35} />
				))}
			</Layer>
			<Layer depth={0.3} shadow={false}>
				{Array.from({length: 46}, (_, i) => {
					const x = (rnd(seed, i, 1) * 0.5 + 0.5) * 1400 - 160;
					const y = (rnd(seed, i, 2) * 0.5 + 0.5) * 2300 - 200;
					const tw = 0.55 + 0.45 * Math.sin(f / 9 + i * 1.7);
					const r = (i % 5 === 0 ? 12 : 6) * tw;
					return <Cut key={i} pts={star(x, y, r)} fill={['#ffffff', '#f7c948', '#8fd8ff'][i % 3]} edge={0} boil={0.3} seed={seed + 10 + i} />;
				})}
			</Layer>
		</>
	);
};

// Paper card with typed text (dates, labels)
export const Card: React.FC<{x: number; y: number; text: string; p?: number; r?: number; size?: number; color?: string; ink?: string; font?: string; seed?: number}> = ({x, y, text, p = 1, r = -3, size = 56, color = '#f4ecd8', ink = '#7a1f2a', font = SERIF, seed = 1}) => {
	const w = text.length * size * 0.62 + 60;
	const h = size * 1.6;
	return (
		<g transform={`translate(${x} ${y - (1 - p) * 60}) rotate(${r}) scale(${0.6 + 0.4 * p})`} opacity={p}>
			<Cut pts={rect(-w / 2, -h / 2, w, h, seed, 4)} fill={color} seed={seed} />
			<Label x={0} y={size * 0.36} text={text} size={size} color={ink} font={font} weight={700} />
		</g>
	);
};

// Tournament hall back wall: dark blue panels, hanging banners with a gold king, lamps that own their light
export const Hall: React.FC<{lamps?: number[]; banner?: boolean; wall?: string}> = ({lamps = [260, 820], banner = true, wall = '#16245e'}) => {
	const f = useCurrentFrame();
	return (
		<>
			<Layer depth={0.6} shadow={false}>
				<rect x={-600} y={-600} width={W + 1200} height={FLOOR + 600} fill={wall} />
				{Array.from({length: 9}, (_, i) => (
					<Cut key={i} pts={rect(-500 + i * 260, 120, 12, FLOOR - 120, i, 2)} fill={shade(wall, 0.8)} edge={0} boil={0.4} seed={3000 + i} />
				))}
				{banner &&
					[-120, 540, 1200].map((x, i) => (
						<g key={i} transform={`rotate(${Math.sin(f / 50 + i) * 0.8} ${x} 0)`}>
							<Cut pts={[[x - 110, -20], [x + 110, -20], [x + 110, 360], [x, 420], [x - 110, 360]]} fill={i === 1 ? MAROON : '#24357f'} seed={3010 + i} />
							<Cut pts={[[x - 34, 300], [x + 34, 300], [x + 26, 270], [x + 14, 200], [x + 30, 180], [x + 8, 160], [x + 8, 140], [x - 8, 140], [x - 8, 160], [x - 30, 180], [x - 14, 200], [x - 26, 270]]} fill={GOLD} seed={3020 + i} />
						</g>
					))}
			</Layer>
			<Layer depth={0.8} shadow={false}>
				{lamps.map((x, i) => (
					<g key={i}>
						<Cut pts={strip([x, -400], [x, 470], 4)} fill="#0b0f2a" edge={0} seed={3030 + i} />
						<Cone apex={[x, 520]} base={[[x - 330, FLOOR], [x + 330, FLOOR]]} color="#ffe6a8" o={0.22} />
						<Glow x={x} y={515} r={180} color="#ffe2a0" o={0.5} />
						<Cut pts={[[x - 70, 520], [x - 24, 466], [x + 24, 466], [x + 70, 520]]} fill="#1d2a4a" seed={3040 + i} />
						<Cut pts={[[x - 50, 520], [x + 50, 520], [x + 34, 530], [x - 34, 530]]} fill="#fff2c4" edge={0} seed={3050 + i} />
					</g>
				))}
			</Layer>
			<Layer depth={1}>
				<Cut pts={[[-600, FLOOR - 30], [W + 600, FLOOR - 30], [W + 600, 2600], [-600, 2600]]} fill="#7d2430" seed={3060} />
				{Array.from({length: 12}, (_, i) => (
					<Cut key={i} pts={[[-500 + i * 190, FLOOR - 30], [-490 + i * 190, FLOOR - 30], [-700 + i * 260, 2600], [-690 + i * 260, 2600]]} fill="#6a1d28" edge={0} boil={0.4} seed={3070 + i} />
				))}
			</Layer>
		</>
	);
};

// Foreground audience: heads and shoulders, darkest layer, parallax faster than the stage.
export const Audience: React.FC<{y?: number; seed?: number; phones?: boolean}> = ({y = 1800, seed = 0, phones = true}) => {
	const f = useCurrentFrame();
	return (
		<Layer depth={1.25} shadow={false}>
			{Array.from({length: 9}, (_, i) => {
				const x = -160 + i * 175 + rnd(seed, i) * 30;
				const yy = y + (i % 2) * 40 + Math.sin(f / 20 + i) * 3;
				return (
					<g key={i}>
						<Cut pts={[[x - 110, yy + 300], [x - 96, yy + 70], [x - 40, yy + 30], [x + 40, yy + 30], [x + 96, yy + 70], [x + 110, yy + 300]]} fill="#0a0c1f" edge={2} edgeColor="#2b3166" seed={seed + 3100 + i} />
						<Cut pts={ngon(x, yy - 30, 54, 62, 11, seed + i)} fill="#0a0c1f" edge={2} edgeColor="#2b3166" seed={seed + 3120 + i} />
						{phones && i % 3 === 1 && (
							<g>
								<Cut pts={rect(x + 40, yy - 120 - (i % 2) * 20, 46, 76, i)} fill="#14183a" edge={2} edgeColor="#2b3166" seed={seed + 3140 + i} />
								<Cut pts={rect(x + 46, yy - 114 - (i % 2) * 20, 34, 56, i + 1, 1)} fill="#9ad3ff" edge={0} seed={seed + 3160 + i} opacity={0.85} />
								<Glow x={x + 63} y={yy - 86 - (i % 2) * 20} r={60} color="#9ad3ff" o={0.35} />
							</g>
						)}
					</g>
				);
			})}
		</Layer>
	);
};

// Plain wooden chair, side view, seat top at seatY. facing 1 = character faces right.
export const SEAT = 118; // seat height above floor at scale 1
export const Chair: React.FC<{x: number; floor?: number; s?: number; facing?: 1 | -1; color?: string}> = ({x, floor = FLOOR, s = 1, facing = 1, color = '#6b4328'}) => (
	<g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`}>
		<Cut pts={rect(-60, -SEAT, 120, 16, 1)} fill={color} seed={3200} />
		<Cut pts={rect(-56, -SEAT + 14, 12, SEAT - 14, 2)} fill={shade(color)} seed={3201} />
		<Cut pts={rect(44, -SEAT + 14, 12, SEAT - 14, 3)} fill={shade(color)} seed={3202} />
		<Cut pts={[[-62, -SEAT], [-50, -SEAT], [-58, -SEAT - 190], [-72, -SEAT - 188]]} fill={color} seed={3203} />
		<Cut pts={rect(-70, -SEAT - 160, 20, 70, 4)} fill={shade(color, 0.9)} seed={3204} />
	</g>
);

// Table with tablecloth front; top surface at floor - TABLE*s
export const TABLE = 235;
export const Table: React.FC<{x: number; w: number; floor?: number; s?: number; cloth?: string}> = ({x, w, floor = FLOOR, s = 1, cloth = '#efe6d2'}) => {
	const top = floor - TABLE * s;
	return (
		<g>
			<Cut pts={rect(x - w / 2 + 20, top + 20, 18 * s, TABLE * s - 20, 1)} fill="#4a2e1c" seed={3300} />
			<Cut pts={rect(x + w / 2 - 38, top + 20, 18 * s, TABLE * s - 20, 2)} fill="#4a2e1c" seed={3301} />
			<Cut pts={rect(x - w / 2, top, w, 26 * s, 3)} fill="#7a4d2e" seed={3302} />
			<Cut pts={[[x - w / 2 + 6, top + 22 * s], [x + w / 2 - 6, top + 22 * s], [x + w / 2 - 14, top + 110 * s], [x - w / 2 + 14, top + 110 * s]]} fill={cloth} seed={3303} />
			{Array.from({length: Math.floor(w / 90)}, (_, i) => (
				<Cut key={i} pts={strip([x - w / 2 + 50 + i * 90, top + 30 * s], [x - w / 2 + 46 + i * 90, top + 104 * s], 3)} fill={shade(cloth, 0.88)} edge={0} boil={0.4} seed={3310 + i} />
			))}
		</g>
	);
};

// Small table flag on a stick
export const Flag: React.FC<{x: number; y: number; kind: 'usa' | 'ind' | 'nor'; s?: number}> = ({x, y, kind, s = 1}) => {
	const f = useCurrentFrame();
	const wv = Math.sin(f / 8 + x) * 3;
	const fl = (pts: Pt[]) => pts.map(([a, b]) => [x + a * s, y + b * s + (a / 70) * wv] as Pt);
	return (
		<g>
			<Cut pts={strip([x, y], [x, y - 120 * s], 4 * s)} fill="#c9b48a" edge={1} seed={3400} />
			{kind === 'usa' && (
				<>
					<Cut pts={fl([[0, -120], [76, -120], [76, -70], [0, -70]])} fill="#c8323a" seed={3401} />
					{[0, 2, 4].map((i) => (
						<Cut key={i} pts={fl([[0, -113 + i * 9], [76, -113 + i * 9], [76, -108 + i * 9], [0, -108 + i * 9]])} fill="#f4f0e6" edge={0} seed={3402 + i} />
					))}
					<Cut pts={fl([[0, -120], [32, -120], [32, -95], [0, -95]])} fill="#2a3b7a" edge={0} seed={3408} />
				</>
			)}
			{kind === 'ind' && (
				<>
					<Cut pts={fl([[0, -120], [76, -120], [76, -103], [0, -103]])} fill="#f08a2b" seed={3410} />
					<Cut pts={fl([[0, -103], [76, -103], [76, -87], [0, -87]])} fill="#f4f0e6" edge={0} seed={3411} />
					<Cut pts={fl([[0, -87], [76, -87], [76, -70], [0, -70]])} fill="#2f8a3e" edge={0} seed={3412} />
					<Cut pts={ngon(x + 38 * s, y - 95 * s + wv * 0.5, 6 * s, 6 * s, 8)} fill="#2a3b8a" edge={0} seed={3413} />
				</>
			)}
			{kind === 'nor' && (
				<>
					<Cut pts={fl([[0, -120], [76, -120], [76, -70], [0, -70]])} fill="#c8323a" seed={3420} />
					<Cut pts={fl([[20, -120], [32, -120], [32, -70], [20, -70]])} fill="#f4f0e6" edge={0} seed={3421} />
					<Cut pts={fl([[0, -101], [76, -101], [76, -89], [0, -89]])} fill="#f4f0e6" edge={0} seed={3422} />
					<Cut pts={fl([[23, -120], [29, -120], [29, -70], [23, -70]])} fill="#2a3b7a" edge={0} seed={3423} />
					<Cut pts={fl([[0, -98], [76, -98], [76, -92], [0, -92]])} fill="#2a3b7a" edge={0} seed={3424} />
				</>
			)}
		</g>
	);
};

// Golden crown, 2.5D: lit front, shaded side, jewels
export const Crown: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{glow > 0 && <Glow x={0} y={-40} r={260} color="#ffd86a" o={0.6 * glow} />}
		<Cut pts={[[-90, 0], [90, 0], [104, -100], [52, -50], [0, -128], [-52, -50], [-104, -100]]} fill={GOLD} seed={3500} />
		<Cut pts={[[30, 0], [90, 0], [104, -100], [52, -50], [40, -70]]} fill="#d1912a" edge={0} seed={3501} />
		<Cut pts={rect(-92, -14, 184, 20, 2)} fill="#e09a2a" seed={3502} />
		{[-104, 0, 104].map((cx, i) => (
			<Cut key={i} pts={ngon(cx, i === 1 ? -132 : -104, 12, 12, 8, i)} fill="#f4ecd8" seed={3503 + i} />
		))}
		{[-50, 0, 50].map((cx, i) => (
			<Cut key={i} pts={ngon(cx, -4, 10, 9, 7, i)} fill={['#c33a3a', '#2e6bd1', '#2f9a52'][i]} edge={1.5} seed={3510 + i} />
		))}
	</g>
);

export const Trophy: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<Cut pts={rect(-50, -30, 100, 30, 1)} fill="#5a3a24" seed={3600} />
		<Cut pts={[[-14, -30], [14, -30], [10, -80], [-10, -80]]} fill={GOLD} seed={3601} />
		<Cut pts={[[-60, -170], [60, -170], [48, -110], [18, -82], [-18, -82], [-48, -110]]} fill={GOLD} seed={3602} />
		<Cut pts={[[-60, -160], [-92, -150], [-84, -110], [-50, -110], [-56, -124], [-74, -126], [-74, -144]]} fill="#d1912a" seed={3603} />
		<Cut pts={[[60, -160], [92, -150], [84, -110], [50, -110], [56, -124], [74, -126], [74, -144]]} fill="#d1912a" seed={3604} />
		<Cut pts={[[-40, -162], [-20, -162], [-24, -110], [-36, -116]]} fill="#ffe7a0" edge={0} seed={3605} />
	</g>
);

// Podium block with a number; top at floor - h
export const Podium: React.FC<{x: number; w: number; h: number; n: string; floor?: number; color?: string}> = ({x, w, h, n, floor = FLOOR, color = '#e2b23a'}) => (
	<g>
		<Cut pts={rect(x - w / 2, floor - h, w, h, n.charCodeAt(0), 3)} fill={color} seed={3700 + n.charCodeAt(0)} />
		<Cut pts={rect(x + w / 2 - w * 0.22, floor - h + 6, w * 0.2, h - 12, 9, 2)} fill={shade(color, 0.85)} edge={0} seed={3710 + n.charCodeAt(0)} />
		<Cut pts={rect(x - w / 2 - 8, floor - h - 16, w + 16, 22, 3)} fill={shade(color, 0.92)} seed={3720 + n.charCodeAt(0)} />
		<Label x={x - 10} y={floor - h / 2 + 40} text={n} size={Math.min(130, h * 0.6)} color="#4a2a12" font={SERIF} weight={700} />
	</g>
);

// Staircase going up to the right: n steps from (x0, floor)
export const stepTop = (x0: number, i: number, sw = 150, sh = 110, floor = FLOOR): Pt => [x0 + i * sw + sw / 2, floor - (i + 1) * sh];
export const Stairs: React.FC<{x0: number; n: number; sw?: number; sh?: number; floor?: number}> = ({x0, n, sw = 150, sh = 110, floor = FLOOR}) => (
	<g>
		{Array.from({length: n}, (_, i) => (
			<g key={i}>
				<Cut pts={rect(x0 + i * sw, floor - (i + 1) * sh, (n - i) * sw, sh, i, 2)} fill={i % 2 ? '#3b4fb8' : '#3346a8'} seed={3800 + i} />
				<Cut pts={rect(x0 + i * sw - 6, floor - (i + 1) * sh - 10, sw + 12, 16, i + 20, 2)} fill="#6f84e6" seed={3820 + i} />
			</g>
		))}
	</g>
);
