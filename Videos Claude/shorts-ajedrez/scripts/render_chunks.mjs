// node scripts/render_chunks.mjs <comp> <chunks> -> out/<comp>_NN.mp4 (muted). Finished chunks are kept, so a stopped render resumes.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [id, n] = [process.argv[2], Number(process.argv[3])];
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), onProgress: () => {}});
const o = {serveUrl, chromiumOptions: {gl: 'swangle'}, logLevel: 'error', timeoutInMilliseconds: 180000};
const composition = await selectComposition({...o, id}), N = composition.durationInFrames, t0 = Date.now();
for (let i = 0; i < n; i++) {
	const out = `out/${id}_${String(i).padStart(2, '0')}.mp4`, range = [Math.round((i * N) / n), Math.round(((i + 1) * N) / n) - 1];
	if (fs.existsSync(out)) continue;
	await renderMedia({...o, composition, codec: 'h264', crf: 16, jpegQuality: 95, muted: true, concurrency: 3, frameRange: range, outputLocation: out + '.part.mp4', onProgress: ({renderedFrames}) => fs.writeFileSync('out/progress.txt', `chunk ${i + 1}/${n} frame ${renderedFrames}/${range[1] - range[0] + 1} ${((Date.now() - t0) / 60000).toFixed(1)} min\n`)});
	fs.renameSync(out + '.part.mp4', out);
	console.log(out, range.join('-'), ((Date.now() - t0) / 60000).toFixed(1), 'min');
}
fs.rmSync(serveUrl, {recursive: true, force: true});
