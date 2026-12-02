import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, k, Layer, ngon, Pt, rect, rnd, Stage, strip, useCam, useStageCam, W, H} from './kit/paper';

// ---------- palette (dusk, saturated, hue-shifted shadows) ----------
const C = {
	sky0: '#2a1a8f', sky1: '#8a2fd1', sky2: '#ff4f81', sky3: '#ffb23c', sun: '#ffe14d',
	sea0: '#1d2fa0', sea1: '#2a48c9', seaHi: '#ff9fd0',
	grass: '#17c25a', grassD: '#0e9e6e', grassS: '#4a2bb0', cliff: '#7b4dff', cliffD: '#4a2bb0',
	wallA: '#ffc23c', wallB: '#3ad1e8', wallC: '#ff9f1c', wallD: '#f4ecd8', roofA: '#ff3d6e', roofB: '#7b4dff', roofC: '#ff4f81',
	shadow: '#5a2bb8', win: '#2a1a6e', winLit: '#ffe14d', wood: '#a0522d', white: '#fff4e6', red: '#ff3d4f',
};
const ol = (r: number) => `url(#ol${r})`;

// One outline filter per thickness: the outline wraps the union silhouette of a whole object group.
const Defs: React.FC = () => (
	<defs>
		{[3, 4, 5, 6, 7].map((r) => (
			<filter key={r} id={`ol${r}`} x="-20%" y="-20%" width="140%" height="140%">
				<feMorphology in="SourceAlpha" operator="dilate" radius={r} result="dil" />
				<feFlood floodColor="#fff8ec" />
				<feComposite in2="dil" operator="in" result="edge" />
				<feOffset in="dil" dx={r * 0.8} dy={r * 1.2} result="off" />
				<feFlood floodColor="#2a1060" floodOpacity="0.35" />
				<feComposite in2="off" operator="in" result="shadow" />
				<feMerge>
					<feMergeNode in="shadow" />
					<feMergeNode in="edge" />
					<feMergeNode in="SourceGraphic" />
				</feMerge>
			</filter>
		))}
		<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor={C.sky0} />
			<stop offset="0.45" stopColor={C.sky1} />
			<stop offset="0.75" stopColor={C.sky2} />
			<stop offset="1" stopColor={C.sky3} />
		</linearGradient>
	</defs>
);

// View angle of an object seen from the camera (radians, + = object right of camera) and camera height factor.
const useView = (x: number, y: number, depth = 1) => {
	const c = useStageCam();
	const a = Math.atan((x - (W / 2 + c.x * depth)) / 900);
	const v = Math.max(-1, Math.min(1, (y - (H / 2 + c.y * depth)) / 900)); // + = object below camera (camera looks down on it)
	return {a, v};
};

