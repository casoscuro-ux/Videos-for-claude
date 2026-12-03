import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {shots} from './timeline';
import {SCENES} from './scenes';
import {iris, tear} from './transitions';
import './kit/fonts';

// tear = new place/chapter, iris = dive into a detail, fade = time passing, cut = punch on a beat.
type T = 'cut' | 'fade' | 'tearR' | 'tearL' | ['iris', number, number];
// Transition INTO each new story beat (keyed by the incoming shot). Sub-shots (b, c) of the same beat hard-cut to a new angle.
const IN: Record<string, T> = {
	S02: 'cut', S03: 'tearR', S04: 'tearL', S05: 'fade', S06: ['iris', 960, 300], S08: ['iris', 820, 760],
	S09: ['iris', 760, 560], S10: 'tearR', S11: 'tearL', S12: 'tearR', S13: 'fade', S14: 'fade', S15: 'fade',
	S16: 'cut', S17: 'tearL', S18: 'cut', S19: ['iris', 960, 700], S20: 'fade', S21: 'tearR', S22: 'fade',
	S23: 'tearL', S24: 'cut', S25: ['iris', 960, 540], S26: 'cut', S27: 'fade', S28: ['iris', 960, 560],
	S29: 'cut', S30: 'tearR', S31: 'tearL', S32: 'tearR', S33: 'cut', S34: ['iris', 960, 540], S35: 'fade',
	S36: 'tearL', S37: 'tearR', S38: 'cut', S39: ['iris', 960, 420], S40: 'fade', S41: 'fade', S42: 'tearR',
	S43: 'tearL', S44: 'fade', S45: 'tearR', S46: 'cut', S47: ['iris', 960, 540], S48: 'cut',
	S49: ['iris', 960, 300], S50: 'tearR', S51: 'cut', S52: 'fade', S53: 'tearL', S54: 'fade', S55: 'tearR',
	S56: 'tearL', S57: 'cut', S58: 'tearR', S59: 'tearL', S60: 'cut', S61: 'tearR', S62: 'fade', S63: 'fade',
};
const len = (t: T) => (t === 'cut' ? 0 : t === 'fade' ? 18 : Array.isArray(t) ? 22 : 20);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pres = (t: T): any => (Array.isArray(t) ? iris(t[1], t[2]) : t === 'tearR' ? tear(1) : t === 'tearL' ? tear(-1) : fade());

export const Main: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<TransitionSeries>
			{shots.flatMap((s, i) => {
				const Scene = SCENES[s.id];
				const next = shots[i + 1];
				const t: T = !next ? 'cut' : (IN[next.id] ?? (/[bcd]$/.test(next.id) ? 'cut' : 'tearR'));
				const n = len(t);
				// Scene i lasts its own slot plus the overlap, so scene i+1 starts exactly on its cue.
				const items = [
					<TransitionSeries.Sequence key={s.id} name={s.id} durationInFrames={s.dur + n}>
						<Scene d={s.dur + n} />
					</TransitionSeries.Sequence>,
				];
				if (n > 0) items.push(<TransitionSeries.Transition key={`t${s.id}`} presentation={pres(t)} timing={linearTiming({durationInFrames: n})} />);
				return items;
			})}
		</TransitionSeries>
		<Audio src={staticFile('voz.mp3')} />
	</AbsoluteFill>
);
