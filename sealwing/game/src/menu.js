// 狀態畫面（走動時按 C）：看隊伍的狀態、用道具、換裝備。跟戰鬥選單一樣是羊皮紙。
import { FACES } from './faces.js';
import { SKILLS, ITEMS, EQUIP, SLOT, need, stat } from './data.js';
import { fits, change, wear, strip, words } from './ask.js';
import { sfx } from './audio.js';
const $ = s => document.querySelector(s); let M = null;
const rows = () => { const { party } = M.g, list = Object.entries(party.bag).filter(([, n]) => n > 0).map(([k, n]) => ({ k, name: ITEMS[k].name, right: `× ${n}`, tip: ITEMS[k].tip, ok: d => ITEMS[k].hp && ITEMS[k].apUp ? d.hp < d.hpMax || d.ap < d.apMax : ITEMS[k].hp ? d.hp < d.hpMax : ITEMS[k].apUp ? d.ap < d.apMax : false }));
  for (const d of party.list) for (const k of d.skills) if (SKILLS[k].hp) list.push({ k, by: d, name: SKILLS[k].name, right: `${d.name}　AP ${SKILLS[k].ap}`, tip: SKILLS[k].tip, dim: d.ap < SKILLS[k].ap, ok: t => t.hp < t.hpMax && d.ap >= SKILLS[k].ap });
  let first = true; for (const k of party.gear) { list.push({ k, gear: true, head: first, name: EQUIP[k].name, right: SLOT[EQUIP[k].slot], tip: `${EQUIP[k].tip}　${words(k)}`, ok: d => fits(d, k) }); first = false; }
  for (const d of party.list) for (const s in SLOT) if (d.eq[s]) { const k = d.eq[s]; list.push({ k, off: d, slot: s, head: first, name: EQUIP[k].name, right: `${d.name}裝備中`, tip: `${EQUIP[k].tip}　${words(k)}` }); first = false; } return list; };
