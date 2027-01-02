# 底圖（ai-draw/sw/st 的三面圖，pose_job.py 畫的）→ 走路圖集：拆成頭、身體、手、大腿、小腿，擺好姿勢再縮成像素小人；站姿另外有一張專屬的圖（pose.py 擺草稿）
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/actors.py
# 圖集：50 欄（第 0 格站著、1～24 走路、25～48 跑步、49 站著呼吸）×4 列（正面、朝左、背面、朝右）。左右分開畫，劍才會一直掛在他的左腰。
import sys, math, os
sys.path.insert(0,'tools/art')
from props import *
from PIL import ImageDraw
from scipy.interpolate import CubicSpline
FW,FH,K,N=96,152,6,24; CW,CH=FW*K,FH*K; GY=850       # 大張畫布＝成品的 6 倍；N：走一輪、跑一輪各幾格；GY 是站著時的腳底，下面多留 8 像素給往鏡頭跨出來的腳
SC=456/437                                               # 底圖（ai-draw/sw/st 的三面圖，頭、身、腿已經是遊戲裡的比例）→ 大張畫布
def poly(shape,pts):
    im=Image.new('1',(shape[1],shape[0])); ImageDraw.Draw(im).polygon(pts,fill=1); return np.asarray(im).copy()
def rect(shape,x0,y0,x1,y1): m=np.zeros(shape[:2],bool); m[y0:y1,x0:x1]=1; return m
def layer(a,m): return Image.fromarray(np.dstack([a.clip(0,255),m*255]).astype('uint8'))
def fill(a,hole,src,belt=None,hem=0,dark=150,seam=(),blond=0):                    # 被手、腰布蓋住的地方：同一橫排左邊的顏色接到一半、右邊的接另一半，像原圖一樣分層；離洞太近的不取（會沾到手的顏色和描邊）
    s=src&~ndi.binary_dilation(hole,iterations=7)&(a.sum(2)>dark)&~((a[...,0]-a[...,1]>22)&(a[...,2]-a[...,1]>8)); o=a.astype(float)
    if blond: s&=a[...,0]-a[...,2]<50                    # 旁邊的金髮不要沾到衣服上
    h_=a.shape[0]; C=np.zeros((2,h_,3)); ok=np.zeros((2,h_)); rows={}
    for y in np.where(hole.any(1))[0]:
        xs=np.where(s[y])[0]; h=np.where(hole[y])[0]; e=np.arange(max(0,h[0]-7),min(a.shape[1],h[-1]+8)); e=e[(hole|src)[y,e]&~s[y,e]]; e=e[ndi.binary_dilation(hole[y],iterations=7)[e]]; rows[y]=(e,h[0],h[-1])
        for k,q in enumerate((xs[xs<h[0]][-9:],xs[xs>h[-1]][:9])):
            if len(q)>2: C[k,y]=np.median(a[y,q],0); ok[k,y]=1
    y0,y1=belt[1:3] if belt else (0,0); R=np.zeros((2,h_,3)); hem=max(hem,y1)
    q=sorted({0,y0,y1,hem,h_,*seam})                      # seam：上下兩件衣服的交界（胸甲和紅衣），各抹各的，中間畫一條線
    for g0,g1 in [(u,v) for u,v in zip(q,q[1:]) if not(belt and u==y0)]:             # 上下抹勻，腰帶和外套下襬是分界
        for k in (0,1):
            if not ok[k,g0:g1].any(): continue
            v=np.where(ok[k,g0:g1])[0]; near=v[np.abs(np.arange(g1-g0)[:,None]-v[None]).argmin(1)]; R[k,g0:g1]=ndi.uniform_filter1d(ndi.median_filter(C[k,g0:g1][near],size=(31,1),mode='nearest'),21,axis=0,mode='nearest'); ok[k,g0:g1]=1
    for y,(e,l,r) in rows.items():
        A,B=R[0,y],R[1,y]
        if not ok[0,y]: A=B
        if not ok[1,y]: B=A
        if not (ok[0,y] or ok[1,y]): continue
        t=(e-l)/max(1,r-l)+.07*math.sin(y/11)+.04*math.sin(y/4.3); o[y,e]=np.where(t[:,None]<.42,A,np.where(t[:,None]<.62,A*.5+B*.5,B))
        for z in seam:
            if z-1<=y<=z+1: o[y,e]*=.42
        if belt and y0<=y<y1: x0,x1=belt[0],belt[3]; n=x1-x0; q=np.abs((e-x0)%(2*n)-n); o[y,e]=a[y,x0+(n-q).clip(0,n-1)]       # 腰帶：拿露出來的那一段左右翻著接下去
    return o.astype(int)
def mir(a,m,w): x=np.clip(w-np.arange(a.shape[1]),0,a.shape[1]-1); return layer(a[:,x],m[:,x])
def split(body,f,hy,hem):                                # 外套下襬以下才是腿；把腿往上延伸到胯部，擺腿時不會露出空洞
    sh=f.shape; tor=body&rect(sh,0,0,sh[1],hem); lg=body&rect(sh,0,hem,sh[1],sh[0]); f=f.copy(); row=hem+8
    if hem>hy+30:
        for y in range(hy-20,row): lg[y]=lg[row]; f[y]=f[row]
    return tor,lg,f
def M(ox,oy,ang=0,sx=1,sy=1,tx=None,ty=None):            # 以 (ox,oy) 為軸：縮放、轉 ang 度（正＝順時針），再把軸心放到 (tx,ty)
    c,s=math.cos(math.radians(ang)),math.sin(math.radians(ang)); tx=ox if tx is None else tx; ty=oy if ty is None else ty
    m=np.array([[c*sx,-s*sy,0],[s*sx,c*sy,0],[0,0,1.]]); m[:2,2]=np.array([tx,ty])-m[:2,:2]@np.array([ox,oy]); return m
def put(cv,ly,m,dim=1):
    i=np.linalg.inv(m); l=ly.transform((CW,CH),Image.AFFINE,(i[0,0],i[0,1],i[0,2],i[1,0],i[1,1],i[1,2]),Image.NEAREST)
    if dim!=1: b=np.asarray(l).copy(); b[...,:3]=(b[...,:3]*np.array([dim,dim*.98,min(1,dim*1.04)])).astype('uint8'); l=Image.fromarray(b)
    cv.alpha_composite(l)

def bone(cv,ly,a,b,A,B,w=1,dim=1,least=.3):          # 把圖上 a→b 這一段，擺到畫面上 A→B；粗細只乘 w，不跟著長短變
    v=b-a; V=B-A; l=math.hypot(*v); D=math.hypot(*V); V=V if D>1e-3 else np.array([0,1.]); D_=max(D,l*least);
    q=math.atan2(v[0],v[1]); R=lambda d:np.array([[math.cos(d),-math.sin(d),0],[math.sin(d),math.cos(d),0],[0,0,1.]]); Tm=lambda x,y:np.array([[1,0,x],[0,1,y],[0,0,1.]])
    put(cv,ly,Tm(*A)@R(-math.atan2(V[0],V[1]))@np.diag([w,D_/l,1.])@R(q)@Tm(-a[0],-a[1]),dim)
def nx_(p): return p['neck']
def neckup(ly,n,w=26,h=16):                              # 身體最上面的脖子往上多補一段，藏在下巴後面，頭上下動時不會露出縫
    a=np.asarray(ly).copy()
    for x in range(round(n[0]-w),round(n[0]+w)):
        ys=np.where(a[:,x,3]>0)[0]
        if len(ys) and ys[0]<n[1]+40: a[max(0,ys[0]-h):ys[0],x]=a[ys[0]+3,x]
    return Image.fromarray(a)
def navy(f,lg):                                          # 開衩長裙的側面：裙襬、前襬另外畫（over），腿上沾到的紅色、白色、膚色都改成褲子的深藍
    q=f.astype(float); l=q.mean(2); z=lg&((q[...,0]-q[...,2]>18)|(l>96)); o=q.copy(); o[z]=(np.array([58,52,104])*(.72+.3*(l/255)[...,None]))[z]; return o.astype(int)
def trouser(f,lg,y0,Q):                                  # 克蕾亞的褲管（側面）：底圖被裙子蓋住，沒有畫，所以照腿的粗細重畫一條乾淨的；Q＝一排排的（高度、左邊、右邊）
    f,lg=f.copy(),lg.copy(); Q=np.array(Q,float)*SC; y1=round(Q[-1,0])
    for y in range(round(y0),y1):
        l,r=np.interp(y,Q[:,0],Q[:,1]),np.interp(y,Q[:,0],Q[:,2]); x=np.arange(round(l),round(r)); u=(x-l)/(r-l); k=u+.05*math.sin(y/17)+.03*math.sin(y/6); lg[y]=False; lg[y,x]=True
        c=np.where(k[:,None]<.16,(58,52,104),np.where(k[:,None]<.46,(82,82,148),np.where(k[:,None]<.74,(60,54,108),(44,38,82)))); c[(x<l+2.5)|(x>r-3.5)]=(28,22,48); f[y,x]=c
    lg[y1:round(660*SC),round(645*SC):]=False             # 靴子旁邊沾到的紅裙子
    for a_,b_,h in ((.18,.52,22),(.40,.86,13),(.16,.44,6)):      # 靴口上面的幾道皺褶
        for i in range(60): y=round(y1-h*SC+4*math.sin(i/19)); l,r=np.interp(y,Q[:,0],Q[:,1]),np.interp(y,Q[:,0],Q[:,2]); x=round(l+(r-l)*(a_+(b_-a_)*i/59)); f[y:y+2,x]=(34,28,62)
    return f,lg
def under(a,f,z,u):                                       # 被手擋住的衣服：照原圖的分層平塗（一條一條橫的：上下範圍、左邊顏色、右邊顏色、左右在哪裡分），不用漸層。顏色給座標就從底圖那一點拿
    Y,X=np.mgrid[:a.shape[0],:a.shape[1]]/np.float64(SC); f=f.copy(); c=lambda q:np.median(a[round(q[1]*SC)-2:round(q[1]*SC)+3,round(q[0]*SC)-2:round(q[0]*SC)+3].reshape(-1,3),0) if len(q)==2 else q
    for y0,y1,l,r,x in u['band']: w=z&(Y>=y0)&(Y<y1); f[w&(X<x)]=c(l); f[w&(X>=x)]=c(r)
    for y in u['line']: f[z&(Y>=y-1)&(Y<y+1.2)]=(34,24,24)
    return f
def scab(sh,u):                                          # 整支劍鞘重畫：底圖中段被披風蓋住，披風一飄起來就斷成兩截。u：四角（上左、上右、下右、尖、下左）、顏色、暗面、暗面從哪裡開始往上
    q,c,d,y0=u; Y=np.mgrid[:sh[0],:sh[1]][0]/SC; z=poly(sh,[(x*SC,y*SC) for x,y in q]); f=np.zeros((*sh[:2],3)); f[:]=c; f[Y<y0]=d; inn=ndi.binary_erosion(z,iterations=2); f[z&~inn]=(38,20,30); return layer(f,z)
def parts(P,a,m):                                       # 側面圖拆成頭、身體、手、大腿、小腿
    sh=a.shape; p=P['side']; X=m&rect(sh,p['x'][0],0,p['x'][1],sh[0])
    sw=X&poly(sh,p['sword']) if 'sword' in p else np.zeros(sh[:2],bool)
    arm=X&poly(sh,p['arm'])&~sw; over=X&poly(sh,p['over']) if 'over' in p else np.zeros(sh[:2],bool)
    if 'bare' in P: arm&=~((a[...,2]>a[...,0]+4)&rect(sh,0,P['bare'],sh[1],sh[0]))       # 光著的手臂沾到的背心顏色去掉
    if 'silver' in P: arm&=~ndi.binary_dilation(a[...,0].astype(int)-a[...,2]>60,iterations=1)      # 鐵甲邊上沾到的金髮去掉
    if 'hand' in p and not P.get('glove'):               # 手掌周圍沾到的褲子顏色去掉（白手套的人跳過）
        z=arm&rect(sh,0,p['hand'],sh[1],sh[0]); q=z&~((a[...,0]-a[...,1]<P.get('pale',24))&(a.mean(2)>88)); q=ndi.binary_fill_holes(ndi.binary_opening(q,iterations=1)); arm=(arm&~z)|(q&z)
    sw&=~arm
    head=X&poly(sh,p['head']); hx,hy=p['hip']; kx,ky=p['knee']; body=X&~head
    ao=a
    if over.any():                                        # 裙襬前面有手：手底下的裙襬用旁邊的顏色補
        z=ndi.binary_dilation(arm,iterations=5); ok=over&~z; iy,ix=ndi.distance_transform_edt(~ok,return_distances=False,return_indices=True); ao=np.where((over&z)[...,None],a[iy,ix],a)
    keep=body&~arm&~sw; sil=body&poly(sh,p['sil']) if 'sil' in p else body; f=fill(a,(arm|sw)&sil,keep&~over,p.get('belt'),p.get('hem',0),P.get('dark',150),p.get('seam',()),p.get('blond',0))
    if 'under' in P: u=P['under']; f=under(a,f,sil&poly(sh,[(x*SC,y*SC) for x,y in u['zone']])&ndi.binary_dilation(arm,iterations=9),u)
    tor,lg,fl=split(sil,f,hy,p.get('hem',hy+26)); fl,lg=trouser(fl,lg,hy-22,((400,591,640),(486,590,641),(540,591,637),(572,593,635),(594,592,639))) if 'navy' in P else (fl,lg); lg=lg if 'hem' in p else sil; th=lg&rect(sh,0,hy-22,sh[1],ky+10); shn=lg&rect(sh,0,ky-8,sh[1],sh[0])
    if 'under' in P:                                      # 膝蓋的切口修成圓的，跟正面一樣；平切的話彎起來會凸出兩個尖角
        xs=np.where(lg[round(ky)])[0]; r=(xs[-1]-xs[0]+1)/2; Y,X_=np.mgrid[:sh[0],:sh[1]]; o=(X_-xs.mean())**2+(Y-ky)**2<=r*r; th=lg&rect(sh,0,hy-22,sh[1],sh[0])&((Y<=ky)|o); shn=lg&((Y>=ky)|o)
    if 'lap' in P: q=head&ndi.binary_dilation(body&~arm,np.ones((29,1)))&rect(sh,p['neck'][0]+round(14*SC),0,sh[1],sh[0]); tor=tor|q; f=f.copy(); f[q]=a[q]      # 背後的長髮：頭和身體重疊一截，頭抬起來時中間才不會裂一條線
    L=dict(head=layer(a,head),tor=neckup(layer(f,tor),nx_(p)),th=layer(fl,th),sh=layer(fl,shn),arm=layer(a,arm),over=neckup(layer(ao,over),nx_(p)),sw=scab(sh,p['scab']) if 'scab' in p else layer(a,sw)); return L
# 走路和跑步的關鍵格：照原作實機影片逐格量的，一輪八個關鍵格；這裡寫前四格，後四格左右腳對調。中間的格子用平滑曲線補，一輪共 N 格。
# 每格：（左腿：大腿角度、膝蓋彎度、腳掌角度）（右腿）（左手：上臂角度、手肘彎度）（右手）前傾角度。角度正的＝往前。
LEAN=17                                                  # 跑步時上半身往前傾幾度（側面直接轉；正面、背面用 bow 做）
KEYS=dict(
  walk=[((23,4,9),(-21,10,-16),(-19,14),(13,30),1),((12,12,0),(-16,36,-34),(-12,16),(8,27),1),((0,4,0),(6,44,-24),(-3,20),(0,22),1),((-11,4,0),(22,24,6),(8,25),(-13,16),1)],
  run=[((26,14,6),(-32,42,-62),(-42,76),(24,66),LEAN),((8,20,0),(-4,92,-74),(-26,80),(8,76),LEAN-1),((-20,10,-14),(30,72,-26),(4,76),(-24,80),LEAN),((-42,22,-52),(46,34,8),(30,60),(-48,74),LEAN+1)])
STANCE=dict(walk=4.5,run=2.5); LIFT=dict(walk=0,run=20)     # 一隻腳踩在地上幾個關鍵格；騰空時再往上多少（大張畫布的像素）
def spline(kind):                                        # → 左腿三個角度、左手兩個角度、前傾，隨時間（0～8）變的曲線；右邊的晚半輪
    k=KEYS[kind]; r=[(*q[0],*q[2],q[4]) for q in k]+[(*q[1],*q[3],q[4]) for q in k]; return CubicSpline(np.arange(9),np.array(r+r[:1],float),bc_type='periodic')
def sn(d): return math.sin(math.radians(d))
def cs(d): return math.cos(math.radians(d))
def joint(ly,y):                                         # 從關節切成上下兩段，兩段的切口都修成圓的，彎起來才像手肘、膝蓋，不是切平的袖口
    a=np.asarray(ly); xs=np.where(a[y,:,3]>0)[0]; c=xs.mean(); r=(xs[-1]-xs[0]+1)/2; Y,X=np.mgrid[:a.shape[0],:a.shape[1]]; o=((X-c)**2+(Y-y)**2)<=r*r; u,l=a.copy(),a.copy()
    u[...,3]=np.where((Y<=y)|o,a[...,3],0); l[...,3]=np.where((Y>=y)|o,a[...,3],0); return Image.fromarray(u),Image.fromarray(l)
