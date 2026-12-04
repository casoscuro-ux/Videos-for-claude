// Shot list + cue lookup for one short, from its timeline.json (shot starts) and whisper words.
export const FPS = 30;
export const TAIL = 1.2; // seconds the picture runs past the end of the voice

type TL = {audioEnd: number; shots: {id: string; start: number}[]};
type Words = {words: {w: string; s: number; e: number}[]};

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]/g, '');

export const makeTimeline = (tl: TL, words: Words, tail = TAIL) => {
	const W = words.words.filter((w) => norm(w.w));
	const toks = W.map((w) => norm(w.w));
	const start = (id: string) => {
		const s = tl.shots.find((q) => q.id === id);
		if (!s) throw new Error(`unknown shot ${id}`);
		return s.start;
	};
	// Frame (relative to the shot's start) where `phrase` is spoken, searching from the shot start.
	const cue = (id: string, phrase: string, edge: 'start' | 'end' = 'start') => {
		const t0 = start(id);
		const c = phrase.split(' ').map(norm);
		for (let j = 0; j < W.length; j++) {
			if (W[j].s < t0 - 0.05) continue;
			if (c.every((t, q) => toks[j + q] === t)) return Math.round(((edge === 'start' ? W[j].s : W[j + c.length - 1].e) - t0) * FPS);
		}
		throw new Error(`cue not found: ${id} "${phrase}"`);
	};
	const shots = tl.shots.map((s, i, a) => {
		const end = i + 1 < a.length ? a[i + 1].start : tl.audioEnd + tail;
		return {id: s.id, dur: Math.round(end * FPS) - Math.round(s.start * FPS)};
	});
	return {shots, cue, total: shots.reduce((n, s) => n + s.dur, 0)};
};
