# 一隻手拿著東西的居民：東西永遠在同一隻手上。往左走、往右走各有一張自己的圖，不是左右翻過來（folk.py 用）
#   原圖的側面只畫了一種，這裡做出另一種：把靠近鏡頭的手彎起來拿東西，或是把東西換到身體後面那隻手
#   位置都是三面圖的座標（1216 點寬），側面一律先畫成朝左；往右走的那張最後才翻過來
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import armswing as SW
HOLD=dict(arch=(1,0),guard=(0,1),oden=(0,1),lida=(1,0),painter=(1,1),old=(0,1))      # （朝左、朝右）1＝用這裡做的新圖，0＝用原本的側面
def poly(sh,P): q=Image.new('L',(sh[1],sh[0])); ImageDraw.Draw(q).polygon([tuple(p) for p in P],fill=1); return np.asarray(q)>0
def move(a,w,fx,fy):                                     # 把 w 這一塊搬走：fx、fy＝新位置的點 → 原本的點
    Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]].astype('float32'); x=np.rint(fx(X,Y)).astype(int); y=np.rint(fy(X,Y)).astype(int); ok=(x>=0)&(x<a.shape[1])&(y>=0)&(y<a.shape[0]); x=np.clip(x,0,a.shape[1]-1); y=np.clip(y,0,a.shape[0]-1); return a[y,x],ok&w[y,x]
def shift(a,w,dx,dy=0): return move(a,w,lambda X,Y:X-dx,lambda X,Y:Y-dy)
def mirror(a,w,K,dy=0): return move(a,w,lambda X,Y:K-X,lambda X,Y:Y-dy)
def bent(arm,th,el,k,dx=0,dy=0):                          # 手彎成固定的樣子 → 圖、範圍、手在哪裡
    M,b0,ax,y0,y1,eb=arm; Y,X=np.mgrid[0:b0.shape[0],0:b0.shape[1]].astype('float32'); qx,qy=SW.bend(X-dx,Y-dy,ax,y0,y1,eb,th,el,k); ok=(qx>=0)&(qx<b0.shape[1]-1)&(qy>=0)&(qy<b0.shape[0]-1)&(Y>y0-60*k); x=np.clip(qx,0,b0.shape[1]-1).astype(int); y=np.clip(qy,0,b0.shape[0]-1).astype(int)
    d=np.abs(qx-ax)+np.abs(qy-(y1-16)); i=np.unravel_index(np.argmin(d),d.shape); return b0[y,x],ok&M[y,x],(i[1],i[0])
def join(*L):                                            # 一層一層疊起來（後面的在上面）
    a=np.zeros_like(L[0][0]); m=np.zeros(L[0][1].shape,bool)
    for b,w in L: a[w]=b[w]; m|=w
    return a,m
def dim(l,k=.76): return l[0]*k,l[1]
# ── 正面、背面：原圖漏畫或拿錯手的 ──
def cane(a,m):                                           # 拄杖老人：側面的拳頭和手杖
    return m&poly(m.shape,[(484,386),(519,386),(521,420),(508,432),(504,690),(492,690),(492,432),(484,420)])
def views(n,a,m):
    o,k=a.copy(),m.copy(); Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]; W=a.shape[1]
    def put(l,under=False): w=l[1]&~k if under else l[1]; o[w]=l[0][w]; k[w]=True
    if n=='oden':                                        # 杖在左手：背面要在左邊
        z=X>800; k[z]=False; l=mirror(a,m&z,2016); w=l[1]&z; o[w]=l[0][w]; k|=w
    if n=='lida': put(mirror(a,m&basket(m),1216+12),True)                       # 籃子在右手：背面也看得到一半
    if n=='painter': put(mirror(a,palette(a,m),1230,-4),True)
    if n=='old':
        w=cane(a,m); g=lambda y0:(lambda X,Y:np.where(Y<y0+40,Y-y0+388,428+(Y-y0-40)*(680-428)/(680-y0-40)))      # 手放下來，杖露出來的一截就短一點
        l=move(a,w,lambda X,Y:X-108+500,g(440)); put(l); b=a.copy(); z=ndi.binary_erosion(w&(Y<428),iterations=3); b[z]=np.median(a[z],0)*(1.06-.16*((Y-392)/34.))[...,None][z]; l=move(b,w,lambda X,Y:1106-X+500,g(440)); put(l)      # 背面看到的是手背，不畫手指
    return o,k
