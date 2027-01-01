// 封翼之詩：序章九段（巴宜的巢穴 → 洞穴外面 → 皇宮），接著是第一章（西倫森林……）。每一段演什麼寫在 scene1.js、scene2.js……的開頭。演出、對話、走動，碰到敵人就切到戰場打集氣條戰鬥（battle.js）。
import * as THREE from 'three';
import { Post } from './post.js';
import { buildCave, CHEST, START } from './cave.js';
import { buildHall, CHEST2 } from './hall.js'; import { buildBridge } from './bridge.js'; import { buildLair } from './lair.js'; import { buildDeep, CHEST3 } from './deep.js'; import { buildNest } from './nest.js'; import { buildStele } from './stele.js'; import { buildFork, CHEST4 } from './fork.js'; import { buildWarren } from './warren.js'; import { buildMeadow } from './meadow.js'; import { buildStudy, SEAT } from './study.js'; import { buildForest, buildGrove, CHESTS } from './forest.js'; import { buildCamp } from './camp.js'; import { seen } from './land.js'; import { openMenu, menuKey } from './menu.js'; import { asking, askKey, ask, shop } from './ask.js';
import { Actor, Beast, Still, Move, GAIT, RUN, STROLL } from './actor.js';
import { buildArena } from './arena.js';
import { makeBattle, Fighter } from './battle.js'; import { newParty, FOES } from './data.js';
import { directorTick, view, viewTick, handOver, toast, fade, wait, tween, shake, until } from './director.js';
import { advance, dialogTick, talking, stage } from './dialog.js';
import { fxTick, fxCount, burst } from './fx.js';
import { scene24 } from './scene24.js'; import { scene25 } from './scene25.js'; import { MAPS24 } from './outer.js'; import { MAPS15 } from './abbey.js'; import { MAPS16 } from './town.js'; import { MAPS17 } from './road.js'; import { scene16 } from './scene16.js'; import { scene17 } from './scene17.js'; import { scene18 } from './scene18.js'; import { scene19 } from './scene19.js'; import { scene20 } from './scene20.js'; import { MAPS20 } from './city.js'; import { MAPS21 } from './palace.js'; import { MAPS23 } from './under.js'; import { scene21 } from './scene21.js'; import { scene22 } from './scene22.js'; import { scene23 } from './scene23.js'; import { scene1 } from './scene1.js'; import { scene2 } from './scene2.js'; import { scene3 } from './scene3.js'; import { scene4 } from './scene4.js'; import { scene5 } from './scene5.js'; import { scene6 } from './scene6.js'; import { scene7 } from './scene7.js'; import { scene8 } from './scene8.js'; import { scene9 } from './scene9.js'; import { scene10 } from './scene10.js'; import { scene11 } from './scene11.js'; import { scene12 } from './scene12.js'; import { scene13 } from './scene13.js'; import { makeWorld } from './world.js'; import { MAPS11 } from './hold.js'; import { scene14 } from './scene14.js'; import { scene15 } from './scene15.js'; import { MAPS14 } from './brink.js';
import pose from '../assets/pose.png'; import spirit from '../assets/spirit.png'; import begg from '../assets/begg.png'; import beggB from '../assets/begg_b.png'; import { MAPS26 } from './capital.js'; import { scene26 } from './scene26.js'; import { scene31 } from './scene31.js'; import { scene32 } from './scene32.js'; import { scene33 } from './scene33.js'; import { MAPS33 } from './moor.js'; import { scene27 } from './scene27.js'; import { MAPS28 } from './sebis.js'; import { scene28 } from './scene28.js'; import { scene29 } from './scene29.js'; import { MAPS30 } from './peak.js'; import { scene30 } from './scene30.js'; import mguard from '../assets/mguard.png';
import { loadImage, pixTex, clamp, canvas } from './util.js';
import { startAudio, toggleMusic, step, sfx, audioState, playMusic, tune } from './audio.js';
import wall from '../assets/wall.png'; import floor from '../assets/floor.png'; import sand from '../assets/sand.png'; import web from '../assets/web.png';
import grass from '../assets/grass.png'; import cliff from '../assets/cliff.png'; import treea from '../assets/treea.png'; import angel from '../assets/angel.png'; import { setStatue } from './room.js'; import signv from '../assets/signv.png'; import signy from '../assets/signy.png'; import signe from '../assets/signe.png'; import signo from '../assets/signo.png'; import signw from '../assets/signw.png'; import sakura from '../assets/sakura.png'; import treeb from '../assets/treeb.png'; import bush from '../assets/bush.png'; import shrub from '../assets/shrub.png'; import flower from '../assets/flower.png'; import weed from '../assets/weed.png'; import boulder from '../assets/boulder.png';
import marble from '../assets/marble.png'; import plaster from '../assets/plaster.png'; import green from '../assets/green.png'; import wood from '../assets/wood.png'; import shelf from '../assets/shelf.png'; import banner from '../assets/banner.png'; import vase from '../assets/vase.png'; import books from '../assets/books.png'; import openbook from '../assets/openbook.png'; import quill from '../assets/quill.png'; import scroll from '../assets/scroll.png'; import globe from '../assets/globe.png';
import mcap from '../assets/mcap.png'; import mbird from '../assets/mbird.png'; import mworm from '../assets/mworm.png'; import mbeet from '../assets/mbeet.png'; import fir from '../assets/fir.png'; import bare from '../assets/bare.png'; import posy from '../assets/posy.png'; import berry from '../assets/berry.png'; import blade from '../assets/blade.png'; import stump from '../assets/stump.png'; import log from '../assets/log.png'; import toad from '../assets/toad.png'; import barrel from '../assets/barrel.png'; import barrels from '../assets/barrels.png'; import crate from '../assets/crate.png'; import crates from '../assets/crates.png'; import logs from '../assets/logs.png'; import rack from '../assets/rack.png'; import sign from '../assets/sign.png'; import board from '../assets/board.png'; import plank from '../assets/plank.png'; import block from '../assets/block.png'; import canopy from '../assets/canopy.png';
import mushroom from '../assets/mushroom.png'; import fern from '../assets/fern.png'; import bones from '../assets/bones.png'; import rock from '../assets/rock.png';
import doulun from '../assets/doulun.png'; import patia from '../assets/patia.png'; import jis from '../assets/jis.png'; import ian from '../assets/ian.png'; import alus from '../assets/alus.png'; import knight from '../assets/knight.png'; import clamPic from '../assets/clam.png'; import down_ from '../assets/down.png'; import cult from '../assets/cult.png'; import ache from '../assets/ache.png'; import lady from '../assets/lady.png'; import slipM from '../assets/slip.png'; import shieldM from '../assets/shield.png'; import handA from '../assets/hand_a.png'; import handB from '../assets/hand_b.png'; import pointM from '../assets/point.png'; import alusSlash from '../assets/alus_slash.png'; import court from '../assets/court.png'; import doulunB from '../assets/doulun_b.png'; import patiaB from '../assets/patia_b.png'; import alusB from '../assets/alus_b.png'; import knightB from '../assets/knight_b.png'; import claire from '../assets/claire.png'; import jel from '../assets/jel.png'; import claireB from '../assets/claire_b.png'; import jelB from '../assets/jel_b.png';
import beast from '../assets/beast.png'; import shield from '../assets/shield2.png'; import glim from '../assets/glim.png'; import candela from '../assets/candela.png'; import armour from '../assets/armour.png'; import throne from '../assets/throne.png'; import fountain from '../assets/fountain.png';
import mil from '../assets/mil.png'; import mil2 from '../assets/mil2.png'; import mil3 from '../assets/mil3.png'; import des from '../assets/des.png'; import bk from '../assets/bk.png'; import kris from '../assets/kris.png'; import milB from '../assets/mil_b.png'; import mil2B from '../assets/mil2_b.png'; import mil3B from '../assets/mil3_b.png'; import desB from '../assets/des_b.png'; import bkB from '../assets/bk_b.png'; import krisB from '../assets/kris_b.png'; import folk from '../assets/folk.png';
import ratty from '../assets/ratty.png'; import mshrimp from '../assets/mshrimp.png'; import mleaf from '../assets/mleaf.png'; import mmoth from '../assets/mmoth.png'; import mmant from '../assets/mmant.png'; import mgob from '../assets/mgob.png'; import mrab from '../assets/mrab.png'; import mbrute from '../assets/mbrute.png'; import mgarg from '../assets/mgarg.png'; import mrat from '../assets/mrat.png'; import mwitch from '../assets/mwitch.png'; import mfairy from '../assets/mfairy.png'; import msala from '../assets/msala.png'; import wagon from '../assets/wagon.png'; import coach from '../assets/coach.png'; import crystal from '../assets/crystal.png'; import inn_ from '../assets/inn_.png'; import moon from '../assets/moon.png'; import stele2 from '../assets/stele2.png'; import potion from '../assets/potion.png'; import orb from '../assets/orb.png'; import hay from '../assets/hay.png'; import venn from '../assets/venn.png'; import kal from '../assets/kal.png';

