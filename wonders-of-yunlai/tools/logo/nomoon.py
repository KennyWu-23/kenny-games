# 商店圖用的 logo（沒有滿月，只有字和祥雲；月亮由商店圖的畫面自己畫）：uv run … python nomoon.py 輸出資料夾 tw cn en
import sys,title
from title import *
title.back=lambda s,*a: None
for l in sys.argv[2:]:
    t=OUT[l][0]; s=zh(t) if t else en(); im=Image.fromarray(np.dstack([s.p.clip(0,255),s.a*255]).round().astype(np.uint8),'RGBA'); im=im.crop(im.getbbox()); im.save(f'{sys.argv[1]}/{l}.png'); print(l,im.size)
