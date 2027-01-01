// 故事書：攤開在桌上的一本舊書，左邊插圖、右邊文字，一頁一頁翻過去。g.book([{ img, text: [一段, 一段] }])；按 Z 可以快一點
import bk1 from '../assets/book/bk1.webp'; import bk2 from '../assets/book/bk2.webp';
import { fade, wait } from './director.js';
import { sfx } from './audio.js';
const PIC = { bk1, bk2 }, $ = s => document.querySelector(s), tag = (c, h = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; return e; };
const plate = p => `<img src="${PIC[p.img]}" alt="">`, words = p => p.text.map(t => `<p>${t.replace(/\n/g, '<br>')}</p>`).join('');
export async function book(pages) {
  const box = $('#book'); box.innerHTML = ''; const B = tag('bk'), L = tag('pg l', plate(pages[0])), Q = tag('pg r', words(pages[0])); B.append(L, Q); box.append(B); box.classList.add('on'); document.documentElement.style.setProperty('--bk', Math.min(innerWidth / 1500, innerHeight / 860).toFixed(3));
  const read = async (el, n) => { for (const e of el.querySelectorAll('p')) { e.classList.add('on'); await wait(1.0 + e.textContent.length * .085); } await wait(n); };
  await wait(.1); fade(0, 1.4); await wait(1.3);
  for (let i = 0; i < pages.length; i++) {
    await read(Q, .7); const n = pages[i + 1]; if (!n) break;
    // 翻頁：右邊這頁整張掀起來，背面是下一頁的插圖
    const leaf = tag('leaf'), a = tag('pg r', words(pages[i])), b = tag('pg l back', plate(n)); a.querySelectorAll('p').forEach(e => e.classList.add('on', 'now')); leaf.append(a, b); B.append(leaf); Q.innerHTML = words(n); sfx('page'); leaf.offsetWidth; leaf.classList.add('go'); await wait(1.15); L.innerHTML = plate(n); leaf.remove(); await wait(.35);
  }
  await wait(.6); await fade(1, 1.4); box.classList.remove('on'); box.innerHTML = '';
}