def toes(ly,x,k=.8,w=.9):                                # 鞋子：底圖的腳尖往外撇，一排一排推回腳踝正下方
    a=np.asarray(ly); o=np.zeros_like(a)
    for y in np.where((a[...,3]>0).any(1))[0]:
        xs=np.where(a[y,:,3]>0)[0]; c=xs.mean(); n=max(2,round(len(xs)*w)); q=np.linspace(xs[0],xs[-1],n).round().astype(int); s=round(c+(x-c)*k-n/2); o[y,s:s+n]=a[y,q]
    return Image.fromarray(o)
def bow(ly,p,sy,w0,w1):                                  # 正面、背面的前傾：腰以上壓短成 sy 倍，寬度從腰的 w0 倍慢慢變到脖子的 w1 倍（往鏡頭傾＝上面變寬，往遠處傾＝上面變窄）
    a=np.asarray(ly); h,w=a.shape[:2]; hy,ny,cx=p['hip'],p['neck'][1],p['mid']; Y=np.arange(h); sv=np.where(Y<hy,hy-(hy-Y)/sy,Y).round().astype(int); t=((hy-sv)/(hy-ny)).clip(0,1.1); k=w0+(w1-w0)*t; k=np.where(Y>hy,1+(w0-1)*(1-(Y-hy)/90).clip(0,1),k)
    X=(cx+(np.arange(w)[None]-cx)/k[:,None]).round().astype(int); ok=(sv>=0)[:,None]&(X>=0)&(X<w); return Image.fromarray(np.where(ok[...,None],a[sv.clip(0,h-1)[:,None],X.clip(0,w-1)],0).astype('uint8'))
def bent(p,sy,w0,w1,q):                                  # 同一件事，算一個點會跑到哪裡
    hy,ny,cx=p['hip'],p['neck'][1],p['mid']; x,y=q; t=(hy-y)/(hy-ny); return np.array([cx+(x-cx)*(w0+(w1-w0)*t),hy-(hy-y)*sy])
# 上半身的擺動（照雲來奇談的寫法）：重心移到踩地的那隻腳上，臀小、胸大、頭接在脖子上、跟著胸一起移，但不跟著歪、少點頭（head、nod＝跟幾成；keep＝脖子左右移只剩胸口的幾成，從胸口到脖子慢慢收；太多會搖頭晃腦），脖子不會忽長忽短；肩膀跟臀部反著轉；頭髮慢半拍（hair）。單位是成品的像素
SWAY=dict(run=dict(hip=1.1,roll=2.6,yaw=2.6,sho=3.2,drop=1.7,pitch=1.6,head=0,keep=.6,nod=.2,hair=1.1),walk=dict(hip=.6,roll=1.2,yaw=1.3,sho=1.6,drop=.9,pitch=.4,head=0,keep=.6,nod=.2,hair=.6))
ARMS=.8                                                  # 跑步時手擺多大：關鍵格的幾成（以一輪的平均角度為中心收小）；轉身照原來的角度算，不會跟著變小
def calm(ar): u=sum(q[0] for q in KEYS['run'][0][2:4]+KEYS['run'][1][2:4]+KEYS['run'][2][2:4]+KEYS['run'][3][2:4])/8; return tuple((u+(q[0]-u)*ARMS,q[1]) for q in ar)
FORE=22                                                  # 跑步時手擺到最前面，側面的前臂比水平再往上抬幾度；手越往前抬越多，往後拉時不抬
def ahead(u): f=np.clip((u+22)/48,0,1); return f*f*(3-2*f)          # 上臂的角度 → 手往前擺了幾成（0～1）
def weight(kind,t): return math.cos(2*math.pi*(t-STANCE[kind]/2-.35)/8)      # 1＝重心在左腳上、-1＝在右腳上（比腳慢一點點）
def twist(ly,ny,hy,d):                                    # 轉身：衣服的花紋往旁邊挪 d（大張畫布的像素），外框不動；肩膀轉最多、腰不動、臀部反著轉一點
    a=np.asarray(ly); al=a[...,3]>0; h,w=al.shape; X=np.arange(w)[None]; n=al.sum(1); g=lambda v:ndi.gaussian_filter1d(v.astype(float),9,mode='nearest'); l=g(np.where(n>0,al.argmax(1),w/2)); r=g(np.where(n>0,w-1-al[:,::-1].argmax(1),w/2)); c,k=(l+r)/2,np.maximum((r-l)/2,8)
    t=(hy-np.arange(h))/(hy-ny); q=np.interp(t,[-.4,0,.35,.7,.88,1.02],[-.2,-.4,0,1,.7,0])*d; S=(X-q[:,None]*np.sqrt((1-((X-c[:,None])/k[:,None])**2).clip(0,1))).round().astype(int).clip(0,w-1); o=np.take_along_axis(a,S[...,None],1).copy(); o[...,3]=np.where(al,np.maximum(o[...,3],0),0)
    z=al&(o[...,3]==0); o[z]=a[z]; return Image.fromarray(o)
def hair(ly,p,key_,dx,dy):                                # 頭髮飄：臉不動，越靠外、越往下的頭髮挪越多（dx、dy：髮尾挪多少，大張畫布的像素）
    a=np.asarray(ly); al=a[...,3]>0; h,w=al.shape; nx,ny=p['neck']; ys=np.where(al.any(1))[0]; top=ys[0]; Y,X=np.mgrid[:h,:w].astype('float32'); H=max(60,ny-top); v=((Y-top-.3*H)/(.8*H)).clip(0,1.3); u=1 if key_=='back' else ((np.abs(X-nx)-.24*H)/(.26*H)).clip(0,1) if key_=='front' else ((X-nx-.02*H)/(.3*H)).clip(0,1); q=v*v*u
    return Image.fromarray(np.where(True,a[(Y-q*dy).round().astype(int).clip(0,h-1),(X-q*dx).round().astype(int).clip(0,w-1)],0).astype('uint8'))
def spine(ly,ny,hy,c):                                    # 脊椎彎一點：胸口以下不動，往上到脖子慢慢挪 c（大張畫布的像素），領口跟著頭
    a=np.asarray(ly); h,w=a.shape[:2]; t=((hy-np.arange(h))/(hy-ny)-.5)/.5; t=t.clip(0,1); t=t*t*(3-2*t); X=(np.arange(w)[None]-(c*t)[:,None]).round().astype(int).clip(0,w-1); return Image.fromarray(np.take_along_axis(a,X[...,None],1))
def snap(B,q,o,k=K): N=(B@np.array([*q,1]))[:2]; d=np.round((N-o)/k)*k+o-N; B=B.copy(); B[:2,2]+=d; return B      # 上半身和頭用同一個位移，而且剛好落在整數像素：臉不會糊，頭和身體也不會各走各的
# 俐落有力的跑法（P['snap'] 有給才用）。重點是時間不平均：落地後很快沉下去、停一下，蹬地時彈起來，騰空時飄一下；軀幹跟著壓扁、拉長；手擺到底停一下、中間快速甩過去，前臂、手掌、頭髮一段比一段慢
# bob：重心上下（大張畫布的像素）、sq：壓扁拉長幾成、lean：踩下去時多傾幾度、arm：手擺幾度（中間、左右）、elbow：手肘在後、中、前彎幾度、lag：前臂慢多少、hand：手掌再慢、甩幾度、hip：骨盆前後轉
SNAP=dict(bob=13,sq=.035,lean=2.6,arm=(-10,33),elbow=(50,76,80),lag=.4,hand=14,hip=1.5,sway=dict(hip=1.4,roll=2.8,yaw=3.6,sho=4.2,drop=2.5,pitch=0,head=0,keep=.5,nod=.2,hair=1.7),
  flat=dict(bob=9,up=4,sq=.022),      # 正面、背面的起伏小一點，停下來時跟站著的高度才接得上（側面靠腳步看得出來，正面看起來會像忽高忽低）
  bow=dict(front=(.985,1,1.02),back=(1,1,1)),      # 正面、背面跑步時上半身幾乎不壓短：以前壓成 .86、頭又往下縮，跑步的人比站著矮一成，一停下來就像換了一個人
  face=dict(hip=1.1,roll=.9,yaw=3.2,sho=0,drop=.8,pitch=0,head=0,keep=.5,nod=.2,hair=1.5))      # face：正面、背面另外一組。肩膀左右一高一低會像在搖，所以歪（roll）和高低（drop）都小，主要靠轉身（yaw）
BOB=SNAP['curve']=CubicSpline([0,.45,.9,1.35,1.95,2.5,3.15,3.65,4],[.30,-.72,-1,-.86,-.05,.62,1,.78,.30],bc_type='periodic')      # 半輪（踩一步）：0 落地、0.9 沉到底、2.5 離地、3.15 最高
SNAP['walk']=dict(curve=CubicSpline([0,.5,1.2,2.1,3,3.6,4],[-.35,-1,-.15,1,.55,-.05,-.35],bc_type='periodic'),      # 走路：腳跟著地後沉一下，腳在身體下面時最高
  bob=5,up=-2,sq=.012,lean=1.1,arm=(-2,21),elbow=(12,20,36),lag=.45,hand=10,hip=1,sway=dict(hip=.9,roll=1.5,yaw=2.3,sho=2.4,drop=1.2,pitch=0,head=0,keep=.5,nod=.2,hair=1.1),
  face=dict(hip=.9,roll=.8,yaw=2.3,sho=0,drop=.6,pitch=0,head=0,keep=.5,nod=.2,hair=1),flat=dict(bob=4,up=-1,sq=.01))
def tune(run={},walk={},**kw):                           # 每個人的個性：從 SNAP 改幾個數字。kw：走、跑都改
    def mix(a,b): return {k:mix(v,b[k]) if isinstance(v,dict) and k in b else b.get(k,v) for k,v in {**b,**a}.items()}
    q=mix(mix(SNAP,kw),run); q['walk']=mix(mix(SNAP['walk'],kw),walk); return q
ARMS=1.35                                                # 走路時手擺的幅度再放大幾倍（只有手；肩膀、身體、頭不跟著變大）。1＝2027-01-02 以前的樣子
def manner(P,kind,flat=False):                           # 這個人這種步法的參數（沒有 snap 就是舊的動法）；flat：正面、背面
    q=P.get('snap'); q=q if not q or kind=='run' else dict(q['walk'],arm=(q['walk']['arm'][0],q['walk']['arm'][1]*ARMS)); return dict(q,**q['flat']) if q and flat else q
def swing(t): c=math.cos(2*math.pi*(t+.5)/8); return -c*(1.55-.55*c*c)      # 左手擺到哪裡（-1 最後面、1 最前面）：兩頭停久一點，中間快
REST_=dict(side=dict(feet=(10,-13),arms=((-3,15,0),(5,16,0))),front=dict(feet=(0,0),arms=((0,7,0),(0,7,0))))      # 站著：兩腳離骨盆多遠（側面一前一後）、兩手的角度
def crossed(P,a,m,v):                                    # 抱胸的手：從專屬站姿那張圖只取兩隻手，放到跑步用的同一個身體上（站著和跑步才是同一個人）；膚色、皮革的顏色對齊走路圖，白色的護腕改成皮革
    f=SRC+f"st/{P['name']}S.png"
    if v not in P.get('cross',()) or not os.path.exists(f): return None
    b,n=load(P,f); z=np.zeros(n.shape,bool)
    for q in P['cross'][v]: z|=poly(b.shape,q)
    z&=n; r,g_,l=[b[...,i].astype(float) for i in range(3)]; warm=z&(r-l>18); white=np.zeros_like(z)
    for q in P['cross'].get(v+'W',()): white|=poly(b.shape,q)&z
    if 'one' in P['cross']: return fold(layer(b,z),*[[np.array(q,float)*SC for q in k] for k in P['cross']['fold'][v]]) if v in P['cross']['fold'] else layer(b,z)      # 只有一隻手（派蒂亞叉腰）
    o=b.copy(); k=white&(r-l<60)&(r+g_+l>200); y=((r+g_+l)/3)[k]/255; o[k]=(np.array([[198,142,56]])*(y**1.3)[:,None]).clip(0,255); keep=biggest_(warm|white,2); keep=ndi.binary_fill_holes(keep)&(warm|white|(b.sum(2)<230)|ndi.binary_erosion(keep,iterations=3)); keep|=ndi.binary_dilation(keep,iterations=4)&z&(b.sum(2)<230)
    R_=lambda x:x[...,2]/np.maximum(x[...,0],1); sk=lambda x,mm:mm&(x[...,0]>185)&(R_(x)>.5)&(R_(x)<.8); le=lambda x,mm:mm&(x[...,0]>95)&(R_(x)<.45)&(x[...,0]-x[...,2]>50); W=np.zeros_like(m)
    for q in ((60,290,160,530),(600,300,690,530),(870,290,985,530)): W[q[1]:q[3],q[0]:q[2]]=1
    for c in (sk,le):
        u,t_=c(o,keep),c(a.astype(float),m&W)
        if u.any() and t_.any(): o[u]=o[u]*(a[t_].mean(0)/o[u].mean(0)).clip(.8,1.15)
    return layer(o,keep)
def fold(ly,A_,B_,w=(.95,.97,.88)):                        # 彎著的一隻手拆成上臂、前臂、手掌，照走路那隻手的長度重新擺：A_＝圖上的肩、肘、腕、指尖，B_＝要擺到哪裡。整塊搬的話手會比走路時長
    a=np.asarray(ly); Y,X=np.mgrid[:a.shape[0],:a.shape[1]].astype(float); u=lambda p,q:(q-p)/math.hypot(*(q-p)); S,E,W,T=A_; n1=u(E,S)-u(E,W); n2=u(W,T); near=lambda c,r:(X-c[0])**2+(Y-c[1])**2<r*r
    k1=(X-E[0])*n1[0]+(Y-E[1])*n1[1]; k2=(X-W[0])*n2[0]+(Y-W[1])*n2[1]; cut_=lambda z:Image.fromarray(np.dstack([a[...,:3],a[...,3]*z]).astype('uint8')); o=Image.new('RGBA',ly.size)
    for z,i,w_ in ((k2>-3,2,w[2]),((k2<=3)&((k1<=0)|near(E,15)),1,w[1]),((k1>=0)|near(E,15),0,w[0])):
        p,q,P_,Q_=A_[i],A_[i+1],B_[i],B_[i+1]; l,D=math.hypot(*(q-p)),math.hypot(*(Q_-P_)); f=np.column_stack([u(p,q),[-u(p,q)[1],u(p,q)[0]]]); g=np.column_stack([u(P_,Q_),[-u(P_,Q_)[1],u(P_,Q_)[0]]]); m=g@np.diag([D/l,w_])@f.T; h=np.linalg.inv(m); c=p-h@P_
        z=z if i<2 else z&(k1<0); o.alpha_composite(cut_(z).transform(ly.size,Image.AFFINE,(h[0,0],h[0,1],c[0],h[1,0],h[1,1],c[1]),Image.NEAREST))
    return o
def smooth(ly,el,h=17):                                   # 手肘附近的皺褶拿掉，只留下亮面、暗面和輪廓；彎起來時皺褶才不會擠在關節上
    a=np.asarray(ly).copy(); al=a[...,3]>0; inn=ndi.binary_erosion(al,iterations=4); g=a[...,:3].sum(2).astype(float); z=inn.copy(); z[:el-3*h]=0; z[el+3*h:]=0; t=(np.percentile(g[z],15)+np.percentile(g[z],80))/2; li,da=[np.median(a[z&q][:,:3],0) for q in (g>t,g<=t)]
    def edge(y): xs=np.where(al[y])[0]; q=ndi.median_filter((g[y,xs]<=t).astype(int),9); q[-4:]=1; q[:5]=0; return np.argmax(q)/len(xs)          # 亮面到哪裡為止（暗面在右邊）
    e0,e1=[np.median([edge(y) for y in r]) for r in (range(el-h-8,el-h),range(el+h,el+h+8))]
    for y in range(el-h,el+h+1): xs=np.where(al[y])[0]; k=e0+(e1-e0)*(y-el+h)/(2*h); ok=inn[y,xs]; i=(xs-xs[0])/len(xs); a[y,xs[ok&(i<k)],:3]=li; a[y,xs[ok&(i>=k)],:3]=da
    return Image.fromarray(a)