// ---------- house: box with gable roof; the visible side face depends on the camera ----------
const House: React.FC<{x: number; y: number; w: number; d: number; h: number; wall: string; roof: string; seed: number; lit: number; chimney?: boolean; depth?: number; awning?: string}> = ({x, y, w, d, h, wall, roof, seed, lit, chimney, depth = 1, awning}) => {
	const f = useCurrentFrame();
	const {a, v} = useView(x, y, depth);
	const fw = w * Math.cos(a);
	const sw = d * Math.abs(Math.sin(a)) * 1.4;
	const side = a < 0 ? 1 : -1; // object left of camera -> we see its right side
	const L = x - fw / 2;
	const R = x + fw / 2;
	const sx0 = side > 0 ? R : L;
	const sx1 = sx0 + side * sw;
	const lift = sw * 0.35; // receding edge rises slightly (eye level above the houses)
	const ridge = h * 0.55;
	const top = 0.25 + 0.75 * Math.max(0, v); // roof slope shows more from above
	const winC = (i: number) => (lit > (i * 0.27 + rnd(seed, i) * 0.1) ? C.winLit : C.win);
	return (
		<g filter={ol(depth > 1 ? 7 : 5)}>
			{/* side wall + side roof slope */}
			{sw > 2 && (
				<>
					<Cut pts={[[sx0, y], [sx1, y - lift], [sx1, y - h - lift], [sx0, y - h]]} fill={shadeTo(wall)} seed={seed + 1} />
					<Cut pts={[[sx0, y - h], [sx1, y - h - lift], [sx1 - side * 4, y - h - ridge * top - lift], [x, y - h - ridge * top]]} fill={shadeTo(roof)} seed={seed + 2} />
					{sw > 30 && <Cut pts={rect(Math.min(sx0, sx1) + sw * 0.3, y - h * 0.7 - lift / 2, sw * 0.35, h * 0.3, seed, 1)} fill={winC(3)} seed={seed + 3} />}
				</>
			)}
			{/* front wall, gable, door, windows */}
			<Cut pts={[[L, y], [R, y], [R, y - h], [L, y - h]]} fill={wall} seed={seed + 4} />
			<Cut pts={[[L - 10, y - h + 4], [R + 10, y - h + 4], [x, y - h - ridge]]} fill={roof} seed={seed + 5} />
			<Cut pts={[[x - fw * 0.06, y - h - ridge * 0.55], [x + fw * 0.06, y - h - ridge * 0.55], [x + fw * 0.06, y - h - ridge * 0.35], [x - fw * 0.06, y - h - ridge * 0.35]]} fill={winC(2)} seed={seed + 6} />
			<Cut pts={rect(x - fw * 0.12, y - h * 0.5, fw * 0.24, h * 0.5, seed + 1, 1)} fill={C.wood} seed={seed + 7} />
			{[-1, 1].map((s, i) => (
				<g key={i}>
					<Cut pts={rect(x + s * fw * 0.3 - fw * 0.1, y - h * 0.78, fw * 0.2, h * 0.28, seed + i, 1)} fill={winC(i)} seed={seed + 8 + i} />
					{lit > i * 0.27 + rnd(seed, i) * 0.1 && <Glow x={x + s * fw * 0.3} y={y - h * 0.64} r={fw * 0.35} color={C.winLit} o={0.4} />}
				</g>
			))}
			{/* shading strip on the wall away from the sun (sun is to the left) */}
			<Cut pts={[[R - fw * 0.08, y], [R, y], [R, y - h], [R - fw * 0.08, y - h]]} fill={shadeTo(wall, 0.85)} seed={seed + 11} opacity={0.6} />
			{awning && (
				<g>
					{Array.from({length: 6}, (_, i) => (
						<Cut key={i} pts={[[L - 6 + (i * (fw + 12)) / 6, y - h * 0.56], [L - 6 + ((i + 1) * (fw + 12)) / 6, y - h * 0.56], [L - 6 + ((i + 1) * (fw + 12)) / 6 + 6, y - h * 0.4 + Math.sin(f / 12 + i) * 3], [L - 6 + (i * (fw + 12)) / 6 + 6, y - h * 0.4 + Math.sin(f / 12 + i) * 3]]} fill={i % 2 ? C.white : awning} seed={seed + 20 + i} />
					))}
				</g>
			)}
			{chimney && (
				<g>
					<Cut pts={rect(x + fw * 0.18, y - h - ridge * 0.9, fw * 0.12, ridge * 0.6, seed, 1)} fill={C.roofB} seed={seed + 12} />
					{[0, 1, 2].map((i) => {
						const t = ((f / 70 + i / 3) % 1);
						return <Cut key={i} pts={ngon(x + fw * 0.24 + t * 60, y - h - ridge * 0.95 - t * 160, 14 + t * 26, 12 + t * 20, 9, i)} fill="#f2e6ff" opacity={0.8 * (1 - t)} seed={seed + 13 + i} />;
					})}
				</g>
			)}
		</g>
	);
};

// hue-shifted shade: mix toward the shadow violet instead of black
const shadeTo = (hex: string, t = 0.6) => {
	const a = parseInt(hex.slice(1), 16);
	const b = parseInt(C.shadow.slice(1), 16);
	const m = (s: number) => Math.round(((a >> s) & 255) * t + ((b >> s) & 255) * (1 - t));
	return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
};

