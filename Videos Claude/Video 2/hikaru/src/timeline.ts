import tl from './timeline.json';
import words from '../scripts/words.json';

export const FPS = 30;
export const TAIL = 1.6; // seconds the picture runs past the end of the voice
export const TOTAL = Math.ceil((tl.audioEnd + TAIL) * FPS);

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]/g, '');

const W = words.words.filter((w) => norm(w.w));
const toks = W.map((w) => norm(w.w));

export const shotStart = (id: string) => {
	const s = tl.shots.find((q) => q.id === id);
	if (!s) throw new Error(`unknown shot ${id}`);
	return s.start;
};

// Frame (relative to the shot's start) where `phrase` is spoken, searching from the shot start.
export const cue = (id: string, phrase: string, edge: 'start' | 'end' = 'start') => {
	const t0 = shotStart(id);
	const c = phrase.split(' ').map(norm);
	for (let j = 0; j < W.length; j++) {
		if (W[j].s < t0 - 0.05) continue;
		if (c.every((t, q) => toks[j + q] === t)) {
			const w = edge === 'start' ? W[j].s : W[j + c.length - 1].e;
			return Math.round((w - t0) * FPS);
		}
	}
	throw new Error(`cue not found: ${id} "${phrase}"`);
};

export const shots = tl.shots.map((s, i, a) => {
	const end = i + 1 < a.length ? a[i + 1].start : tl.audioEnd + TAIL;
	return {id: s.id, from: Math.round(s.start * FPS), dur: Math.round(end * FPS) - Math.round(s.start * FPS)};
});
