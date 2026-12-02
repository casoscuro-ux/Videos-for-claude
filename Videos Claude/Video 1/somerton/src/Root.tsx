import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {FPS, TOTAL} from './timeline';

export const RemotionRoot: React.FC = () => <Composition id="Somerton" component={Main} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />;
