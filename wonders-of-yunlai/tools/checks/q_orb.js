// q_orb.js：破防掉不掉法力珠：木甲將軍（本尊、雲宮幻影）用乾坤圈打倒不掉，鯰魚大王吞霹靂彈不掉，霜狼用火葫蘆燒碎兩層冰甲照樣掉一顆；都是真的按鍵丟法寶
const p=st.p;
for(const[m,k,it,want]of[['palace','catfish','bomb',0],['gearworks','mecha','ring',0],['cloudpalace','mecha','ring',0],['icepalace','wolf','fire',1]]){
 const bd=G.maps[m].ents.find(o=>o.type==='boss'&&o.kind===k);f()['ver_'+m]=G.maps[m].ver;p.maxHp=20;p.hp=20;p.items=['ring','fire','bomb'];p.item=it;p.kt=0;
 D.loadMap(m,bd.x,bd.y+4,1);await W(300);st.dialog=null;let e=st.ents.find(o=>o.boss&&o.kind===k),broke=0,orbs=0,t0=st.t;if(!e){A(m+' 找不到魔王',0);continue}
 const seen=new Set();
 while(st.t-t0<(k==='catfish'?45:25)&&!(broke&&st.t-broke>1)){if(st.dialog){await read();continue}p.hp=20;p.mp=100;p.inv=9;
  for(const o of st.ents)if(o.type==='pick'&&o.kind==='orb'&&!seen.has(o)){seen.add(o);orbs++}
  if(!broke&&(k==='catfish'?e.state==='stun':k==='mecha'?['jam','prone'].includes(e.state):!e.armor))broke=st.t;
  if(k==='catfish'){if(!broke&&e.state==='inhale'&&e.st>0.3&&e.st<1&&!st.ents.some(o=>o.type==='bomb'&&!o.dead)){let q=null,b=1e9;for(let x=e.x-90;x<=e.x+90;x+=6)for(let y=e.y-80;y<=e.y+90;y+=6){const d=Math.hypot(x-e.x,y-e.y);if(D.canStand(x,y)&&d>40&&d<b){b=d;q=[x,y]}}if(q){[p.x,p.y]=q;await key('KeyX')}}}else if(!broke&&!e.under){for(const[a,d]of[[-50,3],[50,2]])if(D.canStand(e.x+a,e.y)){p.x=e.x+a;p.y=e.y;p.dir=d;break}await key('KeyX')}
  await S(4)}
 A(m+' '+e.name+'：'+(broke?'破防了':'沒破防')+'，掉法力珠 '+orbs+' 顆',broke&&orbs===want)}
return L.join('\n');
