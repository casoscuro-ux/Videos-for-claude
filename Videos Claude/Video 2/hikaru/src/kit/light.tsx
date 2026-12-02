import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Pt, rnd} from './paper';

// Scene lighting (world space): ambient darkness with holes carved by each source in the true shape of its beam,
// the source's colour added on what it lights, a small halo at the source, and dust that only shows inside beams.
export type Light =
	| {k: 'pt'; x: number; y: number; r: number; c: string; p?: number}
	| {k: 'cone'; x: number; y: number; dir?: number; spread: number; len: number; c: string; p?: number; dust?: boolean}
	| {k: 'quad'; pts: Pt[]; c: string; p?: number};

const conePts = (l: Extract<Light, {k: 'cone'}>): Pt[] => {
	const d = ((l.dir ?? 0) * Math.PI) / 180;
	const s = ((l.spread / 2) * Math.PI) / 180;
	const tip: Pt = [l.x, l.y];
	const at = (a: number): Pt => [l.x + Math.sin(a) * l.len, l.y + Math.cos(a) * l.len];
	return [tip, at(d - s), at(d - s / 2), at(d), at(d + s / 2), at(d + s)];
};
const fmt = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');

const Shape: React.FC<{l: Light; fill: string; o?: number}> = ({l, fill, o = 1}) =>
	l.k === 'pt' ? <circle cx={l.x} cy={l.y} r={l.r} fill={fill} opacity={o} /> : l.k === 'cone' ? <polygon points={fmt(conePts(l))} fill={fill} opacity={o} /> : <polygon points={fmt(l.pts)} fill={fill} opacity={o} />;

export const Lighting: React.FC<{id: string; ambient: number; tint?: string; lights: Light[]; blur?: number; area?: [number, number, number, number]}> = ({
	id,
	ambient,
	tint = '#1b1150',
	lights,
	blur = 40,
	area = [-1500, -1500, 4100, 5000],
}) => {
	const f = useCurrentFrame();
	const [ax, ay, aw, ah] = area;
	return (
		<g style={{pointerEvents: 'none'}}>
			<defs>
				<filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={blur} />
				</filter>
				<mask id={`${id}m`} maskUnits="userSpaceOnUse" x={ax} y={ay} width={aw} height={ah}>
					<rect x={ax} y={ay} width={aw} height={ah} fill="#fff" />
					<g filter={`url(#${id}b)`}>
						{lights.map((l, i) => (
							<Shape key={i} l={l} fill="#000" o={Math.min(1, l.p ?? 1)} />
						))}
					</g>
				</mask>
				{lights.map((l, i) =>
					l.k === 'cone' ? (
						<clipPath key={i} id={`${id}c${i}`}>
							<polygon points={fmt(conePts(l))} />
						</clipPath>
					) : null,
				)}
			</defs>
			{/* ambient darkness, carved by the lights */}
			<rect x={ax} y={ay} width={aw} height={ah} fill={tint} opacity={ambient} mask={`url(#${id}m)`} style={{mixBlendMode: 'multiply'}} />
			{/* colour of each source added on what it lights */}
			<g filter={`url(#${id}b)`} style={{mixBlendMode: 'screen'}}>
				{lights.map((l, i) => (
					<Shape key={i} l={l} fill={l.c} o={0.15 * (l.p ?? 1)} />
				))}
			</g>
			{/* dust motes drifting inside cones, each on its own path and speed */}
			{lights.map((l, i) =>
				l.k === 'cone' && l.dust ? (
					<g key={i} clipPath={`url(#${id}c${i})`}>
						{Array.from({length: 26}, (_, j) => {
							const sp = 0.25 + (rnd(i, j, 1) * 0.5 + 0.5) * 0.6;
							const x = l.x + rnd(i, j, 2) * l.len * 0.5 + Math.sin(f / (40 + j * 3) + j) * 30;
							const y = l.y + (((rnd(i, j, 3) * 0.5 + 0.5) * l.len + f * sp) % l.len);
							const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / (17 + (j % 7) * 5) + j));
							return <circle key={j} cx={x} cy={y} r={2 + (j % 3)} fill="#fff6d6" opacity={0.55 * tw} />;
						})}
					</g>
				) : null,
			)}
		</g>
	);
};

// Small bright halo on the emitter itself (draw inside the emitter group)
export const Halo: React.FC<{x: number; y: number; r: number; c: string; o?: number}> = ({x, y, r, c, o = 0.7}) => {
	const id = `h${Math.round(x)}_${Math.round(y)}_${Math.round(r)}`;
	return (
		<>
			<defs>
				<radialGradient id={id}>
					<stop offset="0" stopColor={c} stopOpacity={o} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={x} cy={y} r={r} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
		</>
	);
};
