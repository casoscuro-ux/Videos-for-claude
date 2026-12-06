import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {iris, page, tear} from './transitions';
import {FPS} from './tl';
import {Subtitles} from './Subtitles';
import './kit/fonts';

// Transition INTO a shot (keyed by the incoming shot id). Default: paper tear.
export type T = {k: 'cut'} | {k: 'fade'; n: number} | {k: 'tear'; dir: 1 | -1} | {k: 'iris'; x: number; y: number} | {k: 'page'};
const len = (t: T) => (t.k === 'cut' ? 0 : t.k === 'fade' ? t.n : t.k === 'page' ? 20 : 18);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentation = (t: T): any => (t.k === 'tear' ? tear(t.dir) : t.k === 'iris' ? iris(t.x, t.y) : t.k === 'page' ? page() : fade());

export const Short: React.FC<{
	shots: {id: string; dur: number}[];
	scenes: Record<string, React.FC<{d: number}>>;
	into: Record<string, T>;
	subs: {w: string; s: number; e: number}[];
	audio: string;
}> = ({shots, scenes, into, subs, audio}) => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<TransitionSeries>
			{shots.flatMap((s, i) => {
				const Scene = scenes[s.id];
				const next = shots[i + 1];
				const t: T = next ? into[next.id] ?? {k: 'tear', dir: i % 2 ? -1 : 1} : {k: 'cut'};
				const n = len(t);
				// scene i lasts its slot plus the overlap, so scene i+1 starts exactly on its cue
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
		<Audio src={staticFile(audio)} />
	</AbsoluteFill>
);
