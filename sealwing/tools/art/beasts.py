# 每隻怪物怎麼拆、怎麼動（beast.py 用）。座標是 ai-draw/sw 原圖的像素；角度正的＝順時針＝往前
import math, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import beast as E
from beast import Rig, halo, tidy, bug, mix, TA
s_=lambda t,k=1,p=0:math.sin(TA*(t*k+p)); up=lambda t,k=1,p=0:max(0,s_(t,k,p))
def mcap():
    R=Rig('mcap_7001.png',(0,400),222,408,330,dict(
        hat=([(60,90),(385,90),(385,265),(280,296),(274,252),(162,252),(166,296),(60,265)],(220,268),dict(r=0,keep=0)),
        la=([(125,300),(166,285),(163,340),(161,390),(125,385)],(161,302),{}), ra=([(276,285),(315,300),(315,390),(284,385),(284,340)],(284,302),{})),chop=22)
    w=lambda t:dict(rot=6*s_(t),dy=-16*abs(s_(t)),hat=-5*s_(t,1,-.08),la=16*s_(t),ra=16*s_(t),sy=1-.05*max(0,1-4*abs(s_(t))))
    return dict(rig=R,gain=(.97,.95,.92),colors=40,idle=lambda t:dict(sy=1+.025*s_(t),sx=1-.015*s_(t),hat=2.5*s_(t,1,-.15),la=4+4*s_(t),ra=-4-4*s_(t)),walk=w,
        W=dict(sy=.80,sx=1.12,hat=-13,la=34,ra=-34,lean=-8),X=dict(lean=40,dx=20,sy=1.06,hat=8,la=62,ra=-62),H=dict(lean=-22,hat=-16,la=50,ra=-50,dx=-10),F=dict(rot=-96,rp=(165,408),dx=70,hat=-8,la=-30,ra=-30,gnd=True))
def mbird():                                             # 原圖三個姿勢：a 站著、b 舉翅膀仰頭、c 伸長脖子撲出去啄。身體是圓的，不拆翅膀
    f='mbird3_8703.png'; U=335; GY=447
    A_=Rig(f,(40,390),215,GY,U,parts=dict(tail=([(40,335),(96,335),(96,378),(40,378)],(100,362),dict(r=0,z=-1,keep=14)),
        lb=([(135,406),(216,406),(216,455),(135,455)],(168,400),dict(r=0,z=-1,keep=12)), lf=([(220,406),(300,406),(300,445),(220,445)],(246,400),dict(r=0,z=-1,keep=12))))
    B_=Rig(f,(400,770),600,GY,U); C_=Rig(f,(771,1190),960,GY,U); b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',**q)
    return dict(rig={'a':A_,'b':B_,'c':C_},colors=48,post=tidy,idle=lambda t:dict(sy=1+.022*s_(t),lean=2.5*s_(t),tail=7*s_(t,2)),walk=lambda t:dict(lb=26*s_(t),lf=-26*s_(t),dy=-9*abs(s_(t,1,.25)),lean=3+4*s_(t,2),tail=9*s_(t,2)),
        W=[dict(sy=.96,lean=4),dict(sy=.92,lean=8,tail=10),b(sy=.95),b(sy=1.03,lean=-4,dx=-6),b(sy=1.02,lean=-7,dx=-10),b(lean=-6,dx=-10),b(sy=1.02,lean=-7,dx=-10),b(lean=-6,dx=-10)],
        X=[b(lean=12,dx=8),c(lean=3,dx=20,dy=-26),c(lean=8,dx=40,dy=-20),c(lean=10,dx=44,dy=-8),c(lean=5,dx=34),dict(lean=10,dx=20,sy=.95),dict(lean=4,dx=8),{}],
        H=dict(lean=-26,dx=-12,tail=16,lf=-16),bounce=8,FM=dict(rot=-46,rp=(170,447),dx=20,dy=-16,lf=-20,lb=10,tail=-20),F=dict(rot=-120,rp=(170,447),dx=70,lf=-10,lb=16,tail=(-64,.8,.8),gnd=True))
def mmoth():                                             # 毛和肚子不動，兩片翅膀拍、觸角擺
    R=Rig('mmoth3_8703.png',(40,390),225,420,330,dict(
        wn=([(45,85),(110,85),(185,138),(243,195),(292,288),(282,300),(262,307),(235,314),(215,316),(150,300),(95,235),(65,170)],(276,294),dict(r=0,keep=5,fill=[(212,312),(238,290),(268,268),(292,284),(288,300),(262,312),(240,322)],flat=(226,216,226))),
        wf=([(230,190),(245,120),(266,92),(294,92),(322,145),(332,200),(320,258),(296,262),(276,266),(262,262)],(296,272),dict(r=0,z=-1,keep=14)), ant=([(336,282),(338,222),(392,222),(392,256),(362,284)],(346,281),dict(r=0,keep=5))))
    fl=lambda t,k,a=-14,b=24:dict(wn=(a+b*s_(t,k),1,1-.10*s_(t,k,.25)),wf=(a*.4+b*.7*s_(t,k,-.06),1,1))
    return dict(rig=R,colors=56,post=tidy,idle=lambda t:dict(dy=-46+9*s_(t),rot=2*s_(t,1,.2),ant=6*s_(t),**fl(t,2)),walk=lambda t:dict(dy=-52+12*s_(t),rot=9+3*s_(t),ant=-8+4*s_(t),**fl(t,3)),
        W=dict(dy=-80,rot=-18,dx=-16,wn=(16,1,1),wf=(12,1,1),ant=-12),X=dict(dy=-24,rot=26,dx=40,wn=(-48,1,1),wf=(-30,1,1),ant=10),H=dict(dy=-58,rot=-22,dx=-20,wn=(-52,1,.95),wf=(14,1,1),ant=-10),bounce=12,FM=dict(rot=-80,rp=(225,340),dy=-40,wn=(10,1,1),wf=(10,1,1)),F=dict(rot=-172,rp=(225,340),dx=-20,gnd=True,wn=(-58,.9,.9),wf=(-84,.9,.9),ant=-20))
