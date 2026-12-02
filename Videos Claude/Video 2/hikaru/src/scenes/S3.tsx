import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cut, Label, ngon, Pt, rect, rnd, strip, useCam} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Lighting, Light} from '../kit/light';
import {LOOKS, Pose, Toon, nz, seated, tone, walkPose} from '../kit/toon';
import {Bird, Bubble, Bush, Cloud, Emoji, Heart, PAL, Plaque, Rising, Tree, Frame} from '../kit/world';
import {Calendar, HallBack, HallFloor, Pendant, Rope, flashAt} from '../kit/sets2';
import {Piece} from '../kit/chess';
import {SANS} from '../kit/fonts';
import {S, World, lerp, mixPose, pop, prog} from './common';
import {StreamRoom} from './S2';

const HK = LOOKS.hikaru;
const MC = LOOKS.carlsen;
const FLOOR = 1420;

// Standings board on an easel: rows of blank bars, one named row that can slide
const Board: React.FC<{x: number; y: number; w: number; rows: number; row: number; name: string; badge?: string; badgeP?: number; glow?: number; seed?: number}> = ({x, y, w, rows, row, name, badge, badgeP = 0, glow = 0, seed = 0}) => {
	const rh = 78;
	const h = rows * rh + 120;
	return (
		<>
			<Obj r={7} dropO={0.32}>
				<Cut pts={strip([x + 40, y + h], [x + 10, y + h + 260], 16, 16)} fill="#6a3a22" />
				<Cut pts={strip([x + w - 40, y + h], [x + w - 10, y + h + 260], 16, 16)} fill="#6a3a22" />
				<Cut pts={rect(x - 16, y - 16, w + 32, h + 32, seed)} fill="#8a4a2c" />
				<Cut pts={rect(x, y, w, h, seed + 1)} fill="#13285a" />
				<Label x={x + w / 2} y={y + 72} text="CLASIFICACIÓN" size={46} font={SANS} weight={700} color={PAL.gold} spacing={3} />
				{Array.from({length: rows}, (_, i) => (
					<g key={i}>
						<Cut pts={rect(x + 24, y + 104 + i * rh, 56, rh - 16, seed + 10 + i)} fill="#22407a" />
						<Cut pts={rect(x + 94, y + 104 + i * rh, (w - 130) * (0.55 + 0.35 * Math.abs(rnd(i, seed))), rh - 16, seed + 30 + i)} fill="#1d3870" />
					</g>
				))}
			</Obj>
			<Obj r={5} dropO={0.35}>
				<g transform={`translate(0 ${row * rh})`}>
					<Cut pts={rect(x + 12, y + 96, w - 24, rh, seed + 50)} fill={PAL.gold} />
					<Label x={x + 52} y={y + 150} text="•" size={44} font={SANS} weight={700} color={PAL.ink} />
					<Label x={x + 94} y={y + 151} text={name} size={44} font={SANS} weight={700} color={PAL.ink} anchor="start" />
					{glow > 0 && <rect x={x + 6} y={y + 90} width={w - 12} height={rh + 12} fill="none" stroke="#fff6c0" strokeWidth={6} opacity={glow} />}
				</g>
			</Obj>
			{badge && badgeP > 0 && (
				<g transform={`translate(${x + w + 10} ${y + 136 + row * rh}) scale(${badgeP}) rotate(8)`}>
					<Plaque x={0} y={0} text={badge} w={130} h={100} size={66} c={PAL.red} ink={PAL.cream} />
				</g>
			)}
		</>
	);
};

