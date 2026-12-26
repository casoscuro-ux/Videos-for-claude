// People and hand-held things of the two chess stories, as paper cards.
import React from 'react';
import {Cut, ngon, Pt, rnd, strip} from '../kit/paper';
import {Obj} from '../kit/obj';
import {Look, LOOKS, Mood, Pose, Toon, ToonProps, tone} from '../kit/toon';
import type {Card, P3} from './engine';
import * as H from './heads';

export type Paper = Card & {node?: React.ReactNode; vb?: string; px?: number; fz?: number};
const L = (l: Partial<Look> & Pick<Look, 'skin' | 'hair' | 'jacket' | 'shirt' | 'pants' | 'shoe'>): Look => ({style: 'short', ...l});
// clothes from the same photos as the faces
export const PEOPLE = {
	fischer: L({portrait: H.FischerHead, skin: '#efbf9f', hair: '#6d4a31', jacket: '#34456f', shirt: '#fbf6ec', tie: '#c8524a', pants: '#2c3a5e', shoe: '#2a1d1a'}),
	fischerKid: L({portrait: H.FischerKidHead, head: 1.12, skin: '#f6cbac', hair: '#b87f49', jacket: '#3f8fd6', shirt: '#fbf6ec', pants: '#7a5a3e', shoe: '#5a2a1a', sweater: true, plaid: ['#ffd66b', '#2c6bb0']}),
	fischerOld: L({portrait: H.FischerOldHead, skin: '#eaae8f', hair: '#a4917d', jacket: '#33405f', shirt: '#7fb0e6', pants: '#3f72b8', shoe: '#5a4636', sweater: true, collar: true}),
	fischerCap: L({portrait: H.FischerCapHead, skin: '#eaae8f', hair: '#a4917d', jacket: '#33405f', shirt: '#7fb0e6', pants: '#3f72b8', shoe: '#5a4636', sweater: true, collar: true}),
	spassky: L({portrait: H.SpasskyHead, skin: '#ecb592', hair: '#3a2a24', jacket: '#9a5f3f', shirt: '#fbf6ec', tie: '#3d6e63', pants: '#4a3a4a', shoe: '#2a1d1a', plaid: ['#c98a5c', '#6e3f2c']}),
	nepoBun: L({portrait: H.NepoBunHead, skin: '#f0c1a2', hair: '#241a1c', jacket: '#33304a', shirt: '#fbf6ec', pants: '#2a2840', shoe: '#1f1a18'}),
	nepo21: L({portrait: H.NepoHead, skin: '#f0c1a2', hair: '#241a1c', jacket: '#33304a', shirt: '#fbf6ec', pants: '#2a2840', shoe: '#1f1a18'}),
	nepo23: L({portrait: H.NepoHead, skin: '#f0c1a2', hair: '#241a1c', jacket: '#2f4fa0', shirt: '#bfeaf2', pants: '#2a3a72', shoe: '#1f1a18'}),
	nepo24: L({portrait: H.NepoHead, skin: '#f0c1a2', hair: '#241a1c', jacket: '#f6f2ee', shirt: '#f6f2ee', vest: '#40324f', pants: '#35304a', shoe: '#1f1a18'}),
	ding: L({portrait: H.DingHead, skin: '#efc19b', hair: '#1c1826', jacket: '#f4f1f8', shirt: '#dcd8ec', pants: '#2c2f52', shoe: '#1f1a18'}),
	carlsen21: L({portrait: H.CarlsenHead, skin: '#f0bd9c', hair: '#8a5c38', jacket: '#7c8a72', shirt: '#fbf6ec', pants: '#3a4048', shoe: '#2c201c'}),
	carlsen22: L({portrait: H.CarlsenHead, skin: '#f0bd9c', hair: '#8a5c38', jacket: '#2f8f9a', shirt: '#eef2f4', pants: '#3a4668', shoe: '#f4f1ea', sweater: true}),
	carlsen26: L({portrait: H.CarlsenMopHead, skin: '#f0bd9c', hair: '#7d5434', jacket: '#f7e6bf', shirt: '#fffaf0', pants: '#2c2a3c', shoe: '#2c201c'}),
	caruana: L({portrait: H.CaruanaHead, skin: '#ecbb98', hair: '#2a1d1c', jacket: '#4a3fb0', shirt: '#eef2f4', pants: '#2a2844', shoe: '#1f1a18'}),
	joan: L({skin: '#f6cbac', hair: '#7a4a2a', style: 'long', jacket: '#e8584f', shirt: '#fff4e0', pants: '#8a3a5a', shoe: '#5a2a1a', sweater: true}),
	reporter: L({skin: '#f0c6a4', hair: '#c98a46', style: 'swept', jacket: '#4f8f5a', shirt: '#fff4e0', pants: '#4a4668', shoe: '#2a1d1a', tie: '#f2b632', glasses: true}),
	master: L({skin: '#f3cdb0', hair: '#d9b36a', style: 'swept', jacket: '#d9553f', shirt: '#fff4e0', pants: '#3a4a7a', shoe: '#5a3a2a', sweater: true, beard: '#c99a50'}),
	post: L({skin: '#eebf9c', hair: '#5a3a2a', style: 'short', jacket: '#2f6fc8', shirt: '#ffd23f', pants: '#2b3a6a', shoe: '#2a1d1a', mustache: '#5a3a2a'}),
	arbiter: LOOKS.arbiter, gukesh: {...LOOKS.gukesh, jacket: '#4f5668', beard: '#3a2430'}, runner: LOOKS.runner,
	student: L({skin: '#e8b48c', hair: '#5a2f22', style: 'curly', jacket: '#ffb02e', shirt: '#fff4e0', pants: '#3a5a9a', shoe: '#e8584f', hoodie: true, sweater: true, glasses: true}),
} satisfies Record<string, Look>;
export type Who = keyof typeof PEOPLE;

