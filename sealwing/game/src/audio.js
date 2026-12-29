// 音樂和腳步聲。瀏覽器規定要先按過鍵或點過滑鼠才能出聲。
import music from '../assets/cave.ogg';
let ac, gain, buf, noiseBuf, on = true;
const bytes = u => { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
export async function startAudio() {
  if (ac) { ac.resume(); return; }
  ac = new AudioContext(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  buf = await ac.decodeAudioData(bytes(music));
  const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(gain); s.start();
  gain.gain.linearRampToValueAtTime(on ? .8 : 0, ac.currentTime + 1.5);
}
export function toggleMusic() { on = !on; if (gain) gain.gain.linearRampToValueAtTime(on ? .8 : 0, ac.currentTime + .4); return on; }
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
const SFX = {
  rattle() { for (let i = 0; i < 5; i++) { tone(i * .11, 170 - i * 9, 75, .09, .15 - i * .02); hiss(i * .11, 1400, 700, .05, .05, 2); } },
  lid() { hiss(0, 500, 1500, .22, .10, 5); tone(.05, 260, 420, .16, .035, 'sawtooth'); tone(.2, 120, 55, .18, .28); hiss(.2, 900, 300, .12, .14); },
  leap() { hiss(0, 400, 1800, .3, .12, 1.4); }, land() { tone(0, 105, 42, .22, .34, 'sine'); hiss(0, 700, 180, .16, .16, .7, 'lowpass'); },
  hit() { tone(0, 210, 60, .16, .3, 'square'); hiss(0, 2600, 500, .14, .26, .7); }, dash() { hiss(0, 700, 2600, .28, .14, 1.2); },
  slash() { hiss(0, 1800, 6800, .15, .2, 1.6); hiss(.03, 6500, 2400, .16, .1, 3); }, knife() { hiss(0, 3800, 8200, .11, .13, 3); },
  crack() { hiss(.02, 3400, 900, .07, .3, 1.2); tone(.02, 520, 190, .07, .13, 'square'); }, break() { for (let i = 0; i < 6; i++) hiss(i * .035 + i * i * .008, 3600 - i * 380, 800, .09, .26 - i * .03, 1.6); tone(0, 150, 38, .5, .36, 'sine'); },
  item() { [784, 988, 1175, 1568].forEach((f, i) => { tone(i * .09, f, f * .999, .5, .085, 'sine'); tone(i * .09, f * 2, f * 1.999, .22, .022, 'sine'); }); },
};
export const sfx = n => { if (live()) SFX[n](); };
export function blip() { if (live()) hiss(0, 2300 + Math.random() * 500, 1700, .022, .016, 3); }                  // 打字聲：像筆尖劃過紙
export const audioState = () => ({ state: ac?.state, dur: buf?.duration, vol: gain?.gain.value });
