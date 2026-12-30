# 洞穴外面的貼圖和擺設：本機繪圖模型的原圖（ai-draw/sw/job20.py 畫的）→ 遊戲用的小張像素圖（game/assets）。零件用 props.py 的
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/outdoor.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from props import *
PX=42                                                                    # 擺設一個單位幾個像素
TEX=dict(grass=('ograss_2001_0.png',(1,1,1),.92),cliff=('ocliff_2021_1.png',(.92,.96,1.02),.86))
ONE=dict(treea=('otreea_2031_2.png',5.4,40,(1,1,.95)),treeb=('otreeb_2041_1.png',5.4,36,(1.25,.92,.74)))      # 名字：原圖、多高（單位）、幾色、調色
A,B='oplants_2051_0.png','oplants_2051_1.png'
SMALL=dict(bush=(B,.82,.25,1.5,30),shrub=(A,.5,.72,1.3,105),flower=(A,.2,.72,.7,105),weed=(A,.82,.72,.7,105))      # 每株：原圖、大概在圖上哪裡、多寬、影子多暗
def feet(a,m,b,f,dark=105):                                                       # 去掉畫在腳下的影子：最下面一小段裡偏紫、偏紅、偏藍的都不要
    y=int(b[3]-(b[3]-b[1])*f); s=a[y:b[3]]; r,g,k=s[...,0],s[...,1],s[...,2]; bad=(((k>r+6)|(k>g+22))&(s.sum(2)>dark))|((r>g+42)&(k>g+4)); m=m.copy(); m[y:b[3]]&=~bad; m=ndi.binary_opening(m,iterations=1)|(m&(np.arange(len(m))<y)[:,None]); return m
def trim(m,b): ys,xs=np.where(m[b[1]:b[3],b[0]:b[2]]); return b[0]+xs.min(),b[1]+ys.min(),b[0]+xs.max()+1,b[1]+ys.max()+1
def boulder(f='orock_2061_0.png',tall=2.35):                              # 石頭跟背景都偏粉紅：只去掉跟邊緣連在一起的背景，再調成灰褐色
    a=np.asarray(Image.open(SRC+f).convert('RGB')).astype(int); bg=np.median(a[:12].reshape(-1,3),0); l,_=ndi.label(np.abs(a-bg).sum(2)<60); e=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0}; m=ndi.binary_opening(~np.isin(l,list(e)),iterations=3)
    y=int(len(a)*.76); s=a[y:]; m[y:]&=~((s[...,2]>s[...,0]+4)&(s.sum(2)<330)); l,n=ndi.label(m); m=l==1+np.argmax(ndi.sum(m,l,range(1,n+1))); b=trim(m,(0,0,m.shape[1],m.shape[0]))
    L=a@np.array([.3,.6,.1]); grass=(a[...,0]>a[...,2]+70)&(np.arange(len(a))>len(a)*.7)[:,None]; L=np.clip((L-L[m].mean())*.80+118,0,255); q=np.stack([L*1.05+4,L*.985,L*.90],2); a=np.where(grass[...,None],a*.8,q); h=round(tall*PX); w=round(h*(b[2]-b[0])/(b[3]-b[1])); down(np.clip(a,0,255).astype(int),m,b,w,h,26,.45).save(OUT+'boulder.png'); print('boulder',w,h)
def main():
    boulder()
    for k,(f,g,c) in TEX.items(): tex(f,k+'.png',256,40,g,c)
    def out(a,m,b,w,h,name,colors): down(a,m,b,w,h,colors,.45).save(OUT+name+'.png'); print(name,w,h)
    for k,(f,tall,colors,gain) in ONE.items():
        if not os.path.exists(SRC+f): continue
        a,m=key(Image.open(SRC+f)); l,n=ndi.label(ndi.binary_dilation(m,iterations=4)); q=(l==1+np.argmax(ndi.sum(m,l,range(1,n+1))))&m; b=trim(q,(0,0,q.shape[1],q.shape[0])); q=ndi.binary_opening(q,iterations=3); q=feet(a,q,b,.09); l,n=ndi.label(ndi.binary_dilation(q,iterations=2)); q&=l==1+np.argmax(ndi.sum(q,l,range(1,n+1))); b=trim(q,b); a=np.clip(a*np.array(gain),0,255).astype(int); h=round(tall*PX); out(a,q,b,round(h*(b[2]-b[0])/(b[3]-b[1])),h,k,colors)
    for k,(f,x,y,w,dark) in SMALL.items():
        a,m=key(Image.open(SRC+f)); H,W=m.shape; b=min(blobs(m),key=lambda b:abs((b[0]+b[2])/2-x*W)+abs((b[1]+b[3])/2-y*H)); q=feet(a,m,b,.2,dark); b=trim(q,b); w=round(w*PX); out(a,q,b,w,round(w*(b[3]-b[1])/(b[2]-b[0])),k,20)
if __name__=='__main__': main()
