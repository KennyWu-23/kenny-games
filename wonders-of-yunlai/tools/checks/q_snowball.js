// 滑冰比賽換成小雪球發：邀約、拒絕、平常的話、小狼線索、雪妞的雪人任務
const FL=st.flags,Q0=G.quests;FL.boss_cellar=FL.boss_palace=FL.boss_lavacave=true;
const ta=async(id,pick)=>{st.dialog=null;await poke(npc(id));const s=await read(pick);await W(300);let t=s;if(st.dialog)t+='／'+await read(pick);await W(200);return t};
await go('hotspring',30,18);
await W(1200);st.dialog=null;await W(500);A('頭上有「！」',!!Q0.mark('snowball'),[st.mode,!!st.dialog,!!st.fade,FL.s_skate,FL.skateNo,FL.s_wolf].join());
let s=await ta('snowball',1);A('第一次就問滑冰',/追得上我/.test(s),s.slice(0,60));A('拒絕後沒開始',!FL.s_skate&&FL.skateNo===1,st.map);
await W(500);A('拒絕後「！」收掉',!Q0.mark('snowball'));
s=await ta('snowball',1);A('先講平常的話、再問要不要比',/小孩|雪球/.test(s)&&/追得上我/.test(s)&&!/^你會滑冰/.test(s),s.slice(0,90));
FL.skateNo=0;FL.boss_icepalace=true;FL.s_wolf=1;await W(500);
s=await ta('snowball',1);A('找小狼時先講線索、不問滑冰',/嗚/.test(s)&&!/滑冰/.test(s),s.slice(0,60));A('線索有記下來',!!FL.a_wolf);
s=await ta('snowball',1);A('線索講完才問滑冰',/追得上我/.test(s),s.slice(0,40));
FL.s_snowman=0;s=await ta('snowkid',0);A('雪妞只談雪人',/雪人/.test(s)&&!/滑冰|旗子/.test(s),s.slice(0,60));A('雪人任務接到了',FL.s_snowman===1,FL.s_snowman);
s=await ta('snowkid',1);A('雪妞再講也不提滑冰',!/滑冰|旗子/.test(s),s.slice(0,40));
FL.s_snowman=2;s=await ta('snowkid',1);A('雪人做完後雪妞也不提滑冰',!/滑冰|旗子/.test(s),s.slice(0,40));
FL.s_skate=1;FL.skateWin=1;s=await ta('snowball',1);A('接過以後還能再比',/再來比滑冰/.test(s),s.slice(0,90));
await go('hotspring',30,18);await W(400);const P=st.p,x=P.x,y=P.y;for(const [c,n] of [['ArrowDown','下'],['ArrowLeft','左'],['ArrowUp','上'],['ArrowRight','右']]){dispatchEvent(new KeyboardEvent('keydown',{code:c}));await W(300);dispatchEvent(new KeyboardEvent('keyup',{code:c}));}
A('比完回來的位置走得動',Math.hypot(P.x-x,P.y-y)>0||P.moved!==0,[x,y,P.x,P.y].map(v=>v|0).join());
return L.join('\n');
