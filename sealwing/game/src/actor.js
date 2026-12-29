// 像素小人：立在 3D 場景裡的紙片，永遠正對鏡頭，會被場景的光照到、也會投影。
import * as THREE from 'three';
import { pixTex, canvas } from './util.js';
import { height } from './cave.js';

const APX = 40;                                             // 小人一個單位幾個像素：56 像素高＝1.4 單位，約畫面高的 16%（原作 15%）
export const FW = 48, FH = 72, WALK = 8;                 // 一格的大小、走路格數；圖的排法：列＝正面、朝左、背面、朝右；第 0 格站著
let blobTex;
function blob() {
  if (!blobTex) { const [c, g] = canvas(32, 32), r = g.createRadialGradient(16, 16, 2, 16, 16, 16); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.55, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); blobTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.95, .58).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); m.renderOrder = 1; return m;
}
export class Actor {
  constructor(scene, img, x, z, pitch) {
    this.tex = pixTex(img); this.tex.repeat.set(FW / img.width, FH / img.height); this.cols = img.width / FW; this.rows = img.height / FH;
    const h = FH / APX / Math.cos(pitch), g = new THREE.PlaneGeometry(FW / APX, h); g.translate(0, h / 2, 0);
    const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, .72, .69);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: .5, roughness: 1, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: .07 }));
    this.mesh.material.onBeforeCompile = o => { o.fragmentShader = o.fragmentShader.replace('#include <opaque_fragment>', `vec3 lim = diffuseColor.rgb * 1.0 + .001; outgoingLight = lim * (1. - exp(-outgoingLight / lim));
#include <opaque_fragment>`); };                         // 站在強光裡也不會白成一片，看得到臉和衣服的顏色
    this.mesh.castShadow = true; this.mesh.receiveShadow = false; this.shadow = blob(); scene.add(this.mesh, this.shadow);
    this.x = x; this.z = z; this.dir = 'down'; this.phase = 0; this.moving = false; this.sync(0);
  }
  face(dx, dz) { if (Math.abs(dx) > Math.abs(dz) * 1.05) this.dir = dx > 0 ? 'right' : 'left'; else if (dz) this.dir = dz > 0 ? 'down' : 'up'; }
  sync(dist) {
    if (this.moving) this.phase = (this.phase + dist / 1.25) % 1; else this.phase = 0;           // 走 1.25 單位的距離＝一輪，腳不會滑
    const col = this.moving ? 1 + (Math.floor(this.phase * WALK) % WALK) : 0, row = { down: 0, left: 1, up: 2, right: 3 }[this.dir];
    this.tex.offset.set(col / this.cols, 1 - (row + 1) / this.rows);
    const y = height(this.x, this.z); this.mesh.position.set(this.x, y - .03, this.z); this.shadow.position.set(this.x, y + .035, this.z + .02);
  }
}
