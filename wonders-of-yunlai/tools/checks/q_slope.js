// q_slope.js：蜃氣沙漠 ↔ 赤焰谷的陡沙坡——滑下去之前赤焰谷那頭上不去；第一次滑下去有說明、綁好繩子；之後兩邊都能走；落點站得住、不會來回彈；兩塊告示牌離得夠遠
const FL=st.flags,P=st.p,T=16;const down=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),up=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c}));
const clr=()=>st.ents.forEach(e=>{if(e.enemy)e.dead=true}),till=async(f,s=6)=>{const t=performance.now();while(!f()&&performance.now()-t<s*1000)await S(5);return f()},idle=()=>!st.fade&&!P.climb;
delete FL.dvRope;await go('valley',35,2);clr();P.dir=1;down('ArrowUp');await W(900);up('ArrowUp');A('還沒滑過：赤焰谷這頭上不去',st.map==='valley'&&!FL.dvRope);
await go('desert',13,27);clr();P.y=28*T+8;down('ArrowDown');A('走到沙坡就往下滑',await till(()=>P.climb));up('ArrowDown');A('到了赤焰谷',await till(()=>st.map==='valley'));
let sl=await till(()=>P.climb);A('從崖上滑下來',sl&&P.climb.slip);await till(()=>st.dialog);A('滑到底有說明 '+(st.dialog&&st.dialog.pg.map(p=>p.join('')).join('｜')),!!st.dialog);
A('落在 (35,2)、站得住',Math.floor(P.x/T)===35&&Math.floor((P.y-3)/T)===2&&D.canStand(P.x,P.y));A('繩子記住了',FL.dvRope===true);{const s=JSON.parse(localStorage.getItem('kenny_games_adventure_slot0')||'null');A('存檔的位置在地上、不在崖壁裡 '+(s?s.map+' '+s.x+','+s.y:'（這次沒有存檔）'),!s||s.map!=='valley'||s.y>=40);}
await read();await W(600);A('說完還在赤焰谷',st.map==='valley'&&idle());
for(let i=0;i<2;i++){clr();P.x=35*T+4+i*8;P.y=2*T+14;down('ArrowUp');A('抓著繩子往上爬',await till(()=>P.climb&&!P.climb.slip));A('回到沙漠',await till(()=>st.map==='desert'));await till(idle);await W(500);up('ArrowUp');A('站在坡頂附近 '+(P.x/T).toFixed(1)+','+(P.y/T).toFixed(1),st.map==='desert'&&D.canStand(P.x,P.y));
clr();P.x=(13+i)*T+8;P.y=28*T+8;await W(100);down('ArrowDown');await till(()=>st.map==='valley');await till(()=>P.climb);A('第二次之後是抓著繩子下去',P.climb&&!P.climb.slip);await till(idle);up('ArrowDown');A('不再重複說明、腳踏實地',!st.dialog&&st.map==='valley'&&D.canStand(P.x,P.y));}
P.y=2*T+14;P.x=36*T+8;down('ArrowUp');await W(600);up('ArrowUp');A('旁邊那格不會誤觸',st.map==='valley'&&!P.climb);
await go('desert',10,12);const g=k=>st.ents.find(e=>e.type==='sign'&&JSON.stringify(e.text||(e.def||{}).text||'').includes(k)),a=g('流沙古城'),b=g('往西：千機城');A('兩塊告示牌隔開 '+(a&&b?Math.round(Math.hypot(a.x-b.x,a.y-b.y)/T*10)/10+' 格':'找不到'),a&&b&&Math.hypot(a.x-b.x,a.y-b.y)>6*T);
for(const s of [a,b])A('牌子讀得到',s&&await poke(s)&&!!(await read()));
return L.join('\n')
