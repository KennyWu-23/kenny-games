// 音樂和腳步聲。瀏覽器規定要先按過鍵或點過滑鼠才能出聲。
import cave from '../assets/cave.ogg'; import battle from '../assets/battle.ogg'; import win from '../assets/win.ogg';
const TRACK = { cave: { src: cave, vol: .8 }, battle: { src: battle, vol: .62 }, win: { src: win, vol: .7, once: true } };
let ac, gain, noiseBuf, on = true, now = null, want = 'cave';
const bytes = u => { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
const load = k => TRACK[k].buf ||= ac.decodeAudioData(bytes(TRACK[k].src));
export function openAudio() {                                             // 只開聲音、不放音樂（設定集試聽音效用）
  if (ac) { ac.resume(); return; }
  ac = new AudioContext(); gain = ac.createGain(); gain.gain.value = on ? 1 : 0; gain.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export async function startAudio() {
  if (ac) { ac.resume(); return; }
  openAudio(); await play(want, 1.5); load('battle'); load('win');                     // 戰鬥曲先準備好，開打時才不會慢半拍
}
export function playMusic(k, fade = .5) { want = k; if (ac) play(k, fade); }
async function play(k, fade) {                                          // 換曲：舊的淡出、新的淡入；洞穴曲會從上次停的地方接著放
  const T = TRACK[k], buf = await load(k); if (want !== k || now?.k === k) return; const t = ac.currentTime;
  if (now) { const o = now, O = TRACK[o.k]; if (!O.once && o.k === 'cave') O.at = (o.from + t - o.t0) % o.s.buffer.duration; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + Math.min(fade, .45)); o.s.stop(t + .5); }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = !T.once; g.gain.setValueAtTime(k === 'cave' ? 0 : T.vol, t); if (k === 'cave') g.gain.linearRampToValueAtTime(T.vol, t + fade); s.connect(g).connect(gain); s.start(t, T.at || 0); now = { k, s, g, t0: t, from: T.at || 0 };
}
export function toggleMusic() { on = !on; if (gain) gain.gain.linearRampToValueAtTime(on ? 1 : 0, ac.currentTime + .4); return on; }
export function step(vol = 1) { // 踩在枯葉上：兩小段很輕的沙沙聲
  if (!ac || ac.state !== 'running') return;
  for (const [t, f, v, l] of [[0, 900, .05, .07], [.035, 3200, .022, .09]]) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f * (.85 + Math.random() * .3); b.Q.value = .8;
    g.gain.setValueAtTime(v * vol, T); g.gain.exponentialRampToValueAtTime(.0004, T + l); s.connect(b).connect(g).connect(ac.destination); s.start(T, Math.random() * .1); s.stop(T + l);
  }
}
const live = () => ac && ac.state === 'running';
function tone(t, f0, f1, len, vol, type = 'triangle') { const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + len); g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + .006); g.gain.exponentialRampToValueAtTime(.0005, T + len); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + len + .02); }
function hiss(t, f0, f1, len, vol, q = 1, type = 'bandpass') { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, T); b.frequency.exponentialRampToValueAtTime(f1, T + len); g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + len * .15); g.gain.exponentialRampToValueAtTime(.0005, T + len); s.connect(b).connect(g).connect(ac.destination); s.start(T, Math.random() * .1); s.stop(T + len + .02); }
export const SFX = {
  rattle() { for (let i = 0; i < 5; i++) { tone(i * .11, 170 - i * 9, 75, .09, .15 - i * .02); hiss(i * .11, 1400, 700, .05, .05, 2); } },
  lid() { hiss(0, 500, 1500, .22, .10, 5); tone(.05, 260, 420, .16, .035, 'sawtooth'); tone(.2, 120, 55, .18, .28); hiss(.2, 900, 300, .12, .14); },
  leap() { hiss(0, 400, 1800, .3, .12, 1.4); }, land() { tone(0, 105, 42, .22, .34, 'sine'); hiss(0, 700, 180, .16, .16, .7, 'lowpass'); },
  hit() { tone(0, 210, 60, .16, .3, 'square'); hiss(0, 2600, 500, .14, .26, .7); }, dash() { hiss(0, 700, 2600, .28, .14, 1.2); },
  slash() { hiss(0, 1800, 6800, .15, .2, 1.6); hiss(.03, 6500, 2400, .16, .1, 3); }, knife() { hiss(0, 3800, 8200, .11, .13, 3); },
  crack() { hiss(.02, 3400, 900, .07, .3, 1.2); tone(.02, 520, 190, .07, .13, 'square'); }, break() { for (let i = 0; i < 6; i++) hiss(i * .035 + i * i * .008, 3600 - i * 380, 800, .09, .26 - i * .03, 1.6); tone(0, 150, 38, .5, .36, 'sine'); },
  ready() { [1319, 1760].forEach((f, i) => tone(i * .06, f, f * .999, .16, .05, 'sine')); }, move() { tone(0, 900, 760, .035, .03, 'square'); }, ok() { tone(0, 880, 1320, .07, .045, 'square'); }, no() { tone(0, 220, 170, .12, .06, 'square'); },
  warn() { [0, .11].forEach(t => tone(t, 1480, 1400, .07, .05, 'square')); }, guard() { tone(0, 1900, 1200, .16, .07, 'square'); hiss(0, 5200, 2600, .1, .12, 4); }, heal() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(i * .06, f, f * 1.002, .4, .06, 'sine')); },
  steal() { hiss(0, 2600, 7000, .12, .14, 2); [1568, 2093, 2637].forEach((f, i) => tone(.08 + i * .05, f, f, .12, .045, 'square')); }, charge() { tone(0, 180, 900, .4, .08, 'sawtooth'); hiss(0, 600, 5000, .4, .1, 2); }, flee() { for (let i = 0; i < 5; i++) hiss(i * .09, 900, 500, .06, .12, 1); }, start() { hiss(0, 300, 6000, .45, .3, 1); tone(0, 90, 45, .5, .3, 'sine'); },
  item() { [784, 988, 1175, 1568].forEach((f, i) => { tone(i * .09, f, f * .999, .5, .085, 'sine'); tone(i * .09, f * 2, f * 1.999, .22, .022, 'sine'); }); },
};
export const sfx = n => { if (live()) SFX[n](); };
export function blip() { if (live()) hiss(0, 2300 + Math.random() * 500, 1700, .022, .016, 3); }                  // 打字聲：像筆尖劃過紙
export const audioState = () => ({ state: ac?.state, track: now?.k, dur: now?.s.buffer.duration, vol: gain?.gain.value });
