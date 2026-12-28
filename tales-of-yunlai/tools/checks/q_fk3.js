G.noDraw=G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);const run=s=>{for(let i=0;i<s*60;i++){ts+=1000/60;const f=F;f(ts)}};
D.loadMap('hub',19,8,0);run(0.5);const tr={};let bad=0,badS='',says=new Set,maxS=0;
for(let i=0;i<1500;i++){run(0.2);let c=0;for(const id of ['waterboy','courier','fatkid','polegirl']){const e=npc(id),q=tr[id]||(tr[id]=[1e9,-1e9,1e9,-1e9,0]);q[0]=Math.min(q[0],e.x/16|0);q[1]=Math.max(q[1],e.x/16|0);q[2]=Math.min(q[2],e.y/16|0);q[3]=Math.max(q[3],e.y/16|0);if(e.mov)q[4]++}
 for(const e of st.ents){if(e.sayT>0){says.add((e.id||e.k)+':'+e.say);c++}if(e.type==='pet'){const t=G.tiles[(st.grid[Math.floor(e.y/16)]||[])[Math.floor(e.x/16)]]||{solid:1};if(t.solid||t.water){bad++;badS=e.k+Math.round(e.x/16)+','+Math.round(e.y/16)}}}maxS=Math.max(maxS,c)}
L.push('300 秒範圍 '+JSON.stringify(tr)+' 同時最多泡泡 '+maxS);L.push([...says].join(' / '));A('動物不站在牆或水裡 '+bad+badS,!bad);
A('阿牛走到兩頭',tr.waterboy[0]<=11&&tr.waterboy[1]>=27);A('阿快走到兩頭',tr.courier[0]<=16&&tr.courier[1]>=23);
for(const id of ['waterboy','courier','fatkid']){const w=npc(id);let n=0,ov=0,stuck=0,said='';for(let i=0;i<3000&&n<12;i++){run(0.05);if(!w.mov)continue;const o=[[0,14],[0,-14],[-18,0],[18,0]][w.face];st.p.x=w.x+o[0];st.p.y=w.y+o[1];if(!D.canStand(st.p.x,st.p.y)){st.p.x=19*16;st.p.y=8*16;continue}n++;run(1.2);if(w.say)said=w.say;if(Math.abs(w.x-st.p.x)<9&&Math.abs(w.y-st.p.y)<7)ov++;if(!DV.some(([a,b])=>D.canStand(st.p.x+a*3,st.p.y+b*3)))stuck++;st.p.x=19*16;st.p.y=8*16;run(1)}A(id+' 擋 '+n+' 次、疊住 '+ov+'、主角卡住 '+stuck+' '+said,n>5&&!ov&&!stuck)}
// 跟動物、攤子貼著走，不可以卡住；狗會轉過來
const dog=st.ents.find(e=>e.k==='dog');st.p.x=dog.x+26;st.p.y=dog.y;run(1);A('狗 '+dog.happy+' '+dog.say,dog.happy);const dx=dog.x;st.p.x=dog.x+5;run(0.6);A('狗會讓開 '+Math.round(Math.hypot(dog.x-st.p.x,dog.y-st.p.y)),Math.hypot(dog.x-st.p.x,dog.y-st.p.y)>9);
return L.join('\n');