def basket(m): return m&poly(m.shape,[(84,488),(96,472),(112,470),(120,466),(134,470),(146,466),(160,466),(176,474),(190,490),(184,505),(174,512),(172,540),(160,562),(108,562),(98,540),(94,512),(84,502)])
def palette(a,m): r,g,b=[a[...,i] for i in range(3)]; return m&~((b>g+8)&(b>r-25)&(g>110))&poly(m.shape,[(58,396),(72,392),(112,448),(120,458),(138,458),(140,462),(184,464),(184,482),(150,490),(146,502),(132,500),(122,490),(104,486),(70,478),(68,464),(96,460)])
# ── 側面的另一種（朝左）──  回傳：身體、身體範圍、甩的那隻手（靠近鏡頭的）、身體後面疊什麼、身體前面疊什麼、身體後面那隻手甩不甩
def side(n,a,m,limb,raw=None,lend=None):
    sh=m.shape; Y,X=np.mgrid[0:sh[0],0:sh[1]]; P=lambda *q:poly(sh,q)
    if n=='arch':                                        # 朝左：弓在靠近鏡頭的左手
        M,o,bm,*q=limb(n,a,m); arm=(M,a,*q); bm=bm&~P((430,0),(534,0),(534,120),(549,262),(549,520),(584,562),(584,655),(583,661),(500,661),(430,661))
        bow=m&P((346,0),(415,0),(415,470),(385,500),(330,695),(300,695),(300,655),(333,580),(358,490),(350,300)); 
        z=P((552,424),(604,424),(604,464),(552,464)); o[z]=o[np.minimum(Y+38,sh[0]-1),X][z]; z=P((552,403),(616,403),(616,424),(552,424)); o[z]=o[Y,np.full_like(X,634)][z]      # 腰包被弓手的手臂擋掉：腰帶接回去
        fa=m&P((281,350),(306,349),(318,372),(350,394),(354,404),(372,402),(393,412),(393,440),(376,447),(352,446),(336,445),(305,425),(281,395))
        return o,bm,arm,[],[mirror(a,bow,900),move(a,fa,lambda X,Y:np.where(X>528,372-(X-528)/1.18,900-X),lambda X,Y:Y)],True
    if n=='guard':                                       # 朝右：長槍在靠近鏡頭的右手，盾在身體後面
        M,o,bm,*q=limb(n,*raw); arm=(M,raw[0],*q); pole=m&P((70,0),(104,0),(116,690),(98,690)); fist=m&P((84,352),(112,346),(118,352),(120,400),(112,406),(84,404)); shd=m&P((277,383),(343,380),(343,470),(330,520),(306,556),(290,530),(279,470))
        z=bm&P((578,392),(646,392),(646,516),(578,516)); o[z]=o[Y,np.clip(646+((646-X)*.3).astype(int),0,sh[1]-1)][z]      # 腰甲：用旁邊沒被手擋到的那一段接過來，一層一層的線才不會斷
        b,w,(hx,hy)=bent(arm,.22,1.15,1); dx=hx-97; dy=hy-378; grip=P((84,342),(112,342),(112,412),(84,412)); a=a.copy(); gy=np.minimum(Y+72,sh[0]-1); gx=np.clip(np.rint(X+72*.0385).astype(int),0,sh[1]-1); gone=grip&(np.abs(X-97-(Y-378)*.0385)<12)&m[gy,gx];
        fst=a.copy(); a[gone]=a[gy,gx][gone]; pole=pole&~(grip&~gone)|gone; wood=np.where(((a[...,2]>a[...,0]+30)|(a[...,0]>a[...,2]+60))[...,None],np.array((84,64,54.)),a*.62)
        return o,bm,None,[shift(wood,shd,262,14)],[(b,w&~P((430,0),(hx+8,0),(hx+8,700),(430,700))),shift(a,pole,dx),shift(fst,fist,dx,dy)],None
    if n=='oden':                                        # 朝右：杖在後面的左手，靠近鏡頭的右手空著垂下來
        staff=m&(X<528)&((Y<252)|(Y>290)|(X<505)); hand=m&P((500,250),(538,246),(540,290),(500,294)); slv=m&P((536,262),(600,250),(600,500),(556,505),(545,420))
        far=[dim((a,slv)),(a,staff),(a,hand)]; cut=P((430,232),(560,232),(556,300),(553,700),(430,700)); hole=m&~cut&P((540,246),(650,240),(662,330),(640,470),(590,548),(540,560)); bm=m&~cut
        o=SW.under(a,hole,bm&~ndi.binary_dilation(hole,iterations=4)&(X>556)&(a.sum(2)<420)); tb,tm,tarm=lend; t=tarm[0]; r,g,bl=[tb[...,i] for i in range(3)]; L=tb.mean(2); c=np.array((34,6,16))+(np.clip(L/78,0,1.5)[...,None])*np.array((100,26,28)); fist=ndi.binary_fill_holes(ndi.binary_opening(t&(r>120)&(r-bl>45)&(Y>440)&(X<616)&(Y>440+(X-556)*.55),iterations=1)); red=np.where(fist[...,None],np.array((236,178,148))*np.clip(L/150,.45,1.08)[...,None],np.where(((r>bl+20)&(L>60))[...,None],np.array((196,58,60.)),c))      # 金邊拿掉：他正面的袖口沒有
        q=1.28; f=lambda X,Y:((X-606)/q+612,(Y-238)/q+316); l=move(red,t,lambda X,Y:f(X,Y)[0],lambda X,Y:f(X,Y)[1]); w=l[1]; e=w&~ndi.binary_erosion(w,iterations=3)&(Y>262); l[0][e]=l[0][e]*.3+np.array((20,2,10)); ys,xs=np.where(w); y0,y1=ys.min(),ys.max()
        return o,bm,(l[1],l[0],xs[ys<y0+.45*(y1-y0)].mean(),y0+4,y1,y0+.5*(y1-y0)),far,[],False
    if n=='lida':                                        # 朝左：籃子在後面的右手，靠近鏡頭的手空著
        M,o,bm,*q=limb(n,a,m,extra=P((500,455),(617,455),(622,560),(608,602),(520,602),(500,560)),cut=P((430,440),(538,440),(530,650),(430,650))); skin=(a[...,0]>120)&(a[...,0]-a[...,2]>38)&(a[...,0]-a[...,1]<115)&(a[...,1]>a[...,2]-4)&(a[...,1]>70); hd=ndi.binary_opening(M&skin&(Y>462)&P((566,462),(606,462),(603,500),(566,500)),iterations=2); M=M&((Y<470)|ndi.binary_dilation(hd,iterations=3)); arm=(M,a,*q); bk=m&P((510,490),(530,482),(545,470),(560,468),(568,500),(604,498),(600,484),(614,486),(618,520),(606,562),(556,564),(540,520),(518,514))&~M
        b,w,(hx,hy)=bent(arm,.27,.12,1,-6); return o,bm,arm,[dim(shift(a,bk,hx-585,hy-486),.92),dim((b,w))],[],False
    if n=='painter':                                     # 調色盤在右手：朝左在後面、朝右在前面
        M,o,bm,*q=limb(n,a,m); arm=(M,a,*q); R=[]
        for back in (1,0): b,w,(hx,hy)=bent(arm,.20,1.0 if back else .85,1,-8 if back else 0); pal=shift(a,palette(a,m),hx-122,hy-474); R.append([dim(pal,.9),dim((b,w))] if back else [(b,w),pal])
        return (o,bm,arm,R[0],[],False),(o,bm,arm,[],R[1],True)
    if n=='old':                                         # 朝右：手杖在靠近鏡頭的右手
        M,o,bm,*q=limb(n,a,m); arm=(M,a,*q); w0=cane(a,m); z=bm&P((575,318),(672,318),(690,512),(575,512)); o[z]=ndi.gaussian_filter(o,(1,2,0))[np.full_like(Y,532),np.clip(X+((532-Y)*.17).astype(int),0,700)][z]; bm=bm&~P((430,360),(556,360),(549,470),(546,560),(500,700),(430,700))
        b,w,(hx,hy)=bent(arm,.25,1.0,1); return o,bm,arm,[],[(b,w&~P((430,0),(hx+10,0),(hx+10,700),(430,700))),move(a,w0,lambda X,Y:X-hx+502,lambda X,Y:np.where(Y<hy+22,Y-hy+406,428+(Y-hy-22)*(680-428)/(680-hy-22)))],True