// ======================= H16 =======================
// April 2026: back at the Candidates as top seed. He walks in; the seeding board puts him first.
export const H16: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, -260, 60, 1.12],
		[80, -40, 20, 1.08],
		[152, 90, -40, 1.14],
	]);
	const walking = f < 78;
	const hx = lerp(-160, 400, Math.min(1, f / 78));
	const point = prog(f, 92, 106);
	let pose: Pose = walking ? walkPose(f / 16, 1, 5) : {armN: [6, 14], armF: [-4, 10]};
	if (!walking) pose = mixPose(pose, {armF: [118, 4], armN: [10, 30], handF: 'point', tilt: -4, eye: [1, -0.4]}, point);
	const fl = [0, 1, 2].map((i) => flashAt(f, i + 7));
	return (
		<World
			cam={cam}
			bg="#14305a"
			under={
				<>
					<HallBack floor={FLOOR} sub="2026" />
					<HallFloor floor={FLOOR} />
				</>
			}
			light={
				<Lighting
					id="h16"
					ambient={0.45}
					lights={[
						{k: 'cone', x: 400, y: -200, dir: ((Math.atan2(hx - 400, FLOOR - 200 + 200) * 180) / Math.PI) * 1, spread: 16, len: 1900, c: '#ffe6a8', dust: true},
						{k: 'cone', x: 880, y: 280, dir: 0, spread: 50, len: 900, c: '#fff0c0'},
						...fl.map((v, i): Light => ({k: 'pt', x: -200 + i * 140, y: 1100, r: 500, c: '#ffffff', p: v})),
					]}
				/>
			}
		>
			<Pendant x={880} y={220} seed={4} />
			{/* photographers behind the rope, seen at 3/4 */}
			{[-300, -150, 0].map((x, i) => (
				<Toon key={i} x={x} ground={FLOOR - 70} s={0.8} look={i === 1 ? {...LOOKS.host, jacket: '#2f7a5a'} : {...LOOKS.runner, jacket: i ? '#3a3456' : '#6a4fa8', glasses: !i}} view="q" seed={50 + i} pose={{armN: [150, -40], armF: [140, -30]}} mood="focus" r={6} />
			))}
			<Rope x0={-420} x1={120} floor={FLOOR - 40} posts={4} />
			<Board x={620} y={380} w={380} rows={6} row={0} name="NAKAMURA" glow={f > 90 ? 0.6 + 0.4 * Math.sin(f / 4) : 0} badge="Nº 1" badgeP={f > 92 ? pop(f, 92, 14) : 0} />
			<Toon x={hx} ground={FLOOR} look={HK} view="q" seed={1} pose={pose} mood={f > 92 ? 'smile' : 'focus'} r={7} cast={{floor: FLOOR, sx: -0.2, sy: 0.12, o: 0.35}} />
			<g transform={`translate(${190} ${330}) scale(${pop(f, 4, 14)}) rotate(-5)`}>
				<Calendar x={0} y={0} from="2026" to="ABRIL" p={prog(f, 14, 28)} month="2026" s={0.9} />
			</g>
		</World>
	);
};

