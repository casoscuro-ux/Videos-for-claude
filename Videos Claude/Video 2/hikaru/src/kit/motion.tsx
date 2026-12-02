import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, strip} from './paper';
import {Pose, shade} from './Person';

// Walk cycle. phase in cycles (1 = one full stride pair). Returns pose + vertical bob for the hip.
export const walk = (phase: number, amt = 1): {pose: Pose; bob: number} => {
	const a = phase * Math.PI * 2;
	const s = Math.sin(a);
	const c = Math.cos(a);
	return {
		pose: {
			lean: 3 * amt,
			legF: [24 * s * amt, (Math.max(0, -c) * 38 + 6) * amt],
			legB: [-24 * s * amt, (Math.max(0, c) * 38 + 6) * amt],
			armF: [-20 * s * amt, 18],
			armB: [20 * s * amt, 18],
		},
		bob: Math.abs(Math.cos(a)) * -6 * amt,
	};
};

export const idle = (f: number, seed = 0): Pose => ({
	lean: Math.sin(f / 40 + seed) * 1.5,
	head: Math.sin(f / 55 + seed * 2) * 3,
	armF: [4 + Math.sin(f / 45 + seed) * 2, 12],
	armB: [-4, 10],
	legF: [3, 2],
	legB: [-3, 2],
});

// Seated on a chair: thighs horizontal, shins down. Hip sits at seat height.
export const SEAT_HIP = 840 - 112; // FLOOR - seat height - half thigh width
export const sit = (extra: Pose = {}): Pose => ({lean: -4, legF: [86, 88], legB: [80, 84], armF: [30, 60], armB: [24, 50], ...extra});

// Body against the seawall: torso leaning back, legs straight out, feet crossed.
// Arms rest along the body on the sand; the near leg crosses over the far one at the ankles.
export const recline = (extra: Pose = {}): Pose => ({lean: -24, head: 12, legF: [87, 0], legB: [93, 0], armF: [30, 8], armB: [22, 6], ...extra});

// A hand + sleeve reaching in from outside the frame (top-down view).
export const TopHand: React.FC<{from: Pt; to: Pt; sleeve?: string; skin?: string; pinch?: number; glove?: boolean}> = ({from, to, sleeve = '#3f4a5a', skin = '#c9946c', pinch = 0, glove}) => {
	const dx = to[0] - from[0];
	const dy = to[1] - from[1];
	const a = (Math.atan2(dy, dx) * 180) / Math.PI;
	const wrist: Pt = [to[0] - Math.cos((a * Math.PI) / 180) * 50, to[1] - Math.sin((a * Math.PI) / 180) * 50];
	const col = glove ? '#e9e4d8' : skin;
	return (
		<g>
			<Cut pts={strip(from, wrist, 92, 78)} fill={sleeve} seed={800} />
			<Cut pts={strip([wrist[0] - Math.cos((a * Math.PI) / 180) * 24, wrist[1] - Math.sin((a * Math.PI) / 180) * 24], wrist, 82, 82)} fill="#efe9dc" seed={801} />
			<g transform={`translate(${to[0]} ${to[1]}) rotate(${a})`}>
				<Cut pts={[[-56, -34], [-10, -38], [24, -30 + pinch * 10], [44, -24 + pinch * 12], [46, -12 + pinch * 8], [20, -6], [40, 4], [42, 16], [18, 22], [-20, 34], [-56, 30]]} fill={col} seed={802} />
				<Cut pts={[[-20, 30], [8, 46 - pinch * 16], [30, 44 - pinch * 18], [32, 36 - pinch * 14], [6, 26]]} fill={shade(col, 0.92)} seed={803} />
			</g>
		</g>
	);
};

export const Magnifier: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 110, rot = 35}) => (
	<g>
		<g transform={`rotate(${rot} ${x} ${y})`}>
			<Cut pts={strip([x, y + r], [x, y + r + 200], 30, 26)} fill="#3a2a1e" seed={810} />
		</g>
		<Cut pts={ngon(x, y, r + 14, r + 14, 18, 1, 0.01)} fill="#2a2420" seed={811} />
		<circle cx={x} cy={y} r={r} fill="#dff0f4" opacity={0.25} />
		<Cut pts={[[x - r * 0.6, y - r * 0.5], [x - r * 0.3, y - r * 0.75], [x - r * 0.2, y - r * 0.65], [x - r * 0.5, y - r * 0.4]]} fill="#fff" edge={0} opacity={0.6} seed={812} />
	</g>
);

// Seagull on the sand: walks and pecks. facing: 1 right.
export const Gull: React.FC<{x: number; y: number; s?: number; facing?: 1 | -1; seed?: number; dark?: number}> = ({x, y, s = 1, facing = 1, seed = 0, dark = 1}) => {
	const f = useCurrentFrame() + seed * 17;
	const peck = Math.max(0, Math.sin(f / 14)) ** 6;
	const step = Math.sin(f / 5) * 6;
	const c = (h: string) => shade(h, dark);
	return (
		<g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
			<Cut pts={strip([0, -20], [step - 4, 0], 4, 3)} fill={c('#d8823a')} edge={1} seed={820 + seed} />
			<Cut pts={strip([8, -20], [-step + 10, 0], 4, 3)} fill={c('#d8823a')} edge={1} seed={821 + seed} />
			<Cut pts={[[-44, -34], [-20, -46], [20, -46], [34, -36], [26, -22], [-6, -18], [-30, -24]]} fill={c('#f2f0ea')} seed={822 + seed} />
			<Cut pts={[[-50, -38], [-16, -48], [16, -44], [-6, -32], [-34, -30]]} fill={c('#8d939a')} seed={823 + seed} />
			<g transform={`rotate(${peck * 50} 26 -40)`}>
				<Cut pts={[[18, -42], [26, -64], [40, -66], [46, -58], [36, -48]]} fill={c('#f2f0ea')} seed={824 + seed} />
				<Cut pts={[[44, -60], [60, -57], [44, -55]]} fill={c('#e6b33a')} edge={1} seed={825 + seed} />
				<Cut pts={ngon(38, -60, 2.5, 2.5, 5, seed)} fill="#1b1410" edge={0} seed={826 + seed} />
			</g>
		</g>
	);
};
