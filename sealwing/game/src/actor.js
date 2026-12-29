// 像素小人：立在 3D 場景裡的紙片，永遠正對鏡頭，會被場景的光照到、也會投影。
import * as THREE from 'three';
import { pixTex, canvas } from './util.js';
import { height } from './cave.js';

const APX = 40;                                             // 小人一個單位幾個像素：56 像素高＝1.4 單位，約畫面高的 16%（原作 15%）
export const FW = 48, FH = 72, WALK = 8;                 // 一格的大小、走路格數；圖的排法：列＝正面、朝左、背面、朝右；第 0 格站著
let blobTex;
function blob(w) {
  if (!blobTex) { const [c, g] = canvas(32, 32), r = g.createRadialGradient(16, 16, 2, 16, 16, 16); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.55, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); blobTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .61).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.renderOrder = 1; return m;
}
// 一張立著的像素圖：fw×fh 一格，cols×rows 格
class Sprite {
  constructor(scene, img, fw, fh, x, z, pitch, sw) {
    this.tex = pixTex(img); this.cols = Math.round(img.width / fw); this.rows = Math.round(img.height / fh); this.tex.repeat.set(1 / this.cols, 1 / this.rows);
    const h = fh / APX / Math.cos(pitch), g = new THREE.PlaneGeometry(fw / APX, h); g.translate(0, h / 2, 0);
    const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .72, .69);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: .5, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: .07 })); this.flash = { value: 0 };
    this.mesh.material.onBeforeCompile = o => { o.uniforms.flash = this.flash; o.fragmentShader = 'uniform float flash;\n' + o.fragmentShader.replace('#include <opaque_fragment>', `vec3 lim = diffuseColor.rgb * 1.0 + .001; outgoingLight = mix(lim * (1. - exp(-outgoingLight / lim)), vec3(1.5), flash);
#include <opaque_fragment>`); };                         // 站在強光裡也不會白成一片，看得到臉和衣服的顏色；flash：被打到時整個人變白
    this.mesh.castShadow = true; this.shadow = blob(sw); scene.add(this.mesh, this.shadow); this.scene = scene; this.x = x; this.z = z; this.hop = 0;
  }
  cell(c, r) { this.tex.offset.set(c / this.cols, 1 - (r + 1) / this.rows); }
  place() { const y = height(this.x, this.z), k = 1 / (1 + this.hop * .5); this.mesh.position.set(this.x, y - .03 + this.hop, this.z); this.shadow.position.set(this.x, y + .035, this.z + .02); this.shadow.scale.setScalar(k); }
  show(on) { this.mesh.visible = this.shadow.visible = on; }
}
export class Actor extends Sprite {
  constructor(scene, img, x, z, pitch) { super(scene, img, FW, FH, x, z, pitch, .95); this.tall = 1.78; this.dir = 'down'; this.phase = 0; this.moving = false; this.sync(0); }
  face(dx, dz) { if (Math.abs(dx) > Math.abs(dz) * 1.05) this.dir = dx > 0 ? 'right' : 'left'; else if (dz) this.dir = dz > 0 ? 'down' : 'up'; }
  strike(on) { if (on) this.cell(2, { down: 0, left: 1, up: 2, right: 3 }[this.dir]); else this.sync(0); this.mesh.rotation.z = on ? (this.dir === 'left' ? .2 : this.dir === 'right' ? -.2 : 0) : 0; }   // 出手：跨一步、身體往前傾
  sync(dist) {
    if (this.moving) this.phase = (this.phase + dist / 1.25) % 1; else this.phase = 0;           // 走 1.25 單位的距離＝一輪，腳不會滑
    this.cell(this.moving ? 1 + (Math.floor(this.phase * WALK) % WALK) : 0, { down: 0, left: 1, up: 2, right: 3 }[this.dir]); this.place();
  }
}
export class Beast extends Sprite {                         // 箱子裡的巴宜：第 0 格殼合著、第 1 格張開
  constructor(scene, img, x, z, pitch) { super(scene, img, img.width / 2, img.height, x, z, pitch, 1.5); this.tall = 1; this.squash = 0; this.pose(0); }
  pose(c) { this.cell(c, 0); }
  sync() { this.place(); this.mesh.scale.set(1 + this.squash * .3, 1 - this.squash * .35, 1); }
}
