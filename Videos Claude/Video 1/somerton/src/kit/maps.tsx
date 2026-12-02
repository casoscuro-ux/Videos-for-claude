import React from 'react';
import {Cut, Label, ngon, Pt, rect} from './paper';
import {SANS, TYPE} from './fonts';

type LL = [number, number]; // [lon, lat]

// Simplified continent outlines (lon, lat), drawn as paper cut-outs.
export const LAND: Record<string, LL[]> = {
	na: [[-168, 66], [-162, 70], [-140, 70], [-125, 72], [-95, 72], [-80, 74], [-62, 66], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-84, 15], [-78, 8], [-80, 7], [-86, 12], [-92, 15], [-105, 20], [-110, 24], [-114, 31], [-118, 34], [-124, 40], [-124, 48], [-130, 55], [-140, 60], [-152, 58], [-165, 60]],
	mexico: [[-117, 32.5], [-108, 31.3], [-97, 26], [-97, 22], [-92, 18], [-87, 21], [-88, 16], [-92, 15], [-105, 20], [-110, 24], [-114, 31]],
	greenland: [[-55, 60], [-44, 60], [-20, 70], [-18, 80], [-35, 83], [-60, 82], [-72, 77], [-58, 70]],
	sa: [[-80, 8], [-72, 12], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-65, -42], [-68, -55], [-74, -50], [-72, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0]],
	europe: [[-9, 43], [-9, 37], [-5, 36], [3, 42], [8, 44], [12, 44], [16, 38], [18, 40], [13, 45], [20, 40], [24, 37], [28, 41], [30, 46], [40, 47], [40, 60], [30, 70], [20, 70], [14, 66], [5, 62], [8, 58], [12, 56], [8, 54], [4, 52], [-2, 48], [-4, 48], [-1, 46]],
	uk: [[-5, 50], [1.5, 51], [1.7, 53], [-0.2, 54], [-2, 56], [-1.8, 57.6], [-3.5, 58.6], [-5, 58.6], [-6, 57], [-5, 55], [-3, 54.5], [-4.5, 53], [-5, 51.8], [-3, 51.4]],
	ireland: [[-6, 52], [-6, 54.6], [-8, 55.3], [-10, 54], [-10, 51.6]],
	africa: [[-17, 21], [-16, 12], [-12, 7], [-8, 4.5], [0, 5], [9, 4], [9, -2], [12, -6], [14, -12], [12, -18], [15, -27], [18, -34], [22, -34], [28, -33], [32, -29], [35, -23], [40, -15], [40, -10], [39, -5], [42, 0], [51, 11], [44, 11], [38, 18], [33, 28], [32, 31], [20, 31], [10, 33], [10, 37], [0, 36], [-6, 35], [-10, 30]],
	safrica: [[16.5, -28.6], [20, -24.8], [20, -22], [26, -22.5], [31, -22.3], [32, -26.8], [32, -29], [28, -33], [22, -34], [18, -34], [17, -30]],
	asia: [[28, 41], [36, 36], [34, 32], [36, 28], [43, 13], [52, 17], [58, 22], [62, 25], [67, 25], [72, 20], [77, 8], [80, 15], [88, 22], [92, 22], [98, 16], [100, 13], [104, 1], [104, 9], [109, 12], [108, 21], [117, 24], [122, 31], [121, 40], [126, 38], [129, 35], [127, 40], [130, 43], [140, 48], [141, 53], [135, 55], [140, 58], [155, 60], [163, 58], [160, 62], [180, 65], [180, 70], [160, 71], [140, 73], [110, 77], [100, 78], [80, 73], [70, 73], [60, 70], [45, 68], [40, 66], [40, 47], [30, 46]],
	japan: [[130, 31], [132, 34], [136, 35], [140, 36], [141, 41], [140, 45], [145, 44], [143, 42], [140, 38], [140, 35], [136, 33]],
	sumatra: [[95, 5], [98, 4], [104, -2], [106, -6], [102, -4]],
	borneo: [[109, 2], [115, 5], [119, 5], [117, 0], [116, -4], [111, -3]],
	guinea: [[131, -1], [141, -2], [150, -6], [147, -8], [142, -9], [138, -8]],
	madagascar: [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
	australia: [[114, -22], [114, -26], [115, -34], [118, -35], [124, -33], [131, -31], [135, -35], [137.5, -33], [138, -35.5], [138.5, -34.6], [140, -38], [146, -39], [150, -37], [153, -32], [153, -25], [146, -19], [145, -15], [142, -11], [141, -17], [136, -12], [132, -11], [129, -15], [124, -17], [121, -19]],
	tasmania: [[145, -41], [148, -41], [148, -43], [146, -43.5]],
	nzN: [[173, -35], [176, -37], [178, -38], [176, -41], [175, -41.5], [174, -39]],
	nzS: [[172, -41], [174, -41.5], [173, -43], [171, -44.5], [169, -46.5], [166.5, -46], [168, -44], [170.5, -42.5]],
};

export const ENGLISH = ['na', 'uk', 'ireland', 'safrica', 'australia', 'tasmania', 'nzN', 'nzS'];

