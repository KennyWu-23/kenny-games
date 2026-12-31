'use strict';
// node build.js         把遊戲和外殼放進 build/app（npx electron build/app 就能玩）
// node build.js --pack  再打包成 dist/Wonders of Yunlai-win32-x64/（可以直接拿去給 Steam 或朋友的資料夾）
const fs = require('fs'), path = require('path'), D = __dirname, GAME = path.join(D, '../game'), A = path.join(D, 'build/app'), W = path.join(A, 'web');
if (!fs.existsSync(path.join(D, 'fonts/NotoSansTC.ttf'))) { console.log('先跑 node fonts.js 下載字型'); process.exit(1); }
const cp = (a, b) => fs.cpSync(a, b, { recursive: true });
fs.rmSync(A, { recursive: true, force: true }); fs.mkdirSync(W, { recursive: true });
const ver = /const VERSION = '([\d.]+)'/.exec(fs.readFileSync(path.join(GAME, 'src/game.js'), 'utf8'))[1], cfg = JSON.parse(fs.readFileSync(path.join(D, 'steam.json')));
for (const f of ['main.js', 'save.js', 'steam.js', 'preload.js', 'steam.json']) cp(path.join(D, f), path.join(A, f));
fs.writeFileSync(path.join(A, 'package.json'), JSON.stringify({ name: 'wonders-of-yunlai', productName: 'Wonders of Yunlai', version: ver, main: 'main.js' }, null, 1));
for (const f of ['src', 'lang', 'icon.ico']) cp(path.join(GAME, f), path.join(W, f));
cp(path.join(D, 'fonts'), path.join(W, 'fonts')); cp(path.join(D, 'boot.js'), path.join(W, 'boot.js')); cp(path.join(D, 'pc.css'), path.join(W, 'pc.css')); cp(path.join(D, '../steam/store.js'), path.join(W, 'ach.js'));
if (cfg.appId) for (const f of ['package.json', 'index.js', 'client.d.ts', 'LICENSE', 'dist/win64']) { const s = path.join(D, 'node_modules/steamworks.js', f); if (fs.existsSync(s)) cp(s, path.join(A, 'node_modules/steamworks.js', f)); }

// 網頁版的 index.html 換成 PC 版：程式清單照原本的順序抽出來，交給 boot.js 載入；網路重試那段用不到
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8'), list = [];
for (const m of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)) { if (m[1]) list.push({ src: m[1] }); else { const l = /^\s*LANG\.load\('([^']+)'\)\s*$/.exec(m[2]); if (l) list.push({ load: l[1] }); else if (!/_retry'|warmFaces/.test(m[2])) throw new Error('index.html 有沒看過的程式，build.js 要跟著改：' + m[2].slice(0, 80)); } }
if (list.length < 30 || !fs.existsSync(path.join(W, 'src/game.js'))) throw new Error('程式清單不對');
const css = /<style>[\s\S]*?<\/style>/.exec(html)[0];
fs.writeFileSync(path.join(W, 'index.html'), `<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><title>Wonders of Yunlai</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' blob:; worker-src blob:; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' blob: data:">
${css}<link rel="stylesheet" href="pc.css"></head>
<body><div id="stage"><canvas id="game"></canvas></div><div id="err"></div>
<script>window.onerror=function(m,s,l,c){document.getElementById('err').textContent+='ERR '+m+' @'+(s||'').split('/').pop()+':'+l+':'+c+'\\n';};window.PCLIST=${JSON.stringify(list)};</script>
<script src="boot.js"></script></body></html>
`);
console.log('build/app 好了：' + ver + '，程式 ' + list.length + ' 項，Steam appId ' + (cfg.appId || '還沒有'));

if (process.argv.includes('--pack')) (async () => {
  const packager = require('@electron/packager'), { flipFuses, FuseVersion, FuseV1Options: F } = require('@electron/fuses');
  const [out] = await (packager.packager || packager)({ dir: A, out: path.join(D, 'dist'), overwrite: true, platform: 'win32', arch: 'x64', name: 'Wonders of Yunlai', executableName: 'WondersOfYunlai', icon: path.join(GAME, 'icon.ico'), electronVersion: require('electron/package.json').version, asar: { unpack: '**/*.{node,dll,lib}' }, prune: false, quiet: true,
    appCopyright: 'Copyright © 2026', win32metadata: { FileDescription: 'Wonders of Yunlai', ProductName: 'Wonders of Yunlai', InternalName: 'WondersOfYunlai', OriginalFilename: 'WondersOfYunlai.exe' } });
  for (const f of fs.readdirSync(path.join(out, 'locales'))) if (!/^(en-US|zh-TW|zh-CN)\.pak$/.test(f)) fs.rmSync(path.join(out, 'locales', f)); // 瀏覽器核心的其他語言用不到
  cp(path.join(D, 'fonts'), path.join(out, 'licenses')); for (const f of fs.readdirSync(path.join(out, 'licenses'))) if (!f.endsWith('.txt')) fs.rmSync(path.join(out, 'licenses', f)); // 字型授權書放在外面看得到
  await flipFuses(path.join(out, 'WondersOfYunlai.exe'), { version: FuseVersion.V1, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false, [F.OnlyLoadAppFromAsar]: true, [F.GrantFileProtocolExtraPrivileges]: false });
  const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
  console.log('打包好了：' + path.relative(D, out) + '，' + Math.round(size(out) / 1048576) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
