import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, ngon, Pt, strip} from './paper';

// Side / three-quarter view character, facing right (+x) at facing=1.
// All pose angles in degrees, "forward" positive. Hip of the character is the origin.
export type Pose = {
	lean?: number; // torso forward lean
	head?: number; // head tilt forward (nod)
	armB?: [number, number]; // far arm: shoulder swing, elbow flex
	armF?: [number, number]; // near arm
	legB?: [number, number]; // far leg: hip swing, knee flex
	legF?: [number, number];
};

export type Look = {
	skin: string;
	hair: string;
	hairStyle?: 'short' | 'slick' | 'bun' | 'wavy' | 'bald' | 'curly';
	top: string; // jacket / dress / uniform
	topDark: string; // shade of top
	shirt?: string;
	tie?: string;
	legs: string; // trousers, or stockings when dress
	shoes: string;
	dress?: boolean; // skirt instead of trousers
	coat?: boolean; // long coat (to knee)
	hat?: string; // fedora color
	cap?: string; // military / nurse cap color
	mustache?: boolean;
	glasses?: boolean;
	beard?: boolean;
	apron?: string; // lab coat colour (full length)
};

export type Face = {
	eye?: 'open' | 'closed' | 'wide' | 'down' | 'squint';
	mouth?: 'n' | 'open' | 'sad' | 'smile' | 'o' | 'tight';
	brow?: number; // + angry/determined, - worried
	talk?: boolean;
	blink?: boolean;
};

const R = Math.PI / 180;
const dir = (deg: number): Pt => [Math.sin(deg * R), Math.cos(deg * R)]; // 0 = straight down, + = forward
const add = (a: Pt, b: Pt, s = 1): Pt => [a[0] + b[0] * s, a[1] + b[1] * s];
const perpF = (d: Pt): Pt => [d[1], -d[0]]; // forward-side perpendicular of a downward limb

export const LEG = 188; // hip height of a standing character at scale 1

