import React from 'react';
import {Composition} from 'remotion';
import {Short, T} from './Short';
import {AJEDREZ_SCENES, TLA} from './ajedrez/scenes';
import subsA from './ajedrez/subs.json';
import {MITTENS_SCENES, TLM} from './mittens/scenes';
import subsM from './mittens/subs.json';

// Transition INTO each shot (default: alternating paper tear)
const INTO_A: Record<string, T> = {
	A02: {k: 'iris', x: 540, y: 700},
	A03: {k: 'cut'},
	A07: {k: 'tear', dir: 1},
	A09: {k: 'iris', x: 540, y: 900},
	A13: {k: 'cut'},
	A15: {k: 'tear', dir: -1},
	A17: {k: 'cut'},
	A18: {k: 'cut'},
	A21: {k: 'cut'},
	A22: {k: 'fade', n: 14},
};

const Ajedrez: React.FC = () => <Short shots={TLA.shots} scenes={AJEDREZ_SCENES} into={INTO_A} subs={subsA} audio="ajedrez.mp3" />;

const INTO_M: Record<string, T> = {
	M02: {k: 'cut'},
	M06: {k: 'fade', n: 12},
	M07: {k: 'iris', x: 540, y: 900},
	M09: {k: 'cut'},
	M12: {k: 'cut'},
	M15: {k: 'cut'},
	M19: {k: 'iris', x: 540, y: 1000},
	M20: {k: 'cut'},
	M22: {k: 'fade', n: 14},
};

const Mittens: React.FC = () => <Short shots={TLM.shots} scenes={MITTENS_SCENES} into={INTO_M} subs={subsM} audio="mittens.mp3" />;

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Ajedrez" component={Ajedrez} durationInFrames={TLA.total} fps={30} width={1080} height={1920} />
		<Composition id="Mittens" component={Mittens} durationInFrames={TLM.total} fps={30} width={1080} height={1920} />
	</>
);
