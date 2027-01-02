# 把 tools/shots/clip 裡的片段排成一頁（index.html），打開就會自己播。用法：uv run --no-project python tools/clip_page.py
import os
D='tools/shots/clip/'
ONE=[('doulun','多倫','草原岔路'),('patia','派蒂亞','小鎮廣場'),('alus','阿路思','皇宮大廳'),('claire','克蕾亞','森林小路')]
ALL=[('g_road','石頭路'),('g_town','小鎮'),('g_forest','森林'),('g_cave','洞穴'),('g_hall','皇宮'),('battle','戰鬥')]
v=lambda n,t,c='':f'<figure class="{c}"><video src="{n}.mp4" autoplay loop muted playsinline></video><figcaption>{t}</figcaption></figure>' if os.path.exists(D+n+'.mp4') else ''
open(D+'index.html','w',encoding='utf8').write('''<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>四個主角的動圖</title>
<style>body{margin:0;padding:28px 32px 60px;background:#15171c;color:#e9e6dd;font:16px/1.7 "Noto Sans TC","Microsoft JhengHei",sans-serif}h1{font-size:24px;margin:0 0 4px}h2{font-size:19px;margin:34px 0 10px}p{margin:0;color:#aaa69b}
.g{display:grid;grid-template-columns:1fr 1fr;gap:18px}figure{margin:0}video{width:100%;display:block;border-radius:6px;cursor:pointer}figcaption{padding:6px 2px;color:#cfcabd}img{max-width:100%;border-radius:6px;display:block}</style>
<h1>四個主角的動圖</h1><p>都是遊戲裡實際按鍵走出來的畫面。點一下影片可以暫停，再點一下繼續。</p>
<h2>一個人：站著呼吸、四個方向走、四個方向跑</h2><div class="g">'''+''.join(v(n,f'{a}（{b}）') for n,a,b in ONE)+'''</div>
<h2>四個人一起</h2><div class="g">'''+''.join(v(n,t) for n,t in ALL)+'''</div>
'''+('<h2>背面的手：上排是修改前，下排是修改後</h2><img src="hands.png" alt="四個人背面的手，修改前後">' if os.path.exists(D+'hands.png') else '')+'''
<script>document.querySelectorAll('video').forEach(v=>v.onclick=()=>v.paused?v.play():v.pause())</script></html>'''); print('ok')
