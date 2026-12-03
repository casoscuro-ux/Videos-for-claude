import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, strip} from './paper';
import {Obj} from './obj';
import {nz} from './toon';

// Mittens: a sitting orange-tabby kitten, front view, paper cutout. Origin = floor between the hind feet.
// Big head (kitten proportions), huge olive-green eyes, white muzzle and chest, orange stripes.
const C = {
	fur: '#f3cfa0',
	furD: '#e2b07c',
	orange: '#e48a46',
	stripe: '#c8672c',
	white: '#fdf3e4',
	pink: '#f19a9a',
	pinkD: '#d8707a',
	eye: '#6f7f2e',
	eyeL: '#a4b450',
	ink: '#2a1e1c',
};
export const CAT = C;

export type CatMood = 'cute' | 'smug' | 'happy' | 'shock' | 'sad';

const mir = (p: Pt[]): Pt[] => p.map(([x, y]) => [-x, y] as Pt);

// Blink pattern with its own seed; returns lid closure 0..1
const blinkAt = (f: number, seed: number) => {
	const per = 70 + (seed % 5) * 9;
	const t = (f + seed * 13) % per;
	return t < 3 ? t / 3 : t < 6 ? 1 - (t - 3) / 3 : 0;
};

const Eye: React.FC<{x: number; side: 1 | -1; look: Pt; lid: number; mood: CatMood; seed: number}> = ({x, side, look, lid, mood, seed}) => {
	const rx = 46;
	const ry = mood === 'shock' ? 58 : 52;
	const pr = mood === 'shock' ? 18 : 31;
	const px = x + look[0] * 10;
	const py = look[1] * 10;
	// smug: heavy upper lid; happy: closed arcs
	const lidAmt = mood === 'happy' ? 1 : Math.max(lid, mood === 'smug' ? 0.45 : 0);
	return (
		<g>
			<Cut pts={ngon(x, 0, rx + 6, ry + 6, 16, seed, 0.03)} fill={C.ink} boil={0.5} seed={seed} />
			<Cut pts={ngon(x, 0, rx, ry, 16, seed + 1, 0.03)} fill={C.eye} boil={0.5} seed={seed + 1} />
			<Cut pts={ngon(x, 8, rx * 0.8, ry * 0.6, 12, seed + 2, 0.03)} fill={C.eyeL} boil={0.4} seed={seed + 2} />
			<Cut pts={ngon(px, py, pr, pr * 1.2, 14, seed + 3, 0.03)} fill="#120c10" boil={0.4} seed={seed + 3} />
			<Cut pts={ngon(px - 14 * side + 4, py - 18, 11, 12, 8, seed + 4)} fill="#ffffff" boil={0.3} seed={seed + 4} />
			<Cut pts={ngon(px + 12 * side, py + 14, 5, 5, 6, seed + 5)} fill="#ffffff" boil={0.3} seed={seed + 5} />
			{lidAmt > 0.02 && (
				<>
					<Cut
						pts={[
							[x - rx - 8, -ry - 10],
							[x + rx + 8, -ry - 10],
							[x + rx + 8, -ry + (2 * ry + 8) * lidAmt - 2],
							[x, -ry + (2 * ry + 8) * lidAmt + (mood === 'smug' ? -6 : 6)],
							[x - rx - 8, -ry + (2 * ry + 8) * lidAmt - 2],
						]}
						fill={C.fur}
						boil={0.4}
						seed={seed + 6}
					/>
					{mood !== 'happy' && <Cut pts={strip([x - rx - 4, -ry + (2 * ry + 8) * lidAmt - 2], [x + rx + 4, -ry + (2 * ry + 8) * lidAmt - 2], 5, 5)} fill={C.ink} boil={0.4} seed={seed + 7} />}
				</>
			)}
		</g>
	);
};

