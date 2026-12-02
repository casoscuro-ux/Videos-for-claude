import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Glow, Label, ngon, Pt, rect, rnd, strip} from './paper';
import {shade} from './Person';
import {SERIF, TYPE} from './fonts';

// Placement wrapper: position, rotation, scale
export const P: React.FC<{x: number; y: number; r?: number; s?: number; o?: number; children: React.ReactNode}> = ({x, y, r = 0, s = 1, o, children}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
		{children}
	</g>
);

// Wooden evidence table seen from above, with a desk lamp whose light lives in its own group.
export const TableTop: React.FC<{lamp?: Pt; tone?: string; night?: boolean}> = ({lamp = [180, 120], tone = '#7a5134', night = false}) => (
	<g>
		<rect x={-600} y={-600} width={3200} height={2400} fill={shade(tone, 0.8)} />
		{Array.from({length: 14}, (_, i) => (
			<g key={i}>
				<Cut pts={rect(-600, -600 + i * 170, 3200, 166, i, 2)} fill={shade(tone, 0.92 + (i % 3) * 0.05)} edge={0} boil={0.4} seed={i + 1} />
				{[0, 1, 2].map((j) => (
					<Cut key={j} pts={rect(-500 + ((i * 523 + j * 911) % 2600), -560 + i * 170 + 30 + j * 40, 260 + j * 80, 4, i * 3 + j, 1)} fill={shade(tone, 0.82)} edge={0} boil={0.3} seed={40 + i * 3 + j} />
				))}
			</g>
		))}
		<Cut pts={rect(260, 150, 1400, 820, 3, 4)} fill="#3d5a46" seed={90} />
		<Cut pts={rect(276, 166, 1368, 788, 4, 3)} fill="#4a6b54" edge={0} seed={91} />
		{/* anchored lamp: shade seen from above + its pool of light */}
		<g>
			<Glow x={lamp[0] + 260} y={lamp[1] + 240} r={900} color="#ffdc9a" o={night ? 0.5 : 0.32} />
			<Cut pts={ngon(lamp[0], lamp[1], 86, 70, 10, 2)} fill="#2f4a3a" seed={92} />
			<Cut pts={ngon(lamp[0] + 8, lamp[1] + 6, 54, 42, 9, 3)} fill="#fff1c4" seed={93} />
		</g>
	</g>
);

export const Tag: React.FC<{text: string; w?: number; seed?: number; color?: string}> = ({text, w = 150, seed = 1, color = '#f4eddc'}) => (
	<g>
		<Cut pts={rect(-w / 2, -22, w, 44, seed, 1.5)} fill={color} edge={2} seed={seed} />
		<Label x={0} y={9} text={text} size={24} font={TYPE} color="#7a1f1a" />
	</g>
);

// Suit jacket laid flat (top-down), with cut-label holes in collar
export const Jacket: React.FC<{color?: string; holes?: number}> = ({color = '#6e6a62', holes = 0}) => (
	<g>
		<Cut pts={[[-200, -230], [-60, -260], [0, -220], [60, -260], [200, -230], [330, 120], [250, 150], [190, -40], [200, 260], [-200, 260], [-190, -40], [-250, 150], [-330, 120]]} fill={color} seed={300} />
		<Cut pts={[[-60, -260], [0, -220], [60, -260], [40, -130], [0, 40], [-40, -130]]} fill={shade(color, 0.8)} seed={301} />
		<Cut pts={[[-34, -238], [34, -238], [20, -150], [-20, -150]]} fill="#d9d1c0" seed={302} />
		{Array.from({length: 4}, (_, i) => (
			<Cut key={i} pts={ngon(i % 2 ? 70 : -70, 60 + Math.floor(i / 2) * 80, 10, 10, 7, i)} fill={shade(color, 0.55)} edge={1.5} seed={303 + i} />
		))}
		{Array.from({length: holes}, (_, i) => (
			<g key={i}>
				<Cut pts={rect(-26 + i * 18 - 14, -212 + i * 8, 34, 16, i)} fill="#2a2420" edge={0} seed={310 + i} />
				{[0, 1, 2].map((j) => (
					<line key={j} x1={-26 + i * 18 - 14 + j * 12} y1={-212 + i * 8} x2={-26 + i * 18 - 10 + j * 12} y2={-216 + i * 8} stroke="#c9c0ac" strokeWidth={2} />
				))}
			</g>
		))}
	</g>
);

