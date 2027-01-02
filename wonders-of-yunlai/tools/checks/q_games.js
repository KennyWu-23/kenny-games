// q_games.js（一次跑不完 50 秒，前面加 const PART=0 滑冰／1 踩雲 分兩份跑）：兩個小遊戲（games.js）真的按方向鍵玩：滑冰比賽三級、兩位主角；跟小雲羊踩雲三級；掉下去不扣體力；玩完妖怪回來
G.noDraw=true;G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);
const step=()=>{ts+=1000/60;const q=F;q(ts)},held={},set=(c,v)=>{if(!!held[c]===!!v)return;held[c]=v;dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c}))};
const mv=(dx,dy)=>{set('ArrowRight',dx>0);set('ArrowLeft',dx<0);set('ArrowDown',dy>0);set('ArrowUp',dy<0)},tap=c=>{set(c,true);step();set(c,false);step()};
// 換地圖要等圖畫好（真的時間），那段不算進 max
const run=async(fn,max)=>{let a=st.t,n=0;const e=performance.now()+25000;while(st.t-a<max&&!fn()){const w=st.fade&&st.fade.wait,b=st.t;step();if(w){a+=st.t-b;if(performance.now()>e)break}if(++n%300===0)await S(0)}mv(0,0);return st.t-a<max};
const talkOut=async()=>{let s='';await run(()=>{if(st.dialog){const d=st.dialog;if(d.i!==talkOut.i||d!==talkOut.d){talkOut.i=d.i;talkOut.d=d;s+=d.pg[d.i].join('')+'｜'}d.n=1e4;tap('KeyZ')}return !st.dialog&&!st.fade},8);return s};
const p=st.p,X=G.games;
const part=typeof PART==='undefined'?-1:PART;
if(part!==1)for(const h of [0,1])for(const L of [0,1,2]){p.hero=h;f().skateWin=L;f().s_skate=1;D.loadMap('hotspring',30,18,0);const m0=p.money,hp0=p.hp;D.talkTo('snowball');let s0=await talkOut();
  await run(()=>X.on()&&!st.fade,5);if(!X.on()){A('比賽沒開始 '+s0,0);continue}const g=X.state();let lead=0;
  const done=await run(()=>{const q=X.state();if(!q)return true;if(q.over){mv(0,0);lead=q.k-q.rk;return false}const n=X.FLAGS.length,a=X.FLAGS[q.k%n],b=X.FLAGS[(q.k+1)%n],d=Math.hypot(a[0]-p.x,a[1]-p.y),near=d<34,tx=near?a[0]*0.55+b[0]*0.45:a[0],ty=near?a[1]*0.55+b[1]*0.45:a[1],ex=tx-p.x-(p.ivx||0)*0.28,ey=ty-p.y+3-(p.ivy||0)*0.28;if(Math.floor(st.t*60)%9===0)mv(Math.abs(ex)>5?ex:0,Math.abs(ey)>5?ey:0);return false},60);
  const t=g.time||g.t;const s=await talkOut();A(`滑冰 ${h?'龍女':'小飛'} 第${L+1}級：${g.win?'贏':'輸'} ${t.toFixed(1)} 秒、領先 ${lead} 面、錢 +${p.money-m0}、在 ${st.map}、${s.slice(0,30)}`,done&&st.map==='hotspring'&&(!g.win||p.money-m0===20&&f().skateWin===L+1)&&p.hp===hp0)}
if(part!==0)for(const h of [0,1])for(const L of [0,1,2,2,9]){const bad=L===9,LV=bad?2:L;p.hero=h;f().lambWin=LV;f().s_lamb=1;D.loadMap('skyway',22,26,3);const n0=st.ents.filter(e=>e.enemy).length,m0=p.money,hp0=p.hp;X.lambTalk();await talkOut();await run(()=>X.on()&&!st.fade,5);const g=X.state();if(!g){A('踩雲沒開始',0);continue}const tr=[];let t0=st.t,cut=0;
  const done=await run(()=>{const q=X.state();if(!q)return true;if(q.t<0){t0=st.t;return false}const e=q.e;tr.push([e.x,e.y,st.t]);while(tr.length>1&&st.t-tr[0][2]>0.42)tr.shift();let[tx,ty]=tr[0];if(q.k>=q.P.length){tx=22*16;ty=e.y}if(bad&&st.t-t0>3){tx=p.x+60;ty=p.y+60}if(Math.floor(st.t*60)%6===0){const ex=tx-p.x,ey=ty-p.y;mv(Math.abs(ex)>3?ex:0,Math.abs(ey)>3?ey:0)}return false},60);
  const T0=st.t-t0,s=await talkOut();A(`踩雲 ${h?'龍女':'小飛'} 第${LV+1}級${bad?'（故意掉下去）':''}：${g.fell?'掉下去':'走完'} ${T0.toFixed(1)} 秒、錢 +${p.money-m0}、體力 ${hp0}→${p.hp}、妖怪 ${n0}→${st.ents.filter(e=>e.enemy).length}、${s.slice(0,24)}`,done&&p.hp===hp0&&n0===st.ents.filter(e=>e.enemy).length&&!!g.fell===bad&&!X.on())}
return L.join('\n');
