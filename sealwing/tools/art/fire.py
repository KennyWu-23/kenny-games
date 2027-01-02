# 火之神宜波特（ai-draw/sw/fire_8903.png，黑底）→ game/assets/ibote.png 浮在火盆上的樣子（邊緣有光暈）；game/assets/mfire.png 戰鬥圖（排法跟 beast.py 一樣：176×128、8 格 × 6 排）；奧本夏瑪舉劍 → obens.png
# 用法（在 sealwing/ 底下跑）：uv run -q --no-project --with pillow --with numpy --with scipy python tools/art/fire.py
import numpy as np, math, sys; sys.path.insert(0,'tools/art')
from PIL import Image
from scipy import ndimage as ndi
SRC='C:/Users/user/ai-draw/sw/'; TA=2*math.pi
a=np.asarray(Image.open(SRC+'fire_8903.png').convert('RGB')).astype(float)[20:925,90:620]; L=a.max(2)
def small(h):                                            # 縮小：顏色用亮度加權，邊緣不會變黑
    w=round(a.shape[1]*h/a.shape[0]); rs=lambda q:np.asarray(Image.fromarray(q.astype('float32')).resize((w,h),Image.BOX)); w0=np.clip(L/150,0,1); A=rs(w0); return np.stack([rs(a[...,i]*w0)/np.maximum(A,1e-3) for i in range(3)],2),A
def quant(c,n=40): return np.asarray(Image.fromarray(c.clip(0,255).astype('uint8')).quantize(n,dither=0).convert('RGB'))
import actors as AC, os; OUT=os.environ.get('OUT','game/assets/')
C,A=small(352); g=ndi.gaussian_filter(np.pad((A>.5)*1.,28),12)[...,None]; C2=np.pad(C,((28,28),(28,28),(0,0))); A2=np.pad(A,28); al=np.maximum(np.clip((A2-.25)*2.2,0,1),g[...,0]*.75); k=np.clip((A2-.25)*5,0,1)[...,None]; col=C2*k+np.array([255,104,34.])*(1-k); AC.foe(OUT,np.dstack([col,al*255]).clip(0,255).astype('uint8'),'ibote')
D=2; H=112; C,A=small(H*D); w=C.shape[1]/D; CW,CH=176,128; yy,xx=np.mgrid[0:CH*D,0:CW*D].astype(float)/D      # 座標照一倍算，圖是兩倍細
def cell(t,dx=0,dy=0,sx=1,sy=1,lean=0,wave=1,hot=1,cut=0,seed=0):
    v=(yy-(CH-4)+dy)/sy+H-2; k=np.clip(1-v/H,0,1); u=(xx-CW/2-dx-lean*k)/sx+w/2; low=np.clip((v-H*.42)/(H*.58),0,1); u=u+wave*(2.6*low*np.sin(TA*(v/34-t))+.9*np.clip(1-v/(H*.22),0,1)*np.sin(TA*(v/11-t*2)))      # 下半身像火焰一樣擺，頭髮輕輕抖
    f=lambda q,o=1:ndi.map_coordinates(q,[v*D,u*D],order=o,mode='constant'); al=f(A); c=np.stack([f(C[...,i]) for i in range(3)],2)
    if cut: R=np.random.RandomState(seed+3); al=al*(ndi.gaussian_filter(R.rand(CH*D,CW*D),1.2*D)>.5+(cut-.5)*.34/D)*(1 if cut<1 else 0)
    return c*hot,np.clip((al-.3)/.4,0,1)
def row(F): return [cell(**q) for q in F]
t=[i/8 for i in range(8)]; b=lambda k:dict(t=t[k],dy=2+2*math.sin(TA*t[k]))
R=[[b(i) for i in range(8)],[b(i) for i in range(8)],
   [dict(t=t[i],dy=2+i*.9,sy=1+.012*i,sx=1+.01*i,hot=1+.05*i,wave=1+.14*i) for i in range(8)],
   [dict(t=t[i],dy=q[0],dx=q[1],lean=q[2],hot=1.2-i*.02,wave=1.8) for i,q in enumerate(((8,4,6),(6,10,12),(5,12,14),(5,12,14),(4,10,10),(3,6,6),(2,3,3),(2,0,0)))],
   [dict(t=t[i],dx=q,lean=q*1.1,wave=2.2-i*.15,hot=.86+i*.02) for i,q in enumerate((-6,-11,-10,-8,-5,-3,-1,0))],
   [dict(t=t[i],sy=1-.085*i,sx=1-.05*i,wave=2+i*.5,cut=.18+i*.1,seed=i,hot=1.1) for i in range(8)]]
W2,H2=CW*D,CH*D; S=np.zeros((H2*6,W2*8,4),'float32')
for r,F in enumerate(R):
    for c,(q,m) in enumerate(row(F)): S[r*H2:r*H2+H2,c*W2:c*W2+W2]=np.dstack([q.clip(0,255),m])
AC.foe(OUT,AC.crisp(S[...,:3],S[...,3],.3),'mfire')
from people import matte, cell2                          # 奧本夏瑪舉劍：比一般的姿勢格子高，自己一張
im=Image.open(SRC+'rd/obenS_8661_.58.png'); x,m=matte(im); AC.foe(OUT,np.asarray(cell2(x,m,136,150,96,None,456/437/6,D)),'obens'); print('ok',C2.shape)
