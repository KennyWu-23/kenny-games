# 白馬：站著的一張（horse.png）、載著喬安跑的十二格（horser.webp）
#   uv run --no-project --with pillow --with numpy --with scipy --with opencv-python-headless python tools/art/horse.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from forest import *
from PIL import ImageDraw
import actors as AC,math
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
def hd(im,h,name,frames=1):                                   # 兩倍細（game/assets/foe/名.webp），格子大小是 small 的剛好兩倍
    W=im.width//frames; H=round(h*PX); w=round(W*H/im.height); a=np.asarray(im); o=np.concatenate([AC.fine(a[:,i*W:(i+1)*W],a[:,i*W:(i+1)*W,3]>127,(0,0,W,im.height),w*2,H*2) for i in range(frames)],1); AC.foe(OUT,o,name); print(name,w*2,H*2)
def soft(im,s=2.8,n=48):                                        # 原圖一個色塊 5 點寬，直接縮會一階一階：每種顏色各自暈開、誰最濃就是誰的，輪廓就順了；顏色從原圖同一塊裡取，陰影的層次還在
    a=np.asarray(im.convert('RGB')); bg=np.abs(a.astype(int)-a[3,3]).sum(2)<60; q=im.convert('RGB').copy(); b=a.copy(); b[bg]=a[~bg].mean(0); L=np.asarray(Image.fromarray(b).quantize(n,method=Image.MAXCOVERAGE,dither=0)).astype(int).copy(); L[bg]=n
    import cv2; G=lambda q:cv2.GaussianBlur(q,(0,0),s); best=np.zeros(L.shape,'float32'); out=a.astype('float32').copy()
    for k in np.unique(L):
        m=(L==k).astype('float32'); v=G(m); w=v>best; best[w]=v[w]
        for c in range(3): z=G(m*a[...,c]); out[...,c][w]=(z/np.maximum(v,1e-4))[w]
    return Image.fromarray(out.clip(0,255).astype('uint8'))
def mute(im,lo,hi,k):                                         # 太鮮豔的顏色（色相 lo～hi，0～255）淡一點，跟原本遊戲裡的顏色一樣
    a=np.asarray(im); h=np.asarray(Image.fromarray(a[...,:3]).convert('HSV')).astype(float).copy(); m=(h[...,0]>=lo)&(h[...,0]<=hi)&(h[...,1]>110); h[...,1][m]*=k; h[...,2][m]*=.5+.5*k; return Image.fromarray(np.dstack([np.asarray(Image.fromarray(h.clip(0,255).astype('uint8'),'HSV').convert('RGB')),a[...,3]]))
def stand():
    im=key('ohorse_9511.png',soft); hd(im.crop(im.getbbox()),2.35,'horse')
# ── 奔跑：12 格一輪。腿用畫的（上半段、下半段、蹄），蹄子踩到地上就不動、身體從上面過去；膝蓋往前折、後腿的飛節往後折
N=12; STRIDE=1068; HOLD=.22                                 # 一輪跑多遠（原圖的點數，scene44.js 的 gallop 照這個換格）、一條腿有多少時間踩在地上
GY=690; INK=(8,6,8); LEGS=dict(ff=(392,474,.36,0,1),nf=(372,470,.50,0,0),fh=(640,470,.0,1,1),nh=(690,462,.13,1,0))      # 腿根 x y、幾時落地、後腿、遠的那一邊
def track(u,K):                                              # 經過這些點的平順曲線
    from scipy.interpolate import PchipInterpolator as P; x,y=zip(*K); return float(P(x,y)(u))
def leg(ph,hind):                                            # 這一刻蹄子在腿根前面多遠、離地多高、蹄子轉幾度（正：蹄尖往後翻）
    R=STRIDE*HOLD/2
    if ph<HOLD: t=ph/HOLD; return R-2*R*t,0,track(t,[(0,-8),(.3,0),(.75,0),(1,38)])
    u=(ph-HOLD)/(1-HOLD); up=72 if hind else 92
    return track(u,[(0,-R),(.14,-R-16),(.5,-10),(.84,R+22),(1,R)]),track(u,[(0,0),(.16,34),(.46,up),(.8,48),(1,0)]),track(u,[(0,38),(.2,52),(.46,22),(.8,4),(1,-8)] if hind else [(0,38),(.2,86),(.46,110),(.8,10),(1,-8)])
