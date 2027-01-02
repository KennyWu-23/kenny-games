# 劇情姿勢和人物重畫：用三面圖拆出來的部位，照指定的關節位置擺成草稿（倒地側躺、坐起來），再交給本機繪圖模型畫細
# 用法（都在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：
#   python tools/art/redo.py rough [名字…]            → 草稿 ai-draw/sw/rd/rough_名字.png
#   python tools/art/redo.py draw 名字… 強度… 種子…     （逗號分開）→ ai-draw/sw/rd/名字_種子_強度.png，一次只畫一張
#   python tools/art/redo.py slash                    → game/assets/alus_slash.png（背對鏡頭的一劍，24 格，直接用拆件補滿，不經過繪圖模型）；tone → 迪斯伯特的三面圖調色；倒地的圖由 down.py、poses.py 收進圖集，皇宮的由 court.py
import os, sys, math, subprocess, time; sys.path.insert(0,'tools/art')
import numpy as np
from PIL import Image, ImageDraw
D='C:/Users/user/ai-draw/sw/rd/'; BG=(184,60,124); W,H=1216,704; INK=(38,32,46)
def pieces(P,key_):                                       # 正面或背面圖拆成：頭、身體、大腿×2、小腿×2、腳×2、上臂×2、前臂×2、手×2，連關節位置（底圖座標）
    import actors as A; a,m=A.load(P); s=A.SC; sh=m.shape; p=P[key_]; X=m&A.rect(sh,p['x'][0],0,p['x'][1],sh[0]); hy,ft,cx=p['hip'],p['foot'],p['mid']; sd=P['side']
    sw=X&A.poly(sh,p['sword']) if 'sword' in p else np.zeros(sh[:2],bool); ar=[X&~sw&A.poly(sh,q) for q in p['arms']]; hd=X&A.poly(sh,p['head'])&~ar[0]&~ar[1]
    body=X&~hd&~ar[0]&~ar[1]; f=a
    if 'sword' in p: hole=sw&A.poly(sh,p['sil']); f=A.fill(a,hole,body&~sw); body=(body&~sw)|hole
    tor,l0,fl=A.split(body,f,hy,p.get('hem',hy+14)); l0=l0 if 'hem' in p else body&A.rect(sh,0,round(hy-14*s),sh[1],sh[0]); kn=round(hy+(ft-hy)*(sd['knee'][1]-sd['hip'][1])/(sd['foot']-sd['hip'][1])); an=ft-34*s; wr=sd['hand']
    mid=lambda l,y:np.array([np.where(np.asarray(l)[round(y),:,3]>0)[0].mean(),y]); o=dict(head=A.layer(a,hd),tor=A.neckup(A.layer(f,tor),p['neck']),neck=np.array(p['neck'],float),hip=np.array([cx,hy],float),leg=[],arm=[])
    for i in (0,1):
        l=A.layer(fl,l0&A.rect(sh,(0,cx)[i],0,(cx,sh[1])[i],sh[0])); th,lo=A.joint(l,kn); sh_,fo=A.cut(lo,round(an),7); o['leg'].append((th,sh_,fo,np.array([p['hipx'][i],hy],float),mid(l,kn),mid(l,an-6)))
        l=A.layer(a,ar[i]); x,y=p['sho'][i]; bot=np.where(ar[i].any(1))[0][-1]; el=round(y+(bot-y)*.47); up,lo=A.joint(l,el); fa,hn=A.cut(lo,round(wr),6); o['arm'].append((up,fa,hn,np.array([x,y],float),mid(l,el),mid(l,wr)))
    return o
def figure(cv,o,at,hip,lean=0,head=0,torso=1,arms=((),()),legs=((),()),order='LTAH',dim=(1,1),sword=None):
    # at：(中心 x, y, 整個人轉幾度)。hip：腰在自己座標的哪裡；lean：上身轉幾度；arms／legs：每邊（手肘、手腕、手掌朝哪）、（膝蓋、腳踝、腳尖朝哪），都是以腰為原點、頭朝上的座標（底圖像素）
    import actors as A; s=A.SC; cx,cy,rot=at; c,n=math.cos(math.radians(rot)),math.sin(math.radians(rot)); G=lambda q:np.array([cx+(q[0]*c-q[1]*n)*s,cy+(q[0]*n+q[1]*c)*s]); O=np.array(hip,float)
    c2,n2=math.cos(math.radians(lean)),math.sin(math.radians(lean)); T=lambda p:G(O+np.array([((p-o['hip'])/s)[0]*c2-((p-o['hip'])/s)[1]*torso*n2,((p-o['hip'])/s)[0]*n2+((p-o['hip'])/s)[1]*torso*c2]))
    d2=lambda a:np.array([math.cos(math.radians(a)),math.sin(math.radians(a))])
    def leg(i):
        if not legs[i]: return
        th,sn,fo,hp,kp,ap=o['leg'][i]; k,e,t=legs[i]; K,E=G(O+np.array(k)),G(O+np.array(e)); A.bone(cv,fo,ap,ap+[0,34*s],E,E+(G(d2(t))-G((0,0)))*34,1,dim[1]); A.bone(cv,sn,kp,ap,K,E,1,dim[1]); A.bone(cv,th,hp,kp,T(hp),K,1,dim[1])
    def arm(i):
        if not arms[i]: return
        up,fa,hn,sp,ep,wp=o['arm'][i]; e,h,t=arms[i]; E,Hh=G(O+np.array(e)),G(O+np.array(h)); A.bone(cv,hn,wp,wp+[0,40*s],Hh,Hh+(G(d2(t))-G((0,0)))*38,1,dim[0]); A.bone(cv,fa,ep,wp,E,Hh,1,dim[0]); A.bone(cv,up,sp,ep,T(sp),E,1,dim[0])
    for z in order:
        if z=='L': leg(0); leg(1)
        if z=='l': leg(0)
        if z=='m': leg(1)
        if z=='T': A.put(cv,o['tor'],A.M(*o['hip'],rot+lean,1,torso,*T(o['hip'])))
        if z=='A': arm(0); arm(1)
        if z=='a': arm(0)
        if z=='b': arm(1)
        if z=='H': A.put(cv,o['head'],A.M(*o['neck'],rot+lean+head,1,1,*T(o['neck'])))
        if z=='S': blade(cv,G(O+np.array(sword[0])),sword[1]+0,sword[2])
