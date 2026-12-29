// 千機城的新機制：木人發條倒轉、機關弩轉向射別人／射開關、滾輪輾過去、拼裝兵湊起來、銅哨兵回頭
// 在機關樓的中樞（沒有妖怪的房間）擺出來一樣一樣試
const F=G.foes,p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&e.type!=='shot'&&e.type!=='pick'&&e.type!=='wave');st.toast=null};
await go('gearworks',50,30);await W(200);A('在中樞 '+JSON.stringify(st.room),st.room&&st.room.rx===2&&st.room.ry===2);
const kills=t=>(f().kills||{})[t]||0;
// 木人
clear();let e=put('puppet',8,3,{face:3});at(7,3,3);p.x+=2;let h=e.hp;D.attack();A('木人：打背後 → 倒轉 '+e.state+' 體力 '+h+'→'+e.hp,e.state==='ally'&&e.hp===h);
let x=put('xbow',12,3,{face:0,hold:true}),n=kills('puppet'),hx=x.hp;at(3,9,0);await W(3000);A('倒轉的木人去撞機關弩：弩的體力 '+hx+'→'+x.hp+(x.dead?'（壞了）':''),x.dead||x.hp<hx);
await W(6200);A('時間到自己散掉、算打倒 '+(kills('puppet')-n),e.dead&&kills('puppet')===n+1);
clear();e=put('puppet',8,3,{face:2});at(7,3,3);p.x+=2;h=e.hp;D.attack();A('木人：打正面 → 照常受傷 '+h+'→'+e.hp+' '+e.state,e.hp===h-1&&e.state!=='ally');
clear();e=put('puppet',8,3,{face:3});at(7,3,3);p.x+=2;D.attack();await W(400);at(8,2,0);p.x=e.x;p.y=e.y-15;D.attack();A('再打一下換方向：面向 '+e.face,e.face===0&&e.state==='ally');
// 機關弩
clear();e=put('xbow',10,3,{face:0});let t=put('puppet',5,3,{face:1});t.ice=9;at(10,4,1);h=e.hp;D.attack();A('機關弩：打一下轉四分之一圈 0→'+e.face+' 體力 '+h+'→'+e.hp,e.face===2&&e.hp===h-1);const ht=t.hp;await W(1300);A('箭射中別的木人 '+ht+'→'+t.hp+' 弩自己 '+e.hp,(t.dead||t.hp<ht)&&e.hp===h-1);
clear();const g0=st.grid[RY+3][RX+4];st.grid[RY+3][RX+4]='j';e=put('xbow',10,3,{face:0,keep:true,hold:true});at(10,4,1);D.attack();A('謎題弩打不壞 '+e.hp,e.hp===3&&e.face===2);await W(1200);A('箭射開開關 '+st.grid[RY+3][RX+4],st.grid[RY+3][RX+4]==='J');st.grid[RY+3][RX+4]=g0;delete f()['sw_gearworks_'+(RX+4)+'_'+(RY+3)];
clear();e=put('xbow',10,3,{face:0,steel:true});at(10,4,1);h=e.hp;for(let i=0;i<4;i++){D.attack();await W(260);p.inv=9}A('鋼弩：打四下只掉 '+(h-e.hp).toFixed(1),h-e.hp<1.6);
// 滾輪
clear();e=put('roller',6,7,{axis:'h'});t=put('puppet',12,7,{face:0});t.ice=9;at(5,7,3);p.x=e.x-14;D.attack();A('滾輪：滾出去 '+!!e.shove+' 體力 '+e.hp,!!e.shove&&e.hp===2);await W(1500);A('輾過木人 '+t.hp+(t.dead?'（壞了）':'')+' 撞牆扣 1：'+e.hp,(t.dead||t.hp<4)&&e.hp===1);
{let k=0;while(!e.dead&&k++<12){if(!e.shove){const s=e.x>(RX+10)*16?1:-1;p.x=e.x-14*s;p.y=e.y;p.dir=s>0?3:2;p.inv=9;D.attack()}await W(300)}A('滾輪只用武器打得壞 '+k,e.dead)}
// 拼裝兵
clear();n=kills('kitbot');e=put('kitbot',10,7);at(3,3,0);await W(100);let P=st.ents.filter(o=>o.type==='kitpart'&&!o.dead);A('拼裝兵：一開始散成 '+P.length+' 塊',P.length===3);
await W(5200);A('湊起來了：'+e.state+' 體力 '+e.hp+' 零件 '+st.ents.filter(o=>o.type==='kitpart').length,!e.under&&e.hp>=1&&st.ents.every(o=>o.type!=='kitpart'));
{let k=0;while(!e.under&&k++<14){for(const d of [3,2,0,1]){const X=e.x-DV[d][0]*13,Y=e.y-DV[d][1]*13;if(D.canStand(X,Y)){p.x=X;p.y=Y;p.dir=d;break}}p.inv=9;D.attack();await W(230)}P=st.ents.filter(o=>o.type==='kitpart'&&!o.dead);A('打散：'+k+' 下，剩 '+P.length+' 塊',e.under&&P.length===3)}
{const q=P[0];let k=0;while(!q.dead&&k++<20){p.x=q.x;p.y=q.y+13;p.dir=1;p.inv=9;D.attack();await W(120)}A('少一塊 '+k,q.dead&&!e.dead);at(3,3,0);p.inv=0;await W(5600);A('兩塊也會再組起來：'+(e.ids||[]).join()+' 體力 '+e.hp+' '+e.state,!e.under&&e.ids.length===2)}
{let k=0;while(!e.dead&&k++<60){const q=e.under?st.ents.find(o=>o.type==='kitpart'&&!o.dead&&!(o.flash>0)):e;if(q){p.x=q.x;p.y=q.y+13;p.dir=1;p.inv=9;D.attack()}await W(200)}A('全部打掉 '+k+' 下，算 '+(kills('kitbot')-n)+' 隻',e.dead&&kills('kitbot')===n+1)}
return L.join('\n');
