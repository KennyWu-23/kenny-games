// 把劇本檔裡的台詞照順序讀出來，給設定集用（第十段以後、還有居民的檔案）。回傳 [{ head }, { tip }, { ask }, { who, text, face, think, soft }]
// 作法：一個字一個字掃過去、記住現在在哪一層括號裡，碰到中文字串就看它是誰的第幾個參數
//   say(人, 名字, 台詞)；簡寫（dS = (t, face) => say(du, D, t…)、dS = T(du, D)）；居民 N(圖, x, z, 方向, '名字', ['台詞', …])、say_('名字', '台詞', …)；戰鬥中的 api.say(api.by('doulun'), 台詞)
const HAN = /[\u4e00-\u9fff…！？—]/, ID = { doulun: '多倫', patia: '派蒂亞', alus: '阿路思', claire: '克蕾亞', begg: '貝加路思' };
const KIT = { D_: '多倫', P_: '派蒂亞', L_: '阿路思', A_: '阿路思', C_: '克蕾亞', B_: '貝加路思', F_: '菲奧林' }, SKIP = /^(toast|title|ask|door|toast|build|log|replace|includes|test|item|got|sign|emote|sfx|querySelector|T|M|RegExp)$/;
export function readLines(src) {
  const name = {}, defs = [], out = [];
  for (const m of src.matchAll(/\b([A-Z]\w*) = '([^']*[^\w'][^']*)'/g)) name[m[1]] ??= m[2];
  const N = s => !s ? null : s[0] === "'" ? s.slice(1, -1) : name[s] || null;
  for (const m of src.matchAll(/\b(\w+) = (?:async )?\(?\w+(?:, ?\w+(?: = '\w+')?)*\)? => (?:\{(?: [^{}]{1,60}? return)? ?)?(?:await )?say\((?:\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|(?:[^,(]|\([^)]*\))+), (\w+|'[^']*'), \w+/g)) defs.push([m.index, m[1], N(m[2])]);
  for (const m of src.matchAll(/\b(\w+) = T\([^,()]+, (\w+|'[^']*')\)/g)) defs.push([m.index, m[1], N(m[2])]);
  for (const m of src.matchAll(/\b(\w+) = z\(\w+, '([^']*)'\)/g)) defs.push([m.index, m[1], m[2]]);
  for (const m of src.matchAll(/; (NAME) = '([^']*)'/g)) for (const d of src.matchAll(/\b(\w+) = t => say\(\w+, NAME, t\)/g)) defs.push([m.index, d[1], m[2]]);      // 說到一半才知道名字的人
  for (const m of src.matchAll(/\b(\wS) = t => (\wS)\(t\)/g)) { const d = defs.findLast(d => d[1] === m[2] && d[0] < m.index); if (d) defs.push([m.index, m[1], d[2]]); } defs.sort((a, b) => a[0] - b[0]);
  if (/cast5\(|voices\(|crew\(|dS: T\(/.test(src)) for (const [k, v] of Object.entries({ dS: '多倫', pS: '派蒂亞', lS: '阿路思', cS: '克蕾亞', bS: '貝加路思', fS: '菲奧林' })) if (!defs.some(d => d[1] === k)) defs.push([0, k, v]);
  for (const m of src.matchAll(/\/\*(\w+)=([^*/\w]+)\*\//g)) defs.push([m.index, m[1], m[2]]); defs.sort((a, b) => a[0] - b[0]);      // 劇本裡寫 /*kS=派蒂亞*/：從這裡開始 kS 是誰說的
  const many = /const T = \(n, \.\.\.t\)/.test(src), near = at => { const a = src.lastIndexOf('\n', at), b = src.indexOf('\n', at), d = defs.filter(d => d[1] === 's' && d[0] > a && d[0] < b && d[2]); return (d.find(q => q[0] > at) || d.at(-1))?.[2] ?? src.match(new RegExp(`\\['${prop}', '([^'\\w]+)'`))?.[1] ?? npc ?? defs.find(d => d[1] === 's' && d[0] > at && d[2])?.[2]; };      // near：同一行裡 s 說話的那個人
  const speaker = (f, at) => { let r; for (const [p, n, w] of defs) if (n === f && p <= at) r = w ?? r; return r ?? KIT[f]; };
  const st = [{ k: '(', fn: '', arg: 0, raw: '' }], top = () => st[st.length - 1]; let i = 0, word = '', npc = null, last = null, prop = '';
  const call = () => { for (let j = st.length - 1; j >= 0; j--) { const f = st[j]; if (f.k === '(' && f.fn) return f; if (f.k === '{' && f.body) return null; } return null; };
  const put = (who, text) => { last = who && HAN.test(text) ? { who, text } : null; if (last) out.push(last); return last; };
  const mark = (o, s) => { if (s === 'think') o.think = true; else if (s === 'soft') o.soft = true; else if (/^(calm|stern|annoyed|shout|smile|grin|shock|worry|tense|sly)$/.test(s)) o.face ??= s; };
  const KIN = {}; for (const m of src.matchAll(/\['(\w+)', '([^'\w]+)', -?[\d.]/g)) KIN[m[1]] ??= m[2];                 // 居民表：圖名 → 名字，S('witch', 台詞) 用
  const text = (s, at) => {
    const f = call(), obj = top().k === '{';
    if (f?.fn === 'book') { if (HAN.test(s)) put('故事書', s); return; }
    if (ID[prop] && top().k === '[' && HAN.test(s) && /const STAY/.test(src)) { if (st.length < 5) put(prop === 'begg' ? '菲奧林' : ID[prop], s); return; }
    if (!f && top().k === '[' && HAN.test(s) && /const ALL9 = \[/.test(src)) { put('愛利思娜的預言', s); return; }
    if (!f && /^「/.test(s) && HAN.test(s)) { put('石板', s); return; }
    if (top().k === '[' && st[st.length - 2]?.k !== '(' && s.includes('\n') && HAN.test(s)) { put(near(at), s); return; }                 // 先排成一張表、等一下才一句一句說的
    if (!f && /(HEY = \(\) => |hate = )$/.test(src.slice(Math.max(0, at - 14), at))) { put(/HEY/.test(src.slice(at - 14, at)) ? '信徒' : '店裡的人', s); return; }      // 石板上的字、信徒發現人時喊的話
    if (!f) return; if (obj) { if (f.line && prop === 'face') mark(f.line, s); else if (f.fn === 'talk' || prop === 'tip') HAN.test(s) && out.push({ tip: s }); return; }
    if (!HAN.test(s)) { if (f.line) mark(f.line, s); else if (ID[s]) f.id = ID[s]; else if (f.fn === 'S' && f.arg === 0) f.id = KIN[s]; else if (f.fn === 'by') { const u = st.slice(0, st.indexOf(f)).reverse().find(q => q.k === '('); if (u) u.id = ID[s]; } return; }
    if (f.fn === 'verse') { put('愛利思娜的預言', s); return; } if (f.fn === 'hear' || f.fn === 'voice') { if (f.arg === 2) f.who = s; if (f.arg === 3) f.line = put(f.who || npc, s); return; }
    if (f.fn === 'say' && !/api|q$/.test(f.on || '')) { if (f.arg === 1) f.who = s; else if (f.arg === 2) f.line = put(f.who || (name[f.raw2] ?? null) || npc, s); return; }
    if (f.fn === 'say' || f.id) { if (f.id) f.line = put(f.id, s); return; }
    if (f.fn === 'ask') { if (st.indexOf(f) === st.length - 2 && top().k === '[') { f.opt ||= (out.push(f.opt = { ask: [] }), f.opt); f.opt.ask.push(s); } return; }
    if (f.fn === 'play') { out.push({ tip: s }); return; }
    if (/^(N|npc|till|say_|L|lines|sprite|K|two|school|lodge)$/.test(f.fn) || many && f.fn === 'T') { if (!f.who && top() === f) { f.who = npc = s; return; } put(f.who, s); return; }
    if (SKIP.test(f.fn)) return; const w = speaker(f.fn, at); if (w === undefined || w === null) { if (defs.some(d => d[1] === f.fn)) f.line = put(npc, s); return; } if (f.arg === 0 || !f.line) f.line = put(w, s);
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i), s = src.slice(i, e < 0 ? src.length : e); if (s.startsWith('// ── ')) out.push({ head: s.slice(6).split('：')[0] }); i += s.length; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 2; continue; }
    if (c === '/' && /[(,=:[!&|?{};]\s*$/.test(src.slice(Math.max(0, i - 3), i))) { let cls = false; for (i++; src[i] !== '/' || cls; i++) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; } i++; continue; }
    if (c === "'" || c === '"') { let e = i + 1; while (src[e] !== c) e += src[e] === '\\' ? 2 : 1; text(src.slice(i + 1, e).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'), i); i = e + 1; word = ''; continue; }
    if (c === '`') { let e = i + 1, d = 0, s = ''; while (src[e] !== '`' || d) { if (src[e] === '\\') { s += src[e + 1] === 'n' ? '\n' : ''; e += 2; continue; } if (src[e] === '$' && src[e + 1] === '{') { d++; s += '〇'; e += 2; continue; } if (d && src[e] === '{') d++; if (d && src[e] === '}') { d--; e++; continue; } if (!d) s += src[e]; e++; } if (!/[<>]/.test(s)) text(s, i); i = e + 1; word = ''; continue; }
    if (/[\w$]/.test(c)) { const m = /^[\w$]+/.exec(src.slice(i, i + 80))[0]; const f = top(); if (f.k === '(' && (f.fn === 'say' && f.arg === 1 || (f.fn === 'hear' || f.fn === 'voice') && f.arg === 2) && !f.who) f.who = name[m] || null; word = m; if (src[i + m.length] === ':') prop = m; i += m.length; continue; }
    if (c === '(') { const pre = /([\w$)\]]+)\.$/.exec(src.slice(Math.max(0, i - word.length - 20), i - word.length)); st.push({ k: '(', fn: /^(if|for|while|return|await|async|switch)$/.test(word) ? '' : word, on: pre?.[1], arg: 0 }); word = ''; }
    else if (c === '[') { st.push({ k: '[' }); word = ''; }
    else if (c === '{') st.push({ k: '{', body: /(=>|\))\s*$/.test(src.slice(Math.max(0, i - 6), i)) });
    else if (c === ')' || c === ']' || c === '}') { if (st.length > 1) st.pop(); word = ''; }
    else if (c === ',') { if (top().k === '(') top().arg++; word = ''; }
    else if (!/\s/.test(c)) word = '';
    i++;
  }
  return out;
}