// ======================= H17 =======================
// He lost two of his first five games: five kings on five boards, two of them topple.
export const H17: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, -40, 1.0],
		[83, 0, -10, 1.04],
	]);
	const falls = [1, 3];
	const fallT = [14, 32];
	return (
		<World
			cam={cam}
			bg="#5a1d3a"
			under={
				<>
					<rect x={-400} y={-400} width={1900} height={2800} fill="#6b2440" />
					{Array.from({length: 22}, (_, i) => (
						<rect key={i} x={-400 + i * 90} y={-400} width={40} height={2800} fill="#742a48" />
					))}
					<rect x={-400} y={1180} width={1900} height={1200} fill="#c96a2c" />
					{Array.from({length: 14}, (_, i) => (
						<rect key={i} x={-400 + i * 140} y={1180} width={70} height={1200} fill="#a8531f" />
					))}
				</>
			}
			light={<Lighting id="h17" ambient={0.4} lights={[{k: 'cone', x: 540, y: -100, spread: 46, len: 1800, c: '#ffe8c0', dust: true}]} />}
		>
			{/* five small boards on a long shelf, appearing one by one */}
			<Obj r={7} dropO={0.3}>
				<Cut pts={rect(-60, 760, 1200, 40, 1)} fill="#8a4a2c" />
				<Cut pts={rect(-60, 790, 1200, 16, 2)} fill="#6a3420" />
			</Obj>
			{Array.from({length: 5}, (_, i) => {
				const x = 120 + i * 210;
				const p = pop(f, 2 + i * 7, 12);
				if (p <= 0) return null;
				const fi = falls.indexOf(i);
				const t = fi >= 0 ? prog(f, fallT[fi], fallT[fi] + 10) : 0;
				const bounce = fi >= 0 && f > fallT[fi] + 10 ? Math.abs(Math.sin((f - fallT[fi] - 10) / 2.2)) * 8 * Math.exp(-(f - fallT[fi] - 10) / 8) : 0;
				const shake = fi < 0 && f > 14 ? nz(f / 2, i) * (f < 44 ? 2 : 0) : 0;
				return (
					<g key={i} transform={`translate(${x} 760) scale(${p}) translate(${-x} -760)`}>
						<Obj r={5} dropO={0.3}>
							<Cut pts={[[x - 86, 760], [x + 86, 760], [x + 70, 720], [x - 70, 720]]} fill="#f3d9a8" />
							{[0, 1, 2, 3].map((q) => (
								<Cut key={q} pts={[[x - 86 + q * 43, 760], [x - 64 + q * 43, 760], [x - 52 + q * 35, 720], [x - 70 + q * 35, 720]]} fill="#c47a3e" />
							))}
						</Obj>
						<Obj r={5} dropO={0.35}>
							<g transform={`rotate(${t * 88} ${x + 40} 740) translate(0 ${-bounce})`}>
								<Piece kind="K" x={x + shake} y={740} h={170} white seed={i} />
							</g>
						</Obj>
						{fi >= 0 && f > fallT[fi] + 8 && (
							<g transform={`translate(${x} 560) scale(${pop(f, fallT[fi] + 8, 10)}) rotate(${rnd(i) * 12})`}>
								<Obj r={4} dropO={0.25}>
									<Cut pts={strip([-50, -50], [50, 50], 24, 24)} fill={PAL.red} />
									<Cut pts={strip([50, -50], [-50, 50], 24, 24)} fill={PAL.red} />
								</Obj>
							</g>
						)}
					</g>
				);
			})}
			{f > 44 && (
				<g transform={`translate(540 330) scale(${pop(f, 44, 14)}) rotate(-3)`}>
					<Plaque x={0} y={0} text="2 DERROTAS EN 5" w={560} h={120} size={70} c={PAL.cream} ink={PAL.red} />
				</g>
			)}
			{/* Hikaru reacts: flinches on each fall, hand to head */}
			<Toon
				x={540}
				ground={1560}
				s={1.05}
				look={HK}
				view="front"
				seed={1}
				pose={{
					armN: [lerp(-10, -150, prog(f, 16, 26)), lerp(10, 120, prog(f, 16, 26))],
					armF: [lerp(10, 150, prog(f, 34, 44)), lerp(-10, -120, prog(f, 34, 44))],
					tilt: (f > fallT[0] && f < fallT[0] + 8 ? 6 : 0) + (f > fallT[1] && f < fallT[1] + 8 ? -6 : 0),
					eye: [0, -0.6],
				}}
				mood={f > 14 ? 'shock' : 'tense'}
				r={8}
				cast={{floor: 1560, sx: 0.1, sy: 0.08, o: 0.3}}
			/>
		</World>
	);
};

