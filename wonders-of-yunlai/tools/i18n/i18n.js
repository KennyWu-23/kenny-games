// i18n.js：多語言。遊戲的程式（game/src，繁體中文）是唯一來源；這支工具把裡面的文字換掉，產生簡體、英文兩份，放在 game/lang/cn、game/lang/en，index.html 依設定載入
//   改了任何台詞、說明之後，從 wonders-of-yunlai/ 跑：node tools/i18n/i18n.js build   （先列出還沒翻的，補進翻譯表，再產生）
//   node tools/i18n/i18n.js check   只檢查：有沒有漏翻、產生的檔案是不是舊的
//   node tools/i18n/i18n.js todo [檔名]   把還沒翻的列出來：編號<TAB>原文（給翻譯用，存 tools/shots/todo_*.txt）
//   node tools/i18n/i18n.js lint 檔案…     檢查翻好的（en_檔名.txt，每行：編號<TAB>英文）；add 檔案… 檢查完收進翻譯表
//   翻譯表 en.json：{ "原文": "英文" }；同一句在別處要翻不一樣，鍵寫成 "檔名::原文"。cn_fix.json：簡體不要照自動轉換的句子
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), SRC = path.join(ROOT, 'game/src'), OUT = path.join(ROOT, 'game/lang'), SHOTS = path.join(ROOT, 'tools/shots');
const FILES = ['maps', 'paint', 'towns', 'towns2', 'townfix', 'world', 'quests', 'games', 'foes', 'folk', 'folk2', 'folk3', 'game']; // 有字會出現在畫面上的檔案（曲譜裡的中文是代號，不用換）
const HAN = /[\u3400-\u9fff]/, read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), json = f => fs.existsSync(f) ? JSON.parse(read(f)) : {};
const save = (f, o) => fs.writeFileSync(f, '{\n' + Object.keys(o).map(k => JSON.stringify(k) + ': ' + JSON.stringify(o[k])).join(',\n') + '\n}\n');

