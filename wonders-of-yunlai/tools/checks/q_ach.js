// Steam 成就的條件（steam/store.js，還沒接進遊戲）：新存檔一個都不該達成；照遊戲真的會寫的紀錄補齊，全部要達成；少一樣就不算
const T=await new Promise((ok,no)=>{window.module={};const s=document.createElement('script');s.src='../steam/store.js';s.onload=()=>ok(module.exports);s.onerror=no;document.head.appendChild(s)});
const all=T.ACH.flatMap(g=>g[1]),p=o=>Object.assign({hero:0,maxHp:8,gourds:[]},o),on=(F,P)=>all.filter(a=>a.test(F,P,G)).map(a=>a.id),live=st.flags;
const run=(F,P)=>{st.flags=F;try{return on(F,P)}finally{st.flags=live}};
A('一共 36 個、代號不重複',all.length===36&&new Set(all.map(a=>a.id)).size===36);
let r=run({},p());A('新存檔一個都沒達成 '+r.join(),r.length===0);
const F={kills:{},book:{},slingBest:{'\u9ad8\u7d1a':true},skateWin:3,lambWin:3,bowl:{best:{}},gem:2,lastmail:2,tune:0,dye_rainbow:true};
for(const m of ['cellar','palace','lavacave','icepalace','tomb','sandcity','tower','bogcave','gearworks','cloudpalace']){F['boss_'+m]=true;F.bowl.best[m]=9}
for(const m of ['hub','reedbay','drumvil','hotspring','poplar','bellwork'])F['vis_'+m]=true;
for(const q of G.quests.QUEST)F['s_'+q.id]=2;for(const q of G.FIX)F['fix_'+q.id]=true;for(let i=1;i<=10;i++)F['q'+i]=true;
for(const [k] of G.bestiary)F.kills[k]=1;for(const k in G.fish)F.book[k]=10;
const pets=new Set;for(const m in G.maps)for(const e of G.maps[m].ents||[])if(e.type==='pet'&&G.folk.PETS[e.k].pat)pets.add(e.k+(e.i||0));for(const k of pets)F['pat_'+k]=3;
L.push('   摸得到的動物 '+[...pets].join('、')+'；妖怪 '+G.bestiary.length+'；魚 '+Object.keys(G.fish).length+'；任務 '+(G.quests.QUEST.length-2));
A('文案寫的數量跟遊戲一樣（54／20／20／10）',G.bestiary.length===54&&Object.keys(G.fish).length===20&&G.quests.QUEST.length===22);
const full=p({maxHp:32,gourds:['r','r','r','r']});r=run(F,full);const miss=all.map(a=>a.id).filter(i=>!r.includes(i));A('紀錄補齊後，悟空達成 35 個，只差小龍女結局 '+miss.join(),miss.join()==='ACH_END_DRAGON');
r=run(F,Object.assign({},full,{hero:1}));A('小龍女的結局',r.includes('ACH_END_DRAGON')&&!r.includes('ACH_END_WUKONG'));
const less=(d,id,P)=>{const c=JSON.parse(JSON.stringify(F));d(c);const q=run(c,P||full);A('少一樣就不算：'+id,!q.includes(id))};
less(c=>delete c.book.koi,'ACH_FISH_ALL');less(c=>delete c.kills.ghost,'ACH_BESTIARY_ALL');less(c=>delete c.q10,'ACH_BOUNTY');less(c=>c.s_letter=1,'ACH_QUESTS');less(c=>delete c.fix_arch,'ACH_DONATE');less(c=>delete c.vis_poplar,'ACH_TOWNS');less(c=>delete c.bowl.best.tower,'ACH_DREAM');less(c=>c['pat_'+[...pets][0]]=0,'ACH_PETS');less(()=>{},'ACH_PEACH',p({maxHp:30,gourds:full.gourds}));less(()=>{},'ACH_GOURD',p({maxHp:32,gourds:['r','r','r']}));
return L.join('\n');