export const Tie: React.FC<{c1?: string; c2?: string}> = ({c1 = '#2f4b7a', c2 = '#b8342c'}) => (
	<g>
		<Cut pts={[[-26, -200], [26, -200], [34, -150], [52, 180], [0, 230], [-52, 180], [-34, -150]]} fill={c1} seed={320} />
		{[-120, -40, 40, 120].map((y, i) => (
			<Cut key={i} pts={[[-44, y + 30], [44, y - 10], [46, y + 6], [-44, y + 46]]} fill={i % 2 ? c2 : '#efe7d8'} edge={0} seed={321 + i} />
		))}
		<Cut pts={[[-30, -230], [30, -230], [26, -196], [-26, -196]]} fill={shade(c1, 0.8)} seed={326} />
	</g>
);

export const Bag: React.FC = () => (
	<g>
		<Cut pts={[[-160, -170], [160, -180], [180, 180], [-170, 190]]} fill="#d8cdb4" seed={330} />
		<Cut pts={[[-160, -170], [160, -180], [150, -130], [-150, -120]]} fill="#c4b799" edge={0} seed={331} />
		{[-120, -60, 0, 60, 120].map((x, i) => (
			<Cut key={i} pts={ngon(x, -150, 6, 6, 6, i)} fill="#8a7f67" edge={0} seed={332 + i} />
		))}
		<Cut pts={strip([-170, -150], [-240, -210], 8, 6)} fill="#a2967a" seed={338} />
	</g>
);

export const Singlet: React.FC = () => (
	<g>
		<Cut pts={[[-110, -200], [-60, -200], [-40, -120], [40, -120], [60, -200], [110, -200], [130, -80], [150, 230], [-150, 230], [-130, -80]]} fill="#efeadf" seed={340} />
		<Cut pts={[[-40, -120], [40, -120], [30, -90], [-30, -90]]} fill="#ddd5c6" edge={0} seed={341} />
	</g>
);

export const Scissors: React.FC<{open?: number}> = ({open = 0}) => (
	<g>
		<g transform={`rotate(${-open})`}>
			<Cut pts={[[0, -6], [190, -2], [205, 2], [0, 8]]} fill="#b9c0c6" seed={350} />
			<Cut pts={ngon(-40, -18, 30, 22, 9, 1)} fill="#2d2d33" seed={351} />
			<Cut pts={ngon(-40, -18, 16, 10, 8, 2)} fill="#4a6b54" edge={0} seed={352} />
		</g>
		<g transform={`rotate(${open})`}>
			<Cut pts={[[0, 8], [200, 4], [188, 12], [0, 14]]} fill="#a5adb3" seed={353} />
			<Cut pts={ngon(-40, 26, 30, 22, 9, 3)} fill="#2d2d33" seed={354} />
			<Cut pts={ngon(-40, 26, 16, 10, 8, 4)} fill="#4a6b54" edge={0} seed={355} />
		</g>
		<Cut pts={ngon(0, 4, 7, 7, 6, 5)} fill="#6f757b" seed={356} />
	</g>
);

// Table knife cut down to a short blade
export const Knife: React.FC = () => (
	<g>
		<Cut pts={[[-150, -14], [10, -14], [10, 14], [-150, 14]]} fill="#d7cdb4" seed={360} />
		<Cut pts={[[10, -10], [80, -12], [96, 2], [80, 10], [10, 10]]} fill="#bcc3c9" seed={361} />
		{[-120, -80, -40].map((x, i) => (
			<Cut key={i} pts={ngon(x, 0, 4, 4, 6, i)} fill="#8a8170" edge={0} seed={362 + i} />
		))}
	</g>
);

