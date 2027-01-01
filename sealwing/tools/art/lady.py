# 白髮女子：長髮和長裙都到腳踝，走路時看不到腿，不能用 actors.py 那套拆關節的做法，另外做。
# 三面圖的草稿：頭用派蒂亞的底圖換髮色（比例才會跟大家一樣），長髮、白裙、光腳用畫的，再交給 pose_job.py 圖生圖畫細
# 用法（都在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：
#   python tools/art/lady.py          → game/assets/lady.png（0 站、1～24 走、25 吸氣；四列＝正面、朝左、背面、朝右）、lady_pose.png（朝左伸手拉人、背對鏡頭舉手指路，各兩格）
#   python tools/art/lady.py rough   → ai-draw/sw/st/rough_ladyN.png（垂手）、rough_ladyP.png（側面伸手拉人、背面舉手指路）
import math, os, sys; sys.path.insert(0,"tools/art")
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw
ST='C:/Users/user/ai-draw/sw/st/'; INK=(52,44,66); HAIR,HD,HL=(206,206,234),(158,158,200),(238,240,252); WH,WD,WL=(236,234,244),(190,188,216),(252,250,255); SK,SKD=(240,204,178),(206,158,134); GO,GD=(224,196,108),(170,136,64); BG=(184,60,124)
def rough():
    B=Image.open(ST+'patiaMN_2701_.4.png').convert('RGB'); a=np.asarray(B).astype(float); bg=np.abs(a-a[2:8,2:8].mean((0,1))).sum(2)<70; l=a.mean(2); r,g,b=a[...,0],a[...,1],a[...,2]
    hair=~bg&(g>r+6)&(g>b-2)&(np.arange(704)[:,None]<320); t=a.copy(); k=np.clip(l/150,.5,1.2)[...,None]; t[hair]=(np.array((198,198,228))*k).clip(0,255)[hair]; amber=(r-b>70)&(g-b>30)&~bg&(np.arange(704)[:,None]<220)&(np.arange(704)[:,None]>198)&(((np.arange(1216)[None]>168)&(np.arange(1216)[None]<196))|((np.arange(1216)[None]>224)&(np.arange(1216)[None]<252))|((np.arange(1216)[None]>548)&(np.arange(1216)[None]<572))); t[amber]=(l[...,None]*np.array((.95,.92,1.15))).clip(0,255)[amber]
    def head(x0,x1,y1): m=~bg&(np.arange(704)[:,None]<y1)&(np.arange(1216)[None]>=x0)&(np.arange(1216)[None]<x1); return Image.fromarray(np.dstack([t,m*255.]).astype('uint8'))
    def sh(d,p,c,w=4): d.polygon(p,fill=c); d.line(p+[p[0]],fill=INK,width=w,joint='curve')
    def strands(d,xs,y0,y1,dx=0): [d.line([(x,y0),(x+(x-xs[len(xs)//2])*.18+dx,y1)],fill=HD if i%2 else HL,width=5) for i,x in enumerate(xs)]
    def arm(d,p,w=30): d.line(p,fill=INK,width=w+7,joint='curve'); d.line(p,fill=SK,width=w,joint='curve'); x,y=p[-1]; d.ellipse((x-17,y-19,x+17,y+19),fill=SK,outline=INK,width=3)
    def front(d,cv,c=211):
        sh(d,[(c-76,150),(c+76,150),(c+92,360),(c+104,560),(c+92,648),(c+60,664),(c-60,664),(c-92,648),(c-104,560),(c-92,360)],HAIR); strands(d,[c-86,c-74,c-62,c+62,c+74,c+86],300,640)
        for x in (-30,30): d.ellipse((c+x-24,652,c+x+22,686),fill=SK,outline=INK,width=4)
        sh(d,[(c-52,300),(c+52,300),(c+40,400),(c+62,520),(c+76,652),(c+40,664),(c,658),(c-40,664),(c-76,652),(c-62,520),(c-40,400)],WH)
        for x in (-44,-20,8,34): d.line([(c+x*.5,430),(c+x*1.4,650)],fill=WD,width=6)
        for s in (-1,1): arm(d,[(c+s*58,330),(c+s*74,410),(c+s*80,488)]); sh(d,[(c+s*40,300),(c+s*72,316),(c+s*84,366),(c+s*50,372)],WH); d.line([(c+s*84,366),(c+s*50,374)],fill=GO,width=9)
        sh(d,[(c-40,396),(c+40,396),(c+43,422),(c-43,422)],GO); sh(d,[(c-62,302),(c-24,288),(c,322),(c+24,288),(c+62,302),(c+30,336),(c,346),(c-30,336)],GO); d.polygon([(c-20,284),(c+20,284),(c,318)],fill=SK); cv.alpha_composite(head(100,330,284))
        for s in (-1,1): sh(d,[(c+s*52,190),(c+s*78,190),(c+s*84,340),(c+s*78,470),(c+s*62,400),(c+s*56,300)],HAIR); d.line([(c+s*66,210),(c+s*72,420)],fill=HD,width=5)
    def side(d,cv,c=628,hold=False):
        d.ellipse((c-76,656,c-18,686),fill=SK,outline=INK,width=4); d.ellipse((c-40,658,c+22,687),fill=SK,outline=INK,width=4)
        sh(d,[(c-44,300),(c+34,296),(c+30,400),(c+50,540),(c+56,664),(c-10,668),(c-62,656),(c-56,540),(c-44,430),(c-42,400),(c-60,352)],WH)
        for x in (-30,-10,12): d.line([(c+x,430),(c+x*1.5-6,652)],fill=WD,width=6)
        sh(d,[(c-46,396),(c+30,396),(c+32,422),(c-46,422)],GO); sh(d,[(c-34,284),(c+30,280),(c+40,312),(c-10,332),(c-50,320)],GO); cv.alpha_composite(head(500,740,276))
        sh(d,[(c+2,130),(c+44,112),(c+70,140),(c+80,200),(c+86,300),(c+96,480),(c+104,640),(c+76,668),(c+52,652),(c+34,664),(c+22,520),(c+14,380),(c+2,290)],HAIR); strands(d,[c+20,c+34,c+48,c+60,c+72],180,640,14)
        if hold: arm(d,[(c-8,338),(c-70,378),(c-142,398)])
        else: arm(d,[(c+2,338),(c-2,410),(c-14,488)])
        sh(d,[(c-24,306),(c+20,304),(c+28,360),(c-20,372)],WH); d.line([(c+28,360),(c-20,374)],fill=GO,width=9)
        sh(d,[(c-50,196),(c-24,190),(c-22,300),(c-34,400),(c-46,320)],HAIR)
    def back(d,cv,c=1008,point=False):
        for x in (-30,30): d.ellipse((c+x-22,656,c+x+22,686),fill=SK,outline=INK,width=4)
        sh(d,[(c-48,300),(c+48,300),(c+64,520),(c+78,656),(c,668),(c-78,656),(c-64,520)],WH)
        for s in (-1,1):
            up=point and s<0; arm(d,[(c-60,330),(c-112,306),(c-150,236)] if up else [(c+s*62,330),(c+s*78,410),(c+s*82,488)]); sh(d,[(c-40,300),(c-76,300),(c-104,300),(c-92,338),(c-50,366)] if up else [(c+s*40,300),(c+s*74,316),(c+s*88,366),(c+s*50,372)],WH)
        cv.alpha_composite(head(890,1130,300)); sh(d,[(c-82,170),(c-60,120),(c+60,120),(c+82,170),(c+86,360),(c+96,560),(c+84,646),(c+44,630),(c+20,656),(c-14,634),(c-48,658),(c-84,640),(c-96,560),(c-86,360)],HAIR); strands(d,[c-66,c-48,c-30,c-10,c+10,c+30,c+48,c+66],190,630)
        cap=head(890,1130,176); cv.alpha_composite(cap)
    for n,h in (('N',False),('P',True)):
        cv=Image.new('RGBA',(1216,704),BG+(255,)); d=ImageDraw.Draw(cv); front(d,cv); side(d,cv,hold=h); back(d,cv,point=h); cv.convert('RGB').save(ST+f'rough_lady{n}.png')
# ── 三面圖 → 走路圖集
SRC='ladyN_5701_.6'; POSE='ladyP_5701_.6'; N=24; SX,SY=.99,1.045      # 比阿路思略高
HEM,BELT=656,420; VIEW=((211,100,322),(628,500,748),(1010,896,1122)); P1,P2=(600,440,748),(985,830,1122)        # 底圖上的裙襬、腰帶；每一塊的中心 x、左、右
def sheet(f):
    from actors import key; from scipy import ndimage as ndi
    im=Image.open(ST+f+'.png').convert('RGB'); d=ImageDraw.Draw(im)      # 眼睛縮小後太淡，像閉著：瞳孔補成深一點的紫色，再加一點高光
    for x0,x1 in ((175,191),(232,247)): d.pieslice((x0,184,x1,218),0,180,fill=(98,74,166)); d.rectangle((x0+3,203,x0+6,206),fill=(214,206,250))
    x=558 if f==SRC else 556; d.polygon([(x,201),(x+9,201),(x+8,212),(x+4,217),(x+1,212)],fill=(98,74,166)); a,m=key(im); l,n=ndi.label(m); z=ndi.sum(m,l,range(1,n+1)); m=np.isin(l,1+np.where(z>400)[0]); from actors import smallhead
    for c,x0,x1,T in ((211,100,322,120),(604,500 if f==SRC else 440,790,120),(1010,830,1122,160)): a,m=smallhead(a,m,c,262,.84,T,x0,x1)      # 頭縮小，跟大家同一個比例；長髮慢慢變寬
    return a,m
def bake(a,m,c,x0,x1,kind,t,raw=False):                                    # 一格：t＝None 站著、'in' 吸氣、0～1 走到哪裡
    from actors import FH,FW,K,GY,SC,shrink
    H,W=FH*K,FW*K; Y,X=np.mgrid[0:H,0:W].astype(float); sx=(X-W/2)/(SC*SX)+c; sy=(Y-GY)/(SC*SY)+686; w=0 if t in (None,'in') else 1; p=2*math.pi*(t if w else 0); out=np.zeros((H,W,3)); al=np.zeros((H,W))
    def draw(qx,qy,lo,hi,dim=1):                                 # 後畫的蓋在上面
        ix=np.rint(qx).astype(int); iy=np.rint(qy).astype(int); ok=(ix>=x0)&(ix<x1)&(iy>=lo)&(iy<hi)&(ix<a.shape[1])&(iy<a.shape[0]); v=np.zeros((H,W),bool); v[ok]=m[iy[ok],ix[ok]]; out[v]=a[iy[v],ix[v]]*dim; al[v]=1
    foot=[((x0,c),0),((c,x1),math.pi)] if kind!='side' else [((x0,x1),math.pi),((x0,x1),0)]
    for i,((f0,f1),h) in enumerate(foot):                        # 腳在裙子後面：踩地時往後滑、抬起時往前跨
        q=((p+h)/(2*math.pi))%1; st=q<.6; go=(1-2*q/.6) if st else -math.cos((q-.6)/.4*math.pi); up=0 if st else math.sin((q-.6)/.4*math.pi)
        if kind=='side': dx,dy=-34*go*w,-9*up*w
        else: dx,dy=0,((7*go if kind=='front' else -5*go)-8*up)*w
        draw(np.where((sx-dx>=f0)&(sx-dx<f1),sx-dx,-9),sy-dy,HEM+(6 if kind=='back' else 2),700,.8 if kind=='side' and i==0 else 1)
    bob=2.2*abs(math.sin(p)) if w else (1.6 if t=='in' else 0); by=sy+bob*np.clip((HEM-sy)/(HEM-BELT),0,1); k=np.clip((by-230)/(HEM-230),0,1.05); far=np.clip(np.abs(sx-c)/80,0,1.3)
    if kind=='side':                                             # 裙襬跟著腳一開一合；背後的長髮慢半拍往後飄
        back=np.clip((sx-(c+4))/70,0,1.2); d=w*k**1.7*(7*np.sin(p*2-k*1.4)*(1-back)+back*(9+6*np.sin(p*2-k*2.6-.7)))
    else: d=w*k**1.6*(6.5*np.sin(p-k*1.5)+far*np.sign(sx-c)*(2+3*np.sin(p*2-k*1.8)))
    if t=='in': d=k*far*np.sign(sx-c)*1.5
    draw(sx-d,by,0,HEM+(3 if kind=='front' else 8))
    if kind=='back': q=np.clip(np.abs(sx-1010)/96,0,1); f=1-.24*q**2.2-.10*np.clip((sy-300)/380,0,1); g=(sx>916)&(sx<1104); out[g]*=np.where(out.min(2)>120,f,1)[g][:,None]      # 背後的長髮：兩邊和下面暗一點，才有圓的感覺
    return np.dstack([out,al*255]) if raw else shrink(np.dstack([out,al*255]))
def one(q): f,(kind,v,t,fl)=q; global A_; A_=A_ if A_ and A_[0]==f else (f,*sheet(f)); c,al=bake(A_[1],A_[2],*v,kind,t); return (c[:,::-1],al[:,::-1]) if fl else (c,al)
A_=None
def strip(src,cells,path,colors):                                # cells：一列一列的 (哪一面, 位置, 時間, 要不要左右翻)
    from actors import finish,save,FW,FH
    n=len(cells[0]); C=np.zeros((FH*len(cells),FW*n,3)); A=np.zeros(C.shape[:2],bool)
    with Pool(4) as po:
        for j,(c,al) in enumerate(po.map(one,[(src,q) for row in cells for q in row],4)): r,i=divmod(j,n); at=np.s_[r*FH:(r+1)*FH,i*FW:(i+1)*FW]; C[at]=c; A[at]=al>.5
    save(finish(C,A,colors),path)
def build():
    ts=[None]+[i/N for i in range(N)]+['in']; strip(SRC,[[(kind,VIEW[v],t,fl) for t in ts] for kind,v,fl in (('front',0,0),('side',1,0),('back',2,0),('side',1,1))],'game/assets/lady.png',120)
    strip(POSE,[[('side',P1,None,0),('side',P1,'in',0),('back',P2,None,0),('back',P2,'in',0)]],'game/assets/lady_pose.png',110)
if __name__=='__main__': rough() if sys.argv[1:2]==['rough'] else build()
