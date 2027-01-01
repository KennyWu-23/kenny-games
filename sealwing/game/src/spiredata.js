// 塔裡的場景（spire.js）和人、機關（spirefolk.js）都要用的座標
export const RITE = { altar: [0, -5.6], kneel: [-3.1, 3.1].flatMap(x => [-2.6, -1.0, .6, 2.2].map(z => [x, z])).concat([-4.9, 4.9].flatMap(x => [-1.8, -.2, 1.4].map(z => [x, z]))) };
export const WORD = 'GALADRIEL', PATH = [2, 1, 1, 2, 3, 3, 2, 1, 2], GRID = { x0: -3.25, z0: 3.15, w: 1.3, d: .9 };
export const tileAt = (x, z) => { const c = Math.floor((x - GRID.x0) / GRID.w), r = Math.floor((GRID.z0 - z) / GRID.d); return c < 0 || c > 4 || r < 0 || r > 8 ? null : [c, r]; }, tileXZ = (c, r) => [GRID.x0 + (c + .5) * GRID.w, GRID.z0 - (r + .5) * GRID.d];
export const DIRS = [['up', h => h.z < -3.96 && Math.abs(h.x) < .8, 'up', [0, -2.6]], ['down', h => h.z > 3.88 && Math.abs(h.x) < 1, 'down', [0, 2.6]], ['left', h => h.x < -4.45 && Math.abs(h.z) < .9, 'left', [-3.2, 0]], ['right', h => h.x > 4.45 && Math.abs(h.z) < .9, 'right', [3.2, 0]]];
