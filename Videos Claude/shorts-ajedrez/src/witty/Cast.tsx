// character sheet of the two portraits (views and moods), only for checking the drawing
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ObjDefs} from '../kit/obj';
import {Mood, Toon, View} from '../kit/toon';
import {GOTHAM, WITTY} from './cards';
const V: [View, Mood, boolean][] = [['front', 'smile', false], ['front', 'grin', false], ['front', 'focus', true], ['front', 'sad', false], ['front', 'shock', false], ['q', 'smile', false], ['q', 'grin', false], ['side', 'calm', false], ['back', 'calm', false]];
export const WittyCast: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#6aa0d8'}}>
		<svg width={2700} height={1300} viewBox="0 0 2700 1300"><ObjDefs />
			{[WITTY, GOTHAM].map((l, r) => V.map(([v, m, t], i) => <Toon key={`${r}${i}`} x={150 + i * 300} ground={630 + r * 645} s={0.98} look={l} view={v} mood={m} talking={t} seed={r ? 7 : 2} pose={{}} r={8} />))}
		</svg>
	</AbsoluteFill>
);
