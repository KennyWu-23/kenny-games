# 有篷的馬車（側面、車頭朝左）：咖啡灰的皮篷、深色木車身、四個輻條木輪、前面有駕駛座。整輛用畫的，產 game/assets/coach.png
#   uv run --with pillow --with numpy --with scipy python tools/art/coach.py
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
Z=6; W,H=150,100; INK=(28,20,24)
def main():
    im=Image.new('RGBA',(W*Z,H*Z)); d=ImageDraw.Draw(im); P=lambda L:[(x*Z,y*Z) for x,y in L]; R=np.random.default_rng(3)
    poly=lambda L,c:d.polygon(P(L),fill=c); box=lambda x,y,X,Y,c:d.rectangle((x*Z,y*Z,X*Z-1,Y*Z-1),fill=c); line=lambda L,c,w:d.line(P(L),fill=c,width=round(w*Z),joint='curve')
    def wheel(x,y,r,k=1.):
        c=lambda q:tuple(int(v*k) for v in q); el=lambda r,c_:d.ellipse(((x-r)*Z,(y-r)*Z,(x+r)*Z,(y+r)*Z),fill=c_); ring=Image.new('L',im.size); q=ImageDraw.Draw(ring); q.ellipse(((x-r)*Z,(y-r)*Z,(x+r)*Z,(y+r)*Z),fill=255); q.ellipse(((x-r+4)*Z,(y-r+4)*Z,(x+r-4)*Z,(y+r-4)*Z),fill=0)
        for a in range(10): t=a*math.pi/5+.2; line([(x,y),(x+math.cos(t)*(r-3),y+math.sin(t)*(r-3))],INK,3.0); line([(x,y),(x+math.cos(t)*(r-3),y+math.sin(t)*(r-3))],c((126,88,58)),1.7)
        im.paste(INK+(255,),(0,0),ring); q=Image.new('L',im.size); e=ImageDraw.Draw(q); e.ellipse(((x-r+1)*Z,(y-r+1)*Z,(x+r-1)*Z,(y+r-1)*Z),fill=255); e.ellipse(((x-r+3.1)*Z,(y-r+3.1)*Z,(x+r-3.1)*Z,(y+r-3.1)*Z),fill=0); Y,X=np.mgrid[:H*Z,:W*Z]; g=((X/Z-x)*-.5+(Y/Z-y)*-.85)/r; a=np.asarray(im).copy(); m=np.asarray(q)>0
        for lo,hi,col in ((-9,-.35,(84,54,38)),(-.35,.35,(122,82,54)),(.35,9,(166,120,80))): z=m&(g>=lo)&(g<hi); a[z]=c(col)+(255,)
        im.paste(Image.fromarray(a),(0,0)); el(4.4,INK); el(3.3,c((150,108,70))); el(1.4,c((84,54,38)))
    wheel(48,80,15,.5); wheel(126,80,15,.5)                                                      # 另一邊的輪子：暗一點
    # 駕駛座、踏板、車轅
    poly([(0,72),(34,70),(34,74),(0,76)],INK); poly([(1,73),(34,71),(34,73),(1,75)],(110,74,50)); box(12,52,34,72,INK); box(13,53,33,58,(150,106,68)); box(13,58,33,71,(104,70,48)); box(9,49,30,54,INK); box(10,50,29,53,(176,130,84)); poly([(26,36),(31,36),(33,52),(28,52)],INK); poly([(27,37),(30,37),(32,51),(29,51)],(132,92,60))
    # 車身：橫木板、鐵條
    box(30,50,144,78,INK)
    for i in range(4): y=51+i*6.6; box(31,y,143,y+6,[(128,88,58),(114,78,52),(102,68,46),(86,56,40)][i]); [box(x,y+q,x+8+q*2,y+q+.8,[(110,74,50),(98,66,44),(86,56,40),(72,46,34)][i]) for x,q in zip(R.integers(32,122,7),R.integers(1,5,7))]; box(31,y,143,y+.9,[(156,112,74),(136,96,64),(120,82,56),(102,68,46)][i])
    for x in (33,70,104,139): box(x,50,x+4,78,INK); box(x+.8,51,x+3,77,(96,96,108)); box(x+.8,51,x+1.6,77,(150,150,162))
    # 皮篷：拱形，頂上亮、底下暗，一根一根骨架撐出來
    top=lambda x:4+(1.8*abs(((x-34)/18.2)%1-.5)**1.5*2.6)
    xs=np.linspace(30,146,120); edge=[(x,top(x)) for x in xs]; low=[(x,49+2.2*abs(math.sin((x-30)/116*math.pi*8))) for x in xs[::-1]]; poly([(26,44),(26,20),(29,9)]+edge+[(148,12),(148,49)]+low,INK)
    a=np.asarray(im).copy(); Y,X=[q/Z for q in np.mgrid[:H*Z,:W*Z]]; tp=4+(1.8*np.abs(((X-34)/18.2)%1-.5)**1.5*2.6); bt=48+2.2*np.abs(np.sin((X-30)/116*math.pi*8)); m=(X>31)&(X<146.6)&(Y>tp+1.2)&(Y<bt); v=(Y-tp)/(bt-tp); rib=((X-34)/18.2)%1; n=ndi.gaussian_filter(R.standard_normal((H,W)),(5,1.6)); n=n/np.abs(n).max(); n=np.kron(n,np.ones((Z,Z)))
    L=1.02-.62*v**1.25-.16*np.abs(rib-.5)*2*(v>.12)+.16*n+.12*(np.abs(rib-.12)<.06)-.26*(np.abs(rib)<.035)-.26*(np.abs(rib-1)<.02); pal=np.array([(64,50,46),(88,70,60),(114,92,76),(142,118,96),(170,146,118),(198,176,144)]); a[m]=np.c_[pal[np.digitize(L,[.42,.58,.72,.86,.98])][m],np.full(m.sum(),255)]
    im=Image.fromarray(a.astype('uint8')); d=ImageDraw.Draw(im)
    d.polygon(P([(27,45),(27,21),(30,11),(38,8),(36,22),(36,48)]),fill=(20,14,20)); d.line(P([(38,8),(36.4,22),(36.2,48)]),fill=(198,176,144),width=round(1.4*Z)); d.line(P([(27,45),(27,21),(30,11),(38,7)]),fill=(142,118,96),width=round(1.6*Z))      # 車頭的開口：裡面全黑
    for x in np.arange(40,146,6.1): d.line(P([(x,49.4),(x+.8,53)]),fill=(196,170,128),width=round(.8*Z))      # 綁篷子的繩結
    return im
