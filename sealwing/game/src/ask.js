// 選項和商店：跟對話、狀態畫面同一種羊皮紙。↑↓ 選、Z 決定、X 取消
import { SLOT, EQUIP, ITEMS, stat } from './data.js';
import { sfx } from './audio.js';
const $ = s => document.querySelector(s), UP = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }, SIDE = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }; let cur = null;
export const asking = () => !!cur;
export function askKey(code) { cur?.key(code); }
// 列出幾個選項，回傳選了第幾個；按 X 回傳 -1（cancel: false 時一定要選）
export function ask(list, { title = '', cancel = true, at = 0 } = {}) {
  return new Promise(done => {
    const box = $('#ask'), end = v => { cur = null; box.classList.remove('on'); done(v); }; let i = at;
    const draw = () => { box.innerHTML = title ? `<h4>${title}</h4>` : ''; list.forEach((t, k) => { const e = document.createElement('div'); e.textContent = t; e.className = k === i ? 'on' : ''; e.onpointerdown = q => { q.stopPropagation(); i = k; sfx('ok'); end(i); }; box.append(e); }); };
    draw(); box.classList.add('on'); cur = { key(c) { if (UP[c]) { i = (i + UP[c] + list.length) % list.length; sfx('move'); draw(); } else if (['KeyZ', 'Enter', 'Space'].includes(c)) { sfx('ok'); end(i); } else if (['KeyX', 'Escape', 'Backspace'].includes(c) && cancel) { sfx('move'); end(-1); } } };
  });
}
const thing = k => EQUIP[k] || ITEMS[k], AB = [['atk', '攻擊'], ['def', '防禦'], ['dex', '敏捷']], num = v => (v > 0 ? '+' : '') + v;
export const words = k => { const e = EQUIP[k]; return e ? AB.filter(([a]) => e[a]).map(([a, n]) => `${n} ${num(e[a])}`).join('　') : ''; };
// 誰能裝備、裝上去數值差多少
export const fits = (d, k) => { const e = EQUIP[k]; return e && (!e.who || e.who.split(' ').includes(d.id)); };
export const change = (d, k) => { const e = EQUIP[k], o = EQUIP[d.eq[e.slot]] || {}; return AB.map(([a, n]) => [n, (e[a] || 0) - (o[a] || 0)]).filter(q => q[1]); };
export function wear(p, d, k) { const s = EQUIP[k].slot, o = d.eq[s], i = p.gear.indexOf(k); if (i < 0) return; p.gear.splice(i, 1); if (o) p.gear.push(o); d.eq[s] = k; }
export function strip(p, d, slot) { if (d.eq[slot]) { p.gear.push(d.eq[slot]); delete d.eq[slot]; } }
// 商店：goods 是賣什麼（道具或裝備的代號）。←→ 換成賣東西（半價收購）
export function shop(party, goods, name = '商店') {
  return new Promise(done => {
    const box = $('#shop'); let i = 0, sell = false, msg = ''; const price = k => thing(k).cost, owned = k => EQUIP[k] ? party.gear.filter(q => q === k).length : party.bag[k] || 0;
    const rows = () => sell ? [...Object.keys(party.bag).filter(k => party.bag[k] > 0), ...new Set(party.gear)].filter(price) : goods, end = () => { cur = null; box.classList.remove('on'); sfx('move'); done(); };
    const draw = () => {
      const L = rows(); i = Math.min(i, Math.max(0, L.length - 1)); box.innerHTML = `<div class="l"><h4><span>${name}</span><b>${party.money} 賽格</b></h4><nav><span class="${sell ? '' : 'on'}">買</span><span class="${sell ? 'on' : ''}">賣</span></nav></div><div class="r"></div><div class="foot">${msg || '<b>↑↓</b> 選擇　<b>←→</b> 買、賣　<b>Z</b> 決定　<b>X</b> 離開'}</div>`;
      box.querySelectorAll('nav span').forEach((e, k) => { e.onpointerdown = q => { q.stopPropagation(); sell = !!k; i = 0; msg = ''; draw(); }; }); const l = box.querySelector('.l'); if (!L.length) l.insertAdjacentHTML('beforeend', '<p>沒有可以賣的東西。</p>');
      L.forEach((k, n) => { const e = document.createElement('div'), c = sell ? Math.floor(price(k) / 2) : price(k); e.className = (n === i ? 'on ' : '') + (!sell && c > party.money ? 'no' : ''); e.innerHTML = `<span>${thing(k).name}</span><em>${c} 賽格</em>`; e.onpointerdown = q => { q.stopPropagation(); if (i === n) key('KeyZ'); else { i = n; msg = ''; sfx('move'); draw(); } }; l.append(e); });
      const k = L[i]; if (k) { const e = EQUIP[k], r = box.querySelector('.r'); r.innerHTML = `<h3>${thing(k).name}<small>${e ? SLOT[e.slot] : '道具'}　身上有 ${owned(k)} 個</small></h3><p>${thing(k).tip}</p>${e ? `<p class="ab">${words(k)}</p>` : ''}` + (e ? party.list.slice().reverse().map(d => { const ok = fits(d, k), on = d.eq[e.slot] === k, q = ok && !on ? change(d, k).map(([n2, v]) => `<i class="${v > 0 ? 'up' : 'dn'}">${n2} ${num(v)}</i>`).join('') : ''; return `<div class="${ok ? '' : 'no'}"><span>${d.name}</span><em>${on ? '正在用這一件' : ok ? q || '跟現在的一樣' : '不能用'}</em></div>`; }).join('') : ''); }
      l.querySelector('.on:not(span)')?.scrollIntoView({ block: 'nearest' });
    };
    const key = c => {
      const L = rows(), k = L[i]; if (UP[c] && L.length) { i = (i + UP[c] + L.length) % L.length; msg = ''; sfx('move'); return draw(); } if (SIDE[c]) { sell = !sell; i = 0; msg = ''; sfx('move'); return draw(); } if (['KeyX', 'Escape', 'Backspace'].includes(c)) return end(); if (!['KeyZ', 'Enter', 'Space'].includes(c) || !k) return;
      if (sell) { party.money += Math.floor(price(k) / 2); if (EQUIP[k]) party.gear.splice(party.gear.indexOf(k), 1); else party.bag[k]--; msg = `賣掉了【${thing(k).name}】。`; sfx('item'); return draw(); }
      if (party.money < price(k)) { sfx('no'); msg = '錢不夠。'; return draw(); } party.money -= price(k); if (EQUIP[k]) { party.gear.push(k); const s = EQUIP[k].slot, d = party.list.slice().reverse().find(d => fits(d, k) && !d.eq[s]); if (d) { wear(party, d, k); msg = `買了【${thing(k).name}】，${d.name}馬上裝備起來。`; } else msg = `買了【${thing(k).name}】。按 <b>C</b> 可以換裝備。`; } else { party.bag[k] = (party.bag[k] || 0) + 1; msg = `買了【${thing(k).name}】。`; } sfx('item'); draw();
    };
    draw(); box.classList.add('on'); cur = { key };
  });
}
