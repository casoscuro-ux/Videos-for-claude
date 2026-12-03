import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';

const W = 1080;
const H = 1920;
const e = Easing.bezier(0.6, 0, 0.3, 1);
const jag = (i: number) => {
	const s = Math.sin(i * 127.1) * 43758.5453;
	return (s - Math.floor(s)) * 2 - 1;
};

// Paper tear: the new shot is a sheet pulled in from one side; its torn edge is white paper with a soft shadow.
type TearProps = {dir: 1 | -1};
const TearComp: React.FC<TransitionPresentationComponentProps<TearProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
	if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
	const p = e(presentationProgress);
	const slant = 260;
	const x0 = -slant - 80 + p * (W + 2 * slant + 160);
	const edge: [number, number][] = [];
	const n = 34;
	for (let i = 0; i <= n; i++) {
		const y = -40 + (i / n) * (H + 80);
		edge.push([x0 + slant * (0.5 - i / n) + jag(i) * 18, y]);
	}
	const flip = (pt: [number, number]): [number, number] => (passedProps.dir === 1 ? pt : [W - pt[0], pt[1]]);
	const poly = [flip([-400, -40]), ...edge.map(flip), flip([-400, H + 40])];
	const css = `polygon(${poly.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
	const line = edge.map(flip).map((q) => q.join(',')).join(' ');
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{clipPath: css}}>{children}</AbsoluteFill>
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<svg width={W} height={H}>
					<polyline points={line} fill="none" stroke="#1a0f4a" strokeOpacity={0.35} strokeWidth={30} transform={`translate(${passedProps.dir * 10} 6)`} />
					<polyline points={line} fill="none" stroke="#fff8ec" strokeWidth={16} strokeLinejoin="miter" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
export const tear = (dir: 1 | -1 = 1): TransitionPresentation<TearProps> => ({component: TearComp, props: {dir}});

// Iris: the new shot opens as a paper circle from a point of interest, with a white rim.
type IrisProps = {x: number; y: number};
const IrisComp: React.FC<TransitionPresentationComponentProps<IrisProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
	if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
	const r = Math.max(0.01, e(presentationProgress)) * 2300;
	const {x, y} = passedProps;
	const pts = Array.from({length: 40}, (_, i) => {
		const a = (i / 40) * Math.PI * 2;
		const rr = r * (1 + jag(i) * 0.015);
		return [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
	});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{clipPath: `polygon(${pts.map(([a, b]) => `${a}px ${b}px`).join(',')})`}}>{children}</AbsoluteFill>
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<svg width={W} height={H}>
					<polygon points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#1a0f4a" strokeOpacity={0.3} strokeWidth={26} transform="translate(6 8)" />
					<polygon points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff8ec" strokeWidth={14} />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
export const iris = (x: number, y: number): TransitionPresentation<IrisProps> => ({component: IrisComp, props: {x, y}});
