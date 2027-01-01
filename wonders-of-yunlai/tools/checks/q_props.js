// 擺設穿模：每張地圖的擺設、任務道具，圖最下面那一排（貼地的底座）如果走得進去就列出來
const o=[],T=16,seen={};const acc={},PX=new Proxy({},{get:(t,q)=>{acc[q]=1;return 2}});
for(const k in G.maps){const d=G.maps[k];if(d.dungeon)continue;
 for(const on of[0,1]){for(const q in st.flags)if(!/^(vis_|qv|ver_)/.test(q))delete st.flags[q];if(on){for(const q in acc)delete acc[q];for(const e of d.ents)if(e.when)try{e.when(PX)}catch(_){}for(const q in acc)st.flags[q]=2}
  const E=d.ents.filter(e=>e.type==='prop'&&(!e.when||e.when(st.flags))).map(e=>[e.k,e.x,e.y,'任務']).concat(on?[]:(d.decor||[]).map(e=>[...e.slice(0,3),'擺設']));if(!E.length)continue;
  const e0=(d.exits||[])[0]||{x:5,y:5};D.loadMap(k,2,2,0);
  for(const [n,x,y,w] of E){const P=G.world.propOf({k:n,x:x*T+8,y:y*T+14});if(P.flat)continue;const im=P.img.fr?P.img.fr[0]:P.img,g=im.getContext('2d').getImageData(0,0,im.width,im.height).data,R=im.width/G.iw(im);
   let y1=im.height-1;const row=yy=>{let a=1e9,b=-1;for(let xx=0;xx<im.width;xx++)if(g[(yy*im.width+xx)*4+3]>120){a=Math.min(a,xx);b=xx}return[a,b]};while(y1>0&&row(y1)[1]<0)y1--;
   let a=1e9,b=-1;for(let j=0;j<8*R;j++){const[q,z]=row(Math.max(0,y1-j));a=Math.min(a,q);b=Math.max(b,z)}
   const X0=(P.x+a/R)/1.5,X1=(P.x+b/R)/1.5,Y1=(P.yy+y1/R)/1.5;let c=0,N=0,hit=[];
   for(let X=X0+4;X<=X1-4;X+=2)for(let Y=Y1-8;Y<=Y1-2;Y+=2){N++;if(D.canStand(X,Y)){c++;hit.push(Math.round(X)+','+Math.round(Y))}}
   if(c){const key=k+n+x+y;if(seen[key])continue;seen[key]=1;o.push(`${k} ${w} ${n} (${x},${y}) 底座寬 ${((X1-X0)/T).toFixed(1)} 格，走得進去 ${Math.round(c/N*100)}%（底座 x ${Math.round(X0)}～${Math.round(X1)}、y ${Math.round(Y1)}）${[...new Set(hit)].slice(0,99).map(h=>h.split(',')[0]).filter((v,i,A)=>A.indexOf(v)===i).join(' ')}／y ${[...new Set(hit.map(h=>h.split(',')[1]))].join(' ')}`)}}}}
return o.length+' 個\n'+o.join('\n');
