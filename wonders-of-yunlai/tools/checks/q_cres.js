// q_cres.js：集氣往四方放出飛雲／水龍後馬上普通揮擊，也要放得出來；連揮時同時最多兩個
const p=st.p,FL='cellar palace lavacave icepalace tomb sandcity tower bogcave gearworks cloudpalace'.split(' ');FL.forEach(k=>st.flags['boss_'+k]=true);st.flags.lampN=9;
const dn=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),up=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c})),cr=()=>st.ents.filter(e=>e.kind==='crescent'&&!e.dead);
for(const hero of[0,1])for(const dir of[0,3]){D.loadMap('hub',19,14,0);await W(500);for(let i=0;i<4;i++){st.dialog=st.hold=null;st.lampFx=null;await W(60)}
 st.ents=[];p.hero=hero;p.maxHp=p.hp=30;p.inv=99;p.dir=dir;p.atk=0;p.chg=false;await W(100);
 dn('KeyZ');let k=0;while(!p.chg&&k++<300)await S(10);const t=st.t;while(st.t-t<2.5)await S(10);up('KeyZ');k=0;while(cr().length<4&&k++<60)await S(10);const four=cr().length;while(p.whirl>0)await S(5);
 const left=cr().length,old=new Set(cr());await key('KeyZ',40);k=0;let shot=0;while(k++<15&&!shot){shot=cr().filter(e=>!old.has(e)).length;await S(10)}
 A('主角'+hero+' 方向'+dir+'：集氣放出 '+four+' 個，揮擊時還剩 '+left+' 個，揮擊射出 '+shot,four===4&&left>0&&shot===1);
 let max=0,n=0;const seen=new Set();const t1=st.t;while(st.t-t1<2){await key('KeyZ',30);await W(60);const c=cr().filter(e=>!old.has(e));c.forEach(e=>seen.add(e));max=Math.max(max,c.length)}A('　連揮 2 秒：射出 '+seen.size+' 個，同時最多 '+max,max===2)}
return L.join('\n');