// ======================= H18 =======================
// Finished fifth, and lost the most rating points of anyone: his row slides down, a falling chart, a rain cloud.
export const H18: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, -260, 1.05],
		[40, 0, -220, 1.05],
		[90, 0, 120, 1.0],
		[143, 0, 160, 1.04],
	]);
	const row = lerp(0, 4, prog(f, 0, 14));
	const chart = prog(f, 60, 110);
	const pts: Pt[] = Array.from({length: 9}, (_, i) => {
		const t = i / 8;
		return [560 + t * 420, 1120 + t * t * 300 + (i % 2) * 18];
	});
	const visible = pts.slice(0, Math.max(2, Math.ceil(chart * 9)));
	const rain = f > 70;
	const RF = 1720;
	return (
		<World
			cam={cam}
			bg="#14305a"
			under={
				<>
					<rect x={-400} y={-600} width={1900} height={RF + 600} fill="#17507a" />
					{Array.from({length: 22}, (_, i) => (
						<rect key={i} x={-400 + i * 90} y={-600} width={40} height={RF + 600} fill="#1b5c8a" />
					))}
					<rect x={-400} y={RF} width={1900} height={800} fill="#c96a2c" />
				</>
			}
			light={<Lighting id="h18" ambient={0.38} lights={[{k: 'cone', x: 540, y: -300, spread: 40, len: 2400, c: '#fff0c8', dust: true}]} />}
		>
			<Board x={240} y={-20} w={600} rows={8} row={row} name="NAKAMURA" badge="5º" badgeP={f > 8 ? pop(f, 8, 14) : 0} />
			{/* chart on a stand */}
			<Obj r={7} dropO={0.3}>
				<Cut pts={rect(520, 980, 500, 520, 3)} fill={PAL.cream} />
				{[1060, 1160, 1260, 1360].map((y, i) => (
					<Cut key={i} pts={rect(540, y, 460, 4, 10 + i)} fill="#d8ccb0" />
				))}
				<Label x={770} y={1040} text="RATING" size={44} font={SANS} weight={700} color={PAL.ink} spacing={3} />
				<Cut pts={strip([770, 1500], [770, RF], 16, 16)} fill="#6a3a22" />
			</Obj>
			<polyline points={visible.map((p) => p.join(',')).join(' ')} fill="none" stroke={PAL.red} strokeWidth={14} strokeLinejoin="round" />
			{chart > 0.95 && (
				<g transform={`translate(${pts[8][0]} ${pts[8][1]}) scale(${pop(f, 108, 10)})`}>
					<Cut pts={[[-30, -10], [30, -10], [0, 40]]} fill={PAL.red} />
				</g>
			)}
			{f > 72 && (
				<g transform={`translate(770 920) scale(${pop(f, 72, 14)}) rotate(-3)`}>
					<Plaque x={0} y={0} text="EL QUE MÁS PERDIÓ" w={470} h={96} size={52} c={PAL.red} ink={PAL.cream} />
				</g>
			)}
			{/* bench + slumped Hikaru, a small rain cloud follows his mood */}
			<Obj r={6} dropO={0.3}>
				<Cut pts={rect(80, RF - 120, 380, 26, 1)} fill="#8a4a2c" />
				<Cut pts={rect(100, RF - 100, 22, 100, 2)} fill="#6a3420" />
				<Cut pts={rect(420, RF - 100, 22, 100, 3)} fill="#6a3420" />
			</Obj>
			<Toon x={250} hip={RF - 134} look={HK} view="q" seed={1} pose={seated({lean: 24, armN: [70, 70], armF: [60, 80], tilt: 14, eye: [0.2, 1]})} mood="sad" r={7} />
			{rain && (
				<g transform={`translate(${280 + nz(f / 30, 2) * 20} ${RF - 720}) scale(${pop(f, 70, 14)})`}>
					<Cloud x={0} y={0} s={0.55} seed={9} speed={0} c="#8a92b8" />
					{Array.from({length: 9}, (_, i) => {
						const t = ((f * 2.2 + i * 17) % 60) / 60;
						return <Cut key={i} pts={strip([-70 + i * 18, 10 + t * 160], [-74 + i * 18, 34 + t * 160], 4, 4)} fill="#7ac8f0" opacity={1 - t} />;
					})}
				</g>
			)}
		</World>
	);
};

