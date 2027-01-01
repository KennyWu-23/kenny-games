// 像素小人：立在 3D 場景裡的紙片，永遠正對鏡頭，會被場景的光照到、也會投影。
import * as THREE from 'three';
import { pixTex, canvas } from './util.js';
import { height } from './cave.js';
import { STEPS, REST, GAIT, RUN, STROLL, BW, BH, ACTS } from './data.js';
export { GAIT, RUN, STROLL };

export const APX = 102, MAN = 80 / APX;                            // 小人一個單位幾個像素：約 103 像素高，站起來約畫面高的 13%（跟原作一樣）、門的七成高。數字越大人越小；MAN：影子、對話框的高度、跪下多深都跟著縮（那些數字是照一單位 80 像素寫的）
export const FW = 96, FH = 152, FOOT = 8;                   // 一格的大小（最下面 FOOT 像素留給往鏡頭跨出來的腳）；圖的排法：列＝正面、朝左、背面、朝右，欄見 data.js 的 STEPS
const PLAIN = 8;                                                    // 走路圖裡兩腳剛好並在一起的那一格
const ROW = { down: 0, left: 1, up: 2, right: 3 };
let blobTex;
function blob(w) {
  if (!blobTex) { const [c, g] = canvas(32, 32), r = g.createRadialGradient(16, 16, 2, 16, 16, 16); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.55, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); blobTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .61).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.renderOrder = 1; return m;
}
// 一張立著的像素圖：fw×fh 一格，cols×rows 格
export class Sprite {
  constructor(scene, img, fw, fh, x, z, pitch, sw, ground = height, px = APX) {
    this.ground = ground; this.fwd = 0; sw *= MAN;                                                       // fwd：紙片往鏡頭挪多少，讓腳下留的那幾像素落在地面上、不會被地板吃掉
    this.tex = pixTex(img); this.cols = Math.round(img.width / fw); this.rows = Math.round(img.height / fh); this.tex.repeat.set(1 / this.cols, 1 / this.rows); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.generateMipmaps = false;
    const h = fh / px / Math.cos(pitch), g = new THREE.PlaneGeometry(fw / px, h); g.translate(0, h / 2, 0);
    const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .72, .69);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: .5, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: .07 })); this.flash = { value: 0 }; this.gone = { value: 0 }; const rows = { value: this.rows };
    this.mesh.material.onBeforeCompile = o => { o.uniforms.flash = this.flash; o.uniforms.gone = this.gone; o.uniforms.rows = rows; o.fragmentShader = `uniform float flash, gone, rows;
vec4 pix(sampler2D t, vec2 uv) { vec2 s = vec2(textureSize(t, 0)), p = uv * s, i = floor(p + .5); p = i + clamp((p - i) / max(fwidth(p), vec2(1e-4)), -.5, .5); vec4 c = texture2D(t, p / s); return vec4(c.rgb / max(c.a, .01), c.a); }
` + o.fragmentShader.replace('#include <map_fragment>', 'vec4 px = pix(map, vMapUv); diffuseColor *= px;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= px.rgb;').replace('#include <opaque_fragment>', `vec3 lim = diffuseColor.rgb * 1.0 + .001; outgoingLight = mix(lim * (1. - exp(-outgoingLight / lim)), vec3(1.5), flash);
if (gone > 0.) { vec2 c = floor(vMapUv * vec2(textureSize(map, 0)) / 2.); float e = fract(vMapUv.y * rows) + (fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .16 - (gone * 1.12 - .06); if (e < 0.) discard; outgoingLight = mix(outgoingLight, vec3(1.7, 1.55, 2.2), smoothstep(.16, 0., e)); }
#include <opaque_fragment>`); };                         // 站在強光裡也不會白成一片，看得到臉和衣服的顏色；flash：被打到時整個人變白。gone：從腳往上一點一點消失，邊緣發光（melt 用）。pix：像素邊緣剛好落在螢幕格子中間時混一點色，放大倍率不是整數也不會吃掉一排像素
    this.mesh.castShadow = true; this.shadow = blob(sw); scene.add(this.mesh, this.shadow); this.scene = scene; this.x = x; this.z = z; this.hop = 0;
  }
  get tall() { return this.high; } set tall(v) { this.high = v * MAN; }       // 多高（對話框的尾巴、傷害數字用）
  cell(c, r) { this.tex.offset.set(c / this.cols, 1 - (r + 1) / this.rows); }
  place() { const y = this.ground(this.x, this.z), k = 1 / (1 + this.hop * .5); this.mesh.position.set(this.x, y - .03 + this.hop - (this.sink || 0), this.z + this.fwd); this.shadow.position.set(this.x, y + .035, this.z + .02); this.shadow.scale.setScalar(k); }
  enter(map) { map.scene.add(this.mesh, this.shadow); this.ground = map.height; }                 // 換到另一張地圖
  melt(k) { this.gone.value = k; }                                                                 // 0＝完整、1＝全部不見
  show(on) { this.mesh.visible = this.shadow.visible = on; }
}
export class Actor extends Sprite {
  constructor(scene, img, x, z, pitch) { super(scene, img, FW, FH, x, z, pitch, .95); this.tall = 1.66; this.fwd = FOOT / APX / Math.sin(pitch); this.gait = GAIT.run; this.dir = 'down'; this.phase = 0; this.moving = this.posing = false; this.go = 1; this.breath = Math.random() * 2.6; this.rest = this.cols > REST ? REST : this.cols - 1; this.sync(0); }      // rest：吸氣那一格；白髮女子只會走，圖集沒有跑的那幾欄
  face(dx, dz) { if (Math.abs(dx) > Math.abs(dz) * 1.05) this.dir = dx > 0 ? 'right' : 'left'; else if (dz) this.dir = dz > 0 ? 'down' : 'up'; }
  kneel(on) { this.sink = on ? .40 * MAN : 0; this.sync(0); }              // 被打倒、撐不住跪下來：身體沉下去一截
  strike(on) { this.posing = on; if (on) this.cell(4, ROW[this.dir]); else this.sync(0); this.mesh.rotation.z = on ? (this.dir === 'left' ? .2 : this.dir === 'right' ? -.2 : 0) : 0; }   // 出手：跨一步、身體往前傾
  idle() { if (!this.frozen && !this.moving && !this.posing) this.cell(this.plain ? PLAIN : (performance.now() / 1000 + this.breath) % 2.6 > 1.5 ? this.rest : 0, ROW[this.dir]); }      // 站著：輕輕呼吸。plain：不擺招牌站姿、兩手放下（多倫在緊張或難過的場面不會抱胸）
  // 起步：從站直的樣子，在跑出去的前半步裡慢慢傾到跑步的角度（紙片反方向轉一點、拉高一點，再收掉）
  tilt() { if (this.posing) return; const k = this.moving && this.gait === GAIT.run ? 1 - this.go : 0, q = k * k; this.mesh.rotation.z = this.dir === 'left' ? -.15 * q : this.dir === 'right' ? .15 * q : 0; this.mesh.scale.y = this.dir === 'down' || this.dir === 'up' ? 1 + .06 * q : 1; }
  sync(dist) {
    this.go = this.moving ? Math.min(1, this.go + dist / .7) : 0; this.tilt();
    if (this.moving) this.phase = (this.phase + dist / this.gait.step) % 1; else this.phase = .1;      // 起步從腳在身體下面的那一格開始，不會一下子跨出去；腳步跟著走的距離動，不會在地上滑
    if (this.moving) this.cell(this.gait.at + (Math.floor(this.phase * STEPS) % STEPS), ROW[this.dir]); else this.idle(); this.place();
  }
}
// 不會走路的人：倒地、蹲著、教徒。一張圖一排格子，c 是第幾格
export class Still extends Sprite {
  constructor(scene, img, fw, c, x, z, pitch, { tall = 1, sw = 1.6, flip = false, ground } = {}) { super(scene, img, fw, img.height, x, z, pitch, sw, ground); this.tall = tall; this.fwd = FOOT / APX / Math.sin(pitch); this.mesh.scale.x = flip ? -1 : 1; this.mesh.castShadow = sw < 1.5; this.cell(c, 0); this.place(); }      // 躺著的（影子寬 1.5 以上）不要投影，不然影子會像站著的紙片、跑到身體外面
  at(x, z) { this.x = x; this.z = z; this.place(); return this; }
}
// 劇情的連續動作（tools/art/moves.py 產的圖）：一排 16 格，frame(n) 放第幾格。play(從, 到, 一秒幾格)＝播一次、loop＝一直循環到下一次 play；從大到小就是倒著播。at 的位置是格子中間、地面
export class Move extends Sprite {
  constructor(map, img, [w, h, g], pitch, { tall = 1.6, sw = .95 } = {}) { super(map.scene, img, w, h, 0, 0, pitch, sw, map.height); this.tall = tall; this.sink = (g - FOOT) / APX / Math.cos(pitch); this.fwd = FOOT / APX / Math.sin(pitch); this.n = 0; this.run = null; this.frame(0); this.show(false); if (sw > 1.2) this.mesh.castShadow = false; }
  at(x, z) { this.x = x; this.z = z; this.place(); return this; }
  frame(n) { this.n = n; this.cell(n % 16, n >> 4); return this; }
  play(a, b, fps = 12) { this.frame(a); return new Promise(ok => { this.run?.ok(); this.run = { a, b, fps, t: 0, ok }; }); }
  loop(a, b, fps = 8) { this.run?.ok(); this.frame(a); this.run = { a, b, fps, t: 0, again: true, ok() {} }; return this; }
  tick(dt) { const r = this.run; if (r) { r.t += dt; const L = Math.abs(r.b - r.a) + 1, k = Math.floor(r.t * r.fps), s = r.b < r.a ? -1 : 1; this.frame(r.a + s * (r.again ? k % L : Math.min(L - 1, k))); if (!r.again && k >= L) { this.run = null; r.ok(); } } if (this.mesh.visible) this.place(); }
  who(dx, tall) { const o = this; return { get x() { return o.x + dx; }, get z() { return o.z; }, tall: tall * MAN, mesh: { get visible() { return o.mesh.visible; }, position: { get y() { return o.ground(o.x, o.z); } } } }; }       // 對話泡泡要指著圖裡的哪一個人
}
// 劇情裡拔劍的人：用戰鬥的圖（一格 192×176，一律面向左邊，flip＝面向右邊）。frame(n)＝擺第幾格、cut(哪一刀, 秒)＝揮一刀、待命時自己呼吸
export class Stance extends Sprite {
  constructor(map, img, pitch, x, z, { flip = false, f = 0 } = {}) { super(map.scene, img, 192, 176, x, z, pitch, 1.05, map.height); this.tall = 1.7; this.fwd = 5 / APX / Math.sin(pitch); this.mesh.scale.x = flip ? -1 : 1; this.t = Math.random(); this.frame(f); this.place(); }
  frame(n) { this.f = n; this.hold = n > 0; this.cell(n % 11, n / 11 | 0); return this; }
  idle() { this.hold = false; this.f = 0; return this; }
  at(x, z) { this.x = x; this.z = z; this.place(); return this; }
  tick(dt) { if (this.stop) return; if (!this.hold) { this.t += dt; const k = (this.t * 12.6 | 0) % 12; this.cell(k % 11, k / 11 | 0); } this.place(); }
  dispose() { this.mesh.removeFromParent(); this.shadow.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); }
}
// 怪物：動作表在 data.js 的 ACTS
const POSES = ['idle', 'wind', 'strike', 'walk', 'hurt', 'fall'], busy = a => a === 'back' || a === 'hurt' || a === 'rise';
export class Beast extends Sprite {                         // wide：身體多寬（戰鬥時站多近）
  constructor(scene, img, x, z, pitch, { size = 1, tint = 0xffffff, ground = height, tall = size, wide = size } = {}) { super(scene, img, BW, BH, x, z, pitch, 1.5 * wide, ground); this.size = size; this.tall = tall; this.wide = wide; this.squash = 0; this.mesh.material.color.set(tint); this.flip = false; this.lag = Math.random() * 1.2; this.play('idle', true); this.mesh.onBeforeRender = () => this.step(); this.sync(); }
  pose(c) { this.play(POSES[c]); }                          // 每一格都可以叫，動作一樣就不會重頭播。出手後回到待命會先把收招播完；正在被打、收招的時候，待命和蓄力排在後面
  play(a, now = false) { if (now) { this.act = a; this.next = null; this.t0 = performance.now(); return this.step(); } if (a === this.act) { this.next = null; return; } if (this.act === 'strike' && a === 'idle') return this.play('back', true); if (busy(this.act) && (a === 'idle' || a === 'wind')) { this.next = a; return; } this.play(a, true); }
  end(a) { this.act = a; this.next = null; this.t0 = -1e6; this.step(); }                        // 直接停在這個動作的最後一格（已經倒在地上）
  step() { const [r, fps, a, b, then, again] = ACTS[this.act], n = Math.abs(b - a) + 1, k = Math.floor(((performance.now() - this.t0) / 1000 + (again ? this.lag : 0)) * fps); if (!again && then && k >= n) return this.play(this.next || then, true); this.cell(a + Math.sign(b - a) * (again ? k % n : Math.min(n - 1, k)), r); }
  sync() { this.place(); this.mesh.scale.set((1 + this.squash * .3) * this.size * (this.flip ? -1 : 1), (1 - this.squash * .35) * this.size, 1); }
  dispose() { this.mesh.removeFromParent(); this.shadow.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); }
}