def rim(u,v,S,E,W,r=30,n=2):                              # 手肘外緣補上輪廓線，兩段疊在一起露出來的舊輪廓線塗掉
    a,b=np.asarray(u).copy(),np.asarray(v).copy(); m=(a[...,3]>0)|(b[...,3]>0); Y,X=np.mgrid[:m.shape[0],:m.shape[1]]; o=E-(S+W)/2; o=o/math.hypot(*o); near=np.hypot(X-E[0],Y-E[1])<r; g=b[...,:3].sum(2); bm=b[...,3]>0; li=np.median(b[bm&near&(g>np.percentile(g[bm&near],50))][:,:3],0); z=near&((X-E[0])*o[0]+(Y-E[1])*o[1]>-4)&ndi.binary_erosion(m,iterations=n); b[z&bm,:3]=li; a[z&(a[...,3]>0),:3]=li; q=m&~ndi.binary_erosion(m,iterations=n)&(np.hypot(X-E[0],Y-E[1])<r); c=np.median(a[a[...,3]>0][:,:3][(s:=a[a[...,3]>0][:,:3].sum(1))<np.percentile(s,6)],0); a[q&(a[...,3]>0),:3]=c; b[q&(b[...,3]>0),:3]=c; return Image.fromarray(a),Image.fromarray(b)
def akimbo(arm,hand,wr,el,A_,B_,w,ox,wh=.9,clean=False):              # 叉腰的手（正面、背面）：袖子直接用垂著的那隻來彎，粗細、長度才跟另一隻手一樣；只有張開的手掌用站姿那張圖 → 上臂、前臂加手掌。B_＝肩、肘、腕、指尖擺到哪裡；ox＝整張往左移多少（畫布比三面圖窄）
    arm=smooth(arm,el) if clean else arm; md=lambda y:np.array([np.where(np.asarray(arm)[y,:,3]>0)[0].mean(),y]); top=np.where((np.asarray(arm)[...,3]>0).any(1))[0][0]+4; up,lo=joint(arm,el); fa,_=cut(lo,wr,4); S,E,W,T=[q-[ox,0] for q in B_]; u,v=Image.new('RGBA',(CW,CH)),Image.new('RGBA',(CW,CH))
    a=np.asarray(hand).copy(); n=(A_[3]-A_[2])/math.hypot(*(A_[3]-A_[2])); Y,X=np.mgrid[:a.shape[0],:a.shape[1]]; a[...,3]=np.where((X-A_[2][0])*n[0]+(Y-A_[2][1])*n[1]>-3,a[...,3],0); a[...,3]=np.where(np.hypot(X-(A_[2][0]+A_[3][0])/2,Y-(A_[2][1]+A_[3][1])/2)<math.hypot(*(A_[3]-A_[2]))*.72,a[...,3],0)
    clean or bone(v,Image.fromarray(a),A_[2],A_[3],W,T,wh); bone(v,fa,md(el),md(wr),E,W,w); bone(u,up,md(top),md(el),S,E,w); return rim(u,v,S,E,W) if clean else (u,v)
def biggest_(m,n): l,k=ndi.label(m); c=ndi.sum(m,l,range(1,k+1)); return np.isin(l,1+np.argsort(c)[::-1][:n])&(l>0)
class Gait:                                              # 一個人的走法：骨盆高度跟著踩地的腳走，踩在地上的腳貼著地面等速往後，不會忽高忽低、也不會在地上抖
    def __init__(g,kind,la,lb,toe,heel,sole,snap=None):            # 大腿長、小腿長（到腳踝）、腳尖在腳踝前面多遠、腳跟在後面多遠、腳踝離地多高
        g.kind,g.la,g.lb,g.f=kind,la,lb,(toe,heel,sole); g.s=spline(kind); g.n=n=192; T=np.arange(n)*8/n; st=STANCE[kind]
        low=np.array([max(g.reach(t),g.reach(t+4)) for t in T]); h=low.copy()
        if st<4:                                         # 騰空：從蹬地接到落地，中間拱起來
            for i,t in enumerate(T):
                q=(t%4-st)/(4-st)
                if q>0: A,B=g.at(low,st),g.at(low,0); h[i]=max(low[i],A+(B-A)*(q*q*(3-2*q))+LIFT[kind]*4*q*(1-q))
        g.h=ndi.gaussian_filter1d(h,n/8*.45,mode='wrap')
        g.x0,g.x1=g.ankle(0)[0],g.ankle(st)[0]; g.snap=snap
        if g.snap: g.h=g.h.mean()+snap.get('up',0)+snap['bob']*snap['curve'](T%4)
    def arm(g,t): q=g.snap; c,a=q['arm']; w=swing(t); return c+a*w,float(np.interp(swing(t-q['lag']),[-1,0,1],q['elbow'])),q['hand']*(swing(t-.75)-w)*.8      # → 上臂、手肘、手掌
    def at(g,a,t): return float(np.interp((t%8)*g.n/8,np.arange(g.n+1),np.append(a,a[0])))
    def drop(g,f): return max(g.f[2]*cs(f)-g.f[0]*sn(f),g.f[2]*cs(f)+g.f[1]*sn(f))
    def ankle(g,t): u,b,_=g.s(t%8)[:3]; return g.la*sn(u)+g.lb*sn(u-b),g.la*cs(u)+g.lb*cs(u-b)
    def reach(g,t): return g.ankle(t)[1]+g.drop(g.s(t%8)[2])
    def leg(g,t):                                        # → 大腿角度、小腿角度（都從垂直往下算）、腳掌角度
        t%=8; u,b,f=g.s(t)[:3]; x,y=g.ankle(t); st=STANCE[g.kind]; d=t if t<4+st/2 else t-8; w=np.clip(min(d+.6,st+.5-d)/.6,0,1); w=w*w*(3-2*w); h=g.at(g.h,t)
        x+=w*((g.x0+(g.x1-g.x0)*d/st)-x); y+=w*(h-g.drop(f)-y); y=min(y,h-g.drop(f)); D=min(math.hypot(x,y),g.la+g.lb-.5); th=math.degrees(math.atan2(x,y))
        a=lambda p,q,r:math.degrees(math.acos(np.clip((p*p+q*q-r*r)/(2*p*q),-1,1))); return th+a(g.la,D,g.lb),th-a(g.lb,D,g.la),f
    def pose(g,i):
        t=i*8/N; q,r=g.s(t%8),g.s((t+4)%8)
        if g.snap: return (g.leg(t),g.leg(t+4)),(g.arm(t),g.arm(t+4)),g.at(g.h,t),q[5]
        return (g.leg(t),g.leg(t+4)),((q[3],q[4]),(r[3],r[4])),g.at(g.h,t),q[5]
def still(g,H,rest):                                      # 站著：兩腳踩在 rest 的位置，膝蓋微彎、兩手垂著；跟跑步同一個身體、同樣高
    a=lambda p,q,r:math.degrees(math.acos(np.clip((p*p+q*q-r*r)/(2*p*q),-1,1))); o=[]
    for x in rest['feet']: Y=H-g.drop(0); D=min(math.hypot(x,Y),g.la+g.lb-.5); th=math.degrees(math.atan2(x,Y)); o.append((th+a(g.la,D,g.lb),th-a(g.lb,D,g.la),0))
    return tuple(o),rest['arms'],H,0
def cut(ly,y,o=10):                                      # 一塊圖從關節切成上下兩段，接縫重疊一點
    a=np.asarray(ly); yy=np.arange(a.shape[0])[:,None]; u,l=a.copy(),a.copy(); u[...,3]=np.where(yy<y+o,a[...,3],0); l[...,3]=np.where(yy>y-o,a[...,3],0); return Image.fromarray(u),Image.fromarray(l)
def shin(ly,an):                                         # 小腿下緣：切腳踝時帶到的鞋面不要（小腿斜的時候會變成一根刺），寬度照腳踝上面一點的地方
    a=np.asarray(ly).copy(); xs=np.where(a[an-22,:,3]>0)[0]; a[an-16:,:max(0,xs[0]-1),3]=0; a[an-16:,xs[-1]+2:,3]=0; return Image.fromarray(a)
def side(P,a,m):
    sh=a.shape; p=P['side']; hx,hy=p['hip']; kx,ky=p['knee']; L=parts(P,a,m)
    foot=p['foot']; Ls=P['leg']; hs=P['head']; bx=P.get('bx',1); nx,ny=p['neck']; sx,sy=p['shoulder']; ex,ey=p['elbow']; AU,AL=joint(L['arm'],round(ey)); wr=p['hand']; AL,HD=cut(AL,wr,6); wx=np.where(np.asarray(L['arm'])[wr,:,3]>0)[0].mean(); ka=P['armk']      # 底圖的手太長：上臂、前臂縮短成 ka 倍，手掌不變
    an=foot-34; SH,FT=cut(L['sh'],an,7); SH=shin(SH,an) if 'under' in P else SH; q=np.asarray(L['sh'])[an-24]; xs=np.where(q[:,3]>0)[0]; qx=xs.mean()                       # 腳踝：腳掌可以自己轉，踩在地上時是平的
    fx_=np.where(np.asarray(FT)[...,3]>0)[1]; G={k:Gait(k,(ky-hy)*Ls,(an-ky)*Ls,(qx-fx_.min())*.8,(fx_.max()-qx)*.8,(foot-an)*Ls,manner(P,k)) for k in KEYS}
    CA=crossed(P,a,m,'side')
    def pose(t,far_sword):
        mx=t and t[0]=='stand'; w=0. if mx else 1.; fo=t[1] if mx else 0; t=('run',0) if mx else t      # ('stand',1)＝抱胸站著、('stand',0)＝放下手站著
        cv=Image.new('RGBA',(CW,CH)); move=t is not None; H=(foot-hy)*Ls; cx=CW/2+p.get('cx',0)
        legs,arms,h,lean=still(G['run'],H-1,REST_['side']) if mx else G[t[0]].pose(t[1]) if move else (((0,0,0),(0,0,0)),((0,0),(4,0)),H,0); hY=GY-h; cx+=lean*.7; sw_=SWAY[t[0]] if move else None; tk=t[1]*8/N if move else 0; sp=manner(P,t[0]) if move else None; sw_=sp['sway'] if sp else sw_; kk=K//2 if sp else K; bb=float(sp['curve'](tk%4))*w if sp else 0; sq=1+sp['sq']*bb if sp else 1; tw=(arms[0][0]-arms[1][0])/80/(ARMS if sp and t[0]=='walk' else 1) if move else 0; arms=calm(arms) if move and t[0]=='run' and not sp else arms; pt=-sp['lean']*w*float(sp['curve']((tk-.2)%4)) if sp else sw_['pitch']*math.cos(4*math.pi*(tk-.9)/8) if move else 0; lean+=pt; sx_=-sw_['sho']*K*tw if move else 0      # 往前傾時屁股往後一點，重心才在腳上；踩下去時再多傾一點點；sx_：哪邊的手往前，那邊的肩膀就往前
        B=M(hx,hy,-lean,bx*(1-(sq-1)*.7),sq,cx,hY); B=snap(B,(nx,ny),np.array([CW/2+p.get('cx',0)+nx-hx,GY-H+ny-hy]),kk); at=lambda x,y:(B@np.array([x,y,1]))[:2]
        def drawleg(q,dim,off):
            u,v,f=q; off-=K*sp['hip']*sn(u)*1.4 if sp else 0      # 骨盆跟著腿轉：哪邊的腿在前，那邊的胯就往前
            if not move: put(cv,L['th'],M(hx,hy,0,bx,Ls,cx+off,hY),dim); k=M(hx,hy,0,bx,Ls,cx+off,hY)@np.array([kx,ky,1]); put(cv,L['sh'],M(kx,ky,0,bx,Ls,k[0],k[1]),dim); return
            m1=M(hx,hy,u,bx,Ls,cx+off,hY); k=m1@np.array([kx,ky,1]); m2=M(kx,ky,v,bx,Ls,k[0],k[1]); e=m2@np.array([qx,an,1])
            put(cv,FT,M(qx,an,f,bx,Ls,e[0],e[1]),dim); put(cv,L['th'],m1,dim); put(cv,SH,m2,dim)
        def drawarm(q,dim,dx):                           # 手＝上臂＋前臂；站著時整隻手自然垂著
            u,e,*wa=q; wa=wa[0] if wa else 0; X,Y=at(sx,sy); e+=FORE*w*ahead(u) if move and t[0]=='run' else 0
            m1=M(sx,sy,u,bx,ka,X+dx,Y); k=m1@np.array([ex,ey,1]); m2=M(ex,ey,u+e,bx,ka,k[0],k[1]); h=m2@np.array([wx,wr,1]); put(cv,AU,m1,dim); put(cv,HD,M(wx,wr,u+e+wa,bx*.96,.96,h[0],h[1]),dim); put(cv,AL,m2,dim)
        swm=lambda:put(cv,L['sw'],M(*p['swp'],-lean+arms[0][0]*.12,P['blade'],P['blade'],*at(*p['swp']))) if 'sword' in p else None
        arms=tuple((u+(q-u)*fo,e+(z-e)*fo,0) for (u,e,_),q,z in zip(arms,(-4,2),(96,100))) if fo else arms; nar=CA is not None and fo>=1; TR,OV=(twist(L['tor'],ny,hy,-sw_['yaw']*K*tw),twist(L['over'],ny,hy,-sw_['yaw']*K*tw)) if move else (L['tor'],L['over']); nar or drawarm(arms[1],P.get('far',.62) if move else .62,-8-sx_ if move else -10)
        if far_sword: swm()
        if 'cloak' in P: r_=move and t[0]=='run'; X,Y=at(nx+6*SC,ny+14*SC); ck=cloak(P['cloak'],'side',(X,Y),(352 if not move else 340)*SC,(0,32*SC,128*SC)[0 if not move else 2 if r_ else 1],4*math.pi*tk/8 if move else 0,(0,4*SC,9*SC)[0 if not move else 2 if r_ else 1])
        drawleg(legs[1],.7,-6 if move else -10); cv.alpha_composite(ck) if 'cloak' in P else None; drawleg(legs[0],1,0); put(cv,TR,B)
        if not far_sword: swm()
        if 'sash' in P and far_sword: q,ss=P['sash']; put(cv,layer(a,m&poly(sh,q)),M(*ss,8+((12*math.sin(4*math.pi*(tk-1.6)/8)-6)*w*(1 if t[0]=='run' else .4) if sp else arms[0][0]*.4 if move else 0)+lean,.9,.95,*at(*p['sash'])))
        put(cv,CA,B) if nar else drawarm(arms[0],1,sx_); fl=P.get('flow'); put(cv,OV,B if not fl or not move else M(nx,ny,-lean*.6-fl[t[0]=='run']-2.5*math.sin(t[1]/N*4*math.pi),1,1,*at(nx,ny))); X,Y=at(nx,ny); X0,Y0=CW/2+p.get('cx',0)+nx-hx,GY-H+ny-hy; dx,dy=round((X-X0)/kk)*kk/K,round((Y-Y0)/kk)*kk/K; pose.off=(round(dx),round(dy))
        vy=K*sw_['hair']*w*(float(sp['curve']((tk-sp.get('late',.9))%4))-bb)*.6 if sp else K*sw_['hair']*math.sin(4*math.pi*(tk-.9)/8) if move else 0; put(cv,hair(L['head'],p,'side',.45*vy+(K*.8*w if move and t[0]=='run' else 0),-vy) if move else L['head'],M(nx,ny,-(lean-pt)*(.45 if t[0]=='run' else .3)-pt*sw_['nod'] if move else 0,hs*P.get('hx',1),hs,X0+dx*K,Y0+dy*K+P.get('sink',0)+(K*(w+P.get('sit',0)*(1-w)) if move and t[0]=='run' else 0))); return cv
    return pose

