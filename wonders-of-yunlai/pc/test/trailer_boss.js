'use strict';
// 預告片的魔王戰：把 tools/checks/q_boss10.js 的自動玩家改成一格一格等（錄影用），先打一段，再開始錄
const src = require('fs').readFileSync(__dirname + '/../../tools/checks/q_boss10.js', 'utf8');
let A = src.slice(src.indexOf('const DIR9='), src.indexOf('\n if(!R.length)continue;'));
A = A.replace('Math.random()<0.22', 'Math.random()<0.7').replace(/if\(h&&q!==p\.dir\)face\(q\);/g, 'if(h&&q!==p.dir)p.dir=q;').replace(/(?<![\w.])(tap|face)\(/g, 'await $1(').replace('move(dir[0],dir[1]);step();if(n%600===0)await S(0);', 'move(dir[0],dir[1]);await step();c.each&&c.each(e,st.t-t0);')
  .replace("const K=e.kind,", "c.pre&&c.pre(e);const K=e.kind,").replace('const R=[],map=', 'const L=[],R=[],map=').replace("if(p.hp<=(G.maps[map].bossDmg||2)+1){dead++;p.hp=p.maxHp}", 'if(p.hp<p.maxHp-7)p.hp=p.maxHp-7;');
// i 第幾隻（0 起）、hero、from 打幾秒後開始錄、hp 魔王剩多少血
module.exports = (i, hero, hp, from, sec, pre = '', more = '', cfg = '') => ({ q: `map=hub&hero=${hero}`, sec, code: `const CFG=[{i:${i},hero:${hero},runs:1,max:999,${cfg}pre:e=>{e.hp=Math.ceil(e.max*${hp});${pre}},each:(e,t)=>{ const k=e.state+'/'+e.phase; if(window.LS!==k){LS=k;NOTE.push([FN,k]);} if(t>${from}&&!REC&&e.hp>0)rec(); e.hp=Math.max(e.hp,2);${more} }}]; window.NOTE=[]; window.LS=''; stage(${Math.min(9, i + 1)}, { money: ${80 + i * 17} }); st.ents.length = 0; SAFE = 1;
  const held={},step=()=>frame(),set=(c,v)=>{if(!!held[c]===!!v)return;held[c]=v;dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c}))},tap2=async c=>{set(c,true);await step();set(c,false)},move=(dx,dy)=>{set('ArrowRight',dx>0);set('ArrowLeft',dx<0);set('ArrowDown',dy>0);set('ArrowUp',dy<0)},face=async d=>{move(DV[d][0],DV[d][1]);await step();await step();move(0,0)};
  ${A.replace(/await tap\(/g, 'await tap2(')} } await W(9000);` });