// Stencil brush: round stubby brush with short stiff bristles
export const Brush: React.FC = () => (
	<g>
		<Cut pts={[[-120, -16], [30, -22], [30, 22], [-120, 16]]} fill="#9b6a3c" seed={370} />
		<Cut pts={[[30, -26], [60, -26], [60, 26], [30, 26]]} fill="#b8b1a2" seed={371} />
		<Cut pts={[[60, -28], [104, -30], [108, 30], [60, 28]]} fill="#2b2520" seed={372} />
		<Cut pts={[[90, -30], [108, -30], [108, 30], [90, 30]]} fill="#3d3a5a" edge={0} seed={373} />
	</g>
);

// Reel of orange waxed thread (Barbour brand look-alike, unlabeled)
export const Spool: React.FC<{tail?: number}> = ({tail = 0}) => (
	<g>
		<Cut pts={ngon(0, 0, 70, 70, 12, 1)} fill="#d6c7a8" seed={380} />
		<Cut pts={ngon(0, 0, 58, 58, 12, 2)} fill="#e9852e" seed={381} />
		{[0, 1, 2, 3].map((i) => (
			<Cut key={i} pts={ngon(0, 0, 50 - i * 9, 50 - i * 9, 12, 3 + i, 0.03)} fill={i % 2 ? '#f09a45' : '#d9731f'} edge={0} seed={382 + i} />
		))}
		<Cut pts={ngon(0, 0, 14, 14, 8, 7)} fill="#7a5134" seed={387} />
		{tail > 0 && <Cut pts={strip([50, 20], [50 + tail, 40 + tail * 0.1], 4, 4)} fill="#e9852e" edge={1} seed={388} />}
	</g>
);

export const Trousers: React.FC<{color?: string}> = ({color = '#625e56'}) => (
	<g>
		<Cut pts={[[-180, -300], [180, -300], [200, 340], [40, 340], [0, -40], [-40, 340], [-200, 340]]} fill={color} seed={390} />
		<Cut pts={[[-180, -300], [180, -300], [178, -250], [-178, -250]]} fill={shade(color, 0.8)} seed={391} />
		<Cut pts={[[80, -230], [160, -230], [150, -150], [90, -150]]} fill={shade(color, 0.86)} seed={392} />
		{/* the little fob pocket under the waistband */}
		<Cut pts={[[-140, -238], [-70, -238], [-72, -206], [-138, -206]]} fill={shade(color, 0.7)} edge={1.5} seed={393} />
	</g>
);

// Rolled slip printed "Tamám Shud"
export const Slip: React.FC<{unroll?: number}> = ({unroll = 1}) => {
	const w = 40 + 300 * unroll;
	return (
		<g>
			<Cut pts={[[-w / 2, -36], [w / 2, -40], [w / 2 + 4, 38], [-w / 2 - 2, 36]]} fill="#efe6cf" seed={400} />
			{unroll < 0.95 && <Cut pts={ngon(w / 2, 0, 18, 42, 9, 2)} fill="#e2d6b8" seed={401} />}
			<g opacity={Math.max(0, unroll * 1.6 - 0.6)}>
				<Label x={0} y={12} text="Tamám Shud" size={44} font={SERIF} color="#2a201a" />
			</g>
		</g>
	);
};

// Small book (Rubaiyat) seen from above. torn: last page corner missing
export const Book: React.FC<{color?: string; title?: boolean; back?: boolean}> = ({color = '#5b3a2a', title = true, back = false}) => (
	<g>
		<Cut pts={rect(-150, -210, 300, 420, 5, 3)} fill={color} seed={410} />
		<Cut pts={rect(-132, -192, 264, 384, 6, 2)} fill={shade(color, 1.12)} edge={0} seed={411} />
		{title && !back && (
			<>
				<Label x={0} y={-60} text="RUBAIYAT" size={34} font={SERIF} color="#e9cf8a" spacing={3} />
				<Label x={0} y={-16} text="Omar Khayyam" size={22} font={SERIF} color="#e9cf8a" />
				<Cut pts={ngon(0, 80, 36, 36, 10, 2)} fill="#c9a85a" edge={1.5} seed={412} />
			</>
		)}
	</g>
);

export const Card: React.FC<{w: number; h: number; color?: string; seed?: number; children?: React.ReactNode}> = ({w, h, color = '#efe7d6', seed = 1, children}) => (
	<g>
		<Cut pts={rect(-w / 2, -h / 2, w, h, seed, 2.5)} fill={color} seed={seed} />
		{children}
	</g>
);

