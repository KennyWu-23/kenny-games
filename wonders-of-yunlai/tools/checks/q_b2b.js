// 第 2 批新妖怪：紙人、沙狐賊
const p=st.p,RX=40,RY=24,put=(type,x,y,o)=>{const e=D.spawn(Object.assign({type,x:RX+x,y:RY+y},o));e.t=0;st.ents.push(e);return e};
const at=(x,y,d)=>{p.x=(RX+x)*16+8;p.y=(RY+y)*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
const clear=()=>{st.ents=st.ents.filter(e=>!e.enemy&&!['shot','pick','wave','bomb'].includes(e.type));st.toast=null};
await go('gearworks',50,30);await W(200);const kills=t=>(f().kills||{})[t]||0,until=async(ms,c)=>{const a=st.t;while(st.t-a<ms/1000&&!c())await W(30);return c()};
// ── 紙人 ──
clear();let e=put('paperdoll',11,3);at(5,3,3);await until(2000,()=>e.state==='flat');let x=e.x;await W(800);A('紙人：面對它 → 變薄、不動 '+e.state+' 移動 '+Math.round(e.x-x),e.state==='flat'&&e.x===x);
let h=e.hp;D.damage(e,2,p.x,p.y,'crescent');D.damage(e,1,p.x,p.y,'swing');A('薄的時候砍不到 '+h+'→'+e.hp,e.hp===h);
p.dir=2;x=e.x;await W(900);A('轉身 → 靠過來 '+Math.round(x-e.x)+' 主角扣 '+(20-p.hp),x-e.x>20);
await until(5000,()=>e.state==='raise');A('到背後舉手 距離 '+Math.round(Math.hypot(e.x-p.x,e.y-p.y)),e.state==='raise');p.dir=3;h=e.hp;D.attack();await W(330);A('回頭揮：打得到 '+h+'→'+e.hp,e.hp===h-1||e.dead);D.attack();await W(200);A('第二下 '+e.hp+' '+e.state,e.dead);
clear();e=put('paperdoll',9,3);at(6,3,2);await until(9000,()=>p.hp<20);A('一直不理它會被拍一下，扣 '+(20-p.hp),p.hp<20);
clear();const Q3=[0,1,2].map(i=>put('paperdoll',8+i*2,3));at(5,3,3);n=kills('paperdoll');await W(900);D.damage(Q3[0],1,p.x,p.y,'flame');await until(2500,()=>Q3.every(q=>q.dead));A('火一燒，旁邊的也燒掉 '+Q3.map(q=>+!!q.dead).join('')+' 算 '+(kills('paperdoll')-n),Q3.every(q=>q.dead)&&kills('paperdoll')===n+3);
clear();e=put('paperdoll',8,3);at(5,3,3);await W(1200);D.damage(e,2,p.x,p.y,'bolt');h=e.hp;await W(300);D.damage(e,1,p.x,p.y,'swing');A('淋濕了變不薄，打得到 '+h+'→'+e.hp,e.hp===h-1);
var n;
// ── 沙狐賊 ──
clear();p.money=37;f().foxLoot=0;e=put('sandfox',9,3);e.cd=0;at(5,3,3);await until(6000,()=>e.got);A('沙狐賊：偷了 '+e.got+' 兩，剩 '+p.money+'，主角扣血 '+(20-p.hp),e.got===10&&p.money===27&&p.hp===20);A('提示：'+(st.toast&&st.toast.s),!!st.toast);
let seen={};{const a=st.t;let far=0;while(st.t-a<14){seen[e.state]=1;far=Math.max(far,Math.hypot(e.x-p.x,e.y-p.y));await W(60)}A('之後的樣子 '+Object.keys(seen).join('、')+' 最遠 '+Math.round(far)+' 錢 '+p.money,seen.run&&seen.dig&&seen.gloat&&p.money===27)}
await until(8000,()=>!e.under);e.state='pant';e.st=0;D.damage(e,1,p.x,p.y,'swing');e.flash=0;n=kills('sandfox');D.damage(e,1,p.x,p.y,'swing');A('打倒：錢 27→'+p.money+'（偷的 10＋私房錢 10）'+(st.toast&&st.toast.s),e.dead&&p.money===47&&kills('sandfox')===n+1);
clear();e=put('sandfox',9,3);D.damage(e,3,p.x,p.y,'swing');A('同一隻再打倒：不再多給 '+p.money,p.money===47);
clear();p.money=4;e=put('sandfox',9,3);e.cd=0;at(5,3,3);await until(6000,()=>e.got);A('只有 4 兩就偷 4 兩 '+p.money,p.money===0&&e.got===4);
clear();p.money=0;e=put('sandfox',9,3);e.cd=0;at(5,3,3);await W(2500);A('身上沒錢就不靠過來偷 '+e.state,e.state==='prowl');p.money=50;p.cloak=9;e.x=p.x+40;await W(1200);A('隱身衣：看不到人 '+e.state,e.state==='prowl'&&p.money===50);p.cloak=0;
// 真的追得到嗎：主角用走的追（每秒 72），追上了才揮
clear();p.money=50;f().foxLoot=0;e=put('sandfox',9,5);e.cd=0;at(5,5,3);let hits=0,rt=0;const a=st.t;while(!e.dead&&st.t-a<40){if(e.got&&!rt)rt=st.t+0.35;if(rt&&st.t<rt){await W(50);continue}if(e.under||(!e.got&&e.state!=='prowl')){await W(50);continue}const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<20&&!(e.flash>0)){p.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);D.attack();hits++;await W(300);continue}const s=72*0.05;if(D.canStand(p.x+dx/d*s,p.y))p.x+=dx/d*s;if(D.canStand(p.x,p.y+dy/d*s))p.y+=dy/d*s;await W(50)}A('走路追：'+(st.t-a).toFixed(1)+' 秒、揮 '+hits+' 下打倒，錢 '+p.money,e.dead);
return L.join('\n');
