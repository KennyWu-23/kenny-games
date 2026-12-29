// q_fall.js：踩空：先播掉下去的動畫、播完才扣血、回到站得穩的地方；無敵時不扣血；掉的時候不會被妖怪打；雲海、浮雲、破洞也要正常
const p=st.p,T=16,dn=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),up=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c}));p.maxHp=20;
const spots=[];for(const m of['gearworks','skyway','cloudpalace','tomb']){D.loadMap(m,3,3,0);await W(30);const g=st.grid,hit={};for(let y=2;y<g.length-2;y++)for(let x=2;x<g[0].length-2;x++){const c=g[y][x];if('0;'.includes(c)&&!hit[c]&&g[y][x-1]!==c&&D.canStand((x-1)*T+4,y*T+12)&&D.canStand((x-2)*T+8,y*T+12)&&!'0;:~&l'.includes(g[y][x-1]+'')&&Math.floor((x-2)/20)===Math.floor(x/20)){hit[c]=1;spots.push([m,x,y,c])}}}
for(const[m,x,y,c]of spots)for(const inv of[0,3]){D.loadMap(m,x-2,y,0);await W(700);st.dialog=null;st.ents=st.ents.filter(e=>!e.enemy);p.x=(x-1)*T+4;p.y=y*T+12;p.hp=20;p.inv=inv;await W(40);const r0=st.t;dn('ArrowRight');let k=0;while(!p.hole&&k++<200)await S(5);up('ArrowRight');
 if(!p.hole){A(m+' '+c+' 沒掉下去 '+x+'/'+y,0);continue}const sky=p.hole.sky,t0=st.t;let early=0;while(p.hole&&st.t-t0<3){if(p.hp<20)early=1;await S(4)}const dt=st.t-t0;await W(sky?120:900);
 A(m+' '+c+(inv?' 無敵':'')+(sky?'':'（掉到下一層）')+'：動畫 '+dt.toFixed(2)+' 秒，播完扣 '+(20-p.hp)+'，站得穩 '+D.canStand(p.x,p.y),!early&&D.canStand(p.x,p.y)&&(20-p.hp)===(sky&&!inv?2:0))}
return L.join('\n');