export const RedX: React.FC<{size?: number; p?: number}> = ({size = 120, p = 1}) => {
	const a = Math.min(1, p * 2);
	const b = Math.max(0, p * 2 - 1);
	const L = size / 2;
	return (
		<g>
			{a > 0 && <Cut pts={strip([-L, -L], [-L + 2 * L * a, -L + 2 * L * a], 18, 18)} fill="#c0322a" seed={420} />}
			{b > 0 && <Cut pts={strip([L, -L], [L - 2 * L * b, -L + 2 * L * b], 18, 18)} fill="#c0322a" seed={421} />}
		</g>
	);
};

export const Stamp: React.FC<{text: string; p: number; color?: string; w?: number}> = ({text, p, color = '#b3302a', w = 380}) => {
	if (p <= 0) return null;
	const sc = 1 + (1 - Math.min(1, p)) * 0.6;
	return (
		<g transform={`scale(${sc}) rotate(-8)`} opacity={Math.min(1, p * 1.5)}>
			<polygon points={`${-w / 2},-50 ${w / 2},-54 ${w / 2 + 4},50 ${-w / 2 - 2},52`} fill="none" stroke={color} strokeWidth={8} />
			<Label x={0} y={18} text={text} size={50} font={TYPE} color={color} spacing={4} />
		</g>
	);
};

export const Cigarette: React.FC<{burn?: number}> = ({burn = 0.5}) => (
	<g>
		<Cut pts={rect(-60, -7, 120 * (1 - burn * 0.5), 14, 1, 0.8)} fill="#f2ede2" seed={430} />
		<Cut pts={rect(-60, -7, 34, 14, 2, 0.6)} fill="#d79b55" seed={431} />
		<Cut pts={rect(-60 + 120 * (1 - burn * 0.5) - 8, -7, 10, 14, 3, 0.6)} fill="#5a5048" edge={0} seed={432} />
	</g>
);

// Plaster bust of the dead man's head and shoulders (front-ish view, eyes closed)
export const Bust: React.FC = () => (
	<g>
		<Cut pts={[[-150, 150], [150, 150], [130, 60], [60, 30], [-60, 30], [-130, 60]]} fill="#e9e5dc" seed={440} />
		<Cut pts={strip([0, 40], [0, -10], 70, 64)} fill="#ddd8cd" seed={441} />
		<Cut pts={[[-70, -40], [-76, -120], [-50, -170], [0, -186], [50, -170], [76, -120], [70, -40], [44, 0], [0, 14], [-44, 0]]} fill="#ece8df" seed={442} />
		<Cut pts={[[0, -100], [12, -60], [0, -52], [-6, -60]]} fill="#d6d1c5" edge={0} seed={443} />
		<Cut pts={[[-44, -94], [-16, -92], [-16, -88], [-44, -90]]} fill="#bdb7aa" edge={0} seed={444} />
		<Cut pts={[[16, -92], [44, -94], [44, -90], [16, -88]]} fill="#bdb7aa" edge={0} seed={445} />
		<Cut pts={[[-22, -30], [22, -30], [22, -27], [-22, -27]]} fill="#bdb7aa" edge={0} seed={446} />
		<Cut pts={[[70, -40], [76, -120], [50, -170], [30, -176], [52, -110], [46, -30]]} fill="#d9d4c8" edge={0} seed={447} />
	</g>
);

// Floating dust motes in a light pool
export const Dust: React.FC<{n?: number; x: number; y: number; w: number; h: number; color?: string}> = ({n = 18, x, y, w, h, color = '#fff3cf'}) => {
	const f = useCurrentFrame();
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const px = x + ((rnd(i, 1) * 0.5 + 0.5) * w + Math.sin(f / 50 + i) * 20) % w;
				const py = y + ((rnd(i, 2) * 0.5 + 0.5) * h - f * 0.3 * (0.5 + (i % 3) * 0.3) + h * 10) % h;
				return <polygon key={i} points={ngon(px, py, 2.5, 2.5, 5, i).map((q) => q.join(',')).join(' ')} fill={color} opacity={0.5} />;
			})}
		</g>
	);
};