// Equirectangular projection into a w×h box, lon from lon0 to lon0+360, lat 84..-58
export const proj = (w: number, h: number, lon0 = -170) => ([lon, lat]: LL): Pt => [((lon - lon0) / 360) * w, ((84 - lat) / 142) * h];

export const WorldMap: React.FC<{w: number; h: number; lit?: number; litKeys?: string[]}> = ({w, h, lit = 0, litKeys = ENGLISH}) => {
	const p = proj(w, h);
	return (
		<g>
			<Cut pts={rect(-20, -20, w + 40, h + 40, 1, 4)} fill="#d9e4e0" seed={900} />
			{Array.from({length: 7}, (_, i) => (
				<Cut key={i} pts={rect(-20, (i * h) / 6, w + 40, 2, i, 0.5)} fill="#b9cbc8" edge={0} boil={0.3} seed={901 + i} />
			))}
			{Object.entries(LAND).map(([key, pts], i) => {
				const on = litKeys.includes(key);
				const col = key === 'mexico' ? '#d7c79f' : on && lit > 0 ? mix('#d7c79f', '#d0623f', lit) : '#d7c79f';
				return <Cut key={key} pts={pts.map(p)} fill={col} edge={2} seed={910 + i} />;
			})}
		</g>
	);
};

const mix = (a: string, b: string, t: number) => {
	const pa = parseInt(a.slice(1), 16);
	const pb = parseInt(b.slice(1), 16);
	const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
	return `#${((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1)}`;
};

// Australia outline only (lon 112..155, lat -10..-45) in a w×h box
export const ausProj = (w: number, h: number) => ([lon, lat]: LL): Pt => [((lon - 112) / 43) * w, ((-10 - lat) / 35) * h];

// Location card: Australia, Adelaide pin; zoom (0..1) swaps to the Adelaide coast inset.
export const AusMap: React.FC<{zoom?: number}> = ({zoom = 0}) => {
	const p = ausProj(380, 310);
	const ad = p([138.6, -34.93]);
	return (
		<g>
			<Cut pts={rect(-210, -200, 420, 400, 3, 3)} fill="#efe7d6" seed={950} />
			<g transform="translate(-190 -170)" opacity={1 - zoom}>
				<Cut pts={rect(0, 0, 380, 330, 4, 2)} fill="#a9c7d4" edge={0} seed={951} />
				<Cut pts={LAND.australia.map(p)} fill="#d7b98a" edge={2} seed={952} />
				<Cut pts={LAND.tasmania.map(p)} fill="#d7b98a" edge={2} seed={953} />
				{/* South Australia state lines */}
				<Cut pts={[p([129, -14.9]), p([129.3, -14.9]), p([129.3, -31.6]), p([129, -31.6])]} fill="#8a6a4a" edge={0} seed={954} />
				<Cut pts={[p([141, -26]), p([141.3, -26]), p([141.3, -38]), p([141, -38])]} fill="#8a6a4a" edge={0} seed={955} />
				<Cut pts={[p([129, -26]), p([141.3, -26]), p([141.3, -26.3]), p([129, -26.3])]} fill="#8a6a4a" edge={0} seed={956} />
				<Cut pts={ngon(ad[0], ad[1], 9, 9, 7, 1)} fill="#c0322a" seed={957} />
				<Label x={ad[0] - 14} y={ad[1] - 18} text="Adelaida" size={22} font={TYPE} anchor="end" />
			</g>
			<g transform="translate(-190 -170)" opacity={zoom}>
				{/* Gulf St Vincent coast, Glenelg to Brighton (schematic) */}
				<Cut pts={rect(0, 0, 380, 330, 5, 2)} fill="#d7c39a" edge={0} seed={960} />
				<Cut pts={[[0, 0], [150, 0], [168, 60], [176, 120], [182, 200], [188, 330], [0, 330]]} fill="#8fb9cc" edge={2} seed={961} />
				{[[250, 70], [280, 150], [300, 240], [230, 280]].map(([x, y], i) => (
					<Cut key={i} pts={rect(x - 30, y - 18, 60 + i * 6, 36, i)} fill="#c3ad85" edge={1.5} seed={962 + i} />
				))}
				<Cut pts={rect(140, 66, 46, 4, 9)} fill="#6a5a46" edge={0} seed={967} />
				<Label x={230} y={52} text="Glenelg" size={22} font={TYPE} anchor="start" />
				<Cut pts={ngon(186, 168, 10, 10, 7, 2)} fill="#c0322a" seed={968} />
				<Label x={204} y={178} text="Somerton Park" size={24} font={TYPE} anchor="start" />
				<Label x={70} y={200} text="Golfo St Vincent" size={18} font={TYPE} rot={-80} />
			</g>
			<Label x={0} y={188} text={zoom > 0.5 ? 'SOMERTON PARK' : 'AUSTRALIA'} size={26} font={SANS} weight={700} spacing={3} />
			<Cut pts={ngon(0, -186, 10, 10, 7, 9)} fill="#b03a2e" seed={970} />
		</g>
	);
};
