# 克蕾亞背影的頭髮重畫：原本是一整片平的黃色，看不出頭型。改成圓圓的頭頂、脖子的地方收進去、往下散開、髮尾一束一束的，
# 頭頂有一圈亮光，頭底下有陰影。直接改 ai-draw/sw/pp/claire.png 右邊那個人，之後跑 actors.py claire
#   uv run --with pillow --with numpy --with scipy python tools/art/mane.py 來源.png
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
P='C:/Users/user/ai-draw/sw/pp/claire.png'
def main(src):
    a=np.asarray(Image.open(src).convert('RGB')).astype(float).copy(); h,w,_=a.shape; Y,X=np.mgrid[:h,:w].astype(float); c=1008.; bg=a[8,8].copy(); r,g,b=[a[...,i] for i in range(3)]
    old=(X>900)&(X<1115)&(Y<456)&(r>g-6)&(g>b+34)&(r-b>60); old=ndi.binary_closing(old,iterations=3); old=ndi.binary_dilation(old,iterations=3)&(X>914)&(X<1102)&(Y<470)
    # 拿掉舊頭髮，露出底下的背（淡紫上衣）
    body=(Y>292)&(Y<470)&(np.abs(X-c)<np.interp(Y,[292,312,336,380,430,470],[26,40,84,86,74,62])); a[old]=bg; q=old&body; k=np.interp(np.abs(X-c),[0,60,84],[1,.94,.72])[...,None]; a[q]=(np.array((172,160,204))*k)[q]
    # 新的外形：半寬隨高度變；髮尾一束一束
    W=np.interp(Y,[70,74,82,94,112,140,176,214,250,286,320,360,400,440,470],[0,24,44,60,72,80,82,79,72,64,61,63,64,62,58]); W=ndi.gaussian_filter1d(W,5,axis=0); W[Y<70]=0; u=np.where(W>1,(X-c)/np.maximum(W,1),9); tuft=lambda v:np.abs(((v*3.1+.5)%1)-.5)*2; end=452-24*u*u-22*tuft(u)**1.4-7*tuft(u*2.3+.2); m=(np.abs(u)<=1)&(Y>=70)&(Y<end)
    # 明暗：每一束髮絲的深淺沿著 u 走，越靠頭頂越往中間收
    R=np.random.default_rng(5); n=ndi.gaussian_filter1d(R.standard_normal(400),2.2,mode='wrap'); n/=np.abs(n).max(); f=ndi.gaussian_filter1d(R.standard_normal(400),.9,mode='wrap'); f/=np.abs(f).max(); wave=u+.035*np.sin(Y/46.+u*2)
    st=np.interp((wave+1.2)*160,np.arange(400),n)*.30+np.interp((wave+1.2)*160,np.arange(400),f)*.20
    L=.62+.20*np.sqrt((1-u*u).clip(0,1))-.10*(u>.35)*(u-.35)/.65+st*np.interp(Y,[70,130,300,460],[.5,.9,1,1.15])
    ring=132+30*u*u+7*np.sin(u*17)+4*np.sin(u*41); d=(Y-ring); L+=.40*np.exp(-(d/11.)**2)*(np.abs(u)<.84)*(st>-.16); L-=.30*np.exp(-((Y-302-10*u*u)/30.)**2)*(.6+.4*np.abs(u)); L-=.16*np.interp(Y,[400,462],[0,1]); L-=.30*(np.abs(u)>.90)*(Y>120)
    L-=.34*(np.abs(((wave*3.1+.5)%1)-.5)<.035)*np.interp(Y,[150,330,420],[0,.3,1])                     # 髮束之間的縫，越往下越明顯
    pal=np.array([(126,78,40),(176,118,48),(212,156,62),(240,194,88),(252,218,116),(255,240,176)],float); lv=np.digitize(L,[.30,.46,.62,.88,1.06]); a[m]=pal[lv][m]
    e=m&~ndi.binary_erosion(m,iterations=2); a[e]=(84,50,36); Image.fromarray(a.clip(0,255).astype('uint8')).save(P); print('ok')
main(sys.argv[1])
