// 市民團據點裡面：一樓大廳和迪斯伯特的房間、二樓、地下室；戰場是據點的木地板。照原作影片的樣子：木板地、石牆、火把，大廳中間一張長桌
import { buildRoom } from './room.js';
import { DOOR, GATE } from './camp.js';
import { IN, OUT } from './forest.js';
const lodge = tx => buildRoom(tx, { rooms: [[-7, 5, -4, 4], [5, 6, -1.5, .5], [6, 12, -4, 2.5]], skin: 'stone', floor: 'plank', seed: 11, music: 'camp', arena: 'planks', stairs: [[-4.6, -4, 'up', 1.6]], doors: [{ side: 's', at: -1, on: 4, w: 1.8, bare: true }, { side: 'n', at: 3.2, on: -4, w: 1.2 }],
  props: [['rug', -1, 3.0, 2.2, 1.5, [[92, 60, 40], [160, 120, 70]]], ['table', -1, .1, 4.2, 1.1, { c: 3, seats: 4 }], ['shelf', -1.9, -4, 1.8], ['shelf', .2, -4, 1.8], ['torch', -3.1], ['torch', 1.6], ['torch', 4.4], ['barrel', -6.4, -3.2], ['barrels', -5.9, 2.9], ['crates', 4.0, 2.9], ['rack', -6.1, -.7], ['banner', 0, 0],
    ['rug', 9, -.3, 3.6, 2.6, [[70, 84, 110], [170, 176, 190]]], ['round', 9.2, -.4, { q: 'tartan', c: 1, chairs: 2 }], ['bed', 11.2, -2.6, { q: 'blue' }], ['chest', 7.2, -4, 1.3], ['clock', 8.4, -4], ['window', 9.6, -4], ['painting', 7.2, -4, 0, .9], ['shelf', 11.0, 9e9, 1]].filter(p => p[0] !== 'banner' && !(p[2] > 9e8)),
  lights: [[-1, 1.9, .3, 9, 8, 0xffb468, true], [-3.1, 2.2, -3.2, 5, 6], [3, 2.2, -3.2, 5, 6], [9.2, 1.8, -.2, 6, 6, 0xffb468]] });
const loft = tx => buildRoom(tx, { rooms: [[-13, -6, -3.5, 2.5], [-6, -5, -1.0, .6], [-5, 4, -3.5, 2.5], [4, 5, -1.0, .6], [5, 12, -3.5, 2.5]], skin: 'plaster', floor: 'plank', seed: 12, music: 'camp', arena: 'planks', stairs: [[1.4, -3.5, 'down', 1.6]],
  props: [['rug', -9.4, .4, 3.4, 2.2, [[92, 108, 92], [150, 164, 140]]], ['bed', -12.0, -2.0, { q: 'blue' }], ['bed', -7.2, -2.0, { q: 'blue' }], ['window', -9.6, -3.5, 1.2, 1.05], ['curtain', -9.6, -3.5], ['chest', -11.0 + .3, -3.5, .9], ['painting', -8.4, -3.5, 1, .8], ['candle', -10.7, -3.24, .90], ['crate', -12.3, 1.6, .8],
    ['torch', -2.2, -3.5], ['torch', 3.4, -3.5], ['shelf', -4.0, -3.5, 1.6], ['window', -.6, -3.5], ['barrels', -4.2, 1.7], ['table', .2, 1.3, 2.2, .8, { c: 1 }], ['crates', 3.3, 1.8], ['rack', -1.0 - .2, 9e9],
    ['shelf', 6.2, -3.5, 1.8], ['crates', 11.2, 1.6], ['barrel', 5.6, 1.7], ['crate', 8.4, .2, 1.0], ['crate', 9.2, .55, .8], ['window', 10.4, -3.5, 1.4, .85], ['curtain', 10.4, -3.5], ['torch', 8.2, -3.5], ['rug', 8.6, -1.4, 3, 1.4, [[110, 60, 50], [170, 130, 80]]]].filter(p => !(p[2] > 9e8)),
  lights: [[-10.7, 1.6, -2.6, 5, 6, 0xffb468], [-1.6, 2.1, -2.6, 6, 7, 0xffa85a, true], [3.2, 2.1, -2.6, 4, 6], [8.2, 2.1, -2.6, 6, 7]] });
const cellar = tx => buildRoom(tx, { rooms: [[-6, 6, -3.5, 3.5]], skin: 'grey', floor: 'slate', seed: 13, arena: 'planks', cold: true, hush: .55, stairs: [[3.4, -3.5, 'up', 1.6]],
  props: [['torch', -3.6, -3.5], ['torch', 1.4, -3.5], ['barrels', -5.0, -2.6], ['barrel', -5.4, -1.6], ['crates', -1.6, -2.9], ['crate', -.4, -2.9, .8], ['crate', 5.2, 2.6, 1], ['crates', 5.2, -.4], ['barrel', -5.5, 2.6], ['crate', -4.7, 2.8, .8], ['rack', -2.9, -3.0 + 9e9], ['shelf', 5.1, -3.5, 1.4]].filter(p => !(p[2] > 9e8)), lights: [[-3.6, 2.1, -2.7, 6, 7, 0xffa050, true], [1.6, 2.1, -2.7, 6, 7, 0xffa050]] });
// 戰場：木地板、後面一排木箱和火把
const hold = tx => buildRoom(tx, { rooms: [[-10, 10, -4.6, 7]], skin: 'stone', floor: 'plank', H: 3.2, seed: 14, wild: true, props: [['torch', -6], ['torch', -2], ['torch', 2.2], ['torch', 6.4], ['crates', -7.6, -3.8], ['barrels', -4.2, -4.0], ['crate', -.4, -3.9, 1], ['barrel', .5, -3.9], ['rack', 4.3, -4.0], ['crates', 8.2, -3.6], ['table', -8.4, 1.2, 1.2, 2.4]], lights: [[-6, 2.4, -3.4, 7, 9], [2.2, 2.4, -3.2, 8, 10, 0xffa85a, true], [0, 3.4, 4, 8, 12, 0xffc890]] });

const near = (x, z, r) => h => Math.hypot(h.x - x, h.z - z) < r;
export const MAPS11 = {
  lodge: { build: lodge, title: '市民團　大廳', music: 'camp', exits: [{ to: 'camp', on: h => h.z > 3.62 && Math.abs(h.x + 1) < .9, at: [DOOR[0], DOOR[1] + 1.5], dir: 'down', back: [-1, 2.7], sound: 'lid' }, { to: 'loft', on: h => h.z < -3.72 && Math.abs(h.x + 4.6) < .7, at: [1.4, -2.5], dir: 'down', back: [-4.6, -2.8] }, { to: 'cellar', on: h => h.z < -3.72 && Math.abs(h.x - 3.2) < .5, at: [3.4, -2.5], dir: 'down', back: [3.2, -2.8] }] },
  loft: { build: loft, title: '二樓', music: 'camp', exits: [{ to: 'lodge', on: h => h.z < -3.22 && Math.abs(h.x - 1.4) < .7, at: [-4.6, -2.9], dir: 'down', back: [1.4, -2.4], quiet: true }] },
  cellar: { build: cellar, title: '地下室', exits: [{ to: 'lodge', on: h => h.z < -3.22 && Math.abs(h.x - 3.4) < .7, at: [3.2, -2.9], dir: 'down', back: [3.4, -2.4], quiet: true }] },
  planks: { build: hold, field: true },
};
