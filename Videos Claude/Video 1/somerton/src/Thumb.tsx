import React from 'react';
import {AbsoluteFill} from 'remotion';
import {WallBeach} from './scenes/beachShot';
import {LOOKS, tone} from './kit/toon';
import {Cut, Label, rect} from './kit/paper';
import {Slip} from './kit/props';
import {SANS, TYPE} from './kit/fonts';

// YouTube thumbnail (render at --scale=0.6667 → 1280x720).
// Rule of 3: the man (subject) + the thing that does not fit (v) + 2 words. Lower-right corner kept clear for the duration badge.
// The man is a dedicated close-up bust: the Toon rig is built for full-body shots and looks crude this big.
export type ThumbProps = {v: 'keane' | 'shud'};

const L = LOOKS.man;
const HX = 560; // head centre
const HY = 400;
const SHADOW = '#1a0f4a';
const LAMP = '#ffd98a';

// face outline (also used to clip the face shading)
const FACE = 'M -140 -60 C -146 60 -112 160 -42 196 Q 0 212 42 196 C 112 160 146 60 140 -60 C 136 -180 76 -222 0 -222 C -76 -222 -136 -180 -140 -60 Z';
// swept-back hair mass hugging the skull: hairline at the temples, side part on the left
const HAIR = 'M -146 -30 C -160 -120 -140 -190 -100 -225 C -80 -262 -30 -275 10 -268 C 50 -280 110 -258 130 -220 C 165 -190 165 -110 150 -30 C 140 -90 126 -130 104 -150 C 80 -138 50 -150 30 -168 C 10 -150 -20 -150 -50 -170 C -70 -150 -100 -140 -118 -120 C -130 -95 -136 -70 -134 -30 Z';