const $ = s => document.querySelector(s), PITCH = .60, DIST = 17.5, FOV = 25;
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 色調和 gamma 在 post.js 做
const cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 2, 70), keys = new Set();
let post, map, BT, hero, mate, tail = [], t = 0, mt = 0, last = 0, fx = true, stepAcc = 0; const trail = [];
const g = { mode: 'title', opened: false, exit: false, leave: null, keep: null, spots: [], party: newParty(), roam: [], calm: 0, rest: 0 };   // mode：title 標題、cut 演出中、play 玩家在走、menu 開著狀態畫面、battle 戰鬥、end 這段結束；roam：地圖上遊走的敵人；calm：逃跑後幾秒內碰到敵人不會開打；spots：按 Z 可以調查的地方；leave：走到哪裡算離開；keep：不能走出去的範圍

function resize() {
  document.documentElement.style.setProperty('--k', Math.min(1.25, Math.max(.6, Math.min(innerWidth / 1500, innerHeight / 860))).toFixed(3));   // 對話框和文字的縮放
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 1440 / h, 2); renderer.setPixelRatio(Math.max(r, .75)); renderer.setSize(w, h, false);
  const s = renderer.getDrawingBufferSize(new THREE.Vector2()); cam.aspect = w / h; cam.updateProjectionMatrix(); if (post) post.size(s.x, s.y); else post = new Post(renderer, s.x, s.y);
}
// 走一步。只按一個方向卻被擋住時：斜的邊順著滑過去；差不到一步就能過去的缺口（橋頭、石頭旁邊）自動往那邊讓
function dodge(a, dx, dz) {
  const walkable = open(a), s = Math.abs(dx || dz), at = (f, side) => dx ? [a.x + dx * f, a.z + side] : [a.x + side, a.z + dz * f];
  for (const k of [.6, -.6]) { const q = at(.8, k * s); if (walkable(...q)) { [a.x, a.z] = q; return; } }
  for (let o = .1; o < 1; o += .1) for (const k of [o, -o]) { const q = at(0, Math.sign(k) * s); if (walkable(...q) && walkable(...at(2, k))) { [a.x, a.z] = q; return; } }
}
const open = a => (x, z) => map.walkable(x, z) && !g.solid(map, x, z, a);
const tryMove = (a, dx, dz) => { const ox = a.x, oz = a.z; const walkable = open(a); if (walkable(a.x + dx, a.z + dz)) { a.x += dx; a.z += dz; } else if (dx && walkable(a.x + dx, a.z)) a.x += dx; else if (dz && walkable(a.x, a.z + dz)) a.z += dz; else if (!dx !== !dz) dodge(a, dx, dz); return Math.hypot(a.x - ox, a.z - oz); };
const K = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ShiftLeft: 'slow', ShiftRight: 'slow' };
const hint = html => { $('#hint').innerHTML = html || ''; $('#hint').classList.toggle('on', !!html); };