export const Person: React.FC<{
	x: number;
	y: number; // hip position
	s?: number;
	facing?: 1 | -1;
	pose?: Pose;
	look: Look;
	face?: Face;
	seed?: number;
	children?: React.ReactNode; // props held in near hand, drawn in hand space
	prop?: (hand: Pt, forearmDeg: number) => React.ReactNode;
	propB?: (hand: Pt, forearmDeg: number) => React.ReactNode;
	over?: (T: (v: number, u: number) => Pt, lean: number) => React.ReactNode; // things resting on the body (torso space)
}> = ({x, y, s = 1, facing = 1, pose = {}, look: L, face = {}, seed = 1, prop, propB, over}) => {
	const f = useCurrentFrame();
	const lean = pose.lean ?? 0;
	const [hB, kB] = pose.legB ?? [-4, 2];
	const [hF, kF] = pose.legF ?? [4, 2];
	const [sB, eB] = pose.armB ?? [-6, 10];
	const [sF, eF] = pose.armF ?? [6, 12];
	const breath = Math.sin(f / 22 + seed) * 1.4;

	// ---- skeleton ----
	const hip: Pt = [0, 0];
	const up: Pt = [Math.sin(lean * R), -Math.cos(lean * R)];
	const fw: Pt = [Math.cos(lean * R), Math.sin(lean * R)];
	const T = (v: number, u: number): Pt => [hip[0] + fw[0] * v + up[0] * u, hip[1] + fw[1] * v + up[1] * u];
	const sh = T(2, 150 + breath);

	const leg = (h: number, kn: number, off: number) => {
		const top = T(off, 0);
		const knee = add(top, dir(h), 95);
		const sd = dir(h - kn);
		const ank = add(knee, sd, 88);
		const fd = perpF(sd);
		return {top, knee, ank, sd, fd, a: h, sa: h - kn, kn};
	};
	const lb = leg(hB, kB, -6);
	const lf = leg(hF, kF, 6);

	const arm = (sw: number, el: number, off: number) => {
		const a = sw + lean;
		const s0 = add(sh, fw, off);
		const elb = add(s0, dir(a), 78);
		const fa = a + el;
		const hand = add(elb, dir(fa), 72);
		return {s0, elb, hand, a, fa, el};
	};
	const ab = arm(sB, eB, -6);
	const af = arm(sF, eF, 4);

	const neck = T(4, 162 + breath);
	const headTilt = lean + (pose.head ?? 0);
	const hc = add(neck, [Math.sin(headTilt * R), -Math.cos(headTilt * R)], 42);

	// ---- drawing helpers ----
	const drawLeg = (l: ReturnType<typeof leg>, sd: number, dark: boolean) => {
		const col = dark ? shade(L.legs) : L.legs;
		const shoe: Pt[] = [
			add(l.ank, l.fd, -14),
			add(add(l.ank, l.fd, -12), l.sd, 16),
			add(add(l.ank, l.fd, 40), l.sd, 18),
			add(add(l.ank, l.fd, 42), l.sd, 8),
			add(add(l.ank, l.fd, 22), l.sd, -6),
			add(l.ank, l.fd, 8),
		];
		const fold = Math.min(1, l.kn / 80);
		return (
			<g>
				<Cut pts={strip(l.knee, l.ank, L.dress ? 20 : 30, L.dress ? 16 : 28)} fill={col} seed={sd + 1} />
				<Cut pts={strip(l.top, l.knee, L.dress ? 26 : 38, L.dress ? 21 : 32)} fill={col} seed={sd + 2} />
				<Cut pts={ngon(l.knee[0], l.knee[1], L.dress ? 11 : 16, L.dress ? 11 : 16, 8, sd)} fill={col} edge={0} seed={sd + 3} />
				{fold > 0.15 && !L.dress && (
					<Cut
						pts={[add(l.knee, l.fd, -14), add(add(l.knee, l.fd, -2), l.sd, 18 * fold), add(l.knee, l.fd, 6)]}
						fill={shade(col)}
						edge={0}
						seed={sd + 4}
					/>
				)}
				<Cut pts={shoe} fill={dark ? shade(L.shoes) : L.shoes} seed={sd + 5} />
				<Cut pts={[add(add(l.ank, l.fd, -12), l.sd, 14), add(add(l.ank, l.fd, 40), l.sd, 16), add(add(l.ank, l.fd, 40), l.sd, 19), add(add(l.ank, l.fd, -12), l.sd, 17)]} fill="#1b1410" edge={0} seed={sd + 6} />
			</g>
		);
	};

	const drawArm = (a: ReturnType<typeof arm>, sd: number, dark: boolean) => {
		const col = dark ? shade(L.top) : L.top;
		const handD = dir(a.fa);
		const hp = perpF(handD);
		const hand: Pt[] = [add(a.hand, hp, -9), add(add(a.hand, hp, -10), handD, 16), add(add(a.hand, hp, -2), handD, 26), add(add(a.hand, hp, 8), handD, 22), add(add(a.hand, hp, 12), handD, 8), add(a.hand, hp, 9)];
		const wr = Math.min(1, a.el / 90);
		return (
			<g>
				<Cut pts={hand} fill={dark ? shade(L.skin) : L.skin} seed={sd + 1} />
				{L.shirt && <Cut pts={strip(add(a.hand, handD, -8), add(a.hand, handD, 2), 22, 20)} fill={L.shirt} seed={sd + 7} edge={1.5} />}
				<Cut pts={strip(a.elb, add(a.hand, handD, -6), 25, 21)} fill={col} seed={sd + 2} />
				<Cut pts={strip(a.s0, a.elb, 30, 25)} fill={col} seed={sd + 3} />
				<Cut pts={ngon(a.elb[0], a.elb[1], 12.5, 12.5, 8, sd)} fill={col} edge={0} seed={sd + 4} />
				{wr > 0.2 && <Cut pts={[add(a.elb, perpF(dir(a.a)), 10), add(add(a.elb, perpF(dir(a.a)), 2), dir(a.a), -16 * wr), add(a.elb, perpF(dir(a.a)), -4)]} fill={shade(col)} edge={0} seed={sd + 5} />}
			</g>
		);
	};

	// torso
	const torso: Pt[] = [T(-30, 150), T(28, 152), T(38, 118), T(36, 70), T(32, 20), T(30, -4), T(-30, -4), T(-34, 30), T(-36, 100)];
	const skirtBottom = (l: ReturnType<typeof leg>, side: number): Pt => add(add(l.top, dir(l.a), L.dress ? 100 : L.coat || L.apron ? 115 : 40), perpF(dir(l.a)), side * (L.dress ? 30 : 24));
	const hem: Pt[] = [T(32, 12), T(-32, 12), skirtBottom(lb, -1), skirtBottom(lf, 1.1)];
	const torsoCol = L.apron ?? L.top;

	const blink = face.blink !== false && (f + seed * 37) % 110 < 4;
	const eye = blink ? 'closed' : face.eye ?? 'open';
	const talking = face.talk && Math.floor(f / 4) % 2 === 0;
	const mouth = talking ? 'open' : face.mouth ?? 'n';

	return (
		<g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
			{propB?.(ab.hand, ab.fa)}
			{drawArm(ab, seed * 10 + 1, true)}
			{drawLeg(lb, seed * 10 + 2, true)}
			{/* torso and jacket tails */}
			<Cut pts={hem} fill={L.dress ? L.top : shade(torsoCol, 0.9)} seed={seed * 10 + 3} />
			<Cut pts={torso} fill={torsoCol} seed={seed * 10 + 4} />
			<Cut pts={[T(-30, 150), T(-34, 110), T(-36, 60), T(-20, 70), T(-18, 130)]} fill={shade(torsoCol)} edge={0} seed={seed * 10 + 5} />
			{L.shirt && <Cut pts={[T(14, 156), T(30, 150), T(32, 104), T(22, 110)]} fill={L.shirt} edge={1.5} seed={seed * 10 + 6} />}
			{L.apron && <Cut pts={[T(8, 152), T(28, 150), T(30, 100), T(18, 96)]} fill={L.top} edge={1.5} seed={seed * 10 + 61} />}
			{L.tie && <Cut pts={[T(26, 148), T(32, 146), T(36, 96), T(30, 88), T(26, 96)]} fill={L.tie} edge={1} seed={seed * 10 + 7} />}
			{!L.dress && !L.apron && <Cut pts={[T(10, 154), T(28, 150), T(18, 112)]} fill={L.topDark} edge={1} seed={seed * 10 + 8} />}
			{!L.dress && <Cut pts={[T(-30, 4), T(32, 4), T(32, -2), T(-30, -2)]} fill={L.apron ? shade(L.apron) : '#2a1c12'} edge={0} seed={seed * 10 + 9} />}
			{drawLeg(lf, seed * 10 + 20, false)}
			{(L.coat || L.apron) && <Cut pts={[T(32, 12), T(4, 12), add(skirtBottom(lf, 1.1), perpF(dir(lf.a)), -20), skirtBottom(lf, 1.1)]} fill={torsoCol} seed={seed * 10 + 21} />}
			{/* neck + head */}
			<Cut pts={strip(T(4, 146), neck, 22, 20)} fill={shade(L.skin, 0.88)} seed={seed * 10 + 22} />
			<Head c={hc} tilt={headTilt} L={L} eye={eye} mouth={mouth} brow={face.brow ?? 0} seed={seed} />
			{over?.(T, lean)}
			{drawArm(af, seed * 10 + 30, false)}
			{prop?.(af.hand, af.fa)}
		</g>
	);
};

