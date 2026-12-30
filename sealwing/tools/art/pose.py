# 地圖小人的站姿草稿：用底圖拆出來的部位擺姿勢（抱胸、叉腰…），排成三面圖，再交給 pose_job.py 用本機繪圖模型畫自然
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/pose.py [名字…]  → ai-draw/sw/st/rough_名字S.png
import sys; sys.path.insert(0,'tools/art')
import actors as A
from actors import *
def rough_front(P,a,m,key_,arms,legs=((0,0),(0,0)),tilt=0,head=0):
    sh=a.shape; p=P[key_]; X=m&rect(sh,p['x'][0],0,p['x'][1],sh[0]); cx0=p['mid']; hy=p['hip']; foot=p['foot']; Z=np.zeros(sh[:2],bool)
    sw=X&poly(sh,p['sword']) if 'sword' in p else Z.copy(); ar=[X&~sw&poly(sh,q) for q in p['arms']]; hd=X&poly(sh,p['head'])&~ar[0]&~ar[1]; over=X&poly(sh,p['over'])&~hd if 'over' in p else Z.copy()
    for q in ar: q&=~over
    body=X&~hd&~ar[0]&~ar[1]; f=a
    if 'sword' in p: sil=poly(sh,p['sil']); hole=sw&sil; f=fill(a,hole,body&~sw); body=(body&~sw)|hole
    tor,l0,fl=split(body,f,hy,p.get('hem',hy+14)); l0=l0 if 'hem' in p else body&rect(sh,0,hy-14,sh[1],sh[0]); lg=[l0&rect(sh,0,0,cx0,sh[0]),l0&rect(sh,cx0,0,sh[1],sh[0])]
    Ls,hs=P['leg'],P['head']; H=(foot-hy)*Ls; cx=CW/2; fx=P.get('fx',1); ap=P.get('apart',-5); hY=GY-H; cv=Image.new('RGBA',(CW,CH)); T=lambda x,y:(cx+(x-cx0)*fx,hY+(y-hy)); B=M(*p['neck'],tilt,fx,1,*T(*p['neck'])); at=lambda x,y:(B@np.array([x,y,1]))[:2]
    def arm(i):
        r1,s1,r2,s2,_=arms[i]; e=-1 if i==0 else 1; x,y=p['sho'][i]; q=ar[i]; bot=np.where(q.any(1))[0][-1]; ey=round(y+(bot-y)*.5); ex=np.where(q[ey])[0].mean(); up,lo=cut(layer(a,q),ey,12); X_,Y_=at(x,y)
        m1=M(x,y,-e*r1,fx,s1,X_,Y_); k=m1@np.array([ex,ey,1]); put(cv,up,m1); put(cv,lo,M(ex,ey,e*r2,fx,s2,k[0],k[1]))
    for i in (0,1):
        if arms[i][4]<0: arm(i)
    for i in (0,1): r_,dx=legs[i]; put(cv,layer(fl,lg[i]),M(p['hipx'][i],hy,r_,fx*P.get('legw',1),Ls,T(p['hipx'][i]-(ap if i==0 else -ap),hy)[0]+dx,hY))
    put(cv,layer(f,tor),B)
    if 'sword' in p: put(cv,layer(a,sw),M(*p['swp'],0,P['blade'],P['blade'],*at(*p['swp'])))
    for i in sorted((0,1),key=lambda i:arms[i][4]):
        if arms[i][4]>=0: arm(i)
    put(cv,layer(a,over),B); put(cv,layer(a,hd),M(*p['neck'],head,hs*P.get('hx',1),hs,*T(p['neck'][0],p['neck'][1]+P.get('sink',0)))); return cv
