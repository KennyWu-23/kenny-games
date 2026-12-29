// q_float.js：釣魚的浮標不可以壓在岸上：每張能釣魚的地圖，每個岸邊方向站三個位置都拋一次，四周 4 點內都要是水；收線拉過來也一樣
G.noDraw=G.noAhead=true;st.flags.rod=true;const water=(x,y)=>(st.grid[Math.floor(y/16)]||[])[Math.floor(x/16)]==='~',near=(x,y)=>[[-4,0],[4,0],[0,-5],[0,3]].every(([a,b])=>water(x+a,y+b));
for(const m of Object.keys(G.maps).filter(k=>G.maps[k].fishSpot)){await go(m,G.maps[m].w>>1,G.maps[m].h>>1);st.ents.length=0;const g=st.grid;let n=0,no=0,bad=[],rb=[];
 for(let Y=1;Y<g.length-1;Y++)for(let X=1;X<g[0].length-1;X++)for(const [i,[dx,dy]] of DV.entries()){if((g[Y+dy]||[])[X+dx]!=='~'||g[Y][X]==='~')continue;
  for(const o of [-6,0,6]){const x=X*16+8+(dy?o:0),y=Y*16+10+(dx?o:0);if(!D.canStand(x,y))continue;st.p.x=x;st.p.y=y;st.p.dir=i;st.fishing=null;D.startFishing();const f=st.fishing;if(!f){no++;L.push("   拋不出去 "+[m,X,Y,i,o]);continue}n++;if(!near(f.bx,f.by))bad.push([X,Y,i,o]+'');}}
 st.fishing=null;A(m+' 拋竿 '+n+' 次，浮標靠岸太近 '+bad.length+(bad.length?' '+bad.slice(0,5).join(' | '):'')+'；拋不出去 '+no,n>0&&!bad.length)}
return L.join('\n');
