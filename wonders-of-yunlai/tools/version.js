// node tools/version.js          看現在的版本號，檢查各處是不是一致
// node tools/version.js 1.0.1 [日期]  換版本號：game.js（標題畫面、存檔）、README.md、設定集一起改，再重新產生簡中和英文版
// 編號：第一碼＝大改版（新的篇章、整套重做）；第二碼＝新增內容（新地圖、妖怪、任務、玩法）；第三碼＝修正和微調
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), D = path.join(__dirname, '..') + '/', to = process.argv[2];
const P = { 'game/src/game.js': /const VERSION = '([\d.]+)';/, 'README.md': /\*\*目前版本：\*\* ([\d.]+)（([\d-]+)）/, 'docs/game_guide.html': /<h1>雲來奇談：遊戲設定集<small id="ver">([\d.]+) 版<\/small><\/h1>/ };
const day = process.argv[3] || new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
if (to) {
  if (!/^\d+\.\d+\.\d+$/.test(to)) { console.log('版本號要像 1.0.1'); process.exit(1); }
  const N = [`const VERSION = '${to}';`, `**目前版本：** ${to}（${day}）`, `<h1>雲來奇談：遊戲設定集<small id="ver">${to} 版</small></h1>`];
  const out = Object.keys(P).map((f, i) => { const s = fs.readFileSync(D + f, 'utf8'); if (!P[f].test(s)) { console.log('找不到版本號：' + f); process.exit(1); } return [f, s.replace(P[f], () => N[i])]; });
  out.forEach(([f, s]) => fs.writeFileSync(D + f, s));
  console.log(execFileSync('node', [D + 'tools/i18n/i18n.js', 'build'], { encoding: 'utf8' }).trim().split('\n').slice(-2).join('\n'));
}
const all = Object.entries(P).concat([['game/lang/cn/game.js', P['game/src/game.js']], ['game/lang/en/game.js', P['game/src/game.js']]]).map(([f, r]) => [f, (r.exec(fs.readFileSync(D + f, 'utf8')) || [])[1]]);
all.forEach(([f, v]) => console.log((v || '沒有').padEnd(8) + f)); const ok = all.every(a => a[1] && a[1] === all[0][1]); console.log(ok ? 'OK 版本號都一致' : 'NG 版本號不一致'); process.exit(ok ? 0 : 1);
