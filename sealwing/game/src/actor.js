// 像素小人：立在 3D 場景裡的紙片，永遠正對鏡頭，會被場景的光照到、也會投影。
import * as THREE from 'three';
import { pixTex, canvas } from './util.js'; import { rim, rimX, solid, tone } from './look.js'; import { SETTLE } from './tone.js'; import { FACET } from './facet.js'; import { contact, tread, figure, lay } from './shade.js'; import { FINE } from './crisp.js'; import { STEP } from './steps.js'; import { plane, CROWD, crowd, join, leave } from './depth.js'; import { BREATH, INHALE, breathe, METAL } from './life.js';
import { height } from './cave.js';
import { STEPS, REST, GAIT, RUN, STROLL, BW, BH, ACTS } from './data.js';
export { GAIT, RUN, STROLL };

export const APX = 102, MAN = 80 / APX;                            // 小人一個單位幾個像素：約 103 像素高，站起來約畫面高的 13%（跟原作一樣）、門的七成高。數字越大人越小；MAN：影子、對話框的高度、跪下多深都跟著縮（那些數字是照一單位 80 像素寫的）
export const FW = 96, FH = 152, FOOT = 8;                   // 一格的大小（最下面 FOOT 像素留給往鏡頭跨出來的腳）；圖的排法：列＝正面、朝左、背面、朝右，欄見 data.js 的 STEPS
export const den = img => img.den ||= (img.src || '').startsWith('data:image/webp') ? 2 : 1;      // 這張圖比座標細幾倍：assets/hd/ 的都是 2 倍（webp），舊的 1 倍
const share = new Map(); export const sheet = img => { let b = share.get(img); if (!b) { b = pixTex(img); b.magFilter = b.minFilter = THREE.LinearFilter; b.generateMipmaps = false; share.set(img, b); } return b; }; const texOf = img => { const t = sheet(img).clone(); t.version = 1; return t; };      // 同一張圖不管用在幾個人身上，顯示卡裡只放一份
const PLAIN = 8;                                                    // 走路圖裡兩腳剛好並在一起的那一格
const ROW = { down: 0, left: 1, up: 2, right: 3 };
const SH = new THREE.Matrix4(); let blobTex;
function blob(w) {
  if (!blobTex) { const [c, g] = canvas(96, 96), d = g.createImageData(96, 96); for (let i = 0; i < 9216; i++) { const x = (i % 96 - 47.5) / 48, y = ((i / 96 | 0) - 47.5) / 48, far = Math.max(0, 1 - Math.hypot(x, y)), near = Math.max(0, 1 - Math.hypot(x / .50, y / .42)); d.data.set([14, 10, 26, 255 * (1 - (1 - .40 * far * far * (3 - 2 * far)) * (1 - .74 * near * near * (3 - 2 * near)))], i * 4); } g.putImageData(d, 0, 0);      // 兩層：鞋底一小塊深的、外面一圈淡的
   blobTex = new THREE.CanvasTexture(c); blobTex.colorSpace = THREE.SRGBColorSpace; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .61).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.renderOrder = -1; return m;
}
// 一張立著的像素圖：fw×fh 一格，cols×rows 格。tie：每個人前後差一點點，兩個人剛好站在同一點時才不會一條一條交錯
let COUNT = 0;
export class Sprite {
  constructor(scene, img, fw, fh, x, z, pitch, sw, ground = height, px = APX) {
    this.ground = ground; this.fwd = 0; this.tie = COUNT++ % 12 * .004; sw *= MAN;                                                       // fwd：紙片往鏡頭挪多少，讓腳下留的那幾像素落在地面上、不會被地板吃掉
    const D = den(img), hd = D > 1, K = { value: D }; this.hd = hd; this.tex = texOf(img); this.cols = Math.round(img.width / fw / D); this.rows = Math.round(img.height / fh / D); this.tex.repeat.set(1 / this.cols, 1 / this.rows);
    const h = fh / px / Math.cos(pitch), g = hd && STEP.view && (fh === FH || fh === 176) ? plane(fw / px, h, (fh > 160 ? 5 : FOOT) / px / Math.cos(pitch)) : new THREE.PlaneGeometry(fw / px, h); g.translate(0, h / 2, 0);
    const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .72, .69);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: hd ? .04 : .5, transparent: hd, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: .07 })); this.flash = { value: 0 }; this.gone = { value: 0 }; this.prof = { value: new THREE.Vector3() }; this.sigh = { value: 0 }; this.metal = { value: STEP.metal && img.metal ? 1 : 0 }; this.pal = { value: [new THREE.Vector4(), new THREE.Vector4()] }; const card = { value: new THREE.Vector2(fw / px, h) }; const rows = { value: this.rows };
    this.mesh.material.onBeforeCompile = o => { o.uniforms.flash = this.flash; o.uniforms.gone = this.gone; o.uniforms.rows = rows; o.uniforms.rim = rim; o.uniforms.rimX = rimX; o.uniforms.solid = solid; o.uniforms.tone = tone; o.uniforms.prof = this.prof; o.uniforms.pal = this.pal; o.uniforms.sigh = this.sigh; o.uniforms.metal = this.metal; o.uniforms.base = { value: (fh > 160 ? 5 : FOOT) / px / Math.cos(pitch) }; o.uniforms.card = card; o.uniforms.den = K; o.uniforms.vCellK = { value: new THREE.Vector2(this.cols, this.rows) }; o.vertexShader = BREATH + 'varying vec2 vCell;\n' + o.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvCell = uv;').replace('#include <begin_vertex>', INHALE); o.fragmentShader = `uniform vec4 tone; vec2 bU, bC; float form = 0.; ${FACET}${SETTLE}${CROWD}${METAL}uniform float flash, gone, rows, rimX, solid, den; uniform vec3 rim; varying vec2 vCell; vec2 bump = vec2(0.);
uniform vec2 vCellK; ${FINE}vec4 pix(sampler2D t, vec2 uv) { vec4 c; if (den > 1.) c = ${STEP.crisp ? 'fine(t, uv)' : 'texture2D(t, uv)'}; else { vec2 s = vec2(textureSize(t, 0)), p = uv * s, i = floor(p + .5); p = i + clamp((p - i) / max(fwidth(p), vec2(1e-4)), -.5, .5); c = texture2D(t, p / s); c = vec4(c.rgb / max(c.a, .01), c.a); } return c; }
` + o.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
// 看四周有多少是身體，算出這一點的表面朝哪邊鼓（右、上）；只看自己這一格
float body(vec2 d) { d *= den; vec2 c = bC + d / vec2(textureSize(map, 0)) * vCellK; return c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1. ? 0. : textureLod(map, bU + d / vec2(textureSize(map, 0)), 0.).a; }      // textureLod：顯示卡才能真的跳過不用算的地方，texture2D 會兩邊都算
float lumA(vec2 d) { vec4 c = textureLod(map, vMapUv + d * den / vec2(textureSize(map, 0)), 0.); return dot(c.rgb / (den > 1. ? 1. : max(c.a, .01)), vec3(.3, .6, .1)) * step(.5, c.a); }
`).replace('#include <map_fragment>', `vec4 px = pix(map, vMapUv);
vec2 sx = vec2(sign(dFdx(vMapUv.x)), 1.); bU = facetUv(vMapUv, vec2(textureSize(map, 0))); bC = vCell + (bU - vMapUv) * vCellK; if (solid > 0. && px.a > .4) {      // 透明的地方不用算
  if (prof.x > 0.) { for (int i = 0; i < 14; i++) { float a = float(i) * .44880; vec2 d = vec2(cos(a), sin(a)); bump -= d * (body(d * 5.) * .7 + body(d * 10.) + body(d * 17.) * 1.1); } bump *= sx * .186; bump /= max(1., length(bump)); form = dot(bump, normalize(vec2(rimX, .9))); bump *= .5; }
  else { for (int i = 0; i < 10; i++) { float a = float(i) * .62832; vec2 d = vec2(cos(a), sin(a)); bump -= d * (body(d * 2.5) * .9 + body(d * 6.) + body(d * 13.) * 1.3); } bump *= sx * (den > 1. ? ${STEP.round ? '.17' : '.30'} : .30);
  float l = lumA(vec2(0.)); vec2 f = vec2(lumA(vec2(-1.5, 0.)) - lumA(vec2(1.5, 0.)), lumA(vec2(0., -1.5)) - lumA(vec2(0., 1.5))) * sx; bump += clamp(f, -.3, .3) * (den > 1. ? .12 : .55); bump /= max(1., length(bump)); }
  if (den < 2.) { float rimA = min(min(body(vec2(-1., 0.)), body(vec2(1., 0.))), min(body(vec2(0., 1.)), body(vec2(0., -1.)))); if (rimA < .6) { vec2 in2 = -bump * sx; vec2 uv2 = vMapUv + normalize(in2 + 1e-4) * 2. / vec2(textureSize(map, 0)); vec4 c2 = textureLod(map, uv2, 0.); if (c2.a > .6) px.rgb = mix(px.rgb, min(px.rgb, c2.rgb / c2.a * .82), solid); } }      // 邊緣的白邊換成裡面一點的顏色
}
diffuseColor *= px;`).replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
if (solid > 0.) normal = normalize(normal + vec3(bump * vec2(1.05, .7), 0.) * solid);`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= px.rgb;').replace('#include <opaque_fragment>', `vec3 lim = diffuseColor.rgb * (den > 1. ? .88 : 1.) + .001, lit = outgoingLight / lim; outgoingLight = mix(lim * (1. - exp(-outgoingLight / lim)), vec3(1.5), flash);
if (solid > 0.) {                                                       // 立體感：亮面暗面由 bump 算出來的鼓起決定；腳邊暗一點；朝光的邊有一道柔的光
  float q = dot(bump, normalize(vec2(rimX, .9))), d = smoothstep(-.62, .62, q); outgoingLight *= mix(vec3(1.), mix(den > 1. ? vec3(.60, .58, .71) : vec3(.40, .41, .58), den > 1. ? vec3(1.04, 1.01, .97) : vec3(1.26, 1.21, 1.12), d), prof.x > 0. ? 0. : solid);
  outgoingLight *= mix(1., mix(.66, 1., smoothstep(.04, .40, vCell.y)), solid); outgoingLight += rim * px.rgb * smoothstep(.45, .95, q) * .55 * solid; outgoingLight = mix(outgoingLight, outgoingLight / max(1., max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)) / (den > 1. ? .66 : .80)), solid * (1. - flash)); if (den > 1.) outgoingLight = max(vec3(0.), mix(vec3(dot(outgoingLight, vec3(.3, .59, .11))), outgoingLight, 1. + .11 * solid * (1. - flash)));      // 顏色飽一點，太陽下的臉才有血色
  if (den > 1. && ${STEP.tone}) outgoingLight = mix(outgoingLight, settle(outgoingLight, lit, px.rgb, tone), solid * (1. - flash)); if (prof.x > 0.) outgoingLight *= mix(vec3(1.), facet(form, vCell), solid * (1. - flash));      // 放在收亮部之後，四塊的差別才不會被壓平
  if (metal > 0.) outgoingLight = mix(outgoingLight, steel(outgoingLight, px.rgb, prof.x > 0. ? form : q, lit), solid * (1. - flash));
  if (den > 1.) outgoingLight *= mix(vec3(1.), vec3(.36, .35, .50), crowd(vCell) * solid * (1. - flash));
}
if (gone > 0.) { vec2 c = floor(vMapUv * vec2(textureSize(map, 0)) / 2.); float e = fract(vMapUv.y * rows) + (fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .16 - (gone * 1.12 - .06); if (e < 0.) discard; outgoingLight = mix(outgoingLight, vec3(1.7, 1.55, 2.2), smoothstep(.16, 0., e)); }
#include <opaque_fragment>`).replace('#include <fog_fragment>', hd && STEP.clear ? THREE.ShaderChunk.fog_fragment.replace('fogFactor );', 'fogFactor * .4 );') : '#include <fog_fragment>'); };                         // 站在強光裡也不會白成一片，看得到臉和衣服的顏色；flash：被打到時整個人變白。gone：從腳往上一點一點消失，邊緣發光（melt 用）。pix：像素邊緣剛好落在螢幕格子中間時混一點色，放大倍率不是整數也不會吃掉一排像素
    if (img.feet) { this.shoe = img.feet; this.sole = 0; } if (hd && STEP.crowd) { join(this); this.mesh.onBeforeRender = () => crowd(this, rimX.value); }
    this.mesh.onBeforeShadow = (r, o, c, sc) => { if (this.fwd) o.modelViewMatrix.multiplyMatrices(sc.matrixWorldInverse, SH.makeTranslation(0, .03 - this.fwd * Math.tan(pitch), -this.fwd).multiply(o.matrixWorld)); };      // 紙片為了露出腳往鏡頭挪了一點，投影時挪回去，影子才會從鞋底長出來
    this.mesh.castShadow = !this.shoe; this.mesh.receiveShadow = true; this.shadow = this.shoe ? contact() : blob(sw); if (this.shoe) this.shadow.add(this.cast = figure(this.tex, fw / px, fh / px, 10.5 / fh)); scene.add(this.mesh, this.shadow); this.scene = scene; this.x = x; this.z = z; this.hop = 0;
  }
  get tall() { return this.high; } set tall(v) { this.high = v * MAN; }       // 多高（對話框的尾巴、傷害數字用）
  // flat：怪物、坐躺跪和劇情動作不是站著的身形，立體感照自己的輪廓算，不套人的身體分塊
  cell(c, r) { this.row = r; if (this.hd && STEP.facet && !this.flat) this.cols <= 11 ? this.prof.value.set(.445, .41, .06) : this.prof.value.set(r % 2 ? r === 1 ? .41 : .59 : 0, .535, .10); if (this.shoe) { const n = this.cols === 50 ? 49 : this.cols; this.sole = (r * n + c % n) * 6; }; this.tex.offset.set(c / this.cols, 1 - (r + 1) / this.rows); }
  place() { const y = this.ground(this.x, this.z), k = 1 / (1 + this.hop * .5); this.mesh.position.set(this.x, y - .03 + this.hop - (this.sink || 0), this.z + this.fwd + this.tie); this.shadow.position.set(this.x, y + .035, this.z + .02); if (this.shoe) tread(this.shadow, this.shoe, this.sole, this.cols <= 11 || this.row % 2, this.mesh.scale.x < 0, this.hop), lay(this.cast, this, y); else this.shadow.scale.setScalar(k); }
  enter(map) { map.scene.add(this.mesh, this.shadow); this.ground = map.height; }                 // 換到另一張地圖
  melt(k) { this.gone.value = k; }                                                                 // 0＝完整、1＝全部不見
  show(on) { this.mesh.visible = this.shadow.visible = on; }
  quit() { leave(this); this.mesh.removeFromParent(); this.shadow.removeFromParent(); this.tex.dispose(); }      // 離開場景，不再回來
}
export class Actor extends Sprite {
  constructor(scene, img, x, z, pitch) { super(scene, img, FW, FH, x, z, pitch, .95); this.even = img.even; this.tall = 1.66; this.fwd = FOOT / APX / Math.sin(pitch); this.gait = GAIT.run; this.dir = 'down'; this.phase = 0; this.moving = this.posing = false; this.go = 1; this.breath = Math.random() * 2.6; this.rest = this.cols > REST ? REST : this.cols - 1; this.sync(0); }      // rest：吸氣那一格；白髮女子只會走，圖集沒有跑的那幾欄
  face(dx, dz) { if (Math.abs(dx) > Math.abs(dz) * 1.05) this.dir = dx > 0 ? 'right' : 'left'; else if (dz) this.dir = dz > 0 ? 'down' : 'up'; }
  kneel(on) { this.sink = on ? .40 * MAN : 0; this.sync(0); }              // 被打倒、撐不住跪下來：身體沉下去一截
  strike(on) { this.posing = on; if (on) this.cell(4, ROW[this.dir]); else this.sync(0); this.mesh.rotation.z = on ? (this.dir === 'left' ? .2 : this.dir === 'right' ? -.2 : 0) : 0; }   // 出手：跨一步、身體往前傾
  idle() { if (!this.frozen && !this.posing && this.hd && STEP.breath) { const t = performance.now() / 1000 + this.breath * 2; this.sigh.value = breathe(t, this.moving ? this.go : 0); if (!this.moving) this.cell(this.plain ? PLAIN : 0, ROW[this.dir]); return; } if (!this.frozen && !this.moving && !this.posing) this.cell(this.plain ? PLAIN : (performance.now() / 1000 + this.breath) % 2.6 > 1.5 ? this.rest : 0, ROW[this.dir]); }      // 站著：輕輕呼吸。plain：不擺招牌站姿、兩手放下（多倫在緊張或難過的場面不會抱胸）
  // 起步：從站直的樣子，在跑出去的前半步裡慢慢傾到跑步的角度（紙片反方向轉一點、拉高一點，再收掉）
  tilt() { if (this.posing) return; const k = this.moving && this.gait === GAIT.run ? 1 - this.go : 0, q = k * k; this.mesh.rotation.z = this.dir === 'left' ? -.15 * q : this.dir === 'right' ? .15 * q : 0; this.mesh.scale.y = !this.even && (this.dir === 'down' || this.dir === 'up') ? 1 + .06 * q : 1; }
  sync(dist) {
    this.go = this.moving ? Math.min(1, this.go + dist / .7) : 0; this.tilt();
    if (this.moving) this.phase = (this.phase + dist / this.gait.step) % 1; else this.phase = .1;      // 起步從腳在身體下面的那一格開始，不會一下子跨出去；腳步跟著走的距離動，不會在地上滑
    if (this.moving) this.cell(this.gait.at + (Math.floor(this.phase * STEPS) % STEPS), ROW[this.dir]), this.sigh.value *= .8; else this.idle(); this.place();
  }
}
// 不會走路的人：倒地、蹲著、教徒。一張圖一排格子，c 是第幾格
export class Still extends Sprite {
  constructor(scene, img, fw, c, x, z, pitch, { tall = 1, sw = 1.6, flip = false, ground, beast } = {}) { super(scene, img, fw, img.height / den(img), x, z, pitch, sw, ground); this.flat = true; if (beast || tall < 1.2) leave(this); if (beast) this.mesh.onBeforeRender = () => { }; this.tall = tall; this.fwd = FOOT / APX / Math.sin(pitch); this.mesh.scale.x = flip ? -1 : 1; this.mesh.castShadow = sw < 1.5; this.cell(c, 0); this.place(); }      // 躺著的（影子寬 1.5 以上）不要投影，不然影子會像站著的紙片、跑到身體外面
  at(x, z) { this.x = x; this.z = z; this.place(); return this; }
}
// 劇情的連續動作（tools/art/moves.py 產的圖）：一排 16 格，frame(n) 放第幾格。play(從, 到, 一秒幾格)＝播一次、loop＝一直循環到下一次 play；從大到小就是倒著播。at 的位置是格子中間、地面
export class Move extends Sprite {
  constructor(map, img, [w, h, g], pitch, { tall = 1.6, sw = .95 } = {}) { super(map.scene, img, w, h, 0, 0, pitch, sw, map.height); this.flat = true; leave(this); this.mesh.onBeforeRender = () => { }; this.tall = tall; this.sink = (g - FOOT) / APX / Math.cos(pitch); this.fwd = FOOT / APX / Math.sin(pitch); this.n = 0; this.run = null; this.frame(0); this.show(false); if (sw > 1.2) this.mesh.castShadow = false; }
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
  dispose() { leave(this); this.mesh.removeFromParent(); this.shadow.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); }
}
// 怪物：動作表在 data.js 的 ACTS
const POSES = ['idle', 'wind', 'strike', 'walk', 'hurt', 'fall'], busy = a => a === 'back' || a === 'hurt' || a === 'rise';
export class Beast extends Sprite {                         // wide：身體多寬（戰鬥時站多近）
  constructor(scene, img, x, z, pitch, { size = 1, tint = 0xffffff, ground = height, tall = size, wide = size } = {}) { super(scene, img, BW, BH, x, z, pitch, 1.5 * wide, ground); this.size = size; this.tall = tall; this.wide = wide; this.squash = 0; this.mesh.material.color.set(tint); this.flip = false; this.lag = Math.random() * 1.2; this.flat = true; leave(this); this.mesh.onBeforeRender = () => this.step(); this.play('idle', true); this.sync(); }
  pose(c) { this.play(POSES[c]); }                          // 每一格都可以叫，動作一樣就不會重頭播。出手後回到待命會先把收招播完；正在被打、收招的時候，待命和蓄力排在後面
  play(a, now = false) { if (now) { this.act = a; this.next = null; this.t0 = performance.now(); return this.step(); } if (a === this.act) { this.next = null; return; } if (this.act === 'strike' && a === 'idle') return this.play('back', true); if (busy(this.act) && (a === 'idle' || a === 'wind')) { this.next = a; return; } this.play(a, true); }
  end(a) { this.act = a; this.next = null; this.t0 = -1e6; this.step(); }                        // 直接停在這個動作的最後一格（已經倒在地上）
  step() { const [r, fps, a, b, then, again] = ACTS[this.act], n = Math.abs(b - a) + 1, k = Math.floor(((performance.now() - this.t0) / 1000 + (again ? this.lag : 0)) * fps); if (!again && then && k >= n) return this.play(this.next || then, true); this.cell(a + Math.sign(b - a) * (again ? k % n : Math.min(n - 1, k)), r); }
  // 單手拿武器的怪物圖有八排：第 7、8 排是面向左邊的待命、走動，武器留在同一隻手，不用翻面
  cell(c, r) { const own = this.flip && this.rows > 6 && r < 2; super.cell(c, own ? r + 6 : r); this.mesh.scale.x = Math.abs(this.mesh.scale.x) * (this.flip && !own ? -1 : 1); }
  sync() { this.place(); this.mesh.scale.set((1 + this.squash * .3) * this.size, (1 - this.squash * .35) * this.size, 1); this.step(); }
  dispose() { this.mesh.removeFromParent(); this.shadow.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); }
}
