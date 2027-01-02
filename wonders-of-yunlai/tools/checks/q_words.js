// q_words.js：統一用詞有沒有混回舊的說法；射箭館舊紀錄還認得；魚的長度用寸、比賽輸贏跟畫面上的數字一致；圖鑑和提示的長度
const src={};for(const k of ['game','maps','quests','folk','folk2','folk3','foes'])src[k]=(await (await fetch('src/'+k+'.js').catch(()=>null)||{text:()=>''}).text()).split('\n').map(l=>l.replace(/\/\/ .*$/,'')).join('\n');
const all=Object.values(src).join('\n');if(all.length>1e4)for(const w of ['旋轉斬','集氣斬','紅葫蘆','紅色泉水','藍色泉水','充飽','客倌','妳','拼命','對齊','六個鎮','急件','玻璃做','電線','漏電','免費','鬼魂'])A('沒有「'+w+'」',!all.includes(w));else L.push('   讀不到原始碼，略過用詞');
A('公分換寸 '+[6,98,120,160].map(G.cun),[6,98,120,160].map(G.cun).join()==='2,29,36,48');
f().slingBest={初級:true,中級:true};await go('shop',13,8);let s='';{const o=npc('owner');await poke(o);for(const p of st.dialog.pg)s+=p.join('')+'｜';s+=(st.dialog.choices||[]).join('／');}L.push('   '+s);A('舊紀錄認得',s.includes('「生手」「老手」，客官都全中過了'));A('三種名字',/生手（10 兩.*老手（20 兩.*神射手（30 兩/.test(s));st.dialog=null;
f().slingBest={初級:true,中級:true,高級:true};await poke(npc('owner'));s=st.dialog.pg.map(p=>p.join('')).join('｜');A('全中三種 '+s.slice(-40),s.includes('好眼力'));st.dialog=null;f().slingBit=false;
A('驚雷塔樓層 '+G.maps.tower.floors.map(x=>x.name+x.tag),G.maps.tower.floors.map(x=>x.tag).join('')==='五樓四樓三樓二樓一樓');
f().rod=true;for(const [me,him] of [[260,259],[100,260]]){await go('reedbay',26,20);st.match={t:0.01,me,him,cnt:0,goal:him,next:9,map:'reedbay'};await W(200);const t=await read();L.push('   '+t.slice(0,60));A('釣魚賽 '+me+'／'+him,t.includes(G.cun(me)+' 寸')&&(me>=him?t.includes('我輸了'):t.includes('老的辣')))}
return L.join('\n');
