# 影片 16～19 的擺設：藍眼要塞的大骨頭、羅德索移的奇萊之劍（原圖 ai-draw/sw/job56.py 畫的）、倒在地上的奇萊（job58.py）→ 遊戲用的小張像素圖。零件用 props.py 的
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/relics.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from props import *
def silver(a):                                            # 太藍的頭髮改成銀白帶一點淡紫（原作的樣子）；皮膚、石頭不動
    a=np.asarray(a).astype(np.float32).copy(); r,g,b=a[...,0],a[...,1],a[...,2]; k=np.clip((b-r-10)/16,0,1)[...,None]; l=np.clip((r*.3+g*.5+b*.2-30)/205,0,1)[...,None]; q=np.array([66,54,104])*(1-l)**2+2*l*(1-l)*np.array([176,166,214])+l*l*np.array([250,249,255]); a[...,:3]=a[...,:3]*(1-k)+q*k; return a
for n,o,w,c in (('pbone_9752','gbone',270,26),('psword_9762','ksword',46,26),('kiraiM_9801','kiraiL',134,40),('krisM_9842','krisL',134,40),('teriM_9891','teriL',132,40),('fallk_9871','fallk1',132,36),('fallk_9872','fallk2',132,36),('teriK_9901','teriK',84,40),('kalsit_9831','kalsit',190,60),('kalL_9911','kalL',134,48),('pgownL_9922','pgownL',100,48),('alusK_9951','alusK',51,64),('doulunK_9961','doulunK',52,40),('hugA_9971','hugA',63,56)):      # 名字、輸出、多寬、幾色
    im=Image.open(SRC+n+'.png'); a,m=key(im); a=silver(a) if o in ('kalsit','kalL') else a; r,g,b=a[...,0],a[...,1],a[...,2]; m&=~((r-g>34)&(b-g>34)); m&=~((r-g>26)&(b-g>15)&(r<150)&(a[...,0]*0+np.arange(len(a))[:,None]>len(a)*.8)) if o=='alusK' else True; l,k=ndi.label(ndi.binary_dilation(m,iterations=3)); m&=l==1+np.argmax(ndi.sum(m,l,range(1,k+1))); ys,xs=np.where(m); q=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); h=round(w*(q[3]-q[1])/(q[2]-q[0])); down(a,m,q,w,h,c,.45).save(OUT+o+'.png'); print(o,w,h)
# 跪著的阿路思：臉太小，顏色數不夠，皮膚變成灰的，照亮度補回膚色
A=np.asarray(Image.open(OUT+'alusK.png').convert('RGBA')).astype(float); t=int(len(A)*.215); q=A[:t]; l=q[...,:3].mean(2); k=(q[...,3]>0)&(l>88)&(q[...,0]-q[...,2]>=3)&(np.arange(A.shape[1])[None]>A.shape[1]*.40); q[...,:3][k]=(l[k][:,None]/205*np.array([252,204,158])).clip(0,255); Image.fromarray(A.clip(0,255).astype('uint8')).save(OUT+'alusK.png')
# 白殼蝦：綠殼蝦換成灰白色
a=np.asarray(Image.open(OUT+'mshrimp.png').convert('RGBA')).astype(float); k=a[...,:3]@[.3,.59,.11]; k=np.clip(k*1.5+34,0,250); a[...,:3]=np.stack([k*.98,k*.97,k*1.02],-1); Image.fromarray(a.clip(0,255).astype('uint8')).save(OUT+'mshrimpw.png')