def mworm():
    legs={f'l{i}':([(x-24,350),(x+24,350),(x+26,374),(x-24,374)],(x,350),dict(z=-1,r=0,keep=6)) for i,x in enumerate((808,857,912,965,1002,1040))}
    def pk(a,m): r,g,b=a[...,0],a[...,1],a[...,2]; y=np.arange(a.shape[0])[:,None]; return a,m&~((y>346)&(((r>150)&(b>90)&(g<118))|((abs(r-b)<40)&(g<50)&(r>70)&(r<150))))
    R=Rig('mworm_7021.png',(750,1130),935,370,285,dict(ant=([(1030,212),(1062,212),(1072,250),(1052,256)],(1062,252),dict(r=30,par='head')),head=([(1056,246),(1125,246),(1125,346),(1062,346),(1054,320),(1050,280)],(1052,304),dict(r=16,keep=30)),**legs),pre=pk)
    L=lambda t,a:{f'l{i}':a*s_(t,1,i*.17) for i in range(6)}
    return dict(rig=R,colors=40,idle=lambda t:dict(wave=(.045,300,t),head=5*s_(t),ant=12*s_(t,2)),walk=lambda t:dict(wave=(.16,300,t),sx=1+.05*s_(t),head=8*s_(t,1,.2),ant=16*s_(t),**L(t,26)),
        W=dict(sx=.84,sy=1.2,head=-24,ant=-30,dx=-22,wave=(.10,420,.2)),X=dict(sx=1.16,sy=.88,head=14,ant=34,dx=34,wave=(.02,300,0)),H=dict(sx=.88,sy=1.08,head=-30,ant=40,dx=-18,wave=(.14,260,.3)),bounce=16,F=dict(rot=180,rp=(935,310),gnd=True,head=16,ant=20,sy=.92,l0=20,l1=-24,l2=18,l3=-20,l4=24,l5=-10),FM=dict(rot=95,rp=(935,310),dy=-50))
def _beet():
    return Rig('mbeet_7031.png',(0,430),225,384,262,dict(
        al=([(88,122),(205,122),(262,165),(300,212),(296,238),(280,236),(262,205),(200,165),(88,168)],(288,234),dict(r=190,par='head',keep=6)), af=([(294,182),(350,178),(428,220),(428,264),(398,256),(362,212),(316,212),(300,226),(292,214)],(296,224),dict(r=140,par='head',keep=6)),
        head=([(276,226),(300,222),(328,240),(328,302),(300,302),(282,286)],(278,262),dict(r=10,keep=16)),
        nf=([(236,306),(264,304),(288,345),(316,376),(316,392),(272,390),(264,350),(238,326)],(250,312),dict(r=0,keep=10)), ff=([(250,298),(297,301),(316,325),(314,360),(342,368),(342,380),(300,374),(292,335),(262,318)],(262,306),dict(r=0,z=-1)),
        md=([(188,312),(220,308),(216,336),(200,374),(180,370),(188,340)],(208,314),dict(r=0,keep=8)), hd=([(58,362),(100,362),(138,330),(158,316),(184,330),(124,388),(58,390)],(162,326),dict(r=0,keep=10))))
def mbeet():
    return dict(rig=_beet(),colors=44,idle=lambda t:dict(sy=1+.02*s_(t),al=8*s_(t),af=-8*s_(t,1,.2),head=3*s_(t,1,.1)),
        walk=lambda t:dict(hd=13*s_(t),md=-16*s_(t),nf=17*s_(t),ff=-17*s_(t),dy=-5*abs(s_(t)),rot=1.6*s_(t,2),al=7*s_(t,2),af=7*s_(t,2,.3)),
        W=dict(rot=-17,rp=(110,384),dx=-10,head=-12,al=-26,af=-34,nf=-34,ff=-46),X=dict(rot=7,rp=(300,384),dx=46,head=20,al=-34,af=-26,nf=-22,ff=-30,hd=22),H=dict(rot=-11,rp=(110,384),dx=-18,al=26,af=34,head=-16),bounce=16,**{**bug(215,384,218),'F':dict(rot=203,rp=(215,300),gnd=True,bg=True,al=60,af=-50,nf=-26,ff=22,md=20,hd=-24)})
def mshrimp():
    R=Rig('mshrimp_8021.png',(0,470),235,372,330,dict(
        a1=([(248,78),(300,92),(346,148),(354,202),(338,208),(328,162),(248,98)],(344,206),dict(r=210,keep=4)), a2=([(348,106),(368,106),(368,172),(354,204),(346,196)],(350,206),dict(r=140,keep=4)), a3=([(352,183),(405,183),(468,225),(468,248),(438,236),(400,206),(354,214)],(352,209),dict(r=160,keep=4)),
        fan=([(55,316),(108,316),(114,370),(55,378)],(112,346),dict(r=26,keep=16)), arm=([(288,266),(344,266),(348,338),(300,348),(288,318),(304,300),(284,292)],(292,284),dict(r=20)),
        ln=([(232,312),(272,312),(282,345),(266,378),(248,374),(260,345),(238,330)],(246,318),dict(r=0,keep=8)), lf=([(262,305),(294,322),(296,350),(276,370),(270,360),(278,340),(258,318)],(270,314),dict(r=0,z=-1))))
    return dict(rig=R,colors=48,post=halo,idle=lambda t:dict(rot=1.5*s_(t),rp=(110,372),a1=10*s_(t),a2=-8*s_(t),a3=10*s_(t,1,.25),fan=8*s_(t),arm=6*s_(t,2)),
        walk=lambda t:dict(ln=20*s_(t),lf=-20*s_(t),arm=14*s_(t,2),dy=-6*abs(s_(t)),rot=2.5*s_(t,2),fan=14*s_(t),a1=9*s_(t,2),a3=9*s_(t,2,.3)),
        W=dict(rot=-14,rp=(110,372),sx=.93,fan=34,arm=-34,a1=-22,a2=-24,a3=-30,dx=-14),X=dict(rot=15,rp=(260,372),dx=44,arm=-58,fan=-24,a1=-46,a2=-50,a3=-24,ln=16),H=dict(rot=-12,rp=(110,372),dx=-18,a1=30,a2=34,a3=36,arm=26,fan=-20),bounce=14,F=dict(rot=212,rp=(230,290),gnd=True,bg=True,ln=-24,lf=24,arm=26,fan=24,a1=60,a2=50,a3=-40),FM=dict(rot=96,rp=(230,290),dy=-50))
