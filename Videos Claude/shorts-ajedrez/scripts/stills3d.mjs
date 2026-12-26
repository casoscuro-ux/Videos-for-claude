// [RES=0.5] node scripts/stills3d.mjs <scale> <cols> f1 f2 ... -> out/sheet.png. Keeps the 3D world alive between stills (stills.mjs rebuilds it each time).
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [scale, cols, ...fr] = process.argv.slice(2), frames = fr.map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), onProgress: () => {}});
const o = {serveUrl, inputProps: {frames, res: Number(process.env.RES ?? 1), n: Number(process.env.N ?? 13)}, chromiumOptions: {gl: 'swangle'}, logLevel: 'error', timeoutInMilliseconds: 180000};
const composition = await selectComposition({...o, id: process.env.COMP ?? 'WittyStills'});
for (const f of fs.readdirSync('out')) if (f.startsWith('st_')) fs.rmSync('out/' + f);
const dir = fs.mkdtempSync('out/w3-'), t0 = Date.now(), stamps = [];
await renderFrames({...o, composition, outputDir: dir, imageFormat: 'png', scale: Number(scale), concurrency: Math.min(3, frames.length), onStart: () => {}, onFrameUpdate: () => stamps.push(((Date.now() - t0) / 1000).toFixed(0)), muted: true});
fs.readdirSync(dir).sort().forEach((f, i) => fs.renameSync(path.join(dir, f), `out/st_${String(frames[i]).padStart(5, '0')}.png`));
fs.rmSync(dir, {recursive: true}); fs.rmSync(serveUrl, {recursive: true, force: true});
execSync(`python3 scripts/tile.py ${cols}`);
console.log('ok', frames.length, 'finish times (s):', stamps.join(' '));
