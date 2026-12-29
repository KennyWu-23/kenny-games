// 門兩側檢查：從「另一側」走過去要擋住、用對的東西開得了、開完走得過去、重新載入還是開著
G.noDraw=true;G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);
const step=(n=1)=>{for(let i=0;i<n;i++){ts+=1000/60;const f=F;f(ts)}},KD=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'];
const key=(c,v)=>dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c})),tap=c=>{key(c,true);step();key(c,false);step()};
const hold=(d,n)=>{key(KD[d],true);step(n);key(KD[d],false);step()};
const IT={z:'fire',I:'fire','(':'fire',Q:'mirror',M:'lamp',A:'fan',a:'vase','%':'ring'},NM={n:'小鑰匙門',N:'大門',q:'柵門','!':'石閘',m:'雷門','?':'齒輪閘','/':'齒輪開',z:'木柵','(':'毒菇',Q:'假石',M:'陰氣',A:'沙堆',Z:'石板'};
const st0=G.st;let bad=0;
for(const [m,d] of Object.entries(G.maps)){if(!d.dungeon)continue;const done=new Set();
 const reset=()=>{for(const k in st0.flags)if(k.includes('_'+m))delete st0.flags[k];st0.flags['ver_'+m]=d.ver;};
 for(let pi=0;pi<d.passes.length;pi++){const P=d.passes[pi];for(const i of [0,1]){const own=P[i],oth=P[1-i];const b=d.base,B='nNq!?/zIQMZAma(%',src=B.includes(b[own[1]][own[0]])?[own[0],own[1]]:B.includes(b[own[3]][own[2]])?[own[2],own[3]]:null;if(!src||b[oth[1]][oth[0]]==='h')continue;
  const vert=own[0]===oth[0],id=vert?`v${Math.floor(own[0]/20)},${Math.min(own[1],oth[1])}`:`h${Math.min(own[0],oth[0])},${Math.floor(own[1]/12)}`;if(done.has(id+i))continue;done.add(id+i);
  const c=b[src[1]][src[0]],into=vert?(own[1]>oth[1]?0:1):(own[0]>oth[0]?3:2);reset();
  const go=()=>{D.loadMap(m,oth[2],oth[3],into);for(const r of st0.grid)for(let q=0;q<r.length;q++)if(r[q]==='&')r[q]='k';const p=st0.p;p.items=Object.values(IT).concat('bomb');p.maxHp=p.hp=32;p.mp=100;p.inv=99;st0.dialog=null;st0.hold=null;st0.fade=null;const o=vert?[oth[2]-(oth[2]%20)+10,oth[3]]:[oth[2],oth[3]-(oth[3]%12)+7];p.x=o[0]*16+(vert?0:8);p.y=o[1]*16+(vert?14:8);st0.ents=st0.ents.filter(e=>!e.enemy&&e.type!=='block');step(2);return p};
  let p=go();const room0=st0.room.rx+','+st0.room.ry,seen=st0.grid[oth[1]][oth[0]];const R=[];if(seen!==c)R.push('另一側顯示'+seen);
  for(let k=0;k<3;k++){st0.dialog=null;p.inv=99;hold(into,40)}const solid=c!=='/';if(solid&&st0.room.rx+','+st0.room.ry!==room0)R.push('關著卻走過去了');
  if(solid&&(IT[c]||c==='n'||c==='N')){p=go();if(c==='n')st0.flags['keys_'+m]=1;if(c==='N')st0.flags['bk_'+m]=true;hold(into,30);st0.dialog=null;p.mp=100;
   if(IT[c]){p.item=IT[c];p.dir=into;tap('KeyX');for(let k=0;k<90;k++){st0.dialog=null;step()}}else{tap('KeyZ');hold(into,20)}
   if(st0.grid[src[1]][src[0]]===c)R.push('打不開@'+Math.round(p.x)+','+Math.round(p.y)+' 門'+oth[0]+','+oth[1]+' toast '+(st0.toast||{}).s+' 前'+[0,1,2].map(q=>st0.grid[oth[1]-1+q].slice(oth[0]-1,oth[0]+3).join('')).join('/')+' ents '+st0.ents.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<34).map(e=>e.type).join());if(c==='n'&&st0.flags['keys_'+m])R.push('鑰匙沒用掉');
   st0.dialog=null;p=go();if(st0.grid[oth[1]][oth[0]]===c)R.push('重新載入又關起來');for(let k=0;k<4;k++){st0.dialog=null;p.inv=99;hold(into,40)}
   if(st0.room.rx+','+st0.room.ry===room0&&!B.includes(st0.grid[own[1]][own[0]])&&!B.includes(st0.grid[oth[1]][oth[0]]))R.push('開了走不過去 '+Math.round(p.x)+','+Math.round(p.y)+' '+JSON.stringify([st0.grid[oth[1]][oth[0]],st0.grid[own[1]][own[0]],st0.grid[own[3]][own[2]]]));
   else if(st0.room.rx+','+st0.room.ry!==room0&&!D.canStand(p.x,p.y))R.push('過去後卡住')}
  if(R.length)bad++;L.push((R.length?'NG ':'OK ')+m+' '+(NM[c]||c)+' '+id+' 從'+room0+' '+R.join('、'))}}reset()}
L.push('問題 '+bad);return L.join('\n')
