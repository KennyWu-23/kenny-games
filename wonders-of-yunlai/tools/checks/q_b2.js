// 第 2 批新妖怪：爆竹鼠、雪獾、紙人、沙狐賊（在機關樓的中樞擺出來一樣一樣試）
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb'].includes(e.type));st.toast=null};
await go('gearworks',50,30);await W(200);A('在中樞 '+JSON.stringify(st.room),st.room&&st.room.rx===2&&st.room.ry===2);p.inv=0;
const kills=t=>(f().kills||{})[t]||0,shot=(kind,x,y,vx,vy,o)=>st.ents.push(Object.assign({type:'shot',kind,friendly:true,x,y,vx,vy,life:2,t:0,dmg:2},o));
const until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
// ── 爆竹鼠 ──
clear();let e=put('popmouse',6,3),n=kills('popmouse');e.cd=9;at(6,3,3);p.x-=16;D.attack();A('爆竹鼠：打一下 → 點著、飛出去 '+e.lit+' '+!!e.fly+' 引線 '+e.fuse.toFixed(2),e.lit&&!!e.fly&&!e.dead);const x0=e.x;
await until(2000,()=>e.dead);A('飛了 '+Math.round(e.x-x0)+' 才炸、算打倒 '+(kills('popmouse')-n)+'，主角扣 '+(20-p.hp),e.dead&&e.x-x0>30&&kills('popmouse')===n+1&&p.hp===20);
clear();e=put('popmouse',6,3);e.cd=9;let t=put('kitbot',14,9);t.dead=true;t=put('puppet',9,3,{face:1});t.ice=9;t.hp=6;at(6,3,3);p.x-=16;D.attack();await until(2000,()=>e.dead);A('打到木人身上馬上炸：木人 6→'+t.hp,e.dead&&t.hp<=2);
clear();const L3=[0,1,2].map(i=>{const q=put('popmouse',6+i*1.3,3);q.x=(RX+6)*16+i*13;q.cd=9;q.ice=0;return q});at(3,3,3);D.damage(L3[0],1,p.x,p.y,'bomb');await until(1500,()=>L3.every(q=>q.dead));A('一隻接一隻連著炸 '+L3.map(q=>+!!q.dead).join(''),L3.every(q=>q.dead));
clear();e=put('popmouse',6,3);e.cd=9;at(3,3,3);D.damage(e,1,p.x,p.y,'swing');await W(300);D.damage(e,2,p.x,p.y,'bolt');await W(1500);A('水彈澆熄：沒炸 '+!e.dead+' 濕 '+(e.wet||0).toFixed(1),!e.dead&&!e.lit&&e.wet>0);e.flash=0;D.damage(e,1,e.x-10,e.y,'swing');A('濕的時候一下就倒',e.dead);
clear();e=put('popmouse',8,3);at(5,3,3);e.cd=0;await until(6000,()=>e.lit);A('自己點著追過來 '+e.self,e.lit&&e.self);await until(4000,()=>e.dead);A('追到身邊炸，主角扣 '+(20-p.hp),e.dead&&p.hp<20);
clear();const g=st.grid[RY+3][RX+9];st.grid[RY+3][RX+9]='v';e=put('popmouse',6,3);e.cd=9;at(6,3,3);p.x-=16;D.attack();await until(2000,()=>e.dead);A('炸得開裂石 '+e.dead+' '+Math.round(e.x-(RX+9)*16)+' '+st.grid[RY+3][RX+9],st.grid[RY+3][RX+9]!=='v');st.grid[RY+3][RX+9]=g;delete f()['cr_gearworks_'+(RX+9)+'_'+(RY+3)];
return L.join('\n');
