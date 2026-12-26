import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Freeze, Sequence, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Subtitles} from '../Subtitles';
import '../kit/fonts';
import {ObjDefs} from '../kit/obj';
import {Mood, Toon, View} from '../kit/toon';
import {Paper, PEOPLE} from './cards';
import {Spec, World} from './engine';
import {Film, wipesAt} from './film';
import {V13} from './v13';
import {V14} from './v14';
import subs13 from './subs13.json';
import subs14 from './subs14.json';

const FILMS = {13: {film: V13, subs: subs13}, 14: {film: V14, subs: subs14}} as const;
const toImage = async (svg: SVGSVGElement) => { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); await img.decode(); return img; };

// drawings redone every frame are made at the size they have on screen (steps of 64 px, so the size stays still between frames)
const fit = (cards: Paper[], cam: Spec['cam'], k: string, px: number) => Math.min(px, ...[Math.max(...cards.filter((c) => c.k === k).map((c) => {
	const d = Math.max(0.2, Math.hypot(c.at[0] - cam.p[0], c.at[1] + c.h * (0.5 - (c.foot ?? 0)) - cam.p[1], c.at[2] - cam.p[2]) - c.h * 0.25);
	return Math.ceil(((c.h / (2 * d * Math.tan((cam.fov * Math.PI) / 360))) * 1920 * 1.2) / 64) * 64; }))]);

const Stage: React.FC<{film: Film; res?: number}> = ({film, res = 1}) => {
	const frame = useCurrentFrame(), canvas = useRef<HTMLCanvasElement>(null), hidden = useRef<HTMLDivElement>(null), world = useRef<World | null>(null);
	const spec = useMemo(() => film.at(frame), [frame, film]), seen = new Set<string>();
	const drawn = (spec.cards as Paper[]).filter((c) => c.node && !(world.current?.has(c.k) && !c.dyn) && !seen.has(c.k) && seen.add(c.k));
	useLayoutEffect(() => {
		const h = delayRender(`frame ${frame}`, {timeoutInMilliseconds: 170000});
		(async () => {
			if (!world.current) { while (!(await document.fonts.load('700 50px Oswald')).length) await new Promise((r) => setTimeout(r, 50)); world.current = new World(canvas.current!, 1080 * res, 1920 * res); }
			const svgs = [...hidden.current!.querySelectorAll<SVGSVGElement>('svg[data-k]')];
			world.current.render(spec, new Map(await Promise.all(svgs.map(async (s) => [s.dataset.k!, await toImage(s)] as const))));
			continueRender(h);
		})().catch(cancelRender);
	}, [frame, spec]);
	return (
		<>
			<canvas ref={canvas} style={{position: 'absolute', width: 1080, height: 1920}} />
			<div ref={hidden} style={{display: 'none'}}>
				{drawn.map((c) => {
					const px = Math.round((c.dyn ? fit(spec.cards as Paper[], spec.cam, c.k, c.px ?? 600) : c.px ?? 600) * (res < 1 ? 0.6 : 1)), art = <svg data-k={c.k} xmlns="http://www.w3.org/2000/svg" width={Math.round(px * c.asp)} height={px} viewBox={c.vb}><ObjDefs />{c.node}</svg>;
					return c.dyn ? <React.Fragment key={c.k}>{art}</React.Fragment> : <Freeze key={c.k} frame={c.fz ?? 0}>{art}</Freeze>;
				})}
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>{wipesAt(film, frame)}</svg>
		</>
	);
};

export const Papel: React.FC<{n: 13 | 14}> = ({n}) => <AbsoluteFill style={{backgroundColor: '#fff4e2'}}><Stage film={FILMS[n].film} /><Subtitles words={FILMS[n].subs} fps={30} /><Audio src={staticFile(`v${n}.mp3`)} /></AbsoluteFill>;
export const papelFrames = (n: 13 | 14) => FILMS[n].film.total;
// contact sheets: frame i shows frame frames[i] of the film
export const PapelStills: React.FC<{frames: number[]; res?: number; n: 13 | 14}> = ({frames, res, n}) => {
	const i = useCurrentFrame();
	return <Sequence from={i - frames[i]}><AbsoluteFill style={{backgroundColor: '#fff4e2'}}><Stage film={FILMS[n].film} res={res} /><Subtitles words={FILMS[n].subs} fps={30} /></AbsoluteFill></Sequence>;
};
const VS: [View, Mood][] = [['front', 'calm'], ['q', 'smile'], ['side', 'focus'], ['back', 'calm'], ['front', 'sad']];
export const PapelCast: React.FC<{who: (keyof typeof PEOPLE)[]}> = ({who}) => (
	<AbsoluteFill style={{backgroundColor: '#7fb4e0'}}><svg width={2700} height={1400} viewBox="0 0 2700 1400"><ObjDefs />
		{who.map((w, c) => VS.map(([v, m], i) => { const col = c % 3, row = Math.floor(c / 3); return <Toon key={w + i} x={95 + col * 900 + i * 178} ground={(row + 1) * 690} s={0.96} look={PEOPLE[w]} view={v} mood={m} seed={c} pose={{}} r={7} />; }))}
	</svg></AbsoluteFill>
);
