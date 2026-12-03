import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Thumb} from './Thumb';
import {FPS, TOTAL} from './timeline';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Somerton" component={Main} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
		<Composition id="Thumb" component={Thumb} durationInFrames={1} fps={FPS} width={1920} height={1080} defaultProps={{v: 'keane' as const}} />
	</>
);
