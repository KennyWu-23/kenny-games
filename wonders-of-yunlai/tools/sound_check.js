// sound_check.js [輸出資料夾]：不開瀏覽器，把 src/sounds.js 的每個音效算出來，印長度、最大值、聽起來多大聲（人耳加權）、聲音偏高還偏低、算多久；有問題的（壞點、太大聲、太小聲、game.js 用到卻沒有、沒人用、設定集漏列）列在最後。給資料夾就另外輸出 wav
global.G = {}; const fs = require('fs'), path = require('path'), src = f => fs.readFileSync(path.join(__dirname, '../game/src', f), 'utf8'); for (const f of ['orch.js', 'sounds.js']) (0, eval)(src(f));
const C = G.sound.core, sr = C.SR, dir = process.argv[2], db = x => 20 * Math.log10(Math.max(1e-6, x)), bad = []; let all = 0, bytes = 0;
function mid(x) { let a = 0, b = 0; for (let i = 1; i < x.length; i++) { a += (x[i] - x[i - 1]) ** 2; b += x[i] ** 2; } return Math.asin(Math.min(1, Math.sqrt(a / b) / 2)) * sr / Math.PI; }
for (const n in C.LIST) for (let k = 0; k < C.LIST[n][0]; k++) {
  const t = Date.now(), x = C.make(n, k), ms = Date.now() - t, want = C.LIST[n][1]; all += ms; bytes += x.length * 4; let m = 0; for (const v of x) { if (!isFinite(v)) { bad.push(n + k + ' 有壞掉的點'); break; } m = Math.max(m, Math.abs(v)); }
  const l = db(C.loud(x)); if (m > 0.61) bad.push(n + k + ' 太大聲'); if (want < 0 && l < want - 1) bad.push(`${n + k} 太小聲：要 ${want}，只有 ${l.toFixed(1)}`);
  console.log(`${(n + k).padEnd(12)}${(x.length / sr).toFixed(2)} 秒  最大 ${m.toFixed(2)}  聽起來 ${l.toFixed(1)}  重心 ${mid(x).toFixed(0)} Hz  算 ${ms} 毫秒`);
  if (dir) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF'); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); x.forEach((v, i) => b.writeInt16LE(Math.round(v * 32000), 44 + i * 2)); fs.writeFileSync(path.join(dir, n + k + '.wav'), b); }
}
const g = src('game.js') + src('foes.js'), used = new Set(); for (const m of g.matchAll(/snd\(([^()]*?)[,)]/g)) for (const q of m[1].matchAll(/'(\w+)'/g)) used.add(q[1]);
for (const n of used) if (!C.LIST[n]) bad.push('game.js 用到沒有的音效：' + n); for (const n in C.LIST) if (!used.has(n)) bad.push('沒有用到：' + n); if (/\bsfx\(/.test(g)) bad.push('game.js 還有舊的 sfx');
const doc = src('../../docs/game_guide.html').split('const SFX = [')[1].split('\n  ];')[0]; for (const n in C.LIST) if (!new RegExp('[{,] ' + n + ': ').test(doc)) bad.push('設定集的音效沒有列到：' + n); for (const m of doc.matchAll(/[{,] (\w+): '/g)) if (!C.LIST[m[1]]) bad.push('設定集列了沒有的音效：' + m[1]);
console.log(`共 ${Object.keys(C.LIST).length} 種，全部算完 ${all} 毫秒，${(bytes / 1e6).toFixed(1)} MB\n` + (bad.join('\n') || '沒有問題'));
