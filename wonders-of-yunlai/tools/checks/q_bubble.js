// q_bubble.js：小鎮路人的對話泡泡不可以疊在一起。每個鎮讓主角站到各個居民身邊共 150 秒，每 0.1 秒看一次排好的位置；順便算「不讓位的話會疊幾次」和「沒空位先不顯示」的次數
G.noDraw=G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);const step=n=>{for(let i=0;i<n;i++){ts+=1000/60;const f=F;f(ts)}},K=G.folk;
f().lanternTold=1;const pairs=(B,g)=>{let n=0;for(let i=0;i<B.length;i++)for(let j=0;j<i;j++)if(K.lap(B[i],B[j],g))n++;return n};
for(const m of ['hub','reedbay','drumvil','hotspring','poplar','bellwork']){
  const [x,y]=[G.maps[m].w/2|0,G.maps[m].h/2|0];D.loadMap(m,x,y,0);st.p.inv=999;let bad=0,raw=0,hid=0,shown=0,out=0,said=new Set,ex='',hx='';const P=st.ents.filter(e=>e.type==='npc');
  for(let i=0;i<1500;i++){if(st.dialog||st.fade){st.dialog=null}if(st.map!==m){D.loadMap(m,x,y,0)}
    if(i%60===0&&P.length){const e=P[(i/60)%P.length|0];for(const [u,v] of [[0,16],[0,-16],[18,0],[-18,0],[0,28],[26,8]])if(D.canStand(e.x+u,e.y+v)){st.p.x=e.x+u;st.p.y=e.y+v;break}}
    step(6);const T=st.ents.filter(e=>e.sayT>0),N=T.map(e=>K.box0(e,e.say)).filter(o=>o.x>-20&&o.x<340&&o.y0>=25&&o.y<=240),B=K.layout(st.t);raw+=pairs(N,0)>0;const p=pairs(B,0);if(p){bad++;ex=B.map(o=>o.L.join('')).join(' ✕ ')}hid+=N.length-B.length;if(N.length>B.length)hx=N.filter(o=>!B.some(q=>q.e===o.e)).map(o=>o.L.join('')+'@'+Math.round(o.x)+','+Math.round(o.y)).join()+' 被 '+B.map(o=>o.L.join('')+'@'+Math.round(o.x)+','+Math.round(o.y));shown+=B.length;for(const o of B){said.add(o.e.say);if(o.x0<3||o.x0+o.w>317||o.y0<24)out++}}
  A(`${m} 泡泡沒有疊在一起（${P.length} 人、講了 ${said.size} 種話；不讓位會疊 ${raw} 次、沒空位先藏 ${hid}／${shown}）${ex} ${hx}`,!bad&&!out&&said.size>3);
}
return L.join('\n')
