import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {shots} from './timeline';
import {SCENES} from './scenes';
import './kit/fonts';

// Transition INTO the next shot. Default: short crossfade. 'cut' = hard cut (used sparingly).
const TR: Record<string, 'cut' | 'fade' | 'slide' | 'wipe' | 'slow'> = {
	S04: 'slow', S05: 'wipe', S09: 'cut', S11: 'slide', S12: 'slow', S15: 'cut', S16: 'slow', S20: 'slow',
	S22: 'wipe', S26: 'slow', S27: 'cut', S28: 'cut', S29: 'slide', S33: 'cut', S34: 'slow', S35: 'wipe',
	S40: 'slide', S43: 'slow', S44: 'wipe', S46: 'cut', S47: 'cut', S48: 'cut', S49: 'slow', S53: 'slide',
	S55: 'wipe', S58: 'slow', S60: 'cut', S61: 'slow', S62: 'slow',
};
const LEN = {cut: 0, fade: 12, slide: 16, wipe: 16, slow: 24};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentation = (t: string): any => (t === 'slide' ? slide({direction: 'from-right'}) : t === 'wipe' ? wipe({direction: 'from-left'}) : fade());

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
		<Audio src={staticFile('voz.mp3')} />
	</AbsoluteFill>
);