// ======================= H19 =======================
// Carlsen had called him the second-best player in the world: an interview at the press wall.
export const H19: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, 40, 1.08],
		[107, 30, 0, 1.18],
	]);
	const FL = 1480;
	const b = prog(f, 36, 50);
	const fl = [0, 1].map((i) => flashAt(f, i + 21));
	const gest = nz(f / 16, 4);
	return (
		<World
			cam={cam}
			bg="#e8e2d0"
			under={
				<>
					<rect x={-400} y={-400} width={1900} height={FL + 400} fill="#f2ece0" />
					{Array.from({length: 9}, (_, r) =>
						Array.from({length: 8}, (_, c) => (
							<g key={`${r}${c}`} transform={`translate(${-200 + c * 200 + (r % 2) * 100} ${-100 + r * 190})`}>
								<Cut pts={ngon(0, 0, 46, 46, 8, r * 8 + c)} fill={(r + c) % 2 ? '#1f8a8a' : PAL.orange} opacity={0.85} />
								<Piece kind={(r + c) % 2 ? 'N' : 'K'} x={0} y={28} h={52} white seed={r + c} />
							</g>
						)),
					)}
					<rect x={-400} y={FL} width={1900} height={900} fill="#3a2a7a" />
				</>
			}
			fg={
				<>
					<Toon x={-60} ground={2160} s={1.45} look={{...LOOKS.runner, jacket: '#3a3456', glasses: false}} view="back" seed={61} pose={{armN: [170, -10], armF: [-170, 10]}} r={8} dropO={0.2} />
				</>
			}
			light={
				<Lighting
					id="h19"
					ambient={0.18}
					lights={[{k: 'pt', x: 540, y: 900, r: 900, c: '#fff0d0'}, ...fl.map((v, i): Light => ({k: 'pt', x: i ? 1100 : -40, y: 1500, r: 700, c: '#ffffff', p: v}))]}
				/>
			}
		>
			<Toon x={360} ground={FL} look={MC} view="q" facing={1} seed={3} pose={{armN: [40 + gest * 30, 60 + gest * 30], armF: [20, 40], handN: 'open', eye: [0.6, 0]}} mood="smile" talking={f < 100} r={7} cast={{floor: FL, sx: -0.15, sy: 0.1, o: 0.3}} />
			<Toon
				x={800}
				ground={FL}
				look={LOOKS.host}
				view="q"
				facing={-1}
				seed={8}
				pose={{armF: [82, 6], armN: [10, 40]}}
				holdF={
					<g transform="translate(-10 -6) rotate(-70)">
						<Cut pts={rect(-8, -10, 16, 80, 1)} fill="#2a2440" />
						<Cut pts={ngon(0, -16, 18, 22, 9, 2)} fill="#5a5676" />
						<Cut pts={rect(-14, 20, 28, 20, 3)} fill={PAL.red} />
					</g>
				}
				mood="calm"
				r={7}
				cast={{floor: FL, sx: -0.15, sy: 0.1, o: 0.3}}
			/>
			<Bubble x={150} y={250} w={680} h={420} tx={380} ty={820} p={b} seed={5}>
				<Frame x={200} y={300} w={210} h={250} c={PAL.blue} seed={8}>
					<svg x={200} y={300} width={210} height={250} viewBox="0 0 210 250">
						<rect width={210} height={250} fill="#8ac8f0" />
						<Toon x={105} hip={300} s={0.78} look={HK} view="q" seed={1} pose={{armN: [6, 10], armF: [-6, 10]}} mood="smile" r={3} dropO={0} />
					</svg>
				</Frame>
				{f > 50 && (
					<g transform={`translate(620 380) scale(${pop(f, 50, 12)})`}>
						<Plaque x={0} y={0} text="Nº 2" w={200} h={110} size={84} c="#c0c4d8" ink={PAL.ink} />
					</g>
				)}
				{f > 92 && <Label x={620} y={540} text="DEL MUNDO" size={50} font={SANS} weight={700} color={PAL.ink} o={prog(f, 92, 100)} />}
			</Bubble>
		</World>
	);
};

