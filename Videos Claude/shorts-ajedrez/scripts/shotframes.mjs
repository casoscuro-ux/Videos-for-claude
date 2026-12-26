// node scripts/shotframes.mjs <file.ts> [fractions...] -> frame numbers inside every shot (two per shot by default)
import fs from 'node:fs';
const [file, ...fr] = process.argv.slice(2), t = [...fs.readFileSync(file, 'utf8').matchAll(/\{id: '\w+', s: ([\d.]+)/g)].map((m) => Math.round(m[1] * 30));
const end = Math.round((Number(fs.readFileSync(file, 'utf8').match(/film\(shots, ([\d.]+)\)/)[1]) + 1.2) * 30), q = fr.length ? fr.map(Number) : [0.35, 0.9];
console.log(t.flatMap((a, i) => q.map((k) => Math.floor(a + ((t[i + 1] ?? end) - a - 1) * k))).join(' '));