const crew = () => mate ? [mate, ...tail] : [], halt = g.halt = () => { for (const a of [hero, ...crew()]) { a.moving = false; a.sync(0); } };      // 跟在主角後面的人（可以好幾個）；halt：大家站住
g.play = (h, m, tip, o) => { hero = h; [mate, ...tail] = [m].flat().filter(Boolean); tail.forEach((a, i) => { const p = i ? tail[i - 1] : mate; a.crumbs = [{ x: a.x, z: a.z }, { x: p.x, z: p.z }]; }); if (o) { g.leave = o.leave; g.keep = o.keep; } keys.clear(); keysHeld(); trail.length = 0; if (mate) trail.push({ x: mate.x, z: mate.z }); trail.push({ x: h.x, z: h.z }); g.exit = false; handOver(h); g.mode = 'play'; g.rest = 2.5; hint(tip); };
g.resume = () => { g.mode = 'play'; if (g.tipNow) hint(g.tipNow()); keysHeld(); g.rest = Math.max(g.rest, .8); handOver(hero); }; g.mateNow = () => mate; g.crew = crew; g.WALK = GAIT.walk; g.RUN = GAIT.run; g.alarm = alarm; g.mapNow = () => map;
g.snap = () => { view.x = view.tx; view.z = view.tz; view.vx = view.vz = view.ox = view.oz = 0; };
// 換地圖：人物、跟著主角的燈一起搬過去，沒打的敵人清掉
g.enter = m => { map = m; for (const a of g.cast) { a.enter(m); a.trip = (a.trip || 0) + 1; } g.clam.enter(m); m.scene.add(heroLight); for (const b of g.roam.splice(0)) b.dispose(); g.leave = g.keep = g.onPlay = null; };
g.title = text => { const e = $('#area'); e.textContent = text; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 3600); };
// 開打：閃一下切到戰場。打輸了就把東西還原、HP 補滿，再來一次。回來時畫面是黑的，由呼叫的人決定怎麼亮起來
g.fight = async o => {
  const back = tune() || 'cave'; g.mode = 'cut'; hint(''); sfx('start'); const song = o.music || 'battle'; playMusic(song, .25); $('#zap').className = 'on'; await wait(.34); await fade(1, .22); o = { place: map.arena, ...o }; const save = JSON.stringify(g.party); let r;
  for (; ;) { g.mode = 'battle'; r = await BT.run(o); g.mode = 'cut'; if (r !== 'lose' || o.fate) break; const p = JSON.parse(save); g.party.money = p.money; Object.assign(g.party.bag, p.bag); p.list.forEach((d, i) => Object.assign(g.party.list[i], d, { hp: d.hpMax })); playMusic(song, .2); o = { ...o, intro: o.retry, who: undefined }; }
  $('#zap').className = ''; playMusic(back, .8); return r;
};
g.spawn = (x, z, tint, size, foes, leash = 0) => { const b = new Beast(map.scene, g.clamImg, x, z, PITCH, { size, tint, ground: map.height }); return stray(b, foes, leash); };
// 森林的怪物：地圖上看到的是這一群的第一隻。leash：最多追到離家多遠
g.prowl = (x, z, foes, leash = 5) => { const k = FOES[foes[0]]; return stray(new Beast(map.scene, g.pics[k.pic], x, z, PITCH, { ...k, ground: map.height }), foes, leash, k.walk ? 'walk' : k.crawl ? k.atk[1] > 15 ? 'charge' : 'crawl' : 'hop'); };
const stray = (b, foes, leash, kind = 'hop') => { Object.assign(b, { home: b.x, home2: b.z, foes, leash, kind, t: Math.random() * 3, way: Math.random() > .5 ? 1 : -1, st: 'idle', n: 0 }); g.roam.push(b); return b; };
async function encounter(b) {
  halt(); const r = await g.fight({ foes: b.foes }); if (r === 'win') { b.dispose(); g.roam.splice(g.roam.indexOf(b), 1); } else g.calm = 3.2;
  fade(0, .5); g.play(hero, crew());
}
// 頭上冒出驚嘆號：被盯上了
function alarm(b) { sfx('warn'); const [c, q] = canvas(7, 14); q.fillStyle = '#2a0d08'; q.fillRect(0, 0, 7, 14); q.fillStyle = '#ffd23c'; q.fillRect(2, 1, 3, 7); q.fillRect(2, 10, 3, 3); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: pixTex(c), depthTest: false, transparent: true })); m.scale.set(.26, .52, 1); map.air.add(m); tween(.7, k => { m.position.set(b.x, b.mesh.position.y + b.tall + .45 + .16 * Math.min(1, k * 6), b.z); if (k >= 1) m.removeFromParent(); }); }
const free = (b, vx, vz, s) => { if (map.walkable(b.x + vx * s, b.z + vz * s) && Math.abs(map.height(b.x + vx * s, b.z + vz * s) - map.height(b.x, b.z)) < .3) { b.x += vx * s; b.z += vz * s; return true; } return false; };
// 貼著地面爬的：毛蟲慢慢跟過來；白天牛先站住瞄準，再筆直衝過來，往旁邊閃就躲得掉，衝完要喘一口氣
function crawlTick(b, dt, dx, dz, d, near) {
  b.squash = Math.max(0, b.squash - dt * 3); b.hop = 0; const ease = (vx, vz, s, pose) => { const ok = free(b, vx, vz, s * dt); if (Math.abs(vx) > .1) b.flip = vx < 0; b.pose(pose); return ok; }, step = 3;
  if (b.kind === 'crawl' || b.kind === 'walk') { if (near && d < 3.4) return ease(dx / d, dz / d, b.kind === 'walk' ? 1.7 : 2.1, 3); return stroll(b, ease, .55, step); }
  b.n -= dt; if (b.st === 'idle') { if (near && d < 5.2 && Math.abs(map.height(hero.x, hero.z) - map.height(b.x, b.z)) < .5) { b.st = 'aim'; b.n = .8; b.flip = dx < 0; alarm(b); } else stroll(b, ease, .5, step); }
  else if (b.st === 'aim') { b.pose(1); b.squash = .3 + .2 * Math.sin(b.t * 34); if (b.n < .22 && !b.dir) b.dir = [dx / d, dz / d]; if (b.n <= 0) { b.st = 'rush'; b.n = .85; b.dir ||= [dx / d, dz / d]; b.flip = b.dir[0] < 0; sfx('dash'); } }
  else if (b.st === 'rush') { b.pose(2); if (!ease(...b.dir, 8.4, 2) || b.n <= 0) { b.st = 'rest'; b.n = 1.5; b.dir = null; sfx('land'); } else if ((b.puff = (b.puff || 0) + dt) > .07) { b.puff = 0; burst(map.air, b.x, b.mesh.position.y + .1, b.z, { n: 4, color: [0x8a7a52, 0xa89868], v: .8, up: .8, size: .09, life: .5, g: 1.5, glow: .6 }); } }
  else { b.pose(0); b.squash = .12 + .1 * Math.sin(b.t * 6); if (b.n <= 0) b.st = 'idle'; }
}
// 沒事的時候在家附近慢慢晃；離家太遠就走回去
function stroll(b, ease, s, pose) { const hx = b.home - b.x, hz = b.home2 - b.z, D = Math.hypot(hx, hz); if (D > 1.6) ease(hx / D, hz / D, s * 1.6, pose); else if ((b.t * .23 + b.home) % 1 < .62) { if (!ease(b.way, Math.sin(b.t * .5) * .4, s, pose)) b.way *= -1; } else { b.pose(0); if (Math.random() < dt60) b.way *= -1; } }
const dt60 = 1 / 60;
function roamTick(dt) { const { walkable } = map;                                       // 小巴宜一蹦一蹦地來回走，看到人靠近就追過來
  g.calm = Math.max(0, g.calm - dt); g.rest = Math.max(0, g.rest - dt);      // rest：劇情剛演完、把操作還給玩家的頭幾秒，敵人先不追
  const blink = g.calm > 0 && g.calm < 60 && (t * 12 | 0) % 2 === 0; for (const a of [hero, ...crew()]) a.mesh.visible = !blink;
  for (const b of g.roam) {
    b.t += dt; const dx = hero.x - b.x, dz = hero.z - b.z, d = Math.hypot(dx, dz), near = !g.calm && !g.rest && (b.leash ? Math.hypot(hero.x - b.home, hero.z - b.home2) < b.leash : Math.abs(hero.x - b.home) < 3), touch = d < (b.kind === 'charge' ? .82 : .7) && !g.calm && !g.rest && Math.abs(map.height(hero.x, hero.z) - map.height(b.x, b.z)) < .6;
    if (b.kind !== 'hop') { crawlTick(b, dt, dx, dz, d, near); b.sync(); if (touch) { encounter(b); return; } continue; }
    const hot = d < (b.leash ? 3.2 : 2.4) && near, ph = (b.t * (hot ? 2.3 : 1.35)) % 1, air = ph < .6; if (b.air && !air) b.squash = .7; b.air = air; b.hop = air ? 1.5 * (ph / .6) * (1 - ph / .6) : 0; b.squash = Math.max(0, b.squash - dt * 4);
    if (air) { let vx = b.way, vz = Math.sin(b.t * .7) * .3; if (hot) { vx = dx / d; vz = dz / d; } else { if (Math.abs(b.x - b.home) > 1.1) b.way = vx = Math.sign(b.home - b.x); vz += (b.home2 - b.z) * .8; } const s = (hot ? 2.5 : 1.3) * dt; if (b.leash ? free(b, vx, vz, s) : walkable(b.x + vx * s, b.z + vz * s)) { if (!b.leash) { b.x += vx * s; b.z += vz * s; } } else b.way *= -1; b.flip = vx < 0; }
    b.pose(air ? 3 : 0); b.sync(); if (touch) { encounter(b); return; }
  }
}
g.talking = talking;
g.lamp = (scene, c, x, y, z, k = 0, far = 6) => { const l = new THREE.PointLight(c, k, far, 1.7); l.position.set(x, y, z); scene.add(l); return l; };
g.focus = (r = 1.6) => { post.dof.material.uniforms.range.value = r; };                                              // 清楚的範圍有多深
g.wash = k => { post.grade.material.uniforms.expo.value = 1 + k; }; g.flare = s => tween(s, k => g.wash(5 * k * k));                    // 爆炸：整個畫面越來越亮，亮到發白
// 洞穴搖一下：低沉的隆隆聲，頭上掉下沙土和碎屑。g.tremor：玩家走動時，再過幾秒又會輕輕搖一次（0＝不搖）
g.tremor = 0; g.quake = (p = .9, s = 1.3) => { sfx(p > .6 ? 'quake' : 'tremor'); for (let i = 0; i < 5 + p * 7; i++) wait(Math.random() * s).then(() => burst(map.air, view.x + (Math.random() - .5) * 13, 4.4 + Math.random() * 1.6, view.z + (Math.random() - .6) * 5, { n: 9, v: .5, up: .2, g: 7, size: .055, life: 1.25, color: [0x8a6f58, 0x5e4a3c, 0xa88c70], glow: .8 })); return tween(s, k => shake(p * (1 - k * .55))); };
// 頭痛發作：畫面跟著心跳暗兩下、輕輕一震
g.pang = p => { sfx('throb'); shake(.35 * p); return tween(2, k => g.wash(-.42 * p * (1 - k) * Math.max(0, Math.cos(k * 12.4)) ** 2)); };
g.end = () => { playMusic(null, 2.4); g.mode = 'end'; $('#end').classList.add('on'); };
const down = new Set(), keysHeld = () => { for (const c of down) if (K[c]) keys.add(K[c]); };          // 演出中就按著方向鍵的話，輪到玩家時直接能走