export const CatHead: React.FC<{mood?: CatMood; look?: Pt; talk?: number; seed?: number; earL?: number; earR?: number; noBlink?: boolean}> = ({mood = 'cute', look = [0, 0], talk = 0, seed = 0, earL = 0, earR = 0, noBlink}) => {
	const f = useCurrentFrame();
	const lid = noBlink ? 0 : blinkAt(f, seed + 3);
	const ear = (side: 1 | -1, tw: number) => {
		const outer: Pt[] = [[-138, -40], [-122, -196], [-30, -108]];
		const inner: Pt[] = [[-118, -66], [-114, -168], [-58, -108]];
		const o = side < 0 ? outer : mir(outer);
		const i = side < 0 ? inner : mir(inner);
		const pivot = side * 90;
		return (
			<g transform={`rotate(${tw * side * 10} ${pivot} -90)`}>
				<Cut pts={o} fill={C.orange} seed={seed + 10 + side} />
				<Cut pts={i} fill={C.pink} seed={seed + 12 + side} />
				<Cut pts={side < 0 ? [[-112, -150], [-100, -172], [-92, -140]] : [[112, -150], [100, -172], [92, -140]]} fill={C.white} seed={seed + 14 + side} />
			</g>
		);
	};
	const head: Pt[] = [
		[-118, -96], [-62, -120], [0, -125], [62, -120], [118, -96], [150, -32], [160, 18], [142, 34], [156, 58], [112, 98], [52, 120], [0, 126],
		[-52, 120], [-112, 98], [-156, 58], [-142, 34], [-160, 18], [-150, -32],
	];
	const mouthOpen = Math.max(talk, mood === 'shock' ? 0.8 : 0);
	return (
		<g>
			{ear(-1, earL)}
			{ear(1, earR)}
			<Cut pts={head} fill={C.fur} seed={seed + 20} />
			{/* orange cap with tabby stripes on the forehead */}
			<Cut pts={[[-118, -96], [-62, -120], [0, -125], [62, -120], [118, -96], [92, -60], [48, -46], [0, -36], [-48, -46], [-92, -60]]} fill={C.orange} seed={seed + 21} />
			{[-34, 0, 34].map((x, i) => (
				<Cut key={i} pts={[[x - 9, -122], [x + 9, -122], [x + 4, -64 + Math.abs(x) * 0.4], [x - 4, -64 + Math.abs(x) * 0.4]]} fill={C.stripe} seed={seed + 22 + i} />
			))}
			{/* cheek patches + side stripes */}
			{[-1, 1].map((s) => (
				<g key={s}>
					<Cut pts={(s < 0 ? (x: Pt[]) => x : mir)([[-150, -32], [-112, -28], [-104, 30], [-142, 34], [-160, 18]])} fill={C.orange} seed={seed + 26 + s} />
					<Cut pts={strip([s * 150, 0], [s * 118, 6], 5, 3)} fill={C.stripe} seed={seed + 28 + s} />
					<Cut pts={strip([s * 148, 20], [s * 120, 22], 4, 2)} fill={C.stripe} seed={seed + 30 + s} />
				</g>
			))}
			{/* white muzzle and chin */}
			<Cut pts={ngon(-26, 62, 44, 34, 11, seed + 32)} fill={C.white} seed={seed + 32} />
			<Cut pts={ngon(26, 62, 44, 34, 11, seed + 33)} fill={C.white} seed={seed + 33} />
			<Cut pts={ngon(0, 98, 40, 24, 10, seed + 34)} fill={C.white} seed={seed + 34} />
			{/* brows: sad/cute tilt up in the middle, smug flat-low */}
			{[-1, 1].map((s) => {
				const inner = mood === 'smug' ? -48 : mood === 'shock' ? -82 : -76;
				const outer = mood === 'smug' ? -56 : mood === 'shock' ? -78 : -62;
				return <Cut key={s} pts={strip([s * 38, inner], [s * 86, outer], 5, 3)} fill={C.stripe} seed={seed + 36 + s} />;
			})}
			<Eye x={-62} side={-1} look={look} lid={lid} mood={mood} seed={seed + 40} />
			<Eye x={62} side={1} look={look} lid={lid} mood={mood} seed={seed + 50} />
			{mood === 'happy' &&
				[-1, 1].map((s) => <Cut key={s} pts={[[s * 98, 4], [s * 62, -24], [s * 26, 4], [s * 32, 10], [s * 62, -12], [s * 92, 10]]} fill={C.ink} seed={seed + 60 + s} />)}
			{/* nose + mouth */}
			<Cut pts={[[-15, 40], [15, 40], [0, 54]]} fill={C.pink} seed={seed + 64} />
			<Cut pts={strip([0, 54], [0, 64], 2.5, 2.5)} fill={C.pinkD} seed={seed + 65} />
			{mouthOpen > 0.05 ? (
				<Cut pts={ngon(0, 74, 13, 6 + 12 * mouthOpen, 10, seed + 66)} fill="#7a2c34" seed={seed + 66} />
			) : mood === 'smug' ? (
				<Cut pts={[[0, 64], [-14, 70], [-20, 66], [-14, 74], [0, 68], [20, 70], [32, 58], [26, 68], [12, 72]]} fill={C.pinkD} seed={seed + 67} />
			) : (
				<Cut pts={[[0, 64], [-12, 72], [-22, 68], [-12, 76], [0, 68], [12, 76], [22, 68], [12, 72]]} fill={C.pinkD} seed={seed + 67} />
			)}
			{/* whiskers */}
			{[-1, 1].map((s) =>
				[0, 1].map((j) => <Cut key={`${s}${j}`} pts={strip([s * 70, 60 + j * 12], [s * 150, 48 + j * 22], 1.6, 1)} fill="#ffffff" boil={0.3} seed={seed + 70 + j + s * 3} />),
			)}
			{mood === 'cute' || mood === 'sad'
				? [-1, 1].map((s) => <Cut key={s} pts={ngon(s * 92, 46, 16, 9, 8, seed + 76 + s)} fill="#f4a8a0" opacity={0.7} seed={seed + 76 + s} />)
				: null}
		</g>
	);
};

