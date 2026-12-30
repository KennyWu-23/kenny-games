# 愛利思娜的石像：用精靈那張圖（spirit.png）改成石頭的顏色，加上底座。石像和從石像浮起來的女子是同一個姿勢
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/angel.py
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
im=np.asarray(Image.open('game/assets/spirit.png').convert('RGB')).astype(float); L=im.max(2); l,n=ndi.label(L<26); e=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); m=~np.isin(l,e[e>0]); l,n=ndi.label(m); z=ndi.sum(m,l,range(1,n+1)); m=l==1+int(np.argmax(z))
k=np.clip(im.mean(2)/215,0,1)**.85; lo,mid,hi=[np.array(c,float) for c in ((52,54,68),(142,146,156),(226,226,222))]; k=k[...,None]; c=np.where(k<.5,lo+(mid-lo)*k*2,mid+(hi-mid)*(k-.5)*2)
rng=np.random.default_rng(4); c*=1+.05*(rng.random(c.shape[:2])[...,None]-.5); a=np.dstack([c,m*255]).clip(0,255).astype('uint8'); W,H=210,280; o=Image.new('RGBA',(W,H)); f=Image.fromarray(a); o.alpha_composite(f,((W-f.width)//2,2))
d=ImageDraw.Draw(o)
for x0,y0,x1,y1,c in ((66,238,144,248,(150,150,158)),(58,248,152,279,(108,108,118))): d.rectangle((x0,y0,x1,y1),fill=c+(255,),outline=(46,46,58,255)); d.line((x0+1,y0+1,x1-1,y0+1),fill=tuple(min(255,v+46) for v in c)+(255,))
for i in range(4): d.line((78,255+i*5,132-(i%2)*10,255+i*5),fill=(66,66,78,255))
o.save('game/assets/angel.png',optimize=True)
