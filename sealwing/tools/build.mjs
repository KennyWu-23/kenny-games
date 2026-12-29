// 打包：game/src/main.js → game/app.js（一個檔案，直接點兩下 index.html 也能玩，不用開伺服器）
import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = {
  entryPoints: [path.join(root, 'game/src/main.js')], outfile: path.join(root, 'game/app.js'),
  bundle: true, format: 'iife', target: 'es2021', minify: true, legalComments: 'eof', logLevel: 'info',
  loader: { '.png': 'dataurl', '.webp': 'dataurl', '.ogg': 'dataurl', '.mp3': 'dataurl', '.glsl': 'text' },
};
if (process.argv.includes('--watch')) { const c = await context(opt); await c.watch(); } else await build(opt);
