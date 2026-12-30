// q_retry.js：打魔王打輸、選「重新挑戰」：葫蘆瓶要回到走進魔王房時的樣子（真的按鍵喝、真的扣到沒血、真的按確定），連輸兩次也一樣。十座一次跑不完 50 秒，前面加 const PART=0／1／2 分三份跑
const p=st.p;
for(const[m,bd]of Object.keys(G.maps).map(m=>[m,G.maps[m].ents.find(o=>o.type==='boss'&&!o.guard)]).filter(a=>a[1]).filter((a,i)=>typeof PART==="undefined"||i%3===PART)){
 f()['ver_'+m]=G.maps[m].ver;delete f()['boss_'+m];p.maxHp=10;p.hp=10;p.mp=100;p.gourds=['r','g'];p.items=['fire'];p.item='fire';p.kt=0;
 D.loadMap(m,bd.x,bd.y+4,1);await W(300);const got=[];
 for(let n=0;n<2;n++){
  for(let i=0;i<60&&st.dialog;i++)await read();
  p.hp=4;p.mp=10;p.inv=0;await key('KeyV');await W(100);await key('KeyB');await W(100);const used=p.gourds.join('');
  p.hp=1;for(let i=0;i<400&&!st.dialog;i++){p.inv=0;p.hp=Math.min(p.hp,1);if(p.hp>0)D.hurt(2,p.x+5,p.y);await S(20)}
  const ask=JSON.stringify(st.dialog&&(st.dialog.pages||st.dialog.text||'')).slice(0,60);
  for(let i=0;i<30&&st.dialog;i++){await key('KeyZ');await W(120)}
  await W(900);got.push(used+'→'+p.gourds.join('')+' hp'+p.hp+' '+st.mode+' '+ask)}
 A(m+'：'+got.join('｜'),got.every(g=>/→rg/.test(g)))}
return L.join('\n');
