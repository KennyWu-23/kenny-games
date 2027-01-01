// q_slide.js：泡泡讓位「滑動的途中」也不可以壓到別的泡泡（q_bubble.js 看的是排好的位置）；亂數固定，改前改後可以比
G.noDraw=G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);const step=n=>{for(let i=0;i<n;i++){ts+=1000/60;const f=F;f(ts)}},K=G.folk;let se=7;Math.random=()=>{se=(se*16807)%2147483647;return se/2147483647};
f().lanternTold=1;
for(const m of ['hub','reedbay','drumvil','hotspring','poplar','bellwork']){
  const [x,y]=[G.maps[m].w/2|0,G.maps[m].h/2|0];D.loadMap(m,x,y,0);st.p.inv=999;let sl=0,fr=0,jump=0;const P=st.ents.filter(e=>e.type==='npc');
  for(let i=0;i<4500;i++){if(st.dialog||st.fade){st.dialog=null}if(st.map!==m){D.loadMap(m,x,y,0)}
    if(i%180===0&&P.length){const e=P[(i/180)%P.length|0];for(const [u,v] of [[0,16],[0,-16],[18,0],[-18,0],[0,28],[26,8]])if(D.canStand(e.x+u,e.y+v)){st.p.x=e.x+u;st.p.y=e.y+v;break}}
    step(2);const B=K.layout(st.t).filter(o=>o.a>0.02).map(o=>({x0:o.dx,y0:o.dy,w:o.w,h:o.h}));if(B.length>1){fr++;let h=0;for(let a=0;a<B.length;a++)for(let b=0;b<a;b++)if(K.lap(B[a],B[b],0))h=1;sl+=h}}
  A(`${m} 兩個以上泡泡的 ${fr} 格裡，滑動中重疊 ${sl} 格`, !sl);
}
return L.join('\n')
