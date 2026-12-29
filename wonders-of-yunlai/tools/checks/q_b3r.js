// 第 3 批新妖怪之三：啃雲羊（天外雲宮的雲地板；野外在雲海天路）
const p=st.p,until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb'].includes(e.type));st.toast=null};
const put=(x,y,o)=>{const e=D.spawn(Object.assign({type:'cloudram',x,y},o));e.t=0;st.ents.push(e);return e};
const holes=()=>st.ents.filter(o=>o.type==='cloudhole'&&!o.dead);
for(const [m,X,Y] of [['skyway',23,12],['cloudpalace',87,43]]){
  await go(m,X,Y+2);await W(200);clear();const set=(dx,dy)=>{p.x=X*16+8+dx;p.y=Y*16+14+dy;p.hp=p.maxHp=20;p.kt=0;p.kvx=p.kvy=0;p.atk=0};
  A(m+' 房間 '+JSON.stringify(st.room&&[st.room.rx,st.room.ry]),1);set(34,10);p.inv=9;let e=put(X,Y);
  await until(9000,()=>{p.inv=9;return holes().length>0});let H=holes();A(m+' 啃出洞 '+H.length+' 吃胖 '+e.full,H.length>0&&e.full>0);if(!H.length)continue;
  await W(400);const o=H[0];e.hp=99;p.inv=0;p.x=o.x;p.y=o.y+3;const hp=p.hp,s0=[p.x,p.y];await until(900,()=>p.hole||p.hp<hp);A(m+' 踩到洞會掉下去 '+JSON.stringify(p.hole||null).slice(0,50),!!p.hole||p.hp<hp);await until(5000,()=>!p.hole&&p.hp<hp);await W(300);A(m+' 回到 '+Math.round(p.x/16)+','+Math.round(p.y/16)+' 扣 '+(hp-p.hp)+' 站的地方沒有洞',!G.foes.hole(p.x,p.y-3)&&hp-p.hp<=2&&hp-p.hp>0);
  p.x=X*16+8+34;p.y=Y*16+24;await until(9000,()=>{p.inv=9;return holes().filter(h=>!h.back&&h.r>0.9).length>0});H=holes().filter(h=>!h.back);e.hp=4;D.damage(e,1,p.x,p.y,'sword');A(m+' 打牠一下，洞開始補 '+H.length+' '+H.map(h=>!!h.back),H.length>0&&H.every(h=>h.back));await W(700);A(m+' 補好了',!H.some(h=>!h.dead));
  clear();e=put(X,Y);e.hp=99;let mx=0;const a=st.t;let S2={};while(st.t-a<9){p.inv=9;mx=Math.max(mx,holes().length);S2[e.state]=1;await W(50)}A(m+' 站著看：最多 '+mx+' 個洞 '+Object.keys(S2),mx<=4&&S2.brace&&S2.ram);
  clear();e=put(X,Y);p.inv=9;let k=0;while(!e.dead&&k++<60){p.inv=9;if(near(e))D.attack();await W(240)}A(m+' 只用武器打得倒 '+k+' 下',e.dead);await W(1200);A(m+' 羊倒了洞都補好 '+holes().length,!holes().length);
}
return L.join('\n');