// ---------- lighthouse: tapered cylinder; door and windows slide around it with the camera ----------
const LH = {x: 1150, y: 1000, h: 640, r0: 92, r1: 64};
const Lighthouse: React.FC = () => {
	const f = useCurrentFrame();
	const {a, v} = useView(LH.x, LH.y - LH.h / 2);
	const r = (t: number) => LH.r0 + (LH.r1 - LH.r0) * t; // t: 0 bottom .. 1 top
	const yy = (t: number) => LH.y - LH.h * t;
	const band = (t0: number, t1: number, fill: string, sd: number) => <Cut key={sd} pts={[[LH.x - r(t0), yy(t0)], [LH.x + r(t0), yy(t0)], [LH.x + r(t1), yy(t1)], [LH.x - r(t1), yy(t1)]]} fill={fill} seed={sd} boil={0.6} />;
	// features on the cylinder surface: [angle around (0 = facing sea/camera start), height t, w, h]
	const feats: [number, number, number, number, string][] = [
		[0.2, 0.0, 46, 90, C.wood],
		[0.2, 0.42, 26, 46, C.win],
		[2.1, 0.3, 24, 40, C.win],
		[-1.7, 0.62, 22, 38, C.win],
		[1.1, 0.72, 20, 34, C.win],
	];
	const top = 0.3 + 0.7 * Math.max(0, v);
	// lamp beam: rotating around the vertical axis; projected length shrinks when it points at/away from the camera
	const beta = f / 26;
	const rel = beta - a;
	const lampY = yy(1) - 70;
	const toward = Math.max(0, Math.cos(rel)); // beam pointing to camera -> flash
	const len = 1500 * Math.sin(rel);
	return (
		<g>
			{/* beam belongs to the lamp: drawn from its centre */}
			<polygon points={`${LH.x},${lampY} ${LH.x + len},${lampY - 120} ${LH.x + len},${lampY + 120}`} fill="#fff6c4" opacity={0.28} style={{mixBlendMode: 'screen'}} />
			<g filter={ol(5)}>
				{band(0, 1, C.white, 7000)}
				{[0.12, 0.42, 0.72].map((t, i) => band(t, t + 0.14, C.red, 7001 + i))}
				{/* shaded half of the cylinder: the far side from the sun (left) */}
				<Cut pts={[[LH.x + r(0) * 0.35, yy(0)], [LH.x + r(0), yy(0)], [LH.x + r(1), yy(1)], [LH.x + r(1) * 0.35, yy(1)]]} fill={C.shadow} opacity={0.35} seed={7010} boil={0.5} />
				<Cut pts={[[LH.x - r(0) * 0.92, yy(0)], [LH.x - r(0) * 0.78, yy(0)], [LH.x - r(1) * 0.78, yy(1)], [LH.x - r(1) * 0.92, yy(1)]]} fill="#ffd9a0" opacity={0.8} seed={7011} boil={0.5} />
				{feats.map(([phi, t, fw, fh, col], i) => {
					const c = Math.cos(phi - a);
					if (c < 0.12) return null; // on the hidden half
					const cx = LH.x + r(t) * Math.sin(phi - a);
					const ww = fw * c;
					const lit = col === C.win && f > 120 + i * 40;
					return (
						<g key={i}>
							<Cut pts={rect(cx - ww / 2, yy(t) - fh - (t === 0 ? 0 : 10), ww, fh, i, 1)} fill={lit ? C.winLit : col} seed={7020 + i} />
							{lit && <Glow x={cx} y={yy(t) - fh / 2 - 10} r={50} color={C.winLit} o={0.4} />}
						</g>
					);
				})}
				{/* gallery: its top surface shows more when the camera is higher */}
				<Cut pts={[[LH.x - r(1) - 40, yy(1) + 6], [LH.x + r(1) + 40, yy(1) + 6], [LH.x + r(1) + 46, yy(1) - 6 - 22 * top], [LH.x - r(1) - 46, yy(1) - 6 - 22 * top]]} fill={C.roofB} seed={7030} />
				{Array.from({length: 9}, (_, i) => {
					const phi = (i / 9) * Math.PI * 2;
					const c = Math.cos(phi - a);
					if (c < 0) return null;
					const px = LH.x + (r(1) + 40) * Math.sin(phi - a);
					return <Cut key={i} pts={strip([px, yy(1) - 6], [px, yy(1) - 50], 5)} fill={C.shadow} seed={7031 + i} boil={0.4} />;
				})}
				<Cut pts={rect(LH.x - r(1) - 44, yy(1) - 56, (r(1) + 44) * 2, 8, 1, 1)} fill={C.shadow} seed={7045} />
				{/* lamp room glass + lamp + dome */}
				<Cut pts={rect(LH.x - 52, yy(1) - 130, 104, 124, 2, 2)} fill="#ffe9a8" seed={7046} />
				{[-1, 0, 1].map((s, i) => (
					<Cut key={i} pts={strip([LH.x + s * 52 * Math.cos(a + s * 0.5), yy(1) - 130], [LH.x + s * 52 * Math.cos(a + s * 0.5), yy(1) - 6], 6)} fill={C.shadow} seed={7047 + i} boil={0.4} />
				))}
				<Cut pts={[[LH.x - 66, yy(1) - 128], [LH.x + 66, yy(1) - 128], [LH.x + 34, yy(1) - 182], [LH.x, yy(1) - 196], [LH.x - 34, yy(1) - 182]]} fill={C.red} seed={7050} />
				<Cut pts={strip([LH.x, yy(1) - 196], [LH.x, yy(1) - 236], 6, 3)} fill={C.shadow} seed={7051} />
			</g>
			<Glow x={LH.x} y={lampY} r={180 + 260 * toward ** 4} color="#fff3b0" o={0.55 + 0.4 * toward ** 6} />
		</g>
	);
};

