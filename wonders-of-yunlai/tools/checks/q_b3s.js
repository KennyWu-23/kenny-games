// 第 3 批新妖怪之二：結網蛛
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0;p.kvx=p.kvy=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb','block','turret'].includes(e.type));st.toast=null};
await go('gearworks',50,30);await W(200);p.inv=0;
const until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
const hold=async(c,ms)=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));await W(ms);dispatchEvent(new KeyboardEvent('keyup',{code:c}));await W(20)};
clear();at(9,7,1);let e=put('webspider',9,4);await W(200);let w=e.web;A('一開始就掛著一張網 '+e.state+' 寬 '+(w&&Math.round(w.x1-w.x0))+' 高度差 '+(w&&Math.round(e.y-w.y)),!!w&&e.state==='web');
p.x=w.x+6;p.y=w.y+26;p.inv=9;const y0=p.y;await hold('ArrowUp',900);A('走進去黏住：走了 '+Math.round(y0-p.y)+' got='+w.got,w.got&&y0-p.y<40&&p.y>w.y-6);
p.inv=0;p.hp=20;await until(4000,()=>p.hp<20);A('黏住會被咬，扣 '+(20-p.hp)+'（千機城的加成）',p.hp<20);
p.inv=9;p.x=w.x0+12;p.y=w.y+3;p.dir=1;e.x=w.x1-8;D.attack();await W(120);A('砍網：'+(w.dead?'斷了':'還在')+' 蜘蛛 '+e.state,w.dead&&e.state==='flip');
let h=e.hp;await W(300);D.damage(e,1,p.x,p.y,'sword');A('肚子朝天打得到 '+h+'→'+e.hp,e.hp===h-1);await until(3500,()=>e.state==='crawl');A('翻回來 '+e.state,e.state==='crawl');
at(9,7,1);p.inv=9;await until(7000,()=>e.state==='web');A('再拉一張 '+e.state+' 場上 '+st.ents.filter(o=>o.type==='web'&&!o.dead).length+' 張',e.state==='web');
w=e.web;h=e.hp;D.damage(w,1,p.x,p.y,'flame');A('火燒整張網 '+e.state+' '+h+'→'+e.hp,w.dead&&(e.dead||e.state==='flip')&&e.hp<h);
clear();at(9,7,1);p.inv=9;e=put('webspider',9,4);await W(300);D.damage(e,1,p.x,p.y,'sword');A('打網上的蜘蛛也會摔下來 '+e.state+' '+e.hp,e.state==='flip'&&e.hp===3);
clear();at(9,8,1);e=put('webspider',9,4);await W(200);p.x=e.x;p.y=e.web.y+24;p.dir=1;let t0=st.t;p.inv=9;await key('KeyC',40);
{clear();e=put('webspider',9,4);at(9,8,1);await W(200);let k=0;while(!e.dead&&k++<60){p.inv=9;if(near(e))D.attack();await W(240)}A('只用武器打得倒 '+k+' 下',e.dead);await W(300);A('網也一起沒了',!st.ents.some(o=>o.type==='web'&&!o.dead))}
// 自己拉網，超過兩張舊的會掉
clear();e=put('webspider',9,4);let mx=0;for(let i=0;i<4;i++){at(i%2?3:16,i%2?3:9,1);await until(6000,()=>{p.inv=9;mx=Math.max(mx,st.ents.filter(o=>o.type==='web'&&!o.dead).length);return false})}A('走來走去最多 '+mx+' 張',mx<=2&&mx>=1);
return L.join('\n');
