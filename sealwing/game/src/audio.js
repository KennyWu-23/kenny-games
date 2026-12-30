// 音樂和腳步聲。瀏覽器規定要先按過鍵或點過滑鼠才能出聲。
import cave from '../assets/cave.ogg'; import night from '../assets/night.ogg'; import abbey from '../assets/abbey.ogg'; import madali from '../assets/madali.ogg'; import chapel from '../assets/chapel.ogg'; import yelin from '../assets/yelin.ogg'; import battle from '../assets/battle.ogg'; import win from '../assets/win.ogg'; import chant from '../assets/chant.ogg'; import grief from '../assets/grief.ogg'; import verse from '../assets/verse.ogg'; import omen from '../assets/omen.ogg'; import crumble from '../assets/crumble.ogg'; import wayout from '../assets/wayout.ogg'; import court from '../assets/court.ogg'; import forest from '../assets/forest.ogg'; import camp from '../assets/camp.ogg';
const TRACK = { cave: { src: cave, vol: .8, keep: true }, battle: { src: battle, vol: .62 }, win: { src: win, vol: .7, once: true }, chant: { src: chant, vol: .74 }, grief: { src: grief, vol: .74 }, verse: { src: verse, vol: .78 }, omen: { src: omen, vol: .62 }, crumble: { src: crumble, vol: .66 }, wayout: { src: wayout, vol: .66, keep: true }, court: { src: court, vol: .8 }, forest: { src: forest, vol: .66, keep: true }, camp: { src: camp, vol: .64, keep: true }, night: { src: night, vol: .66, keep: true }, abbey: { src: abbey, vol: .72, keep: true }, madali: { src: madali, vol: .60, keep: true }, chapel: { src: chapel, vol: .62, keep: true }, yelin: { src: yelin, vol: .66, keep: true } };      // keep：打完一場回來，從停下的地方接著放
let ac, gain, duck, quiet = false, noiseBuf, on = true, now = null, want = 'cave';
const bytes = u => { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
const load = k => TRACK[k].buf ||= ac.decodeAudioData(bytes(TRACK[k].src));
export function openAudio() {                                             // 只開聲音、不放音樂（設定集試聽音效用）
  if (ac) { ac.resume(); return; }
  ac = new AudioContext(); gain = ac.createGain(); gain.gain.value = on ? 1 : 0; duck = ac.createGain(); gain.connect(duck).connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export async function startAudio() {
  if (ac) { ac.resume(); return; }
  openAudio(); await play(want, 1.5); load('battle'); load('win');                     // 戰鬥曲先準備好，開打時才不會慢半拍
}
export function playMusic(k, fade = .5, fresh = false) { want = k; if (fresh) TRACK[k].at = 0; if (ac) k ? play(k, fade) : now && (now.g.gain.linearRampToValueAtTime(0, ac.currentTime + fade), now.s.stop(ac.currentTime + fade + .05), now = null); }      // k 給 null：停掉音樂；fresh：從頭放
async function play(k, fade) {                                          // 換曲：舊的淡出、新的淡入；有 keep 的會從上次停的地方接著放
  const T = TRACK[k], buf = await load(k); if (want !== k || now?.k === k) return; const t = ac.currentTime;
  if (now) { const o = now, O = TRACK[o.k]; if (O.keep) O.at = (o.from + t - o.t0) % o.s.buffer.duration; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + Math.min(fade, .45)); o.s.stop(t + .5); }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = !T.once; g.gain.setValueAtTime(k === 'cave' ? 0 : T.vol, t); if (k === 'cave') g.gain.linearRampToValueAtTime(T.vol, t + fade); s.connect(g).connect(gain); s.start(t, T.at || 0); now = { k, s, g, t0: t, from: T.at || 0 };
}
export const tune = () => want;                                             // 現在該放哪一首
export function hush(on, s = 1) { quiet = on; if (!ac) return; const t = ac.currentTime; duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(duck.gain.value, t); duck.gain.linearRampToValueAtTime(on ? 0 : 1, t + s); }      // 時間停住：音樂、腳步、打字聲全部收掉，一點聲音都沒有
export function toggleMusic() { on = !on; if (gain) gain.gain.linearRampToValueAtTime(on ? 1 : 0, ac.currentTime + .4); return on; }
export function step(vol = 1, wood = false) { // 踩在枯葉上：兩小段很輕的沙沙聲；踩在木板上：悶悶的一聲，偶爾吱一下
  if (!ac || ac.state !== 'running' || quiet) return;
  if (wood) { const f = 150 + Math.random() * 40; tone(0, f, f * .55, .09, .10 * vol, 'sine'); hiss(0, 620, 260, .05, .06 * vol, 1.6); if (Math.random() < .16) creak(.05 * vol); return; }
  for (const [t, f, v, l] of [[0, 900, .05, .07], [.035, 3200, .022, .09]]) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f * (.85 + Math.random() * .3); b.Q.value = .8;
    g.gain.setValueAtTime(v * vol, T); g.gain.exponentialRampToValueAtTime(.0004, T + l); s.connect(b).connect(g).connect(ac.destination); s.start(T, Math.random() * .1); s.stop(T + l);
  }
}
const live = () => ac && ac.state === 'running';
function tone(t, f0, f1, len, vol, type = 'triangle') { const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + len); g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + .006); g.gain.exponentialRampToValueAtTime(.0005, T + len); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + len + .02); }
function hiss(t, f0, f1, len, vol, q = 1, type = 'bandpass') { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, T); b.frequency.exponentialRampToValueAtTime(f1, T + len); g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + len * .15); g.gain.exponentialRampToValueAtTime(.0005, T + len); s.connect(b).connect(g).connect(ac.destination); s.start(T, Math.random() * .1); s.stop(T + len + .02); }
const creak = (v, t = 0) => { const f = 210 + Math.random() * 120; tone(t, f, f * 1.5, .16, v, 'sawtooth'); tone(t + .12, f * 1.4, f * .9, .13, v * .7, 'sawtooth'); };
export const SFX = {
  creak() { creak(.05); creak(.035, .34); }, snap() { hiss(0, 2600, 500, .12, .34, .9); tone(0, 330, 90, .12, .2, 'square'); hiss(.09, 1500, 300, .2, .16, 1); creak(.05, .16); for (let i = 0; i < 3; i++) hiss(.9 + i * .19, 900 - i * 180, 300, .07, .06 - i * .016, 2); }, gust() { hiss(0, 260, 620, 1.6, .10, 1.8); hiss(.7, 520, 240, 1.7, .08, 1.8); },
  aura() { tone(0, 220, 880, .9, .05, 'sine'); tone(0, 331, 1325, .9, .035, 'sine'); hiss(0, 900, 5200, .9, .08, 2.4); tone(.1, 58, 88, 1.1, .16, 'sine'); }, stop() { tone(0, 1760, 55, 1.25, .11, 'sine'); hiss(0, 5200, 120, 1.2, .16, 1.2); tone(1.0, 46, 40, .9, .2, 'sine'); }, back() { hiss(0, 140, 4200, 1.3, .13, 1.2); tone(0, 44, 330, 1.3, .08, 'sine'); },
  boom() { for (const [t, v] of [[0, 1], [.09, .7], [.26, .55]]) { hiss(t, 3200, 90, 1.5, .5 * v, .5, 'lowpass'); tone(t, 96, 26, 1.7, .5 * v, 'sine'); } hiss(.3, 700, 60, 5.6, .34, .5, 'lowpass'); tone(.4, 38, 27, 5.2, .26, 'sine'); for (let i = 0; i < 12; i++) hiss(.5 + i * .27 + Math.random() * .2, 1700 - i * 90, 400, .09, .13 - i * .009, 1.6); tone(1.2, 4180, 4160, 4.4, .011, 'sine'); },
  quake() { hiss(0, 150, 60, 2.2, .42, .6, 'lowpass'); tone(0, 44, 30, 2.1, .26, 'sine'); tone(.25, 57, 34, 1.5, .14, 'sine'); for (let i = 0; i < 9; i++) hiss(.35 + i * .2 + Math.random() * .12, 1500 + Math.random() * 900, 500, .06, .05 + Math.random() * .03, 2); }, tremor() { hiss(0, 120, 55, 1.5, .24, .6, 'lowpass'); tone(0, 40, 31, 1.4, .13, 'sine'); for (let i = 0; i < 4; i++) hiss(.4 + i * .25 + Math.random() * .1, 1800, 700, .05, .03, 2); },
  throb() { for (const [t, v] of [[0, 1], [.26, .7], [1.05, .75], [1.31, .5]]) { tone(t, 62, 34, .30, .34 * v, 'sine'); hiss(t, 160, 60, .16, .16 * v, .7, 'lowpass'); } tone(0, 3140, 3120, 2.0, .010, 'sine'); tone(.05, 2090, 2082, 1.7, .007, 'sine'); },
  wisp() { [1568, 2093, 2637, 3136, 2349].forEach((f, i) => { tone(i * .085, f, f * 1.003, .7, .035, 'sine'); tone(i * .085 + .02, f * 2, f * 2.002, .3, .010, 'sine'); }); }, away() { [3136, 2637, 2349, 1976, 1568].forEach((f, i) => tone(i * .07, f, f * 1.12, .4, .028, 'sine')); hiss(0, 2400, 7600, .7, .05, 2.4); }, fall() { tone(0, 120, 48, .16, .2, 'sine'); hiss(0, 800, 260, .14, .12); },
  unsheathe() { hiss(0, 2600, 7400, .34, .09, 5); [2217, 3322, 4435].forEach((f, i) => tone(.16 + i * .015, f, f * .998, 1.1, .026 - i * .006, 'sine')); }, smash() { tone(0, 120, 30, .9, .5, 'sine'); hiss(0, 4200, 160, .7, .5, .5, 'lowpass'); for (let i = 0; i < 7; i++) { hiss(i * .04 + i * i * .006, 3800 - i * 380, 700, .11, .3 - i * .03, 1.4); } for (let i = 0; i < 12; i++) hiss(.5 + i * .13 + Math.random() * .1, 1900 - i * 90, 500, .07, .11 - i * .008, 2); creak(.06, .22); },
  splash() { hiss(0, 900, 240, .9, .5, .6, 'lowpass'); hiss(.02, 3200, 900, .5, .3, .8); tone(0, 130, 42, .3, .3, 'sine'); for (let i = 0; i < 9; i++) hiss(.35 + i * .09 + Math.random() * .06, 2600 - i * 150, 900, .08, .07 - i * .006, 2.2); },
  rattle() { for (let i = 0; i < 5; i++) { tone(i * .11, 170 - i * 9, 75, .09, .15 - i * .02); hiss(i * .11, 1400, 700, .05, .05, 2); } },
  coin() { [1976, 2637].forEach((f, i) => tone(i * .07, f, f * .999, .24, .05, 'square')); }, lid() { hiss(0, 500, 1500, .22, .10, 5); tone(.05, 260, 420, .16, .035, 'sawtooth'); tone(.2, 120, 55, .18, .28); hiss(.2, 900, 300, .12, .14); },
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
export function blip() { if (live() && !quiet) hiss(0, 2300 + Math.random() * 500, 1700, .022, .016, 3); }                  // 打字聲：像筆尖劃過紙
export const audioState = () => ({ state: ac?.state, track: now?.k, dur: now?.s.buffer.duration, vol: gain?.gain.value });
