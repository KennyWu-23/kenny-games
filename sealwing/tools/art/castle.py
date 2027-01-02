# 第二十一段以後的擺設和怪物：本機繪圖模型的原圖（ai-draw/sw/job31.py 畫的）→ 遊戲用的小張像素圖。零件用 forest.py 的
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/castle.py [名字…]
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from forest import *
def dehalo(name,keep=.8,halo=True,crop=True):                                                 # 燈和蠟燭外面那圈粉紅色的光暈去掉（遊戲裡自己會發光）
    im=Image.open(OUT+name+'.png').convert('RGBA'); a=np.asarray(im).astype(int).copy(); r,g,b,A=[a[...,i] for i in range(4)]; bad=(b>g+16)&(r>g+50)&halo; bad|=(b>g+18)&(r>g+10)&(r+g+b<360)&(np.arange(a.shape[0])[:,None]>a.shape[0]*keep); bad|=(b>r+16)&(b>g+20)&(r+g+b<250)&(np.arange(a.shape[0])[:,None]>a.shape[0]*keep)&(not halo); a[bad]=0; im=Image.fromarray(a.astype('uint8')); im=im.crop(im.getbbox()) if crop else im; im.save(OUT+name+'.png'); print(name,im.size)
C='pcastle_8001.png'; Y=(.24,.72)
JOBS=dict(
 beast=lambda n:(prop(n,C,(.19,Y[0]),h=1.75,f0=.02),dehalo(n)), shield2=lambda n:prop(n,C,(.51,Y[0]),h=1.0,f0=.02), glim=lambda n:(prop(n,C,(.82,Y[0]),h=.72,f0=.02),dehalo(n)),
 candela=lambda n:(prop(n,C,(.19,Y[1]),h=1.55,f0=.04),dehalo(n)), armour=lambda n:(prop(n,C,(.5,Y[1]),h=1.95,f0=.02),dehalo(n)), throne=lambda n:(prop(n,C,(.83,Y[1]),h=2.1,f0=.02),dehalo(n,halo=False)),
 fountain=lambda n:prop(n,'pyard_8011.png',None,w=4.4,f0=.02,flat=False,colors=34) and dehalo(n,.4),
 # 小妖精（其他怪物在 beasts.py）

 mfairy=lambda n:elf(n),
 # 擺設
 ratty=lambda n:ratty(n),
 wagon=lambda n:prop(n,'owagon_8211.png',None,w=3.0,f0=.02,colors=34) and dehalo(n,.8,False), crystal=lambda n:prop(n,'ocrystal_8231.png',None,h=3.0,f0=.02,colors=34) and dehalo(n,.8,False),
 venn=lambda n:(soft(n,'oven_8261.png',2.3,1050/1153,tol=34),dots(n,VENN,[(47,23,52,28),(13,69,21,72),(87,65,94,71)])), kal=lambda n:(soft(n,'okalc_8811.png',2.5,green=True),smooth(n,(92,76,124,150))),
 inn_=lambda n:S7(n,(.18,.30),w=.9), moon=lambda n:S7(n,(.5,.30),w=.9), stele2=lambda n:S7(n,(.82,.28),h=1.6), potion=lambda n:S7(n,(.19,.75),h=1.75), orb=lambda n:S7(n,(.5,.8),h=.95), hay=lambda n:S7(n,(.8,.77),h=1.45))
