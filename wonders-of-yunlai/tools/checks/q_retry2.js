// q_retry2.js：打魔王打到一半走出魔王房再回來：魔王回滿血，喝掉的葫蘆瓶也要回來；被傳送走也一樣；打贏了就不還。十座迷宮的魔王＋雲宮四個幻影
const p=st.p,T=16,all=[];for(const m in G.maps)for(const b of G.maps[m].ents)if(b.type==='boss')all.push([m,b]);
const mine=typeof PART==='undefined'?all:all.filter((a,i)=>i%2===PART);
for(const[m,bd]of mine){const g=G.maps[m].base,nm=m+(bd.guard?'（幻影）':'')+' ';
 for(let y=0;y<g.length;y++)for(let x=0;x<g[0].length;x++)if('nN'.includes(g[y][x]))f()['dr_'+m+'_'+x+'_'+y]=true;
 const en=()=>{f()['ver_'+m]=G.maps[m].ver;p.hp=p.maxHp=10;p.mp=100;p.gourds=['r','g','e'];p.kt=0;D.loadMap(m,bd.x,bd.y+4,1)};
 const settle=async()=>{await W(120);for(let i=0;i<60&&st.dialog;i++)await read()},drink=async()=>{p.inv=9;p.hp=4;p.mp=10;await key('KeyV');await W(40);await key('KeyB');await W(40);return p.gourds.join('')};
 en();await settle();const rm=st.room,x0=rm.rx*20,y0=rm.ry*12,ok=(x,y)=>D.canStand(x*T+8,y*T+14),W_=[];
 for(let i=0;i<20;i++){if(i<20){W_.push([i,1,i,0,1,0,-1],[i,10,i,11,0,0,1])}if(i<12)W_.push([1,i,0,i,2,-1,0],[18,i,19,i,3,1,0])}
 const w=W_.find(([a,b,c,d,,vx,vy])=>ok(x0+a,y0+b)&&ok(x0+c,y0+d)&&ok(x0+c+vx,y0+d+vy)),u=await drink();
 if(!w)L.push('   '+nm+'打的時候門是關的，出不去');
 else{const b=st.ents.find(e=>e.boss);b.hp-=5;const h0=b.hp,K=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'];p.x=(x0+w[0])*T+8;p.y=(y0+w[1])*T+14;p.kt=0;
  for(let i=0;i<9&&st.room===rm;i++){p.inv=9;p.kt=0;await key(K[w[4]],200)}for(let i=0;i<200&&st.slide;i++)await S(5);await W(60);
  const out=st.room!==rm,o=p.gourds.join('');for(let i=0;i<60&&st.dialog;i++)await read();
  for(let i=0;i<9&&(st.room.rx!==rm.rx||st.room.ry!==rm.ry);i++){p.inv=9;p.kt=0;await key(K[w[4]^1],200)}for(let i=0;i<200&&st.slide;i++)await S(5);await W(60);
  if(!st.ents.some(e=>e.boss)){D.loadMap(m,bd.x,bd.y+4,1);await W(60)}const c=st.ents.find(e=>e.boss);A(nm+'走出去：'+u+'→'+o+'，再進去 '+p.gourds.join('')+' 魔王血 '+h0+'→'+(c&&c.hp),u==='eee'&&out&&o==='rge'&&p.gourds.join('')==='rge'&&c&&c.hp>h0)}
 en();await settle();await drink();D.loadMap('hub',19,14,0);const a=p.gourds.join('');
 en();await settle();await drink();st.ents.find(e=>e.boss).dying=1;D.loadMap('hub',19,14,0);const z=p.gourds.join('');A(nm+'被傳送走：'+a+'；打贏不還：'+z,a==='rge'&&z==='eee')}
return L.join('\n');
