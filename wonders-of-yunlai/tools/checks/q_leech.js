// q_leech.js：水蛭精彈出來、爬回毒沼會不會卡在牆上：放很多隻，主角一直換位置引牠們彈；記落在牆裡的次數、爬的時候超過 1.2 秒沒動的隻數（毒沼完整／淨化一半／全部淨化）
const T=16,p=st.p,N=['完整','淨化一半','全部淨化'];
const solid=(x,y)=>{const c=(st.grid[Math.floor((y-3)/T)]||[])[Math.floor(x/T)];return c==='w'||c==='W'||c==='#'};
for(const[rx,ry]of[[0,3],[3,2],[0,4]])for(let mode=0;mode<3;mode++){
 D.loadMap('bogcave',rx*20+10,ry*12+6,0);await W(200);p.inv=1e9;
 const src=st.ents.find(e=>e.type==='leech'&&Math.floor(e.x/320)===rx&&Math.floor(e.y/192)===ry);if(!src){A('沒有水蛭 '+rx+','+ry,0);continue}
 const bogs=[],land=[];for(let y=ry*12;y<ry*12+12;y++)for(let x=rx*20;x<rx*20+20;x++){if('p&'.includes(st.grid[y][x]))bogs.push([x,y]);for(const q of[[2,9],[8,12],[14,15]])if(D.canStand(x*T+q[0],y*T+q[1])&&!'p&'.includes(st.grid[y][x]))land.push([x*T+q[0],y*T+q[1]])}
 st.ents=st.ents.filter(e=>!e.enemy);const E=[];for(let i=0;i<14;i++){const b=bogs[Math.floor(i*bogs.length/14)],e={...src,x:b[0]*T+8,y:b[1]*T+12,cd:0.1+i*0.05,st:0,state:'lurk',under:true};e.hx=e.x;e.hy=e.y;E.push(e);st.ents.push(e)}
 let wall=0,land_n=0;const last=new Map(),stuck=new Set(),was=new Map();const t0=st.t;let nx=0,pur=0;
 while(st.t-t0<4.6){const near=land.filter(q=>E.some(e=>e.state==='lurk'&&Math.hypot(e.x-q[0],e.y-q[1])<62));
  if(st.t>nx){const q=(near.length?near:land)[Math.floor(Math.random()*(near.length||land.length))];p.x=q[0];p.y=q[1];nx=st.t+0.13}
  p.hp=p.maxHp;p.inv=9;if(mode&&!pur&&st.t-t0>1.2){pur=1;bogs.forEach((b,i)=>{if(mode===2||b[0]<rx*20+10)st.grid[b[1]][b[0]]='t'})}
  for(const e of E){if(e.state==='latched'){e.state='crawl';e.st=0;e.under=false;e.x=p.x;e.y=p.y}
   if(was.get(e)==='spring'&&e.state!=='spring'){land_n++;if(solid(e.x,e.y))wall++}was.set(e,e.state);
   const l=last.get(e);if(e.state!=='crawl'||!l||Math.hypot(e.x-l[0],e.y-l[1])>1.5)last.set(e,[e.x,e.y,st.t]);else if(st.t-l[2]>1.2)stuck.add(e)}
  await S(12)}
 A('房間'+rx+','+ry+' '+N[mode]+'：落地 '+land_n+' 次，在牆裡 '+wall+'，卡住 '+stuck.size+' 隻',!wall&&!stuck.size&&land_n>3)}
return L.join('\n');