export function openMenu(g, close) { M = { g, close, i: 0, who: -1 }; sfx('move'); $('#hint').classList.remove('on'); draw(); $('#menu').classList.add('on'); }
function shut() { const c = M.close; M = null; $('#menu').classList.remove('on'); $('#hint').classList.toggle('on', !!$('#hint').innerHTML); sfx('move'); c(); }
function draw(msg) {
  const { party } = M.g, list = rows(); M.i = Math.min(M.i, Math.max(0, list.length - 1)); const pick = M.who >= 0 && list[M.i]?.gear ? list[M.i] : null, box = $('#menu .who'); box.innerHTML = ''; $('#menu').classList.toggle('many', party.list.length > 2); party.list.forEach((d, i) => { const e = document.createElement('div'); e.className = M.who === i ? 'on' : ''; const bar = (n, a, b, c) => `<span>${n}</span><i><u class="${c}" style="width:${Math.min(100, a / b * 100)}%"></u></i><em>${Math.ceil(a)} / ${b}</em>`, ch = pick && pick.ok(d) ? Object.fromEntries(change(d, pick.k)) : {}, ab = (n, v) => `${n} ${v}${ch[n] ? `<b class="${ch[n] > 0 ? 'up' : 'dn'}">${ch[n] > 0 ? '+' : ''}${ch[n]}</b>` : ''}`;
    e.innerHTML = `<img alt=""><div class="st"><h3>${d.name}<small>LEVEL ${d.lv}</small></h3><div class="bars">${bar('HP', d.hp, d.hpMax, 'hp')}${bar('AP', d.ap, d.apMax, 'ap')}${bar('XP', d.xp, 100, 'xp')}${bar('EXP', d.exp, need(d.lv), 'ex')}</div><p>${ab('攻擊', stat(d, 'atk'))}　${ab('防禦', stat(d, 'def'))}　${ab('敏捷', stat(d, 'dex'))}</p><p>特技　${d.skills.map(k => SKILLS[k].name).join('、')}</p></div>`; e.querySelector('img').src = FACES[d.name].calm; e.onpointerdown = q => { q.stopPropagation(); if (M.who >= 0) { M.who = i; menuKey('KeyZ'); } }; box.append(e); });
  const L = $('#menu .bag'); L.innerHTML = `<h4>道具<b>${party.money} 賽格</b></h4>`; if (!list.length) L.innerHTML += '<p>身上沒有道具。</p>'; list.forEach((r, i) => { if (r.head) L.insertAdjacentHTML('beforeend', '<h4>裝備</h4>'); const e = document.createElement('div'); e.className = (M.i === i ? 'on ' : '') + (r.dim ? 'no' : ''); e.innerHTML = `<span>${r.name}</span><em>${r.right}</em>`; e.onpointerdown = q => { q.stopPropagation(); M.who = -1; M.i = i; menuKey('KeyZ'); }; L.append(e); if (M.i === i) { const p = document.createElement('p'); p.textContent = r.tip; e.after(p); } }); L.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  const r = list[M.i]; $('#menu .foot').innerHTML = msg || (M.who < 0 ? (list.length ? `<b>↑↓</b> 選擇　<b>Z</b> ${r.gear ? '裝備' : r.off ? '卸下' : '使用'}　<b>X</b> 回到遊戲` : '<b>X</b> 回到遊戲') : '要給誰用？　<b>↑↓</b> 選人　<b>Z</b> 決定　<b>X</b> 取消');
}
export function menuKey(code) {
  if (!M) return; const list = rows(), { party } = M.g, n = party.list.length, d = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1, ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code], r = list[M.i];
  if (['KeyC', 'Escape'].includes(code) || code === 'KeyX' && M.who < 0) return shut(); if (code === 'KeyX' || code === 'Backspace') { M.who = -1; sfx('move'); return draw(); }
  if (d) { sfx('move'); if (M.who < 0) M.i = (M.i + d + list.length) % (list.length || 1); else M.who = (M.who + d + n) % n; return draw(); }
  if (!['KeyZ', 'Enter', 'Space'].includes(code) || !r) return;
  if (r.off) { strip(party, r.off, r.slot); sfx('ok'); return draw(`${r.off.name}把【${r.name}】卸下來了。`); }
  if (M.who < 0) { if (ITEMS[r.k]?.key && !r.gear) { sfx('no'); return draw('這個要好好收著，不能亂用。'); } if (r.k in ITEMS && !ITEMS[r.k].hp && !ITEMS[r.k].apUp) { sfx('no'); return draw('這個要在戰鬥中才用得到。'); } if (r.dim) { sfx('no'); return draw('AP 不夠。'); } M.who = Math.max(0, party.list.findIndex(t => r.ok(t))); sfx('ok'); return draw(); }
  const t = party.list[M.who];
  if (r.gear) { if (!r.ok(t)) { sfx('no'); return draw(`${t.name}不能用這個。`); } wear(party, t, r.k); M.who = -1; sfx('item'); return draw(`${t.name}裝備了【${r.name}】。`); }
  if (r.k in ITEMS && ITEMS[r.k].apUp) { if (!r.ok(t)) { sfx('no'); return draw(`${t.name}的 AP 是滿的，不用浪費。`); } const up = Math.min(t.apMax - t.ap, ITEMS[r.k].apUp); t.ap += up; if (ITEMS[r.k].hp) { const n = Math.min(t.hpMax - t.hp, ITEMS[r.k].hp); t.hp += n; } party.bag[r.k]--; if (!party.bag[r.k]) M.who = -1; sfx('heal'); return draw(`${t.name}的${ITEMS[r.k].hp ? ' HP 和' : ''} AP 恢復了${ITEMS[r.k].hp ? '' : ` ${Math.ceil(up)} 點`}。`); }
  if (!r.ok(t)) { sfx('no'); return draw(`${t.name}的 HP 是滿的，不用浪費。`); }
  const up = Math.min(t.hpMax - t.hp, (r.by ? SKILLS : ITEMS)[r.k].hp); t.hp += up; if (r.by) r.by.ap -= SKILLS[r.k].ap; else party.bag[r.k]--; sfx('heal'); const left = rows().some(q => q.k === r.k && q.by === r.by && !q.dim); if (!left) M.who = -1; draw(`${t.name}的 HP 恢復了 ${Math.ceil(up)} 點。`);
}