def blade(cv,hand,deg,L=210):
    c,s=math.cos(math.radians(deg)),-math.sin(math.radians(deg)); X,Y=hand; q=lambda u,v:(X+c*u-s*v,Y+s*u+c*v); d=ImageDraw.Draw(cv); d.line([q(-34,0),q(18,0)],fill=INK,width=20); d.line([q(-32,0),q(18,0)],fill=(112,66,38),width=12); d.ellipse([q(-36,0)[0]-9,q(-36,0)[1]-9,q(-36,0)[0]+9,q(-36,0)[1]+9],fill=(230,190,92),outline=INK,width=3)
    b=[q(20,-10),q(L-26,-9),q(L,0),q(L-26,9),q(20,10)]; d.polygon(b,fill=(222,230,244)); d.polygon([q(20,0),q(L,0),q(L-26,9),q(20,10)],fill=(150,164,192)); d.line(b+[b[0]],fill=INK,width=5,joint='curve'); g=[q(12,-30),q(23,-30),q(23,30),q(12,30)]; d.polygon(g,fill=(236,196,98)); d.line(g+[g[0]],fill=INK,width=5,joint='curve')
def page():                                              # 大張透明畫布（actors 的貼圖函式用 CW、CH 當畫布大小）
    import actors as A; A.CW,A.CH=W,H; return Image.new('RGBA',(W,H))
def out(cv,n): o=Image.new('RGB',(W,H),BG); o.paste(cv,(0,0),cv); os.makedirs(D,exist_ok=True); o.save(D+f'rough_{n}.png'); print('rough',n)
# 側躺：人先照頭朝上擺好，再整個往左轉 90 度（自己的左邊＝畫面下方）。膝蓋往前彎、一隻手伸出去、一隻手落在胸前
SIDE=dict(lean=-6,head=-10,legs=(((-62,92),(-22,176),100),((-8,112),(38,196),78)),arms=(((-104,-196),(-150,-262),-110),((6,-120),(-72,-104),170)),order='amlTbH')
BACK=dict(lean=5,head=12,legs=(((-46,104),(-34,204),96),((66,84),(34,186),84)),arms=(((-100,-90),(-124,-168),-100),((104,-96),(150,-30),60)),order='LATH')       # 趴著：看到背，一腳彎起來，手肘張開
def lying(n,P,key_='front',pose=None,y=400,flip=False):
    cv=page(); figure(cv,pieces(P,key_),(700,y,-90),(0,0),**(pose or SIDE)); out(cv.transpose(Image.FLIP_LEFT_RIGHT) if flip else cv,n)