def ratty(n):                                                 # 真的老鼠（地上跑的那種），兩格
    from PIL import ImageDraw; K=6; o=Image.new('RGBA',(96*K//2,28*K),(0,0,0,0)); d=ImageDraw.Draw(o); INK=(44,34,38,255); B=(132,112,104,255); L=(170,150,140,255); P=(214,150,146,255)
    o=Image.new('RGBA',(96*K,28*K)); d=ImageDraw.Draw(o)
    for f in (0,1):
        X=lambda *v:tuple((q+(48*f if i%2==0 else 0))*K for i,q in enumerate(v)); up=f*1.2
        d.line([X(13,18),X(7,20-f*3),X(2,15+f*4)],fill=P,width=int(1.6*K)); [d.line([X(x,20),X(x+(3 if f else -1.5),25)],fill=INK,width=2*K) for x in (17,21,30,34)]
        d.ellipse(X(11,9-up,36,24-up),fill=INK); d.ellipse(X(27,8-up,43,21-up),fill=INK); d.polygon([X(38,11-up),X(47,17-up),X(38,20-up)],fill=INK); d.ellipse(X(12.4,10.4-up,34.6,22.6-up),fill=B); d.ellipse(X(28,9.4-up,41.6,19.6-up),fill=B); d.polygon([X(38,12.6-up),X(45.4,16.8-up),X(38,18.8-up)],fill=B); d.ellipse(X(15,11.4-up,30,17-up),fill=L)
        d.ellipse(X(28,4-up,35,12-up),fill=INK); d.ellipse(X(29.2,5.2-up,33.8,10.8-up),fill=P); d.ellipse(X(37,12-up,39.4,14.6-up),fill=(20,14,18,255)); d.ellipse(X(44.4,15.4-up,47,18-up),fill=P)
    a=np.asarray(o).copy(); m=a[...,3]>0; Y,X=np.mgrid[:a.shape[0],:a.shape[1]]; r=np.random.default_rng(4); fur=(np.abs(a[...,:3].astype(int)-np.array(B[:3])).sum(2)<6)|(np.abs(a[...,:3].astype(int)-np.array(L[:3])).sum(2)<6); z=ndi.gaussian_filter(r.standard_normal(m.shape),(2.2,6)); z/=np.abs(z).max()      # 毛：背上亮、肚子暗，一絲一絲的
    v=np.clip((Y/K-9)/14,0,1); k=(1.16-.44*v+.16*z)[...,None]; c=a[...,:3].astype(float); base=ndi.gaussian_filter(np.where(fur[...,None],c,0),(K*.5,K*.5,0))/np.maximum(ndi.gaussian_filter(fur*1.,K*.5),1e-3)[...,None]; c=np.where(fur[...,None],base*k,c); a[...,:3]=c.clip(0,255); o=Image.fromarray(a); d=ImageDraw.Draw(o)
    for f in (0,1):
        up=f*1.2; d.ellipse([(38+48*f)*K,(12.3-up)*K,(38.7+48*f)*K,(13-up)*K],fill=(236,232,236,255)); [d.line([(43.6+48*f)*K,(17-up)*K,(41+48*f)*K,(y-up)*K],fill=(224,214,210,255),width=2) for y in (17.2,18.8)]
    import actors as AC; a=np.asarray(o); AC.foe(OUT,np.concatenate([AC.fine(a[:,i*48*K:(i+1)*48*K],a[:,i*48*K:(i+1)*48*K,3]>127,(0,0,48*K,28*K),96,56) for i in (0,1)],1),n); print(n)
def smooth(n,b):                                              # 裙子上太貼身的陰影抹平，只留一點點直的摺痕
    im=Image.open(OUT+n+'.png').convert('RGBA'); a=np.asarray(im).copy(); q=a[b[1]:b[3],b[0]:b[2]]; k=(q[...,3]>0)&(q[...,:3].min(2)>120)&(q[...,0].astype(int)>150)&(np.abs(q[...,2].astype(int)-q[...,1])<60); t=np.arange(q.shape[0])/q.shape[0]; c=np.array([250,251,253])[None]*(1-t[:,None])+np.array([190,190,230])[None]*t[:,None]; X=np.arange(q.shape[1]); f=np.isin(X,(9,16,22))[None,:,None]*12; v=np.repeat(c[:,None],q.shape[1],1)-f; q[...,:3][k]=(np.round(v/7)*7).clip(0,255)[k]; Image.fromarray(a).save(OUT+n+'.png')
def dots(n,D,SK=()):                                                # 縮小後看不清楚的五官，一點一點補上
    im=Image.open(OUT+n+'.png').convert('RGBA')
    for c,P in D: [im.putpixel(q,c+(255,)) for q in P]
    for x0,y0,x1,y1 in SK:                                    # 限色時被染成紫色的皮膚（脖子、指尖）
        for y in range(y0,y1):
            for x in range(x0,x1):
                r,g,b,al=im.getpixel((x,y))
                if al and b>g+12: im.putpixel((x,y),(222,164,146,255) if r+g+b>300 else (150,88,92,255))
    im.save(OUT+n+'.png')
VENN=[((92,40,92),[(42,14),(43,14),(44,14),(45,14),(51,14),(52,14),(53,14)]),((176,52,132),[(43,15),(44,15),(43,16),(44,16),(51,15),(52,15),(51,16),(52,16)]),((255,236,248),[(43,15),(51,15)]),((206,110,118),[(47,20),(48,20),(49,20)])]
def soft(n,f,h,cut=1,colors=56,px=80,tol=60,green=False):                   # 大張的人物：背景從邊緣淹進來，被頭髮圍住的背景只在顏色跟旁邊的背景幾乎一樣時才去掉，不會挖到手指和臉
    a=np.asarray(Image.open(SRC+f).convert('RGB')).astype(int); H,W,_=a.shape; G=np.zeros((H,W))
    for ax in (0,1):
        for k in range(3): G=np.maximum(G,np.abs(np.diff(a[...,k],axis=ax,prepend=np.take(a[...,k],[0],ax))))
    l,_=ndi.label(G<22); e=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0}; out=np.isin(l,list(e)); j=ndi.distance_transform_edt(~out,return_distances=False,return_indices=True); near=a[j[0],j[1]]; d=np.abs(a-near).sum(2)
    out|=ndi.binary_dilation(out,iterations=3)&(d<110)|ndi.binary_opening(d<tol,iterations=3); out|=green&(a[...,1]>a[...,0]+34)&(a[...,1]>a[...,2]+30); m=~out; m[int(H*cut):]&=(a[int(H*cut):,:,1]>a[int(H*cut):,:,0]); m=ndi.binary_opening(m,iterations=1); m=biggest(m,4); ys,xs=np.where(m); z=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); hh=round(h*px); w=round(hh*(z[2]-z[0])/(z[3]-z[1])); im=down(a,m,z,w,hh,colors,.45); im.save(OUT+n+'.png'); print(n,im.size)