def mleaf():                                             # 原圖三個姿勢：a 趴著、b 抬起前腳、c 撲出去
    f='mleaf3_8601.png'; U=330; GY=402; L=lambda x0,x1:[(x0,338),(x1,338),(x1,366),(x0,366)]
    def pre(a,m):                                          # 觸角太細，縮小後會斷成一點一點，照原本的位置描粗
        im=Image.fromarray(a.astype('uint8')); k=Image.fromarray((m*255).astype('uint8')); d,e=ImageDraw.Draw(im),ImageDraw.Draw(k)
        for L in (((368,290),(367,262),(370,244)),((376,292),(381,272),(389,255)),((730,184),(729,155),(727,126)),((738,186),(744,160),(752,136)),((1128,192),(1127,160),(1126,132)),((1136,194),(1142,166),(1149,143))): d.line(L,fill=(58,26,16),width=9,joint='curve'); e.line(L,fill=255,width=9,joint='curve')
        return np.asarray(im).astype(a.dtype),np.asarray(k)>0
    A_=Rig(f,(40,400),215,GY,U,pre=pre,parts=dict(
        head=([(346,284),(362,235),(396,235),(396,262),(378,286),(378,358),(352,356),(346,330)],(350,318),dict(r=12,keep=12)), nf=([(284,346),(312,346),(346,388),(384,390),(384,408),(336,406),(300,378)],(294,354),dict(r=0,keep=8,fill=L(284,316))), nm=([(218,346),(242,344),(236,374),(204,408),(158,412),(158,396),(192,390)],(232,350),dict(r=0,keep=8,fill=L(212,244))), nh=([(144,350),(160,338),(182,342),(166,368),(118,404),(72,404),(72,388),(108,384)],(170,346),dict(r=0,keep=8,fill=L(142,184))),
        ff=([(320,345),(348,346),(394,370),(394,390),(352,386),(330,364)],(322,350),dict(r=0,z=-1,keep=8))))
    B_=Rig(f,(455,765),600,GY,U,pre=pre); C_=Rig(f,(830,1168),985,GY,U,pre=pre); b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',**q)
    return dict(rig={'a':A_,'b':B_,'c':C_},colors=48,cover=.36,post=tidy,idle=lambda t:dict(sy=1+.022*s_(t),head=4*s_(t,1,.1)),walk=lambda t:dict(nf=13*s_(t),nm=-13*s_(t),nh=13*s_(t),ff=-13*s_(t),dy=-4*abs(s_(t)),rot=1.5*s_(t,2),head=4*s_(t,2,.2)),
        W=[dict(sy=.94),dict(sy=.9,dx=-8,head=4),dict(rot=-12,rp=(110,402),dx=-12,nf=-14,ff=-14),b(dx=-14),b(dx=-18,sy=1.02),b(dx=-18),b(dx=-18,sy=1.02),b(dx=-18)],X=[b(dx=10,sy=1.03),c(dx=40,dy=-34),c(dx=64,dy=-24),dict(dx=66,sy=.9,head=-8),dict(dx=60,sy=.94,head=-4),dict(dx=36),dict(dx=14),{}],
        H=dict(rot=-10,rp=(110,402),dx=-16,head=16,nf=-12,ff=-10),bounce=12,F=dict(rot=180,rp=(215,325),gnd=True,head=-10,nf=-12,ff=12,nm=8,nh=-10),FM=dict(rot=98,rp=(215,325),dy=-46))
def mmant():
    R=Rig('mmant_8141.png',(770,1160),955,458,330,dict(
        fore=([(1046,296),(1072,262),(1100,240),(1170,240),(1170,336),(1060,336),(1042,316)],(1053,308),dict(r=0,par='arm',keep=9)), arm=([(1022,232),(1052,234),(1064,300),(1050,322),(1036,300)],(1036,246),dict(r=0,par='neck',keep=9)),
        neck=([(972,280),(1030,204),(1010,140),(1120,140),(1120,244),(1070,238),(1052,232),(1022,240),(1012,300),(1000,316)],(988,294),dict(r=30,keep=26)),
        lf=([(958,312),(988,310),(990,340),(1040,332),(1066,340),(1100,432),(1150,440),(1150,470),(1060,466),(1026,370),(986,380),(960,368)],(974,320),dict(r=0,keep=8)), lh=([(780,440),(816,438),(886,346),(912,346),(942,382),(926,398),(906,376),(850,470),(780,474)],(928,386),dict(r=0,keep=8))),low=.03)
    return dict(rig=R,colors=48,post=halo,cover=.40,idle=lambda t:dict(neck=4*s_(t),arm=-4*s_(t,1,.1),fore=6*s_(t,1,.2),sy=1+.012*s_(t)),walk=lambda t:dict(lf=9*s_(t),lh=-9*s_(t),neck=6*s_(t,2),arm=8*s_(t),fore=-10*s_(t),dy=-6*abs(s_(t))),
        W=dict(neck=-20,arm=-8,fore=-30,dx=-14,lf=4),X=dict(neck=26,arm=-66,fore=62,dx=40,lf=-8,lh=10),H=dict(neck=-34,arm=26,fore=-30,dx=-16),bounce=10,F=dict(rot=-152,rp=(955,360),gnd=True,neck=8,arm=16,fore=-30,lf=26,lh=-24),FM=dict(rot=-80,rp=(900,400),dy=-24,neck=-30,arm=20))
