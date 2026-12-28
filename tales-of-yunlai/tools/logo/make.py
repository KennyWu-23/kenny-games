# 產生正式檔案：game/icon.ico（16～256）、icon-180.png（手機桌面）、src/logo.js（標題 logo）、docs/img/logo.png
from cmp import *
OUT[32],OUT[24]=C['a32'],C['a24']; A='../../game/'
L_=[OUT[z] for z in (256,128,64,48,32,24,16)]; L_[0].save(A+'icon.ico',sizes=[i.size for i in L_],append_images=L_[1:],bitmap_format='png')
t=Image.new('RGB',(180,180),'#1a2458'); q=bg.resize((172,172),Image.LANCZOS); t.paste(q,(4,4),q); t.save(A+'icon-180.png',optimize=True)
im=Image.open('out/02.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'PNG',optimize=True); im.save('../../docs/img/logo.png',optimize=True); bg.save('../../docs/img/badge.png',optimize=True)
open(A+'src/logo.js','w',encoding='utf8',newline='\n').write(f"'use strict';\n// 標題畫面的 logo（{im.width}x{im.height}，一點＝螢幕上一點）。圖用 data URI 放在程式裡，直接開檔案玩也看得到；原始畫法在 tools/logo\n(function () {{ const im = new Image(); im.src = 'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}'; G.logo = im; }})();\n"); print(im.size,len(b.getvalue()))