PUFF=[(592,330),(594,318),(600,306),(608,297),(620,295),(634,298),(645,310),(652,325),(653,340),(646,352),(641,360),(639,386),(604,386),(603,360),(600,350),(594,342)]      # 克蕾亞側面圖的泡泡袖和上臂
CUFF=[(119,380),(130,380),(146,386),(161,391),(160,398),(153,406),(148,428),(140,453),(102,446),(108,428),(113,412),(119,396)]                                              # 正面圖的手肘束帶和前臂
_blond_all=lambda a:(a[...,0].astype(int)-a[...,2]>45)&(a[...,0]>a[...,1])&(a[...,0]>90)
_pink=lambda a:(a[...,0]>140)&(a[...,1]<95)&(a[...,2]>95)
def longhair(a,X,mid,arms,head,back):                     # 長髮蓋住肩膀的人（克蕾亞的正面、背面）：用顏色分出頭髮，髮尾才不會黏在手上、也不會被切平；手補上被頭髮蓋住的那一截袖子 → 手的圖、手、頭、身體的圖、身體要補的地方
    sh=a.shape; R,G,B=[a[...,i].astype(int) for i in range(3)]; Y=np.arange(sh[0])[:,None]/SC; D_=np.abs(np.arange(sh[1])[None]-mid)/SC; c=mid/SC; near=lambda z,n:ndi.binary_dilation(z,iterations=n); dark=a.sum(2)<330
    at=lambda q,i:poly(sh,[((c-x if i==0 else c+x)*SC,y*SC) for x,y in q]); blond=X&(R-B>45)&(R>G)&(R>90); aa,ab=a.copy(),a.copy()                        # 座標：離身體中線多遠、多高
    if back:
        h=biggest(blond&(Y<456)); h=ndi.binary_fill_holes(h|(near(h,4)&X&dark)); flat=X&~h&(Y>345)&(Y<440)&(D_<66); hole=h&(Y>336); ab[hole]=np.median(a[flat],0)
        cap=[(74,352),(71,341),(62,334),(50,333),(40,345),(40,400),(64,428),(74,428)]; frag=[(71,360),(98,360),(98,406),(71,406)]; X&=~at(frag,0)&~at(frag,1)      # 肩膀外側的碎屑不要
        # 底圖的背面沒畫肩膀：泡泡袖和上臂從側面圖拿、手肘的束帶和前臂從正面圖拿，左右各放一次；頭髮後面補上淡紫色的肩背
        yoke=at([(0,268),(26,270),(42,284),(60,293),(68,304),(68,352),(0,352)],0)|at([(0,268),(26,270),(42,284),(60,293),(68,304),(68,352),(0,352)],1); ab[yoke]=(208,190,232); o=[]
        for i,q in enumerate(arms):
            z=np.zeros(sh[:2],bool); f=1 if i==0 else -1
            for pts,sx,x0,d in ((PUFF,.90,622,64),(CUFF,1,210,0)):        # 圖上的 x → 離背面中線多遠：sx 倍寬、x0 對到離中線 d 的地方
                g=poly(sh,[(x*SC,y*SC) for x,y in pts])&~_blond_all(a)&~_pink(a); t=layer(a,g).transform((sh[1],sh[0]),Image.AFFINE,(f/sx,0,(x0-f*(c-f*d)/sx)*SC,0,1,0),Image.BILINEAR); t=np.asarray(t); u=t[...,3]>140; aa[u]=t[u][:,:3]; z|=u
            o.append(z|(q&~h&X&(Y>(444+(8*(D_<100))))&~hole))
        return aa,o,h,ab,hole|yoke
    lock=X&(Y>366)&(Y<394)&(D_>54); tip=lock&blond&(G>130); tip|=near(tip,3)&lock&dark&(Y<388); inner=near(blond&(Y<446)&~tip,2); row=round(399*SC); o=[]
    for i,q in enumerate(arms):
        z=at([(86,393),(83,360),(77,349),(66,343),(56,347),(51,362),(51,393)],i); aa[z]=np.broadcast_to(a[row],sh)[z]; r=X&(Y>=392)&(Y<400); o.append((q&~tip&~inner&(Y>=390))|(z&~(np.broadcast_to(~X[row],X.shape))))
    return aa,o,head|tip,ab,None
def plug(cv,n=700):                                      # 頭髮甩開時，頭髮、肩膀、手中間露出來的小縫補上旁邊的顏色（四面都被身體圍住、比 n 小的才補）
    a=np.asarray(cv).copy(); e=a[...,3]<128; l,k=ndi.label(e); c=ndi.sum(e,l,range(1,k+1)); z=np.isin(l,1+np.where(c<n)[0])&e
    if z.any(): i=ndi.distance_transform_edt(e,return_distances=False,return_indices=True); a[z,:3]=(a[i[0][z],i[1][z],:3]*.8).astype('uint8'); a[z,3]=255
    return Image.fromarray(a)
CROSSB=(16,-8,.8)
def front(P,a,m,key_):
    sh=a.shape; p=P[key_]; X=m&rect(sh,p['x'][0],0,p['x'][1],sh[0]); cx0=p['mid']; hy=p['hip']; foot=p['foot']
    sw=X&poly(sh,p['sword']) if 'sword' in p else np.zeros(sh[:2],bool)
    arms=[X&~sw&poly(sh,q) for q in p.get('arms',[[(0,0),(1,0),(0,1)]]*2)]; head=X&poly(sh,p['head'])&~arms[0]&~arms[1]; over=X&poly(sh,p['over'])&~head if 'over' in p else np.zeros(sh[:2],bool)
    for q in arms: q&=~over
    if 'over' in p: over&=~head
    f=aa=a; hole=None
    if 'mane' in P:                                      # 披著長髮的鎧甲（迪斯伯特）：頭髮原本被切成頭、身體、兩手四塊，各自動就裂開。背面整片跟著頭；正面垂在胸前的兩束跟著身體，跟頭重疊一截
        Y=np.arange(sh[0])[:,None]/SC; bl=X&(a[...,0].astype(int)-a[...,2]>45)&(a[...,0]>a[...,1])&(a[...,0]>90); near=lambda z,n:ndi.binary_dilation(z,iterations=n)
        if key_=='back': h=biggest(ndi.binary_opening(bl|head,iterations=1)); h=ndi.binary_fill_holes(near(h,3)&X&(bl|head|(a.sum(2)<250))|h); head=h; f=a.copy(); hole=h&(Y>280)&(Y<436); f[hole]=(150,148,140); arms=[q&~near(h,1) for q in arms]
        else: q=near(bl&(Y>250)&(Y<440),1)&X; arms=[z&~q for z in arms]; hole=q&(Y>p['head'][0][1]/SC)&(Y>252)&(np.abs(np.arange(sh[1])[None]-cx0)>34*SC)
    if 'long' in P: aa,arms,head,f,hole=longhair(a,X,cx0,arms,head,key_=='back')
    body=X&~head&~arms[0]&~arms[1]; cape=None; body=body if hole is None else body|hole if 'mane' in P else body|hole|(X&~head&rect(sh,0,round(330*SC),sh[1],round(430*SC))&(np.abs(np.arange(sh[1])[None]-cx0)<74*SC)); body=biggest(body) if 'tidy' in P else body      # tidy：切掉手以後，身體旁邊剩下的細線不要
    if 'cape' in p:                                      # 披在背後的披風：正面看是身體後面的一大片，被身體和手蓋住的地方補成內裡的顏色
        z=poly(sh,p['cape']); tan=X&z&(a[...,0]-a[...,2]>30)&(a[...,0]-a[...,1]<46)&~poly(sh,p['tunic']); rim=z&X&~ndi.binary_erosion(z&X,iterations=5); q=tan&(a.sum(2)<430); c=a.copy(); yy=np.arange(sh[0])[:,None,None]; hole=z&~tan&~rim; c[hole]=(np.broadcast_to(np.median(a[q],0)*(.62+.38*((yy-p['cape'][0][1])/(p['hip']-p['cape'][0][1])).clip(0,1)),a.shape))[hole]; cape=layer(c,(z&X)|hole); body&=poly(sh,p['trunk'])&~tan
    if 'sword' in p: sil=poly(sh,p['sil']); hole=sw&sil; f=fill(a,hole,body&~sw); body=(body&~sw)|hole
    if key_=='back' and 'snap' in P and 'long' not in P: q=biggest(ndi.binary_opening(body,iterations=3)); body&=ndi.binary_dilation(q,iterations=5)      # 背面：切掉手以後，黏在外套旁邊的細線（袖子的邊）不要
    tor,l0,fl=split(body,f,hy,p.get('hem',hy+14))
    if 'navy' in P: q=body&rect(sh,0,p['hem'],sh[1],sh[0])&(ndi.uniform_filter((f[...,0]-f[...,2]).astype(float),5)>40); tor|=q; l0&=~q; l0&=rect(sh,round(p['hipx'][0]-34*SC),0,round(p['hipx'][1]+34*SC),sh[0])
    fl=fl; l0=l0 if 'hem' in p else body&rect(sh,0,hy-14,sh[1],sh[0]); lg=[l0&rect(sh,0,0,cx0,sh[0]),l0&rect(sh,cx0,0,sh[1],sh[0])]; lg=[biggest(q) for q in lg] if 'tidy' in P else [q&ndi.binary_dilation(ndi.binary_opening(q,np.ones((9,1))),iterations=2) for q in lg] if 'cape' in p else lg      # cape：小腿兩邊沾到的披風下襬線不要
    L=[layer(a,head),neckup(layer(f,tor),nx_(p),p.get('nw',26)),layer(fl,lg[0]),layer(fl,lg[1]),layer(aa,arms[0]),layer(aa,arms[1]) if 'mirror' not in p else mir(a,arms[0],2*p['mirror']),neckup(layer(a,over),nx_(p)),layer(a,sw)]
    Ls,hs=P['leg'],P['head']; back=key_=='back'; sd=P['side']; F=-1 if back else 1; kn=round(hy+(foot-hy)*(sd['knee'][1]-sd['hip'][1])/(sd['foot']-sd['hip'][1])); an=foot-34; wr=sd['hand']
    def mid(l,y): xs=np.where(np.asarray(l)[y,:,3]>0)[0]; return np.array([xs.mean(),y])
    LG=[]; AM_=[]                                        # 每條腿切三段（大腿、小腿、腳掌）、每隻手切三段（上臂、前臂、手掌），記下圖上每個關節在哪裡
    for i in (0,1):
        th,lo=joint(L[2+i],kn); sh_,ft=cut(lo,an,7); hp=np.array([p['hipx'][i],hy]); ap=mid(L[2+i],an-6)+[0,6]; LG.append((th,sh_,toes(ft,ap[0]),hp,mid(L[2+i],kn),ap))
        if 'arms' not in p: continue
        x,y=p['sho'][i]; q=np.asarray(L[4+i])[...,3]>0; bot=np.where(q.any(1))[0][-1]; el=round(y+(bot-y)*P.get('elb',.45)); up,lo=joint(L[4+i],el); fa,hd=cut(lo,wr,6); AM_.append((up,fa,hd,np.array([x,y]),mid(L[4+i],el),mid(L[4+i],wr),bot))
    nape=0 if back else P.get('nape',0)*K/2              # 正面脖子太長的人：頭往下放幾個點（兩倍圖的點），下巴蓋住脖子
    armless='arms' not in p; BOW0=(.86,1.05,.93) if back else (.86,1,1.06); BSRC={i:layer(q,z&(np.arange(sh[0])[:,None]>p['neck'][1]-4*SC)) if back else L[i] for i,q,z in ((1,f,tor),(6,a,over))}; BL0={i:bow(x,p,*BOW0) for i,x in BSRC.items()}      # 背面：補在脖子上的那一截不要，不然會蓋到頭髮
    KZ=.42                                               # 鏡頭從上往下看：往鏡頭靠近的東西，在畫面上會往下掉
    G={k:Gait(k,(kn-hy)*Ls,(an-kn)*Ls,46,20,(foot-an)*Ls,manner(P,k,True)) for k in KEYS}
    CA=crossed(P,a,m,key_); one=P.get('cross',{}).get('one',{}).get(key_); CU=None
    if CA is not None and one is not None: CU,CA=akimbo(L[4+one] if not P['cross'].get('flip') or key_=='front' else (lambda f:layer(a,m&rect(sh,f['x'][0],0,f['x'][1],sh[0])&poly(sh,f['arms'][1])&~poly(sh,f['over'])).transpose(Image.FLIP_LEFT_RIGHT))(P['front']),CA,wr,round(P['cross']['el']*SC),*[[np.array(q,float)*SC for q in k] for k in P['cross']['arm'][key_]],P['armw'],cx0-CW/2,clean=key_=='back')
    def pose(t):
        mx=t and t[0]=='stand'; w_=0. if mx else 1.; fo=t[1] if mx else 0; t=('run',0) if mx else t; lerp=lambda q:q[0]*(1-w_)+q[1]*w_
        pose.off=(0,0); cv=Image.new('RGBA',(CW,CH)); H=(foot-hy)*Ls; cx=CW/2
        if t is None:
            hY=GY-H; T=lambda x,y:(cx+(x-cx0),hY+(y-hy)); n_=P.get('near',0)
            if cape: put(cv,cape,M(cx0,hy,0,1,1,cx,hY))
            nk=(cx+p['neck'][0]-cx0,hY+p['neck'][1]-hy+14*SC)
            if 'cloak' in P and not back: cv.alpha_composite(cloak(P['cloak'],'front',nk,352*SC))
            for i in (0,1): put(cv,L[2+i],M(p['hipx'][i],hy,0,1,Ls,*T(p['hipx'][i]+(n_ if i==0 else -n_),hy)))
            put(cv,L[1],M(cx0,hy,0,1,1,cx,hY))
            if 'sword' in p: put(cv,L[7],M(*p['swp'],0,1,1,*T(*p['swp'])))
            for i in (0,1):
                if armless: break
                if i in P.get('reach',{}):               # 站著，把手伸到指定的地方（moves.py 轉身那幾格；座標：離身體中間、離地幾像素）
                    up,fa,hd,sp,ep,wp,bot=AM_[i]; S=np.array(T(*sp)); E_=np.array([cx+P['reach'][i][0]*K,GY-P['reach'][i][1]*K]); l1,l2=math.hypot(*(ep-sp))*P['armk'],math.hypot(*(wp-ep))*P['armk']; D=E_-S; d=min(math.hypot(*D),(l1+l2)*.995); u=D/math.hypot(*D); W=S+u*d; k=(l1*l1-l2*l2+d*d)/(2*d); E=S+u*k+np.array([-u[1],u[0]])*math.sqrt(max(0,l1*l1-k*k))*(1 if i else -1); V=(W-E)/math.hypot(*(W-E)); bone(cv,hd,wp,wp+[0,60],W,W+V*58,.97); bone(cv,fa,ep,wp,E,W,.98); bone(cv,up,sp,ep,S,E,.98)
                elif 'near' in P: up,fa,hd,sp,ep,wp,bot=AM_[i]; S=np.array(T(*sp)); q=math.radians(P.get('tuck',0)*(-1 if i==0 else 1)); R=np.array([[math.cos(q),math.sin(q)],[-math.sin(q),math.cos(q)]]); E=S+R@(ep-sp)*P['armk']; W=E+R@(wp-ep)*P['armk']; bone(cv,hd,wp,wp+[0,60],W,W+[0,58],.97); bone(cv,fa,ep,wp,E,W,.98); bone(cv,up,sp,ep,S,E,.98)      # 站得筆直，手貼著身體（tuck：負的往身體收、正的張開）
                else: x,y=p['sho'][i]; put(cv,L[4+i],M(x,y,0,1,.97,*T(x,y)))
            put(cv,L[6],M(cx0,hy,0,1,1,cx,hY)); cv.alpha_composite(cloak(P['cloak'],'back',nk,352*SC)) if 'cloak' in P and back else None; put(cv,L[0],M(*p['neck'],0,hs,hs,cx+p['neck'][0]-cx0,hY+p['neck'][1]-hy+nape)); return cv
        kind,run=t[0],t[0]=='run'; legs,ar,h,lean=still(G['run'],H-1,REST_['front']) if mx else G[kind].pose(t[1]); sp_=manner(P,kind,True); kk=K//2 if sp_ else K; hY=GY-round(h/kk)*kk; BOW,BL=BOW0,BL0; bb=float(sp_['curve']((t[1]*8/N)%4))*w_ if sp_ else 0
        if sp_ and run: q=1+sp_['sq']*bb-.006*sp_['lean']*w_*(1-bb)/2; BOW=tuple(1+(x-1)*w_ for x in sp_.get('bow',{}).get(key_,BOW0)); BOW=(BOW[0]*q,BOW[1]*(1-(q-1)*.5),BOW[2]*(1-(q-1)*.5)); BL={i:bow(x,p,*BOW) for i,x in BSRC.items()}      # 踩下去時上半身壓短、變寬一點，騰空時拉長
        la,lb=(kn-hy)*Ls,(an-kn)*Ls
        sg=lambda i:1 if (i==1) else -1; side_=lambda i:i^(1 if back else 0)      # 背面圖上左邊那隻是他的左手左腳，跟正面相反
        tw=(ar[side_(1)][0]-ar[side_(0)][0])/80*(1 if run else .8/ARMS if sp_ else .8)               # 上身跟著手轉：哪邊的手在前，那邊的肩膀就往前
        ar=calm(ar) if run and not sp_ else ar
        sw_=sp_.get('face',sp_['sway']) if sp_ else SWAY[kind]; tk=t[1]*8/N; wt=-F*weight(kind,tk)*w_; hx_=sw_['hip']*K*wt; B=M(cx0,hy,sw_['roll']*wt,1,1,cx+hx_,hY); BT=(lambda q:bent(p,*BOW,q)) if run else np.array; Nx=(B@np.array([*BT(p['neck']),1]))[0]; cc=-(1-sw_['keep'])*(Nx-(cx+p['neck'][0]-cx0)); TL,OL=(BL[1],BL[6]) if run else (L[1],L[6]); ny_=BT((cx0,p['neck'][1]))[1]; TL,OL=[spine(twist(q,ny_,hy,-F*sw_['yaw']*K*tw),ny_,hy,cc) for q in (TL,OL)]; at=lambda x,y:(B@np.array([*BT((x,y)),1]))[:2]
        sh_y=K*sw_['drop']*tw*F; B2=B.copy(); hw=(p['sho'][1][0]-p['sho'][0][0])/2; B2[1,0]+=sh_y/hw; B2[1,2]-=sh_y/hw*p['neck'][0]     # 肩膀一高一低（斜著推，圖不會糊）
        ft=P.get('feet',(.52,.34))[run]; ft=ft*w_+P.get('apart',.62)*(1-w_); order=[]
        for i in (0,1):
            u,v,f=legs[side_(i)]; hp=LG[i][3]; X=hp[0]-cx0; z1=la*sn(u)*F; z2=z1+lb*sn(v)*F; a=np.array([cx+hx_+X*P.get('hips',.86),hY]); k=np.array([cx+hx_*.6+X*(.86+ft)/2*1.04,hY+la*cs(u)+KZ*z1]); e=np.array([cx+X*ft,hY+la*cs(u)+lb*cs(v)+KZ*z2]); order.append((z2,i,a,k,e,z1,f,v))
        def leg(q):
            z2,i,a,k,e,z1,f,v=q; th,shn,ftl,hp,kp,ap=LG[i]; L_=la+lb; d=lambda z:1-.30*np.clip(.12-z/L_,0,.8); s=lambda z:1+.10*np.clip(z/L_,-1,1)
            def low():
                bone(cv,ftl,ap,ap+[0,34.],e,e+np.array([0,34*(1+(.55*sn(-f) if not back else .75*sn(-f)))]),s(z2),d(z2)*(1-.28*max(0,sn(-f)) if back else 1)); bone(cv,shn,kp,ap,k,e,s((z1+z2)/2),d(z2))
            if z2<z1-lb*.25: low(); bone(cv,th,hp,kp,a,k,1,d(z1))      # 小腿往遠處收：藏在膝蓋後面
            else: bone(cv,th,hp,kp,a,k,1,d(z1)); low()
        J=[]
        if cape: put(cv,cape,M(*p['neck'],2.2*tw,1-.03*abs(tw),1-(.13 if run else .02)-.03*abs(tw),*at(*p['neck'])))
        if 'cloak' in P: X,Y=at(*p['neck']); ck=cloak(P['cloak'],key_,(X,Y+12*SC),(318 if run else 340)*SC,0,4*math.pi*tk/8,(7 if run else 4)*SC)
        if 'cloak' in P and not back: cv.alpha_composite(ck)
        for i in (0,1):                                  # 手：手肘貼著身體，前臂往前、往內收
            if armless: break
            u,b=ar[side_(i)][:2]; up,fa,hd,sp,ep,wp,bot=AM_[i]; l1,l2=math.hypot(*(ep-sp))*P['armk'],math.hypot(*(wp-ep))*P['armk']; S=(B2@np.array([*BT(sp),1]))[:2]; c=sg(i); fw=ahead(u)*run*w_; w=u+b+fw*(0 if back else P.get('lift',26))     # 往前擺的手，拳頭抬到胸前
            ow,iw=P.get('outw',(.06,.06)),P.get('inw',(.02,.18)); out=(lerp(ow) if run else ow[0])*l1*c; inn=(lerp(iw) if run else iw[0])*l2*c*(1+1.7*fw)
            ka=.24 if back else KZ; E=S+np.array([out,l1*cs(u)+ka*l1*sn(u)*F]); Wz=l1*sn(u)*F+l2*sn(w)*F; W_=E+np.array([-inn,l2*cs(w)+ka*l2*sn(w)*F])
            if fo and one is None: E=E+np.array([c*7*fo,0]); W_=W_+(np.array([cx-c*(30 if i==0 else 20),E[1]-l2*.34+(10 if i else 0)])-W_)*fo; Wz+=(l2*F-Wz)*fo*.6
            J.append((i,S,E,W_,l1*sn(u)*F,Wz,l1+l2))
        def upper(q): i,S,E,W_,z1,z2,l=q; up,fa,hd,sp,ep,wp,bot=AM_[i]; bone(cv,up,sp,ep,S,E,P['armw'],1-.22*np.clip(-z1/l,0,.7))
        def fore(q):
            i,S,E,W_,z1,z2,l=q; up,fa,hd,sp,ep,wp,bot=AM_[i]; d=1-.22*np.clip(-z2/l,0,.7); s=(1+.12*np.clip(z2/l,-1,1))*P['armw']; V=W_-E; V=V/max(1e-3,math.hypot(*V)); hl=bot-wp[1]
            if back and fo and one is None: E=E+CROSSB[0]*np.array([-sg(i),0])+[0,CROSSB[1]]; s*=CROSSB[2]      # 背面抱胸：前臂往身體收，不要從手肘外側凸出來
            bone(cv,fa,ep,wp,E,W_,s,d,.45); W2=E+V*max(math.hypot(*(W_-E)),.45*math.hypot(*(wp-ep))); bone(cv,hd,wp,wp+[0,hl],W2,W2+V*hl*(.88 if run else .96),s/P['armw']*.96,d)
        order.sort(key=lambda q:q[0]); nar=CA is not None and fo>=1; J=[q for q in J if one is not None and q[0]!=one] if nar else J
        if back:
            for q in J: fore(q)
        for q in order: leg(q)
        vx=K*sw_['hair']*w_*math.sin(2*math.pi*(tk-STANCE[kind]/2-.35)/8)*-F; vy=K*sw_['hair']*w_*(float(sp_['curve']((tk-sp_.get('late',.9))%4))-bb)*.45 if sp_ else K*sw_['hair']*.7*math.sin(4*math.pi*(tk-.9)/8); HR=hair(L[0],p,key_,vx,-vy); hd=lambda:(lambda q:put(cv,HR,M(*p['neck'],sw_['roll']*wt*sw_['head'],hs*HS,hs*HS,q[0]+cc,round((q[1]-hY)/kk)*kk+hY+(0 if not run else P.get('sit',0)*K if sp_ else P.get('duck',5)*K if back else 1.5*K)+P.get('sink',0)+nape)))((B@np.array([*BT(p['neck']),1]))[:2]); HS=1 if not run or sp_ else .97 if back else 1.04      # 跑：正面頭往鏡頭靠、往下蓋住脖子；背面頭在肩膀前面，被肩膀擋住一點
        if back and run and not sp_ and 'long' not in P: hd()
        if nar and CU is not None and back: [put(cv,x,B@M(0,0,0,1,1,cx0-CW/2,0)) for x in (CU,CA)]      # 背面：叉腰的手掌在腰的前面，被身體擋住；袖子用正面那隻左右相反（flip），皺褶和手肘的接法才跟正面一樣
        put(cv,TL,B2)
        if 'sword' in p: s=p['swp']; X,Y=(B2@np.array([*BT(s),1]))[:2]; put(cv,L[7],M(*s,6*tw-(3 if run else 0),1,1-.12*abs(tw),X,Y))
        for q in sorted(J,key=lambda q:q[5]):
            if back: upper(q)
            else: upper(q); fore(q)
        if nar and CU is not None: back or [put(cv,x,B@M(0,0,0,1,1,cx0-CW/2,0)) for x in (CU,CA)]
        elif nar: put(cv,CA,B)
        put(cv,OL,B)
        if 'cloak' in P and back: cv.alpha_composite(ck)
        if not(back and run) or sp_ or 'cloak' in P or 'long' in P: hd()
        return plug(cv) if sp_ and ('long' in P or 'mane' in P) else cv
    return pose