def mbrute():                                            # 原圖三個姿勢：a 站著、b 雙拳舉過頭、c 彎腰砸在地上。手臂不靠轉的，轉太多會像骨折
    f='mbrute3_8502.png'; U=332; GY=512
    A_=Rig(f,(40,400),225,GY,U,dict(
        head=([(192,138),(280,138),(280,176),(273,206),(262,216),(226,210),(210,182)],(240,206),dict(r=14,keep=20)),
        al=([(100,212),(124,190),(160,192),(182,215),(180,250),(166,290),(152,305),(146,350),(158,380),(152,428),(66,428),(58,300),(84,245)],(148,222),dict(r=34,keep=36)), ar=([(294,198),(318,192),(337,218),(338,275),(368,335),(384,400),(372,424),(318,420),(318,382),(300,350),(294,300),(297,258)],(308,226),dict(r=28,keep=30)),
        ll=([(114,520),(114,470),(124,428),(150,400),(158,365),(180,348),(226,364),(225,400),(212,440),(198,470),(194,520)],(195,366),dict(r=26,keep=28)), lr=([(240,520),(240,440),(242,384),(262,360),(286,346),(312,370),(326,410),(320,445),(346,498),(346,520)],(284,364),dict(r=26,keep=28))))
    B_=Rig(f,(430,780),605,GY,U); C_=Rig(f,(790,1170),915,GY,U); b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',**q)
    return dict(rig={'a':A_,'b':B_,'c':C_},colors=56,post=halo,idle=lambda t:dict(sy=1+.02*s_(t),head=2*s_(t,1,.1),al=2+2*s_(t),ar=-2-2*s_(t)),walk=lambda t:dict(rot=3.5*s_(t),dy=-10*abs(s_(t)),ll=13*max(0,s_(t))-9*up(t,1,.5),lr=-13*up(t,1,.5)+9*up(t),al=-13*s_(t),ar=-13*s_(t),head=-3*s_(t)),
        W=[dict(sy=.96,al=8,ar=-8),dict(sy=.94,lean=4,al=14,ar=-14),b(sy=.95),b(sy=1.02,lean=-3),b(sy=1.01,lean=-5),b(lean=-4),b(sy=1.01,lean=-5),b(lean=-4)],
        X=[b(lean=9,dx=14),c(sy=1.04,dx=16),c(dx=20,sy=.97),c(dx=20),c(dx=20),dict(lean=16,dx=16,sy=.95,head=8),dict(lean=7,dx=6),{}],
        H=dict(lean=-20,al=12,ar=-12,head=-16),bounce=8,F=dict(rot=-90,rp=(125,512),dx=165,al=6,ar=-8,head=-6,lr=8,gnd=True))
def mgarg():                                             # 原圖三個姿勢：a 站著、b 兩爪舉高、c 往前抓。手臂不靠轉的
    f='mgarg3_8601.png'; U=335; GY=508
    def pre(a,m): m=m.copy(); m[176:228,294:312]=0; m[140:178,300:312]=0; return a,m      # 頭後面露出一條遠側的翅膀，像一塊板子，拿掉
    A_=Rig(f,(35,352),225,GY,U,pre=pre,parts=dict(
        an=([(136,228),(150,212),(196,212),(199,262),(176,290),(158,310),(156,345),(174,362),(172,402),(112,400),(98,300),(124,262)],(172,236),dict(r=30,keep=32)), wing=([(34,352),(34,132),(152,132),(152,215),(140,240),(128,300),(60,352)],(148,222),dict(r=60,z=-1,keep=26)), tail=([(58,366),(92,366),(98,400),(145,412),(152,450),(100,456),(58,422)],(152,432),dict(r=110,z=-1,par='ln',keep=16)),
        head=([(186,130),(308,130),(308,240),(262,236),(244,212),(226,196),(188,176)],(262,226),dict(r=16,keep=26)),
        ln=([(116,512),(116,478),(134,460),(140,405),(166,352),(206,350),(220,400),(200,442),(186,472),(186,512)],(188,366),dict(r=22,keep=26)), lf=([(253,506),(253,470),(262,440),(256,400),(268,352),(296,356),(332,400),(326,440),(312,466),(347,478),(347,506)],(276,368),dict(r=0,z=-1,keep=26))))
    B_=Rig(f,(370,705),575,GY,U); C_=Rig(f,(730,1190),935,GY,U); b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',**q)
    return dict(rig={'a':A_,'b':B_,'c':C_},colors=56,post=halo,idle=lambda t:dict(sy=1+.016*s_(t),wing=5*s_(t),tail=8*s_(t,1,.2),head=2*s_(t,1,.1),an=2*s_(t)),walk=lambda t:dict(rot=2.5*s_(t),dy=-8*abs(s_(t)),ln=11*s_(t),lf=-13*s_(t),an=-8*s_(t),wing=6*s_(t,2),tail=6*s_(t,1,.2)),
        W=[dict(sy=.96,wing=8,tail=6),dict(sy=.94,lean=4,wing=14,tail=10),b(sy=.95),b(sy=1.02,lean=-3),b(sy=1.01,lean=-6),b(lean=-5),b(sy=1.01,lean=-6),b(lean=-5)],
        X=[b(lean=9,dx=14),c(lean=2,dx=16),c(lean=5,dx=28),c(lean=5,dx=29),c(lean=3,dx=24),dict(lean=10,dx=16,wing=6),dict(lean=4,dx=6),{}],H=dict(lean=-17,an=14,wing=-20,head=-16,tail=-20,dx=-10),bounce=6,F=dict(rot=-90,rp=(150,508),dx=120,wing=(0,.3,1),tail=(-115,.8,.8),ln=-8,an=-4,head=-8,gnd=True))