// ======================= H20 =======================
// In May Nakamura agreed: "I think the ratings don't actually lie" (typed word by word).
export const H20: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 40, 60, 1.02],
		[90, 0, 0, 1.08],
		[181, -40, -40, 1.14],
	]);
	const nod = f > 64 && f < 92 ? Math.sin((f - 64) / 3) * 8 : 0;
	const g = nz(f / 20, 7);
	const pose = seated({lean: 8, tilt: nod, armN: f > 50 && f < 92 ? [100, 60] : [64 + g * 20, 40], armF: [70, 26], handN: f > 50 && f < 92 ? 'thumb' : 'open', eye: [0.6, 0]});
	const words: [string, number][] = [
		['I', 97],
		['THINK', 99],
		['THE', 107],
		['RATINGS', 115],
		["DON'T", 125],
		['ACTUALLY', 138],
		['LIE', 149],
	];
	const line1 = words.slice(0, 4).filter(([, t]) => f >= t).map(([w]) => w).join(' ');
	const line2 = words.slice(4).filter(([, t]) => f >= t).map(([w]) => w).join(' ');
	return (
		<StreamRoom
			id="h20"
			cam={cam}
			pose={pose}
			mood={f > 50 ? 'smile' : 'calm'}
			talking={f > 92}
			calFrom="ABRIL"
			calTo="MAYO"
			cal={prog(f, 12, 26)}
			month="2026"
			night={false}
			extra={
				<>
					<Rising x={620} y={900} w={300} h={500} n={6} seed={5} from={20} render={(i, x, y, s) => (i % 2 ? <Heart x={x} y={y} s={0.55 * s} seed={i} /> : <Emoji x={x} y={y} s={0.55 * s} kind={i % 4 ? 'clap' : 'wow'} seed={i} />)} />
					<Bubble x={60} y={180} w={760} h={330} tx={420} ty={900} p={prog(f, 90, 100)} seed={4}>
						<text x={440} y={300} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={64} fill={PAL.ink}>
							“{line1}
						</text>
						<text x={440} y={390} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={64} fill={PAL.red}>
							{line2}
							{f >= 149 ? '”' : ''}
						</text>
					</Bubble>
				</>
			}
		/>
	);
};

