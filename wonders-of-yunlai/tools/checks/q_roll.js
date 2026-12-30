// q_roll.js：雪獾自己放出去的雪球，不會輾到牠自己、也不會輾到別的妖怪；主角打回去的才會。四個方向都試
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb'].includes(e.type));st.toast=null};
await go('gearworks',50,30);await W(200);A('在中樞 '+JSON.stringify(st.room),st.room&&st.room.rx===2&&st.room.ry===2);p.inv=0;
const kills=t=>(f().kills||{})[t]||0,shot=(kind,x,y,vx,vy,o)=>st.ents.push(Object.assign({type:'shot',kind,friendly:true,x,y,vx,vy,life:2,t:0,dmg:2},o));
const until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
const nm={2:'左',3:'右',0:'下',1:'上'};let e,b;
for(const [ex,ey,px,py] of [[14,3,5,3],[5,3,14,3],[10,2,10,9],[10,9,10,2]]){clear();e=put('snowbadger',ex,ey);e.cd=0;at(px,py,0);const o=put('snowwolf',ex,ey);let hp=0;const h0=e.hp;
  await until(3000,()=>e.ball);b=e.ball;const d=nm[e.face];p.inv=9;o.x=b.x;o.y=b.y;o.hp=9;o.st=0;await until(5000,()=>{o.x=b.x+(b.roll?b.roll.x*6:60);o.y=b.y+(b.roll?b.roll.y*6:60);p.inv=9;return b.roll||b.dead});hp=o.hp;
  await until(3500,()=>{p.inv=9;return b.dead});A('往'+d+'放雪球：雪獾還在 體力 '+e.hp,!e.dead&&e.hp===h0);A('往'+d+'放雪球：旁邊的妖怪沒事 '+hp+'→'+o.hp,!o.dead&&o.hp===hp)}
clear();e=put('snowbadger',14,3);e.cd=0;at(5,3,3);await until(3000,()=>e.ball);b=e.ball;b.r=9;p.x=b.x-22;p.y=b.y;p.dir=3;p.inv=9;const h1=e.hp;D.attack();await until(2500,()=>e.dead||e.hp<h1);A('打回去：輾到雪獾，體力 '+h1+'→'+e.hp,e.hp<h1)
for(const m of ['frost','icepalace']){await go(m,G.maps[m].start?G.maps[m].start[0]:20,20);L.push('   '+m+' 雪獾體力 '+st.ents.filter(e=>e.type==='snowbadger').map(e=>e.hp))};
return L.join('\n')
