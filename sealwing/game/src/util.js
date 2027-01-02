import * as THREE from 'three';
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// 平滑雜訊（0～1）
const TAB = new Float64Array(1 << 18).fill(-1), raw = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };      // 常用的格子點算過就記起來，畫地面時快很多
const hash = (x, y) => { if (x < -256 || x > 255 || y < -256 || y > 255) return raw(x, y); const k = (x + 256) * 512 + y + 256, v = TAB[k]; return v >= 0 ? v : TAB[k] = raw(x, y); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3 + 1, y * 4.3 + 9) * .15;
export const mottle = (x, z) => { const w = fbm(x * .7 + 3, z * .9 + 7) * 1.8 - .9; return noise(x * .46 + z * .32 + w, z * .62 - x * .26 + w); };      // 地面深淺：斜著取、再扭一下。直接用 noise 的話，暗的地方會是一塊一塊方的
// 點到多邊形邊緣的距離：裡面是正的，外面是負的
export function polyDist(poly, x, y) {
  let ins = false, d = 1e9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) ins = !ins;
    const vx = bx - ax, vy = by - ay, t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    const px = x - ax - vx * t, py = y - ay - vy * t, q = px * px + py * py; if (q < d) d = q;
  }
  d = Math.sqrt(d); return ins ? d : -d;
}
export function lineDist(line, x, y) {
  let d = 1e9;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], vx = bx - ax, vy = by - ay;
    const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    const px = x - ax - vx * t, py = y - ay - vy * t, q = px * px + py * py; if (q < d) d = q;
  }
  return Math.sqrt(d);
}
export const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// 像素風貼圖：放大不糊；縮小用 mipmap，免得遠處閃爍
export function pixTex(img, { repeat = false, aniso = 4 } = {}) {
  const t = new THREE.Texture(img);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = aniso;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true; return t;
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; }