// ---------- people: 700 units = 2.2 m, feet 40 units above the bottom edge ----------
type PO = Partial<Omit<ToonProps, 'x' | 'look' | 'pose'>> & {id?: string; h?: number; px?: number; card?: Partial<Card>; extra?: React.ReactNode; under?: React.ReactNode; still?: boolean};
export const person = (who: Who | Look, at: P3, pose: Pose, mood: Mood, o: PO = {}): Paper => {
	const {id = typeof who === 'string' ? who : 'x', h = 2.2, px = 1000, card, extra, under, facing, still, ...t} = o;
	return {
		k: id, dyn: !still, asp: 760 / 720, h: (h * 720) / 700, at, foot: 60 / 720, vb: '-380 -660 760 720', px, ...card,
		node: <>{under}<g transform={`scale(${facing ?? 1} 1)`}><Toon x={0} ground={0} r={8} look={typeof who === 'string' ? PEOPLE[who] : who} pose={pose} mood={mood} seed={id.length * 3 + id.charCodeAt(0)} {...t} /></g>{extra}</>,
	};
};
// seated on a chair whose seat is 0.42 m high; side = legs in profile, front/back = knees toward or away from the lens
export const SIT: Pose = {legN: [84, 82], legF: [80, 76]};
export const SITF: Pose = {lap: 0.25, legN: [-7, 0], legF: [7, 0]};
// [shoulder, elbow] so that the hand meets a point (dx forward, dy up from the hip, metres) for a torso leaning `lean`
export const reach = (dx: number, dy: number, lean = 0, bend: 1 | -1 = 1): [number, number] => {
	const u = 700 / 2.2, a = (lean * Math.PI) / 180, sx = 164 * Math.sin(a), sy = 164 * Math.cos(a), x = dx * u - sx, y = sy - dy * u, d = Math.min(181, Math.max(30, Math.hypot(x, y)));
	const el = Math.acos((84 * 84 + 98 * 98 - d * d) / (2 * 84 * 98)), sh = Math.acos((84 * 84 + d * d - 98 * 98) / (2 * 84 * d)), dir = Math.atan2(x, y);
	return [((dir - bend * sh) * 180) / Math.PI + lean, (bend * (Math.PI - el) * 180) / Math.PI];
};

let boil = 0;
export const setBoil = (f: number) => { boil = Math.floor(f / 4) % 3; };
export const art = (k: string, node: React.ReactNode, at: P3, h: number, vb: [number, number, number, number], o: Partial<Paper> = {}): Paper => ({k, node, at, h, asp: vb[2] / vb[3], vb: vb.join(' '), foot: 0.5, px: 420, ...o});
export const boiled = (c: Paper): Paper => ({...c, k: `${c.k}_${boil}`, fz: boil * 4});

