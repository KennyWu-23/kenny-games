// q_skip.js：跳關的代價——沼澤兩道毒沼：走的過不去、飛雲履硬闖過得去但會扣血、在毒泥裡跳不起來、風火輪一口氣衝過去不扣血；千機城北邊的輸送帶：沒有風火輪上不去；毒瘴洞小妖怪扣一顆半心、三間清房分兩波；沼澤入口的提醒、土地公照實際打倒的順序稱讚
const FL=st.flags,P=st.p,T=16,KE=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c})),clr=()=>st.ents.forEach(e=>{if(e.enemy&&e.type!=='xbow')e.dead=true});
['cellar','palace','lavacave','icepalace'].forEach(k=>FL['boss_'+k]=true);FL.token=FL.gateOpen=FL.met=true;FL.lampN=9;delete FL.poisonpearl;delete FL.wheel;P.items=(P.items||[]).concat(['cloud','ice','vase']);
for(const hero of[0,1]){P.hero=hero;const N=hero?'小雨 ':'小飛 ';
 delete FL.wheel;delete FL.swampWarn;st.dialog=null;D.loadMap('swamp',2,15,3);for(let i=0;i<40&&!st.dialog;i++)await W(50);A(N+'第一次進沼澤有提醒',!!st.dialog&&FL.swampWarn);st.dialog=null;P.x+=20;await W(150);A(N+'只提醒一次',!st.dialog);
 // x0：起跳前站的格子裡的位置（離水邊幾點）
 const cross=async(how,x0,x1,back)=>{P.leap=P.dash=null;P.kt=0;P.air=0;P.maxHp=P.hp=16;P.inv=0;P.psnT=P.psnTick=0;P.mp=100;P.x=x0;P.y=15*T+8;P.dir=3;P.safe=[x0,P.y];clr();st.dialog=null;await W(450);P.hp=16;const t0=st.t;KE('keydown','ArrowRight');let back_=0;const sf=P.x;
  while(st.t-t0<(how==='走'?2.6:5)&&P.x<x1+4){if(how==='跳'&&!P.leap&&(P.x>x0+back||st.t-t0>0.3)){P.item='cloud';D.useItem()}if(how==='衝'&&!P.dash){KE('keydown','KeyC');await W(20);KE('keyup','KeyC')}clr();await W(20);if(how!=='衝'&&P.kt>0)back_++}
  KE('keyup','ArrowRight');return{ok:P.x>=x1,lost:(16-P.hp)/2,t:st.t-t0,back:back_}};
 for(const[n,a,b]of[['第一道',9*T,14*T],['第二道',18*T,23*T]]){
  let r=await cross('走',a-6,b,0);A(`${N}${n} 走：過不去`,!r.ok);
  r=await cross('跳',a-16,b,4);A(`${N}${n} 飛雲履硬闖：過得去、扣 ${r.lost} 顆心（${r.t.toFixed(1)} 秒）`,r.ok&&r.lost>=0.5&&r.lost<=1.5);
  FL.wheel=true;r=await cross('衝',a-6,b,0);A(`${N}${n} 風火輪：過得去、扣 ${r.lost} 顆心`,r.ok&&r.lost===0);delete FL.wheel}
 P.leap=null;P.x=11*T;P.y=15*T+8;P.dir=3;P.item='cloud';D.useItem();A(N+'站在毒泥裡跳不起來',!P.leap);FL.poisonpearl=true;D.useItem();A(N+'有避毒珠就跳得起來',!!P.leap);P.leap=null;
 const climb=async how=>{P.leap=P.dash=null;P.air=0;P.x=22.5*T+8;P.y=13*T+12;P.dir=1;P.inv=999;await W(450);KE('keydown','ArrowUp');const t0=st.t;let mn=P.y;while(st.t-t0<(how==='衝'?4:3)&&P.y>4*T){if(how==='跳'&&!P.leap){P.item='cloud';P.mp=100;D.useItem()}if(how==='衝'&&!P.dash){KE('keydown','KeyC');await W(20);KE('keyup','KeyC')}clr();st.dialog=null;mn=Math.min(mn,P.y);await W(20)}KE('keyup','ArrowUp');return[P.y<=4*T,(mn/T).toFixed(1)]};
 await go('gearcity',22,13);for(const how of['走','跳','衝']){if(how==='衝')FL.wheel=true;const[o,m]=await climb(how);A(`${N}輸送帶 ${how}：${o?'上得去':'上不去'}（最高第 ${m} 排）`,o===(how==='衝'))}delete FL.wheel;
 P.x=22.5*T+8;P.y=8*T;P.dir=3;P.leap=null;P.item='cloud';D.useItem();const d0=!!P.leap;P.leap=null;P.dir=0;D.useItem();A(N+'輸送帶上順著跳還是可以',!!P.leap&&d0!==null);P.leap=null;delete FL.poisonpearl}
// 毒瘴洞：兩波、傷害
for(const[n,rx,ry]of[['寶物房',4,3],['蛙巢',4,4],['西支流底',0,4]]){for(const k in FL)if(k.startsWith('clr_bogcave'))delete FL[k];await go('bogcave',rx*20+10,ry*12+9);await W(100);const a=st.ents.filter(e=>e.enemy&&!e.dead).length,q=st.waveQ.length;clr();await W(200);const b=st.ents.filter(e=>e.enemy&&!e.dead),bad=b.filter(e=>e.type!=='leech'&&!D.canStand(e.x,e.y)).length,done=FL['clr_bogcave_'+rx+','+ry];clr();await W(200);A(`${n}：第一波 ${a} 隻、第二波 ${b.length} 隻都站得下，打完才算清房`,q===3&&b.length===3&&!bad&&!done&&FL['clr_bogcave_'+rx+','+ry])}
{await go('bogcave',52,8);await W(100);const e=st.ents.find(q=>q.enemy&&!q.dead);P.maxHp=P.hp=16;P.inv=0;P.kt=0;const t0=st.t;while(P.hp===16&&st.t-t0<4){e.x=P.x;e.y=P.y;P.inv=Math.min(P.inv,0);await W(20)}A(`毒瘴洞 ${e.type} 碰到扣 ${(16-P.hp)/2} 顆心`,P.hp===13)}
// 土地公
const tk=async()=>{st.dialog=null;await go('hub',19,14);await poke(npc('tudi'));const s=await read(0);await W(300);if(st.dialog)await read(0);st.hold=null;return s};P.gourds=[];
FL.boss_bogcave=true;FL.lastBoss='boss_bogcave';delete FL.tudiSaid;let s=await tk();s+=await tk();A('先打蟾蜍王：稱讚蟾蜍王、下一站還是古墓',/連蟾蜍王都打倒/.test(s)&&/荒墳坡/.test(s)&&!/連霜狼/.test(s),s.slice(0,60));
['tomb','sandcity','tower'].forEach(k=>FL['boss_'+k]=true);FL.lastBoss='boss_tower';s=await tk();A('再打到雷鼓獸：稱讚雷鼓獸、下一站千機城',/連雷鼓獸都打倒/.test(s)&&/千機城/.test(s)&&!/連蟾蜍王/.test(s));
return L.join('\n')
