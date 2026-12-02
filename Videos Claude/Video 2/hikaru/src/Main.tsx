import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {FPS, shots} from './timeline';
import subs from './subs.json';
import {Subtitles} from './Subtitles';
import {SCENES} from './scenes';
import './kit/fonts';

// Transition INTO the next shot. Default: short crossfade. 'cut' = hard cut (used sparingly).
const TR: Record<string, 'cut' | 'fade' | 'slide' | 'wipe' | 'slow'> = {
	H01: 'slide', H03: 'cut', H04: 'cut', H06: 'wipe', H07: 'slow', H08: 'slide', H10: 'cut', H11: 'wipe',
	H12: 'slide', H13: 'slow', H14: 'cut', H15: 'wipe', H16: 'cut', H17: 'cut', H18: 'slide', H19: 'slide', H20: 'wipe',
};
const LEN = {cut: 0, fade: 12, slide: 16, wipe: 16, slow: 24};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentation = (t: string): any => (t === 'slide' ? slide({direction: 'from-bottom'}) : t === 'wipe' ? wipe({direction: 'from-top-left'}) : fade());

export const Main: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<TransitionSeries>
			{shots.flatMap((s, i) => {
				const Scene = SCENES[s.id];
				const t = i < shots.length - 1 ? TR[s.id] ?? 'fade' : 'cut';
				const n = LEN[t];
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
