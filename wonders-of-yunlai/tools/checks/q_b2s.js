// 第 2 批新妖怪：爆竹鼠、雪獾、紙人、沙狐賊（在機關樓的中樞擺出來一樣一樣試）
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb'].includes(e.type));st.toast=null};
await go('gearworks',50,30);await W(200);A('在中樞 '+JSON.stringify(st.room),st.room&&st.room.rx===2&&st.room.ry===2);p.inv=0;
const kills=t=>(f().kills||{})[t]||0,shot=(kind,x,y,vx,vy,o)=>st.ents.push(Object.assign({type:'shot',kind,friendly:true,x,y,vx,vy,life:2,t:0,dmg:2},o));
const until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
// ── 雪獾 ──
clear();e=put('snowbadger',14,3);e.cd=0;at(5,3,3);await until(3000,()=>e.ball);let b=e.ball;A('雪獾：推出一顆雪球 r='+(b&&b.r.toFixed(1)),!!b);const r0=b.r;await W(700);A('越滾越大 '+r0.toFixed(1)+'→'+b.r.toFixed(1)+' 雪獾離球 '+Math.round(Math.hypot(e.x-b.x,e.y-b.y)),b.r>r0+1.5);
b.r=6;p.x=b.x-18;p.y=b.y;p.dir=3;p.inv=9;D.attack();A('小的時候打碎 → 雪獾嚇一跳 '+e.state,b.dead&&e.state==='lost');
clear();e=put('snowbadger',14,3);e.cd=0;at(5,3,3);await until(3000,()=>e.ball);b=e.ball;b.r=9;p.x=b.x-22;p.y=b.y;p.dir=3;p.inv=9;D.attack();A('大的打回去 '+!!(b.roll&&b.mine),!!b.roll&&b.mine);n=kills('snowbadger');await until(2500,()=>e.dead);A('輾過雪獾：'+(e.dead?'倒了':'體力 '+e.hp)+'，算打倒 '+(kills('snowbadger')-n),e.dead||e.hp<=2);
clear();e=put('snowbadger',14,3);e.cd=0;at(5,3,3);await until(9000,()=>p.hp<20);A('站著不動會被輾到，扣 '+(20-p.hp),p.hp===18||p.hp===17);
clear();e=put('snowbadger',14,3);e.cd=0;at(5,3,3);await until(3000,()=>e.ball);b=e.ball;b.r=9;D.damage(b,2,p.x,p.y,'flame');A('火融掉雪球',b.dead);
{clear();e=put('snowbadger',10,5);e.cd=0;at(5,5,3);let k=0;while(!e.dead&&k++<40){near(e);p.inv=9;D.attack();await W(240)}A('雪獾只用武器打得倒 '+k+' 下，球也跟著沒了',e.dead);await W(200);A('沒有留下雪球',!st.ents.some(o=>o.type==='snowroll'&&!o.roll))}
return L.join('\n');