def elf(n):                                                   # 小妖精：翅膀是紫色的、背景是桃紅色，一般去背會把翅膀和黑邊挖破，所以只比跟背景差多少
    a=np.asarray(Image.open(SRC+'ofairy_8251.png').convert('RGB')).astype(int); H,W,_=a.shape; bg=np.median(np.concatenate([a[:,:30],a[:,-30:]],1),1)[:,None]
    d=np.abs(a-bg).sum(2); m=d>95; r,g,b=a[...,0],a[...,1],a[...,2]; m&=~((r-g>70)&(b-g>40)&(r>80)&(np.arange(H)[:,None]>H*.72)); m=plug(ndi.binary_opening(m,iterations=1),260); bs=sorted([q for q in blobs(m) if q[3]-q[1]>100],key=lambda q:q[0]); print(n,bs); o=Image.new('RGBA',(272*3,192)); import actors as AC
    for i,c in enumerate(bs[:3]):
        q,z=grab(a,m,c,.10,6); s=80/320; w,h=round((z[2]-z[0])*s),round((z[3]-z[1])*s); o.paste(Image.fromarray(AC.fine(a,q,z,w*2,h*2)),((136*i+(136-w)//2)*2,(96-h)*2))
    AC.foe(os.environ.get('OUT','game/assets/'),np.asarray(o),n)
def mon(n,f,unit): monster(n,f,unit,[0,1,2]); dehalo(n,.86,crop=False)
def S7(n,at,**k): prop(n,'oseven_8241.png',at,f0=.02,colors=30,**k); dehalo(n,.85,False)
if __name__=='__main__':
    for n in sys.argv[1:] or JOBS: JOBS[n](n)
