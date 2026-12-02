import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SANS} from './kit/fonts';

// One word at a time, small, bottom safe area; shown from its start until the next word (or 0.5 s after it ends).
export const Subtitles: React.FC<{words: {w: string; s: number; e: number}[]; fps: number}> = ({words, fps}) => {
	const t = useCurrentFrame() / fps;
	const i = words.findIndex((w, j) => t >= w.s && t < Math.min(words[j + 1]?.s ?? Infinity, w.e + 0.5));
	if (i < 0) return null;
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300}}>
			<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 50, color: '#fff6dc', letterSpacing: 1, WebkitTextStroke: '10px #10163f', paintOrder: 'stroke fill'}}>{words[i].w}</div>
		</AbsoluteFill>
	);
};