function examine() {
  for (const a of [hero, ...crew()]) a.mesh.visible = true;      // 剛逃離戰鬥還在閃的時候跟人講話，不可以停在看不見的那一格
  const s = g.spots.find(s => s.map === map && !s.off && Math.hypot(hero.x - s.x, hero.z - s.z) < s.r); if (map.folk?.length && g.near(map, hero)) g.chat(map, hero); else if (s) s.use(hero);
}
const quick = () => keys.has('fast') && (g.mode === 'cut' || g.mode === 'battle' && BT.talk);
// 草叢裡會閃的東西：每隔一陣子亮一下
function glints(dt) { for (const s of g.spots) if (s.glint && s.map === map && !s.off && (s.wink = (s.wink || 0) - dt) <= 0) { s.wink = 1.5; const y = map.height(s.x, s.z) + .3; for (const [dx, dy] of [[0, 0], [0, .16], [0, -.16], [.16, 0], [-.16, 0], [0, .3], [.3, 0], [-.3, 0]]) burst(map.air, s.x + dx, y + dy, s.z + .4, { n: 1, v: .02, up: .04, g: 0, size: dx || dy ? .05 : .1, life: .8, color: [0xfff6c8, 0xffffff], glow: 3 }); } }
function update(dt) {
  t += dt; const fast = quick(), bt = BT?.active; directorTick((fast ? dt * 7 : dt) * (bt ? BT.scale() : 1)); let moved = 0; if (bt) { BT.tick(dt); BT.arena.update(t); }
  if (g.mode === 'play') {
    const dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dz = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), L = Math.hypot(dx, dz), sp = keys.has('slow') ? STROLL : RUN;
    if (L) { hero.face(dx, dz); moved = tryMove(hero, dx / L * sp * dt, dz / L * sp * dt); }
    hero.gait = keys.has('slow') ? GAIT.walk : GAIT.run; for (const a of crew()) a.gait = hero.gait; hero.moving = moved > 1e-4; hero.sync(moved); if (moved) { const p = trail[trail.length - 1]; if (Math.hypot(p.x - hero.x, p.z - hero.z) > .08) trail.push({ x: hero.x, z: hero.z }); }
    if (mate) { follow(mate, hero, trail, 1.1, sp, dt); tail.forEach((a, i) => follow(a, i ? tail[i - 1] : mate, a.crumbs, .92, sp, dt)); } g.onPlay?.(dt, hero);
    if (g.leave?.(hero)) { g.exit = true; g.mode = 'cut'; $('#say').classList.remove('on'); hero.moving = false; hero.sync(0); hint(''); for (const a of [hero, ...crew()]) a.mesh.visible = true; }
    if (g.mode === 'play' && g.tremor && (g.tremor -= dt) <= 0) { g.quake(.42, 1); g.tremor = 11 + Math.random() * 8; }
    if (g.mode === 'play') { roamTick(dt); glints(dt); }
    if (g.keep) { hero.x = Math.max(hero.x, g.keep.x); hero.z = Math.max(hero.z, g.keep.z); }
  }
  for (const a of g.cast) if (a.idle(), a.moving && a.mesh.visible) { const f = Math.floor(a.phase * 2); if (f !== a.foot) { if (a.foot !== undefined) step(a === g.du ? 1 : a === g.la ? .16 : .6, map.wood?.(a.x)); a.foot = f; } } else a.foot = undefined;      // 腳跟著地的那一格出腳步聲
  if (map.weigh) { map.weigh([...g.cast, g.slip]); for (const a of g.cast) if (a.mesh.visible) a.place(); }                                   // 橋會跟著人的重量沉一點，站在上面的人也要跟著動
  if (g.ache.mesh.visible) g.ache.cell(t % 3.4 > 1.7 ? 1 : 0, 0); for (const m of g.moves) m.tick(fast ? dt * 7 : dt);
  g.folkTick(map, hero, dt, t); for (const s of g.court) if (s.mesh.visible) s.cell(s.pose + ((t + s.x * 1.3) % 3.2 > 1.7 ? 1 : 0), 0);
  viewTick(fast ? dt * 7 : dt, g.mode === 'play' ? hero : null); const go = dt * (1 - view.gray); mt += go; fxTick(go, dt); if (view.gray !== gray) { gray = view.gray; $('#dlg').style.filter = gray ? `grayscale(${gray})` : ''; }
  if (hero) seen.hero.value.set(hero.x, hero.mesh.position.y, hero.mesh.visible ? hero.z : -999); renderer.getDrawingBufferSize(seen.eye.value);
  heroLight.position.set(view.x, map.height(view.x, view.z) + 3.4, view.z + 3.2); heroLight.intensity = map.lamp ?? (map.day ? 1.2 : 9);      // 跟著主角的燈是洞穴用的，白天的戶外幾乎關掉；lamp：這張地圖自己指定多亮
  map.update(mt, go, Math.max(1, Math.round(renderer.domElement.height / 420)));
}
// 同伴沿著前面那個人走過的路跟在後面，隔 gap 那麼遠
function follow(mate, hero, trail, gap, sp, dt) {
  if (trail.length) { const p = trail[trail.length - 1]; if (Math.hypot(p.x - hero.x, p.z - hero.z) > .08) trail.push({ x: hero.x, z: hero.z }); }
  let len = trail.length ? Math.hypot(trail[0].x - mate.x, trail[0].z - mate.z) : 0; for (let i = trail.length - 1; i > 0; i--) len += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].z - trail[i - 1].z);
  if (trail.length) { const p = trail[trail.length - 1]; len += Math.hypot(hero.x - p.x, hero.z - p.z); }      // 足跡隔一小段才記一個點，要加上主角離最後一個點多遠，不然同伴會一格動一格停
  let go = Math.min(len - gap, sp * (len > gap + .5 ? 1.4 : 1.12) * dt), mm = 0;
  while (go > 0 && trail.length > 1) { const q = trail[0], d = Math.hypot(q.x - mate.x, q.z - mate.z); if (d < 1e-4) { trail.shift(); continue; } const s = Math.min(d, go), vx = (q.x - mate.x) / d, vz = (q.z - mate.z) / d; mate.x += vx * s; mate.z += vz * s; mm += s; go -= s; if (s > .01) mate.face(vx, vz); if (s === d) trail.shift(); }
  mate.still = mm > 1e-4 ? 0 : (mate.still || 0) + dt; mate.moving = mate.still < .08; mate.sync(mm);
}
let gray = 0; const lookAt = new THREE.Vector3(), foc = new THREE.Vector3(), heroLight = new THREE.PointLight(0xffe2c4, 9, 10, 1.6);
function frame(dt) {
  if (BT?.active) { frameBattle(dt); return; }
  const wide = clamp(cam.aspect / 1.6, .7, 1.3), q = view.shake * view.shake * .5; lookAt.set(clamp(view.x, map.view.x[0] + wide, map.view.x[1] - wide * .6), .95 + (map.lift?.(view.x, view.z) || 0) + view.y, clamp(view.z, ...map.view.z) - view.k * 2.8);
  lookAt.x += Math.sin(t * 71) * q; lookAt.y += Math.sin(t * 93 + 1) * q;
  const P = PITCH - view.k * .42; cam.position.set(lookAt.x, lookAt.y + Math.sin(P) * DIST / view.near, lookAt.z + Math.cos(P) * DIST / view.near); cam.lookAt(lookAt); cam.updateMatrixWorld();
  foc.set(view.x, 1 + view.y, view.z - view.k * 2.8).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
  post.dof.material.uniforms.on.value = fx ? 1 : 0; post.bloom.strength = fx ? .55 : 0; const u = post.grade.material.uniforms; u.gray.value = view.gray; u.wave.value = view.wave; u.fade.value = Math.min(1, u.fade.value + dt / 1.2);
  dialogTick(dt, cam, quick()); post.render(map.scene, cam, dt, -foc.z, map.air);
}
function frameBattle(dt) {
  const q = view.shake * view.shake * .5, d = 14.6 / view.zoom * Math.max(1, 1.5 / cam.aspect); lookAt.set(.25 + Math.sin(t * 71) * q, .85 + Math.sin(t * 93 + 1) * q, .15); cam.position.set(lookAt.x, lookAt.y + Math.sin(PITCH) * d, lookAt.z + Math.cos(PITCH) * d); cam.lookAt(lookAt); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  post.dof.material.uniforms.on.value = fx ? 1 : 0; post.bloom.strength = fx ? .55 : 0; post.grade.material.uniforms.fade.value = 1; post.grade.material.uniforms.gray.value = 0; post.grade.material.uniforms.wave.value = 0; dialogTick(dt, cam, quick()); post.render(BT.scene, cam, dt, d, BT.air);
}
function loop(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; for (let i = window.__sw?.speed || 1; i > 0; i--) update(dt); frame(dt); requestAnimationFrame(loop); }