def mgold():                                             # 原圖三個姿勢：a 站著、b 托著一團火、c 把火丟出去。火球是戰鬥程式畫的，圖上手裡那團只在蓄力時看得到
    f='mgold_8903.png'; U=335; GY=466
    def pre(a,m): y=np.mgrid[:m.shape[0],:m.shape[1]][0]; q=(a[...,2]-a[...,1]>38)&(y>420); return a,m&~q             # 腳底下的紫色影子拿掉
    A_=Rig(f,(40,372),215,GY,U,pre=pre,parts=dict(
        an=([(120,198),(178,201),(190,235),(184,258),(165,275),(148,300),(147,340),(154,350),(154,378),(140,394),(98,394),(86,300),(100,262),(118,232)],(157,224),dict(r=30,keep=30)), tail=([(56,322),(78,322),(92,368),(102,384),(152,382),(152,408),(98,408),(62,372)],(150,394),dict(r=100,z=-1,par='ln',keep=12)),
        head=([(138,86),(308,86),(308,198),(275,222),(235,222),(205,206),(180,204),(140,172)],(226,206),dict(r=20,keep=30)),
        ln=([(118,472),(120,440),(133,400),(146,358),(165,350),(208,365),(206,400),(190,435),(182,472)],(178,366),dict(r=22,keep=24)), lf=([(246,466),(250,405),(262,375),(275,352),(300,352),(322,385),(320,410),(302,432),(338,448),(338,466)],(284,370),dict(r=0,z=-1,keep=24))))
    B_=Rig(f,(395,715),565,GY,U,pre=pre); C_=Rig(f,(740,1180),950,GY,U,pre=pre); b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',**q)
    return dict(rig={'a':A_,'b':B_,'c':C_},colors=52,post=halo,idle=lambda t:dict(sy=1+.018*s_(t),head=2.5*s_(t,1,.1),tail=9*s_(t,1,.2),an=3*s_(t)),walk=lambda t:dict(rot=3*s_(t),dy=-8*abs(s_(t)),ln=13*s_(t),lf=-14*s_(t),an=-12*s_(t),tail=8*s_(t,1,.2)),
        W=[dict(sy=.96,an=14),dict(sy=.94,lean=4,an=22),b(sy=.95),b(sy=1.02,lean=-3),b(sy=1.01,lean=-5),b(lean=-4),b(sy=1.01,lean=-5),b(lean=-4)],
        X=[b(lean=8,dx=8),c(lean=2,dx=10),c(lean=5,dx=18),c(lean=5,dx=19),c(lean=3,dx=14),dict(lean=8,dx=10,an=-10),dict(lean=3,dx=4),{}],H=dict(lean=-18,an=16,head=-4,tail=-18,dx=-10),bounce=7,F=dict(rot=-90,rp=(140,466),dx=110,tail=(-110,.8,.8),ln=-8,an=-4,head=0,gnd=True))
def mrat():                                              # 原圖三個姿勢：a 短劍擺在前面、b 舉過頭、c 往前刺。手臂不靠轉的
    f='mrat3_8601.png'; U=390; GY=486
    def pre(a,m):                                          # 下巴底下的白鬍鬚縮小後像口水，拿掉
        y,x=np.mgrid[:m.shape[0],:m.shape[1]]; q=(y>236)&(y<270)&(((x>312)&(x<362))|((x>666)&(x<720))|((x>1048)&(x<1100)))&(a.min(2)>120); return a,m&~ndi.binary_dilation(q,iterations=2)
    A_=Rig(f,(25,415),215,GY,U,pre=pre,lk=.6,parts=dict(
        tail=([(26,335),(62,335),(66,370),(100,388),(135,383),(142,408),(80,422),(26,392)],(140,394),dict(r=130,z=-1,keep=14)), head=([(238,156),(308,156),(388,215),(388,270),(300,264),(284,242),(250,226),(238,200)],(264,236),dict(r=16,keep=30)),
        ln=([(96,492),(96,455),(108,420),(135,405),(140,385),(200,375),(200,420),(182,447),(134,452),(152,475),(152,492)],(166,390),dict(r=0,z=-1,keep=22)), lf=([(256,482),(262,425),(254,395),(262,362),(290,362),(320,400),(314,432),(300,455),(332,468),(332,482)],(276,376),dict(r=0,z=-1,keep=22))))
    B_=Rig(f,(420,735),570,GY,U,pre=pre,lk=.6); C_=Rig(f,(750,1200),935,GY-1,U,pre=pre,lk=.6,parts=dict(bl=([(1151,266),(1202,264),(1202,294),(1151,296)],(1150,281),dict(r=0,keep=0)))); b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',bl=(0,1.8,1.75),**q)
    return dict(rig={'a':A_,'b':B_,'c':C_},colors=60,post=tidy,idle=lambda t:dict(sy=1+.018*s_(t),head=2.5*s_(t,1,.1),tail=8*s_(t)),walk=lambda t:dict(ln=17*s_(t),lf=-17*s_(t),dy=-9*abs(s_(t,1,.25)),head=2*s_(t,2),tail=11*s_(t),lean=3),
        W=[dict(sy=.97,lean=2,tail=6),dict(sy=.94,lean=5,tail=10),b(sy=.95),b(sy=1.02,lean=-4,dx=-8),b(sy=1.01,lean=-7,dx=-12),b(lean=-6,dx=-12),b(sy=1.01,lean=-7,dx=-12),b(lean=-6,dx=-12)],
        X=[b(lean=9,dx=16),c(lean=5,dx=34),c(lean=8,dx=50),c(lean=8,dx=52),c(lean=6,dx=46),dict(lean=9,dx=26),dict(lean=4,dx=10),{}],H=dict(lean=-20,head=-16,tail=-22,dx=-12,lf=-10),bounce=8,F=dict(rot=-104,rp=(125,486),dx=140,head=-4,tail=(-125,.8,.8),ln=-6,lf=14,gnd=True))