def rough(names):
    import actors as A; R={}
    R['alusL']=lambda:lying('alusL',A.AL)
    def sit():
        sys.argv=['x','none']; import battle as B; B.HAND['alus']=(614,524); B.WEAPON['alus']=Image.new('RGBA',(8,8)); d=B.rig('alus',A.AL)
        c=d(lean=17,h=.27,feet=((-214,0),(-104,0)),near=(-52,8,None),far=(118,52,None),head=-26,top=False); c=c.crop(c.getbbox()); cv=page(); cv.paste(c,(608-c.width//2,690-c.height),c); out(cv,'alusU')
    R['alusU']=sit
    R['ianL']=lambda:lying('ianL',A.IA,pose=dict(SIDE,head=-4,arms=(((-104,-190),(-120,-268),-100),((20,-112),(-50,-60),150)))); R['doulunL']=lambda:lying('doulunL',A.DU); R['patiaL']=lambda:lying('patiaL',A.PA); R['claireL']=lambda:lying('claireL',A.CL)
    R['jisB']=lambda:lying('jisB',A.JI,'back',dict(BACK,arms=(((-96,-226),(-60,-300),-60),((104,-96),(150,-30),60))))
    def robe(n,f,x0=60):                                        # 長袍的人：上半身和下襬各轉一點，像側躺時膝蓋彎著
        def g():
            from people import matte; a,m=matte(Image.open(PP+f+'.png').convert('RGB') if not f.startswith('rd') else Image.open(D+f[3:]+'.png').convert('RGB')); im=Image.fromarray(np.dstack([a,m*255]).astype('uint8')).crop((x0,30,x0+302,704)); cv=page(); piv=(150,400)
            for y0,y1,rot in ((380,674,76),(0,420,98)): q=np.asarray(im).copy(); q[:y0]=0; q[y1:]=0; A.put(cv,Image.fromarray(q),A.M(*piv,-rot,.92,.92,660,400))
            out(cv,n)
        return g
    PP='C:/Users/user/ai-draw/sw/pp/'; R['priestL']=robe('priestL','priest_9200'); R['knightL']=robe('knightL','../st/knightF'); R['knightB']=robe('knightB','../st/knightF',857); R['monkL']=robe('monkL','monk_9202'); R['abbotL']=robe('abbotL','rd/abbot_7601_.72'); R['beggL']=robe('beggL','begg2_base',68); R['hyumiL']=robe('hyumiL','hyumi_9232'); R['obenL']=robe('obenL','oben_9247')
    def obenS():                                          # 奧本夏瑪：往前跨一步、舉劍。身體用側面圖，手和劍用畫的
        from people import matte; a,m=matte(Image.open(PP+'oben_9247.png').convert('RGB')); im=Image.fromarray(np.dstack([a,m*255]).astype('uint8')).crop((500,30,740,704)); cv=page(); A.put(cv,im,A.M(120,640,0,1,1,640,690)); d=ImageDraw.Draw(cv); d.polygon([(352,10),(366,8),(470,262),(452,270)],fill=(226,232,244),outline=INK,width=4); d.line([(430,278),(492,250)],fill=(206,166,72),width=12); d.polygon([(640,236),(668,262),(560,330),(530,306)],fill=(240,236,230),outline=INK,width=4); d.polygon([(532,300),(562,330),(486,290),(470,262)],fill=(180,186,200),outline=INK,width=4); d.ellipse((448,246,492,288),fill=(240,240,244),outline=INK,width=4); out(cv,'obenS')
    R['obenS']=obenS
    def shelter():                                        # 多倫護住蹲著的派蒂亞
        sys.argv=['x','none']; import battle as B; B.WEAPON={k:Image.new('RGBA',(8,8)) for k in B.WEAPON}; d,p=B.rig('doulun',B.DU),B.rig('patia',B.PA); sh=lambda c:c.crop(c.getbbox())
        a=sh(d(lean=-30,h=.60,feet=((-120,0),(190,0)),near=(66,34,None),far=(52,30,None),head=6)); c=sh(p(lean=-36,h=.40,feet=((-90,0),(120,0)),near=(70,92,None),far=(60,96,None),head=-6)); cv=page(); cv.paste(c,(300,670-c.height),c); cv.paste(a,(418,670-a.height),a); out(cv,'shelter')
    R['shelter']=shelter
    def sitD():                                           # 多倫坐在地上，兩手擱在膝蓋上
        sys.argv=['x','none']; import battle as B; B.WEAPON={k:Image.new('RGBA',(8,8)) for k in B.WEAPON}; c=B.rig('doulun',B.DU)(lean=-14,h=.30,feet=((-168,0),(-120,0)),near=(48,26,None),far=(60,20,None),head=-10); c=c.crop(c.getbbox()); cv=page(); cv.paste(c,(608-c.width//2,670-c.height),c); out(cv,'doulunS')
    R['doulunS']=sitD
    def kneelA():                                         # 院長跪在地上撐著：上半身用新的側面圖，下襬用畫的
        from people import matte; a,m=matte(Image.open(D+'abbot_7601_.72.png')); im=Image.fromarray(np.dstack([a,m*255]).astype('uint8')).crop((480,60,770,704)); q=np.asarray(im).copy(); q[372:]=0; cv=page(); d=ImageDraw.Draw(cv); d.polygon([(560,520),(690,510),(800,610),(850,670),(520,670),(530,590)],fill=(232,224,210),outline=INK,width=4); A.put(cv,Image.fromarray(q),A.M(140,360,-14,1,1,610,545)); d.polygon([(560,470),(600,480),(570,640),(530,640)],fill=(236,228,214),outline=INK,width=4); d.ellipse((520,630,566,664),fill=(238,200,172),outline=INK,width=3); out(cv,'abbotK')
    R['abbotK']=kneelA
    def des():                                            # 迪斯伯特：長髮、盔甲跟克里斯同一個體型，拿那張三面圖換成頭像的顏色（金髮、白甲、藍領、藍衣）
        a=np.asarray(Image.open('C:/Users/user/ai-draw/sw/pp/kris_9131.png').convert('RGB')).astype(float); r,g,b=[a[...,i] for i in range(3)]; bg=(r-g>50)&(b-g>14)&(r>120); l=a.mean(2); y=np.arange(H)[:,None]*np.ones((1,W)); o=a.copy()
        skin=(r>190)&(g>130)&(b>100)&(r-b>18); red=~bg&(r-g>50)&(r-b>30)&~skin; x=np.arange(W)[None]*np.ones((H,1)); arm=(((np.abs(x-211)>82)|((np.abs(x-211)<44)&(y>262)))&(x<400)|(x>400)&(x<800)&(x<632)&~((x>588)&(x<626)&(y<322))|(x>800)&(np.abs(x-1008)>92))&(y>244); hair=~bg&~skin&~red&(b-g>6)&(b>r)&(y<440)&~arm; z=~(bg|skin|red|hair)
        for m,c,k in ((hair,(255,214,96),2.6),(red,(70,92,160),1.5),(z,(236,230,214),2.1)): v=np.clip((l+26)/255*k,.18,1.1)[...,None]; o=np.where(m[...,None],np.array(c)*v,o)
        os.makedirs(D,exist_ok=True); Image.fromarray(o.clip(0,255).astype('uint8')).save(D+'rough_des.png'); print('rough des')
    R['des']=des
    PP='C:/Users/user/ai-draw/sw/pp/'
    def src(f): a=np.asarray(Image.open(f).convert('RGB')).astype(float); r,g,b=[a[...,i] for i in range(3)]; return a,r,g,b,a.mean(2),np.arange(H)[:,None]*np.ones((1,W)),np.arange(W)[None]*np.ones((H,1))
    def keep(a,n): os.makedirs(D,exist_ok=True); im=Image.fromarray(a.clip(0,255).astype('uint8')) if not isinstance(a,Image.Image) else a; im.save(D+f'rough_{n}.png'); print('rough',n)
    from court import sh,el,GO,GD
    def oden():                                           # 兜帽長袍（法師那張）染成紅色，補金額飾、金領、白色聖帶、手杖
        a,r,g,b,l,y,x=src(PP+'mage_9206.png'); robe=(b>r+4)&(b>g)&(l<150)&~((r-g>40)); trim=robe&(r>g+22); o=a.copy(); v=(l/70).clip(.35,1.5)[...,None]; o=np.where(robe[...,None],np.array((158,34,42))*v,o); o=np.where((trim&(l>60))[...,None],np.array((226,180,78))*(l/90).clip(.6,1.1)[...,None],o); im=Image.fromarray(o.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im)
        d.rounded_rectangle((186,84,246,108),5,fill=GO,outline=INK,width=3); [d.rectangle((192+i*13,90,199+i*13,101),outline=GD,width=2) for i in range(4)]; d.polygon([(562,92),(580,88),(580,112),(563,114)],fill=GO,outline=INK); sh(d,[(170,190),(216,214),(262,190),(258,214),(216,240),(174,214)],GO,3); sh(d,[(206,154),(226,154),(216,178)],(60,50,54),2)
        sh(d,[(196,236),(236,236),(244,664),(188,664)],(240,236,230),3); [d.line([(q,238),(q+(-8 if q<216 else 8),660)],fill=GO,width=9) for q in (194,238)]; d.line([(946,210),(980,246),(1008,300),(1036,246),(1070,210)],fill=GO,width=9,joint='curve')
        for X,Y in ((322,470),(520,462),(1124,470)): d.line([(X,688),(X,96)],fill=INK,width=16); d.line([(X,686),(X,98)],fill=GO,width=9); d.arc((X-4,40,X+48,108),150,420,fill=INK,width=17); d.arc((X-2,42,X+46,106),150,420,fill=GO,width=10); el(d,X-12,108,X+12,132,GO,3)
        sh(d,[(300,430),(334,440),(330,480),(296,476)],(226,186,160),3); sh(d,[(506,440),(600,440),(600,480),(506,478)],(158,34,42),3); sh(d,[(504,442),(536,442),(536,476),(504,476)],(226,186,160),3); keep(im,'oden')
    R['oden']=oden
    def abbot():                                          # 長白髮垂到背後、鼠尾草綠的披肩
        im=Image.open(PP+'abbot_9203.png').convert('RGB'); d=ImageDraw.Draw(im); G,GDK,HW=(126,152,120),(92,118,92),(236,236,242); BX=im.crop((150,120,270,312)); 
        sh(d,[(150,262),(270,262),(308,330),(316,420),(262,436),(232,300),(192,300),(160,436),(106,420),(114,330)],G); [d.line([p,q],fill=GO,width=8) for p,q in (((192,300),(160,434)),((232,300),(262,434)))]
        k=Image.open(PP+'abbot_9203.png').convert('RGB'); m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon([(140,90),(282,90),(282,250),(250,262),(236,318),(190,318),(172,262),(140,250)],fill=255); im.paste(k,(0,0),m)
        for s in (-1,1): sh(d,[(211+s*52,170),(211+s*74,180),(211+s*84,300),(211+s*66,352),(211+s*54,280)],HW,3)
        sh(d,[(560,268),(640,262),(664,330),(676,430),(560,436),(556,330)],G); m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon([(520,90),(700,90),(700,250),(640,264),(590,264),(586,330),(530,330)],fill=255); im.paste(k,(0,0),m); sh(d,[(606,200),(684,190),(704,300),(696,410),(650,424),(630,330)],HW,3); d.line([(556,430),(676,426)],fill=GO,width=8)
        sh(d,[(950,262),(1066,262),(1108,340),(1120,440),(896,440),(908,340)],G); d.line([(898,434),(1118,434)],fill=GO,width=8); sh(d,[(944,180),(1078,180),(1086,320),(1068,410),(1008,430),(950,410),(930,320)],HW,3); [d.line([(1008+q,200),(1008+q*1.15,410)],fill=(196,196,210),width=5) for q in (-46,-22,4,30,52)]; keep(im,'abbot')
    R['abbot']=abbot
    def rio():                                            # 修士那張：白髮、淡紫灰長袍、金領
        a,r,g,b,l,y,x=src(PP+'monk_9202.png'); bg=(r-g>50)&(b-g>14); hair=~bg&(r-b>26)&(l<190)&(y<250)&~((r>205)&(l>140)); robe=~bg&(y>250)&(np.abs(r-b)<60)&(l>60)&~((r-b>34)&(r>190)); o=a.copy(); o=np.where(hair[...,None],np.array((236,236,244))*((l+70)/190).clip(.5,1.05)[...,None],o); o=np.where(robe[...,None],np.array((206,198,220))*(l/215).clip(.4,1.15)[...,None],o); im=Image.fromarray(o.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im)
        for c in (211,612,1008): d.rounded_rectangle((c-44,254,c+44,280),12,fill=GO,outline=INK,width=3)
        keep(im,'rio')
    R['rio']=rio
    def claire():                                         # 上一版縮頭，高領換成淡紫色
        import actors as A; a,r,g,b,l,y,x=src('C:/Users/user/ai-draw/sw/st/claire_5801_.72.png'); m=np.ones((H,W),bool)
        for c,x0,x1 in ((357,270,440),(858,770,944)):
            q=a.copy(); hd=(slice(80,310),slice(x0,x1)); z,_=A.smallhead(a,m,c,292,.80,90,x0,x1); q[60:400,x0:x1]=z[60:400,x0:x1]; a=q
        im=Image.fromarray(a.astype('uint8')); d=ImageDraw.Draw(im)
        for c in (357,858): sh(d,[(c-26,296),(c+26,296),(c+44,330),(c-44,330)],(206,194,224),3)
        keep(im,'claire')
    R['claire']=claire
    for n in names or R: R[n]()
PX="Pixel art style. High quality hand-pixelled JRPG character sprite reference sheet: "; TAIL=" Clean refined shading with smooth folds in the cloth, deep shadows and bright highlights, delicate hair strands, thin dark outlines, light from upper left. Plain flat solid magenta background, no shadow, no text, no border."
V3="the same adult character drawn three times in a row at the same size, full body from head to feet. Left: front view. Middle: side view facing left. Right: back view."; P3=" Stylised three-and-a-half-heads-tall proportions, clearly a mature adult face with narrow eyes, straight nose and defined jaw."
AL="a slim athletic adult man aged twenty-four, holy knight, glossy short straight black hair with dark teal highlights, high dark teal cloth collar, polished silver steel breastplate, layered silver steel pauldrons on both shoulders, steel elbow guards, crimson red tunic ending at the hips with a thin white trim along the hem, brown leather belt with a square gold buckle, plain long white sleeves, white gloves, plain white trousers, tall white leather boots"
import down as N, poses as Q
SIDEW=PX+"one single unconscious adult lying on the side on the ground, seen slightly from above, head at the left, face towards the viewer with closed eyes, body relaxed and limp, knees softly bent, one arm stretched out on the ground, the other arm fallen loosely across the chest, feet at the right. Natural relaxed anatomy."+P3+" Character: "; PRONE=PX+"one single unconscious adult lying face down on the ground, seen slightly from above, head at the left turned to the side, back visible, one knee bent, both arms fallen loosely with bent elbows, feet at the right. Natural relaxed anatomy."+P3+" Character: "; NOW=". No weapons, no blood, no wounds."+TAIL
OB='a proud tall knight grand commander in his fifties, long wavy golden blond hair, full golden moustache and short golden beard, silver steel pauldrons and bracers, long plain white surcoat with a thin gold border and a golden belt, golden greaves and boots'
TEXT=dict(
hyumiL=PX+'one single unconscious twelve-year-old boy lying on his side on the ground, seen slightly from above, head at the left, face towards the viewer with gently closed eyes, peaceful, body relaxed, knees softly bent, one arm resting on the ground in front of him, feet at the right. Super-deformed small child body. Character: a twelve-year-old boy king, short golden blond hair with thick bangs, dark teal shoulder cape with gold trim, crimson red formal coat with gold trim, teal trousers, golden boots'+NOW,
obenL=SIDEW+OB+'. The long white surcoat covers the bent legs'+NOW,
obenS=PX+'one single adult knight seen from the side facing left, taking a determined step forward, one arm raised forward and up holding a slender long straight white sword that points up, angry desperate shouting face.'+P3+' Character: '+OB+'. Exactly one sword, two arms, two legs.'+TAIL,
knightL=SIDEW+N.LOOK['knight']+NOW, knightB=PRONE+N.LOOK['knight']+". The long cape covers the back with the crimson emblem visible"+NOW, jisB=PRONE+N.LOOK['jis']+NOW, ianL=SIDEW+N.LOOK['ian']+NOW, doulunL=SIDEW+Q.DU+NOW, patiaL=SIDEW+Q.PA+NOW, claireL=SIDEW+Q.CL+NOW, beggL=SIDEW+'a thin gaunt old wizard in his late sixties, clean-shaven with a bare pointed chin, no beard, no moustache, hollow cheeks, short messy white hair only on the forehead, white eyebrows, deep wrinkles, round smooth purple hood without a point pulled over his head, several folds of purple cloth around the neck, long deep violet purple robe with wide sleeves and a thin dark sash, the robe covers the bent legs and the feet, wrinkled sleeping face'+NOW,
priestL=SIDEW+Q.PR+". The long robe covers the bent legs and the feet"+NOW, monkL=SIDEW+Q.MO+". The long robe covers the bent legs and the feet"+NOW, abbotL=SIDEW+"an old abbot in his seventies, very long straight white hair spread on the ground, white bushy eyebrows and a long white beard, long cream white floor-length robe that covers the bent legs, sage green shoulder cape with a gold trim"+NOW,
doulunS=PX+"one single adult man sitting on the ground, seen from the side facing left, back slightly bent, knees raised, feet flat on the ground, both bare forearms resting loosely on top of the knees with the hands hanging down relaxed, head lowered, eyes closed, grim silent face. Natural anatomy, forearms with tan leather bracers and clearly visible hands."+P3+" Character: "+Q.DU+NOW,
abbotK=PX+"one single old man kneeling on both knees on the ground, seen from the side facing left, exhausted, upper body bent forward, head hanging, one straight arm supporting him with the palm on the ground, long robe spread behind him covering the legs and feet."+P3+" Character: an old abbot in his seventies, very long straight white hair falling down his back, white bushy eyebrows, long white beard, sage green shoulder cape reaching the elbows with a thin gold trim, long cream white floor-length robe"+NOW,
shelter=N.PX.replace('Super-deformed three-heads-tall proportions with a large head, but clearly mature adults','Stylised three-and-a-half-heads-tall proportions, clearly mature adults')+N.TEXT['shelter'].replace(N.PX,''),
alusL=PX+"one single unconscious adult knight lying on his side on the ground, seen slightly from above, head at the left resting on his outstretched arm, face towards the viewer with closed eyes, body relaxed and limp, knees softly bent, the other arm fallen loosely across the chest with the hand on the ground, feet at the right. Natural relaxed anatomy."+P3+" Character: "+AL+". No weapons, no blood."+TAIL,
alusU=PX+"one single adult knight sitting on the ground, waking up dazed, seen from the side facing left. He sits on his hips, one leg stretched out forward on the ground, the other knee raised, upper body leaning back a little, one arm straight behind him with the palm on the ground propping him up, the other hand pressed to his forehead, head bowed, eyes narrowed in pain. Natural anatomy, weight on the supporting arm."+P3+" Character: "+AL+". No weapons."+TAIL,
des=PX+V3+" Super-deformed three-heads-tall proportions with a large head, but clearly a mature adult face with narrow eyes, straight nose and defined jaw. Character: an aristocratic handsome adult man aged twenty-nine, captain, very long straight golden blond hair falling far past the shoulders down to the middle of his back, long strands in front of the shoulders, long bangs between the eyes, narrow cold blue-grey eyes, firm jaw, high royal blue cloth collar, polished ivory white steel breastplate, large rounded ivory white steel pauldrons with silver rivets, royal blue tunic ending at the hips with a white trim, brown leather belt with a silver buckle, white sleeves, white gloves, light grey trousers, ivory white steel greaves and boots. Pose: standing upright and relaxed, both arms hanging straight down at the sides and slightly away from the body, empty hands, feet slightly apart. No weapons."+TAIL,
oden=PX+V3+P3+" Character: a gaunt sly old bishop in his sixties, hollow cheeks, narrow cold eyes, wrinkles, small pointed dark goatee, wide crimson red hood over the head with a gold headband engraved with a geometric key pattern across the forehead, crimson red shoulder drape, thick gold crescent collar, long heavy crimson red robe with wide sleeves reaching the floor and hiding the feet, white and gold stole hanging down the front, gold embroidery forming a V on the back. No hat. He holds a tall slender golden crosier with a curled top upright beside him in one hand, fingers wrapped around the staff. In the back view the hood covers the whole head and no face is visible."+TAIL,
abbot=PX+V3+P3+" Character: a dignified warm-hearted old abbot in his seventies, very long straight white hair swept back and falling down to the middle of his back, white bushy eyebrows, moustache and long pointed white beard, wrinkled face, sage green shoulder cape reaching the elbows with a thin gold trim, long cream white floor-length robe that hides the feet, wooden pendant on a cord, hands hanging at the sides."+TAIL,
rio=PX+V3+P3+" Character: a gentle wise old man in his seventies, short neat white hair, wrinkled kind face, clean-shaven, thick polished gold collar ring around the neck, pale lavender-grey shoulder cape with a gold trim, long pale lavender-grey scholar robe that reaches the floor and hides the feet, thin gold chain belt, hands joined in front."+TAIL,
claire=PX+"the same adult woman drawn twice side by side at the same size, seen from the front, sitting upright on a tall dark wooden royal chair with a crimson cushion. Left: eyes open, looking straight ahead. Right: head bowed slightly, eyes closed, sorrowful."+P3+" Character: a dignified adult princess aged twenty-five, long straight pale golden blonde hair parted in the middle falling to the waist, slim mature oval face, narrow grey-green eyes with eyelids, slim nose, calm serious look, high pale lavender collar around the neck, elegant modest floor-length gown with a wide white ruffled collar around the shoulders trimmed with gold, white bodice, long white sleeves, pale sage green overskirt with gold trim over a white underskirt, hands folded on her lap. Modest, no crown."+TAIL)
def tone():                                              # 迪斯伯特：模型畫得偏暗，頭髮調成頭像的亮金色、盔甲調成象牙白 → pp/des_7101.png（actors.py、battle.py 讀這張）
    a=np.asarray(Image.open(D+'des_7101_.62.png').convert('RGB')).astype(float); r,g,b=[a[...,i] for i in range(3)]; bg=(r-g>40)&(b-g>8); hair=~bg&(r-b>58)&(g-b>34)&(np.arange(H)[:,None]<450); steel=~bg&~hair&(np.abs(r-b)<62)&(r>=b-4)&(np.arange(H)[:,None]>262); l=a.mean(2)
    o=np.where(hair[...,None],a*np.array([1.16,1.12,.92])+np.array([8,4,0]),a); v=(l/255)**.72; o=np.where(steel[...,None],np.stack([v*262,v*256,v*240],2),o); Image.fromarray(o.clip(0,255).astype('uint8')).save('C:/Users/user/ai-draw/sw/pp/des_7101.png')
def draw(names,sts,sds):
    os.chdir('C:/Users/user/ai-draw'); sys.path.insert(0,'.'); import cool
    for n in names.split(','):
        for st in sts.split(','):
            for sd in sds.split(','):
                f=f'sw/rd/{n}_{sd}_{st}.png'
                if os.path.exists(f): continue
                cool.wait(72,120); t=time.time(); r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',TEXT[n]+' <lora:pixel:0.4>','--cfg-scale','1.0','--steps','14','-W',str(W),'-H',str(H),'-i',f'sw/rd/rough_{n}.png','--strength',st,'--diffusion-fa','--offload-to-cpu','-s',sd,'-o',f],capture_output=True,text=True,errors='ignore')
                print(n,st,sd,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
SW,SN=176,24                                              # 背對鏡頭的一劍：一格多寬、幾格（0～3 蓄勢、4～9 舉起來、10～13 停在肩上、14～18 劈下、19～23 收勢）
# 每一列：第幾格｜身體左右、往下蹲、上身轉幾度、彎腰（上身壓成幾倍）、轉身｜右手肘 x y、右手 x y、劍尖 x y｜左手肘 x y｜左腳 x、離地、右腳 x。以站直時的腰為原點，底圖像素
# 劍用「手」和「劍尖」兩個點定位：劍尖走直線（正上方 → 往前 → 左下），中間劍朝著牆、看起來變短，才是劈下去；用角度補的話劍尖會繞一圈
SK=[(0,   4, 6, 2,1,   -3,  136,-66,  98,-120, 196,-318,  -106,-84,  -46, 0, 50),
    (3.5, 8,18, 4,.97, -8,  142,-46, 104,-100, 206,-292,  -112,-78,  -58, 0, 64),
    (6,   8, 8, 3,1,   -7,  142,-126, 90,-192, 178,-392,   -98,-124, -58, 0, 64),
    (7.6, 8, 2, 3,1.01,-5,  132,-214, 66,-272, 146,-476,   -98,-216, -57, 0, 64),
    (9.5, 6,-4, 2,1.02,-3,  112,-284, 40,-352, 112,-548,   -92,-276, -56, 0, 64),
    (13.5,8, 4, 4,1.02,-6,  116,-280, 48,-346, 138,-516,   -90,-272, -54, 0, 66),
    (15,  2, 2, 1,.99,  0,  104,-278, 24,-338,  50,-548,   -98,-270, -68,16, 72),
    (16,-6,14,-3,.94,  3,   72,-196, -8,-236, -44,-350,  -124,-196, -88,14, 82),
    (17,-12,36,-7,.89,  7,   26,-88, -78,-76,-134,-110,  -142,-84, -108, 2, 94),
    (18,-15,50,-9,.86,  9,    6,-40,-124, 26,-232, 178,  -136,-38, -112, 0, 98),
    (19.5,-15,55,-9,.85,9,    4,-34,-124, 38,-226, 196,  -136,-30, -112, 0, 98),
    (23,-14,48,-8,.87,  8,    6,-42,-122, 28,-232, 180,  -136,-40, -112, 0, 96)]
def longsword(cv,hand,deg,L=262):                         # 兩手劍：hand＝右手的位置，左手握在後面；L：看起來多長（朝著牆的時候變短）
    c,s=math.cos(math.radians(deg)),-math.sin(math.radians(deg)); X,Y=hand; f=min(1,L/250); q=lambda u,v:(X+c*u*(f if u<L else 1)-s*v,Y+s*u*(f if u<L else 1)+c*v); d=ImageDraw.Draw(cv)
    d.line([q(-62,0),q(24,0)],fill=INK,width=22); d.line([q(-60,0),q(24,0)],fill=(112,66,38),width=12); e=q(-66,0); d.ellipse([e[0]-12,e[1]-12,e[0]+12,e[1]+12],fill=(230,190,92),outline=INK,width=4)
    b=[q(26,-13),q(L*.87,-11),q(L,0),q(L*.87,11),q(26,13)]; d.polygon(b,fill=(226,234,246)); d.polygon([q(26,0),q(L,0),q(L*.87,11),q(26,13)],fill=(150,164,192)); d.line(b+[b[0]],fill=INK,width=6,joint='curve'); g=[q(16,-38),q(30,-38),q(30,38),q(16,38)]; d.polygon(g,fill=(236,196,98)); d.line(g+[g[0]],fill=INK,width=6,joint='curve')
def slash(save=True):
    import actors as A; from scipy.interpolate import PchipInterpolator as PI
    A.FW,A.CW,A.CH=SW,SW*A.K,A.FH*A.K; o=pieces(A.AL,'back'); s=A.SC; k=np.array(SK,float); f=PI(k[:,0],k[:,1:]); R=[]; ny,hy=o['neck'][1],o['hip'][1]; GR=(A.AL['back']['foot']-hy)-34*s; v2=lambda a:np.array([math.cos(math.radians(a)),-math.sin(math.radians(a))])
    for i in range(SN):
        bx,dr,le,sq,yw,ex,ey,wx,wy,tx,ty,lx,ly,fl,up,fr=f(i); bl=math.degrees(math.atan2(wy-ty,tx-wx)); BL=math.hypot(tx-wx,ty-wy)*s; cv=Image.new('RGBA',(A.CW,A.CH)); H=np.array([A.CW/2+bx*s,A.GY-(A.AL['back']['foot']-hy)+dr*s]); C=np.array([A.CW/2,A.GY-(A.AL['back']['foot']-hy)]); G=lambda x,y:C+np.array([x,y])*s
        T=A.M(*o['hip'],le,1,sq,*H); at=lambda p:(T@np.array([*p,1]))[:2]; hr=G(wx,wy); hl=hr-v2(bl)*44*min(1,BL/250); two=np.clip((i-1)/2.5,0,1); hl=hl*two+G(-108,-26)*(1-two); er,el=G(ex,ey),G(lx,ly)
        if 16<=i<=18:                                    # 劍掃過去留下的影子：從上一格的位置到現在，越舊越窄
            Q=[f(z) for z in np.linspace(i-1.15,i,9)]; tip=[G(q[9],q[10]) for q in Q]; low=[G(q[9]+(q[7]-q[9])*(.06+.5*n/8),q[10]+(q[8]-q[10])*(.06+.5*n/8)) for n,q in enumerate(Q)]; d=ImageDraw.Draw(cv); d.polygon([tuple(q) for q in tip+low[::-1]],fill=(176,206,246)); d.polygon([tuple(q) for q in tip+[tip[n]+(low[n]-tip[n])*.45 for n in range(8,-1,-1)]],fill=(232,242,255))
        longsword(cv,hr,bl,BL)
        J=[(o['arm'][0],el,hl),(o['arm'][1],er,hr)]
        for (u,fa,hn,sp,ep,wp),E,W in J: V=(W-E)/max(1,math.hypot(*(W-E))); A.bone(cv,fa,ep,wp,E,W-V*8,.96); A.bone(cv,hn,wp,wp+[0,40*s],W-V*12,W+V*20,.94)
        for q,(ax,lf) in enumerate(((fl,up),(fr,0))):
            th,sn,fo,hp,kp,ap=o['leg'][q]; X=at(hp); far=-10 if q==0 and i>14 else 0; Ak=np.array([A.CW/2+ax*s,C[1]+GR-lf*s+far]); D=Ak-X; L=math.hypot(*D); l1,l2=math.hypot(*(kp-hp)),math.hypot(*(ap-kp)); b=math.sqrt(max(0,((l1+l2)/2)**2-(L/2)**2))*.42; n=np.array([D[1],-D[0]])/L*(-1 if q==0 else 1); K=X+D*l1/(l1+l2)+n*b; sg=-1 if q==0 else 1; t=np.array([sg*.22*min(1,abs(ax)/90),1])
            A.bone(cv,fo,ap,ap+[0,34*s],Ak,Ak+t*34*s,1); A.bone(cv,sn,kp,ap,K,Ak,1); A.bone(cv,th,hp,kp,X,K,1)
        A.put(cv,A.twist(o['tor'],ny,hy,yw*1.2),T)
        for (u,fa,hn,sp,ep,wp),E,W in J: A.bone(cv,u,sp,ep,at(sp),E,.98,1,.4)
        N=at(o['neck']); A.put(cv,o['head'],A.M(*o['neck'],le*.3,1,1,round(N[0]/A.K)*A.K,round(N[1]/A.K)*A.K)); R.append(A.shrink(cv,A.K//A.D))
    out=A.crisp(np.concatenate([r[0] for r in R],1),np.concatenate([r[1] for r in R],1)); A.foe(os.environ.get('OUT','game/assets/'),out,'alus_slash'); print('slash',out.shape)
if __name__=='__main__':
    if sys.argv[1]=='rough': rough(sys.argv[2:])
    elif sys.argv[1]=='slash': slash()
    elif sys.argv[1]=='tone': tone()
    elif sys.argv[1]=='draw': draw(*sys.argv[2:5])