// 網址後面加 #2～#10：直接從第二段（空地會合）、第三段（吊橋）、第四段（橋斷了）、第五段（石碑）、第六段（白髮女子）、第七段（牆破了）、第八段（洞穴外面）、第九段（皇宮）、第十段（西倫森林）開始
const LEVEL = { 10: 5, 11: 6, 12: 6, 13: 7, 14: 7, 15: 7, 16: 8, 17: 10, 18: 11, 19: 12, 20: 13, 21: 14, 22: 14, 23: 15, 24: 16, 25: 17, 26: 17, 27: 18, 28: 18, 29: 19, 30: 20, 31: 21, 32: 22, 33: 23 };      // 直接從中間開始時，兩個人大概幾級
function begin() { g.mode = 'cut'; const f = $('#fade'); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; $('#load').classList.add('off'); document.body.classList.add('run'); (async () => { const old = !g.fresh && !location.hash && g.saved(); if (old) g.load(old); const [hn, hp] = location.hash.slice(1).split('.'), from = +hn || old?.n || 1; g.part = +hp || 1; if (!old) { g.level(LEVEL[from] || 4); g.since(from); } if (from > 1) fade(1, 0); for (const [i, s] of [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9, scene10, scene11, scene12, scene13, scene14, scene15, scene16, scene17, scene18, scene19, scene20, scene21, scene22, scene23, scene24, scene25, scene26, scene27, scene28, scene29, scene30, scene31, scene32, scene33].entries()) if (i + 1 >= from) { g.era = i + 1; if (i > 19) for (const d of [...g.party.list, ...g.party.bench]) { const lv = (LEVEL[i + 1] || 18) - 1; if (d.lv < lv) g.level(lv, d.id); } g.save(i + 1); await s(g); g.part = 1; } g.end(); })().catch(e => { console.error('劇本出錯', e); }); }
function act() { startAudio(); if (asking()) return; if (g.mode === 'title') { if (g.ready) begin(); } else if (talking()) advance(); else if (g.mode === 'battle') BT.key('KeyZ', true); else if (g.mode === 'play') examine(); else if (g.mode === 'menu') menuKey('KeyZ'); else if (g.mode === 'end') { g.wipe(); location.hash = ''; location.reload(); } }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; startAudio(); if (asking()) { e.preventDefault(); if (!e.repeat || e.code.startsWith('Arrow')) askKey(e.code); return; } down.add(e.code); if (g.mode === 'battle' && (!talking() || e.code === 'Tab') && !['KeyM', 'Digit1', 'KeyH'].includes(e.code)) { if (/^(Arrow|Key|Tab|Space|Enter|Back)/.test(e.code)) e.preventDefault(); if (e.code === 'KeyX') keys.add('fast'); if (!e.repeat || e.code.startsWith('Arrow')) BT.key(e.code); return; } if (K[e.code]) { keys.add(K[e.code]); e.preventDefault(); } if (e.repeat) return;
  if (g.mode === 'menu') { menuKey(e.code); return; } if (e.code === 'KeyC' && g.mode === 'play') { g.mode = 'menu'; keys.clear(); halt(); openMenu(g, () => { g.mode = 'play'; keysHeld(); }); return; }
  if (g.mode === 'title' && e.code === 'KeyN') g.fresh = true; if (['KeyZ', 'Enter', 'Space'].includes(e.code) || g.mode === 'title') { e.preventDefault(); act(); return; }
  if (e.code === 'KeyX') keys.add('fast'); if (e.code === 'KeyM') toast(toggleMusic() ? '音樂：開' : '音樂：關', 1.4); if (e.code === 'Digit1') { fx = !fx; toast(fx ? '景深和光暈：開' : '景深和光暈：關', 1.4); } if (e.code === 'KeyH') $('#hud').hidden = !$('#hud').hidden;
});
addEventListener('keyup', e => { down.delete(e.code); if (K[e.code]) keys.delete(K[e.code]); if (e.code === 'KeyX') keys.delete('fast'); }); addEventListener('blur', () => { keys.clear(); down.clear(); }); addEventListener('pointerdown', () => { if (g.mode === 'battle' && !talking() && !BT.waiting) { startAudio(); return; } act(); }); addEventListener('resize', resize);

