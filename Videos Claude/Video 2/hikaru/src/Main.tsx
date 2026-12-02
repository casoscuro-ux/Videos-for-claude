import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {iris, tear} from './transitions';
import {FPS, shots} from './timeline';
import subs from './subs.json';
import {Subtitles} from './Subtitles';
import {SCENES} from './scenes';
import './kit/fonts';

// Transition from each shot into the next. Paper tears and iris opens; hard cuts only on matched action / angle changes.
type T = {k: 'cut'} | {k: 'fade'; n: number} | {k: 'tear'; dir: 1 | -1} | {k: 'iris'; x: number; y: number};
const TR: Record<string, T> = {
	H01: {k: 'tear', dir: 1}, H02: {k: 'iris', x: 250, y: 1020}, H03: {k: 'cut'}, H04: {k: 'cut'}, H05: {k: 'tear', dir: -1},
	H06: {k: 'cut'}, H07: {k: 'fade', n: 22}, H08: {k: 'tear', dir: 1}, H09: {k: 'fade', n: 20}, H10: {k: 'tear', dir: -1},
	H11: {k: 'iris', x: 760, y: 1000}, H12: {k: 'tear', dir: 1}, H13: {k: 'fade', n: 14}, H14: {k: 'cut'}, H15: {k: 'tear', dir: -1},
	H16: {k: 'cut'}, H17: {k: 'tear', dir: 1}, H18: {k: 'iris', x: 350, y: 960}, H19: {k: 'tear', dir: -1}, H20: {k: 'fade', n: 22},
};
const len = (t: T) => (t.k === 'cut' ? 0 : t.k === 'fade' ? t.n : 20);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentation = (t: T): any => (t.k === 'tear' ? tear(t.dir) : t.k === 'iris' ? iris(t.x, t.y) : fade());

export const Main: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<TransitionSeries>
			{shots.flatMap((s, i) => {
				const Scene = SCENES[s.id];
				const t: T = i < shots.length - 1 ? TR[s.id] ?? {k: 'fade', n: 12} : {k: 'cut'};
				const n = len(t);
				// Scene i lasts its own slot plus the overlap, so scene i+1 starts exactly on its cue.
				const items = [
					<TransitionSeries.Sequence key={s.id} name={s.id} durationInFrames={s.dur + n}>
						<Scene d={s.dur + n} />
					</TransitionSeries.Sequence>,
				];
				if (n > 0) items.push(<TransitionSeries.Transition key={`t${s.id}`} presentation={presentation(t)} timing={linearTiming({durationInFrames: n})} />);
				return items;
			})}
		</TransitionSeries>
		<Subtitles words={subs} fps={FPS} />
		<Audio src={staticFile('voz.mp3')} />
	</AbsoluteFill>
);
