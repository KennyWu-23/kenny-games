for(const m in G.maps){const d=G.maps[m],H=[];const F=(k,a)=>{for(const s of a||[])for(const q of s.set||[])if('Su'.includes(q[2]))H.push([q[0],q[1],q[2],k])};F('switches',d.switches);F('mechs',d.mechs);F('lamps',d.lamps);F('posts',d.posts);F('plates',d.plates);F('gears',d.gears);for(const h of d.hidden||[])if('Su'.includes(h.to))H.push([h.x,h.y,h.to,'hidden']);
for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++)if('Zv'.includes(d.base[y][x])&&((d.exits||[]).concat((d.stairs||[]).flatMap(s=>[{x:s[0],y:s[1]},{x:s[2],y:s[3]}]))).some(e=>e.x===x&&e.y===y))H.push([x,y,d.base[y][x],'蓋著']);
for(const s of d.stairs||[])for(const [x,y] of [[s[0],s[1]],[s[2],s[3]]])if(!'Su'.includes(d.base[y][x]))H.push([x,y,d.base[y][x],'stairs 還沒露出來']);
for(const [x,y,c,k] of H){const R=[];for(let j=-4;j<=4;j++){let s='';for(let i=-6;i<=6;i++)s+=(d.base[y+j]||[])[x+i]||' ';R.push(s)}L.push(m+' '+c+' '+x+','+y+' '+k+'\n   '+R.join('\n   '))}}
return L.join('\n')
