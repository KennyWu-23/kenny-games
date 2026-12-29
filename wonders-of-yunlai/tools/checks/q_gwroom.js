// 機關樓改過的房間：只用武器（一下 1 點）能不能清掉、大概多久。ROOMS＝要測哪幾間（檔名後面用 sed 換）
const p=st.p,ROOMS=[['0,3',8,42],['3,1',70,18]];p.items=[];p.maxHp=20;
for(const [k,x,y] of ROOMS){for(const q in f())if(/gearworks/.test(q))delete f()[q];await go('gearworks',x,y);p.inv=0;const t0=st.t;let lost=0,n=0,wv=0;
 while(st.t-t0<(ROOMS.length>1?24:46)&&!f()['clr_gearworks_'+k]){p.inv=st.t<(p.hx||0)?1:0;p.hp=20;p.mp=0;
  const E=st.ents.filter(e=>e.enemy&&!e.dead&&!e.under&&e.state!=='ally'&&!e.shove&&!(e.flash>0)&&!(e.type==='gongman'&&e.state!=='beat')).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));const e=E[0];
  if(e){for(const d of [3,2,1,0].sort(()=>Math.random()-0.5)){const X=e.x-DV[d][0]*13,Y=e.y-DV[d][1]*13;if(D.canStand(X,Y)&&X>e.bounds[0]-6&&X<e.bounds[2]+6&&Y>e.bounds[1]&&Y<e.bounds[3]+4){p.x=X;p.y=Y;p.dir=d;break}}D.attack();n++}
  await W(300);if(p.hp<20){lost+=20-p.hp}}
 A(k+' 清房：'+(st.t-t0).toFixed(0)+' 秒、揮 '+n+' 下、挨打 '+lost/2+' 顆心，剩 '+st.ents.filter(e=>e.enemy&&!e.dead).map(e=>e.type+(e.hp||0).toFixed(1)).join(),f()['clr_gearworks_'+k])}
for(const q in f())if(/gearworks/.test(q))delete f()[q];
return L.join('\n');