D=2                                                      # 遊戲用的圖比座標細幾倍（assets/hd/）：一格 192×304，臉和衣服的細節才看得到
def shrink(cv,k=K):
    a=np.asarray(cv).astype('float32'); A=a[...,3]/255; b=lambda z:z.reshape(z.shape[0]//k,k,z.shape[1]//k,k).mean((1,3)); al=b(A); C=np.stack([b(a[...,k]*A) for k in range(3)],2)/np.maximum(al,1e-3)[...,None]; return C,al
def cloak(c,view,O,ln,flare=0,ph=0,amp=0):                # 背後的披風，用算的：O＝領口的位置（畫布座標），ln＝多長，flare＝下襬往後飄多遠，ph、amp＝布料的波浪
    Y,X=np.mgrid[0:CH,0:CW].astype('float32'); s=((Y-O[1])/ln); q=s.clip(0,1); wav=amp*q*np.sin(q*4.6-ph)
    if view=='side': a=-16*SC-4*SC*q+flare*.55*q**1.5+wav*.7; b=(40+50*q**.8)*SC+flare*q**1.35+wav; hem=1-.05*np.sin((X-O[0])/(13*SC)+ph)*.5-.04
    else: w=(66+(56 if view=='front' else 50)*q**.75)*SC; a,b=-w+wav,w+wav; hem=1-.022*np.cos((X-O[0])/(17*SC))-.03*np.abs((X-O[0])/w)
    x=X-O[0]; u=((x-a)/np.maximum(b-a,1)).clip(0,1); m=(x>=a)&(x<=b)&(s>=0)&(s<=hem); n=3 if view=='side' else 5
    fo=np.cos((u-.5)*2*math.pi*n*(.82+.18*q)+.5*np.sin(q*3+ph*.5)); base=np.array(c[1] if view=='front' else c[0],float); k=(.80+.24*fo*(.25+.75*q)+(.10*(1-u) if view!='side' else -.10*u))*(1.06-.20*q); k=np.where(k>.96,1.12,np.where(k>.80,.94,np.where(k>.66,.74,.56)))      # 明暗分四階，像手畫的布褶
    o=base[None,None]*k[...,None]; rim=m&~ndi.binary_erosion(m,iterations=6); o[rim]=base*.26; ed=m&~rim&(s>hem-.030); o[ed]=np.array(c[2])*(.8+.25*fo[ed])[:,None]; return layer(o,m)
def biggest(m): l,n=ndi.label(m); return l==1+np.argmax(ndi.sum(m,l,range(1,n+1)))
HEADK=.80                                                # 頭縮成原稿的幾倍（原稿是三頭身，頭太大）
def smallhead(a,m,cx,ny,k=HEADK,T=40,x0=0,x1=None,up=(0,-1)):      # 以下巴 (cx,ny) 為軸把頭縮小；下巴以下 T 像素內慢慢回到原來的寬度，頭髮、脖子、領口都不會斷開。up：頭頂朝哪個方向（躺著、彎腰的人用）
    h,w=m.shape; x1=w if x1 is None else x1; yy,xx=np.mgrid[0:h,x0:x1].astype('float32'); U,V=np.array(up,float)/math.hypot(*up),None; V=np.array([-U[1],U[0]]); dx,dy=xx-cx,yy-ny; u,v=dx*U[0]+dy*U[1],dx*V[0]+dy*V[1]
    s=((-u)/T).clip(0,1); s=k+(1-k)*s*s*(3-2*s); su=np.where(u>0,u/k,u); sv=v/s; X=(cx+su*U[0]+sv*V[0]).round().astype(int); Y=(ny+su*U[1]+sv*V[1]).round().astype(int); ok=(X>=x0)&(X<x1)&(Y>=0)&(Y<h); X,Y=X.clip(x0,x1-1),Y.clip(0,h-1)
    a,m=a.copy(),m.copy(); q,z=a[Y,X],m[Y,X]&ok; a[:,x0:x1]=np.where(z[...,None],q,a[:,x0:x1]); m[:,x0:x1]=z; return a,m
def heads(P,a,m):                                        # 三面圖的三個頭
    b=(0,round(409*SC),round(807*SC),m.shape[1])
    for i,v in enumerate(('front','side','back')): p=P[v]; a,m=smallhead(a,m,p['neck'][0],p['neck'][1]+P.get('chin',0),P.get('hk',HEADK),P.get('ht',{}).get(v,40)*SC,b[i],b[i+1])
    return a,m
def palm(a,m,q):                                         # 背面的手：底圖照搬正面那隻（看得到拇指和握拳的洞），從背後看應該是手背和小指那一側。q＝(框, 身體在哪一邊 1 右 -1 左, 樣子)，底圖的座標
    (x0,y0,x1,y1),s,kind=q; kind,cutv=kind if isinstance(kind,tuple) else (kind,0); box=np.s_[y0:y1,x0:x1]; c=a[box].astype(float); z=m[box].copy(); R,G,B=[c[...,i] for i in range(3)]
    if kind=='plug2': l=c.sum(2); h=ndi.binary_fill_holes(z)&~z; v=c[z&(l>np.percentile(l[z],30))]; c[ndi.binary_dilation(h,iterations=1)]=np.median(v,0)*.42; a[box]=c; m[box]|=h; return      # 同上，戴手套、穿護甲的手
    if kind=='plug': h=ndi.binary_fill_holes(z)&~z; v=c[z&(R>150)]; h=ndi.binary_dilation(h,iterations=1); c[h]=np.median(v,0)*(.50,.40,.38); a[box]=c; m[box]|=h; return      # 正面握拳的洞：塗成手心的暗色，不要透出背景
    if kind=='fist': z&=((R>175)&(R>G+12)&(G>B-4))|(c.sum(2)<190)
    if kind=='fist': z&=~((np.abs(R-G)<14)&(np.abs(G-B)<22)&(c.sum(2)>230))      # 袖口的蕾絲不算手
    raw=z.copy(); pad=14; z=np.pad(z,pad); z=biggest(ndi.binary_opening(z,iterations=1)); g=ndi.binary_fill_holes(ndi.binary_closing(z,structure=np.ones((3,3)),iterations=9)); g=ndi.gaussian_filter(g.astype(float),1.3)>.5; z=z[pad:-pad,pad:-pad]; g=g[pad:-pad,pad:-pad]; lum=c.sum(2); ink=lum<np.percentile(lum[z],14); v=c[z&~ink]; l=v.sum(1); hi=np.median(v[l>np.percentile(l,62)],0); lo=np.median(v[l<np.percentile(l,38)],0); ln=np.minimum(np.median(c[z&ink],0),lo*.45)
    ys=np.where(g.any(1))[0]; Y,X=np.mgrid[:g.shape[0],:g.shape[1]].astype(float); L=np.array([np.where(r)[0][0] if r.any() else 0 for r in g],float); W=np.array([np.where(r)[0][-1] if r.any() else 1 for r in g],float); u=(X-L[:,None])/np.maximum(W-L,1)[:,None]; u=u if s>0 else 1-u; vv=(Y-ys[0])/max(1,ys[-1]-ys[0])      # u：0 外側、1 靠身體；vv：0 手腕、1 手指尖
    o=np.where((u>.60+.10*np.sin(vv*3))[...,None],lo,hi); hgt,wid=ys[-1]-ys[0],np.median((W-L)[ys]); near=lambda pts,w:np.min([np.hypot((X-x0_-(np.clip(((X-x0_)*(x1_-x0_)+(Y-y0_)*(y1_-y0_))/max(1e-6,(x1_-x0_)**2+(y1_-y0_)**2),0,1))*(x1_-x0_)),(Y-y0_-(np.clip(((X-x0_)*(x1_-x0_)+(Y-y0_)*(y1_-y0_))/max(1e-6,(x1_-x0_)**2+(y1_-y0_)**2),0,1))*(y1_-y0_))) for (x0_,y0_),(x1_,y1_) in zip(pts,pts[1:])],0)<w
    P_=lambda *k:[(np.interp(ys[0]+b*hgt,np.arange(len(L)),L)+(e if s>0 else 1-e)*np.interp(ys[0]+b*hgt,np.arange(len(L)),W-L),ys[0]+b*hgt) for e,b in k]; mid=lo*.72
    if kind=='fist' or kind=='armor':                     # 輕握的拳：小指從外側捲進來，下面露一點無名指
        o[(vv>.56+.10*(1-u))&(u>.34)]=lo; o[(vv>.80)]=lo*.86; o[near(P_((1,.56),(.66,.53),(.40,.60),(.30,.76)),1.5)]=mid*.7; o[near(P_((.10,.78),(.45,.84),(.96,.80)),1.3)]=mid*.7; o[near(P_((.08,.44),(.26,.50)),1.1)]=lo*.9
    elif kind=='two':                                     # 半截手套、護甲：上面一段是手背的皮革（鐵片），下面是彎著的手指，兩種顏色各自從原圖那一段拿
        T=lambda w:(lambda v:(np.median(v[v.sum(1)>=np.percentile(v.sum(1),55)],0),np.median(v[v.sum(1)<=np.percentile(v.sum(1),40)],0)))(c[z&~ink&w]); (h1,l1),(h2,l2)=T((vv<.34)&(u<.62)),T((vv>.72)&(u<.8)); tip=vv>cutv+.05*np.sin(u*3.1); lit=u<.58+.10*np.sin(vv*3); o=np.where(tip[...,None],np.where(lit[...,None],h2,l2),np.where(lit[...,None],h1,l1))
        for e in (.28,.53,.77): o[near(P_((e+.02,cutv+.08),(e,.80),(e+.03,.97)),1.2)]=np.minimum(l2*.62,ln*2.2+20)
        o[near(P_((0,cutv),(.5,cutv+.05),(1,cutv)),1.2)]=l1*.55
    else:                                                # 放鬆張開的手：手背朝外，四根手指垂著，看不到拇指
        for e in (.27,.52,.76): o[near(P_((e+.03,.56),(e,.78),(e+.04,.97)),1.25)]=mid*.72
        o[near(P_((.08,.50),(.92,.52)),1.0)]=lo*.92
    edge=g&~ndi.binary_erosion(g,iterations=2,border_value=1); edge[0]=edge[1]=False; o[edge]=ln; a[box]=np.where(g[...,None],o,a[box]); m[box]=np.where(g,True,m[box]&~z&~(raw&(vv>.5)))
def onhip(a,m,q):                                        # 叉腰的手，從背後看：手指繞到前面去了，只看得到手背，拇指搭在腰後。q＝(手背, 拇指, 亮, 暗, 描邊)
    hand,thumb,hi,lo,ln=q; H,T=poly(m.shape,hand),poly(m.shape,thumb); ex=lambda z:ndi.binary_dilation(z,iterations=1); Y,X=np.mgrid[:m.shape[0],:m.shape[1]]; R,G,B=[a[...,i].astype(int) for i in range(3)]; xs,ys=[x for x,y in hand+thumb],[y for x,y in hand+thumb]
    old=m&(X>=min(xs)+2)&(X<=max(xs)+2)&(Y>=min(ys)-3)&(Y<=max(ys)+6)&(R>150)&(R>B+40); old|=ndi.binary_dilation(old,iterations=2)&m&(X<936)&(a.sum(2)<330)&(Y<458); m[old&(X<937)]=False; a[old&(X>=937)]=(106,98,78)
    for z,top in ((H,None),(T,None)):
        m|=ex(z); a[ex(z)]=ln; xy=np.where(z); cut=np.interp(X,[min(xs),max(xs)],[np.mean(ys)-1,np.mean(ys)+3]) if z is H else np.interp(X,[thumb[0][0],thumb[2][0]],[thumb[0][1]+5,thumb[2][1]+4]); a[z]=hi; a[z&(Y>cut)]=lo
def eye(a,q):
    x0,y0,x1,y1=q; a[y1:y1+7,x0-2:x1+1]=np.median(a[y1+8:y1+11,x0-2:x1+1].reshape(-1,3),0)
    for y in range(y0,y1):
        t=(y-y0)/(y1-y0-1)
        for x in range(x0+(t>.8),x1-(t>.8)): a[y,x]=(38,24,18) if x<x0+3 and .15<t<.7 and x>x0 else np.array((96,60,30))*(1-t)+np.array((226,170,84))*t
    a[y0+2:y0+4,x1-2]=(255,250,240)
def load(P,f=None):                                      # 去背後放大到畫布的尺寸
    a,m=key(Image.open(f or SRC+P['src']))
    if P['src']=='st/alusF.png' and f is None:            # 阿路思：底圖的瀏海、鬢角沾到領巾的藍綠色，改回黑髮（領巾在下面，不動）
        q=np.asarray(Image.fromarray(a.clip(0,255).astype('uint8')[...,:3]).convert('HSV')).astype(int); Y,X=np.mgrid[:a.shape[0],:a.shape[1]]; k=(q[...,0]>105)&(q[...,0]<170)&(q[...,1]>48)&((Y<270)|(Y<292)&((X<166)|(X>250)&(X<400))); a[k]=((a[k]@np.array([.3,.59,.11]))*.62)[:,None]*np.array([.98,.98,1.14])+np.array([6,6,8])
    for x0,y0,x1,y1,c in P.get('dab',()) if f is None else (): a[y0:y1,x0:x1]=c or np.median(np.concatenate([a[y0-4:y0,x0:x1],a[y1:y1+4,x0:x1]]).reshape(-1,3),0)       # 塗掉不要的小東西（徽章、張開的嘴）
    if 'iris' in P:                                       # 側臉的眼珠：底圖只畫成一條直線，補成有顏色的（x0,y0,x1,y1；走路圖、站姿圖各一個），下面拖出來的那條線塗掉
        eye(a,P['iris'][f is not None])
    if 'calm' in P and f is None:
        g=np.asarray(Image.open(SRC+f"st/{P['name']}S.png").convert('RGB')).astype(a.dtype).copy(); ('iris' in P) and eye(g,P['iris'][1]); sk=lambda q:(q[...,0].astype(int)>225)&(q[...,0].astype(int)-q[...,2]>35)&(q[...,1]>170); hr=lambda q:(q[...,1].astype(int)>q[...,0].astype(int)+12)&(q[...,1].astype(int)>q[...,2])&(q[...,1]>110)
        for q in P['calm']:
            z=poly(m.shape,q); h=g.astype(float); G=h[...,1]>h[...,0]+4
            for c,w in ((sk,z&~G&(h[...,0]>150)&(h[...,0]-h[...,2]>18)),(hr,z&G)):
                if (z&c(a)).any() and (z&c(g)).any(): h[w]=(h[w]*(np.median(a[z&c(a)].astype(float),0)/np.median(g[z&c(g)].astype(float),0))).clip(0,255)      # 膚色、髮色對齊走路圖
            a[z]=h[z].astype(a.dtype); m=m|(z&ndi.binary_fill_holes(m))      # 嘴唇的顏色太像底圖的背景，去背時破了洞，補回來
    if 'floor' in P: r,g,b=[a[...,i].astype(int) for i in range(3)]; m&=~((r-g>14)&(b-g>2)&(np.arange(a.shape[0])[:,None]>P['floor']))      # 腳邊沾到的紫色影子
    for q in P.get('trim',()) if f is None else (): m=m&~poly(m.shape,q)
    for q in P.get('palm',()) if f is None else P.get('palmS',()): (onhip if len(q)==5 else palm)(a,m,q)
    if 'holes' in P and f is None: q,n=ndi.label(ndi.binary_fill_holes(m)&~m); bg=np.median(a[:20,:20].reshape(-1,3),0); m=m|np.isin(q,[i for i in range(1,n+1) if (q==i).sum()<P['holes'] and np.abs(np.median(a[q==i],0)-bg).sum()>30])      # 紫色的靴口、袖口被當成背景去掉，留下小洞，補回來；真的是背景色的洞（手和身體中間的縫）不補
    m=ndi.binary_opening(m,iterations=1)|(m&ndi.uniform_filter(m.astype(float),5).__gt__(.5)); h,w=m.shape; W,H=round(w*SC),round(h*SC); y=(np.arange(H)/SC).astype(int).clip(0,h-1); x=(np.arange(W)/SC).astype(int).clip(0,w-1); return heads(P,a[y][:,x],m[y][:,x])
def finish(C,A,colors):                                  # 補一點銳利、限色
    lo=ndi.uniform_filter(C*A[...,None],(3,3,1))/np.maximum(ndi.uniform_filter(A.astype(float),3),.1)[...,None]; C=np.clip(C+(C-lo)*.35,0,255)*A[...,None]
    pal=Image.fromarray(C[A].astype('uint8')[None]).quantize(colors,dither=0,kmeans=2); q=np.asarray(Image.fromarray(C.astype('uint8')).quantize(palette=pal,dither=0).convert('RGB')); return np.dstack([q*A[...,None],A*255]).astype('uint8')
def crisp(C,A,s=.45):                                    # 細圖：補銳利，顏色不限，邊緣保留半透明（遊戲裡才不會一階一階）
    lo=ndi.uniform_filter(C*A[...,None],(3,3,1))/np.maximum(ndi.uniform_filter(A.astype(float),3),.1)[...,None]; i=ndi.distance_transform_edt(A<.6,return_distances=False,return_indices=True); C=np.clip(C+(C-lo)*s,0,255); C=np.where((A<.6)[...,None],C[i[0],i[1]],C); return np.dstack([C,A*255]).clip(0,255).astype('uint8')
def hdsave(o,name): os.makedirs(OUT+'hd',exist_ok=True); a=o.copy(); a[a[...,3]<4,3]=0; a[~ndi.binary_dilation(a[...,3]>0,iterations=5)]=0; Image.fromarray(a).save(OUT+'hd/'+name+'.webp',quality=90,alpha_quality=95,method=4,exact=True)      # 邊緣外面也留著顏色，縮放時才不會有黑邊
def foe(out,o,name): os.makedirs(out+'foe',exist_ok=True); a=o.copy(); a[a[...,3]<4,3]=0; a[~ndi.binary_dilation(a[...,3]>0,iterations=5)]=0; Image.fromarray(a).save(out+'foe/'+name+'.webp',quality=88,alpha_quality=94,method=4,exact=True)      # 怪物、坐躺跪的姿勢：另外放一個資料夾，不包進 app.js
def fine(a,m,box,w,h,s=.35):                                 # 原圖的一塊 → w×h 的細圖：邊緣先換成裡面一點的顏色（底色的桃紅才不會沾在邊上），再縮小、補銳利
    x0,y0,x1,y1=box; a=np.asarray(a).astype('float32')[...,:3]; m=np.asarray(m)>0; e=ndi.binary_erosion(m,iterations=3); i=ndi.distance_transform_edt(~e,return_distances=False,return_indices=True); q=a[i[0],i[1]]; pk=lambda z:np.minimum(z[...,0],z[...,2])-z[...,1]; bad=m&~e&(pk(a)>pk(q)+10); a=np.where(bad[...,None],q,a)
    rs=lambda z:np.asarray(Image.fromarray(z[y0:y1,x0:x1].astype('float32')).resize((w,h),Image.BOX)); A=rs(m*1.); return crisp(np.stack([rs(a[...,k]*m) for k in range(3)],2)/np.maximum(A,1e-3)[...,None],A,s)
def pale(o,H=0):                                            # 克蕾亞的金髮調淡、不要偏橘，跟頭像一樣；膚色和其他顏色不動
    h=np.asarray(Image.fromarray(o[...,:3].astype('uint8')).convert('HSV')).astype(float); k=((h[...,0]>14)&(h[...,0]<44)&(h[...,1]>95)&(h[...,2]>90))*1.; k=k*~((np.arange(len(o))[:,None]%H>H*.66)&(np.arange(len(o))[:,None]//H!=2)&ndi.binary_dilation((o[...,0]>110)&(o[...,1]<75)&(o[...,2]<75)&(o[...,3]>60),iterations=4)) if H else k; h[...,0]+=(33-h[...,0])*.7*k; h[...,1]*=1-.42*k; h[...,2]=np.minimum(255,h[...,2]*(1+.08*k)); o=o.copy(); o[...,:3]=np.asarray(Image.fromarray(h.astype('uint8'),'HSV').convert('RGB')); return o
def black(o,H,top):                                     # 捷萊特的頭髮壓成黑色，跟頭像一樣（H：一格多高、top：頭髮只會在上面這幾像素）。皮衣偏紅、頭髮偏黃，用色相分得開
    h=np.asarray(Image.fromarray(o[...,:3].astype('uint8')).convert('HSV')).astype(float); Y,X=np.mgrid[:o.shape[0],:o.shape[1]]; D=H//176; y=Y%H-26*D*((H%176==0)&(Y//H==3)&(X//(192*max(D,1))==10));      # 跪倒那一格的頭比較低
    k=(h[...,0]>=15)&(h[...,0]<44)&(h[...,1]>60)&(h[...,2]<150)&(y<top)&(o[...,3]>0); l=o[...,:3].mean(2,keepdims=True); o=o.copy(); o[...,:3]=np.where(k[...,None],np.clip(l//24*24*np.array([.62,.56,.60])+(l>70)*8,0,255),o[...,:3]).astype(o.dtype); return o
def save(o,path):                                        # 顏色不到 256 種，存成索引色，檔案小很多
    a=np.where(o[...,3:]>0,o,0).reshape(-1,4); u,i=np.unique(a,axis=0,return_inverse=True); im=Image.fromarray(i.reshape(o.shape[:2]).astype('uint8'),'P'); im.putpalette(u[:,:3].tobytes()); assert len(u)<=256; z=np.where(u[:,3]==0)[0]; im.save(path,optimize=True,transparency=int(z[0]))
def build(P):
    a,m=load(P)
    fs=front(P,a,m,'front'); bk=front(P,a,m,'back')
    fl=P.get('sideflip'); sd=side(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m)
    ts=[None]+[(k,i) for k in('walk','run') for i in range(N)]; n=len(ts); off=[]; rows=[]
    for ps,args in ((fs,()),(sd,(False,)),(bk,()),(sd,(True,))):
        R=[]; O=[]
        for t in ts: R.append(ps(t,*args)); O.append(ps.off)
        rows.append(R); off.append(O)
    if 'snap' in P and 'cross' in P:                     # 站著、走、跑都是同一個身體
        for R,(ps,args) in zip(rows,((fs,()),(sd,(False,)),(bk,()),(sd,(True,)))): R[0]=ps(('stand',1),*args)
    else:
        for R,c in zip(rows,stand(P,[R[0] for R in rows])): R[0]=c
    rows[3]=[c.transpose(Image.FLIP_LEFT_RIGHT) for c in rows[3]]
    if P.get('backflip'): rows[2]=[c.transpose(Image.FLIP_LEFT_RIGHT) for c in rows[2]]
    C=np.zeros((FH*4,FW*n,3)); A=np.zeros((FH*4,FW*n))
    for r,R in enumerate(rows):
        for c,cv in enumerate(R): C[r*FH:(r+1)*FH,c*FW:(c+1)*FW],A[r*FH:(r+1)*FH,c*FW:(c+1)*FW]=shrink(cv)
    out=finish(C,A>.5,P.get('colors',250))
    idle=out[:,:FW].copy()                               # 最後一欄：站著吸一口氣（腰以上低一個像素）
    for q in range(4):
        y=q*FH+round((GY-(P['side']['foot']-P['side']['hip'][1]))/K); idle[q*FH+1:y]=out[q*FH:y-1,:FW]
    out=np.concatenate([out,idle],1)
    n2=C.shape[1]//FW; C=np.zeros((FH*D*4,FW*D*n2,3),'float32'); A=np.zeros(C.shape[:2],'float32'); w,h=FW*D,FH*D
    for r,R in enumerate(rows):
        for c,cv in enumerate(R): C[r*h:(r+1)*h,c*w:(c+1)*w],A[r*h:(r+1)*h,c*w:(c+1)*w]=shrink(cv,K//D)
    hd=crisp(C,A); idle=hd[:,:w].copy()
    for q in range(4): y=q*h+round((GY-(P['side']['foot']-P['side']['hip'][1]))/K*D); idle[q*h+D:y]=hd[q*h:y-D,:w]
    hd=np.concatenate([hd,idle],1)
    hdsave(pale(hd,152*D) if P['out']=='claire.png' else black(hd,152*D,74*D) if P['out']=='jel.png' else hd,P['out'][:-4])
    save(pale(out) if P['out']=='claire.png' else black(out,152,74) if P['out']=='jel.png' else out,OUT+P['out']); print(P['out'],out.shape)

def scale(v,k=None):                                     # 座標表寫的是底圖的像素，換成大張畫布的
    if k in ('cross','snap','calm','under','scab'): return v
    if isinstance(v,dict): return {q:scale(w,q) for q,w in v.items()}
    if isinstance(v,(list,tuple)): return type(v)(scale(w,k) for w in v)
    return v if isinstance(v,str) or k in RAW else (round(v*SC) if isinstance(v,int) else v*SC)
RAW=('pale','armk','armw','hang','bend','colors','dab','head_','leg','bx','fx','hx','far','blade','sway','elb','feet','hips','outw','inw','lift','flow','cloak','trim','iris','holes','long','mane','lap','tidy','navy','glove','palm','palmS','cross','sit','apart','nape')
def person(name,sheet,**kw):
    P=scale(kw); P.update(name=name,src=f'st/{sheet}.png',out=name+'.png',head=1,leg=1,blade=1); P.setdefault('armk',.85); P.setdefault('armw',1); return P
SASH=[(160,418),(190,418),(194,540),(170,540),(150,528),(154,480)]
FRX=[(128,301),(117,315),(111,335),(108,370),(107,400),(108,432),(124,442),(162,441),(182,430),(210,418),(223,414),(250,433),(278,438),(300,443),(332,439),(336,420),(335,390),(336,366),(331,350),(330,330),(327,312),(315,300),(306,305),(296,326),(288,342),(283,352),(258,355),(230,364),(180,380),(165,368),(150,364),(155,352),(149,335),(138,315)]
SDX=[(655,299),(672,303),(686,322),(687,340),(682,360),(679,392),(670,420),(657,440),(630,440),(604,430),(588,430),(570,428),(556,415),(552,395),(560,375),(570,360),(582,355),(600,360),(612,346),(625,341),(629,332),(630,315),(640,303)]
DU=person('doulun','doulunN_2502_.7',snap=SNAP,sit=1.5,apart=.8,cross=dict(front=[FRX],side=[SDX],frontW=[[(274,350),(300,350),(302,396),(274,396)]],sideW=[[(600,345),(628,345),(622,388),(600,388)]]),palm=(((868,473,912,525),1,'fist'),((1104,473,1148,525),-1,'fist'),((84,474,140,526),1,'plug'),((280,474,336,526),-1,'plug')),off=[(120,422,153,486),(922,416,951,478)],elb=.42,close=26,bare=345,sash=(SASH,(172,424)),
  side=dict(x=(500,730),head=[(490,20),(730,20),(730,249),(626,249),(618,252),(588,264),(570,253),(490,253)],neck=(612,250),hip=(608,448),knee=(615,572),foot=684,shoulder=(628,305),elbow=(627,393),hand=478,sash=(580,430),belt=(584,421,443,598),
    arm=[(600,300),(604,290),(614,281),(628,278),(642,281),(652,290),(657,300),(659,315),(656,326),(655,335),(654,350),(655,366),(652,378),(651,385),(652,400),(651,425),(650,431),(645,440),(642,462),(641,480),(638,496),(634,497),(635,508),(632,518),(622,521),(606,521),(596,516),(590,508),(587,500),(589,488),(591,480),(598,472),(601,466),(604,452),(605,436),(603,430),(605,424),(610,420),(610,405),(615,394),(617,388),(609,376),(608,360),(607,340),(600,332),(599,318)],
    sil=[(540,240),(680,240),(668,335),(654,390),(657,440),(657,480),(657,520),(657,560),(700,575),(700,700),(540,700)]),
  front=dict(x=(60,360),mid=210,hip=448,foot=684,hipx=(168,252),head=[(90,20),(335,20),(335,254),(262,250),(238,249),(225,253),(195,253),(180,248),(165,252),(90,254)],neck=(210,250),
    arms=[[(60,262),(119,281),(125,300),(132,325),(137,345),(147,353),(142,380),(124,410),(126,440),(126,525),(60,525)],[(360,262),(301,281),(295,300),(287,325),(281,345),(271,353),(277,380),(296,410),(294,440),(294,525),(360,525)]],sho=((122,300),(298,300)),
    sword=SASH,swp=(172,424),sil=[(140,410),(285,410),(290,585),(125,585)]),
  back=dict(x=(860,1155),mid=1008,hip=448,foot=684,hipx=(965,1050),head=[(885,20),(1125,20),(1125,254),(1066,250),(1040,250),(1016,259),(1000,259),(975,250),(950,250),(885,254)],neck=(1008,250),
    arms=[[(850,262),(918,281),(923,300),(930,325),(935,348),(944,356),(938,380),(919,410),(919,525),(850,525)],[(1164,262),(1096,281),(1091,300),(1084,325),(1079,348),(1070,356),(1076,380),(1095,410),(1095,525),(1164,525)]],sho=((920,300),(1094,300))))
PAX=dict(front=[[(303,364),(333,390),(368,414),(364,434),(349,460),(340,467),(326,460),(311,472),(281,481),(270,470),(296,449),(318,439),(313,432),(330,423),(313,410),(294,400),(280,385),(275,368)]],
  side=[[(650,364),(680,388),(688,423),(671,447),(661,478),(644,481),(634,481),(601,494),(588,487),(590,460),(608,455),(612,447),(625,448),(627,440),(648,420),(640,409),(631,390),(626,374),(634,364)]],
  back=[[(967,364),(936,396),(905,412),(905,428),(925,450),(925,462),(937,464),(956,472),(986,473),(985,452),(962,445),(952,443),(949,431),(959,424),(985,397),(997,380),(993,366)]],one=dict(front=1,back=0),
  el=397,flip=True,arm=dict(front=([(282,358),(336,404),(314,433),(264,450)],[(274,346),(306,394),(275,443),(247,462)]),back=([(938,358),(885,402),(898,437),(943,450)],[(946,346),(912,394),(949,441),(976,460)])),
  fold=dict(side=([(621,358),(645,400),(614,446),(573,460)],[(622,358),(644,401),(613,444),(584,464)])))
CALMFACE=[[(166,168),(252,168),(252,246),(238,258),(226,262),(192,262),(180,256),(166,244)],[(541,178),(556,178),(570,196),(570,262),(560,262),(546,248),(546,224),(543,218),(542,205)]]      # 派蒂亞平靜的臉（正面、側面）：從站姿那張圖換過來，走路圖的眉毛太兇
LIGHT=tune(run=dict(bob=13,up=11,arm=(-7,28),elbow=(58,78,88),hand=18,lag=.45),walk=dict(bob=6,arm=(-1,19),hand=13),sway=dict(hair=2.1,hip=1.5),face=dict(hair=1.9),late=1.05)      # 派蒂亞：輕快，彈得高、手收得緊、頭髮飛
CALM=tune(run=dict(bob=10,up=10,sq=.02,lean=2,arm=(-9,26),elbow=(46,66,72),hand=8,lag=.5,flat=dict(bob=7,up=4)),walk=dict(bob=4,arm=(-2,16),hand=6),sway=dict(hair=1.1,roll=1.8),face=dict(hair=.9,roll=.6,yaw=2.4))      # 阿路思：沉穩，鎧甲重，起伏和甩手都小
GRACE=tune(run=dict(bob=9,up=10,sq=.02,lean=1.6,arm=(-7,22),elbow=(46,62,70),hand=16,lag=.55,flat=dict(bob=6.5,up=4)),walk=dict(bob=4,arm=(-1,14),hand=12),sway=dict(hair=2.3,roll=1.8),face=dict(hair=.9,roll=.7,yaw=2.5),late=1.35)      # 克蕾亞：優雅，手勢輕、長髮慢半拍
PA=person('patia','patiaMN_2701_.4',snap=LIGHT,calm=CALMFACE,cross=PAX,apart=.72,palm=(((888,482,930,530),1,'fist'),((1084,482,1124,530),-1,'fist')),palmS=(((1084,474,1126,522),-1,'fist'),([(898,430),(914,428),(926,429),(934,433),(938,438),(936,444),(927,447),(912,446),(898,440)],[(920,440),(930,441),(939,444),(942,447),(940,450),(932,449),(920,445)],(250,212,184),(228,164,134),(120,52,44))),far=.8,armk=.76,armw=.9,outw=(.02,.04),iris=((553,204,559,214),(554,204,560,215)),hang=[(0,[(80,357),(159,357),(153,380),(146,410),(134,440),(131,460),(131,540),(80,540)],(145,357),(112,474)),(2,[(1140,357),(1057,357),(1062,380),(1070,410),(1081,440),(1086,460),(1086,540),(1140,540)],(1070,357),(1104,474))],bend=[(0,290,1,345,475),(2,925,-1,345,475)],dab=[(201,243,220,255,None),(204,248,216,249,(150,66,74)),(206,250,214,252,(214,122,116))],
  side=dict(x=(500,730),head=[(490,20),(730,20),(730,300),(672,298),(655,272),(640,269),(628,268),(606,276),(600,284),(592,312),(580,319),(572,300),(574,276),(490,276)],neck=(612,272),hip=(610,455),hem=492,knee=(614,570),foot=683,shoulder=(620,358),elbow=(617,420),hand=480,belt=(562,462,491,592),
    arm=[(601,346),(636,347),(634,365),(633,415),(630,440),(629,460),(630,470),(631,483),(620,482),(622,500),(621,508),(616,517),(606,521),(600,522),(596,516),(592,509),(588,500),(592,488),(596,480),(593,478),(593,460),(597,450),(600,430),(603,410),(604,395),(602,375),(601,360)],
    over=[(540,262),(660,262),(662,352),(645,358),(632,350),(600,346),(575,352),(560,358),(540,352)]),
  front=dict(x=(60,360),mid=210,hip=455,hem=494,foot=683,hipx=(176,244),head=[(90,20),(335,20),(335,292),(270,296),(256,308),(245,320),(246,300),(249,284),(233,278),(231,267),(225,266),(213,273),(205,273),(195,267),(188,267),(186,278),(173,284),(176,300),(177,320),(165,308),(150,296),(90,292)],neck=(210,270),
    arms=[[(70,345),(163,345),(163,375),(158,395),(148,420),(138,445),(137,490),(137,530),(70,530)],[(350,345),(257,345),(257,375),(262,395),(272,420),(282,445),(283,490),(283,530),(350,530)]],sho=((148,358),(272,358)),over=[(120,264),(300,264),(300,352),(285,354),(262,352),(250,360),(170,360),(158,354),(135,354),(120,350)]),
  back=dict(x=(860,1155),mid=1008,hip=455,hem=494,foot=683,hipx=(972,1044),head=[(890,20),(1130,20),(1130,292),(1080,290),(1060,285),(1030,292),(1012,305),(1002,305),(985,294),(965,285),(940,290),(890,292)],neck=(1008,285),
    arms=[[(860,345),(959,345),(959,375),(954,395),(944,420),(934,445),(932,490),(932,530),(860,530)],[(1156,345),(1057,345),(1057,375),(1062,395),(1072,420),(1080,445),(1081,490),(1081,530),(1156,530)]],sho=((944,358),(1072,358)),over=[(915,270),(1100,270),(1100,352),(1080,355),(1050,360),(965,360),(940,355),(915,352)]))
LEGS=(590,545),(650,545)
UI=lambda b0,b1,hem,**k:dict(zone=[(598,290),(662,290),(664,400),(660,455),(652,480),(644,532),(584,532),(582,478),(592,458),(598,440)],band=[(290,b0,(590,385),(664,345),640),(b0,b1,(580,(b0+b1)/2+4),(580,(b0+b1)/2+4),0),(b1,hem,(562,478),(665,485),628),(hem,513,k.get('trim',(562,478)),(665,485) if 'trim' not in k else k['trim'],628),(513,600,*LEGS,628)],line=(b0,b1,512))      # 宜安、民兵、捷萊特：同一種剪裁
UJ=dict(zone=[(598,290),(658,290),(658,420),(652,470),(648,500),(642,554),(586,554),(586,498),(590,458),(598,440)],band=[(290,430,(588,345),(658,385),640),(430,449,(651,440),(651,440),0),(449,521,(575,492),(662,490),626),(521,600,(590,565),(632,565),616)],line=(430,449,520))
UD=dict(zone=[(588,290),(672,290),(672,372),(660,440),(652,520),(646,550),(586,550),(592,500),(594,440),(590,380)],band=[(290,394,(196,196,192),(150,148,140),618),(394,437,(575,425),(592,425),606),(437,461,(590,444),(645,450),630),(461,513,(561,498),(651,495),618),(513,517,(560,515),(560,515),0),(517,522,(553,480),(651,495),618),(522,600,(590,533),(150,148,144),616)],line=(394,437,461,521))
UB=dict(zone=[(588,290),(668,290),(668,420),(652,440),(646,520),(640,552),(580,552),(580,496),(592,470),(590,430),(588,380)],band=[(290,399,(565,360),(658,380),640),(399,434,(575,415),(128,42,36),630),(434,479,(590,455),(650,460),630),(479,511,(573,490),(655,495),628),(511,516,(560,513),(655,513),628),(516,521,(560,518),(560,518),0),(521,600,(620,552),(620,552),0)],line=(399,434,479,520))
UK=dict(zone=[(590,290),(646,290),(648,420),(654,440),(654,460),(646,520),(640,552),(582,552),(582,460),(592,420)],band=[(290,391,(566,345),(566,345),0),(391,428,(178,28,30),(112,16,20),630),(428,459,(573,445),(573,445),0),(459,510,(178,28,30),(112,16,20),622),(510,515,(560,513),(560,513),0),(515,521,(178,28,30),(112,16,20),622),(521,600,(592,540),(592,540),0)],line=(391,428,459,520))
UN=dict(zone=[(594,300),(646,318),(652,440),(650,520),(644,534),(588,534),(586,500),(596,440)],band=[(290,430,(246,246,250),(192,192,208),624),(430,455,(580,440),(206,150,36),624),(455,512,(560,490),(186,186,204),624),(512,516,(560,514),(206,150,36),624),(516,521,(560,519),(186,186,204),624),(521,600,(585,545),(585,545),0)],line=(430,455,520))
JI=person('jis','jisN_2602_.72',sit=1,pale=44,dab=[(989,483,1040,509,(196,148,86))],under=UJ,snap=SNAP,same=1,calm=[[(158,176),(226,176),(262,190),(262,212),(246,262),(176,262),(160,214)],[(545,186),(556,178),(578,196),(578,218),(548,218)]],palm=(((878,501,926,554),1,('two',.55)),((1088,501,1136,554),-1,('two',.55))),armk=.79,hang=[(0,[(60,300),(128,300),(140,330),(143,365),(135,385),(125,420),(124,560),(60,560)],(125,315),(98,488)),(2,[(1160,300),(1088,300),(1076,330),(1074,365),(1082,385),(1093,420),(1094,560),(1160,560)],(1092,315),(1120,490))],bend=[(0,290,1,290,475),(2,925,-1,290,475)],outw=(0,-.10),
  side=dict(x=(500,730),head=[(490,20),(730,20),(730,270),(650,268),(646,272),(594,287),(590,281),(490,283)],neck=(618,278),hip=(608,470),hem=520,knee=(612,590),foot=685,shoulder=(625,325),elbow=(620,408),hand=500,belt=(645,434,448,653),
    arm=[(594,335),(603,315),(618,306),(640,306),(652,322),(657,345),(654,400),(649,440),(649,500),(640,555),(586,555),(588,500),(589,460),(600,458),(601,420),(598,380),(594,360)]),
  front=dict(x=(60,360),mid=211,hip=470,hem=522,foot=685,hipx=(178,245),head=[(90,20),(335,20),(335,262),(250,262),(232,275),(222,282),(200,282),(190,275),(172,262),(90,262)],neck=(211,280),
    arms=[[(60,290),(120,297),(126,320),(136,345),(147,366),(146,385),(138,420),(134,470),(133,560),(60,560)],[(362,290),(302,297),(296,320),(286,345),(275,366),(276,385),(284,420),(288,470),(288,560),(362,560)]],sho=((118,312),(304,312))),
  back=dict(x=(860,1155),mid=1008,hip=470,hem=524,foot=685,hipx=(975,1042),head=[(890,20),(1125,20),(1125,274),(890,274)],neck=(1008,274),nw=17,
    arms=[[(850,290),(922,297),(927,320),(936,345),(946,366),(946,385),(938,420),(930,470),(930,560),(850,560)],[(1166,290),(1094,297),(1089,320),(1080,345),(1070,366),(1070,385),(1078,420),(1086,470),(1086,560),(1166,560)]],sho=((918,312),(1098,312))))
IA=person('ian','ianN_2601_.72',under=UI(416,436,506,trim=(575,509)),snap=SNAP,same=1,calm=[[(160,166),(200,166),(216,172),(254,168),(254,200),(246,244),(172,244),(160,200)],[(541,178),(548,168),(572,170),(576,200),(570,240),(544,240),(538,212)]],palm=(((877,482,924,531),1,'glove'),((1088,482,1135,531),-1,'glove'),((280,482,338,531),-1,'plug2'),((80,482,128,531),1,'plug2')),armk=.84,bend=[(0,130,-1,280,470),(0,290,1,280,470),(2,925,-1,280,446),(2,1090,1,280,460)],outw=(0,-.10),dab=[(203,317,221,337,None),(237,312,259,329,None),(571,311,591,327,None)],
  side=dict(x=(500,730),head=[(490,20),(730,20),(730,256),(660,257),(640,258),(602,268),(596,262),(490,262)],neck=(622,262),hip=(615,460),hem=513,knee=(620,590),foot=682,shoulder=(627,305),elbow=(626,392),hand=479,belt=(564,416,435,584),
    arm=[(599,330),(604,305),(615,290),(632,287),(648,292),(656,315),(656,390),(652,440),(648,458),(648,480),(640,530),(586,530),(588,480),(590,458),(602,455),(604,420),(602,370)]),
  front=dict(x=(60,360),mid=209,hip=460,hem=515,foot=682,hipx=(175,246),head=[(90,20),(335,20),(335,254),(250,256),(230,256),(219,261),(199,261),(188,256),(170,256),(90,254)],neck=(210,262),
    arms=[[(60,275),(122,284),(126,310),(138,345),(147,374),(146,395),(136,430),(131,470),(131,535),(60,535)],[(360,275),(297,284),(292,310),(281,345),(274,374),(273,395),(283,430),(289,470),(292,535),(360,535)]],sho=((118,300),(301,300))),
  back=dict(x=(860,1155),mid=1007,hip=460,hem=516,foot=682,hipx=(970,1045),head=[(890,20),(1125,20),(1125,262),(1020,262),(1012,272),(1002,272),(994,262),(890,262)],neck=(1007,262),
    arms=[[(850,275),(923,284),(928,310),(936,345),(942,374),(941,395),(930,430),(924,470),(924,535),(850,535)],[(1166,275),(1091,284),(1086,310),(1079,345),(1073,374),(1074,395),(1083,430),(1087,470),(1087,535),(1166,535)]],sho=((918,300),(1096,300))))
mr=lambda q,c:[(2*c-x,y) for x,y in q]
AA=[(60,272),(150,276),(160,300),(160,330),(150,345),(146,372),(138,420),(133,470),(133,560),(60,560)]
AL=person('alus','alusF',snap=CALM,palm=(((878,505,926,556),1,'armor'),((1088,505,1138,556),-1,'armor')),armk=.79,outw=(0,-.04),tuck=-8,near=11,far=.78,glove=1,
  side=dict(x=(500,730),head=[(490,20),(730,20),(730,278),(648,278),(640,270),(622,268),(598,276),(590,281),(490,281)],neck=(620,276),hip=(608,470),hem=522,knee=(612,592),foot=685,shoulder=(628,318),elbow=(625,415),hand=500,belt=(552,434,460,592),
    seam=[304,401],arm=[(580,318),(584,306),(596,297),(612,290),(621,284),(639,284),(642,291),(654,298),(666,310),(674,325),(678,340),(673,350),(672,357),(664,360),(663,374),(655,375),(655,402),(651,404),(654,412),(656,425),(652,434),(650,450),(647,464),(651,467),(649,477),(643,484),(646,495),(644,503),(642,505),(642,533),(639,548),(634,552),(620,556),(608,554),(602,547),(599,537),(588,537),(588,522),(589,510),(597,502),(594,497),(595,483),(594,475),(593,463),(601,463),(600,435),(602,431),(600,418),(603,404),(606,399),(602,393),(601,374),(594,372),(593,360),(588,356),(582,348),(580,335)]),
  front=dict(x=(60,360),mid=211,hip=470,hem=524,foot=685,hipx=(178,245),head=[(90,20),(335,20),(335,268),(250,268),(232,273),(222,278),(200,278),(190,273),(172,268),(90,268)],neck=(211,276),arms=[AA,mr(AA,211)],sho=((122,305),(300,305))),
  back=dict(x=(860,1155),mid=1008,hip=470,hem=524,foot=685,hipx=(975,1042),head=[(890,20),(1125,20),(1125,272),(890,272)],neck=(1008,272),arms=[[(x+797,y) for x,y in AA],mr([(x+797,y) for x,y in AA],1008)],sho=((920,305),(1096,305))))
KN=person('knight','knightF',under=UN,snap=CALM,armk=.80,glove=1,outw=(0,-.04),near=4,flow=(4,13),
  side=dict(x=(500,745),head=[(490,20),(740,20),(740,282),(706,290),(640,292),(605,284),(598,272),(590,281),(490,281)],neck=(622,285),hip=(608,470),hem=522,knee=(612,590),foot=685,shoulder=(622,335),elbow=(625,432),hand=505,belt=(552,432,460,590),
    arm=[(600,330),(612,312),(630,318),(640,345),(646,380),(646,430),(648,455),(638,500),(637,532),(617,537),(615,546),(603,546),(592,534),(589,502),(592,498),(596,455),(606,430),(604,380),(606,350)],
    over=[(566,300),(600,284),(712,284),(716,360),(734,624),(640,628),(644,500),(650,440),(640,370),(622,325),(600,322),(566,326)],
    sword=[(614,540),(644,540),(644,626),(664,624),(700,676),(690,690),(676,680),(650,628),(636,590)],scab=([(616,545),(632,533),(697,666),(694,690),(684,688)],(190,42,50),(146,20,38),556),swp=(620,540),sil=[(540,250),(645,250),(645,700),(540,700)]),
  front=dict(x=(60,360),mid=211,hip=470,hem=524,foot=685,hipx=(178,245),head=[(100,20),(320,20),(320,200),(294,290),(250,292),(246,270),(232,277),(190,277),(176,270),(170,292),(128,290),(100,200)],neck=(211,282),
    arms=[[(100,345),(128,330),(146,372),(142,400),(136,435),(138,490),(132,552),(82,552),(82,500),(88,440),(98,380)],[(322,345),(294,330),(276,372),(283,400),(296,435),(298,490),(300,552),(340,552),(340,500),(334,440),(324,380)]],sho=((122,340),(300,340)),
    over=[(120,286),(300,286),(300,330),(255,325),(211,318),(165,325),(120,330)],
    sword=[(255,398),(275,398),(296,448),(290,470),(304,560),(342,675),(330,686),(312,660),(272,500),(262,470),(236,468),(236,456),(262,450)],swp=(275,455),sil=[(140,400),(280,400),(280,525),(286,600),(302,650),(302,690),(125,690)],
    cape=[(128,292),(295,292),(325,360),(359,560),(357,628),(64,628),(63,560),(98,360)],tunic=[(140,300),(284,300),(280,524),(132,540)],trunk=[(128,300),(294,300),(284,430),(282,530),(278,600),(304,650),(304,690),(116,690),(116,650),(143,600),(140,540),(130,540),(138,430)]),
  back=dict(x=(860,1155),mid=1008,hip=470,hem=622,foot=685,hipx=(975,1042),head=[(890,20),(1125,20),(1125,288),(890,288)],neck=(1008,286),sho=((918,340),(1098,340))))
def views(a,m):                                          # 三面圖切成正面、側面、背面三塊（照底圖的固定位置）
    return [(a[:,round(x0*SC):round(x1*SC)],m[:,round(x0*SC):round(x1*SC)]) for x0,x1 in ((0,409),(409,807),(807,1216))]
def close(b,n,P,mid):                                    # 站著時兩腳收近一點：褲襠以下，兩條腿各往中間斜推
    d=P.get('close',0)
    if not d: return b,n
    ys=np.where(n.any(1))[0]; y1=ys[-1]; y0=y1-(P['front']['foot']-P['front']['hip'])+round(20*SC); B,N_=b.copy(),n.copy(); mid=round(mid)
    for y in range(y0,y1+1):
        k=round(d*(y-y0)/(y1-y0)); N_[y]=False
        for s,c in ((slice(0,mid),k),(slice(mid,None),-k)):
            xs=np.where(n[y,s])[0]+(s.start or 0); q=xs+c; B[y,q]=b[y,xs]; N_[y,q]=True
    return B,N_
def short(cv,P,i,ox,oy):                                 # 站姿的手也縮短。hang：垂著的手（外框、肩膀、手腕），整隻縮短、手掌跟著上來；bend：叉腰的手（邊界 x、方向），手肘往身體收，手掌留在腰上
    x0=(0,409,807)[i]*SC; T=lambda q:(q[0]*SC-x0+ox,q[1]*SC+oy); k=P['armk']
    for v,e,s,q0,q1 in P.get('bend',()):
        if v!=i: continue
        a=np.asarray(cv); b=a.copy(); X=round(T((e,0))[0]); y0,y1=round(T((0,q0))[1]),round(T((0,q1))[1]); d=np.arange(0,CW); r=X+s*d; ok=(r>=0)&(r<CW); src=(X+s*np.round(d/(k-.04)).astype(int)); z=(src>=0)&(src<CW); b[y0:y1,r[ok]]=np.where(z[ok][None,:,None],a[y0:y1,src[ok].clip(0,CW-1)],0); cv=Image.fromarray(b)
    for v,q,s,w in P.get('hang',()):
        if v!=i: continue
        a=np.asarray(cv); m=poly(a.shape,[T(z) for z in q]); arm=a.copy(); arm[~m]=0; r=a.copy(); r[m]=0; cv=Image.fromarray(r); s,w=np.array(T(s)),np.array(T(w)); fa,hd=cut(Image.fromarray(arm),round(w[1]),6); W=s+(w-s)*k; bone(cv,hd,w,w+[0,60],W,W+[0,58],.96); bone(cv,fa,s,w,s,W)
    return cv
def stand(P,rows):                                       # 站著那一格：另外畫好的專屬站姿（st/名字S.png）；沒有就用垂手的底圖
    f=SRC+f"st/{P['name']}S.png"
    if not os.path.exists(f) or 'same' in P: return rows      # same：站、走、跑同一個身體，不用另外畫的叉腰站姿
    a,m=load(P,f); o=[]
    for x0,y0,x1,y1 in P.get('off',()): m[y0:y1,x0:x1]=0           # 多畫出來的東西
    for (b,n),mid,ref in zip(views(a,m),P.get('st',scale((210,199,199))),rows):
        n=biggest(n); b,n=close(b,n,P,mid) if ref is not rows[1] and ref is not rows[3] else (b,n); ys,xs=np.where(n); q=np.asarray(ref); g=(q[...,:3][q[...,3]>0].mean(0)/b[n].mean(0)).clip(.92,1.1)      # 顏色跟走路的底圖對齊，起步時才不會變色
        cv=Image.new('RGBA',(CW,CH)); cv.paste(layer(b*g,n),(round(CW/2-mid),GY-1-ys.max())); o.append(short(cv,P,len(o),round(CW/2-mid),GY-1-ys.max()))
    r=o[1].copy()
    if 'sash' in P: q,sp=P['sash']; k=P['side']; a,m=load(P); put(r,layer(a,m&poly(a.shape,q)),M(*sp,8,.9,.95,CW/2+k['sash'][0]-k['hip'][0],GY-k['foot']+k['sash'][1]))      # 腰布在他的右腰，朝右站才看得到
    return [o[0],o[1],o[2],r]
def like(P,name,sheet,**kw):                              # 第一章的新角色（people.py 畫的）：體型跟現成的人一樣，借他的骨架座標
    q={k:v for k,v in P.items() if k not in ('snap','cross','calm','same')}; q.update(name=name,src=f'pp/{sheet}.png',out=name+'.png',dab=(),palm=()); q.update(kw); return q
LONG=dict(back=130,side=70)                              # 長髮過肩的人：縮頭時往下多收一段，頭髮才不會在肩膀凸出來
CL=person('claire','x',snap=GRACE,palm=(((876,500,924,552),1,'glove'),((1092,500,1140,552),-1,'glove')),armk=.80,navy=1,glove=1,tuck=-7,near=0,tidy=1,long=1,holes=500,trim=[[(905,305),(945,305),(945,329),(932,333),(924,343),(920,358),(905,358)],[(1111,305),(1071,305),(1071,329),(1084,333),(1092,343),(1096,358),(1111,358)]],ht=dict(front=130,side=190,back=190),
  side=dict(x=(500,745),sil=[(540,240),(665,240),(664,470),(650,486),(652,700),(566,700),(566,600),(560,470)],head=[(490,20),(745,20),(745,470),(690,470),(664,410),(652,350),(648,284),(640,258),(604,258),(600,296),(584,302),(584,262),(490,262)],neck=(620,264),hip=(612,455),hem=486,knee=(614,570),foot=684,shoulder=(625,322),elbow=(620,400),hand=486,
    blond=1,arm=[(592,330),(594,318),(600,306),(608,297),(620,296),(634,299),(644,310),(651,325),(652,340),(645,352),(641,360),(639,382),(643,385),(643,395),(641,398),(641,408),(637,412),(635,440),(633,455),(642,458),(642,466),(636,474),(638,480),(637,500),(637,522),(632,530),(614,531),(600,530),(594,523),(594,480),(584,478),(583,470),(589,466),(590,458),(595,450),(600,410),(604,398),(604,385),(605,380),(603,360),(600,350),(594,342)],
    over=[(552,462),(655,455),(660,460),(716,640),(662,648),(630,500),(626,474),(612,474),(616,580),(570,580),(566,594),(552,594)]),
  front=dict(x=(60,360),mid=210,hip=455,hem=600,foot=684,hipx=(180,241),head=[(90,20),(335,20),(335,388),(270,388),(266,312),(252,306),(250,284),(240,262),(225,269),(196,269),(180,262),(170,284),(168,306),(154,312),(154,388),(90,388)],neck=(210,268),
    arms=[[(60,376),(158,376),(158,392),(146,420),(139,452),(138,482),(122,500),(122,560),(60,560)],[(360,376),(262,376),(262,392),(274,420),(281,452),(282,482),(298,500),(298,560),(360,560)]],sho=((148,345),(272,345))),
  back=dict(x=(860,1155),mid=1008,hip=455,hem=642,foot=684,hipx=(978,1037),head=[(890,20),(1130,20),(1130,300),(1092,300),(1092,456),(926,456),(926,300),(890,300)],neck=(1008,282),
    arms=[[(860,366),(928,366),(944,400),(938,440),(934,484),(918,500),(918,560),(860,560)],[(1156,366),(1088,366),(1072,400),(1078,440),(1082,484),(1098,500),(1098,560),(1156,560)]],sho=((940,335),(1076,335)))); CL['src']='pp/claire.png'
JE=like(IA,'jel','jel',snap=SNAP,under=UI(414,436,507),palm=(((877,483,922,531),1,'glove'),((1089,483,1134,531),-1,'glove'),((82,480,126,530),1,'plug2'),((290,480,336,530),-1,'plug2')),dark=60,colors=235)      # 顏色留幾個空位給 black()
KA=[(60,272),(117,276),(122,300),(126,345),(132,372),(138,420),(133,470),(133,560),(60,560)]; KH=[(90,20),(335,20),(335,262),(301,290),(301,330),(292,410),(263,410),(263,300),(250,268),(232,273),(222,278),(200,278),(190,273),(172,268),(157,300),(157,410),(128,410),(119,330),(119,290),(90,262)]      # 克里斯：長髮和手臂的範圍
MILP=dict(snap=SNAP,under=UI(413,440,506),palm=(((875,483,922,530),1,('two',.60)),((1090,483,1135,530),-1,('two',.60)),((80,480,126,530),1,'plug2'),((290,480,336,530),-1,'plug2'))); MI,DE=like(IA,'mil','mil_9101',**MILP),like(AL,'des','des_7101',ht=LONG,snap=CALM,silver=1,mane=1,lap=1,under=UD,palm=(((878,504,926,551),1,'armor'),((1095,504,1142,551),-1,'armor'),((80,500,126,552),1,'plug2'),((290,500,336,552),-1,'plug2'))); BK,KR=like(AL,'bk','bk_9121',holes=500,lift=8,floor=600,snap=CALM,under=UB,palm=(((877,503,925,553),1,('two',.42)),((1090,503,1138,553),-1,('two',.42)))),like(AL,'kris','kris_9131',snap=CALM,lap=1,lift=6,under=UK,palm=(((879,504,925,555),1,('two',.34)),((1090,504,1137,555),-1,('two',.34))),ht=LONG,dark=84,cloak=((178,34,46),(120,22,34),(222,196,190)),trim=[[(641,450),(662,452),(700,590),(660,590),(633,529)]],
  front={**AL['front'],**scale(dict(head=KH,arms=[KA,mr(KA,211)]))},
  back={**AL['back'],**scale(dict(head=[(890,20),(1125,20),(1125,262),(1104,300),(1104,412),(1093,438),(1082,416),(1073,402),(1060,418),(1046,396),(1031,418),(1017,398),(1004,419),(990,397),(976,418),(961,397),(946,404),(936,416),(926,438),(913,412),(913,300),(890,262)],arms=[[(850,272),(912,276),(912,560),(850,560)],[(1166,272),(1105,276),(1105,560),(1166,560)]]))})      # cloak：披風（外面、裡面、滾邊）；trim：側面那片衣角切掉，改由披風蓋住；長髮整片算頭髮，跟著頭動、蓋在披風上面      # dark：頭髮很暗，補背後的時候也要算進去
M2,M3=like(IA,'mil2','mil2',**MILP),like(IA,'mil3','mil3',**MILP)
for P_,n_ in ((JI,4),(IA,3),(MI,3),(M2,3),(M3,3)): P_['nape']=n_   # 正面的脖子縮短幾點（Kenny 2027-01-02）；放在 like() 之後，借骨架的人不會跟著變
PEOPLE=dict(doulun=DU,patia=PA,jis=JI,ian=IA,alus=AL,knight=KN,mil=MI,mil2=M2,mil3=M3,des=DE,bk=BK,kris=KR,claire=CL,jel=JE)
def shell(im,i):                                          # 粉紅的陰影收成骨頭色
    a=np.asarray(im).astype(float).copy(); l=a[...,:3].mean(2,keepdims=True); k=(l[...,0]>95); a[k,:3]=(a[...,:3]*.45+l*np.array([1.06,.99,.90])*.55)[k]; d=(l[...,0]<=95)&~((np.arange(a.shape[1])[None]>66)&(np.arange(a.shape[0])[:,None]>24)&bool(i)); a[d,:3]=(a[...,:3]*.25+l*np.array([1.15,.92,.95])*.75)[d]; o=Image.fromarray(a.clip(0,255).astype('uint8'))
    if i:                                                 # 嘴裡那隻眼睛縮圖後糊成一塊，重新點上
        d=ImageDraw.Draw(o); d.ellipse((79,42,91,54),fill=(40,16,44,255)); d.ellipse((80,43,90,53),fill=(196,96,26,255)); d.ellipse((80,43,89,51),fill=(244,142,36,255)); d.rectangle((84,44,86,52),fill=(30,10,20,255)); d.rectangle((82,45,83,46),fill=(255,236,170,255))
    return o
if __name__=='__main__':
    want=sys.argv[1:]
    for n,P in PEOPLE.items():
        if not want or n in want: build(P)
