// 把劇本檔裡的台詞照順序讀出來，給設定集用（第十段以後、還有居民的檔案）。回傳 [{ head }, { tip }, { who, text, face, think, soft }]
// 認得的寫法：開頭的 D = '多倫'；dS = (t, face) => say(du, D, t…) 這種簡寫；直接寫的 say(人, 名字, '台詞')；居民的 N(圖, x, z, 方向, '名字', ['台詞', …])、L('名字', '台詞', …)
const Q = `'((?:[^'\\\\]|\\\\.)*)'`, LIST = `((?:(?:, )?'(?:[^'\\\\]|\\\\.)*')+)`, HAN = /[\u4e00-\u9fff…！？]/;
const TOKEN = new RegExp([
  `// ── (.+)`,                                                                                              // 1 小標題
  `\\b(\\w+) = \\(?\\w+(?:, ?\\w+(?: = '\\w+')?)*\\)? => say\\([^,]+, (\\w+|'[^']*'), \\w+`,             // 2 3 簡寫
  `\\bsay\\([^,()]+, (\\w+|'[^']*'), (?:\\w+ \\? '[^']*' : )?${Q}(?:, \\{ face: '(\\w+)')?`,           // 4 5 6 直接說
  `\\b(?:N|npc|till|T)\\((?:'\\w+', )*[^'()]*(?:'(?:up|down|left|right)', )?'([^'\\w]+)', \\[?${LIST}`,   // 7 8 居民
  `\\b(?:L|lines)\\('([^']+)', ${LIST}`,                                                                // 9 10
  `\\btip: ${Q}|g\\.play\\([^']*${Q}`,                                                                  // 11 12
  `\\b(\\w+)\\(${Q}(?:, '(\\w+)')?(?:, '(\\w+)')?`,                                                      // 13 14 15 16 用簡寫說
].join('|'), 'g');
export function readLines(src) {
  const name = {}, who = { D_: '多倫', P_: '派蒂亞' }, out = []; for (const m of src.matchAll(/\b([A-Z]\w?) = '([^']*[^\w'][^']*)'/g)) name[m[1]] ??= m[2];
  const N = s => s[0] === "'" ? s.slice(1, -1) : name[s], say = (w, text, ...f) => { if (w && HAN.test(text)) out.push({ who: w, text: text.replace(/\\n/g, '\n'), face: f.find(x => x && !['think', 'soft'].includes(x)), think: f.includes('think'), soft: f.includes('soft') }); };
  const list = (w, l) => { for (const q of l.matchAll(new RegExp(Q, 'g'))) say(w, q[1]); };
  for (const m of src.matchAll(TOKEN)) {
    if (m[1]) out.push({ head: m[1].split('：')[0] }); else if (m[2]) who[m[2]] = N(m[3]); else if (m[4]) say(N(m[4]), m[5], m[6]); else if (m[7]) list(m[7], m[8]); else if (m[9]) list(m[9], m[10]);
    else if (m[11] || m[12]) out.push({ tip: m[11] || m[12] }); else if (who[m[13]]) say(who[m[13]], m[14], m[15], m[16]);
  }
  return out;
}
