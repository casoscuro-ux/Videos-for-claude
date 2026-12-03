import React from 'react';
import {Lighting, Light} from '../kit/light';
import {LOOKS, Pose, reclined, Toon} from '../kit/toon';
import {AMB, Esplanade, HouseRow, Jetty, lampLights, SAND, SeaLife, SeaSet, Sky, Tod, WALL_TOP, WallEnd, WallSet} from '../env/beach';
import {World} from './common';
import {Cigarette} from '../kit/props';

export const MAN_X = 820;
export const MAN_HIP = SAND + 70 - 18;
export const NECK: [number, number] = [MAN_X - 28, MAN_HIP - 101];
export const LAMPS = [180, 900, 1620, 2340];

// The unknown man reclined at the foot of the seawall, legs to the right, feet crossed. Never moves.
export const Man: React.FC<{x?: number; hip?: number; s?: number; pose?: Pose; cig?: boolean; view?: 'q' | 'side'}> = ({x = MAN_X, hip = MAN_HIP, s = 0.85, pose = {}, cig = true, view = 'q'}) => (
	<Toon
		x={x}
		hip={hip}
		s={s}
		view={view}
		facing={1}
		look={LOOKS.man}
		pose={reclined(pose)}
		closed
		breathe={false}
		seed={3}
		collar={cig ? <g transform="translate(10 40) rotate(15) scale(0.7)"><Cigarette burn={0.5} /></g> : undefined}
	/>
);

const sunAt = (tod: Tod): [number, number] => (tod === 'dawn' ? [260, 360] : tod === 'dusk' ? [1650, 380] : tod === 'night' ? [1500, 170] : [1400, 160]);

// Beach facing the seawall: sky, houses + pines (far), wall + sand (under), esplanade + people (main), lights
export const WallBeach: React.FC<{tod: Tod; cam: {x: number; y: number; z: number}; back?: React.ReactNode; children?: React.ReactNode; fg?: React.ReactNode; lights?: Light[]; man?: boolean; manPose?: Pose; vig?: number; amb?: number}> = ({
	tod,
	cam,
	back,
	children,
	fg,
	lights = [],
	man = true,
	manPose,
	vig = 0.5,
	amb: ambO,
}) => {
	const sun = sunAt(tod);
	const amb = AMB[tod];
	const base: Light[] = [
		...(tod === 'night' || tod === 'dusk' ? lampLights(LAMPS, WALL_TOP - 36) : []),
		...(tod === 'night' ? [] : [{k: 'pt', x: sun[0], y: sun[1] + 200, r: 1300, c: tod === 'day' ? '#fff8e0' : '#ffc890', p: 0.9} as Light]),
	];
	return (
		<World
			cam={cam}
			bg="#000"
			sky={<Sky tod={tod} id={`sky_${tod}`} sun={sun} />}
			far={<HouseRow tod={tod} />}
			farDepth={0.75}
			under={<WallSet tod={tod} />}
			fg={fg}
			vig={vig}
			light={<Lighting id={`lw_${tod}`} ambient={ambO ?? amb.a} tint={amb.tint} lights={[...base, ...lights]} />}
		>
			{back}
			<Esplanade tod={tod} lamps={LAMPS} />
			<SeaLife tod={tod} gulls={2} />
			{man && <Man pose={manPose} />}
			{children}
		</World>
	);
};

// Looking along the beach to the sea and the Glenelg jetty, the end of the wall at left
export const SeaBeach: React.FC<{tod: Tod; cam: {x: number; y: number; z: number}; children?: React.ReactNode; fg?: React.ReactNode; lights?: Light[]; vig?: number; amb?: number}> = ({tod, cam, children, fg, lights = [], vig = 0.5, amb: ambO}) => {
	const sun = sunAt(tod);
	const amb = AMB[tod];
	const base: Light[] = [
		...(tod === 'night' || tod === 'dusk' ? [{k: 'cone', x: 60, y: 30, spread: 60, len: 700, c: '#ffd98a', dust: false} as Light] : []),
		...(tod === 'night' ? [{k: 'pt', x: sun[0], y: 600, r: 700, c: '#c8d8ff', p: 0.5} as Light] : [{k: 'pt', x: sun[0], y: sun[1] + 200, r: 1400, c: '#ffd8a0', p: 0.9} as Light]),
	];
	return (
		<World
			cam={cam}
			bg="#000"
			sky={<Sky tod={tod} id={`skys_${tod}`} sun={sun} />}
			far={<Jetty tod={tod} />}
			farDepth={0.4}
			under={<SeaSet tod={tod} />}
			fg={fg}
			vig={vig}
			light={<Lighting id={`ls_${tod}`} ambient={ambO ?? amb.a} tint={amb.tint} lights={[...base, ...lights]} />}
		>
			<WallEnd tod={tod} lampOn={tod === 'night' || tod === 'dusk'} />
			<SeaLife tod={tod} gulls={3} />
			{children}
		</World>
	);
};
