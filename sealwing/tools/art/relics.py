# 影片 16～19 的擺設：藍眼要塞的大骨頭、羅德索移的奇萊之劍（原圖 ai-draw/sw/job56.py 畫的）、倒在地上的奇萊（job58.py）→ 遊戲用的小張像素圖。零件用 props.py 的
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/relics.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from props import *
for n,o,w,c in (('pbone_9752','gbone',270,26),('psword_9762','ksword',46,26),('kiraiM_9801','kiraiL',134,40)):      # 名字、輸出、多寬、幾色
    im=Image.open(SRC+n+'.png'); a,m=key(im); r,g,b=a[...,0],a[...,1],a[...,2]; m&=~((r-g>34)&(b-g>34)); l,k=ndi.label(ndi.binary_dilation(m,iterations=3)); m&=l==1+np.argmax(ndi.sum(m,l,range(1,k+1))); ys,xs=np.where(m); q=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); h=round(w*(q[3]-q[1])/(q[2]-q[0])); down(a,m,q,w,h,c,.45).save(OUT+o+'.png'); print(o,w,h)
# 白殼蝦：綠殼蝦換成灰白色
a=np.asarray(Image.open(OUT+'mshrimp.png').convert('RGBA')).astype(float); k=a[...,:3]@[.3,.59,.11]; k=np.clip(k*1.5+34,0,250); a[...,:3]=np.stack([k*.98,k*.97,k*1.02],-1); Image.fromarray(a.clip(0,255).astype('uint8')).save(OUT+'mshrimpw.png')
