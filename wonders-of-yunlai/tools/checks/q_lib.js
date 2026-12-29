const st=G.st,L=[],D=G.dev,f=()=>st.flags,S=ms=>new Promise(r=>setTimeout(r,ms)),W=async ms=>{const a=st.t,e=performance.now()+9000;while(st.t-a<ms/1000&&performance.now()<e)await S(4)},A=(n,v)=>L.push((v?'OK ':'NG ')+n);
const key=async(c,ms=30)=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));await W(ms);dispatchEvent(new KeyboardEvent('keyup',{code:c}));await W(20)};
const DV=[[0,1],[0,-1],[-1,0],[1,0]];
// 一路按到話講完（含淡出、接著的話）；pick：遇到選項選第幾個
const read=async(pick)=>{let s='',n=0,idle=0;while(n++<400){if(st.fade){await S(15);idle=0;continue}const d=st.dialog;if(!d){if(++idle>5)break;await S(15);continue}idle=0;if(d.n<d.pg[d.i].join('').length-1e-6)s+=(d.pw[d.i]?'['+d.pw[d.i]+']':'')+d.pg[d.i].join('')+'｜';d.n=1e4;if(d.choices&&d.i===d.pg.length-1&&pick)d.sel=pick;const i=d.i;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));const e=performance.now()+700;while(st.dialog===d&&d.i===i&&performance.now()<e)await S(4);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyZ'}));await S(20)}return s};
const near=(o)=>{for(const k of [16,18,14,20,24,30])for(const d of [1,0,2,3]){const x=o.x-DV[d][0]*k,y=o.y-DV[d][1]*k;if(!D.canStand(x,y))continue;st.p.x=x;st.p.y=y;st.p.dir=d;return true}return false};
const poke=async(o)=>{for(const k of [16,14,18,20,28,32])for(const d of [1,0,2,3]){const x=o.x-DV[d][0]*k,y=o.y-DV[d][1]*k;if(!D.canStand(x,y))continue;st.p.x=x;st.p.y=y;st.p.dir=d;D.tryInteract();if(st.dialog||st.list||G.quests.busy())return true}return false};
const go=async(m,x,y)=>{st.dialog=null;D.loadMap(m,x,y,0);await W(60);st.p.inv=999};
const npc=id=>st.ents.find(e=>e.type==='npc'&&e.id===id&&!e.dead);
const talk=async(id,pick)=>{const o=npc(id);if(!o){A('找不到 '+id+' @'+st.map,0);return''}if(!await poke(o)){A('走不到 '+id,0);return''}if(st.dialog&&st.dialog.who!==id&&!G.quests.GUEST[id])A(id+' 講話的人變成 '+st.dialog.who,st.dialog.who==null);return await read(pick)};
const ent=id=>st.ents.find(e=>e.id===id&&!e.dead);
const grab=async(id)=>{const o=ent(id);if(!o){A('地圖上沒有 '+id+' @'+st.map,0);return}if(o.type==='qpick'||o.type==='plank'){st.p.x=o.x;st.p.y=o.y;await W(60)}else if(o.type==='gather'){if(!near(o))A('揮不到 '+id,0);D.attack()}else await poke(o);const s=await read();A(id+' '+s.slice(0,26),f()[id]&&!ent(id))};
const Q=id=>G.quests.s(id),beat=(...b)=>b.forEach(k=>f()['boss_'+k]=true);
