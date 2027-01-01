// 音效：先用程式合成的簡單聲音，之後可以換成錄音（例如每個人自己的叫聲）。
// 名稱和出現的時機，設定集用
KAO.SOUNDS = [['swing', '揮拳踢腿'], ['hit', '打中'], ['hit', '重擊', true], ['guard', '擋住'], ['jump', '起跳'], ['fall', '倒地'], ['cast', '放絕招'], ['super', '放大絕招'], ['undo', '復原（juju）'], ['hop', '籃球彈一下（juju）'], ['swish', '進球哨音（juju）'], ['ko', 'K.O.'], ['move', '選單移動'], ['ok', '決定'], ['nope', '氣不夠']];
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
    else if (k === 'nope') this.tone('square', 160, 120, 0.12, 0.1);
  },
};
