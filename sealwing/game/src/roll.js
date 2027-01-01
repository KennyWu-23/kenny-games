// 慢慢往上捲的字：整首預言、片尾名單。lines：字串＝一行；{h:'標題'}、{s:'小字'}、''＝空一行。回傳捲完的那一刻
import { wait } from './director.js';
export async function roll(lines, { dim = .78, speed = 46, hold = 1.2, cls = '' } = {}) {
  const e = document.querySelector('#roll'); e.className = cls; e.style.setProperty('--dim', dim); e.innerHTML = '<div></div>'; const d = e.firstChild;
  for (const l of lines) { const q = document.createElement(l.h ? 'h3' : l.s ? 'small' : 'p'); q.textContent = l.h || l.s || l || '　'; d.append(q); }
  e.classList.add('on'); await wait(.05); const H = innerHeight, D = d.offsetHeight, k = H / 900, last = d.lastChild.offsetTop + d.lastChild.offsetHeight / 2, far = H * .5 + last; let y = 0;       // 最後一行停在畫面正中間
  let fast = false; const on = q => { if (['KeyZ', 'Space', 'Enter'].includes(q.code)) fast = q.type === 'keydown'; }; addEventListener('keydown', on); addEventListener('keyup', on);      // 按住 Z 就捲快一點
  for (let p = performance.now(); y < far;) { await wait(.008); const n = performance.now(); y = Math.min(far, y + Math.min(.1, (n - p) / 1000) * speed * k * (fast ? 7 : 1)); p = n; d.style.transform = `translate(-50%, ${H - y}px)`; }
  removeEventListener('keydown', on); removeEventListener('keyup', on);
  await wait(hold); e.classList.add('bye'); await wait(1.6); e.className = ''; e.innerHTML = '';
}
