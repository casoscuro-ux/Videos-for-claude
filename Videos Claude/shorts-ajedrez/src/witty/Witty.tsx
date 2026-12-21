import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Freeze, Sequence, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Subtitles} from '../Subtitles';
import '../kit/fonts';
import {Defs, Paper} from './cards';
import subs from './subs.json';
import {specAt} from './shots';
import {World} from './world';

// The three.js world needs plain images: every paper card is an <svg> in a hidden div, serialised and drawn as a texture.
const toImage = async (svg: SVGSVGElement) => {
	const img = new Image();
	img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
	await img.decode();
	return img;
};

export const Stage3D: React.FC<{res?: number}> = ({res = 1}) => {
	const frame = useCurrentFrame();
	const canvas = useRef<HTMLCanvasElement>(null), hidden = useRef<HTMLDivElement>(null), world = useRef<World | null>(null);
	const spec = useMemo(() => specAt(frame), [frame]);
	const seen = new Set<string>();
	const drawn = (spec.cards as Paper[]).filter((c) => c.node && !(world.current?.has(c.k) && !c.dyn) && !seen.has(c.k) && seen.add(c.k));
	useLayoutEffect(() => {
		const h = delayRender(`3D frame ${frame}`, {timeoutInMilliseconds: 120000});
		(async () => {
			if (!world.current) {
				await document.fonts.load('700 50px Oswald');
				world.current = new World(canvas.current!, 1080 * res, 1920 * res);
			}
			const svgs = [...hidden.current!.querySelectorAll<SVGSVGElement>('svg[data-k]')];
			const images = new Map(await Promise.all(svgs.map(async (s) => [s.dataset.k!, await toImage(s)] as const)));
			world.current.render(spec, images);
			continueRender(h);
		})().catch(cancelRender);
	}, [frame, spec]);
	return (
		<>
			<canvas ref={canvas} style={{position: 'absolute', width: 1080, height: 1920}} />
			<div ref={hidden} style={{display: 'none'}}>
				{drawn.map((c) => {
					const art = <svg data-k={c.k} xmlns="http://www.w3.org/2000/svg" width={Math.round((c.px ?? 700) * c.asp)} height={c.px ?? 700} viewBox={c.vb}><Defs />{c.node}</svg>;
					return c.dyn ? <React.Fragment key={c.k}>{art}</React.Fragment> : <Freeze key={c.k} frame={c.fz ?? 0}>{art}</Freeze>;
				})}
			</div>
		</>
	);
};

export const Witty: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Stage3D />
		<Subtitles words={subs} fps={30} />
		<Audio src={staticFile('witty.mp3')} />
	</AbsoluteFill>
);

// contact sheets: frame i of this composition shows frame frames[i] of the film
export const WittyStills: React.FC<{frames: number[]; res?: number}> = ({frames, res}) => {
	const i = useCurrentFrame();
	return <Sequence from={i - frames[i]}><AbsoluteFill style={{backgroundColor: '#000'}}><Stage3D res={res} /><Subtitles words={subs} fps={30} /></AbsoluteFill></Sequence>;
};