def mwitch():
    R=Rig('mwitch_8201.png',(85,275),180,568,420,dict(la=([(112,196),(160,196),(162,330),(152,362),(126,362),(112,320)],(148,202),dict(r=20,keep=20,fill=[(140,196),(160,196),(165,330),(150,330)])),head=([(150,76),(230,76),(230,146),(212,152),(196,150),(192,222),(174,222),(172,166),(148,168)],(196,152),dict(r=30,keep=8))))
    S=Rig('mwitch_8201.png',(370,690),545,568,420,dict(la=([(402,232),(455,232),(472,306),(506,336),(502,384),(412,390),(416,300)],(504,358),dict(r=24,keep=24)),ra=([(626,240),(690,240),(670,388),(574,386),(574,336),(612,328),(638,290)],(574,358),dict(r=24,keep=24)),head=([(508,284),(578,284),(578,440),(560,440),(556,366),(540,368),(538,440),(516,440),(506,350)],(545,372),dict(r=30,keep=6))))
    T=Rig('mwitch_8201.png',(735,1130),935,568,420,dict(arm=([(966,236),(1124,222),(1124,262),(1066,262),(1046,318),(1028,314),(968,276)],(970,254),dict(r=20,keep=20)),back=([(772,300),(812,250),(870,240),(852,300),(846,345),(812,362),(772,362)],(866,268),dict(r=20,keep=20)),head=([(892,150),(982,150),(982,220),(958,228),(950,306),(934,306),(932,232),(890,232)],(940,232),dict(r=24,keep=10))))
    c=lambda a,**q:dict(rig='c',arm=a,dx=20,**q)
    return dict(rig={'a':R,'b':S,'c':T},colors=44,post=halo,idle=lambda t:dict(lean=2*s_(t),dy=-6-5*s_(t),head=2.5*s_(t,1,.15),la=4*s_(t,1,.1)),walk=lambda t:dict(lean=9+2*s_(t),dy=-12-6*s_(t,2),la=16+5*s_(t),head=-4+2*s_(t),wave=(.012,120,t)),
        W=dict(rig='b',la=-10,ra=10,head=-5,sy=1.02),X=[c(-70,back=-10,head=-6,lean=-6),c(6,back=8,head=3,lean=4),c(0,lean=2),c(-3,back=5,lean=3),c(2,back=2,lean=1),dict(lean=10,la=-30,dx=10),dict(lean=5,la=-12),{}],
        H=dict(lean=-13,head=-14,la=36,dx=-12),bounce=0,FM=dict(rig='b',la=-40,ra=40,head=8),F=dict(rig='b',la=-104,ra=104,head=22,sy=.88,lean=10))
def mguard():                                            # 原圖兩個姿勢：a 雙手握劍站著、b 劍舉過頭。劈下去＝b → a 前傾，劍和手腕往前壓
    f='mguard3_8601.png'; U=420; GY=531
    A_=Rig(f,(40,445),218,GY,U,lk=.5,parts=dict(
        sw=([(283,264),(300,255),(425,85),(446,85),(446,125),(334,276),(334,306),(316,304),(312,318),(290,338),(276,352),(256,350),(262,332),(278,330),(286,306),(284,290)],(284,306),dict(r=0,keep=12)), head=([(172,205),(188,168),(205,136),(256,150),(258,222),(248,226),(222,222),(200,222)],(222,222),dict(r=14,keep=22)),
        ll=([(56,534),(56,505),(80,440),(82,415),(104,392),(160,408),(190,378),(205,380),(192,440),(170,476),(128,480),(94,534)],(172,386),dict(r=0,z=-1,keep=26)), lr=([(252,380),(300,385),(328,385),(342,420),(338,452),(334,498),(372,512),(372,533),(302,533),(302,470),(264,462)],(284,372),dict(r=0,z=-1,keep=26))))
    B_=Rig(f,(490,745),598,GY,U,lk=.5); b=lambda **q:dict(rig='b',**q)
    return dict(rig={'a':A_,'b':B_},colors=60,post=halo,idle=lambda t:dict(sy=1+.016*s_(t),sw=3*s_(t,1,.1),head=2*s_(t,1,.15)),walk=lambda t:dict(ll=14*s_(t),lr=-14*s_(t),dy=-8*abs(s_(t,1,.25)),sw=3*s_(t),lean=2+1.5*s_(t,2)),
        W=[dict(sy=.97,sw=-14),dict(sy=.95,lean=3,sw=-26),b(sy=.96),b(sy=1.02,lean=-3),b(sy=1.01,lean=-5,dx=-6),b(lean=-4,dx=-6),b(sy=1.01,lean=-5,dx=-6),b(lean=-4,dx=-6)],
        X=[b(lean=8,dx=18),dict(lean=15,dx=44,sw=34,head=-4),dict(lean=19,dx=54,sw=62,head=-6,sy=.97),dict(lean=19,dx=54,sw=58,head=-6,sy=.98),dict(lean=16,dx=46,sw=46,head=-5),dict(lean=9,dx=26,sw=22),dict(lean=3,dx=8,sw=6),{}],
        H=dict(lean=-16,sw=-14,head=-14,dx=-12,lr=-8),bounce=6,F=dict(rot=-90,rp=(80,531),dx=170,sw=-44,head=-4,lr=12,ll=-4,gnd=True))
def msala():
    R=Rig('osala_8281.png',(80,360),222,346,260,dict(
        tail=([(92,102),(168,104),(168,190),(152,232),(174,262),(176,306),(130,304),(88,252),(90,180)],(170,286),dict(r=210,z=-1,keep=18)), head=([(226,116),(358,116),(358,196),(302,212),(276,206),(258,184),(226,150)],(272,196),dict(r=18,keep=22)), an=([(222,222),(246,214),(256,250),(272,280),(272,302),(222,292)],(238,232),dict(r=12,keep=12,fill=True)), af=([(292,240),(312,238),(334,265),(328,288),(290,272)],(300,248),dict(r=0,z=-1)),
        ln=([(152,266),(198,252),(214,285),(192,320),(208,352),(152,352),(156,320)],(186,280),dict(r=16,keep=18)), lf=([(248,292),(292,272),(293,305),(287,320),(312,330),(308,348),(248,348)],(274,290),dict(r=0,z=-1,keep=12))))
    return dict(rig=R,colors=48,idle=lambda t:dict(sy=1+.02*s_(t),tail=10*s_(t),head=4*s_(t,1,.1),an=5*s_(t),af=-5*s_(t)),walk=lambda t:dict(ln=20*s_(t),lf=-20*s_(t),an=-18*s_(t),af=18*s_(t),dy=-8*abs(s_(t)),tail=14*s_(t),head=4*s_(t,2),lean=8),
        W=dict(lean=-20,head=-20,tail=28,an=30,af=24,sy=.92,dx=-8),X=dict(lean=36,dx=34,head=-10,tail=-30,an=-64,af=-60,ln=18),H=dict(lean=-24,head=-20,tail=-26,an=-30,af=-34,dx=-12),bounce=8,FM=dict(rot=-50,rp=(170,346),dx=20,dy=-14,tail=(-10,.8,.8,20),head=-14,an=-20,af=-24),F=dict(rot=-128,rp=(160,346),dx=50,tail=(-142,.65,.65,20),an=-14,af=-20,head=6,gnd=True))
