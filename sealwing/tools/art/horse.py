# 白馬：站著的一張（horse.png）、載著喬安跑的四格（horser.png：四條腿各自繞著肩膀和髖部擺，身體一上一下）
#   uv run --no-project --with pillow --with numpy --with scipy python tools/art/horse.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from forest import *
from PIL import ImageDraw
SW='C:/Users/user/ai-draw/sw/'
def solo(im):                                                 # 原圖畫了兩個小孩，原作只有喬安一個人騎：後面那個擦掉，補上馬鞍
    d=ImageDraw.Draw(im); d.polygon([(566,182),(668,182),(668,343),(606,343),(574,347),(567,322),(571,300),(574,288),(569,258)],fill=im.getpixel((5,5))); d.polygon([(556,346),(600,349),(600,380),(592,424),(534,424),(534,372)],fill=(112,38,24)); d.polygon([(590,352),(600,352),(600,436),(590,436)],fill=(168,84,38)); d.line([(540,346),(572,347),(604,350),(640,342)],fill=(8,6,8),width=5); d.line([(562,366),(586,366)],fill=(140,58,34),width=3); return im
def key(f,fix=lambda m:m):                                    # 去掉洋紅底和腳下的影子
    a=np.asarray(fix(Image.open(SW+f).convert('RGB'))).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; bg=(r-g>70)&(b-g>34); m=~ndi.binary_dilation(bg,iterations=1); l,n=ndi.label(m); z=ndi.sum(m,l,range(1,n+1)); m=l==1+int(np.argmax(z)); return Image.fromarray(np.dstack([a,m*255]).astype('uint8'))
def small(im,h,name,frames=1,colors=40):                      # 縮成遊戲的大小；每一格用同一個倍率
    W=im.width//frames; a=np.asarray(im).astype(float); H=round(h*PX); k=H/im.height; w=round(W*k); o=Image.new('RGBA',(w*frames,H))
    for i in range(frames):
        q=a[:,i*W:(i+1)*W]; A=np.asarray(Image.fromarray((q[...,3]).astype('float32')).resize((w,H),Image.BOX))/255; C=np.stack([np.asarray(Image.fromarray((q[...,c]*q[...,3]/255).astype('float32')).resize((w,H),Image.BOX))/np.maximum(A,1e-3) for c in range(3)],2).clip(0,255).astype('uint8'); o.paste(Image.fromarray(np.dstack([C,((A>.5)*255).astype('uint8')])),(i*w,0))
    al=np.asarray(o)[...,3]; q=np.asarray(o.convert('RGB').quantize(colors,dither=0).convert('RGB')); Image.fromarray(np.dstack([q*(al[...,None]>0),al])).save(OUT+name+'.png'); print(name,w,H)
def stand():
    im=key('ohorse_9511.png'); small(im.crop(im.getbbox()),2.35,'horse')
LEG=dict(ff=([(380,514),(442,514),(462,640),(462,702),(380,702)],(412,510)),fh=([(576,484),(624,484),(652,520),(680,552),(640,690),(540,690)],(604,486)),
 nf=([(352,474),(424,490),(424,522),(310,535),(360,600),(356,660),(240,660),(250,500),(306,478)],(402,498)),nh=([(652,500),(700,470),(740,500),(780,530),(800,704),(720,704),(716,590),(700,556),(664,532)],(706,500)))
A=dict(ff=(0,-15,-27,-13),fh=(0,12,24,11),nf=(0,15,28,14),nh=(0,-13,-25,-12)); BOB=(0,9,2,9)
def ride():
    im=key('ohorsr_9521.png',solo); rest=np.asarray(im).copy(); P={}
    for n,(poly,_) in LEG.items():
        m=Image.new('L',im.size); ImageDraw.Draw(m).polygon(poly,fill=255); m=np.asarray(m)>0; q=np.asarray(im).copy(); q[~m]=0
        
        P[n]=Image.fromarray(q); Y,X=np.mgrid[:m.shape[0],:m.shape[1]]; rest[m&~({'nf':(Y<512)&(X>326),'nh':Y<522,'fh':Y<496,'ff':Y<518}[n])]=0      # 腿根留在身體上，腿擺動的時候才不會露出洞
    rest=Image.fromarray(rest); d=ImageDraw.Draw(rest)
    d.polygon([(338,496),(420,484),(452,512),(350,516)],fill=(244,246,247,255)); d.ellipse((682,474,730,524),fill=(246,248,248,255))
    F=[]
    for i in range(4):
        o=Image.new('RGBA',(im.width,im.height+40))
        for n in('ff','fh',None,'nf','nh'): o.alpha_composite(rest,(0,20+BOB[i]-4)) if n is None else o.alpha_composite(P[n].rotate(A[n][i],Image.BICUBIC,center=LEG[n][1]),(0,20+BOB[i]-4))
        F.append(o)
    F[0]=Image.new('RGBA',F[0].size); F[0].alpha_composite(im,(0,16)); b=[f.getbbox() for f in F]; x0,y0,x1,y1=min(q[0] for q in b),min(q[1] for q in b),max(q[2] for q in b),max(q[3] for q in b); W=x1-x0+8; S=Image.new('RGBA',(W*4,y1-y0)); [S.paste(f.crop((x0,y0,x1,y1)),(i*W+4,0)) for i,f in enumerate(F)]; small(S,2.75,'horser',4)
if __name__=='__main__': stand(); ride()
