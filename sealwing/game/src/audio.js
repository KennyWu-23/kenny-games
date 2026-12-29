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
export function thump() { if (!ac || ac.state !== 'running') return; for (let i = 0; i < 4; i++) { const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + i * .13; o.type = 'triangle'; o.frequency.setValueAtTime(150 - i * 8, T); o.frequency.exponentialRampToValueAtTime(70, T + .09); g.gain.setValueAtTime(.16 - i * .03, T); g.gain.exponentialRampToValueAtTime(.001, T + .11); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + .12); } }
export const audioState = () => ({ state: ac?.state, dur: buf?.duration, vol: gain?.gain.value });