export const shade = (hex: string, k = 0.78) => {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.round(((n >> 16) & 255) * k);
	const g = Math.round(((n >> 8) & 255) * k);
	const b = Math.round((n & 255) * k);
	return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

const Head: React.FC<{c: Pt; tilt: number; L: Look; eye: string; mouth: string; brow: number; seed: number}> = ({c, tilt, L, eye, mouth, brow, seed}) => {
	const sd = seed * 10 + 40;
	// profile facing right; local coords, head ~70px tall
	const skull: Pt[] = [
		[-30, -8],
		[-27, -28],
		[-12, -40],
		[8, -41],
		[24, -32],
		[31, -14],
		[32, -2],
		[41, 10],
		[33, 14],
		[33, 21],
		[29, 25],
		[30, 31],
		[20, 39],
		[4, 40],
		[-10, 32],
		[-24, 20],
		[-31, 6],
	];
	const hair: Record<string, Pt[]> = {
		short: [[-33, 4], [-34, -22], [-18, -44], [8, -47], [28, -36], [34, -20], [22, -26], [6, -30], [-6, -22], [-14, -6], [-24, 6]],
		slick: [[-33, 6], [-33, -24], [-16, -45], [10, -47], [30, -34], [33, -24], [12, -32], [-8, -26], [-16, -8], [-24, 8]],
		wavy: [[-36, 34], [-40, 0], [-34, -30], [-14, -48], [12, -49], [32, -34], [36, -18], [22, -24], [10, -32], [-4, -22], [-12, -2], [-16, 22], [-24, 38]],
		bun: [[-34, 10], [-36, -22], [-18, -45], [10, -47], [30, -34], [34, -20], [16, -30], [-4, -24], [-14, -4], [-22, 12]],
		curly: [[-36, 12], [-40, -16], [-30, -40], [-10, -52], [14, -50], [32, -38], [38, -20], [24, -24], [8, -32], [-6, -20], [-14, -2], [-24, 14]],
		bald: [[-33, 4], [-34, -14], [-26, -18], [-20, 0], [-26, 10]],
	};
	const hs = L.hairStyle ?? 'short';
	const eyeY = -4;
	const eyeX = 18;
	const b = brow;
	return (
		<g transform={`translate(${c[0]} ${c[1]}) rotate(${tilt * 0.6})`}>
			{hs === 'bun' && <Cut pts={ngon(-30, -26, 15, 14, 9, sd)} fill={L.hair} seed={sd + 1} />}
			<Cut pts={skull} fill={L.skin} seed={sd + 2} />
			{/* ear */}
			<Cut pts={[[-14, -4], [-7, -7], [-4, 2], [-7, 10], [-14, 8]]} fill={shade(L.skin, 0.9)} edge={0} seed={sd + 3} />
			<Cut pts={[[-12, -1], [-8, -3], [-7, 5], [-11, 6]]} fill={shade(L.skin, 0.75)} edge={0} boil={0.4} seed={sd + 19} />
			<Cut pts={hair[hs]} fill={L.hair} seed={sd + 4} />
			{/* cheek shade on the far side of the light */}
			<Cut pts={[[-28, 8], [-10, 30], [6, 38], [-14, 34], [-26, 22]]} fill={shade(L.skin, 0.86)} edge={0} seed={sd + 5} />
			{/* eye */}
			{eye === 'closed' ? (
				<Cut pts={[[eyeX - 6, eyeY + 1], [eyeX + 6, eyeY + 1], [eyeX + 6, eyeY + 3.5], [eyeX - 6, eyeY + 3.5]]} fill="#231710" edge={0} boil={0.4} seed={sd + 6} />
			) : eye === 'squint' ? (
				<Cut pts={[[eyeX - 6, eyeY], [eyeX + 6, eyeY - 2], [eyeX + 6, eyeY + 1], [eyeX - 6, eyeY + 3]]} fill="#231710" edge={0} boil={0.4} seed={sd + 6} />
			) : (
				<>
					<Cut pts={ngon(eyeX, eyeY, eye === 'wide' ? 8 : 6.5, eye === 'wide' ? 8 : 6, 8, sd)} fill="#fbf7ef" edge={0} boil={0.4} seed={sd + 7} />
					<Cut pts={ngon(eyeX + 2.5, eyeY + (eye === 'down' ? 2.5 : 0), eye === 'wide' ? 3.2 : 3.6, eye === 'wide' ? 3.2 : 4, 7, sd + 1)} fill="#1d130d" edge={0} boil={0.3} seed={sd + 8} />
					{eye === 'down' && <Cut pts={[[eyeX - 8, eyeY - 6], [eyeX + 8, eyeY - 6], [eyeX + 8, eyeY - 1], [eyeX - 8, eyeY - 2]]} fill={L.skin} edge={0} boil={0.3} seed={sd + 9} />}
				</>
			)}
			{/* brow */}
			<Cut pts={[[eyeX - 9, eyeY - 12 - b * 0.12], [eyeX + 8, eyeY - 13 + b * 0.12], [eyeX + 8, eyeY - 9.5 + b * 0.12], [eyeX - 9, eyeY - 8.5 - b * 0.12]]} fill={shade(L.hair, 0.8)} edge={0} boil={0.5} seed={sd + 10} />
			{L.glasses && (
				<>
					<polygon points={`${eyeX - 9},${eyeY - 8} ${eyeX + 10},${eyeY - 8} ${eyeX + 9},${eyeY + 7} ${eyeX - 8},${eyeY + 7}`} fill="none" stroke="#2a211b" strokeWidth={2.5} />
					<line x1={eyeX - 9} y1={eyeY - 4} x2={-4} y2={-6} stroke="#2a211b" strokeWidth={2.5} />
				</>
			)}
			{L.mustache && <Cut pts={[[24, 17], [36, 15], [38, 19], [26, 21]]} fill={L.hair} edge={0} seed={sd + 11} />}
			{L.beard && <Cut pts={[[8, 24], [30, 22], [32, 32], [20, 42], [4, 42], [-6, 32]]} fill={L.hair} edge={0} seed={sd + 15} />}
			{/* mouth */}
			{mouth === 'open' && <Cut pts={[[24, 22], [34, 21], [32, 29], [26, 28]]} fill="#5b1f1a" edge={0} boil={0.4} seed={sd + 12} />}
			{mouth === 'o' && <Cut pts={ngon(30, 25, 4, 5, 7, sd)} fill="#5b1f1a" edge={0} boil={0.4} seed={sd + 12} />}
			{mouth === 'n' && <Cut pts={[[23, 24], [33, 23], [33, 25.5], [23, 26.5]]} fill="#6b2c22" edge={0} boil={0.3} seed={sd + 12} />}
			{mouth === 'tight' && <Cut pts={[[25, 24], [33, 24], [33, 26], [25, 26]]} fill="#4a1c16" edge={0} boil={0.3} seed={sd + 12} />}
			{mouth === 'sad' && <Cut pts={[[22, 27], [27, 23], [33, 25], [33, 27.5], [27, 25.5], [22, 29.5]]} fill="#6b2c22" edge={0} boil={0.3} seed={sd + 12} />}
			{mouth === 'smile' && <Cut pts={[[22, 22], [28, 26], [34, 22], [34, 25], [28, 29], [22, 25]]} fill="#6b2c22" edge={0} boil={0.3} seed={sd + 12} />}
			{L.hat && (
				<>
					<Cut pts={[[-46, -30], [50, -34], [52, -28], [-44, -23]]} fill={shade(L.hat, 0.85)} seed={sd + 13} />
					<Cut pts={[[-30, -28], [-28, -54], [-8, -62], [6, -56], [22, -62], [34, -52], [36, -30]]} fill={L.hat} seed={sd + 14} />
					<Cut pts={[[-30, -36], [36, -38], [36, -31], [-30, -29]]} fill="#2a1d14" edge={0} seed={sd + 16} />
				</>
			)}
			{L.cap && (
				<>
					<Cut pts={[[-34, -30], [-30, -50], [-6, -58], [24, -52], [36, -36], [-4, -32]]} fill={L.cap} seed={sd + 17} />
					<Cut pts={[[18, -36], [52, -30], [48, -26], [16, -30]]} fill={shade(L.cap, 0.6)} seed={sd + 18} />
				</>
			)}
		</g>
	);
};

// ---------- Cast ----------
export const LOOKS = {
	// The unknown man: grey-brown double-breasted suit, no hat, red-white-blue tie
	unknown: {skin: '#d9a77f', hair: '#8b6a45', hairStyle: 'slick', top: '#6e6a62', topDark: '#55524b', shirt: '#efe9dc', tie: '#2f4b7a', legs: '#625e56', shoes: '#2b1e16'} as Look,
	detective: {skin: '#c9946c', hair: '#3a2a1e', hairStyle: 'short', top: '#3f4a5a', topDark: '#2d3542', shirt: '#e9e3d4', tie: '#7a2e24', legs: '#353d4a', shoes: '#1f1712', hat: '#4b3f33', coat: true} as Look,
	detective2: {skin: '#b98660', hair: '#251a12', hairStyle: 'short', top: '#7a6a52', topDark: '#5b4f3d', shirt: '#ece6d6', tie: '#33452c', legs: '#4e4535', shoes: '#22180f', hat: '#2e2a26', mustache: true} as Look,
	cleland: {skin: '#e0b28c', hair: '#cfc6b8', hairStyle: 'bald', top: '#4b4b55', topDark: '#3a3a42', shirt: '#f0ece2', tie: '#5a2a2a', legs: '#3a3a40', shoes: '#1d1712', glasses: true, mustache: true, apron: '#f1efe8'} as Look,
	walkerM: {skin: '#d19c74', hair: '#5a3c26', hairStyle: 'short', top: '#7d5a3c', topDark: '#5e432d', shirt: '#efe7d6', legs: '#4c3a2a', shoes: '#2a1c12', hat: '#6b5a44'} as Look,
	walkerW: {skin: '#e3b08a', hair: '#7a3f22', hairStyle: 'wavy', top: '#5f7d6a', topDark: '#4a6253', legs: '#d9a989', shoes: '#4a2a1c', dress: true} as Look,
	jessica: {skin: '#e6b893', hair: '#4a2e1c', hairStyle: 'wavy', top: '#3d5a7a', topDark: '#2f4660', legs: '#d4a585', shoes: '#2e2018', dress: true} as Look,
	boxall: {skin: '#d6a47c', hair: '#4a3322', hairStyle: 'short', top: '#6b6a3f', topDark: '#535231', shirt: '#cfc7a2', tie: '#4c4a2c', legs: '#5f5e38', shoes: '#2a1d12', cap: '#6b6a3f'} as Look,
	webb: {skin: '#d9a77f', hair: '#8b6a45', hairStyle: 'slick', top: '#5d5a54', topDark: '#47453f', shirt: '#eee8da', tie: '#6a3a2a', legs: '#4f4c46', shoes: '#2b1e16'} as Look,
	dorothy: {skin: '#e8bc98', hair: '#2e1d14', hairStyle: 'bun', top: '#8a3d3a', topDark: '#6c2f2d', legs: '#d8aa88', shoes: '#3a2018', dress: true} as Look,
	abbott: {skin: '#e2b08c', hair: '#9a9590', hairStyle: 'short', top: '#2f3b4c', topDark: '#232c39', shirt: '#dfe6ee', legs: '#2c2f36', shoes: '#1a1614', glasses: true, beard: true} as Look,
	colleen: {skin: '#ecc2a0', hair: '#b8874e', hairStyle: 'curly', top: '#4f6e5c', topDark: '#3d5647', legs: '#2f3036', shoes: '#1d1715', glasses: true, dress: true} as Look,
	clerk: {skin: '#cc9a72', hair: '#2f2118', hairStyle: 'slick', top: '#3b3b33', topDark: '#2c2c26', shirt: '#e6dfcd', tie: '#22221c', legs: '#33332c', shoes: '#1c1712', cap: '#2f3a4a', mustache: true} as Look,
	finder: {skin: '#c8926a', hair: '#6b4b30', hairStyle: 'short', top: '#8a5a32', topDark: '#6b4527', shirt: '#e8dcc4', legs: '#5a4630', shoes: '#2a1c12', hat: '#8b7a5c'} as Look,
	librarian: {skin: '#e4b48f', hair: '#9b9087', hairStyle: 'bun', top: '#5b4a6a', topDark: '#463953', legs: '#cfa384', shoes: '#2b1d16', dress: true, glasses: true} as Look,
	john: {skin: '#d8a882', hair: '#6a4a2e', hairStyle: 'short', top: '#4a5f7e', topDark: '#384a63', shirt: '#cfd6de', tie: '#2a3546', legs: '#45597a', shoes: '#1d1712', cap: '#4a5f7e'} as Look,
	spokes: {skin: '#c99a76', hair: '#2a211b', hairStyle: 'short', top: '#1f2a3d', topDark: '#172030', shirt: '#e8eef4', tie: '#3c6aa6', legs: '#1f2533', shoes: '#141210'} as Look,
};