// ======================= H21 =======================
// July list: 31 points apart, 2823 vs 2792. Two columns rise; the gap is measured.
export const H21: React.FC<S> = () => {
	const f = useCurrentFrame();
	const cam = useCam([
		[0, 0, -100, 1.0],
		[120, 0, -40, 1.02],
		[230, 0, 0, 1.0],
		[301, 0, 30, 0.96],
	]);
	const GR = 1500;
	const rise = prog(f, 26, 84);
	const hC = 760 * rise;
	const hN = (760 - 31 * 7) * rise;
	const xC = 330;
	const xN = 750;
	const W2 = 250;
	const topC = GR - hC;
	const topN = GR - hN;
	const brace = prog(f, 88, 104);
	const count = (v: number, t0: number) => Math.round(lerp(2700, v, prog(f, t0, t0 + 18)));
	const mcPose: Pose = f > 220 ? {armN: [40, 100], armF: [-40, -100], tilt: 4} : {armN: [-30 + nz(f / 20, 2) * 10, 30], armF: [30, -30]};
	const hkPose: Pose = f > 220 ? {armN: [-60, -40], armF: [60, 40], tilt: -6, eye: [-0.8, -0.4]} : {armN: [-20, 30], armF: [20, -30], eye: [-0.6, -0.6]};
	return (
		<World
			cam={cam}
			bg="#f0a040"
			sky={
				<>
					<defs>
						<linearGradient id="sk21" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#f6c860" />
							<stop offset="1" stopColor="#f08a3a" />
						</linearGradient>
					</defs>
					<rect x={-600} y={-600} width={2300} height={3200} fill="url(#sk21)" />
				</>
			}
			far={
				<>
					{[
						[-300, 1500, 200, 1100, 700, 1500],
						[400, 1500, 900, 1050, 1400, 1500],
					].map(([a, b, c, d, e, g], i) => (
						<Obj key={i} r={5} dropO={0.15}>
							<Cut pts={[[a, b], [c - 80, d + 60], [c, d], [c + 90, d + 50], [e, g]]} fill={i ? '#2f8a7a' : '#3a9a84'} seed={i} />
						</Obj>
					))}
					<Cloud x={-150} y={360} s={0.9} seed={3} speed={0.4} />
					<Cloud x={750} y={560} s={0.7} seed={4} speed={0.3} />
				</>
			}
			farDepth={0.45}
			fg={
				<>
					<Bird x={160} y={300} s={0.7} seed={1} />
					<Bird x={260} y={250} s={0.5} seed={2} />
				</>
			}
			light={<Lighting id="h21" ambient={0.1} tint="#7a3a6a" lights={[{k: 'pt', x: 540, y: 300, r: 1100, c: '#fff0c0'}]} />}
			vig={0.35}
			shadow="#6a2a5a"
		>
			<Obj r={6} dropO={0.2}>
				<Cut pts={[[-400, GR], [1500, GR], [1500, 2400], [-400, 2400]]} fill="#4aa040" />
				<Cut pts={[[-400, GR], [1500, GR], [1500, GR + 30], [-400, GR + 30]]} fill="#5ab850" />
			</Obj>
			<Tree x={-30} y={GR + 10} s={0.9} seed={5} />
			<Tree x={1110} y={GR + 10} s={1.0} seed={6} leaf="#3a9a4a" />
			<Bush x={540} y={GR + 30} s={0.8} seed={7} flower="#ff7a9a" />
			{[
				[xC, hC, '#1f8a8a', 'CARLSEN', count(2823, 141), f >= 141],
				[xN, hN, PAL.blue, 'NAKAMURA', count(2792, 199), f >= 199],
			].map(([x, h, c, name, val, show], i) => (
				<Obj key={i} r={8} dropO={0.32}>
					<Cut pts={[[(x as number) - W2 / 2 + 20, GR - (h as number) - 30], [(x as number) + W2 / 2 - 20, GR - (h as number) - 30], [(x as number) + W2 / 2, GR - (h as number)], [(x as number) - W2 / 2, GR - (h as number)]]} fill={tone(c as string, 1.25)} seed={i} />
					<Cut pts={rect((x as number) - W2 / 2, GR - (h as number), W2, (h as number) + 4, i + 2)} fill={c as string} />
					<Cut pts={rect((x as number) + W2 / 2 - 36, GR - (h as number), 36, (h as number) + 4, i + 4)} fill={tone(c as string, 0.78)} />
					{(h as number) > 120 && <Label x={(x as number) - 14} y={GR - 40} text={name as string} size={40} font={SANS} weight={700} color={PAL.cream} spacing={2} />}
					{show && <Label x={(x as number) - 14} y={GR - (h as number) + 110} text={`${val}`} size={84} font={SANS} weight={700} color={PAL.cream} />}
				</Obj>
			))}
			{brace > 0 && (
				<>
					<Obj r={4} dropO={0.3}>
						<Cut pts={strip([540, topN], [540, lerp(topN, topC, brace)], 10, 10)} fill={PAL.cream} />
						<Cut pts={strip([510, topN], [570, topN], 8, 8)} fill={PAL.cream} />
						{brace > 0.95 && <Cut pts={strip([510, topC], [570, topC], 8, 8)} fill={PAL.cream} />}
						<Cut pts={strip([xC + W2 / 2, topC], [540, topC], 4, 4)} fill={PAL.cream} />
						<Cut pts={strip([540, topN], [xN - W2 / 2, topN], 4, 4)} fill={PAL.cream} />
					</Obj>
					<g transform={`translate(540 ${topN + 270}) scale(${pop(f, 94, 14)}) rotate(-4)`}>
						<Plaque x={0} y={0} text="31 PUNTOS" w={300} h={100} size={60} c={PAL.red} ink={PAL.cream} />
					</g>
				</>
			)}
			<g transform={`translate(540 170) scale(${pop(f, 3, 14)}) rotate(-2)`}>
				<Plaque x={0} y={0} text="LISTA DE JULIO" w={560} h={120} size={76} c={PAL.cream} ink={PAL.ink} r={8} />
			</g>
			<Toon x={xC - 10} ground={topC - 30 + 4} s={0.7} look={MC} view="front" seed={3} pose={mcPose} mood={f > 220 ? 'smile' : 'calm'} r={6} />
			<Toon x={xN - 10} ground={topN - 30 + 4} s={0.7} look={HK} view="front" seed={1} pose={hkPose} mood={f > 220 ? 'smile' : 'calm'} r={6} />
		</World>
	);
};
