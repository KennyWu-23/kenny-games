// 對話框：跟原作一樣，羊皮紙色的泡泡飄在說話的人頭上、左邊疊著大頭像；小聲說話和心裡的話用紫色泡泡。
import * as THREE from 'three';
import { FACES } from './faces.js';
import { blip } from './audio.js';
const $ = s => document.querySelector(s), v = new THREE.Vector3();
export const stage = { cast: [], more: () => [] };                        // 台上的人：泡泡會盡量閃開他們的臉
let cur = null; const PAUSE = { '，': .10, '、': .08, '。': .20, '！': .18, '？': .18, '…': .07, '—': .06 };

export const talking = () => !!cur;
// 超過五行就把太短的兩行接起來（句尾先不接），對話框才不會太高、蓋到後面的東西
const fold = t => { const L = t.split('\n'), len = s => s.replace(/…+/g, '…').length; for (let p = 0; L.length > 5 && p < 2;) { let b = -1, m = 11; for (let i = 0; i < L.length - 1; i++) { const n = len(L[i]) + len(L[i + 1]); if (n < m && !(p ? /[。？！…」]$/ : /[。？！…」，]$/).test(L[i])) { m = n; b = i; } } if (b < 0) p++; else L.splice(b, 2, L[b] + L[b + 1]); } return L.join('\n'); };
// who：名字；actor：泡泡跟著誰；face：表情；mode：''（一般）、'think'（心裡的話）、'soft'（小聲說）、'verse'（唸石碑：人在畫面外，固定在畫面下方）、'poem'（當面唸預言：深色泡泡，跟著說話的人）
export function say(actor, who, text, { face = 'calm', mode = '' } = {}) {
  if (mode !== 'verse' && mode !== 'poem') text = fold(text);
  const box = $('#dlg'), pic = FACES[who]?.[face] || FACES[who]?.calm;
  box.className = `${mode} ${pic ? 'pic' : ''}`; $('#dlg .face').src = pic || 'data:,'; $('#dlg .name').textContent = who + (mode === 'soft' ? '（小聲）' : '');
  // 整句先排好版、沒打出來的字用透明的，換行才不會跳
  const p = $('#dlg .text'); p.textContent = ''; const chars = [...text].map(c => { if (c === '\n') { p.append(document.createElement('br')); return null; } const s = document.createElement('i'); s.textContent = c; p.append(s); return s; });
  return new Promise(done => { cur = { actor, chars, n: 0, wait: .05, done, age: 0 }; requestAnimationFrame(() => box.classList.add('on')); });
}
export function advance() {
  if (!cur) return false;
  if (cur.n < cur.chars.length) { if (cur.age < .12) return true; while (cur.n < cur.chars.length) cur.chars[cur.n++]?.classList.add('s'); $('#dlg').classList.add('end'); return true; }
  const c = cur; cur = null; $('#dlg').classList.remove('on', 'end'); c.done(); return true;
}
export function dialogTick(dt, cam, fast) {
  if (!cur) return; const c = cur; c.age += dt;
  if (fast && c.age > .07) { advance(); if (cur === c) advance(); return; }
  c.wait -= dt; while (c.wait <= 0 && c.n < c.chars.length) { const s = c.chars[c.n++]; s?.classList.add('s'); c.wait += .034 + (PAUSE[s?.textContent] || 0); if (s && c.n % 3 === 1) blip(); if (c.n === c.chars.length) $('#dlg').classList.add('end'); }
  place(c.actor, cam);
}
function place(a, cam) {
  const box = $('#dlg'), W = innerWidth, H = innerHeight, w = box.offsetWidth, h = box.offsetHeight; v.set(a.x, a.mesh.position.y + a.tall, a.z).project(cam);
  if (box.classList.contains('verse')) { box.style.transform = `translate(${((W - w + $('#dlg .face').offsetWidth * .62) / 2).toFixed(1)}px,${(H - h - Math.max(26, H * .045)).toFixed(1)}px)`; return; }
  const px = (v.x * .5 + .5) * W, py = (.5 - v.y * .5) * H, pic = box.classList.contains('pic') ? $('#dlg .face').offsetWidth * .62 : 0, m = 18;
  box.classList.toggle('notail', !!a.notail); box.classList.toggle('side', !!a.side); if (a.side) { box.style.transform = `translate(${(a.side < 0 ? Math.max(m + pic, px - w + a.side * W / 1600) : Math.min(W - w - m, px + pic + a.side * W / 1600)).toFixed(1)}px,${Math.max(m + (pic ? $('#dlg .face').offsetHeight - h : 0), py - h * .2).toFixed(1)}px)`; return; }      // side：框放在這個人的右邊，負的放左邊（上面沒有地方，或是不能蓋到他）
  const y0 = Math.min(H - h - 70, Math.max(m + (pic ? $('#dlg .face').offsetHeight - h : 0), py - h - 30));
  const at = f => Math.min(W - w - m, Math.max(m + pic, px - w * f));
  if (cur.f === undefined) {                                // 這句話開始時挑一個不會蓋到人臉的左右位置，都閃不開就往上抬一點（尾巴跟著拉長；最多抬多高看 reach，沒寫是 120），之後不再變，免得跳來跳去
    const s = w / 500, faces = [...stage.cast, ...stage.more()].filter(o => o !== a && o.mesh.visible).map(o => { v.set(o.x, o.mesh.position.y + o.tall * .8, o.z).project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; });
    const hit = (f, up) => { const l = at(f) - pic - 24 * s, r = at(f) + w + 24 * s, t = y0 - up - 24 * s, b = y0 - up + h + 24 * s; return faces.filter(([X, Y]) => X > l && X < r && Y > t && Y < b); };
    let best = 1e9; [.42, .16, .72, .06, .9].forEach((f, i) => {
      let up = 0, q = hit(f, 0); const n = q.length; for (let k = 0; k < 4 && q.length; k++) { up = y0 + h + 26 * s - Math.min(...q.map(p => p[1])); q = hit(f, up); }
      if (q.length || up > (a.reach || 120) * s || y0 - up < m + (pic ? $('#dlg .face').offsetHeight - h : 0)) up = 0; const cost = (n && !up ? 200 + n * 100 : up / s) + i; if (cost < best) { best = cost; cur.f = f; cur.up = up; }
    });
    // 頭上怎麼放都會蓋到別人的臉：改放到腳下（沒有尾巴；a.low＝一定放腳下，很高大的人用）；腳下比較少人才換
    if (best >= 200 || a.low) { if (a.low) best = 1e9; v.set(a.x, a.mesh.position.y, a.z).project(cam); const fy = (.5 - v.y * .5) * H + 22 * s, hf = pic ? Math.max(0, $('#dlg .face').offsetHeight - h) : 0, yl = Math.min(fy + hf, H - m - h); if (yl - hf > fy - 60 * s) for (const [i, f] of [.42, .16, .72, .06, .9].entries()) { const c = 200 + hit(f, y0 - yl).length * 100 + i - 50; if (c < best) { best = c; cur.f = f; cur.up = 0; cur.low = yl; } } }
    box.style.setProperty('--l', cur.up.toFixed(1) + 'px');
  }
  if (cur.low) { box.classList.add('notail'); box.style.transform = `translate(${at(cur.f).toFixed(1)}px,${cur.low.toFixed(1)}px)`; return; }
  const y = y0 - cur.up, x = at(cur.f); box.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const t = Math.min(w - 34, Math.max(34, px - x)); box.style.setProperty('--t', t.toFixed(1) + 'px');
}
