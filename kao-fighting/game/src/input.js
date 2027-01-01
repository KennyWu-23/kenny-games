// 按鍵。Pad＝一個玩家的手把：鍵盤和電腦都只交出「現在按著哪些鍵」，後面的程式分不出是誰在按。
KAO.KEYS = [
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], punch: ['KeyF'], kick: ['KeyG'], ok: ['Enter', 'Space'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], punch: ['Comma', 'Numpad1'], kick: ['Period', 'Numpad2'], ok: ['NumpadEnter'] },
];
KAO.BUTTONS = ['left', 'right', 'up', 'down', 'punch', 'kick', 'ok'];

// 絕招的指令，照拳皇的寫法。方向用數字鍵盤的位置記（面向右）：2 下、3 下前、6 前、1 下後、4 後、5 沒按。
// 由上往下比對，先符合的先出：同一串方向可能同時像好幾個指令，長的、難的優先。
// steps 一定要依序經過的方向（中括號裡任一個都算）；type 電腦和示範實際按的順序。
KAO.COMMANDS = [
  { id: '236236', name: '下前下前', steps: [[2], [6], [2, 3], [6, 3]], type: [2, 3, 6, 2, 3, 6] },
  { id: '623', name: '前下前', steps: [[6], [2], [3, 6]], type: [6, 2, 3] },
  { id: '214', name: '下後', steps: [[2], [4]], type: [2, 1, 4] },
  { id: '236', name: '下前', steps: [[2], [6, 3]], type: [2, 3, 6] },
];
// 招式欄位＝指令＋P（拳）或 K（腳），人物檔的 skills 就用這個當名字。照這個順序列在出招表上
KAO.SLOTS = ['236P', '214P', '236K', '623P', '214K', '623K', '236236P', '236236K'].map(id => [id, KAO.COMMANDS.find(c => c.id === id.slice(0, -1)).name + (id.endsWith('P') ? '＋拳' : '＋腳')]);
{
  const MID = 16, GAP = 9, TAP = 12, LATE = 4, flip = d => [0, 3, 2, 1, 6, 5, 4, 9, 8, 7][d];
  // 從最後按的方向往回找，一個方向不是拿來當這一步、就要能當「中間經過的」（斜的方向、放開一下下），不然就不算。
  // 鍵盤上斜的方向常常沒按到，所以「下、前」分開按也算；每一段最多 MID 格，中間放開最多 GAP 格
  const match = (H, { id, steps }, dir) => {
    const via = id === '214' ? 1 : 3, find = (s, i, end, next) => {
      if (s < 0) return true;
      for (; i >= 0 && !H[i].used; i--) {
        const d = dir > 0 ? H[i].d : flip(H[i].d), n = H[i].n;
        // 第一步可以按很久（蹲著等）。例外：往前走一段再下前，那是「下前」，不是「前下前」
        if (steps[s].includes(d) && (s ? n <= MID : !(id === '623' && end === 6 && n > TAP)) && find(s - 1, i - 1, end || d, d)) return true;
        if (!(d === 5 && n <= GAP || d === via && n <= MID || d === next && n <= MID && H[i + 1].d !== d)) return false;   // next：同一個方向放開一下又按住，也算同一步
      }
      return false;
    };
    return find(steps.length - 1, H.length - 1, 0);
  };
  KAO.Pad = class {
    constructor() { this.held = {}; this.buf = {}; this.age = {}; this.cmd = {}; this.hist = []; }
    // 早按 7 格以內都算數（按鍵緩衝），連段才不用抓得太準；打中停格時不倒數
    set(raw, frozen) {
      const H = this.hist, d = 5 + (raw.right ? 1 : 0) - (raw.left ? 1 : 0) + 3 * ((raw.up ? 1 : 0) - (raw.down ? 1 : 0)), e = H[H.length - 1];
      if (!e || e.d !== d) { H.push({ d, n: 1 }); if (H.length > 16) H.shift(); } else if (!frozen) e.n++;
      for (const b of KAO.BUTTONS) {
        const hit = raw[b] && !this.held[b]; if (hit) this.buf[b] = 7; else if (this.buf[b] > 0 && !frozen) this.buf[b]--;
        this.held[b] = !!raw[b]; if (b !== 'punch' && b !== 'kick') continue;
        if (hit) { this.age[b] = 0; this.cmd[b] = {}; } else if (!frozen) this.age[b]++;
        // 指令在按下拳腳的那一刻看；方向晚到一點點（LATE 格以內）也算
        if (this.age[b] <= LATE) for (const s of [1, -1]) if (!this.cmd[b][s]?.length) { const L = KAO.COMMANDS.filter(c => match(H, c, s)).map(c => c.id); this.cmd[b][s] = L[0] === '236236' ? L.filter(c => c !== '623') : L; }
      }
    }
    has(b) { return this.buf[b] > 0; }
    take(b) { const y = this.buf[b] > 0; this.buf[b] = 0; return y; }
    late(b) { return this.age[b] <= LATE; }
    commands(b, dir) { return this.cmd[b]?.[dir] || []; }
    drop(b, dir, id) { this.cmd[b][dir] = this.cmd[b][dir].filter(c => c !== id); }
    // 出了絕招，前面按的方向就用掉了，不會跟下一招的混在一起
    used() { this.buf = {}; this.cmd = {}; this.age = {}; for (const e of this.hist) e.used = true; }
    clear() { this.used(); }
  };
  // 幫電腦、設定集、檢查程式按出一個指令：[[按著的鍵, 幾格], …]；n 是每個方向停幾格
  KAO.typed = (id, dir = 1, n = 3) => {
    const T = KAO.COMMANDS.find(c => c.id === id.slice(0, -1)).type, b = id.endsWith('P') ? 'punch' : 'kick';
    return T.map((d, i) => { const q = dir > 0 ? d : flip(d), x = (q - 1) % 3, r = {}; if (q < 4) r.down = true; if (x === 0) r.left = true; if (x === 2) r.right = true; if (i === T.length - 1) r[b] = true; return [r, n]; });
  };
  // 示範用：在第 at 格按下拳或腳，前面先把方向按完
  KAO.typing = (id, at, dir = 1, n = 3) => { const L = KAO.typed(id, dir, n).flatMap(([r, k]) => Array(k).fill(r)), t0 = at - L.length + n; return t => L[t - t0] || {}; };
}
// 哪個鍵：優先看鍵盤位置（code）；有些輸入法、遠端桌面不給 code，就從 keyCode 推回來
const BY_NUM = { 13: 'Enter', 27: 'Escape', 32: 'Space', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 188: 'Comma', 190: 'Period', 97: 'Numpad1', 98: 'Numpad2', 48: 'Digit0' };
KAO.keyOf = e => e.code || (e.keyCode >= 65 && e.keyCode <= 90 ? 'Key' + String.fromCharCode(e.keyCode) : BY_NUM[e.keyCode] || '');
KAO.keyboard = {
  down: new Set(), hit: new Set(), ime: 0,                     // ime＞0：按鍵被輸入法吃掉，畫面上提醒切英文
  listen(win) {
    const mine = new Set(KAO.KEYS.flatMap(k => Object.values(k).flat()));
    win.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const code = KAO.keyOf(e); if (!code) { if (e.keyCode === 229) this.ime = 180; return; }
      if (mine.has(code)) e.preventDefault();              // 方向鍵不要捲動
      if (!e.repeat) { this.down.add(code); this.hit.add(code); }
    });
    win.addEventListener('keyup', e => this.down.delete(KAO.keyOf(e)));
    win.addEventListener('blur', () => this.down.clear());   // 切走視窗時放開全部，不然會卡著一直走
  },
  // hit 也算：比一格還短的輕按才不會漏掉
  raw(i) { const r = {}; for (const b in KAO.KEYS[i]) r[b] = KAO.KEYS[i][b].some(c => this.down.has(c) || this.hit.has(c)); return r; },
  // 一個人玩：兩邊的鍵都算 1P 的
  both() { const a = this.raw(0), b = this.raw(1); for (const k in b) a[k] ||= b[k]; return a; },
  tapped(code) { return this.hit.has(code); },
  endTick() { this.hit.clear(); },
};
