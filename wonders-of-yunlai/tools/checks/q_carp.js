// q_carp.js：鯉魚精跳上岸：真的跳得出來、不會落在牆裡、會跳回水裡（河邊野外和水宮有鯉魚精的房間）
const T=16,p=st.p,C=[];for(const m of['river','palace'])for(const d of G.maps[m].ents)if(d.type==='carp')C.push([m,d.x,d.y]);
for(const[m,x,y]of C.slice(0,6)){D.loadMap(m,x,y,0);await W(150);const e=st.ents.filter(e=>e.type==='carp').sort((a,b)=>Math.hypot(a.x-x*T,a.y-y*T)-Math.hypot(b.x-x*T,b.y-y*T))[0];if(!e){A(m+' 沒有鯉魚精',0);continue}
 const L0=[];for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const X=(x+i)*T+8,Y=(y+j)*T+12;if(D.canStand(X,Y)&&Math.hypot(X-e.x,Y-e.y)<96&&(!e.bounds||(X>e.bounds[0]&&X<e.bounds[2]&&Y>e.bounds[1]&&Y<e.bounds[3])))L0.push([X,Y])}
 let n=0,wall=0,back=0,was='',nx=0;const t0=st.t;while(st.t-t0<6.5){if(st.t>nx&&e.state==='swim'&&L0.length){const q=L0[Math.floor(Math.random()*L0.length)];p.x=q[0];p.y=q[1];nx=st.t+0.5}p.inv=9;p.hp=p.maxHp;
  if(e.state==='swim')e.cd=Math.min(e.cd,0.2);if(was==='leap'&&e.state!=='leap'){n++;const c=st.grid[Math.floor((e.y-3)/T)][Math.floor(e.x/T)],t=G.tiles&&G.tiles[c];if(t&&t.solid&&!t.water)wall++;if(e.state==='swim')back++}was=e.state;await S(12)}
 A(m+' '+x+'/'+y+'：跳 '+n+' 次，落在牆裡 '+wall+'，回到水裡 '+back,n>1&&!wall)}
return L.join('\n');