// ---------- hand that holds something between thumb and index at (0,0); the arm comes from the upper right ----------
export const pinch = (id: string, sleeve: string, cuff: string, skin: string, at: P3, h: number, open = 0, o: Partial<Paper> = {}): Paper => {
	const q = open * 20, dk = tone(skin, 0.86);
	return boiled(art(`pinch${id}${Math.round(open * 5)}`, (
		<Obj r={7}>
			<Cut pts={strip([176, -132], [1300, -955], 112, 230)} fill={sleeve} seed={1} /><Cut pts={strip([214, -128], [1300, -900], 18, 40)} fill={tone(sleeve, 0.8)} seed={2} />
			<Cut pts={strip([150, -112], [188, -141], 98, 104)} fill={cuff} seed={3} />
			<Cut pts={strip([96, -100], [30 - q * 0.4, -86 - q], 32, 28)} fill={dk} seed={4} /><Cut pts={strip([32 - q * 0.4, -88 - q], [-4 - q * 0.6, -26 - q], 27, 21)} fill={dk} seed={5} />
			<Cut pts={[[56, -112], [104, -140], [156, -122], [164, -70], [124, -34], [78, -36], [52, -66]]} fill={skin} seed={6} />
			<Cut pts={strip([84, -106], [26 - q * 0.3, -78 - q * 0.8], 32, 27)} fill={skin} seed={7} /><Cut pts={strip([27 - q * 0.3, -82 - q * 0.8], [-1 - q, -8 - q * 0.6], 27, 19)} fill={tone(skin, 1.1)} seed={8} />
			<Cut pts={strip([104, -58], [52 + q * 0.5, -26], 34, 28)} fill={skin} seed={9} /><Cut pts={strip([56 + q * 0.5, -30], [9 + q, 0], 27, 19)} fill={tone(skin, 1.1)} seed={10} />
			<Cut pts={strip([92, -52], [74, -86], 4, 2)} fill={tone(skin, 0.74)} seed={11} />
		</Obj>
	), at, (h * 1040) / 390, [-50, -1000, 1300, 1040], {foot: 40 / 1040, ax: 50 / 1300, px: 1500, ...o}));
};
// forearm that reaches over a table, seen from the front: from a shoulder to a fist, both in the plane z = at z (metres)
export const overArm = (id: string, sleeve: string, skin: string, S: [number, number], H: [number, number], z: number, w: number): Paper => {
	const X = (x: number) => x * 320, Y = (y: number) => -y * 320, dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy), a = Math.max(0.27, d * 0.5), up = Math.sqrt(Math.max(0, a * a - (d * d) / 4)) + 0.05, n: [number, number] = [-dy / d, dx / d], g = n[1] > 0 ? 1 : -1;
	const e: [number, number] = [S[0] + dx * 0.48 + n[0] * up * g * 0.55, S[1] + dy * 0.48 + n[1] * up * g * 0.55], W = w * 320, q = Math.atan2(-(H[1] - e[1]), H[0] - e[0]), r = (u: number, v: number): Pt => [X(H[0]) + Math.cos(q) * u * W - Math.sin(q) * v * W, Y(H[1]) + Math.sin(q) * u * W + Math.cos(q) * v * W];
	return art(id, (
		<Obj r={8}>
			<Cut pts={strip([X(S[0]), Y(S[1])], [X(e[0]), Y(e[1])], W * 1.1, W)} fill={sleeve} seed={1} /><Cut pts={ngon(X(S[0]), Y(S[1]), W * 0.55, W * 0.55, 10, 4)} fill={sleeve} seed={12} /><Cut pts={strip([X(e[0]), Y(e[1])], r(-0.35, 0), W, W * 0.86)} fill={tone(sleeve, 1.12)} seed={2} />
			<Cut pts={ngon(X(e[0]), Y(e[1]), W * 0.5, W * 0.5, 9, 3)} fill={tone(sleeve, 1.06)} seed={3} />
			<Cut pts={[r(-0.42, -0.34), r(0.1, -0.46), r(0.56, -0.3), r(0.62, 0.1), r(0.5, 0.42), r(0, 0.46), r(-0.42, 0.34)]} fill={skin} seed={4} />
			{[-0.12, 0.1, 0.3].map((v, i) => <Cut key={i} pts={strip(r(0.2, v), r(0.54, v - 0.02), W * 0.05, W * 0.03)} fill={tone(skin, 0.74)} seed={5 + i} />)}
			<Cut pts={strip(r(-0.1, 0.3), r(0.42, 0.44), W * 0.26, W * 0.2)} fill={tone(skin, 1.08)} seed={9} />
		</Obj>
	), [0.1, 1.0, z], 0.9, [-256, -464, 576, 288], {dyn: true, yaw: 0, px: 1100});
};
// flat hand, palm down, seen from above/behind (first person)
export const palm = (id: string, sleeve: string, skin: string, at: P3, h: number, o: Partial<Paper> = {}): Paper => boiled(art(`palm${id}`, (
	<Obj r={7}>
		<Cut pts={[[-62, 110], [62, 110], [84, 330], [-84, 330]]} fill={sleeve} seed={1} /><Cut pts={strip([-68, 118], [68, 118], 26)} fill={tone(sleeve, 0.8)} seed={2} />
		<Cut pts={[[-56, 104], [56, 104], [70, 0], [58, -40], [-54, -44], [-70, 0]]} fill={skin} seed={3} />
		{[-46, -15, 16, 46].map((x, i) => <Cut key={i} pts={strip([x, -24], [x * 1.22, [-118, -146, -140, -104][i]], 30, 23)} fill={tone(skin, i % 2 ? 1.08 : 1)} seed={4 + i} />)}
		<Cut pts={strip([58, 46], [112, -28], 34, 25)} fill={skin} seed={9} />
	</Obj>
), at, h, [-140, -170, 280, 500], {px: 900, foot: 0.62, ...o}));

