// 賣魚的價錢（Kenny 2026-12-30 定的）、整簍賣給老漁翁、草鞋和駝鈴可以賣但不能抵灣嬸的魚湯
const P={crucian:3,goldfish:6,koi:20,sandal:1,grass:4,catfish:10,redscale:30,clam:7,rainbow:18,goldcat:40,icetrout:5,icefish:6,sturgeon:45,snakehead:6,eel:7,gearfish:38,sandloach:4,moonfish:7,liuli:32,camelbell:1},K=Object.keys(P),sum=K.reduce((a,k)=>a+P[k],0);
A('20 種價錢都對',Object.keys(G.fish).length===20&&K.every(k=>G.fish[k].val===P[k]));
f().rod=true;f().goldHook=true;f().book={crucian:10};await go('hub',19,16);
st.p.basket=Object.fromEntries(K.map(k=>[k,1]));let m=st.p.money,s=await talk('fisher');L.push('   '+s.slice(0,90));A('整簍賣 '+sum+' 兩',st.p.money-m===sum&&!Object.keys(st.p.basket).length);
f().metSoup=true;f().s_ginger=1;const soup=async(b,pick)=>{await go('rb_soup',9,6);st.p.basket=b;st.p.maxHp=8;st.p.hp=2;const e=st.ents.find(q=>q.id==='soupaunt');await poke(e);let c=null;for(let i=0;i<30&&st.dialog&&!c;i++){if(st.dialog.choices)c=[...st.dialog.choices].map(String);else await S(60)}await read(pick);return c.join('／')};
let c=await soup({sandal:1,camelbell:1},1);A('只有草鞋、駝鈴：'+c,!/拿一尾/.test(c)&&st.p.basket.sandal===1);
c=await soup({sandal:1,camelbell:1,koi:1,crucian:1},1);A('最便宜的魚抵：'+c,/小鯽魚/.test(c)&&!st.p.basket.crucian&&st.p.basket.sandal===1&&st.p.hp===8);
return L.join('\n');
