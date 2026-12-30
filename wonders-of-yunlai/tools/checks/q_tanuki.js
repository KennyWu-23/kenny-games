// q_tanuki.js：小狸妖變的石頭——每一處照妖鏡都照得跑、路通了、記得住、跑掉時不穿牆、不擋人
const FL=st.flags,P=st.p,T=16;P.items=(P.items||[]).concat('mirror');P.item='mirror';
const WHERE=[['river',37,20,2],['frost',33,25,1],['desert',25,17,1],['mountain',3,19,1],['tomb',5,17,1],['sandcity',49,21,4],['cloudpalace',9,45,2]];
for(const [m,x,y,n] of WHERE){await go(m,x,y+2);st.dialog=null;st.ents.forEach(e=>{if(e.enemy)e.dead=true});await W(80);const Q=()=>{let c=0;for(let j=-2;j<4;j++)for(let i=-2;i<4;i++)if((st.grid[y+j]||'')[x+i]==='Q')c++;return c};const q0=Q();
 let ok=false;for(const [dx,dy] of [...(m==='river'?[[-2,0]]:[]),[0,2],[0,3],[0,-1],[0,-2],[2,0],[-1,0],[-2,0],[3,0],[2,1]]){const X=(x+dx)*T+8,Y=(y+dy)*T+12;if(D.canStand(X,Y)){P.x=X;P.y=Y;ok=true;break}}
 P.mp=100;P.inv=999;await key('KeyX');await W(100);const L0=st.ents.filter(e=>e.type==='tanuki'),k=L0.length,bad=[];const T0=st.t;while(L0.some(e=>!e.dead)&&st.t-T0<6){st.dialog=null;for(const e of L0)if(!e.dead){const c=(st.grid[Math.floor((e.y-2)/T)]||'')[Math.floor(e.x/T)];if('owK#QT'.includes(c))bad.push(c)}await W(25)}
 const keep=Q();await go('hub',19,14);await go(m,x,y+2);await W(60);A(`${m} ${x},${y}：石頭 ${q0} 顆、照出 ${k} 隻、剩 ${keep}、回來還是通的 ${Q()} 站 ${ok} 剩活的 ${L0.filter(e=>!e.dead).map(e=>[e.tx,e.ty,e.n,e.dir,e.vy,e.x|0,e.y|0,e.gx|0,e.gy|0].join('_'))} ${bad.length?'穿過 '+[...new Set(bad)]:''}`,ok&&q0>=n&&k>=n&&keep===0&&Q()===0&&!bad.length&&L0.every(e=>e.dead));}
return L.join('\n')