export const cloud = (i: number, at: P3, h: number, tint = '#ffffff'): Paper => art(`cloud${i % 4}${tint}`, (
	<Obj r={6}>{[[-110, 10, 70, 48], [-30, -22, 88, 70], [70, -4, 80, 58], [140, 20, 52, 34], [0, 30, 176, 30]].map(([x, y, a, b], q) => <Cut key={q} pts={ngon(x + rnd(i, q) * 14, y, a, b * (1 + rnd(i, q, 2) * 0.12), 13, i * 9 + q)} fill={q === 4 ? tone(tint, 0.88) : q % 2 ? tone(tint, 0.96) : tint} seed={q} />)}</Obj>
), at, h, [-220, -120, 440, 200], {glow: 0.8, noShadow: true, px: 260});
export const wreath = (at: P3, h: number, o: Partial<Paper> = {}): Paper => art('wreath', (
	<Obj r={6}>{Array.from({length: 26}, (_, i) => { const a = (i / 26) * 5.7 + 1.86, x = Math.cos(a) * 100, y = Math.sin(a) * 112; return <Cut key={i} pts={[[x - 24 * Math.sin(a - 0.5), y + 24 * Math.cos(a - 0.5)], [x + 13 * Math.cos(a), y + 13 * Math.sin(a)], [x + 24 * Math.sin(a - 0.5), y - 24 * Math.cos(a - 0.5)], [x - 13 * Math.cos(a), y - 13 * Math.sin(a)]]} fill={i % 2 ? '#4fae4a' : '#2f8a44'} seed={i} />; })}
		<Cut pts={[[-16, 104], [16, 104], [40, 170], [12, 158], [0, 176], [-12, 158], [-40, 170]]} fill="#e8473f" seed={40} /></Obj>
), at, h, [-140, -140, 280, 330], {px: 500, ...o});
export const envelope = (at: P3, h: number, open: number, o: Partial<Paper> = {}): Paper => art(`env${Math.round(open * 4)}`, (
	<Obj r={6}>{open > 0 && [-26, 0, 26].map((x, i) => <g key={i} transform={`translate(${x} ${-open * 64 + i * 6}) rotate(${x * 0.35})`}><Cut pts={[[-46, -44], [46, -44], [46, 20], [-46, 20]]} fill={['#7ac27a', '#f08a8a', '#6fb1ea'][i]} seed={i} /><Cut pts={ngon(0, -14, 15, 17, 10, i)} fill="#fff6dc" seed={i + 3} /></g>)}
		<Cut pts={[[-90, -30], [90, -30], [90, 70], [-90, 70]]} fill="#ffe9c0" seed={5} /><Cut pts={[[-90, -30], [0, 34], [90, -30], [90, -22], [0, 44], [-90, -22]]} fill="#e2bd80" seed={6} /><Cut pts={ngon(0, 34, 15, 15, 9, 2)} fill="#e8473f" seed={7} /></Obj>
), at, h, [-120, -140, 240, 230], {px: 460, ...o});
export const mic = (at: P3, h: number, o: Partial<Paper> = {}): Paper => art('mic', (
	<Obj r={6}><Cut pts={strip([0, -10], [0, 150], 24, 17)} fill="#38355a" seed={1} /><Cut pts={[[-24, -22], [24, -22], [24, 24], [-24, 24]]} fill="#ffd23f" seed={2} /><Cut pts={ngon(0, -54, 34, 40, 13, 3)} fill="#5a5680" seed={3} /><Cut pts={ngon(-9, -64, 10, 14, 8, 4)} fill="#8b87b4" seed={4} /></Obj>
), at, h, [-60, -110, 120, 280], {px: 420, ...o});
export const trophy = (at: P3, h: number, o: Partial<Paper> = {}): Paper => art('trophy', (
	<Obj r={6}>{[-1, 1].map((s) => <Cut key={s} pts={[[s * 58, -92], [s * 108, -92], [s * 104, -34], [s * 48, 2], [s * 46, -14], [s * 86, -42], [s * 88, -76], [s * 58, -76]]} fill="#e89a1c" />)}
		<Cut pts={[[-66, -112], [66, -112], [58, -30], [26, 14], [-26, 14], [-58, -30]]} fill="#ffc62e" /><Cut pts={[[-50, -100], [-28, -100], [-22, -10], [-40, -34]]} fill="#fff2b0" /><Cut pts={[[-12, 10], [12, 10], [16, 60], [-16, 60]]} fill="#e89a1c" /><Cut pts={[[-50, 58], [50, 58], [60, 104], [-60, 104]]} fill="#5a3a8a" /></Obj>
), at, h, [-125, -130, 250, 250], {foot: 0.06, px: 460, ...o});
// clapping, watching or gasping public; seated rows are cards that share a few drawings
const JK = ['#ff6a5a', '#ffd23f', '#3fa9f5', '#7bdc5a', '#b56cf0', '#ff9a3a', '#1fb8a8', '#ff8ad8'], SK = ['#f3c6a0', '#b9784e', '#e2a77c', '#8a5636', '#f7d6b8'], HR = ['#2a1b18', '#c98a3a', '#3a2a52', '#8a3a22', '#1c1830'];
const ST: Look['style'][] = ['short', 'curly', 'spiky', 'bun', 'swept', 'long'];
export const fan = (v: number): Look => ({skin: SK[v % 5], hair: HR[(v * 3) % 5], style: ST[v % 6], jacket: JK[v % 8], shirt: '#fff6dc', pants: ['#3a4a8f', '#5a3a6a', '#3a5a6a'][v % 3], shoe: '#2a1d1a', sweater: v % 3 > 0, glasses: v % 4 === 1, tie: v % 3 ? undefined : '#ffd23f'});
export const crowd = (f: number, seats: P3[], mood: 'watch' | 'clap' | 'shock', view: 'front' | 'back', h = 2.2): Paper[] => seats.map((at, i) => {
	const v = (i * 5 + Math.floor(i / 4)) % 10, up = mood === 'clap' ? (Math.floor(f / 3) + v) % 2 : 0, sway = Math.sin(f * 0.05 + v * 2) * 0.012;
	const pose: Pose = {...SITF, ...(mood === 'clap' ? {armN: [-10, up ? 118 : 100], armF: [10, up ? -118 : -100]} : mood === 'shock' ? {armN: [-38, 132], armF: [38, -132]} : v % 3 === 0 ? {armN: [-14, 100], armF: [10, -20]} : {armN: [-12, 40], armF: [12, -40]})} as Pose;
	return {...person(fan(v), [at[0], at[1] + sway, at[2]], pose, mood === 'clap' ? 'grin' : mood === 'shock' ? 'shock' : 'calm', {id: `fan${v}${mood}${up}${view}`, view, h, px: 520, still: true, breathe: false}), noShadow: true};
});

