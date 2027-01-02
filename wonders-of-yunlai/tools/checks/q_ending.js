// q_ending.js：決戰前幻天魔君說話（只說一次）、打倒後存好檔、字幕播完回到雲來鎮，鎮上的人說破關後的話
for(let i=0;i<10;i++)localStorage.removeItem('kenny_games_adventure_slot'+i);st.slotI=null;
beat('cellar','palace','lavacave','icepalace','tomb','sandcity','tower','bogcave','gearworks');
const slots=()=>Array.from({length:10},(_,i)=>JSON.parse(localStorage.getItem('kenny_games_adventure_slot'+i)||'null')).map((s,i)=>s&&s.map+(s.flags.cleared?'·破關':'')).filter(Boolean).join(',');
const bd=G.maps.cloudpalace.ents.find(e=>e.type==='boss'&&!e.guard),boss=()=>st.ents.find(e=>e.boss&&!e.guard);
const enter=async()=>{D.loadMap('cloudpalace',bd.x,bd.y+4,1);st.p.hp=st.p.maxHp;let s='';for(let i=0;i<500&&!(boss()&&boss().state==='hover'&&boss().st>0.5);i++){st.p.inv=9;if(st.dialog)s+=await read();await S(12)}return s};
let s=await enter();L.push('   '+s);A('開打前魔君和主角說話',s.includes('[demon]')&&s.includes('[hero]')||s.includes('[demon]')&&/碎片我一片/.test(s));
s=await enter();A('重打不再說',!s.includes('珠子的光'));
f().demonMet=false;f().s_festival=2;s=await enter();A('燈會辦過，換一句',s.includes('六盞燈'));f().s_festival=0;
const b=boss();for(let i=0;i<20&&!b.dying&&!b.dead;i++){Object.assign(b,{vis:1,riseT:0,state:'stun',stunT:9,phase:3,tough:0,flash:0,under:false,mist:false,barrier:false,layers:0,hp:0.01});D.damage(b,5,st.p.x,st.p.y,'swing');await W(60)}
for(let i=0;i<400&&!f().cleared;i++)await S(10);
s='';for(let i=0;i<500&&st.mode!=='ending';i++){if(st.dialog)s+=await read();await S(10)}L.push('   '+s);
A('字幕開始時已經存好（'+slots()+'）',slots()==='hub·破關');A('結局的話',s.includes('大家還記得彼此'));
for(let i=0;i<400&&st.mode==='ending'&&!st.fade;i++)await key('KeyZ');for(let i=0;i<300&&(st.mode==='ending'||st.fade);i++)await S(10);await S(300);if(st.dialog){const q=await read();A('結局後只會有第一次得到紋章的說明（測試直接跳到最後才會出現）',q.includes('紋'))}
A('字幕之後回到雲來鎮 '+st.mode+' '+st.map,st.mode==='play'&&st.map==='hub'&&!st.dialog);A('站的地方走得動',[[4,0],[-4,0],[0,4],[0,-4]].filter(([x,y])=>D.canStand(st.p.x+x,st.p.y+y)).length>=2);
const x0=st.p.x,y0=st.p.y;await key('ArrowDown',250);await key('ArrowLeft',250);A('走得動',Math.hypot(st.p.x-x0,st.p.y-y0)>4);
L.push('   見過土地公的記號 '+Object.keys(f()).filter(k=>/tudi|token|met/i.test(k)));s=await talk('tudi');s=await talk('tudi');s=await talk('tudi');L.push('   '+s);A('土地公恭喜',/恢復太平/.test(s));s=await talk('tudi');L.push('   '+s);A('土地公第二次不重複、會補滿',/亮堂堂/.test(s));s=await talk('tudi',1);L.push('   '+s);A('問漏掉什麼',/老夫想想|補滿/.test(s));
for(const e of st.ents.filter(e=>e.type==='npc'&&e.id!=='tudi').slice(0,14)){const o=await poke(e)?await read():'(碰不到)';L.push('   '+e.id+'：'+o.slice(0,70))}
return L.join('\n');
