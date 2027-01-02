// 音效：先用程式合成的簡單聲音，之後可以換成錄音（例如每個人自己的叫聲）。
// 名稱和出現的時機，設定集用
KAO.SOUNDS = [['swing', '揮拳踢腿'], ['hit', '打中'], ['hit', '重擊', true], ['guard', '擋住'], ['jump', '起跳'], ['fall', '倒地'], ['cast', '放絕招'], ['super', '放大絕招'], ['undo', '復原（juju）'], ['hop', '籃球彈一下（juju）'], ['swish', '進球哨音（juju）'], ['gaze', '凝視（安妮）'], ['stone', '變成石像（安妮）'], ['oracle', '神諭（安妮）'], ['slab', 'KPI 石板砸下來（安妮）'], ['whack', '揮企劃書（安妮）'], ['multi', '多工處理（安妮）'], ['pause', '按下暫停鈕（安妮）'], ['radar', '媽媽雷達（安妮）'], ['crowd', '人潮歡呼（安妮）'], ['vacuum', '吸塵器（安妮）'], ['mama', '媽媽怒吼（安妮）'], ['flick', '彈鼻屎（小瓶子）'], ['toss', '丟青菜（小瓶子）'], ['fly', '超人起飛（小瓶子）'], ['sing', '唱歌（小瓶子）'], ['roar', '恐龍叫（小瓶子）'], ['kaiju', '大怪獸叫、噴光線（小瓶子）'], ['taunt', '加氣（小瓶子唱到高音）'], ['pillow', '枕頭（小瓶子）'], ['capsule', '扭蛋打開（小瓶子）'], ['fart', '放屁（小瓶子）'], ['sticker', '貼紙（QQ老師）'], ['boing', '扭蛋彈一下（QQ老師）'], ['gacha', '扭蛋機開獎（QQ老師）'], ['pop', '扭蛋掉出來（QQ老師）'], ['door', '踹門（QQ老師）'], ['blocks', '疊積木（QQ老師）'], ['shh', '噓——（QQ老師）'], ['hush', '被噓到（QQ老師）'], ['mallet', '玩具木槌（QQ老師）'], ['slam', '拍桌（QQ老師）'], ['glow', '螢光棒（鬼兒）'], ['shrimp', '丟蝦子（鬼兒）'], ['taro', '大芋頭滾動（鬼兒）'], ['cheer', '全場歡呼（鬼兒）'], ['audit', '按計算機（鬼兒）'], ['tax', '把氣拿走（鬼兒）'], ['whale', '鯨魚叫（鬼兒）'], ['splash', '鯨魚落水（鬼兒）'], ['receipt', '印帳單（鬼兒）'], ['stamp', '蓋章（鬼兒）'], ['ko', 'K.O.'], ['move', '選單移動'], ['ok', '決定'], ['nope', '氣不夠']];
KAO.sound = {
  on: true, ctx: null,
  // 開遊戲時就先建好（要花約 0.3 秒，等到第一次按鍵才建會卡一下）；瀏覽器規定按過鍵才能出聲，所以 start 在按鍵時叫
  init() { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ctx = new A(); },
  start() { if (this.ctx?.state === 'suspended') this.ctx.resume(); },
  tone(type, f0, f1, sec, vol, wait = 0) { const c = this.ctx, t = c.currentTime + wait, o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sec); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + sec); o.connect(v).connect(c.destination); o.start(t); o.stop(t + sec); },
  noise(freq, sec, vol) { const c = this.ctx, n = c.sampleRate * sec | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; v.gain.value = vol; s.connect(f).connect(v).connect(c.destination); s.start(); },
  play(k, big) {
    if (!this.on || !this.ctx) return;
    if (k === 'swing') this.noise(1800, 0.09, 0.25);
    else if (k === 'hit') { this.noise(big ? 500 : 900, big ? 0.22 : 0.12, 1.1); this.tone('sine', big ? 190 : 260, 50, big ? 0.24 : 0.13, 0.5); }
    else if (k === 'guard') this.tone('square', 520, 300, 0.07, 0.1);
    else if (k === 'jump') this.tone('sine', 240, 520, 0.12, 0.12);
    else if (k === 'fall') this.tone('sine', 120, 40, 0.2, 0.5);
    else if (k === 'cast') this.tone('sawtooth', 220, 880, 0.25, 0.12);
    else if (k === 'super') { this.tone('sawtooth', 160, 1200, 0.5, 0.16); this.tone('square', 320, 1600, 0.5, 0.07); }
    else if (k === 'ko') { this.tone('sawtooth', 400, 50, 0.9, 0.3); this.noise(300, 0.7, 0.9); }
    else if (k === 'move') this.tone('square', 520, 560, 0.05, 0.07);
    else if (k === 'ok' || k === 'fight') { this.tone('square', 520, 530, 0.08, 0.09); this.tone('square', 780, 790, 0.14, 0.09, 0.08); }
    else if (k === 'undo') { this.tone('triangle', 900, 300, 0.16, 0.2); this.tone('triangle', 1200, 400, 0.18, 0.2, 0.12); }
    else if (k === 'hop') { this.tone('sine', 210, 85, 0.11, 0.45); this.noise(700, 0.05, 0.25); }
    else if (k === 'swish') { this.noise(3200, 0.16, 0.5); this.tone('square', 392, 390, 0.45, 0.13, 0.05); this.tone('square', 494, 492, 0.45, 0.1, 0.05); }
    else if (k === 'pause') { this.tone('square', 1040, 1030, 0.07, 0.1); this.tone('square', 700, 690, 0.12, 0.1, 0.08); }
    else if (k === 'gaze') { this.tone('sine', 300, 980, 0.3, 0.2); this.tone('sine', 309, 1010, 0.3, 0.2); }
    else if (k === 'stone') { this.noise(500, 0.22, 1); this.tone('square', 180, 70, 0.16, 0.2); this.noise(2600, 0.08, 0.5); }
    else if (k === 'oracle') [880, 1109, 1319, 1661].forEach((f, i) => this.tone('sine', f, f * 1.01, 0.3, 0.12, i * 0.07));
    else if (k === 'slab') { this.noise(200, 0.3, 1.5); this.tone('sine', 110, 38, 0.28, 0.6); }
    else if (k === 'whack') { this.noise(800, 0.2, 0.7); this.tone('triangle', 420, 120, 0.16, 0.26); }
    else if (k === 'multi') [0, 1, 2, 3].forEach(i => this.tone('triangle', 520 + i * 150, 760 + i * 190, 0.08, 0.2, i * 0.05));
    else if (k === 'radar') [0, 1].forEach(i => this.tone('sine', 1480, 1480, 0.07, 0.2, i * 0.1));
    else if (k === 'crowd') { this.tone('square', 2100, 2300, 0.28, 0.06); this.noise(1100, 0.9, 0.5); this.noise(2200, 0.7, 0.25); }
    else if (k === 'vacuum') { this.tone('sawtooth', 70, 230, 0.2, 0.13); this.tone('sawtooth', 230, 236, 0.42, 0.11, 0.18); this.tone('sawtooth', 236, 80, 0.2, 0.09, 0.58); this.noise(1700, 0.75, 0.6); [0.24, 0.36, 0.47].forEach((w, i) => this.tone('sine', 420 + i * 90, 1300, 0.06, 0.16, w)); }
    else if (k === 'mama') { this.tone('sawtooth', 380, 640, 0.18, 0.24); this.tone('sawtooth', 640, 300, 0.6, 0.24, 0.16); this.tone('square', 960, 450, 0.55, 0.09, 0.16); this.noise(1200, 0.7, 0.8); }
    else if (k === 'flick') { this.tone('sine', 320, 1500, 0.08, 0.3); this.noise(2600, 0.05, 0.4); }
    else if (k === 'toss') { this.noise(1500, 0.14, 0.5); [520, 660, 820].forEach((f, i) => this.tone('triangle', f, f * 1.3, 0.09, 0.14, i * 0.05)); }
    else if (k === 'fly') { this.tone('triangle', 260, 1100, 0.34, 0.22); this.noise(1300, 0.35, 0.5); }
    else if (k === 'pillow') { this.noise(900, 0.16, 0.5); this.tone('sine', 190, 70, 0.14, 0.34, 0.1); this.noise(380, 0.16, 0.7, 0.1); }
    else if (k === 'sing') [[784, 0.11], [784, 0.11], [988, 0.11], [880, 0.11], [1175, 0.34]].reduce((at, [f, n]) => { this.tone('triangle', f * 0.94, f, n, 0.26, at); this.tone('square', f / 2, f / 2 * 1.02, n, 0.05, at); return at + n; }, 0);
    else if (k === 'kaiju') { this.tone('sawtooth', 130, 260, 0.22, 0.24); this.tone('sawtooth', 265, 62, 0.75, 0.26, 0.2); this.tone('square', 410, 95, 0.7, 0.07, 0.2); this.noise(300, 0.8, 0.7); this.tone('sawtooth', 1500, 1180, 0.7, 0.07, 0.25); this.tone('sine', 760, 620, 0.7, 0.14, 0.25); }
    else if (k === 'roar') { this.tone('sawtooth', 210, 75, 0.6, 0.26); this.tone('sawtooth', 318, 108, 0.55, 0.14); this.noise(420, 0.6, 0.9); }
    else if (k === 'taunt') [0, 1, 2].forEach(i => this.tone('sine', [988, 1319, 1760][i], [988, 1319, 1760][i], 0.12, 0.13, i * 0.07));
    else if (k === 'capsule') { this.noise(3000, 0.06, 0.5); [660, 880, 1320].forEach((f, i) => this.tone('triangle', f, f, 0.14, 0.18, i * 0.06)); }
    else if (k === 'fart') { for (let i = 0; i < 13; i++) this.tone('sawtooth', 128 - i * 4 + (i % 3) * 9, 62, 0.055, 0.3, i * 0.045); this.noise(240, 0.7, 0.9); }
    else if (k === 'sticker') { this.tone('sine', 700, 1400, 0.09, 0.2); [1320, 1760].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.14, 0.08 + i * 0.07)); }
    else if (k === 'boing') { this.tone('triangle', 260, 620, 0.1, 0.24); this.tone('sine', 620, 380, 0.1, 0.16, 0.08); }
    else if (k === 'gacha') { for (let i = 0; i < 6; i++) this.tone('square', 240 + i % 2 * 70, 200, 0.035, 0.12, i * 0.06); [784, 988, 1175, 1568].forEach((f, i) => this.tone('triangle', f, f, 0.16, 0.16, 0.4 + i * 0.07)); }
    else if (k === 'pop') { this.tone('sine', 380, 900, 0.07, 0.24); this.noise(2400, 0.04, 0.3); }
    else if (k === 'door') { this.noise(260, 0.3, 1.2); this.tone('square', 150, 55, 0.2, 0.22); this.noise(1600, 0.12, 0.5); }
    else if (k === 'blocks') [0, 1, 2, 3, 4, 5].forEach(i => { this.tone('triangle', 420 + i * 95, 360 + i * 95, 0.06, 0.28, i * 0.055); });
    else if (k === 'shh') { this.noise(5200, 0.55, 0.9); this.noise(7800, 0.5, 0.6); }
    else if (k === 'hush') { this.tone('sine', 660, 330, 0.16, 0.16); this.tone('sine', 440, 220, 0.2, 0.14, 0.12); }
    else if (k === 'mallet') { this.noise(1500, 0.08, 0.3); this.tone('triangle', 520, 260, 0.09, 0.3, 0.06); }
    else if (k === 'slam') { this.noise(220, 0.35, 1.4); this.tone('sine', 130, 42, 0.3, 0.6); this.tone('square', 1900, 1850, 0.04, 0.08, 0.14); }
    else if (k === 'glow') { [784, 1175, 1568].forEach((f, i) => this.tone('sine', f, f * 1.02, 0.16, 0.14, i * 0.05)); this.noise(3600, 0.16, 0.25); }
    else if (k === 'shrimp') { this.noise(1900, 0.12, 0.5); this.tone('triangle', 900, 260, 0.16, 0.24); this.tone('triangle', 320, 780, 0.12, 0.16, 0.14); }
    else if (k === 'taro') { for (let i = 0; i < 9; i++) this.tone('sine', 118 - i % 2 * 26, 62, 0.07, 0.4, i * 0.065); this.noise(260, 0.65, 0.9); }
    else if (k === 'cheer') { this.noise(1300, 0.6, 0.45); this.noise(2500, 0.45, 0.25); [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, 0.16, 0.16, i * 0.05)); }
    else if (k === 'audit') { [0, 1, 2, 3, 4].forEach(i => this.tone('square', 1500 + i % 3 * 170, 1480, 0.03, 0.1, i * 0.055)); this.tone('square', 1976, 1970, 0.14, 0.09, 0.3); }
    else if (k === 'tax') { this.noise(4200, 0.07, 0.5); [1319, 1760].forEach((f, i) => this.tone('sine', f, f, 0.22, 0.2, 0.03 + i * 0.07)); this.tone('sine', 500, 180, 0.2, 0.12, 0.02); }
    else if (k === 'whale') { this.tone('sine', 180, 420, 0.5, 0.34); this.tone('sine', 420, 230, 0.7, 0.34, 0.48); this.tone('sine', 363, 842, 0.5, 0.08); this.noise(420, 1, 0.5); }
    else if (k === 'splash') { this.noise(900, 0.42, 1.1); this.noise(2600, 0.28, 0.5); this.tone('sine', 130, 45, 0.3, 0.5); }
    else if (k === 'receipt') { for (let i = 0; i < 8; i++) this.tone('square', 1100, 900, 0.022, 0.1, i * 0.036); this.noise(3000, 0.3, 0.4); this.tone('triangle', 300, 900, 0.2, 0.2, 0.2); }
    else if (k === 'stamp') { this.noise(420, 0.12, 1); this.tone('sine', 200, 70, 0.14, 0.5); }
    else if (k === 'nope') this.tone('square', 160, 120, 0.12, 0.1);
  },
};
