// q_safe.js：魔王會不會被躲在柱子後面、角落就輕鬆打贏。主角站著不動（面向魔王一直揮），量 SEC 秒內挨幾下、打掉多少血、魔王原地卡住多久
// 前面加 const BS=['tomb',…]、PH=[1,3]
const SEC=24;G.noDraw=true;G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);const step=()=>{ts+=1000/60;const q=F;F(ts)},end=performance.now()+46000;
const KE=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c}));st.flags.poisonpearl=true;st.flags.lampN=0;for(const k of 'mfhint qshint qhint mtraphint dryHint demonMet lampSaid'.split(' '))st.flags[k]=true;
for(const m of BS)for(const ph of PH){const bd=G.maps[m].ents.find(e=>e.type==='boss'&&!e.guard),rx=Math.floor(bd.x/20)*20,ry=Math.floor(bd.y/12)*12,out=[];
 const g=G.maps[m].base,sol=[];for(let y=3;y<10;y++)for(let x=2;x<18;x++){const t=G.tiles[g[ry+y][rx+x]]||{};if(t.solid&&!'wq'.includes('')||t.solid)sol.push([x,y])}
 const P=[];for(const[x,y]of sol){const sx=x<10?-1:1,sy=y<6?-1:1;P.push(['柱外側',x+sx,y],['柱上下',x,y+sy],['柱斜後',x+sx,y+sy])}P.push(['左上角',1.5,2.6],['右上角',17.5,2.6],['左下角',1.5,9.6],['右下角',17.5,9.6],['左牆',1.5,6],['空地',6,6],['空地',13,9]);
 const seen={},best=[];for(const[nm,x,y]of P){let X=(rx+x)*16+8,Y=(ry+y)*16+14;if(performance.now()>end){L.push('時間到 '+m);break}
  for(const k in st.flags)if(/^clr_|^bk_|^boss_|^lt_/.test(k))delete st.flags[k];st.flags['ver_'+m]=G.maps[m].ver;const p=st.p;p.hero=0;p.maxHp=60;p.hp=60;p.items=['fire'];p.item='fire';p.kt=0;p.inv=0;st.dialog=null;st.fade=null;
  D.loadMap(m,bd.x,bd.y+4,1);for(let i=0;i<30;i++)step();const e=st.ents.find(o=>o.boss);if(!e)continue;if(/角|牆/.test(nm))for(let k=0;k<40&&!(D.canStand(X,Y)&&!(G.tiles[st.grid[Math.floor((Y-3)/16)][Math.floor(X/16)]]||{}).poison);k++){X+=x<10?3:-3;Y+=y<4?2:y>8?-2:0}if(!D.canStand(X,Y))continue;
  for(let i=0;i<400&&(e.state==='rise'||st.dialog);i++){p.inv=9;if(st.dialog){st.dialog.n=1e4;KE('keydown','KeyZ');step();KE('keyup','KeyZ')}step()}
  if(ph===3){e.hp=e.max*0.33;if(e.kind==='mecha')e.hp=e.max*0.32}else e.hp=e.max*0.99;p.inv=0;const h0=e.hp;let hit=0,lh=p.hp,stk=0,lx=e.x,ly=e.y,free=0,ps='';
  for(let i=0;i<SEC*60&&!e.dead&&!e.dying;i++){if(!(p.kt>0)){p.x=X;p.y=Y}if(st.dialog){st.dialog.n=1e4;KE('keydown','KeyZ');step();KE('keyup','KeyZ')}const dx=e.x-p.x,dy=e.y-p.y;p.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);if(i%24===0)KE('keydown','KeyZ');if(i%24===3)KE('keyup','KeyZ');if(!st.ents.includes(p))st.p;st.ents.forEach(o=>{if(o.type==='pick')o.dead=true});step();if(p.hp<lh)hit++;lh=p.hp=60;
   if(e.state==='walk'){if(Math.hypot(e.x-lx,e.y-ly)<0.05&&Math.hypot(e.x-p.x,e.y-p.y)>44)stk++}lx=e.x;ly=e.y;if(e.state!==ps){if(['stun','stuck','bonk','bump','daze'].includes(e.state))free++;ps=e.state}}
  best.push([nm+x+','+y,hit,(h0-Math.max(0,e.hp)).toFixed(0),(stk/60).toFixed(0),free,e.dying||e.dead?'打贏':''])}
 L.push('【'+m+' 第'+ph+'階段】站的地方：挨打／打掉血／卡住秒／自己撞暈');best.forEach(b=>L.push('  '+b[0]+'：'+b[1]+'／'+b[2]+'／'+b[3]+'／'+b[4]+' '+b[5]))}
return L.join('\n');
