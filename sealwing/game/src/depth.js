// 人物的透視和前後關係（兩倍細的人用）
import * as THREE from 'three';
const TALL = 1.224, SLOPE = Math.tan(.60);      // 站著的人在場景裡多高；鏡頭從上往下看的斜度

// 俯視的透視：圖是平視畫的，鏡頭卻從上往下看，離鏡頭近的頭和肩大一點、腳小一點，腿看起來短一點。w×h 紙片、foot 腳底離紙片下緣多高
export function plane(w, h, foot) {
  const g = new THREE.PlaneGeometry(w, h, 1, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + h / 2, t = (y - foot) / TALL; p.setX(i, p.getX(i) * (.965 + .070 * Math.max(0, Math.min(1.1, t)))); if (t > 0) p.setY(i, foot + TALL * t ** 1.09 - h / 2); }
  return g;
}

// 前面有人擋著：被擋的人靠近前面那人的地方暗一點，兩個人才有前後，不像兩張紙疊在一起
export const CROWD = `uniform vec4 pal[2]; uniform vec2 card;      // pal：前面那人在我這張紙片上的哪裡（x、腳的高度）、多深；card：紙片多大
float crowd(vec2 c) { vec2 q = (c - vec2(.5, 0.)) * card; float k = 0.; for (int i = 0; i < 2; i++) if (pal[i].z > 0.) { vec2 a = q - pal[i].xy; a.y -= clamp(a.y, .16, 1.02); k = max(k, pal[i].z * (1. - smoothstep(.14, .44, length(a)))); } return k; }
`;
const ALL = new Set();
export const join = s => ALL.add(s), leave = s => ALL.delete(s);
export function crowd(s, side) {      // 找出擋在我前面最近的兩個人。side：光從哪一邊來，暗的那邊多一點
  const U = s.pal.value; let n = 0; U[0].z = U[1].z = 0; if (!s.mesh.visible) return;
  for (const o of ALL) { if (o === s || !o.mesh.visible || o.mesh.parent !== s.mesh.parent || n > 1) continue; const dz = o.mesh.position.z - s.mesh.position.z, dx = (o.x - s.x) * Math.sign(s.mesh.scale.x || 1); if (dz < .02 || dz > 1.1 || Math.abs(dx) > .9) continue;
    U[n++].set(dx - side * .05, o.mesh.position.y - s.mesh.position.y - dz * SLOPE + .09, .95 * Math.min(1, dz / .12) * (1 - Math.max(0, dz - .55) / .55), 0); }
}
