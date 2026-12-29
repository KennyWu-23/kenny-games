// 銅哨兵（回頭時有人在動就射）、踩板認倒轉的木人、木人謎題重來、拼裝兵震波
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&e.type!=='shot'&&e.type!=='pick'&&e.type!=='wave');st.toast=null};
const until=async(c,ms=6000)=>{const a=st.t;while(!c()&&st.t-a<ms/1000)await W(16);return c()};
await go('gearworks',50,30);await W(200);
clear();let e=put('gongman',10,3,{face:0});at(10,8,1);A('敲鑼時背對人：面向 '+(await W(50),e.face),e.face===1);
await until(()=>e.state==='watch');A('回頭 '+e.face,e.face===0);p.inv=0;await until(()=>e.state!=='watch');A('站著不動：沒射 '+e.state,e.state==='beat'&&!st.ents.some(o=>o.type==='shot'));
await until(()=>e.state==='watch');await W(200);dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowLeft'}));await until(()=>e.state!=='watch',1000);dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowLeft'}));A('看著的時候走動：射箭 '+e.state,e.state==='shoot');const hp0=p.hp;p.inv=0;at(10,8,1);await W(1100);A('被射到 '+hp0+'→'+p.hp,p.hp<20);
at(10,8,1);{const c=st.grid[RY+6][RX+10];st.grid[RY+6][RX+10]='w';await until(()=>e.state==='beat');await until(()=>e.state==='watch');await W(200);dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowDown'}));await W(300);dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowDown'}));A('躲在柱子後面動：看不到 '+e.state+' see='+e.see,e.state==='watch'&&!e.see);st.grid[RY+6][RX+10]=c}
at(10,8,1);await until(()=>e.state==='beat');await until(()=>e.state==='watch');p.x=e.x;p.y=e.y+14;p.dir=1;let h=e.hp;D.attack();A('正面打：擋掉 '+h+'→'+e.hp,e.hp===h);
let k=0,s=0;while(!e.dead&&k++<200){p.x=e.x;p.y=e.y+14;p.dir=1;p.inv=0;if(e.state==='beat'&&!(e.flash>0)){D.attack();s++}await W(120)}A('只在敲鑼時打：'+s+' 下打壞，體力剩 '+p.hp,e.dead);
// 倒轉的木人踩踩板（借用雲宮或別的地圖的踩板寫法：自己擺一塊）
clear();const M=G.maps.gearworks,old=M.plates;const c0=st.grid[RY+3][RX+16];M.plates=[{need:[[RX+12,RY+8]],set:[[RX+16,RY+3,'k']]}];st.plOpen={};const pl=D.spawn({type:'plate',x:RX+12,y:RY+8,heavy:true});st.ents.push(pl);st.grid[RY+3][RX+16]='w';
e=put('puppet',6,8,{face:3,keep:true,area:[RX+4,RY+3,RX+15,RY+9]});at(5,8,3);p.x=e.x-13;D.attack();A('謎題木人倒轉 '+e.state,e.state==='ally');at(3,3,0);await until(()=>f().pl_gearworks0,5000);A('走過去踩開了踩板 '+f().pl_gearworks0+' '+st.grid[RY+3][RX+16],f().pl_gearworks0&&st.grid[RY+3][RX+16]==='k');
e.life=0.1;await W(300);A('散架後不見 '+e.state,e.state==='rest'&&e.under&&!e.dead);await W(3200);A('原位再出來 '+e.state+' '+Math.abs(e.x-e.hx).toFixed(0),e.state!=='rest'&&!e.under);
M.plates=old;delete f().pl_gearworks0;st.grid[RY+3][RX+16]=c0;
// 拼裝兵震波
clear();e=put('kitbot',10,7);at(3,3,0);await W(100);await until(()=>!e.under,8000);p.x=e.x+30;p.y=e.y;p.hp=20;p.inv=0;const r=await until(()=>p.hp<20,6000);A('拼裝兵砸地打得到人 '+p.hp+' '+e.state,r);
return L.join('\n');