def limb(im,body,x,y,hind,far,ph,gy):
    d,up,tw=leg(ph,hind); x-=d*.10; A,B=(126,98) if hind else (112,92); t=math.radians(tw); hx,hy=x-d*.9,gy-up-12; px,py=hx-math.sin(t+.25)*26*(1 if tw>20 else .5),hy-math.cos(t+.25)*26      # px,py：球節
    vx,vy=px-x,py-y; D=min(math.hypot(vx,vy),A+B-2); D=max(D,abs(A-B)+4); k=math.hypot(vx,vy); vx,vy=vx/k,vy/k; px,py=x+vx*D,y+vy*D; c=(A*A+D*D-B*B)/(2*A*D); s=math.sqrt(max(0,1-c*c)); n=(vy,-vx) if hind else (-vy,vx); kx,ky=x+A*(vx*c+n[0]*s),y+A*(vy*c+n[1]*s)
    W,H=im.size; Y,X=np.mgrid[:H,:W].astype('float32'); m=np.full((H,W),-1e3,'float32'); side=np.zeros((H,W),'float32')
    def cap(a,b,r0,r1):
        nonlocal m,side; ex,ey=b[0]-a[0],b[1]-a[1]; L=max(ex*ex+ey*ey,1e-3); q=np.clip(((X-a[0])*ex+(Y-a[1])*ey)/L,0,1); r=r0+(r1-r0)*q; dx,dy=X-a[0]-ex*q,Y-a[1]-ey*q; f=r-np.hypot(dx,dy); w=f>m; l=math.sqrt(L); side=np.where(w,(dx*ey-dy*ex)/l/r*np.sign(ey or 1),side); m=np.maximum(m,f)
    r0=(54 if hind else 40)*(.86 if far else 1); cap((x,y),(kx,ky),r0,19 if hind else 18); cap((kx,ky),(px,py),17,11); cap((px,py),(px,py),14,14); hoofc=(px+(hx-px)*.55,py+(hy-py)*.55); cap((px,py),hoofc,13,13)
    fill=m>0; hoof=Image.new('L',(W,H)); ca,sa=math.cos(t),math.sin(t); T=lambda u,v:(hx+u*ca+v*sa,hy-u*sa+v*ca); ImageDraw.Draw(hoof).polygon([T(-12,-12),T(13,-12),T(16,12),T(-22,12)],fill=255); hoof=np.asarray(hoof)>0
    al=fill|hoof; line=ndi.binary_dilation(al,ndi.generate_binary_structure(2,1),iterations=6)&~al; line|=ndi.binary_dilation(hoof,iterations=3)&~hoof&fill
    col=np.zeros((H,W,3),'uint8'); col[fill]=(172,176,196) if far else (248,249,250); col[fill&(side>(.05 if far else .42))]=(144,147,168) if far else (206,209,216); col[hoof]=(74,32,22) if far else (104,54,34); col[hoof&(Y>hy+4)]=(52,20,14) if far else (74,34,22)
    if not far: inn=ndi.binary_erosion(body,iterations=7); line&=~inn; fill_=fill&~(inn&(side>.42)); col[fill&inn]=(248,249,250)
    a=np.asarray(im).copy(); a[al]=np.dstack([col,np.full((H,W),255,'uint8')])[al]; a[line]=INK+(255,); return Image.fromarray(a)
def ride():
    im=mute(key('ohorsr_9521.png',lambda m:soft(solo(m))),140,175,.62); a=np.asarray(im).copy(); H,W=a.shape[:2]; Y,X=np.mgrid[:H,:W]
    a[(Y>476)&(X<430)&(Y>476)]=0; a[(Y>519)&(X<700)]=0; a[(X>560)&(X<800)&(Y>505)]=0; body=Image.fromarray(a); d=ImageDraw.Draw(body)      # 身體：四條腿拿掉，胸口、肚子、屁股的輪廓補起來
    hull=[(322,462),(334,488),(362,506),(410,515),(540,514),(600,500),(650,512),(700,520),(728,505),(735,470),(700,440),(600,470),(420,476)]; d.polygon(hull,fill=(248,249,250,255)); d.polygon([(362,500),(410,508),(540,507),(600,492),(650,504),(700,512),(700,500),(600,478),(540,492),(420,496)],fill=(206,209,216,255)); d.line(hull[:10],fill=INK+(255,),width=7,joint='curve'); d.rectangle((464,470,482,514),fill=(84,20,14,255))
    F=[]
    for i in range(N):
        p=i/N; up=9*math.cos(2*math.pi*(p-.84)); tilt=2.0*math.sin(2*math.pi*(p-.30)); o=Image.new('RGBA',(W+80,H+60)); O=(40,40); sh=lambda q:q.rotate(tilt,Image.BICUBIC,center=(530,430)); g=Image.new('RGBA',o.size); g.paste(body,(O[0],round(O[1]-up))); g=g.rotate(tilt,Image.BICUBIC,center=(530+O[0],430+O[1])); bm=np.asarray(g)[...,3]>127
        def root(x,y): t=math.radians(-tilt); u,v=x-530,y-430; return 530+O[0]+u*math.cos(t)-v*math.sin(t),430+O[1]-up+u*math.sin(t)+v*math.cos(t)
        for n in ('ff','fh',None,'nf','nh'):
            if n is None: o.alpha_composite(g); continue
            x,y,at,hind,far=LEGS[n]; o=limb(o,bm,*root(x,y),hind,far,(p-at)%1,GY+O[1])
        F.append(o)
    b=[f.getbbox() for f in F]; x0,y0,x1,y1=min(q[0] for q in b),min(q[1] for q in b),max(q[2] for q in b),max(q[3] for q in b); print('全高',y1-y0); S=Image.new('RGBA',((x1-x0+8)*N,y1-y0)); [S.paste(f.crop((x0,y0,x1,y1)),(i*(x1-x0+8)+4,0)) for i,f in enumerate(F)]; hd(S,2.75*(y1-y0)/OLD,'horser',N)
OLD=574                                                      # 舊圖這麼高的時候畫成 2.75：大小照舊
if __name__=='__main__': stand(); ride()
