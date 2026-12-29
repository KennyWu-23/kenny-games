// 跟妖怪有關的任務：廣場的懸賞告示牌、說書先生的「妖怪誌」；新進度和舊存檔都要對
const T=D.BESTIARY.map(b=>b[0]),names=Object.fromEntries(D.BESTIARY.map(b=>[b[0],b[1]]));A('圖鑑 '+T.length+' 種',T.length===54);
const board=async()=>{await go('hub',21,18);st.list=null;st.dialog=null;await poke(st.ents.find(e=>e.type==='board'));await W(60);return st.list};
const Vis=['forest','river','valley','frost','grave','desert','mountain','swamp','gearcity','skyway'];
Object.assign(f(),{met:1,token:1,gateOpen:1,qv:2});Vis.forEach(v=>f()['vis_'+v]=true);f().kills={};
let l=await board();const rows=l.rows();A('懸賞 '+rows.length+' 張',rows.length===10);rows.forEach(r=>A('　'+r.label+'｜'+r.right+'｜'+r.desc,/0／\d/.test(r.label)));
const bounty=['mole','kappa','popmouse','snowbadger','paperdoll','sandfox','boltkid','webspider','kitbot','cloudram'];rows.forEach((r,i)=>A('　第 '+(i+1)+' 張是 '+names[bounty[i]],r.label.includes(names[bounty[i]])));
bounty.forEach(k=>f().kills[k]=9);const m0=st.p.money,g0=st.p.gourds.length;for(let i=0;i<10;i++){l=await board();l.pick(i);await W(60);if(st.dialog)await read();await W(400);await read()}A('全部領完：錢多了 '+(st.p.money-m0)+'、葫蘆瓶多了 '+(st.p.gourds.length-g0),st.p.money-m0===490&&st.p.gourds.length-g0===3);
l=await board();A('都是已領取',l.rows().every(r=>r.right==='已領取'));st.list=null;
// 真的打倒一隻會算一隻
f().kills={};for(const [m,x,y,k] of [['valley',30,22,'popmouse'],['mountain',22,18,'boltkid'],['swamp',30,16,'webspider'],['skyway',20,14,'cloudram']]){await go(m,x,y);await W(100);const e=st.ents.find(e=>e.type===k&&!e.twin);let n=0;while(n++<40&&!(f().kills[k]>0)){const o=[e,e.mate].find(o=>o&&!o.dead&&o.state!=='out')||e;st.p.inv=9;D.damage(o,2,o.x,o.y+12,'sword');await W(120)}A('打倒'+names[k]+' 算 '+(f().kills[k]||0)+' 隻',f().kills[k]===1)}
// 妖怪誌
const K=n=>{f().kills={};T.slice(0,n).forEach(k=>f().kills[k]=1)};K(0);await go('pp_tea',9,7);let s=await talk('teller');A('接任務：'+s.slice(-60),Q('monsterbook')===1&&s.includes('五十四種'));
K(15);await talk('teller');A('15 種 尋寶圖',f().tmap);const m1=st.p.money;K(30);await talk('teller');A('30 種 50 兩',f().mb30&&st.p.money-m1===50);
K(53);await talk('teller');A('53 種還沒完成',Q('monsterbook')===1);K(54);s=await talk('teller');A('54 種 降妖大師 '+s.slice(0,24),Q('monsterbook')===2);s=await talk('teller');A('之後講段子',!s.includes('續集'));
f().mbAll=false;s=await talk('teller');A('以前 45 種就完成的：再聊一次 '+s.slice(0,20),s.includes('續集'));s=await talk('teller');A('只聊一次',!s.includes('續集'));
return L.join('\n');
