// 每種妖怪擺在主角四周，比對「刀光掃到身體」和「判定打到」
G.beasts.sync=true;
L.push('有新判定 '+!!D.swingAt);const BOSS=new Set('catfish crow wolf toad mecha demon general queen drum bamboo'.split(' ')),ARC=[[0.625,2.517],[3.766,5.658],[4.279,2.004],[-1.138,1.138]],NM=['下','上','左','右'];
const keys=Object.keys(G.beasts.BEAST).filter(k=>!BOSS.has(k)&&G.beasts.BEAST[k].acts.includes('idle'));
// 刀光掃過的範圍（世界座標，相對腳底）：從身體中間到弧的外緣
const inArc=(d,x,y)=>{const go=2.3,cx=DV[d][0]*go,cy=-7.3+DV[d][1]*go*0.6,u=(x-cx)/21.3,v=(y-cy)/17;if(u*u+v*v>1)return false;let a=Math.atan2(v,u);const lo=Math.min(...ARC[d]),hi=Math.max(...ARC[d]);while(a<lo)a+=Math.PI*2;return a<=hi};
// 拼裝兵的零件、滾動的雪獾這種不是單獨一種妖怪，直接叫會出錯：略過，最後列出名字
const ALIAS=k=>k==='wolfA'||k==='tiangouS'||k==='guardC'||k==='turretW'||k==='stormletD'||k==='molehole'?'kappa':k,skip=[];for(const k of keys.slice())try{G.beasts.pick({type:ALIAS(k),enemy:true,x:0,y:0,t:0,state:'idle',hx:0,hy:0,kvx:0,kvy:0,wind:0,dash:0},st.t)}catch(e){skip.push(k);keys.splice(keys.indexOf(k),1)}
if(skip.length)L.push('略過 '+skip.join('、'));
const M=[0,1,2,3].map(()=>({see:0,miss:0,extra:0,map:{}})),bad=[];
for(const k of keys){let F;try{F=G.beasts.get(k,'idle',0,0)}catch(e){L.push('跳過 '+k);continue}
  const im=F.im,h=im.hd||1,c=im.getContext?im.getContext('2d').getImageData(0,0,im.width,im.height).data:im.d.data,pt=[];
  for(let y=0;y<im.height;y+=2)for(let x=0;x<im.width;x+=2)if(c[(y*im.width+x)*4+3]>150)pt.push([(x/h-F.at[0])/1.5,(y/h-F.at[1])/1.5]);
  let ks=0,km=0;for(let d=0;d<4;d++)for(let dy=-30;dy<=30;dy+=3)for(let dx=-33;dx<=33;dx+=3){
    if(dx*DV[d][0]+dy*DV[d][1]<(d<2?0:-3))continue;let n=0;for(const p of pt)if(inArc(d,p[0]+dx,p[1]+dy))n++;
    const see=n>pt.length*0.15,hit=D.swingAt?(st.p.dir=d,D.swingAt(st.p,{type:k==='wolfA'||k==='tiangouS'||k==='guardC'||k==='turretW'||k==='stormletD'||k==='molehole'?'kappa':k,enemy:true,x:st.p.x+dx,y:st.p.y+dy,t:0,state:'idle',hx:0,hy:0,kvx:0,kvy:0,wind:0,dash:0})):Math.abs(dx-DV[d][0]*13)<13&&Math.abs(dy-DV[d][1]*13)<13;
    const m=M[d],q=m.map[dx+','+dy]=m.map[dx+','+dy]||[0,0];if(see){m.see++;ks++;q[0]++;if(!hit){m.miss++;km++;q[1]++}}else if(hit)m.extra++}
  bad.push([k,km/ks])}
M.forEach((m,d)=>L.push('面向'+NM[d]+'：看起來打到 '+m.see+'，其中沒打到 '+m.miss+'（'+(m.miss/m.see*100).toFixed(0)+'%）；看起來沒碰到卻打到 '+m.extra));
bad.sort((a,b)=>b[1]-a[1]);L.push(bad.length+' 種，漏最多：'+bad.slice(0,14).map(b=>b[0]+' '+(b[1]*100).toFixed(0)+'%').join('、'));
L.push('面向右，每個位置漏掉的妖怪比例（0～9，. 是本來就碰不到；直的是上下距離）');for(let dy=-30;dy<=30;dy+=3){let s=String(dy).padStart(4)+' ';for(let dx=-3;dx<=33;dx+=3){const q=M[3].map[dx+','+dy];s+=q[0]<keys.length*0.3?' .':' '+Math.min(9,Math.floor(q[1]/q[0]*10))}L.push(s)}
return L.join('\n')