(async () => {
  const load = o => Promise.all(Object.entries(o).map(async ([k, v]) => [k, await loadImage(v)])).then(Object.fromEntries);
  const [tx, pr, ch, out, inn] = await Promise.all([load({ wall, floor, sand, web }), load({ mushroom, fern, bones, rock, treea, sakura, treeb, bush, shrub, flower, weed, boulder, fir, bare, posy, berry, blade, stump, log, toad, barrel, barrels, crate, crates, logs, rack, sign, signv, signy, signo, signw, signe, board, banner, vase, books, openbook, quill, scroll, globe, beast, shield, glim, candela, armour, throne, fountain, wagon, coach, crystal, inn_, moon, stele2, potion, orb, hay, venn, kal }), load({ doulun, patia, jis, ian, alus, knight, clamPic, doulunB, patiaB, alusB, knightB, claire, jel, claireB, jelB, down: down_, cult, ache, lady, slipM, shieldM, handA, handB, pointM, alusSlash, court, mil, mil2, mil3, des, bk, kris, milB, mil2B, mil3B, desB, bkB, krisB, folk, pose, spirit, begg, beggB, mcap, mbird, mworm, mbeet, ratty, mshrimp, mleaf, mmoth, mmant, mgob, mrab, mbrute, mgarg, mrat, mwitch, mfairy, msala, mguard }), load({ grass, cliff, angel }), load({ marble, plaster, green, wood, shelf, plank, block, canopy })]); Object.assign(tx, { plank: inn.plank, block: inn.block, canopy: inn.canopy }); tx.inn = inn; tx.plaster2 = inn.plaster; tx.out = { ...out, dirt: tx.sand };
  setStatue(out.angel); tx.web = pixTex(tx.web); tx.props = Object.fromEntries(Object.entries(pr).map(([k, i]) => [k, { tex: pixTex(i), w: i.width, h: i.height }]));
  resize(); const scene = new THREE.Scene(), cave = buildCave(scene, tx), hall = buildHall(tx), bridge = buildBridge(tx), lair = buildLair(tx), deep = buildDeep(tx), nest = buildNest(tx), stele = buildStele(tx), fork = buildFork(tx), warren = buildWarren(tx), meadow = buildMeadow(tx), study = buildStudy(tx), A = (img, x, z) => new Actor(scene, img, x, z, PITCH); map = cave; 
  Object.assign(g, { cave, hall, bridge, lair, deep, nest, stele, fork, warren, meadow, study }); const lift = m => { let k = 0; const o = setInterval(() => { m.open(Math.min(1, k += .09)); if (k >= 1) clearInterval(o); }, 16); sfx('lid'); }; const box = (m, x, z, r, first, get) => { const s = { map: m, x, z, r, use(h) { if (first?.(h)) return; if (s.empty) return toast('箱子已經空了。'); s.empty = true; get(); sfx('item'); } }; return s; };
  g.spots = [box(cave, ...CHEST, 1.85, h => h === g.pa && (hint(''), g.opened = true), () => { g.party.bag.heal++; toast('得到了【恢復劑】1 個'); }),
    box(hall, ...CHEST2, 1.7, null, () => { g.party.bag.heal++; g.party.money += 60; lift(hall); toast('得到了【恢復劑】1 個、60 賽格'); }),
    box(deep, ...CHEST3, 1.7, null, () => { g.party.bag.revive++; lift(deep); toast('得到了【甦生藥】1 個'); }),
    box(fork, ...CHEST4, 1.7, null, () => { g.party.bag.heal += 2; lift(fork); toast('得到了【恢復劑】2 個'); })];
  g.du = A(ch.doulun, START.x, START.z); g.pa = A(ch.patia, 4, -10); g.ji = A(ch.jis, -13, -1); g.ia = A(ch.ian, -13, 1); g.clam = new Beast(scene, ch.clamPic, CHEST[0], CHEST[1], PITCH); g.clamImg = ch.clamPic; g.pics = { clam: ch.clamPic, mcap: ch.mcap, mbird: ch.mbird, mworm: ch.mworm, mbeet: ch.mbeet, mshrimp: ch.mshrimp, mleaf: ch.mleaf, mmoth: ch.mmoth, mmant: ch.mmant, mgob: ch.mgob, mrab: ch.mrab, mbrute: ch.mbrute, mgarg: ch.mgarg, mrat: ch.mrat, mwitch: ch.mwitch, mfairy: ch.mfairy, msala: ch.msala, mguard: ch.mguard, mil: ch.milB, mil2: ch.mil2B, mil3: ch.mil3B, des: ch.desB, bk: ch.bkB, kris: ch.krisB, knight: ch.knightB, jel: ch.jelB, claire: ch.claireB, alus: ch.alusB, begg: ch.beggB }; makeWorld(g, ch); g.courtImg = ch.court; g.de = A(ch.des, -13, 0); g.mi = [ch.mil, ch.mil2, ch.mil3].map(i => A(i, -13, 0)); g.air = cave.air; g.al = A(ch.alus, -13, 0); g.cl = A(ch.claire, -13, 0); g.je = A(ch.jel, -13, 0); g.be = A(ch.begg, -13, 0); g.kn = [0, 1, 2].map(() => A(ch.knight, -13, 0)); { const B = (c, o) => { const s = new Still(lair.scene, ch.down, 136, c, 8, 0, PITCH, { tall: .75, sw: 1.7, ground: lair.height, ...o }); s.show(false); return s; }; g.lie = { al: B(0), ka: B(3), kb: B(2), kc: B(3, { flip: true }), ji: B(4, { flip: true }), ia: B(5) };
    g.pose = {}; { const L = g.pose.priest = new Still(lair.scene, ch.down, 136, 3, 0, 0, PITCH, { tall: .8, sw: 1.7, ground: lair.height }); L.show(false); }
    g.cult = [0, 1, 2].map(() => { const s = new Still(lair.scene, ch.cult, 96, 0, 11, -5, PITCH, { tall: 1.62, sw: 1.2, ground: lair.height }); s.show(false); return s; }); }      // 倒地的人、護住派蒂亞的多倫、教徒：只在教徒那張地圖上出現
  { const s = g.ache = new Still(stele.scene, ch.ache, 96, 0, 7.2, -3.2, PITCH, { tall: 1.78, sw: .95, flip: true, ground: stele.height }); s.show(false); }      // 多倫扶著額頭
  g.la = A(ch.lady, -13, 0); g.la.glide = { at: 1, step: .66 }; { const V = (m, img, d, o) => new Move(m, img, d, PITCH, o), ha = V(fork, ch.handA, [192, 152, 8], { sw: 1.1 }), hb = V(fork, ch.handB, [192, 152, 8], { sw: 1.1 }), W = [ha, hb];
    g.slip = V(bridge, ch.slipM, [256, 208, 84], { sw: .01 }); g.slip.she = g.slip.who(.1, 1.0); g.slip.he = g.slip.who(.6, 1.35); g.hug = V(lair, ch.shieldM, [192, 144, 8], { sw: 1.7 }); g.hug.she = g.hug.who(-.24, 1.15); g.hug.he = g.hug.who(.12, 1.45); g.point = V(warren, ch.pointM, [96, 152, 8], { tall: 1.7 });
    g.hold = { mesh: ha.mesh, at(x, z) { hb.at(x, z); ha.at(x, z + .012); return this; }, show(on) { W.forEach(m => m.show(on)); hb.shadow.visible = false; return this; }, frame(n) { W.forEach(m => m.frame(n)); return this; }, play: (a, b, f) => Promise.all(W.map(m => m.play(a, b, f))), loop(a, b, f) { W.forEach(m => m.loop(a, b, f)); }, al: ha.who(-.3, 1.62), la: hb.who(.16, 1.72) };
    g.pt = V(fork, ch.pointM, [96, 152, 8], { tall: 1.7 }); for (const p of [g.point, g.pt]) { p.raise = (x, z, flip) => { p.mesh.scale.x = flip ? -1 : 1; p.at(x, z).show(true); p.play(0, 9, 13).then(() => { if (p.mesh.visible) p.loop(10, 21, 5); }); }; p.lower = async () => { await p.play(9, 0, 15); p.show(false); }; } g.moves = [g.slip, g.hug, ...W, g.point, g.pt]; const b = g.blade = new Still(warren.scene, ch.alusSlash, 176, 0, 49, -4, PITCH, { tall: 1.7, sw: .95, ground: warren.height }); b.show(false); }      // 白髮女子：走路步子很小；slip 踩空、hug 護住派蒂亞、hold 阿路思跟她牽手（兩張疊著放）、point 背對鏡頭舉手指路；blade：阿路思背對鏡頭劈牆
  g.court = [[0, ...SEAT], [4, -.45, -.62], [8, 1.2, .05]].map(([c, x, z]) => { const s = new Still(study.scene, ch.court, 144, c, x, z, PITCH, { tall: c ? 1.7 : 1.6, sw: c ? 1.15 : 1.3, ground: study.height }); s.pose = c; s.reach = 260; s.show(false); return s; }); [g.claire, g.rio, g.oden] = g.court;      // 皇宮的三個人：pose 是第幾格，下一格是吸氣
  g.cast = stage.cast = [g.du, g.pa, g.ji, g.ia, g.al, g.la, ...g.kn, g.de, ...g.mi, g.cl, g.je, g.be]; scene.add(heroLight);
  for (const a of [...g.cast, g.clam]) a.show(false); hero = g.du; mate = null; view.x = view.tx = -2; view.z = view.tz = -.3;
  $('#hud').innerHTML = '<b>方向鍵</b> 移動　<b>Shift</b> 慢走　<b>Z</b> 調查、下一句　<b>C</b> 狀態、道具<br><b>按住 X</b> 快轉　<b>1</b> 開關景深和光暈　<b>M</b> 音樂　<b>H</b> 隱藏說明';
  window.__sw = { get map() { return map; }, g, view, cam, renderer, keys, audioState, post, talking, fxCount, get hero() { return hero; }, get mate() { return mate; }, warp(x, z, d) { hero.x = x; hero.z = z; if (d) hero.dir = d; trail.length = 0; if (mate) { mate.x = x + 1; mate.z = z; trail.push({ x: mate.x, z: mate.z }); } tail.forEach(a => { a.x = x + 1; a.z = z; a.crumbs = [{ x: a.x, z }, { x: x + 1, z }]; }); trail.push({ x, z }); }, ready: true };
  // 戰場先建好、先畫一次，開打時才不會頓一下
  const arena = buildArena(tx); BT = makeBattle({ arenas: { cave: arena }, pics: g.pics, party: g.party, cam, fighters: { doulun: new Fighter(arena.scene, ch.doulunB, PITCH), patia: new Fighter(arena.scene, ch.patiaB, PITCH), alus: new Fighter(arena.scene, ch.alusB, PITCH), claire: new Fighter(arena.scene, ch.claireB, PITCH), begg: new Fighter(arena.scene, ch.beggB, PITCH) } }); renderer.compile(arena.scene, cam); cam.position.set(0, 9, 12); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(); post.render(arena.scene, cam, 0, 14, arena.air);
  { const m = [...g.cast]; for (const q of [hall, bridge, lair, deep, nest, stele, fork, warren, meadow, study]) { m.forEach(a => a.enter(q)); q.scene.add(heroLight); q.burn?.(true); q.crack?.(true); q.snap?.(true); renderer.compile(q.scene, cam); post.render(q.scene, cam, 0, 14, q.air); q.burn?.(false); q.crack?.(false); q.snap?.(false); } m.forEach(a => a.enter(cave)); cave.scene.add(heroLight); }      // 每張地圖都先畫一次，換地圖時才不會頓
  // 第十段以後的地圖比較大，要用到的時候才建（畫面黑著的時候）；建好先畫一次，走進去才不會頓
  const BUILD = { forest: buildForest, camp: buildCamp }, FIELD = { grove: buildGrove }; for (const M of [MAPS11, MAPS14, MAPS15, MAPS16, MAPS17, MAPS20, MAPS21, MAPS23, MAPS24, MAPS26, MAPS28, MAPS30, MAPS33]) for (const [k, o] of Object.entries(M)) { if (o.build && (BUILD[k] || FIELD[k])) console.error('地圖名字重複：' + k); if (o.field) FIELD[k] = o.build; else if (o.build) BUILD[k] = o.build; g.maps[k] = { ...g.maps[k], ...o }; } g.need = async (...ks) => { for (const k of ks) { await new Promise(r => setTimeout(r, 30)); if (g[k] || BT.has(k)) continue; const a = FIELD[k] && FIELD[k](tx), m = a || (g[k] = BUILD[k](tx)); if (a) BT.add(k, a); cam.position.set(0, 9, 12); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(); renderer.compile(m.scene, cam); post.render(m.scene, cam, 0, 14, m.air); if (!a && g.maps[k]) g.setup(k, m, g.maps[k]); if (m.arena && FIELD[m.arena]) await g.need(m.arena); } }; g.ask = ask; g.shop = (goods, name) => shop(g.party, goods, name);
  g.props = tx.props; g.box = box; g.lids = lift; g.gone = () => until(() => g.exit);      // gone：等玩家走到 leave 說的地方
  window.__sw.BT = BT; update(0); frame(0); g.ready = true; { const s = g.saved(); $('#go').innerHTML = s?.n > 1 ? `按 <b>Z</b> 接著上次（第 ${s.n} 段）　　按 <b>N</b> 從頭開始` : '按任意鍵開始'; } requestAnimationFrame(ms => { last = ms; loop(ms); });
})();
