// q_drumpost.js：雷鼓獸從各個角度衝向有電的雷樁：只要是被那根雷樁擋下來，就一定破一面鼓（以前肩膀擦到會被擋下卻不算）；往反方向衝撞牆不算
const p=st.p,T=16;let hit=0,miss=[],wrong=0,n=0;
for(const[m,gd]of[['tower',0],['cloudpalace',1]]){const bd=G.maps[m].ents.find(o=>o.type==='boss'&&o.kind==='drum');f()['ver_'+m]=G.maps[m].ver;D.loadMap(m,bd.x,bd.y+4,1);await W(200);for(let i=0;i<60&&st.dialog;i++)await read();
 const e=st.ents.find(o=>o.boss),r=st.room,P=[];for(let y=r.ry*12;y<r.ry*12+12;y++)for(let x=r.rx*20;x<r.rx*20+20;x++)if('eg'.includes(st.grid[y][x]))P.push([x,y]);p.x=e.x;p.y=e.y+30;
 for(const[x,y]of P)for(const off of[-28,-20,-10,0,10,20,28])for(const[vx,vy]of[[0,1],[0,-1],[1,0],[-1,0]]){
  for(const q of P)st.grid[q[1]][q[0]]='e';st.grid[y][x]='g';const X=x*T+8,Y=y*T+12,sx=X-vx*52+(vx?0:off),sy=Y-vy*44+(vx?off*0.5:0);
  if(!D.canStand(sx-16,sy)||!D.canStand(sx+16,sy)||!D.canStand(sx,sy))continue;n++;e.x=sx;e.y=sy;e.under=false;e.vis=1;e.drums=5;e.hp=e.max;e.phase=1;e.runs=0;e.state='charge';e.fired=1;e.dx=vx;e.dy=vy;e.st=0.7;p.inv=9;p.hp=p.maxHp;
  const t0=st.t;while(e.state==='charge'&&st.t-t0<1.6)await S(3);
  const near=Math.abs(X-e.x)<34&&Math.abs(Y-e.y)<20;const front=(X-e.x)*vx+(Y-1-e.y)*vy>0;if(e.drums===4)hit++;else if(near&&front&&e.state==='bonk')miss.push(m+' '+[x,y,off,vx,vy].join(','))
  if(e.drums===4&&!near)wrong++}}
A('試了 '+n+' 個角度：撞破 '+hit+'、被擋下卻沒破 '+miss.length+' '+miss.slice(0,6).join('｜')+'、隔空破掉 '+wrong,hit>20&&!miss.length&&!wrong);
return L.join('\n');
