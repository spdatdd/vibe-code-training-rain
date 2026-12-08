// Đóng gói web (giống build.cmd, chạy được cả Windows/Linux/Colab): mỗi games/<key>.html → dist/<key>.js
import { build } from 'esbuild';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
process.chdir(root);
const games = readdirSync('games').filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const jobs = [
  ...games.map((g) => ({ entry: `src/games/${g}/main.js`, out: `dist/${g}.js`, three: true })),
  { entry: 'src/home/main.js', out: 'dist/home.js' },
  { entry: 'src/home/progress.js', out: 'dist/progress.js' },
  { entry: 'src/home/settings.js', out: 'dist/settings.js' },
];
await Promise.all(jobs.map((j) => build({
  entryPoints: [j.entry], outfile: j.out, bundle: true, format: 'iife', minify: true, logLevel: 'warning',
  loader: { '.glb': 'binary' },
  alias: { three: './lib/three.module.js' },
})));
console.log(`Đã build ${jobs.length} gói vào dist/`);
