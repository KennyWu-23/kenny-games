// 第 3 批新妖怪之一：雷電雙童（在雷音塔底下的空房間擺出來一樣一樣試）
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0;p.kvx=p.kvy=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb','block','turret'].includes(e.type));st.toast=null};
await go('gearworks',50,30);await W(200);A('在中樞 '+JSON.stringify(st.room),st.room&&st.room.rx===2&&st.room.ry===2);p.inv=0;
const kills=t=>(f().kills||{})[t]||0,until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
clear();let e=put('boltkid',6,5);at(12,5,2);p.inv=9;await W(300);let m=e.mate;A('生出另一個，隔 '+(m?Math.round(Math.hypot(m.x-e.x,m.y-e.y)):'-'),!!m&&st.ents.includes(m)&&D.canStand(m.x,m.y));
let seen={},pin=()=>{};const a0=st.t;while(st.t-a0<9){seen[e.wire.s]=(seen[e.wire.s]||0)+1;at(9.5,4.5,2);p.inv=9;await W(40)}A('站著不動：兩邊夾住 '+[e,m].map(o=>Math.round(o.x-p.x)+','+Math.round(o.y-p.y)).join(' / ')+' 電線 '+JSON.stringify(seen),seen.on&&seen.warn);
p.inv=0;p.hp=20;await until(12000,()=>{p.hp<20;return p.hp<20});A('站在中間會被電，扣 '+(20-p.hp)+'（千機城的加成）',p.hp<20&&p.hp>=17);
p.hp=20;p.inv=0;await until(9000,()=>e.wire.s==='on');p.inv=9;
let n=kills('boltkid');D.damage(e,2,p.x,p.y,'sword');await W(60);A('打倒一個：躺著 '+e.state+'、還沒算打倒',e.state==='out'&&!e.dead&&kills('boltkid')===n);
await until(8000,()=>m.state==='help');A('另一個跑去救 '+m.state,m.state==='help');await until(3000,()=>e.state==='walk');A('救起來了 '+e.state+' 體力 '+e.hp,e.state==='walk'&&e.hp===2);
D.damage(m,2,p.x,p.y,'sword');await until(8000,()=>e.state==='help');await W(900);D.damage(e,1,p.x,p.y,'sword');const h=e.st;await W(400);A('救到一半被打會重來 '+h.toFixed(2)+' '+m.state,h<0.1&&m.state==='out');
D.damage(e,2,p.x,p.y,'sword');await W(100);A('兩個都倒：打倒 '+(kills('boltkid')-n)+' 隻',e.dead&&m.dead&&kills('boltkid')-n===1);await W(400);A('場上沒有剩',!st.ents.some(o=>o.type==='boltkid'&&!o.dead));
clear();e=put('boltkid',6,5);await W(200);m=e.mate;e.wire.s='off';D.damage(e,1,p.x,p.y,'bolt');A('水彈打中會頭昏 '+e.state,e.state==='dizzy');D.damage(m,3,p.x,p.y,'thunder');A('不怕雷 '+m.hp,m.hp===2);
// 引到雷樁旁邊（插著的雷令旗也算）
clear();e=put('boltkid',6,5);await W(200);m=e.mate;await until(9000,()=>{at(9.5,4.5,2);p.inv=9;return e.wire.s==='on'});const T=[Math.floor((e.x+m.x)/32),Math.floor((e.y+m.y)/2/16)],old=st.grid[T[1]][T[0]];st.grid[T[1]][T[0]]='e';await W(120);A('電線碰到雷樁：'+e.state+' '+m.state,e.state==='dizzy'&&m.state==='dizzy');st.grid[T[1]][T[0]]=old;
// 只用武器打得倒
clear();e=put('boltkid',6,5);at(12,5,2);await W(200);m=e.mate;let k=0;while(!(e.dead&&m.dead)&&k++<80){const o=[e,m].find(o=>o.state!=='out'&&!o.dead);if(o&&near(o)){p.inv=9;D.attack()}await W(240)}A('只用武器打得倒 '+k+' 下',e.dead&&m.dead);
return L.join('\n');
