// 對話頭像：每個會說話的人都有圖，平常、閉眼、張嘴都拼得出來；張嘴一定跟平常不一樣；順便量第一次畫要多久
const K=G.faceKeys,bad=[],px=(k,S)=>{const c=document.createElement('canvas');c.width=170;c.height=196;const x=c.getContext('2d');x.drawImage(G.face(k,S),0,0,170,196);return x.getImageData(0,0,170,196).data};
const df=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++;return n};
let mx=0,nb=[],nt=[];for(const k of K){const t=performance.now(),a=px(k,{}),b=px(k,{blink:1}),c=px(k,{talk:1});mx=Math.max(mx,performance.now()-t);let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;if(n<8000)bad.push(k+' 圖太空 '+n);if(!df(a,b))nb.push(k);if(!df(a,c))nt.push(k)}
L.push(K.length+' 人，最慢 '+mx.toFixed(1)+' 毫秒',bad.length?'NG '+bad.join('、'):'圖都在','不眨眼（本來就瞇著眼）：'+nb.join(' '),'嘴不動：'+nt.join(' '));
const src=await (await fetch('src/game.js').catch(()=>null)||{text:()=>''}).text();const sp=[...(src.match(/const SPEAKER = [\s\S]*?\};/)||[''])[0].matchAll(/\['[^']+', '([a-z0-9]+)'\]/g)].map(m=>m[1]);L.push('說話的人沒有頭像：'+(sp.filter(k=>k!=='demon'&&!K.includes(k))/* 幻天魔君用牠自己的圖（drawFaceArt） */.slice(0,10).join(' ')||'沒有（檢查 '+sp.length+' 位）'));
return L.join('\n')