def clam():
    def raw():
        a,_=E.A.key(Image.open('C:/Users/user/ai-draw/sw/clam_1501_0.png')); bg=np.median(a[:12].reshape(-1,3),0); d=np.abs(a-bg).sum(2); l,n=ndi.label(d<74); m=~np.isin(l,np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))|(l==0); m=ndi.binary_opening(m,iterations=3); low=(np.arange(a.shape[0])[:,None]>440)&(np.arange(a.shape[1])[None]<620); m&=~low|ndi.binary_opening(m&~((a.sum(2)<210)&low),iterations=6); m&=~((a.sum(2)<190)&(np.arange(a.shape[0])[:,None]>482))
        f=a.astype(float); L=f.mean(2,keepdims=True); k=L[...,0]>95; dk=~k; f[k]=(a*.45+L*np.array([1.06,.99,.90])*.55)[k]; eye=(np.arange(a.shape[1])[None]>690)&(np.arange(a.shape[1])[None]<900)&(np.arange(a.shape[0])[:,None]>330)&(np.arange(a.shape[0])[:,None]<470); q=dk&~eye; f[q]=(a*.25+L*np.array([1.15,.92,.95])*.75)[q]
        im=Image.fromarray(f.clip(0,255).astype('uint8')); D=ImageDraw.Draw(im); X,Y=826,414; [D.ellipse((X-r,Y-r,X+r,Y+r),fill=c) for r,c in ((27,(40,16,44)),(22,(196,96,26)))]; D.ellipse((X-22,Y-22,X+22,Y+13),fill=(244,142,36)); D.rectangle((X-5,Y-17,X+5,Y+17),fill=(30,10,20)); D.rectangle((X+7,Y-13,X+13,Y-7),fill=(255,236,170)); return np.asarray(im).astype(int),m
    def one(x0,x1):
        def f(): a,m=raw(); m=m.copy(); m[:,:x0]=0; m[:,x1:]=0; return a,biggest1(m)
        return f
    R=Rig(None,None,316,500,339,raw=one(30,600),flip=True); S=Rig(None,None,916,500,339,dict(jaw=([(655,276),(720,232),(800,200),(872,196),(905,300),(888,402),(850,394),(798,388),(780,404),(745,410),(690,356),(655,322)],(884,246),dict(r=60,keep=46,fill=[(850,230),(915,290),(890,405),(845,396),(826,300)]))),raw=one(655,1190),flip=True)
    o=lambda j,**q:dict(rig='b',jaw=j,**q)      # 原圖面向左，角度跟別隻相反；jaw 負的＝合起來
    return dict(rig={'a':R,'b':S},colors=60,idle=lambda t:dict(sy=1+.03*s_(t),sx=1-.015*s_(t)),walk=lambda t:dict(rot=4*s_(t),dy=-9*abs(s_(t)),sy=1+.05*s_(t,2),sx=1-.03*s_(t,2)),
        W=o(6,rot=9,dx=14,sy=1.04),X=[o(12,rot=4,dx=-10,sy=1.05),o(9,rot=-9,dx=-30,sx=1.05),o(-9,rot=-6,dx=-34),dict(rot=-3,dx=-32,sy=.94,sx=1.05),dict(rot=-2,dx=-20,sy=.95,sx=1.03),dict(dx=-10,sy=.97),dict(dx=-4),{}],
        H=dict(rot=13,dx=18,sy=.92,sx=1.06),bounce=14,FM=dict(rot=100,rp=(316,360),sx=.88,gnd=True),F=dict(rot=180,rp=(316,360),gnd=True,sy=.96))
