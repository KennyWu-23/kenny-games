// 紋章：固定心數才亮（小飛火紋 7 雲紋 9、小雨火紋 6 雲紋 8），打倒魔王才得到；紋章亮滅、揮擊放飛雲／水龍都要一致
const FL='cellar palace lavacave icepalace tomb sandcity tower bogcave gearworks cloudpalace'.split(' '),p=st.p,W=n=>S(n*17);let bad=0;
D.loadMap('riverbank' in G.maps?'riverbank':Object.keys(G.maps).find(k=>G.maps[k].out||/^(east|river|wild|bamboo)/.test(k))||'hub',19,14,0);await W(50);let sp=null;for(let y=6;y<st.grid.length-6&&!sp;y++)for(let x=6;x<st.grid[0].length-10&&!sp;x++){let ok=true;for(let k=0;k<7;k++)if(!D.canStand((x+k)*16+8,y*16+12))ok=false;if(ok)sp=[x*16+8,y*16+12]}
const key=(c,v)=>dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c}));
for(const hero of [0,1])for(const n of [1,2,3,4,5,6,7,9]){
  FL.forEach((k,i)=>{if(i<n)st.flags['boss_'+k]=true;else delete st.flags['boss_'+k]});st.flags.lampN=9;p.hero=hero;p.maxHp=8+2*n;
  const stage=Math.max(0,Math.min(3,Math.floor((n-(hero?0:1))/2))),G0=hero?12:14,G1=hero?16:18;
  for(const hp of [G0-1,G0,G1-1,G1,p.maxHp]){if(hp>p.maxHp)continue;st.dialog=st.hold=null;p.hp=hp;p.inv=99;p.atk=0;st.lampFx=null;st.ents=st.ents.filter(e=>e.kind!=='crescent');p.x=sp[0];p.y=sp[1];p.dir=3;st.ents=st.ents.filter(e=>!e.enemy);await W(4);
    const F=st.lampFx||[],on=[F[0]&&F[0][1]!==undefined&&F[0][0]&&stage>0,F[1]&&F[1][0]&&stage>1].map(Boolean),want=[stage>0&&hp>=G0,stage>1&&hp>=G1];
    let c=false,a=false;key('KeyZ',1);for(let k=0;k<8;k++){await S(16);if(k===3)key('KeyZ',0);c=c||st.ents.some(e=>e.kind==='crescent');a=a||p.atk>0}await W(20);if(!a){bad++;L.push('沒有揮出去 map='+st.map+' dlg='+!!st.dialog)}
    if(on[0]!==want[0]||on[1]!==want[1]||c!==want[1]){bad++;L.push(`NG 英雄${hero} 魔王${n} 血${hp}/${p.maxHp} 紋章${on} 應${want} 飛雲水龍${c}`)}}}
L.push(bad?bad+' 項不對':'紋章亮滅、飛雲水龍：全部 OK');
// 說明文字
for(const hero of [0,1])for(const [n,was] of [[3,0],[5,1],[7,2],[7,0]]){p.hero=hero;const m=n-hero;FL.forEach((k,i)=>{if(i<m)st.flags['boss_'+k]=true;else delete st.flags['boss_'+k]});st.flags.lampN=was;p.maxHp=8+2*m;p.hp=p.maxHp;st.dialog=null;for(let k=0;k<60&&!st.dialog;k++)await W(2);const d=st.dialog;L.push((hero?'龍女':'小飛')+' '+was+'→：'+(d?JSON.stringify(d.pages||d.pg||Object.values(d).find(Array.isArray)):'沒有說明'));st.dialog=null}
return L.join('\n')