// ---------- people placed in a room: the drawing (front, 3/4, profile, back) follows from where the lens is ----------
// arm of someone seen from the front: hand at (x, y) units from the shoulder (x outward, y up), elbow turned outward
export const frontArm = (side: 1 | -1, x: number, y: number): [number, number] => {
	const d = Math.min(178, Math.max(30, Math.hypot(x, y))), sh = (Math.acos((84 * 84 + d * d - 98 * 98) / (168 * d)) * 180) / Math.PI, el = 180 - (Math.acos((84 * 84 + 98 * 98 - d * d) / (2 * 84 * 98)) * 180) / Math.PI, dir = (Math.atan2(x, -y) * 180) / Math.PI;
	return x < 0 || y > 0 ? [side * (((dir + 360) % 360) - sh), side * el] : [side * (dir + sh), -side * el];
};
type Do = 'table' | 'think' | 'face' | 'clap' | 'lap' | 'shock' | 'cheer' | 'slump' | 'cross';
// [near arm, far arm] in profile, then seen from the front/back
const DO: Record<Do, [Pose, Pose]> = {
	table: [{armN: [46, 46], armF: [54, 38]}, {armN: [-16, 62], armF: [16, -62]}],
	think: [{armN: [52, 112], armF: [50, 44]}, {armN: [-16, 62], armF: [30, -146]}],
	face: [{armN: [78, 122], armF: [84, 116]}, {armN: frontArm(-1, -8, 74), armF: frontArm(1, -8, 76), cover: 1}],
	clap: [{armN: [44, 70], armF: [48, 66]}, {armN: [-14, 112], armF: [14, -112]}],
	lap: [{armN: [26, 44], armF: [30, 40]}, {armN: [-10, 34], armF: [10, -34]}],
	shock: [{armN: [66, 112], armF: [60, 120]}, {armN: [-40, 134], armF: [40, -134]}],
	cheer: [{armN: [150, 20], armF: [165, 10]}, {armN: [-148, -16], armF: [148, 16]}],
	slump: [{armN: [60, 96], armF: [64, 92]}, {armN: frontArm(-1, 2, 72), armF: frontArm(1, 2, 74)}],
	cross: [{armN: [30, 88], armF: [34, 84]}, {armN: [-12, 92], armF: [12, -92]}],
};
export const viewOf = (at: P3, dir: number, ref: P3): {view: 'front' | 'q' | 'side' | 'back'; facing: 1 | -1} => {
	const a = (Math.atan2(ref[0] - at[0], ref[2] - at[2]) * 180) / Math.PI, d = ((((a - dir) % 360) + 540) % 360) - 180, n = Math.abs(d);
	return {view: n < 20 ? 'front' : n < 60 ? 'q' : n < 128 ? 'side' : 'back', facing: d < 0 ? 1 : -1};
};
type Act = Partial<PO> & {pose?: Pose; mood?: Mood; act?: Do};
export const sit = (who: Who | Look, at: P3, dir: number, ref: P3, {pose, mood = 'calm', act = 'table', ...o}: Act = {}): Paper => {
	const v = viewOf(at, dir, ref), flat = v.view === 'front' || v.view === 'back', legs: Pose = flat ? SITF : v.view === 'q' ? {lap: 0.75, legN: [80, 78], legF: [72, 70]} : SIT;
	return person(who, at, {...legs, ...DO[act][flat ? 1 : 0], ...pose}, mood, {...v, ...o});
};
export const stand = (who: Who | Look, at: P3, dir: number, ref: P3, {pose, mood = 'calm', act, ...o}: Act = {}): Paper => {
	const v = viewOf(at, dir, ref), flat = v.view === 'front' || v.view === 'back';
	return person(who, at, {...(act ? DO[act][flat ? 1 : 0] : {}), ...pose}, mood, {...v, ...o});
};
// steps matched to the ground covered (metres walked), so the feet do not slide
export const walk = (dist: number, h = 2.2, view: 'flat' | 'side' = 'side'): Pose => {
	const a = (dist / (0.52 * h)) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a);
	return view === 'side' ? {legN: [s * 25, 8 + Math.max(0, c) * 42], legF: [-s * 25, 8 + Math.max(0, -c) * 42], armN: [-s * 26, 22], armF: [s * 26, 22]} : {legN: [-3, Math.max(0, s) * 9], legF: [3, -Math.max(0, -s) * 9], armN: [-10 - s * 5, 14], armF: [10 - s * 5, -14]};
};
// pasted number or word: cut card with uneven corners
export const label = (text: string, at: P3, h: number, bg: string, fg: string, o: Partial<Paper> = {}): Paper => {
	const w = Math.max(300, 150 * text.length + 110), t = (g: CanvasRenderingContext2D) => {
		const p = (m: number, q: number) => { g.beginPath(); for (const [i, [x, y]] of [[m, m + 9], [w * 0.5, m], [w - m, m + 6], [w - m - 5, 300 - m], [w * 0.4, 300 - m - 5], [m + 6, 300 - m]].entries()) g.lineTo(x + rnd(i, q) * 5, y + rnd(i, q + 1) * 4); g.closePath(); };
		p(6, 1); g.fillStyle = '#fff4e2'; g.fill(); p(24, 2); g.fillStyle = bg; g.fill(); g.font = '700 200px Oswald'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(text, w / 2, 160);
	};
	return {k: `label${text}${bg}`, draw: t, size: [w, 300], asp: w / 300, h, at, foot: 0.5, ...o};
};
