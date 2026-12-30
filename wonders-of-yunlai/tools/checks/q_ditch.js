// q_ditch.js：蜃氣沙漠往千機城的毒水溝——沒有避毒珠時，用走的、飛雲履、風火輪、寒冰珠都過不去；有避毒珠走得過；從千機城回來落在沙地上
const FL=st.flags,P=st.p,T=16;['icepalace','quicksand','bogcave'].forEach(k=>FL['boss_'+k]=true);FL.wheel=true;delete FL.poisonpearl;P.items=(P.items||[]).concat(['cloud','ice']);
const clr=()=>st.ents.forEach(e=>{if(e.enemy)e.dead=true}),at=(x,y)=>st.grid[y][x];
await go('desert',8,15);clr();
for(let y=13;y<17;y++){let n=0;for(let x=1;x<9;x++)if(at(x,y)==='&')n++;A('第 '+y+' 排有 4 格毒水',n===4);}
const hold=async(c,ms)=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));await W(ms);dispatchEvent(new KeyboardEvent('keyup',{code:c}));await W(40)};
for(const [n,go1,min] of [['飛雲履',()=>{P.item='cloud';D.useItem()},45],['風火輪',()=>key('KeyC'),70]]){P.x=20*T;P.y=15*T;P.dir=2;clr();const x=P.x;await go1();await W(700);A(n+'在平地上真的有動 '+(x-P.x).toFixed(0),x-P.x>=min);}
// 每一排、兩個方向：先走到水邊，再試走、衝、跳、凍
for(const [dir,k,x0] of [[2,'ArrowLeft',8],[3,'ArrowRight',1]])for(let y=13;y<17;y++){
  const X=(dir===2&&y===16?7:x0)*T+8,Y=y*T+13;if(!D.canStand(X,Y)){L.push('-- 站不到 '+x0+','+y);continue}
  for(const how of y===14?['走','衝','跳','凍']:['跳']){P.x=X;P.y=Y;P.dir=dir;P.mp=100;P.inv=999;clr();st.dialog=null;await hold(k,650);const e=P.x;P.mp=100;
    if(how==='衝'){for(let i=0;i<2;i++){await key('KeyC');await W(600)}}
    if(how==='跳'){for(let i=0;i<2;i++){P.item='cloud';D.useItem();await W(700)}}
    if(how==='凍'){for(let i=0;i<2;i++){P.item='ice';P.mp=100;D.useItem();await W(700)}await hold(k,900)}
    const ok=dir===2?P.x>4.5*T:P.x<4.5*T;if(!ok||how==='跳')A(`${dir===2?'往西':'往東'} 第 ${y} 排 ${how} 過不去（水邊 ${e.toFixed(0)} → ${P.x.toFixed(0)}）`,ok&&st.map==='desert'&&at(Math.floor(P.x/T),Math.floor((P.y-3)/T))!=='&');}}
FL.poisonpearl=true;await go('desert',8,15);clr();const h=P.hp;P.inv=0;P.dir=2;dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowLeft'}));{const t=st.t;while(st.map==='desert'&&st.t-t<6)await W(50)}dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowLeft'}));await W(900);
A('有避毒珠：走得過，到千機城、沒扣血',st.map==='gearcity'&&P.hp===h);
P.x=39*T+8;P.y=14*T+14;await hold('ArrowRight',500);await W(1200);A('從千機城回來：站在沙地上 '+(P.x/T).toFixed(1)+','+(P.y/T).toFixed(1),st.map==='desert'&&at(Math.floor(P.x/T),Math.floor((P.y-3)/T))!=='&');
return L.join('\n')
