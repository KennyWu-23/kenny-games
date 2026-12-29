// q_drain.js：站在毒瘴洞裡淨化毒泉：毒水退掉時不能卡住、新地面畫好後地板要補上（畫面圖不能是透明的）、離開再回來也一樣
D.loadMap('bogcave',30,16,1);await W(500);st.p.inv=9999;await S(1500);
const mk=[0,1,2],sw=['66_30','31_30','32_54'],pt=[[33,17],[22,30],[32,58]];
for(const i of mk){D.loadMap('bogcave',pt[i][0]>31?30:30,16,1);await S(700);let mx=0,a=performance.now(),run=true;const f=()=>{const b=performance.now();mx=Math.max(mx,b-a);a=b;if(run)requestAnimationFrame(f)};requestAnimationFrame(f);
 st.flags['sw_bogcave_'+sw[i]]=true;await S(300);A('第 '+(i+1)+' 口：機關啟動',!!st.flags['mk_bogcave'+i]);const t0=performance.now();while(G.world.pending()&&performance.now()-t0<12000)await S(50);const el=performance.now()-t0;await S(300);run=false;
A('第 '+(i+1)+' 口：背景畫好 '+(el/1000).toFixed(1)+' 秒，最長一格 '+mx.toFixed(0)+' 毫秒',!G.world.pending()&&mx<150);
const M=G.world.mapOf('bogcave'),im=M.ground,g=im.getContext('2d'),q=48;const bad=G.maps.bogcave.mechs[i].set.filter(([x,y])=>g.getImageData(x*q+24,y*q+24,1,1).data[3]<255);A('第 '+(i+1)+' 口：露黑底的格子 '+bad.length,bad.length===0)}
return L.join('\n');
