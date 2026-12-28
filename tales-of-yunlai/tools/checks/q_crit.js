// 動物、擺設、魚的新畫法：每一格都畫得出來、大小正常；第一次畫要多久（不能卡住畫面）
await go('hub',19,16);const TT=(f)=>{const a=performance.now();f();return performance.now()-a};let worst=0,wk='',sum=0,n=0;
for(const [k,c] of [['wolf',12],['sit',16],['nap',16],['camel',16],['camelLie',16],['wind',9],['snow0',1],['snow1',8],['ore0',8],['ore1',8],['ore2',8],['bamboo',8],['spring0',1],['spring1',8],['coffin',1],['gate',1],['carve',1],['sentry',2]])for(let i=0;i<c;i++){let F;const t=TT(()=>F=G.critters.get(k,k==='coffin'?'':i));sum+=t;n++;if(t>worst){worst=t;wk=k+i}if(!F||!F.im||F.im.width<16||F.im.width>170||!(F.at[0]>0))A('壞掉的圖 '+k+i,false)}
A(`動物和擺設 ${n} 格，平均 ${(sum/n).toFixed(1)} 毫秒，最久 ${worst.toFixed(1)}（${wk}）`,worst<40);worst=0;sum=0;n=0;
for(const k in G.fish)for(const z of [1,3])for(let f=0;f<8;f++){let F;const t=TT(()=>F=G.fishFrame(k,z,f));sum+=t;n++;if(t>worst){worst=t;wk=k+z+f}if(!F.im||F.im.width<20)A('壞掉的魚 '+k,false)}
A(`魚 ${n} 格，平均 ${(sum/n).toFixed(1)} 毫秒，最久 ${worst.toFixed(1)}（${wk}）`,worst<40);
return L.join('\n');