// ───── 1. 切字串：回傳每個字串字面值 { a, b, q, raw }（` 裡面的 ${} 整段算一個）和註解的範圍 ─────
function lex(s) {
  const str = [], com = []; let i = 0, last = '', word = '';
  function tpl(i) { for (i++; s[i] !== '`'; i++) { if (s[i] === '\\') { i++; continue; } if (s[i] === '$' && s[i + 1] === '{') { let k = 1; i += 2; while (k) { const c = s[i]; if (c === '{') k++; else if (c === '}') k--; else if (c === '`') i = tpl(i) - 1; else if (c === "'" || c === '"') { const q = c; i++; while (s[i] !== q) { if (s[i] === '\\') i++; i++; } } i++; } i--; } } return i + 1; }
  while (i < s.length) {
    const c = s[i];
    if (c === '/' && s[i + 1] === '/') { const a = i; while (i < s.length && s[i] !== '\n') i++; com.push([a, i]); continue; }
    if (c === '/' && s[i + 1] === '*') { const a = i; i = s.indexOf('*/', i) + 2; com.push([a, i]); continue; }
    if (c === '/' && (/[(,=:;!&|?{}[\n+\-*%<>~^]/.test(last) || !last || /^(return|typeof|case|in|of)$/.test(word))) { i++; let k = 0; while (s[i] !== '/' || k) { if (s[i] === '\\') i++; else if (s[i] === '[') k = 1; else if (s[i] === ']') k = 0; i++; } i++; last = '/'; word = ''; continue; }
    if (c === "'" || c === '"') { const a = i; i++; while (s[i] !== c) { if (s[i] === '\\') i++; i++; } i++; str.push({ a, b: i, q: c, raw: s.slice(a + 1, i - 1) }); last = c; word = ''; continue; }
    if (c === '`') { const a = i; i = tpl(i); str.push({ a, b: i, q: c, raw: s.slice(a + 1, i - 1) }); last = c; word = ''; continue; }
    if (/[\w$]/.test(c)) { const a = i; while (/[\w$]/.test(s[i])) i++; word = s.slice(a, i); last = 'a'; continue; }
    if (!/\s/.test(c)) { last = c; word = ''; } i++;
  }
  return { str, com };
}
const plain = t => t.raw.replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'), isTpl = t => t.q === '`' && t.raw.includes('${');
const keyOf = t => isTpl(t) ? t.raw : plain(t); // 夾了程式的（${…}）整段照原樣當鍵，翻譯也要照樣寫；其他的用看得到的字
const quote = (t, v) => isTpl(t) ? '`' + v + '`' : t.q + v.replace(/\\/g, '\\\\').split(t.q).join('\\' + t.q).replace(/\n/g, '\\n') + t.q;
const each = f => { const s = read(path.join(SRC, f + '.js')), L = lex(s); return { s, com: L.com, str: L.str.filter(t => HAN.test(t.raw)) }; };

const EN = path.join(__dirname, 'en.json'), FIX = path.join(__dirname, 'cn_fix.json');
const missing = () => { const en = json(EN), out = [], seen = new Set(); for (const f of FILES) { const { s, str } = each(f); for (const t of str) { const k = keyOf(t); if (en[k] != null || en[f + '::' + k] != null || seen.has(k)) continue; seen.add(k); out.push({ f, k, line: s.slice(0, t.a).split('\n').length }); } } return out; };

function toCn(keys) { // 繁 → 簡（台灣用語換成大陸用語），引號換成大陸的寫法
  const tmp = path.join(SHOTS, '_cn.json'); fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(tmp, JSON.stringify(keys));
  execFileSync('uv', ['run', '-q', '--no-project', '--with', 'opencc-python-reimplemented', 'python', '-c', "import json,sys,opencc;p=sys.argv[1];c=opencc.OpenCC('tw2sp');json.dump([c.convert(x) for x in json.load(open(p,encoding='utf8'))],open(p,'w',encoding='utf8'),ensure_ascii=False)", tmp]);
  const fix = json(FIX), words = fix['＊用詞'] || {}; return new Map(JSON.parse(read(tmp)).map((v, i) => { v = v.replace(/「/g, '“').replace(/」/g, '”').replace(/『/g, '‘').replace(/』/g, '’'); for (const w in words) v = v.split(w).join(words[w]); return [keys[i], fix[keys[i]] || v]; }));
}
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
function make() { // → { 'en/game.js': 內容 }
  const en = json(EN), src = FILES.map(f => [f, each(f)]), keys = [...new Set(src.flatMap(([, x]) => x.str.map(keyOf)))], cn = toCn(keys), out = {};
  for (const [lang, tr] of [['cn', (f, k) => cn.get(k)], ['en', (f, k) => en[f + '::' + k] != null ? en[f + '::' + k] : en[k] != null ? en[k] : k]]) for (const [f, { s, str, com }] of src) {
    const P = str.map(t => [t.a, t.b, quote(t, tr(f, keyOf(t)))]).concat(com.map(([a, b]) => [a, b, s.slice(a, b).replace(/[^\n]/g, '')])).sort((a, b) => a[0] - b[0]); // 註解拿掉、行數不變（出錯時行號對得上原本的檔案）
    let o = '', at = 0; for (const [a, b, v] of P) { o += s.slice(at, a) + v; at = b; } o = (o + s.slice(at)).replace(/[ \t]+$/gm, '');
    out[lang + '/' + f + '.js'] = `/* 由 tools/i18n/i18n.js 產生，不要手改 */ ${o}`;
  }
  return out;
}

const [, , cmd, ...arg] = process.argv;
if (cmd === 'todo') {
  const M = missing().filter(m => !arg.length || arg.includes(m.f)); let f = ''; const by = {}; M.forEach((m, i) => (by[m.f] = by[m.f] || []).push(m));
  for (f in by) { let sec = ''; const L = read(path.join(SRC, f + '.js')).split('\n'); fs.writeFileSync(path.join(SHOTS, 'todo_' + f + '.txt'), by[f].map((m, i) => { let j = m.line - 1, h = ''; while (j >= 0 && !(h = (L[j].match(/^ {0,4}\/\/ ─+ ?(.*?) ?─*$/) || L[j].match(/^ {2,4}(\w+)(?:\(\) \{|: \{|: \[)\s*$/) || [])[1])) j--; const o = h !== sec ? `## ${h}\n` : ''; sec = h; return o + (i + 1) + '\t' + m.k.replace(/\n/g, '⏎'); }).join('\n') + '\n'); fs.writeFileSync(path.join(SHOTS, 'todo_' + f + '.json'), JSON.stringify(by[f].map(m => m.k))); console.log(f, by[f].length, '句 →', 'tools/shots/todo_' + f + '.txt'); }
} else if (cmd === 'add' || cmd === 'lint') {
  const en = json(EN); let n = 0; for (const p of arg) { const got = new Set(); const f = path.basename(p).match(/^\w+?_(\w+?)(?:_\d+)?\./)[1], K = JSON.parse(read(path.join(SHOTS, 'todo_' + f + '.json'))); for (const l of read(p).split('\n')) { const m = l.match(/^(\d+)\t(.*)$/); if (!m) { if (l.trim() && !/^#/.test(l)) console.log(p, '看不懂這行：', l.slice(0, 80)); continue; } const k = K[m[1] - 1], v = m[2].replace(/⏎/g, '\n').replace(/\r$/, ''); if (k == null) { console.log(p, '沒有這個編號', m[1]); continue; }
    const ex = s => (s.match(/\$\{/g) || []).length, kk = s => (s.match(/\{(act|magic|dash|red|green|fish|esc|bgm|up|down|left|right)\}/g) || []).sort().join(); if (k.includes('${') && ex(k) !== ex(v)) console.log(p, m[1], '夾的程式數量不同：', v.slice(0, 90)); if (kk(k) !== kk(v)) console.log(p, m[1], '按鍵記號不同：', v.slice(0, 90)); if (HAN.test(v)) console.log(p, m[1], '還有中文：', v.slice(0, 90)); if (k[0] === '＠' && v[0] !== '＠') console.log(p, m[1], '開頭少了＠'); if (/[，。、！？：；「」（）～　／]/.test(v.replace(/\$\{[^}]*\}/g, ''))) console.log(p, m[1], '還有全形標點：', v.slice(0, 90)); if (k.length > 12 && !k.includes('${') && v.length > k.length * 3.6) console.log(p, m[1], '太長（' + v.length + ' 字元，原文 ' + k.length + ' 字）：', v.slice(0, 90)); got.add(+m[1]); en[k] = v; n++; }
    const want = fs.existsSync(path.join(SHOTS, 'todo_' + path.basename(p).replace(/^\w+?_/, ''))) ? read(path.join(SHOTS, 'todo_' + path.basename(p).replace(/^\w+?_/, ''))).split('\n').map(l => +(l.match(/^(\d+)\t/) || [])[1]).filter(Boolean) : []; const no = want.filter(i => !got.has(i)); if (no.length) console.log(p, '漏了', no.length, '句：', no.slice(0, 40).join(' ')); }
  if (cmd === 'lint') { console.log('看過', n, '句'); process.exit(); } save(EN, en); console.log('收進', n, '句，翻譯表共', Object.keys(en).length, '句');
} else if (cmd === 'build' || cmd === 'check') {
  const M = missing(), O = make(); let bad = 0; for (const p in O) { const f = path.join(OUT, p); if (cmd === 'build') { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, O[p]); try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { bad++; console.log('語法錯誤', p, String(e.stderr).split('\n').slice(0, 4).join(' | ').slice(0, 400)); } } else if (!fs.existsSync(f) || read(f) !== O[p]) { bad++; console.log('舊了，要重新 build：', p); } }
  const used = new Set(FILES.flatMap(f => each(f).str.map(t => keyOf(t)))), old = Object.keys(json(EN)).filter(k => !used.has(k.replace(/^\w+::/, ''))); if (old.length) console.log('翻譯表裡沒用到的', old.length, '句：', old.slice(0, 5).map(s => s.slice(0, 20)).join('｜'));
  console.log(M.length ? 'NG 還沒翻成英文：' + M.length + ' 句' : 'OK 英文都翻了'); if (M.length && cmd === 'check') M.slice(0, 20).forEach(m => console.log('  ', m.f + ':' + m.line, m.k.slice(0, 50))); console.log(bad ? 'NG ' + bad + ' 個檔案有問題' : 'OK 檔案是最新的'); process.exitCode = M.length || bad ? 1 : 0;
} else if (require.main === module) console.log('用法：build｜check｜todo [檔名]｜add 檔案…');
module.exports = { lex, keyOf, each, FILES, toCn, json, EN };