const Bust: React.FC = () => {
	const skinD = tone(L.skin, 0.84);
	const skinDD = tone(L.skin, 0.7);
	const hairD = tone(L.hair, 0.72);
	const hairL = tone(L.hair, 1.3);
	const J = L.jacket;
	return (
		<g>
			{/* jacket body + shoulders */}
			<path d="M -96 226 C -210 236 -304 276 -334 380 L -372 720 L 372 720 L 334 380 C 304 276 210 236 96 226 Z" fill={J} />
			<path d="M 150 250 C 250 270 316 300 334 380 L 372 720 L 250 720 L 230 420 Z" fill={tone(J, 0.82)} />
			<path d="M -150 250 C -230 268 -290 300 -312 360 L -300 420 L -220 330 Z" fill={tone(J, 1.15)} />
			{/* shirt V + collar */}
			<path d="M -96 226 L 0 500 L 96 226 Z" fill={L.shirt} />
			<path d="M -96 226 L -14 300 L -60 330 Z" fill={tone(L.shirt, 0.9)} />
			<path d="M 96 226 L 14 300 L 60 330 Z" fill={tone(L.shirt, 0.82)} />
			{/* tie: knot + blade with diagonal stripes (red, white, navy) */}
			<defs>
				<clipPath id="tieBlade">
					<path d="M -22 318 L 22 318 L 46 720 L -46 720 Z" />
				</clipPath>
			</defs>
			<path d="M -22 318 L 22 318 L 46 720 L -46 720 Z" fill={L.tie} />
			<g clipPath="url(#tieBlade)">
				{[0, 1, 2, 3, 4, 5, 6].map((i) => (
					<g key={i} transform={`translate(0 ${350 + i * 64}) rotate(-32)`}>
						<rect x={-80} y={0} width={160} height={10} fill="#f4efe4" />
						<rect x={-80} y={12} width={160} height={14} fill="#1f2a4a" />
					</g>
				))}
				<path d="M 10 318 L 22 318 L 46 720 L 20 720 Z" fill="#000" opacity={0.18} />
			</g>
			<path d="M -30 282 L 30 282 L 22 322 L -22 322 Z" fill={tone(L.tie!, 0.85)} />
			{/* lapels with notch */}
			<path d="M -96 226 L -160 300 L -130 330 L -150 352 L -40 520 L 0 520 Z" fill={tone(J, 0.9)} />
			<path d="M 96 226 L 160 300 L 130 330 L 150 352 L 40 520 L 0 520 Z" fill={tone(J, 0.76)} />
			<path d="M -96 226 L -150 296 L -146 300 L -92 236 Z" fill={tone(J, 1.25)} />
			{/* breast pocket, buttonhole, button */}
			<path d="M 180 470 L 270 462 L 272 474 L 182 482 Z" fill={tone(J, 0.65)} />
			<path d="M -120 400 L -84 396" stroke={tone(J, 0.6)} strokeWidth={5} strokeLinecap="round" />
			<circle cx={0} cy={640} r={11} fill={tone(J, 0.55)} />
			{/* neck with jaw shadow */}
			<path d="M -64 120 L 64 120 L 70 262 Q 0 300 -70 262 Z" fill={L.skin} />
			<path d="M -64 150 Q 0 236 64 150 L 66 200 Q 0 256 -66 200 Z" fill={skinD} />
			{/* ears */}
			{[-1, 1].map((sd) => (
				<g key={sd}>
					<ellipse cx={sd * 144} cy={10} rx={28} ry={48} fill={sd < 0 ? skinD : L.skin} />
					<path d={`M ${sd * 142} -16 C ${sd * 160} -10 ${sd * 158} 30 ${sd * 140} 40`} fill="none" stroke={skinDD} strokeWidth={6} strokeLinecap="round" />
				</g>
			))}
			{/* face + shading on the side away from the lamp (lamp is up-right) */}
			<defs>
				<clipPath id="faceClip">
					<path d={FACE} />
				</clipPath>
			</defs>
			<path d={FACE} fill={L.skin} />
			<g clipPath="url(#faceClip)">
				<path d="M -150 -100 C -120 -40 -112 80 -60 210 L -160 210 Z" fill={skinD} />
				<ellipse cx={-60} cy={-6} rx={46} ry={18} fill={skinD} opacity={0.7} />
				<ellipse cx={60} cy={-6} rx={46} ry={18} fill={skinD} opacity={0.5} />
			</g>
			{/* brows: heavy, slightly drawn together */}
			<path d="M -112 -58 C -90 -82 -50 -86 -22 -66 L -26 -54 C -54 -70 -88 -66 -108 -48 Z" fill={hairD} />
			<path d="M 112 -58 C 90 -82 50 -86 22 -66 L 26 -54 C 54 -70 88 -66 108 -48 Z" fill={hairD} />
			{/* closed eyes: lid line + lashes */}
			{[-1, 1].map((sd) => (
				<g key={sd} fill="none" stroke="#3a2420" strokeLinecap="round">
					<path d={`M ${sd * 30} -14 Q ${sd * 62} 4 ${sd * 96} -14`} strokeWidth={7} />
					{[0.3, 0.55, 0.8].map((t) => {
						const x = sd * (30 + 66 * t);
						return <path key={t} d={`M ${x} ${-6 + 4 * Math.sin(t * Math.PI)} l ${sd * 4} 12`} strokeWidth={4} />;
					})}
					<path d={`M ${sd * 34} -30 Q ${sd * 62} -40 ${sd * 92} -30`} stroke={skinDD} strokeWidth={4} opacity={0.6} />
				</g>
			))}
			{/* nose */}
			<path d="M -4 -30 C -10 20 -30 56 -26 70 C -18 84 0 82 10 76" fill="none" stroke={skinDD} strokeWidth={7} strokeLinecap="round" />
			<path d="M -30 74 Q -20 84 -8 78" fill="none" stroke={skinDD} strokeWidth={5} strokeLinecap="round" />
			<path d="M 30 74 Q 20 84 8 78" fill="none" stroke={skinDD} strokeWidth={5} strokeLinecap="round" />
			{/* mouth: closed, corners slightly down */}
			<path d="M -40 136 Q -20 128 0 130 Q 20 128 40 136" fill="none" stroke="#7a3a30" strokeWidth={7} strokeLinecap="round" />
			<path d="M -18 156 Q 0 160 18 156" fill="none" stroke={skinD} strokeWidth={6} strokeLinecap="round" />
			<path d="M -70 100 Q -62 120 -48 132" fill="none" stroke={skinD} strokeWidth={5} strokeLinecap="round" />
			<path d="M 70 100 Q 62 120 48 132" fill="none" stroke={skinD} strokeWidth={5} strokeLinecap="round" />
			{/* hair: mass, then combed strands clipped inside it, sideburns */}
			<defs>
				<clipPath id="hairClip">
					<path d={HAIR} />
				</clipPath>
			</defs>
			<path d={HAIR} fill={L.hair} />
			<g clipPath="url(#hairClip)" fill="none" strokeLinecap="round">
				<path d="M -134 -40 C -140 -120 -110 -190 -60 -222 C -100 -180 -116 -120 -116 -60 Z" fill={hairD} />
				<path d="M -50 -170 C -20 -224 40 -254 112 -244 C 60 -232 12 -206 -16 -160 Z" fill={hairL} />
				<path d="M 30 -168 C 60 -212 110 -228 146 -196 C 112 -198 82 -188 62 -158 Z" fill={hairD} />
				<path d="M -110 -130 C -80 -200 -20 -250 60 -262 C 0 -240 -50 -210 -84 -140 Z" fill={hairD} opacity={0.6} />
				{[-90, -40, 10, 60, 100].map((x0, i) => (
					<path key={x0} d={`M ${x0} ${-150 - i * 4} C ${x0 + 20} ${-205} ${x0 + 50} ${-235} ${x0 + 100} ${-258}`} stroke={i % 2 ? hairD : hairL} strokeWidth={4} opacity={0.8} />
				))}
				<path d="M 90 -200 C 120 -170 140 -120 146 -60" stroke={LAMP} strokeWidth={10} opacity={0.4} />
			</g>
			<path d="M -146 -40 L -132 -40 L -130 30 L -142 26 Z" fill={hairD} />
			<path d="M 146 -40 L 132 -40 L 130 30 L 142 26 Z" fill={hairD} />
		</g>
	);
};