# 手：（上臂往外張幾度、上臂長度倍率、前臂往內彎幾度、前臂長度倍率、疊在第幾層：負＝身體後面）
FOLD=((-6,.98,0,.02,1),(-6,.98,0,.02,1)); FOLDB=((-1,.98,0,.02,1),(-1,.98,0,.02,1)); DOWN=(4,.97,2,.97,1); HIP=(34,.86,62,.80,1); HIPB=(34,.86,60,.7,-1); BELT=(30,.88,58,.86,1); BELTB=(30,.88,56,.7,-1)
POSE=dict(doulun=(FOLD,FOLDB,((2,0),(-2,0)),0,((2,0),(2,0))),patia=((DOWN,HIP),(HIPB,DOWN),((-2,0),(-5,4)),1,((-34,82),(4,4))),jis=((DOWN,BELT),(BELTB,DOWN),((2,0),(-2,0)),0,((-30,80),(4,6))),ian=((BELT,BELT),(BELTB,BELTB),((2,0),(-2,0)),0,((-30,80),(-24,80))))
SKN,SHD,LTH,LSH,INK=(251,200,164),(214,146,112),(186,134,62),(128,84,40),(40,28,34)
def limb(d,p,q,w0,w1,a,b):                                # 一截手：p→q，粗細 w0→w1，下半邊是陰影色
    (x0,y0),(x1,y1)=p,q; L=math.hypot(x1-x0,y1-y0); nx,ny=-(y1-y0)/L,(x1-x0)/L; ny_=1 if ny>0 else -1; nx,ny=nx*ny_,ny*ny_
    for g,c in ((3,INK),(0,a)):
        d.polygon([(x0+nx*(w0+g),y0+ny*(w0+g)),(x1+nx*(w1+g),y1+ny*(w1+g)),(x1-nx*(w1+g),y1-ny*(w1+g)),(x0-nx*(w0+g),y0-ny*(w0+g))],fill=c); d.ellipse((x0-w0-g,y0-w0-g,x0+w0+g,y0+w0+g),fill=c); d.ellipse((x1-w1-g,y1-w1-g,x1+w1+g,y1+w1+g),fill=c)
    d.polygon([(x0+nx*w0,y0+ny*w0),(x1+nx*w1,y1+ny*w1),(x1+nx*w1*.35,y1+ny*w1*.35),(x0+nx*w0*.35,y0+ny*w0*.35)],fill=b)
def fold(o):                                              # 多倫抱胸：前臂直接畫，一隻壓在另一隻上面，手搭在對側的上臂
    d=ImageDraw.Draw(o); mid=lambda p,q,t:(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
    def fore(p,q,hand):
        limb(d,p,mid(p,q,.42),19,16,SKN,SHD); limb(d,mid(p,q,.40),mid(p,q,.86),18,16,LTH,LSH)
        if hand: limb(d,mid(p,q,.90),q,13,12,SKN,SHD); [d.line([mid(p,q,.95+k*.035)[0]+2,mid(p,q,.95)[1]-9+k*7,q[0]+11,q[1]-7+k*7],fill=INK,width=2) for k in range(3)]
    for q in ((80,400,100,425),(320,400,342,425),(860,396,930,425),(1088,396,1150,425)): d.rectangle(q,fill=(200,60,140))
    fore((303,397),(150,384),False); fore((117,396),(290,352),True)
    fore((566,392),(556,350),False); fore((622,396),(548,366),False); limb(d,(604,350),(612,356),11,11,SKN,SHD)
    for x in (899,1117): limb(d,(x,392),(x,398),17,16,SKN,SHD)
CUT=A.cut
if __name__=='__main__':
    for n,P in PEOPLE.items():
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        A.cut=(lambda ly,y,o=10:(CUT(ly,y,o)[0],Image.new('RGBA',ly.size)) if o==12 else CUT(ly,y,o)) if n=='doulun' else CUT     # 多倫的前臂用畫的
        a,m=load(P); fa,ba,lg,tl,sa=POSE[n]; f=rough_front(P,a,m,'front',fa,lg,tl); b=rough_front(P,a,m,'back',ba,((-lg[1][0],0),(-lg[0][0],0)),-tl); A.KEYS['stand']=[((3,3,0),(-4,2,0),*sa,0,0)]; s=side(P,a,m)(('stand',0),False)
        o=Image.new('RGB',(1216,704),(200,60,140))
        for cv,x in ((f,210),(s,608),(b,1006)): c=cv.crop((60,150,516,860)).resize((437,680),Image.LANCZOS); o.paste(c,(x-218,14),c)
        if n=='doulun': fold(o)
        o.save(SRC+f'st/rough_{n}S.png'); print(n)
