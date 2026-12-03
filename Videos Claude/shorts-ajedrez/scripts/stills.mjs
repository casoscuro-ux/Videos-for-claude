// node scripts/stills.mjs <compId> <scale> f1 f2 ... -> out/st_XXXXX.png + out/sheet.png (4 per row)
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [id, scale, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), onProgress: () => {}});
const browser = await openBrowser('chrome', {chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
fs.mkdirSync('out', {recursive: true});
for (const f of fs.readdirSync('out')) if (f.startsWith('st_')) fs.rmSync('out/' + f);
for (const fr of frames) {
	await renderStill({serveUrl, composition, frame: Number(fr), output: `out/st_${String(fr).padStart(5, '0')}.png`, scale: Number(scale), puppeteerInstance: browser});
}
await browser.close({silent: true});

execSync('python3 scripts/tile.py');
console.log('ok', frames.length);
