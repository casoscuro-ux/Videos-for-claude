import React from 'react';
import {AbsoluteFill} from 'remotion';
import {WallBeach} from './scenes/beachShot';
import {LOOKS, Toon} from './kit/toon';
import {Cut, Label, rect} from './kit/paper';
import {Obj} from './kit/obj';
import {Slip} from './kit/props';
import {SANS, TYPE} from './kit/fonts';

// YouTube thumbnail (render at --scale=0.6667 → 1280x720).
// Rule of 3: the man (subject) + the thing that does not fit (v) + 2 words. Lower-right corner kept clear for the duration badge.
export type ThumbProps = {v: 'keane' | 'shud'};

const MAN = {x: 560, hip: 1180, s: 3.1};

const Clue: React.FC<{v: ThumbProps['v']}> = ({v}) =>
	v === 'keane' ? (
		<Obj r={10} dropO={0.45}>
			<g transform="translate(600 900) rotate(-8)">
				<Cut pts={rect(-170, -70, 340, 140, 7)} fill="#f4ead2" />
				<circle cx={-130} cy={0} r={16} fill="#2a2030" />
				<Label x={20} y={26} text="T. KEANE" size={70} font={TYPE} color="#7a1f1a" />
			</g>
		</Obj>
	) : (
		<Obj r={10} dropO={0.45}>
			<g transform="translate(600 900) rotate(-6) scale(1.5)">
				<Slip unroll={1} />
			</g>
		</Obj>
	);

export const Thumb: React.FC<ThumbProps> = ({v}) => (
	<AbsoluteFill>
		<WallBeach tod="night" cam={{x: 0, y: -60, z: 1.05}} man={false} vig={1} amb={0.3} lights={[{k: 'pt', x: MAN.x + 200, y: 300, r: 900, c: '#ffd98a', p: 0.9}]}>
			<Toon x={MAN.x} hip={MAN.hip} s={MAN.s} view="front" look={LOOKS.man} mood="sad" closed breathe={false} r={12} />
			<Clue v={v} />
		</WallBeach>
		<svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
			<defs>
				<filter id="tsh" x="-20%" y="-20%" width="140%" height="140%">
					<feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000" floodOpacity="0.7" />
				</filter>
				<radialGradient id="tdark" cx={560} cy={560} r={1300} gradientUnits="userSpaceOnUse">
					<stop offset="0.2" stopColor="#0e1116" stopOpacity="0" />
					<stop offset="0.6" stopColor="#0e1116" stopOpacity="0.88" />
				</radialGradient>
			</defs>
			{/* darken everything but the man so the words read at 160 px */}
			<rect width={1920} height={1080} fill="url(#tdark)" />
			{/* hand-drawn arrow from the words to the clue */}
			<g filter="url(#tsh)" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
				<path d="M 1300 600 C 1230 800 1080 900 900 905" strokeWidth={30} />
				<path d="M 950 835 L 892 905 L 965 960" strokeWidth={30} />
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
