import React from 'react';
import {Composition} from 'remotion';
import {Short, T} from './Short';
import {AJEDREZ_SCENES, TLA} from './ajedrez/scenes';
import subsA from './ajedrez/subs.json';
import {MITTENS_SCENES, TLM} from './mittens/scenes';
import subsM from './mittens/subs.json';
import {KeySheet, Sheet} from './test/Sheet';
import {JUPITER_SCENES, TLJ} from './jupiter/scenes';
import subsJ from './jupiter/subs.json';
import {FISCHER_SCENES, TLF} from './fischer/scenes';
import subsF from './fischer/subs.json';
import {CAPABLANCA_SCENES, TLC} from './capablanca/scenes';
import subsC from './capablanca/subs.json';
import {KASPAROV_SCENES, TLK} from './kasparov/scenes';
import subsK from './kasparov/subs.json';
import {ENIGMA_SCENES, TLR} from './enigma/scenes';
import subsR from './enigma/subs.json';
import {ALANE_SCENES, TLAL} from './alane/scenes';
import subsAL from './alane/subs.json';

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

const INTO_J: Record<string, T> = {
	J02: {k: 'iris', x: 540, y: 900},
	J03: {k: 'cut'},
	J06: {k: 'cut'},
	J07: {k: 'cut'},
	J08: {k: 'cut'},
	J11: {k: 'tear', dir: 1},
	J13: {k: 'fade', n: 12},
};
const Jupiter: React.FC = () => <Short shots={TLJ.shots} scenes={JUPITER_SCENES} into={INTO_J} subs={subsJ} audio="jupiter.mp3" />;

const INTO_F: Record<string, T> = {
	F02: {k: 'cut'},
	F03: {k: 'iris', x: 540, y: 900},
	F11: {k: 'cut'},
	F13: {k: 'cut'},
	F16: {k: 'cut'},
	F25: {k: 'fade', n: 12},
};
const Fischer: React.FC = () => <Short shots={TLF.shots} scenes={FISCHER_SCENES} into={INTO_F} subs={subsF} audio="fischer.mp3" />;

const INTO_C: Record<string, T> = {
	C04: {k: 'cut'},
	C08: {k: 'cut'},
	C13: {k: 'fade', n: 12},
	C14: {k: 'fade', n: 10},
};
const Capablanca: React.FC = () => <Short shots={TLC.shots} scenes={CAPABLANCA_SCENES} into={INTO_C} subs={subsC} audio="capablanca.mp3" />;

const INTO_K: Record<string, T> = {K02: {k: 'iris', x: 540, y: 900}, K05: {k: 'cut'}, K08: {k: 'cut'}, K11: {k: 'cut'}};
const Kasparov: React.FC = () => <Short shots={TLK.shots} scenes={KASPAROV_SCENES} into={INTO_K} subs={subsK} audio="kasparov.mp3" />;
const INTO_R: Record<string, T> = {R03: {k: 'cut'}, R07: {k: 'cut'}, R08: {k: 'cut'}, R13: {k: 'iris', x: 540, y: 800}};
const Enigma: React.FC = () => <Short shots={TLR.shots} scenes={ENIGMA_SCENES} into={INTO_R} subs={subsR} audio="enigma.mp3" />;

import {Witty, WittyStills} from './witty/Witty';
import {WittyCast} from './witty/Cast';
import {Papel, PapelCast, papelFrames, PapelStills} from './papel/Papel';
import {TOTAL as WITTY_TOTAL} from './witty/shots';
const INTO_AL: Record<string, T> = {
	A02: {k: 'cut'},
	A03: {k: 'page'},
	A04: {k: 'tear', dir: 1},
	A05: {k: 'page'},
	A06: {k: 'iris', x: 540, y: 1150},
	A07: {k: 'cut'},
	A08: {k: 'page'},
	A09: {k: 'tear', dir: -1},
	A10: {k: 'fade', n: 10},
	A11: {k: 'page'},
	A12: {k: 'iris', x: 540, y: 1100},
	A13: {k: 'page'},
};
const Alane: React.FC = () => <Short shots={TLAL.shots} scenes={ALANE_SCENES} into={INTO_AL} subs={subsAL} audio="alane.mp3" />;

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Ajedrez" component={Ajedrez} durationInFrames={TLA.total} fps={30} width={1080} height={1920} />
		<Composition id="Mittens" component={Mittens} durationInFrames={TLM.total} fps={30} width={1080} height={1920} />
		<Composition id="Jupiter" component={Jupiter} durationInFrames={TLJ.total} fps={30} width={1080} height={1920} />
		<Composition id="Fischer" component={Fischer} durationInFrames={TLF.total} fps={30} width={1080} height={1920} />
		<Composition id="Capablanca" component={Capablanca} durationInFrames={TLC.total} fps={30} width={1080} height={1920} />
		<Composition id="Kasparov" component={Kasparov} durationInFrames={TLK.total} fps={30} width={1080} height={1920} />
		<Composition id="Enigma" component={Enigma} durationInFrames={TLR.total} fps={30} width={1080} height={1920} />
		<Composition id="Alane" component={Alane} durationInFrames={TLAL.total} fps={30} width={1080} height={1920} />
		<Composition id="Witty" component={Witty} durationInFrames={WITTY_TOTAL} fps={30} width={1080} height={1920} />
		<Composition id="WittyCast" component={WittyCast} durationInFrames={60} fps={30} width={2700} height={1300} />
		<Composition id="Fischer13" component={Papel} defaultProps={{n: 13 as const}} durationInFrames={papelFrames(13)} fps={30} width={1080} height={1920} />
		<Composition id="Nepo14" component={Papel} defaultProps={{n: 14 as const}} durationInFrames={papelFrames(14)} fps={30} width={1080} height={1920} />
		<Composition id="PapelStills" component={PapelStills} defaultProps={{frames: [0], n: 13 as const}} calculateMetadata={({props}) => ({durationInFrames: props.frames.length})} fps={30} width={1080} height={1920} />
		<Composition id="PapelCast" component={PapelCast} defaultProps={{who: ['fischer', 'fischerKid', 'fischerOld', 'fischerCap', 'spassky', 'caruana'] as ('fischer')[]}} durationInFrames={60} fps={30} width={2700} height={1400} />
		<Composition id="WittyStills" component={WittyStills} defaultProps={{frames: [0]}} calculateMetadata={({props}) => ({durationInFrames: props.frames.length})} fps={30} width={1080} height={1920} />
		<Composition id="Sheet" component={Sheet} durationInFrames={30} fps={30} width={1080} height={1920} />
		<Composition id="KeySheet" component={KeySheet} durationInFrames={30} fps={30} width={1080} height={1920} />
	</>
);