// ---------- small fishing boat (bobbing) ----------
const Boat: React.FC<{x: number; y: number; s: number; hull: string; seed: number}> = ({x, y, s, hull, seed}) => {
	const f = useCurrentFrame();
	const bob = Math.sin(f / 16 + seed) * 6;
	const rot = Math.sin(f / 20 + seed) * 3;
	return (
		<g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`} filter={ol(3)}>
			<Cut pts={[[-90, -20], [100, -20], [76, 18], [-70, 18]]} fill={hull} seed={seed} />
			<Cut pts={[[-90, -20], [100, -20], [96, -12], [-88, -12]]} fill={C.white} seed={seed + 1} />
			<Cut pts={rect(-40, -66, 60, 46, seed, 1)} fill={C.wallD} seed={seed + 2} />
			<Cut pts={rect(-30, -58, 18, 16, seed + 1, 1)} fill={f > 160 ? C.winLit : C.win} seed={seed + 3} />
			<Cut pts={strip([40, -20], [40, -130], 5, 3)} fill={C.wood} seed={seed + 4} />
			<Cut pts={[[44, -124], [44, -60], [90, -64]]} fill={C.wallD} seed={seed + 5} />
		</g>
	);
};

const Gull: React.FC<{x: number; y: number; s: number; seed: number}> = ({x, y, s, seed}) => {
	const f = useCurrentFrame();
	const fl = Math.sin(f / 4 + seed) * 18;
	return (
		<g transform={`translate(${x + f * 2.2} ${y + Math.sin(f / 30 + seed) * 20}) scale(${s})`} filter={ol(2)}>
			<Cut pts={[[-50, -fl], [-14, -4], [0, 4], [14, -4], [50, -fl], [10, 6], [0, 12], [-10, 6]]} fill={C.white} seed={seed} boil={0.5} />
		</g>
	);
};

// ---------- the shot ----------
export const Faro: React.FC = () => {
	const f = useCurrentFrame();
	// establishing -> truck right through the village -> pass the lighthouse (orbit feel) -> crane up to the lamp
	const cam = useCam([
		[0, -260, 260, 1.0],
		[150, 120, 160, 1.12],
		[300, 620, 20, 1.3],
		[450, 660, -560, 1.55],
	]);
	const sunY = k(f, [0, 450], [880, 1010], (x) => x);
	const dusk = k(f, [0, 450], [0, 1], (x) => x);
	const lit = k(f, [60, 330], [0, 1.2], (x) => x);
	return (
		<Stage cam={cam}>
			<Defs />
			{/* sky (fixed) */}
			<Layer depth={0} shadow={false}>
				<rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
				<rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#120a4a" opacity={dusk * 0.45} />
				{Array.from({length: 40}, (_, i) => (
					<Cut key={i} pts={ngon((rnd(i, 1) * 0.5 + 0.5) * W, (rnd(i, 2) * 0.5 + 0.5) * 700, 3 + (i % 3), 3 + (i % 3), 5, i)} fill="#fff8d0" opacity={dusk * (0.5 + 0.5 * Math.sin(f / 8 + i))} seed={i} boil={0.3} />
				))}
			</Layer>
			{/* sun + far clouds */}
			<Layer depth={0.12} shadow={false}>
				<Glow x={300} y={sunY} r={420} color={C.sun} o={0.6} />
				<g filter={ol(3)}>
					<Cut pts={ngon(300, sunY, 120, 120, 22, 1, 0.03)} fill={C.sun} seed={7100} />
				</g>
				{[[120, 420, 1], [760, 300, 1.3], [520, 620, 0.8]].map(([x, y, s], i) => (
					<g key={i} transform={`translate(${x + f * 0.25 * (i + 1)} ${y}) scale(${s})`} filter={ol(3)}>
						<Cut pts={[[-180, 30], [-150, -20], [-80, -40], [-30, -80], [40, -70], [90, -30], [170, -20], [200, 30]]} fill="#ffb3d1" seed={7110 + i} />
						<Cut pts={[[-180, 30], [200, 30], [170, 10], [-150, 10]]} fill="#c45ab8" seed={7120 + i} />
					</g>
				))}
			</Layer>
			{/* sea */}
			<Layer depth={0.55} shadow={false}>
				<Cut pts={[[-600, 900], [1800, 900], [1800, 2600], [-600, 2600]]} fill={C.sea1} seed={7200} boil={0.5} />
				{Array.from({length: 7}, (_, i) => {
					const y = 920 + i * 70;
					const off = Math.sin(f / 20 + i) * 30 + (i % 2 ? f * 0.6 : -f * 0.6);
					return <Cut key={i} pts={Array.from({length: 18}, (_, j) => [-700 + j * 160 + (off % 160), y + (j % 2 ? 8 : -8)] as Pt).concat([[2100, y + 60], [-700, y + 60]])} fill={i % 2 ? C.sea0 : '#2440b8'} opacity={0.7} seed={7210 + i} boil={0.5} />;
				})}
				{/* sun reflection streaks */}
				{Array.from({length: 8}, (_, i) => (
					<Cut key={i} pts={rect(250 + Math.sin(f / 9 + i) * 30 - (60 - i * 6), 930 + i * 34, 120 - i * 12, 7, i, 1)} fill={C.seaHi} opacity={0.8 * (1 - dusk * 0.6)} seed={7230 + i} />
				))}
				<Boat x={180 + f * 0.4} y={1080} s={0.7} hull={C.roofA} seed={7300} />
				<Boat x={700 - f * 0.3} y={1180} s={0.9} hull={C.wallB} seed={7310} />
			</Layer>
			{/* village hill + houses + lighthouse cliff */}
			<Layer depth={1} shadow={false}>
				<g filter={ol(5)}>
					<Cut pts={[[-700, 1350], [-300, 1240], [100, 1200], [500, 1120], [850, 1040], [1000, 1000], [1400, 990], [1700, 1060], [1900, 2600], [-700, 2600]]} fill={C.grass} seed={7400} />
				</g>
				<Cut pts={[[1000, 1000], [1400, 990], [1700, 1060], [1700, 1300], [1500, 1280], [1300, 1400], [1080, 1300]]} fill={C.cliff} seed={7401} />
				<Cut pts={[[1300, 1400], [1500, 1280], [1700, 1300], [1700, 1600]]} fill={C.cliffD} seed={7402} />
				{/* rock facets and cracks on the cliff */}
				{[[1060, 1080, 1180, 1060, 1120, 1180], [1200, 1120, 1330, 1090, 1260, 1250], [1380, 1060, 1500, 1050, 1440, 1180], [1120, 1220, 1220, 1200, 1170, 1320]].map((q, i) => (
					<Cut key={i} pts={[[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]]} fill={i % 2 ? '#9a74ff' : C.cliffD} opacity={0.8} seed={7404 + i} />
				))}
				{Array.from({length: 9}, (_, i) => (
					<Cut key={i} pts={[[1000 + i * 70, 1004 - (i % 3) * 3], [1012 + i * 70, 1040 + (i % 2) * 14], [1024 + i * 70, 1004]]} fill={C.grass} seed={7410 + i} />
				))}
				<Cut pts={[[-700, 1450], [1900, 1300], [1900, 2600], [-700, 2600]]} fill={C.grassD} seed={7403} />
				{/* stair path winding up to the lighthouse */}
				<polyline points="-200,1420 200,1330 560,1210 820,1100 1060,1010" fill="none" stroke="#ffd9a0" strokeWidth={22} />
				<polyline points="-200,1420 200,1330 560,1210 820,1100 1060,1010" fill="none" stroke="#e0a860" strokeWidth={6} strokeDasharray="14 12" />
				<House x={-180} y={1330} w={190} d={150} h={150} wall={C.wallA} roof={C.roofA} seed={7500} lit={lit} chimney />
				<House x={120} y={1270} w={170} d={130} h={130} wall={C.wallB} roof={C.roofB} seed={7520} lit={lit - 0.1} />
				<House x={400} y={1200} w={200} d={150} h={160} wall={C.wallC} roof={C.roofC} seed={7540} lit={lit - 0.2} chimney />
				<House x={690} y={1110} w={160} d={120} h={120} wall={C.wallD} roof={C.roofA} seed={7560} lit={lit - 0.3} />
				{/* street lamps: the light lives on the lamp */}
				{[[260, 1300], [560, 1200]].map(([x, y], i) => (
					<g key={i}>
						<g filter={ol(2)}>
							<Cut pts={strip([x, y], [x, y - 170], 8, 6)} fill={C.shadow} seed={7600 + i} />
							<Cut pts={rect(x - 16, y - 200, 32, 32, i, 1)} fill={lit > 0.3 ? C.winLit : '#c9b8e8'} seed={7610 + i} />
						</g>
						{lit > 0.3 && <Glow x={x} y={y - 184} r={140} color={C.winLit} o={0.5} />}
					</g>
				))}
				{/* laundry line between two houses, swaying */}
				<g filter={ol(2)}>
					{[0, 1, 2, 3].map((i) => {
						const sx = 30 + i * 60;
						const sw = Math.sin(f / 10 + i) * 8;
						return <Cut key={i} pts={[[sx, 1150 + i * 4], [sx + 36, 1150 + i * 4], [sx + 34 + sw, 1196 + i * 4], [sx + 2 + sw, 1196 + i * 4]]} fill={[C.roofA, C.white, C.wallB, C.sun][i]} seed={7620 + i} />;
					})}
				</g>
				<Lighthouse />
				{/* pines on the hill */}
				{[[-380, 1330, 1], [880, 1060, 0.8], [1450, 1010, 1.1]].map(([x, y, s], i) => (
					<g key={i} filter={ol(3)} transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f / 40 + i) * 1.5})`}>
						<Cut pts={strip([0, 0], [0, -60], 14, 10)} fill={C.wood} seed={7700 + i} />
						<Cut pts={[[-70, -50], [70, -50], [0, -190]]} fill={C.grassD} seed={7710 + i} />
						<Cut pts={[[0, -50], [70, -50], [0, -190]]} fill={C.grassS} opacity={0.5} seed={7720 + i} />
					</g>
				))}
				{/* bunting between the houses: little flags sway */}
				{[[-180, 1150, 120, 1110], [120, 1110, 400, 1020]].map(([x0, y0, x1, y1], j) => (
					<g key={j}>
						<polyline points={`${x0},${y0} ${(x0 + x1) / 2},${(y0 + y1) / 2 + 40} ${x1},${y1}`} fill="none" stroke={C.white} strokeWidth={3} />
						{Array.from({length: 7}, (_, i) => {
							const t = (i + 1) / 8;
							const px = x0 + (x1 - x0) * t;
							const py = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 40;
							return <Cut key={i} pts={[[px - 9, py], [px + 9, py], [px + Math.sin(f / 7 + i) * 4, py + 22]]} fill={[C.roofA, C.sun, C.wallB, C.white][i % 4]} seed={7630 + j * 10 + i} />;
						})}
					</g>
				))}
				<Gull x={-200} y={700} s={0.8} seed={1} />
				<Gull x={-420} y={620} s={0.6} seed={2} />
				<Gull x={-600} y={760} s={0.7} seed={3} />
			</Layer>
			{/* front street (closer: bigger, faster parallax, stronger view change) */}
			<Layer depth={1.18} shadow={false}>
				<g filter={ol(6)}>
					<Cut pts={[[-800, 1640], [2000, 1560], [2000, 2700], [-800, 2700]]} fill="#e0a860" seed={7900} />
				</g>
				{Array.from({length: 16}, (_, i) => (
					<Cut key={i} pts={rect(-760 + i * 170 + (i % 2) * 40, 1700 + (i % 3) * 60, 120, 40, i, 4)} fill="#c98a48" seed={7910 + i} />
				))}
				<House x={-340} y={1660} w={330} d={220} h={260} wall={C.roofB} roof={C.wallA} seed={7940} lit={lit - 0.05} depth={1.18} awning={C.roofA} />
				<House x={60} y={1640} w={300} d={200} h={240} wall={C.wallC} roof={C.roofB} seed={7960} lit={lit - 0.15} depth={1.18} chimney />
				<House x={470} y={1625} w={320} d={220} h={270} wall={C.wallB} roof={C.roofC} seed={7980} lit={lit - 0.25} depth={1.18} awning={C.sun} />
				<House x={900} y={1600} w={280} d={200} h={230} wall={C.wallA} roof={C.roofA} seed={8000} lit={lit - 0.35} depth={1.18} />
				{/* crates, barrels, a cat on the step */}
				<g filter={ol(4)}>
					<Cut pts={rect(230, 1580, 70, 60, 1)} fill={C.wood} seed={8020} />
					<Cut pts={rect(250, 1530, 56, 50, 2)} fill="#c07040" seed={8021} />
					<Cut pts={[[700, 1640], [760, 1640], [766, 1560], [694, 1560]]} fill="#8a3fd1" seed={8022} />
					<Cut pts={[[-140, 1660], [-90, 1660], [-92, 1630], [-80, 1600], [-96, 1590], [-110, 1610], [-136, 1612]]} fill={C.shadow} seed={8023} />
				</g>
			</Layer>
			{/* foreground bushes with flowers (fastest) */}
			<Layer depth={1.45} shadow={false}>
				{Array.from({length: 10}, (_, i) => {
					const x = -600 + i * 290;
					const sway = Math.sin(f / 18 + i) * 5;
					return (
						<g key={i} filter={ol(6)} transform={`rotate(${sway * 0.3} ${x} 2000)`}>
							<Cut pts={ngon(x, 1960, 170, 120, 12, i)} fill={i % 2 ? C.grassD : '#0b8a5e'} seed={8100 + i} />
							<Cut pts={ngon(x - 40, 1910, 90, 60, 10, i + 3)} fill={C.grass} seed={8120 + i} />
							{[0, 1, 2].map((j) => (
								<Cut key={j} pts={ngon(x - 80 + j * 70 + sway, 1880 + (j % 2) * 30, 16, 16, 6, j)} fill={[C.roofA, C.sun, C.white][(i + j) % 3]} seed={8140 + i * 3 + j} />
							))}
						</g>
					);
				})}
			</Layer>
		</Stage>
	);
};