def mgob():                                              # 照原作：深綠肌肉、銀白圓盔、米色腰布、大闊刀。原圖兩個姿勢：a 雙手握刀在身前（站姿）、b 舉過頭。劈下去＝b → a 前傾，刀和手腕往前壓，刀一定要在頭的前面
    f='mgob3_8502.png'; U=329; GY=494
    A_=Rig(f,(790,1170),950,GY,U,lk=.5,parts=dict(
        sw=([(1036,250),(1062,258),(1098,88),(1158,88),(1158,130),(1118,284),(1114,298),(1092,294),(1094,328),(1078,352),(1038,352),(1040,326),(1050,316),(1042,298),(1056,280),(1040,268)],(1050,300),dict(r=0,keep=12)), head=([(945,178),(958,143),(1048,143),(1054,206),(1046,247),(1012,245),(985,228),(962,214)],(986,226),dict(r=14,keep=22)),
        lb=([(798,500),(798,470),(822,430),(850,395),(880,384),(926,384),(926,412),(900,442),(862,472),(870,500)],(900,384),dict(r=0,z=-1,keep=26)), lf=([(984,382),(1000,360),(1040,362),(1050,400),(1046,450),(1084,478),(1084,500),(1000,500),(1004,440)],(1016,370),dict(r=0,z=-1,keep=26))))
    B_=Rig(f,(450,745),602,GY,U,lk=.5); b=lambda **q:dict(rig='b',**q)
    def dark(C,al):                                        # 皮膚壓成深綠、頭盔提亮成銀白
        C,al=tidy(C,al); r,g,b=C[...,0],C[...,1],C[...,2]; w=np.clip((g-np.maximum(r,b))/np.maximum(g,1)*3,0,1)[...,None]; C=C*(1-w)+C*np.array([.74,.66,1.0])*w; k=((np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b))<34)[...,None]; return np.where(k,C*1.10,C),al
    return dict(rig={'a':A_,'b':B_},colors=64,post=dark,idle=lambda t:dict(sy=1+.016*s_(t),sw=3*s_(t,1,.1),head=2*s_(t,1,.15)),walk=lambda t:dict(lb=15*s_(t),lf=-15*s_(t),dy=-8*abs(s_(t,1,.25)),sw=3*s_(t),head=1.5*s_(t,2),lean=4),
        W=[dict(sy=.97,sw=-10),dict(sy=.95,lean=3,sw=-20),b(sy=.96),b(sy=1.02,lean=-4,dx=-6),b(sy=1.01,lean=-7,dx=-10),b(lean=-6,dx=-10),b(sy=1.01,lean=-7,dx=-10),b(lean=-6,dx=-10)],
        X=[b(lean=9,dx=8),dict(lean=13,dx=-8,sw=48,head=-6),dict(lean=17,dx=2,sw=88,head=-9,sy=.96),dict(lean=17,dx=2,sw=84,head=-9,sy=.97),dict(lean=14,dx=-4,sw=66,head=-7),dict(lean=8,dx=0,sw=32,head=-3),dict(lean=3,dx=0,sw=8),{}],
        H=dict(lean=-17,sw=-14,head=-12,dx=-12,lf=-8),bounce=8,FM=dict(rot=-46,rp=(815,494),dx=70,sw=62,head=-10,lf=-4,dy=-10),F=dict(rot=-90,rp=(815,494),dx=150,sw=132,head=-4,lf=14,lb=-4,gnd=True))
def mrab():                                              # 照原作：灰白、圓頭尖耳、細手細腳、大腳掌、紅尾巴。原圖面向左（角度、dx 跟別隻相反）：b 蹲著、c 躍起飛踢。走路是一跳一跳的
    f='mrab3_8503.png'; U=440; GY=465
    B_=Rig(f,(420,750),565,GY,U,dict(
        ears=([(476,176),(482,120),(520,58),(572,66),(570,122),(522,160),(502,182)],(494,172),dict(r=70,par='head',keep=14)), head=([(422,165),(482,150),(520,158),(566,198),(564,244),(532,262),(506,287),(422,287)],(538,246),dict(r=16,keep=24)), tail=([(668,322),(748,322),(748,374),(668,374)],(672,357),dict(r=70,z=-1,keep=8))),flip=True)
    C_=Rig(f,(790,1160),975,GY,U,dict(
        ears=([(922,146),(928,92),(975,42),(1032,42),(1028,92),(992,140),(966,156)],(956,148),dict(r=70,keep=14)), tail=([(1050,342),(1152,342),(1152,382),(1050,382)],(1054,360),dict(r=70,z=-1,keep=8)), arm=([(1008,222),(1060,238),(1142,278),(1142,332),(1070,328),(1040,287),(1008,277)],(1006,250),dict(r=14,keep=18))),flip=True)
    b=lambda **q:dict(rig='b',**q); c=lambda **q:dict(rig='c',**q); hop=[b(sy=.95,ears=6),b(sy=1.07,lean=-9,ears=16),c(dy=-30,rot=7,ears=14,tail=14),c(dy=-54,ears=6,arm=-8),c(dy=-46,rot=-5,ears=-6,arm=-14,tail=-10),c(dy=-18,rot=-9,ears=-12,arm=-18,tail=-16),b(sy=.87,sx=1.04,ears=-12,head=-6),b(sy=.93,ears=-2)]
    def ash(C,al): l=C.mean(2,keepdims=True); r,g,b_=C[...,0],C[...,1],C[...,2]; w=np.where((r-g)>70,0,.45)[...,None]; return (C*(1-w)+l*np.array([1.01,1.0,.93])*w)*np.array([.93,.93,.90]),al
    return dict(rig={'b':B_,'c':C_},colors=48,post=ash,idle=lambda t:b(sy=1.02+.03*s_(t),head=3*s_(t,1,.1),ears=6*s_(t,1,.2),tail=12*s_(t)),walk=lambda t:hop[int(t*8+.01)],
        W=[b(sy=.96,ears=8),b(sy=.90,sx=1.03,ears=18,lean=3),b(sy=.84,sx=1.05,ears=28,lean=5,tail=-14),b(sy=.81,sx=1.06,ears=32,lean=6,tail=-18),b(sy=.82,sx=1.06,ears=30,lean=6,tail=-12),b(sy=.81,sx=1.06,ears=33,lean=6,tail=-18),b(sy=.82,sx=1.06,ears=30,lean=6,tail=-12),b(sy=.81,sx=1.06,ears=33,lean=6,tail=-18)],
        X=[c(dy=-26,dx=-12,rot=8,ears=16,tail=14),c(dy=-50,dx=-38,ears=10),c(dy=-42,dx=-58,rot=-7,ears=-6,arm=-16),c(dy=-38,dx=-60,rot=-8,ears=-8,arm=-16),c(dy=-18,dx=-48,rot=-6,ears=-12,arm=-10),b(sy=.87,dx=-30,ears=-12),b(sy=.96,dx=-12,ears=-4),b()],
        H=b(lean=20,dx=16,head=12,ears=-24,tail=24),bounce=8,FM=b(rot=48,rp=(600,465),dx=-60,dy=-24,ears=-20,head=14,bg=True),F=b(rot=98,rp=(600,465),dx=-150,ears=-64,head=30,tail=(0,.2,.2),gnd=True))
def biggest1(q): l,n=ndi.label(q); return l==1+np.argmax(ndi.sum(q,l,range(1,n+1)))
BEASTS={f.__name__:f for f in (clam,mcap,mbird,mworm,mbeet,mshrimp,mleaf,mmoth,mmant,mgob,mrab,mbrute,mgarg,mgold,mrat,mwitch,mguard,msala)}