def finish(im):
    a=np.asarray(im).astype(float); al=a[...,3:]/255; s=(a[...,:3]*al).reshape(H,Z,W,Z,3).sum((1,3)); n=al.reshape(H,Z,W,Z).sum((1,3)); o=np.zeros((H,W,4),'uint8'); o[...,:3]=(s/np.maximum(n,1e-6)[...,None]).clip(0,255); o[...,3]=(n>Z*Z*.5)*255; return Image.fromarray(o)
if __name__=='__main__':
    body=main()
    # 近的兩個輪子最後疊上去
    im=body
    def wheel(im,x,y,r):
        d=ImageDraw.Draw(im); L=lambda A,B,c,w:d.line([(A[0]*Z,A[1]*Z),(B[0]*Z,B[1]*Z)],fill=c,width=round(w*Z))
        for t in [a*math.pi/5+.2 for a in range(10)]: e=(x+math.cos(t)*(r-3),y+math.sin(t)*(r-3)); L((x,y),e,INK,3.2); L((x,y),e,(140,98,64),1.8)
        Y,X=[q/Z for q in np.mgrid[:H*Z,:W*Z]]; q=np.hypot(X-x,Y-y); g=((X-x)*-.5+(Y-y)*-.85)/r; a=np.asarray(im).copy(); a[(q<r)&(q>r-4.4)]=INK+(255,)
        for lo,hi,c in ((-9,-.4,(88,58,40)),(-.4,.3,(128,88,58)),(.3,9,(180,134,90))): a[(q<r-1)&(q>r-3.4)&(g>=lo)&(g<hi)]=c+(255,)
        a[q<4.8]=INK+(255,); a[q<3.6]=(160,118,78,255); a[q<1.5]=(80,52,38,255); return Image.fromarray(a)
    im=wheel(wheel(im,44,81,17),124,81,17); o=finish(im); o=o.crop(o.getbbox()); o.save('game/assets/coach.png'); print(o.size)
