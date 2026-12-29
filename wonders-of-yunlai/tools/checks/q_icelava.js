// q_icelava.js：天外雲宮冰火台：河面凍成冰路、一路滑進熔岩：只能燙一次（扣一顆心），要回到停得住的地方，不可以一直滑回去；之後從冰路上澆熄熔岩、走得到對岸
const p=st.p,T=16,dn=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),up=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c}));p.maxHp=20;for(const k of['ice','water'])if(!p.items.includes(k))p.items.push(k);
D.loadMap('cloudpalace',6,6,3);await W(300);st.dialog=null;const g=st.grid,set=y=>{for(let j=2;j<11;j++)for(let x=11;x<17;x++)g[j][x]=x<12?'k':x<15?(j===y?'i':'~'):'l';st.cool={}};
for(const y of[3,9])for(const how of['放開','按住右','馬上按左']){set(y);st.ents=st.ents.filter(e=>!e.enemy&&e.type!=='shot');Object.assign(p,{x:11*T+4,y:y*T+11,dir:3,hp:20,inv:0,ivx:0,ivy:0,kt:0,safe:[11*T+4,y*T+11]});
 await W(30);dn('ArrowRight');let k=0;while(p.hp===20&&k++<900)await S(4);if(how!=='按住右')up('ArrowRight');if(how==='馬上按左')dn('ArrowLeft');const back=[(p.x/T).toFixed(1),(p.y/T).toFixed(1)];let burns=1,h=p.hp;const t0=st.t;
 while(st.t-t0<(how==='按住右'?1.2:3.5)){if(p.hp<h){burns++;h=p.hp}await S(4)}up('ArrowRight');up('ArrowLeft');
 if(how==='按住右'){const a=st.t;while(st.t-a<2.5){if(p.hp<h){burns++;h=p.hp}await S(4)}}
 A('第 '+y+' 列 '+how+'：送回 '+back+'，燙了 '+burns+' 次，最後在 '+(p.x/T).toFixed(1),how==='按住右'?burns<=2:burns===1)}
set(6);Object.assign(p,{x:13*T+8,y:6*T+11,dir:3,hp:20,mp:100,inv:0,ivx:0,ivy:0,kt:0,item:'water'});await W(60);await key('KeyX',30);await W(900);dn('ArrowRight');const t1=st.t;while(st.t-t1<3&&p.x<17.3*T)await S(5);up('ArrowRight');A('從冰路上澆熄熔岩走到對岸：到 '+(p.x/T).toFixed(1)+'，扣 '+(20-p.hp),p.x>17*T&&p.hp===20);
return L.join('\n');
