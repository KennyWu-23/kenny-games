# 產生正式檔案：game/icon.ico（16～256）、icon-180.png（手機桌面）、src/logo.js（標題 logo）、docs/img/logo.png、badge.png。在這個資料夾跑：uv run --no-project --with pillow --with numpy --with scipy python make.py
import base64,io
from badge import *
A='../../game/'; bg=img(ride()); OUT={256:bg.resize((256,256),Image.LANCZOS),128:bg.resize((128,128),Image.LANCZOS),64:tab(64),48:tab(48),32:tab(32),24:tab(24),16:i16()}
L_=[OUT[z] for z in (256,128,64,48,32,24,16)]; L_[0].save(A+'icon.ico',sizes=[i.size for i in L_],append_images=L_[1:],bitmap_format='png')
t=np.linspace(0,1,180)[:,None]; t=np.array(hx('#4a78d0'))*(1-t)+np.array(hx('#1c2c70'))*t; t=Image.fromarray(np.repeat(t[:,None,:],180,1).round().astype(np.uint8)); q=bg.resize((166,166),Image.LANCZOS); t.paste(q,(7,7),q); t.save(A+'icon-180.png',optimize=True) # 手機桌面的圖示不能透明：藍色天空當底
im=Image.open('out/02.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'PNG',optimize=True); im.save('../../docs/img/logo.png',optimize=True); bg.save('../../docs/img/badge.png',optimize=True)
open(A+'src/logo.js','w',encoding='utf8',newline='\n').write(f"'use strict';\n// 標題畫面的 logo（{im.width}x{im.height}，一點＝螢幕上一點）。圖用 data URI 放在程式裡，直接開檔案玩也看得到；原始畫法在 tools/logo\n(function () {{ const im = new Image(); im.src = 'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}'; G.logo = im; }})();\n"); print(im.size,len(b.getvalue()))