const Clue: React.FC<{v: ThumbProps['v']}> = ({v}) =>
	v === 'keane' ? (
		<g transform="translate(560 900) rotate(-8)">
			<Cut pts={rect(-170, -70, 340, 140, 7)} fill="#f4ead2" />
			<circle cx={-130} cy={0} r={16} fill="#2a2030" />
			<Label x={20} y={26} text="T. KEANE" size={70} font={TYPE} color="#7a1f1a" />
		</g>
	) : (
		<g transform="translate(560 900) rotate(-6) scale(1.5)">
			<Slip unroll={1} />
		</g>
	);

// man + clue as one object: white outline around the whole silhouette, shadow right behind it (same shape, small offset)
const Subject: React.FC<{v: ThumbProps['v']}> = ({v}) => {
	const art = (
		<>
			<g transform={`translate(${HX} ${HY})`}>
				<Bust />
			</g>
			<Clue v={v} />
		</>
	);
	return (
		<>
			<g transform="translate(16 20)" opacity={0.55} filter="url(#subSh)">
				{art}
			</g>
			<g filter="url(#subOl)">{art}</g>
		</>
	);
};

export const Thumb: React.FC<ThumbProps> = ({v}) => (
	<AbsoluteFill>
		<WallBeach tod="night" cam={{x: 0, y: -60, z: 1.05}} man={false} vig={1} amb={0.3} lights={[{k: 'pt', x: HX + 200, y: 300, r: 900, c: LAMP, p: 0.9}]} />
		<svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<defs>
				<filter id="tsh" x="-20%" y="-20%" width="140%" height="140%">
					<feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.7" />
				</filter>
				<filter id="subOl" x="-20%" y="-20%" width="140%" height="140%">
					<feMorphology in="SourceAlpha" operator="dilate" radius={14} result="d" />
					<feFlood floodColor="#fff8ec" />
					<feComposite in2="d" operator="in" result="e" />
					<feMerge>
						<feMergeNode in="e" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
				<filter id="subSh" x="-20%" y="-20%" width="140%" height="140%">
					<feMorphology in="SourceAlpha" operator="dilate" radius={14} result="d" />
					<feFlood floodColor={SHADOW} />
					<feComposite in2="d" operator="in" />
				</filter>
				<radialGradient id="tdark" cx={560} cy={560} r={1300} gradientUnits="userSpaceOnUse">
					<stop offset="0.2" stopColor="#0e1116" stopOpacity="0" />
					<stop offset="0.6" stopColor="#0e1116" stopOpacity="0.88" />
				</radialGradient>
			</defs>
			{/* darken everything but the man so the words read at 160 px */}
			<rect width={1920} height={1080} fill="url(#tdark)" />
			<Subject v={v} />
			{/* hand-drawn arrow from the words to the clue */}
			<g filter="url(#tsh)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
				<path d="M 1300 600 C 1230 800 1080 900 880 905" strokeWidth={30} />
				<path d="M 930 835 L 872 905 L 945 960" strokeWidth={30} />
			</g>
			<g filter="url(#tsh)" fontFamily={SANS} fontWeight={700} textAnchor="middle" paintOrder="stroke" stroke="#0e1116" strokeWidth={14} strokeLinejoin="round">
				<text x={1500} y={330} fontSize={250} fill="#ffffff">
					¿QUIÉN
				</text>
				<text x={1500} y={560} fontSize={250} fill="#e0302a">
					ERA?
				</text>
			</g>
		</svg>
	</AbsoluteFill>
);
