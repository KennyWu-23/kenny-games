// 第 2 批新妖怪在真的地圖上：站得住、動得了（四張野外）
for(const [m,x,y,ty] of [['valley',30,22,'popmouse'],['frost',30,12,'snowbadger'],['grave',14,14,'paperdoll'],['desert',22,14,'sandfox']]){
  await go(m,x,y);await W(100);const E=st.ents.filter(e=>e.type===ty);A(m+' '+ty+' '+E.length+' 隻 '+E.map(e=>Math.floor(e.x/16)+','+Math.floor(e.y/16)),E.length>=2);
  for(const e of E){const free=[0,1,2,3].filter(d=>{const s=st.p.x,t=st.p.y;const ok=[1,2,3].every(k=>D.canStand(e.x+DV[d][0]*k*16,e.y+DV[d][1]*k*16));return ok}).length;A('　'+Math.floor(e.x/16)+','+Math.floor(e.y/16)+' 站得住、四個方向有 '+free+' 個空三格',D.canStand(e.x,e.y)&&free>=2)}
  const e=E[0],p=st.p;for(const d of [0,1,2,3]){const X=e.x+DV[d][0]*52,Y=e.y+DV[d][1]*52;if(D.canStand(X,Y)){p.x=X;p.y=Y;p.dir=[0,1,2,3][d];break}}p.inv=999;p.money=50;const x0=e.x,y0=e.y;let mv=0,S2={};const a=st.t;while(st.t-a<5&&!e.dead){mv=Math.max(mv,Math.hypot(e.x-x0,e.y-y0));S2[e.state||(e.lit?'lit':'walk')]=1;await W(50)}A('　走近以後動了 '+Math.round(mv)+' '+Object.keys(S2).join('、')+(e.dead?' 倒了':''),mv>8||e.dead);
}
return L.join('\n');
