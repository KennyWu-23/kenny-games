// q_camel.js：蜃氣沙漠走丟的三隻駱駝——周圍有空間（身體不壓到石頭、流沙）、主角摸得到、會回胡楊驛；流沙停下來會陷進去、穿飛雲履跳得過；寶箱拿得到
const FL=st.flags,P=st.p,T=16;['icepalace','quicksand'].forEach(k=>FL['boss_'+k]=true);FL.lanternTold=1;FL.s_lampPoplar=1;for(const i of [0,1,2])delete FL['g_camel'+i];
const clr=()=>{st.ents.forEach(e=>{if(e.enemy)e.dead=true});P.inv=999;st.dialog=null},at=(x,y)=>(st.grid[y]||'')[x];P.items=(P.items||[]).concat(['cloud','mirror','fan']);
await go('desert',19,15);clr();await W(200);const C=st.ents.filter(e=>e.type==='camel');A('三隻都在',C.length===3);
for(const c of C){const bad=[];for(let dx=-19;dx<=19;dx+=6)for(const dy of [-10,-2]){const g=at(Math.floor((c.x+dx)/T),Math.floor((c.y+dy)/T));if('oxyQA#C'.includes(g))bad.push(g)}A('駱駝 '+c.id+' 身體沒有壓到東西 '+bad,!bad.length);}
// 小狸妖從外面（北邊）照得到
P.x=25*T+8;P.y=16*T+12;P.dir=0;P.item='mirror';P.mp=100;await key('KeyX');await W(300);await read();A('從北邊照跑小狸妖、路通了',at(25,17)==='.');
// 流沙：站在中間不動會陷進去；北邊是崖壁，另外三個方向穿飛雲履都跳得到小島
P.x=3*T+8;P.y=23*T+12;P.safe=[T+8,23*T+12];P.sinkT=0;{const h=P.hp;P.inv=0;await W(2600);A('停在流沙中間會被吞下去、送回岸上 '+(P.x/T).toFixed(1),P.x<2*T&&P.hp<h)}
for(const [n,x,y,k,d] of [['西',1,23,'ArrowRight',3],['東',12,23,'ArrowLeft',2],['南',7,28,'ArrowUp',1]]){clr();
  
  P.x=x*T+8;P.y=y*T+12;P.safe=[P.x,P.y];P.sinkT=0;P.dir=d;if(n==='西')P.x=2*T-6;if(n==='東')P.x=12*T+6;if(n==='北')P.y=19*T-1;if(n==='南')P.y=28*T+8;P.item='cloud';D.useItem();await W(900);A(n+'邊跳得過 '+(P.x/T).toFixed(1)+','+(P.y/T).toFixed(1),at(Math.floor(P.x/T),Math.floor((P.y-3)/T))==='.'&&P.x>5*T&&P.x<9*T);}
for(const id of ['c_desert_gold','c_desert_heart']){const o=st.ents.find(e=>e.id===id);A('寶箱 '+id,o&&await poke(o));await read();await W(300);await read();}
for(const c of st.ents.filter(e=>e.type==='camel')){A('摸得到 '+c.id,await poke(c));await read();await W(200);A('回胡楊驛了',FL[c.id]===true);}
return L.join('\n')
