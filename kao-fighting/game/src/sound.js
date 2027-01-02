// 音效：先用程式合成的簡單聲音，之後可以換成錄音（例如每個人自己的叫聲）。
// 名稱和出現的時機，設定集用
KAO.SOUNDS = [['swing', '揮拳踢腿'], ['hit', '打中'], ['hit', '重擊', true], ['guard', '擋住'], ['jump', '起跳'], ['fall', '倒地'], ['cast', '放絕招'], ['super', '放大絕招'], ['undo', '復原（juju）'], ['hop', '籃球彈一下（juju）'], ['swish', '進球哨音（juju）'], ['idea', '靈感燈泡（安妮）'], ['crowd', '人潮歡呼（安妮）'], ['shutter', '拍照（安妮）'], ['pause', '暫停（安妮）'], ['flood', '大水（安妮）'], ['flick', '彈鼻屎（小瓶子）'], ['toss', '丟青菜（小瓶子）'], ['fly', '超人起飛（小瓶子）'], ['sing', '唱歌（小瓶子）'], ['roar', '恐龍叫（小瓶子）'], ['kaiju', '大怪獸叫、噴光線（小瓶子）'], ['taunt', '加氣（小瓶子唱到高音）'], ['pillow', '枕頭（小瓶子）'], ['capsule', '扭蛋打開（小瓶子）'], ['fart', '放屁（小瓶子）'], ['ko', 'K.O.'], ['move', '選單移動'], ['ok', '決定'], ['nope', '氣不夠']];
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
    else if (k === 'idea') { this.tone('sine', 1180, 1190, 0.1, 0.16); this.tone('sine', 1570, 1580, 0.24, 0.16, 0.09); }
    else if (k === 'crowd') { this.tone('square', 2100, 2300, 0.28, 0.06); this.noise(1100, 0.9, 0.5); this.noise(2200, 0.7, 0.25); }
    else if (k === 'shutter') { this.noise(4200, 0.04, 0.6); this.tone('square', 1500, 1900, 0.05, 0.06, 0.07); this.tone('sine', 900, 2600, 0.2, 0.08, 0.1); }
    else if (k === 'pause') { this.tone('square', 1040, 1030, 0.07, 0.1); this.tone('square', 700, 690, 0.12, 0.1, 0.08); }
    else if (k === 'flood') { this.tone('sine', 700, 260, 0.35, 0.14); this.noise(600, 0.9, 0.7); this.noise(1400, 0.7, 0.3); }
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
    else if (k === 'nope') this.tone('square', 160, 120, 0.12, 0.1);
  },
};