export type CatProps = {
	x: number;
	y: number;
	s?: number;
	facing?: 1 | -1;
	mood?: CatMood;
	look?: Pt;
	paw?: number; // right paw raise 0..1
	pawAng?: number; // extra angle for the raised paw (deg)
	pawL?: number; // left paw raise 0..1
	talk?: number;
	tilt?: number;
	seed?: number;
	r?: number;
	noBlink?: boolean;
	headOnly?: boolean;
};

export const Cat: React.FC<CatProps> = ({x, y, s = 1, facing = 1, mood = 'cute', look = [0, 0], paw = 0, pawAng = 0, pawL = 0, talk = 0, tilt = 0, seed = 0, r = 7, noBlink, headOnly}) => {
	const f = useCurrentFrame();
	const br = nz(f / 26, seed) * 3;
	const sway = nz(f / 40, seed + 1) * 2.5 + tilt;
	const tailA = nz(f / 18, seed + 2);
	const earL = Math.max(0, nz(f / 11, seed + 4) - 0.55) * 3;
	const earR = Math.max(0, nz(f / 13, seed + 5) - 0.55) * 3;
	// tail: chain of segments curling up on the right side
	const tail: Pt[] = [];
	let p: Pt = [70, -26];
	let a = 80;
	for (let i = 0; i < 9; i++) {
		tail.push(p);
		a -= 14 + tailA * 10;
		p = [p[0] + Math.sin((a * Math.PI) / 180) * 24, p[1] - Math.cos((a * Math.PI) / 180) * 24];
	}
	tail.push(p);
	const leg = (side: 1 | -1, raise: number, extra: number) => {
		const sh: Pt = [side * 42, -200];
		const ang = side * 4 - side * raise * (110 + extra);
		const len = 186 - raise * 40;
		return (
			<g transform={`rotate(${ang} ${sh[0]} ${sh[1]})`}>
				<Cut pts={strip(sh, [sh[0], sh[1] + len], 22, 20)} fill={C.fur} seed={seed + 80 + side} />
				{raise < 0.3 && <Cut pts={strip([sh[0] + side * 12, sh[1] + 40], [sh[0] + side * 12, sh[1] + 140], 3, 2)} fill={C.stripe} seed={seed + 82 + side} />}
				<Cut pts={ngon(sh[0], sh[1] + len, 30, 22, 10, seed + 84 + side)} fill={C.white} seed={seed + 84 + side} />
				{[-12, 0, 12].map((tx, i) => (
					<Cut key={i} pts={strip([sh[0] + tx, sh[1] + len + 6], [sh[0] + tx, sh[1] + len + 18], 1.5, 1.5)} fill={C.furD} boil={0.3} seed={seed + 86 + i + side * 4} />
				))}
			</g>
		);
	};
	if (headOnly)
		return (
			<Obj r={r}>
				<g transform={`translate(${x} ${y}) scale(${s * facing} ${s}) rotate(${sway})`}>
					<CatHead mood={mood} look={look} talk={talk} seed={seed} earL={earL} earR={earR} noBlink={noBlink} />
				</g>
			</Obj>
		);
	return (
		<Obj r={r}>
			<g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
				{/* tail behind */}
				{tail.slice(0, -1).map((q, i) => (
					<Cut key={i} pts={strip(q, tail[i + 1], 19 - i * 0.6, 19 - (i + 1) * 0.6)} fill={i % 2 ? C.stripe : C.orange} seed={seed + 100 + i} />
				))}
				{/* hind haunches + feet */}
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<Cut pts={ngon(sd * 80, -64, 60, 66, 12, seed + 110 + sd)} fill={C.furD} seed={seed + 110 + sd} />
						<Cut pts={strip([sd * 60, -110], [sd * 120, -60], 6, 4)} fill={C.stripe} seed={seed + 112 + sd} />
						<Cut pts={ngon(sd * 104, -10, 40, 16, 10, seed + 114 + sd)} fill={C.white} seed={seed + 114 + sd} />
					</g>
				))}
				{/* body */}
				<g transform={`translate(0 ${br})`}>
					<Cut pts={[[-96, -4], [96, -4], [104, -70], [88, -160], [62, -246], [-62, -246], [-88, -160], [-104, -70]]} fill={C.fur} seed={seed + 120} />
					<Cut pts={[[-50, -20], [50, -20], [56, -120], [36, -236], [-36, -236], [-56, -120]]} fill={C.white} seed={seed + 121} />
					{[-1, 1].map((sd) =>
						[0, 1].map((j) => <Cut key={`${sd}${j}`} pts={strip([sd * 66, -190 + j * 50], [sd * 96, -170 + j * 54], 6, 4)} fill={C.orange} seed={seed + 124 + j + sd * 3} />),
					)}
					{leg(-1, pawL, 0)}
					{leg(1, paw, pawAng)}
				</g>
				{/* head */}
				<g transform={`translate(0 ${-352 + br * 1.4}) rotate(${sway})`}>
					<CatHead mood={mood} look={look} talk={talk} seed={seed} earL={earL} earR={earR} noBlink={noBlink} />
				</g>
			</g>
		</Obj>
	);
};
