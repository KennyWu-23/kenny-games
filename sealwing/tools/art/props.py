# 本機繪圖模型的原圖（ai-draw/sw）→ 遊戲用的小張像素圖（game/assets）
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/props.py
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import os
SRC='C:/Users/user/ai-draw/sw/'; OUT=os.environ.get('OUT','game/assets/')
def key(im,tol=70):                       # 去掉純色背景：從四角取背景色，連到邊的和被包住的都去掉
    a=np.asarray(im.convert('RGB')).astype(int); bg=np.median(np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3)]),0)
    d=np.abs(a-bg).sum(2); r,g,b=a[...,0],a[...,1],a[...,2]
    pinkish=(r-g>40)&(b-g>30)&(d<230)     # 背景色的陰影和毛邊
    return a,~((d<tol)|pinkish)
def down(a,m,box,W,H,colors=28,cover=.5):    # 面積平均縮圖＋硬邊透明＋限色
    x0,y0,x1,y1=box; al=Image.fromarray((m[y0:y1,x0:x1]*255).astype('uint8')); p=(a[y0:y1,x0:x1]*m[y0:y1,x0:x1,None]).astype('float32')
    A=np.asarray(al.resize((W,H),Image.BOX)).astype(float)/255
    C=np.stack([np.asarray(Image.fromarray(p[...,k]).resize((W,H),Image.BOX)) for k in range(3)],2)/np.maximum(A,1e-3)[...,None]
    q=np.asarray(Image.fromarray(np.clip(C,0,255).astype('uint8')).quantize(colors,dither=0).convert('RGB'))
    return Image.fromarray(np.dstack([q,((A>cover)*255).astype('uint8')]))
def blobs(m,n=9):
    l,k=ndi.label(ndi.binary_dilation(m,iterations=9)); o=[]
    for i,s in enumerate(ndi.find_objects(l),1):
        if (m[s]).sum()>1500:
            q=(l==i)&m; ys,xs=np.where(q); o.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    return o
def seamless(a,b=.22):                    # 把對邊疊起來混合，重複鋪不會有接縫
    h,w=a.shape[:2]; n=int(w*b); a=a.astype(float)
    t=np.linspace(0,1,n)[None,:,None]; x=a[:,n:].copy(); x[:,-n:]=x[:,-n:]*(1-t)+a[:,:n]*t
    n=int(h*b); t=np.linspace(0,1,n)[:,None,None]; y=x[n:].copy(); y[-n:]=y[-n:]*(1-t)+x[:n]*t; return y
def flat(a,s=90):                         # 去掉大範圍的明暗，免得重複時看得出一塊一塊
    lo=np.stack([ndi.gaussian_filter(a[...,k],s,mode='wrap') for k in range(3)],2); return np.clip(a-lo*.85+lo.mean((0,1))*.85,0,255)
def tex(name,out,size,colors,gain=(1,1,1),con=1.0):
    a=np.asarray(Image.open(SRC+name).convert('RGB')); a=a[16:-16,16:-16]; a=flat(seamless(a)); m=a.mean((0,1)); a=np.clip((a-m)*con+m,0,255)*np.array(gain)
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((size,size),Image.BOX).quantize(colors,dither=0).convert('RGB'); im.save(OUT+out); print(out,im.size,np.asarray(im).mean((0,1)).round())
if __name__=='__main__':
    im=Image.open(SRC+'props_3601_1.png'); a,m=key(im); bs=blobs(m); print(bs)
    pick=lambda x,y:min(bs,key=lambda b:abs((b[0]+b[2])/2-x)+abs((b[1]+b[3])/2-y))
    def save(b,w,out,colors=20,f=None):
        aa=a if f is None else f(a.copy()); h=round(w*(b[3]-b[1])/(b[2]-b[0])); down(aa,m,b,w,h,colors).save(OUT+out); print(out,w,h)
    save(pick(170,440),40,'mushroom.png',18); save(pick(470,690),44,'fern.png',14)
    def stone(x): l=x@np.array([.3,.6,.1]); return np.clip(np.stack([l*1.02*1.5+34,l*1.38+28,l*1.36+34],2)+(x-l[...,None])*.12,0,255).astype(int)
    save(pick(770,710),42,'rock.png',14,stone)
    im=Image.open(SRC+'props_3601_0.png'); a,m=key(im); bs=blobs(m); save(pick(495,735),40,'bones.png',12)
    w=np.asarray(Image.open(SRC+'web_3701_0.png').convert('L').resize((104,104),Image.BOX)).astype(float); al=np.clip((w-14)*2.6,0,190)
    Image.fromarray(np.dstack([np.full_like(w,214),np.full_like(w,216),np.full_like(w,226),al]).astype('uint8')).save(OUT+'web.png')
    import os
    for n,o,s,c,g,k in [('twall_5301_0.png','wall.png',256,40,(1,1,1),1.1),('tfloor_5401_0.png','floor.png',256,40,(1,1,1),1.0),('tsand_5501_0.png','sand.png',256,28,(1,1,1),1.0)]:
        if os.path.exists(SRC+n): tex(n,o,s,c,g,k)
