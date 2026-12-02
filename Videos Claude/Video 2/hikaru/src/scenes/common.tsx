import React from 'react';
import {Layer, Pt, Stage, ease} from '../kit/paper';
import {ObjDefs, Passes, Vignette} from '../kit/obj';
import {Pose} from '../kit/toon';

export type S = {d: number};
type Cam = {x: number; y: number; z: number};

// One shot: optional far layers (parallax), the main world layer (plain art in `under`, objects as children),
// optional foreground layer, then the scene light over everything in world space.
export const World: React.FC<{
	cam: Cam;
	bg: string;
	sky?: React.ReactNode;
	far?: React.ReactNode;
	farDepth?: number;
	under?: React.ReactNode;
	fg?: React.ReactNode;
	fgDepth?: number;
	light?: React.ReactNode;
	vig?: number;
	children?: React.ReactNode;
	shadow?: string;
}> = ({cam, bg, sky, far, farDepth = 0.5, under, fg, fgDepth = 1.25, light, vig = 0.5, children, shadow}) => (
	<Stage cam={cam} bg={bg}>
		<ObjDefs shadow={shadow} />
		{sky && (
			<Layer depth={0.15} shadow={false}>
				{sky}
			</Layer>
		)}
		{far && (
			<Layer depth={farDepth} shadow={false}>
				<Passes>{far}</Passes>
			</Layer>
		)}
		<Layer depth={1} shadow={false}>
			<Passes under={under}>{children}</Passes>
		</Layer>
		{fg && (
			<Layer depth={fgDepth} shadow={false}>
				<Passes>{fg}</Passes>
			</Layer>
		)}
		{light && (
			<Layer depth={1} shadow={false}>
				{light}
			</Layer>
		)}
		<Vignette o={vig} />
	</Stage>
);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const prog = (f: number, a: number, b: number) => ease(clamp01((f - a) / (b - a)));
// overshoot pop 0..1 (paper card snapping into place)
export const pop = (f: number, a: number, len = 12) => {
	const t = clamp01((f - a) / len);
	return 1 - (1 - t) ** 3 * Math.cos(t * Math.PI * 1.5);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
	const out: Pose = {};
	const keys = ['armN', 'armF', 'legN', 'legF'] as const;
	for (const key of keys) {
		const pa = a[key] ?? [0, 0];
		const pb = b[key] ?? [0, 0];
		out[key] = [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)];
	}
	out.lean = lerp(a.lean ?? 0, b.lean ?? 0, t);
	out.tilt = lerp(a.tilt ?? 0, b.tilt ?? 0, t);
	out.handN = t < 0.5 ? a.handN : b.handN;
	out.handF = t < 0.5 ? a.handF : b.handF;
	if (a.eye || b.eye) {
		const ea = a.eye ?? [0, 0];
		const eb = b.eye ?? [0, 0];
		out.eye = [lerp(ea[0], eb[0], t), lerp(ea[1], eb[1], t)];
	}
	return out;
};

// Hops between platforms: returns feet position, in-air amount and a pose (crouch, tuck, landing squash).
export const hops = (f: number, start: Pt, keys: {t: number; to: Pt; h?: number}[], dur = 20) => {
	let p = start;
	let landed = -99;
	for (const kf of keys) {
		if (f < kf.t - 6) break;
		if (f < kf.t) {
			const c = (f - (kf.t - 6)) / 6;
			return {x: p[0], y: p[1], pose: {lean: 14 * c, legN: [30 * c, 60 * c], legF: [24 * c, 56 * c], armN: [-30 * c, 30], armF: [-24 * c, 30]} as Pose};
		}
		if (f < kf.t + dur) {
			const u = (f - kf.t) / dur;
			const e = ease(u);
			const x = lerp(p[0], kf.to[0], e);
			const y = lerp(p[1], kf.to[1], e) - Math.sin(u * Math.PI) * (kf.h ?? 110);
			const tuck = Math.sin(u * Math.PI);
			return {x, y, pose: {lean: 8, legN: [50 * tuck, 80 * tuck], legF: [20 * tuck, 70 * tuck], armN: [-60 - 80 * tuck, 40], armF: [60 + 70 * tuck, 30]} as Pose};
		}
		p = kf.to;
		landed = kf.t + dur;
	}
	const since = f - landed;
	const sq = since >= 0 && since < 8 ? Math.sin((since / 8) * Math.PI) : 0;
	return {x: p[0], y: p[1], pose: {lean: 10 * sq, legN: [24 * sq, 48 * sq], legF: [18 * sq, 44 * sq], armN: [20 * sq, 30], armF: [-20 * sq, 30]} as Pose};
};
