import React from 'react';
import {Composition} from 'remotion';
import {Faro} from './Faro';

export const RemotionRoot: React.FC = () => <Composition id="Faro" component={Faro} durationInFrames={450} fps={30} width={1080} height={1920} />;
