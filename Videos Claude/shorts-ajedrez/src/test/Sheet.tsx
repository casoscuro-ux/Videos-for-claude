import React from 'react';
import {Toon} from '../kit/toon';
import {L, KeyBeast} from '../kit/sets3';
import {World} from '../scenes/common';
import {Label} from '../kit/paper';
import {SANS} from '../kit/fonts';

const ROWS: [keyof typeof L, number][][] = [
	[['capa', 1], ['capaOld', 1], ['capaDad', 1]],
	[['lasker', 1], ['reti', 1], ['alekhine', 1]],
	[['fKid', 0.62], ['fTeen', 0.9], ['fischer', 1]],
	[['f92', 1], ['fOld', 1], ['spassky', 1]],
	[['keyMan', 1], ['astro', 1], ['sister', 0.7]],
];
export const Sheet: React.FC = () => (
	<World cam={{x: 0, y: 0, z: 1}} bg="#4a3a8a" vig={0}>
		{ROWS.map((row, j) =>
			row.map(([k, s], i) => (
				<g key={k}>
					<Toon x={200 + i * 340} ground={330 + j * 370} s={s * 0.62} look={L[k]} view="q" facing={i === 2 ? -1 : 1} mood={k === 'keyMan' ? 'shock' : 'calm'} seed={i + j * 3} />
					<Label x={200 + i * 340} y={360 + j * 370} text={k} size={26} font={SANS} color="#fff" />
				</g>
			)),
		)}
	</World>
);
export const KeySheet: React.FC = () => (
	<World cam={{x: 0, y: 0, z: 1}} bg="#4a8a5a" vig={0}>
		<KeyBeast x={300} y={500} s={1} />
		<KeyBeast x={760} y={500} s={1} mouth={0.9} look={[1, 0]} />
		<Toon x={540} ground={1700} s={1.4} look={L.fOld} view="front" mood="smile" />
		<Toon x={250} ground={1700} s={1.2} look={L.capa} view="front" mood="calm" />
		<Toon x={830} ground={1700} s={1.2} look={L.fischer} view="front" mood="smile" />
	</World>
);
