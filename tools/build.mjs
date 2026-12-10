// Đóng gói web (giống build.cmd, chạy được cả Windows/Linux/Colab): mỗi games/<key>.html → dist/<key>.js
// Three.js (lib/) đóng riêng một lần vào dist/three.js (gán window.__three); các gói game chỉ trỏ tới đó,
// nên mỗi game không còn nhúng lại ~0,85 MB Three.js. games/*.html phải nạp ../dist/three.js trước gói game.
import { build } from 'esbuild';
import { readdirSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
process.chdir(root);
const lib = resolve('lib');

// Các module lib/ mà mã game import trực tiếp → khoá trong window.__three
const SHARED = {
  'three.module.js': 'three',
  'jsm/loaders/GLTFLoader.js': 'GLTFLoader',
  'jsm/utils/SkeletonUtils.js': 'SkeletonUtils',
};

// Gói game: import tới lib/ được thay bằng window.__three[khoá]
const useShared = {
  name: 'shared-three',
  setup(b) {
    b.onResolve({ filter: /^three$|lib[\\/]/ }, (args) => {
      const rel = args.path === 'three' ? 'three.module.js'
        : relative(lib, resolve(args.resolveDir, args.path)).replaceAll('\\', '/');
      const key = SHARED[rel];
      if (!key) return { errors: [{ text: `lib/${rel} chưa có trong SHARED (tools/build.mjs)` }] };
      return { path: key, namespace: 'shared-three' };
    });
    b.onLoad({ filter: /.*/, namespace: 'shared-three' }, (args) => ({
      contents: `module.exports = window.__three.${args.path};`, loader: 'js',
    }));
  },
};

const sharedEntry = Object.entries(SHARED)
  .map(([f, k]) => `import * as ${k} from './lib/${f}';`).join('\n')
  + `\nwindow.__three = { ${Object.values(SHARED).join(', ')} };`;

const common = { bundle: true, format: 'iife', minify: true, logLevel: 'warning', alias: { three: './lib/three.module.js' } };
const games = readdirSync('games').filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const jobs = [
  ...games.map((g) => ({ entryPoints: [`src/games/${g}/main.js`], outfile: `dist/${g}.js`, plugins: [useShared], loader: { '.glb': 'binary' } })),
  { entryPoints: ['src/home/main.js'], outfile: 'dist/home.js' },
  { entryPoints: ['src/home/progress.js'], outfile: 'dist/progress.js' },
  { entryPoints: ['src/home/settings.js'], outfile: 'dist/settings.js' },
  { stdin: { contents: sharedEntry, resolveDir: root, sourcefile: 'three-shared.js' }, outfile: 'dist/three.js' },
];
await Promise.all(jobs.map((j) => build({ ...common, ...j })));
console.log(`Đã build ${jobs.length} gói vào dist/`);
