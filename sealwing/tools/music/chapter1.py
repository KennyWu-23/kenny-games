# 第一章後半的五首，全部是新旋律。速度、調性、低音走法照錄影量到的，旋律、和弦、鼓點重新寫。發聲和混音用 cave.py 的
#   〈夜半的黑影〉night：據點夜裡、陷害、躲守衛、黑騎士。110 拍、B 小調，低音像心跳，重音固定「3＋3＋2」
#   〈阿德修道院〉abbey：80 拍的三拍子、A 小調，低音一階一階往下走，豎琴分散和弦
#   〈馬達里〉madali：110 拍、B 小調，吉他和手鼓「3＋3＋2」，笛子和小提琴輪流唱
#   〈祝福〉chapel：教堂。92 拍、E 小調，管風琴和人聲
#   〈耶林的夜〉yelin：120 拍，低音四下、分散和弦一拍三個音，兩邊疊在一起
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter1.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
N=C.n
dn=lambda m,k=1:[(p and p[:-1]+str(int(p[-1])-k),d) for p,d in m]
def night():
    start(110,{'low':(43,0,.12,.36,0),'pizz':(45,0,.26,.24,.18),'harp':(46,0,.36,.20,-.26),'trem':(44,0,.55,.15,.06),'str':(48,0,.5,.17,-.08),'oboe':(68,0,.5,.24,.10),'horn':(60,0,.6,.18,.22),'choir':(52,0,.6,.08,0),'drum':(116,0,.30,.34,0),'tom':(117,0,.24,.16,-.14),'tick':(0,128,.16,.07,.34)})
    X={'Bm':('B1',['B2','F#3','B3','D4']),'G':('G1',['B2','G3','B3','D4']),'A':('A1',['A2','E3','A3','C#4']),'F#':('F#1',['A#2','F#3','A#3','C#4']),'D':('D2',['A2','F#3','A3','D4']),'Em':('E2',['B2','G3','B3','E4'])}
    def bar(b,c,hot=1.0,arp=True):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        for k in range(8): add('low',b+k*.5,.34,r+(12 if k==6 else 0),(100 if k==0 else 92 if k in(3,6) else 58)*hot)      # 心跳：第 0、3、6 個半拍重
        if arp:
            for k in range(16): add('harp',b+k*.25,.5,N(t[(0,2,3,1,2,3,0,2,3,1,2,3,0,3,2,3)[k]])+12,(66 if k in(0,6,12) else 40)*hot)
            for k in (0,3,6): add('pizz',b+k*.5,.4,t[3],(72 if k==0 else 60)*hot)
    def beat(b,hot=1.0,fill=False):
        for k in (0,3,6): add('drum',b+k*.5,.6,36 if k==0 else 41,(112 if k==0 else 92)*hot)
        for k in range(8): add('tick',b+k*.5,.1,42,(62 if k%2==0 else 40)*hot)
        if fill: [add('tom',b+3+k*.25,.2,(48,47,43,41)[k],64+8*k) for k in range(4)]
    A='Bm Bm G A Bm Bm Em F#'.split(); B='G A Bm Bm Em G F# F#'.split()
    MA=[('F#5',1.5),('B5',1.5),('A5',1),('F#5',3),('E5',1),('D5',1.5),('G5',1.5),('F#5',1),('E5',3),('C#5',1),('D5',1.5),('F#5',1.5),('B5',1),('C#6',1.5),('B5',1.5),('F#5',1),('G5',1.5),('E5',1.5),('B4',1),('C#5',3),(None,1)]
    MB=[('B5',3),('D6',1),('C#6',1.5),('A5',1.5),('E5',1),('F#5',3),('D5',1),('F#5',1.5),('B5',1.5),('D6',1),('E6',1.5),('D6',1.5),('B5',1),('D6',1.5),('B5',1.5),('G5',1),('A#5',3),('C#6',1),('A#5',2.5),(None,1.5)]
    for i in range(4): bar(i*4,'Bm',.8+.06*i,i>1); beat(i*4,.7+.08*i,i==3); add('trem',i*4,4.1,'F#4',40+5*i)
    b=16
    for i,c in enumerate(A): bar(b+i*4,c); beat(b+i*4,.92,i==7); [add('trem',b+i*4,4.1,p,46) for p in X[c][1][2:]]
    run('oboe',b,MA,86); b+=32
    for i,c in enumerate(B): bar(b+i*4,c,1.03); beat(b+i*4,1,i in(3,7)); [add('str',b+i*4,4.1,p,56) for p in X[c][1][1:]]; add('choir',b+i*4,4.1,N(X[c][1][3])+12,44)
    run('horn',b,dn(MB),84); run('str',b,MB,66); b+=32
    for i,c in enumerate('Bm Bm Bm Bm'.split()): bar(b+i*4,c,.84,True); beat(b+i*4,.76,i==3); [add('trem',b+i*4,4.1,p,44+3*i) for p in ('D4','F#4')]
    return b+16
def abbey():
    start(80,{'harp':(46,0,.5,.32,-.16),'org':(19,0,.6,.09,0),'choir':(52,0,.7,.13,.06),'rec':(74,0,.6,.26,.10),'str':(48,0,.6,.15,-.08),'low':(32,0,.2,.22,0),'oboe':(68,0,.55,.18,-.2),'bell':(14,0,.8,.06,.3)})
    X={'Am':('A2',['A3','C4','E4']),'E':('G#2',['B3','E4','G#4']),'F':('F2',['A3','C4','F4']),'C':('E2',['G3','C4','E4']),'Dm':('D2',['A3','D4','F4']),'Am2':('A2',['A3','C4','E4']),'E7':('E2',['G#3','D4','E4']),'G':('G2',['G3','B3','D4']),'Em':('E2',['G3','B3','E4'])}
    def bar(b,c,hot=1.0):
        lo,t=X[c]; add('low',b,2.8,lo,78*hot)
        for k,p in enumerate((lo,t[0],t[1],t[2],t[1],t[0])): add('harp',b+k*.5,1.6,N(p)+(12 if k else 0),(76 if k==0 else 54)*hot)
    A='Am Em F C Dm Am E7 E7'.split(); A2='Am G F C Dm E Am2 Am2'.split(); B='F G Em Am F Dm E E7'.split()
    MA=[('E5',2),('A5',1),('G5',2),('E5',1),('F5',2),('A5',1),('G5',3),('F5',2),('E5',1),('C5',2),('E5',1),('D5',1),('C5',1),('B4',1),('B4',2),(None,1)]
    MA2=[('E5',2),('A5',1),('B5',2),('G5',1),('A5',2),('C6',1),('G5',3),('F5',1),('A5',1),('D6',1),('C6',1),('B5',1),('G#5',1),('A5',3),('A5',2),(None,1)]
    MB=[('C6',2),('A5',1),('B5',2),('G5',1),('G5',2),('B5',1),('C6',3),('A5',2),('F5',1),('D5',1),('F5',1),('A5',1),('G#5',3),('E5',2),(None,1)]
    for i,c in enumerate(('Am','Am')): bar(i*3,c,.8+.1*i)
    b=6
    for sec,(P,M,who) in enumerate(((A,MA,'rec'),(A2,MA2,'rec'),(B,MB,'oboe'),(A2,MA2,'rec'))):
        for i,c in enumerate(P):
            bar(b+i*3,c,.94+.04*sec); [add('choir',b+i*3,3.1,p,48 if sec else 30) for p in X[c][1]]
            if sec: [add('str',b+i*3,3.1,p,44+4*sec) for p in X[c][1]]
            if sec==2: [add('org',b+i*3,3.05,N(p)-12,50) for p in X[c][1]]
            if i%4==0: add('bell',b+i*3,3,N(X[c][1][2])+24,50)
        run(who,b,M,80+3*sec)
        if sec==3: run('str',b,dn(M),56)
        b+=24
    return b
def madali():
    start(110,{'gtr':(24,0,.34,.30,-.24),'low':(32,0,.18,.28,0),'flute':(73,0,.5,.24,.12),'fid':(110,0,.46,.17,-.16),'acc':(21,0,.4,.12,.26),'pizz':(45,0,.26,.20,.2),'drum':(116,0,.24,.24,0),'tom':(117,0,.2,.14,-.1),'tamb':(0,128,.2,.11,.32),'str':(48,0,.5,.12,0)})
    X={'Bm':('B1',['B3','D4','F#4']),'G':('G1',['B3','D4','G4']),'A':('A1',['A3','C#4','E4']),'D':('D2',['A3','D4','F#4']),'Em':('E2',['B3','E4','G4']),'F#m':('F#1',['A3','C#4','F#4']),'F#':('F#1',['A#3','C#4','F#4'])}
    def bar(b,c,hot=1.0):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<31 else 0)
        for k,q in ((0,0),(3,7 if c!='D' else 0),(6,0)): add('low',b+k*.5,1.3,r+q,(88 if k==0 else 74)*hot)
        for k in range(8):
            if k in(0,3,6): [add('gtr',b+k*.5+j*.012,.9,p,(80 if k==0 else 70)*hot) for j,p in enumerate(t)]
            else: add('gtr',b+k*.5,.5,N(t[(k*2)%3])+(12 if k%2 else 0),46*hot)
    def beat(b,hot=1.0,fill=False):
        for k,p,v in ((0,36,96),(3,43,74),(4,38,64),(6,43,82)): add('drum',b+k*.5,.4,p,v*hot)
        for k in range(8): add('tamb',b+k*.5,.1,54,(68 if k in(0,3,6) else 38)*hot)
        if fill: [add('tom',b+3+k*.25,.2,(50,48,45,48)[k],62+5*k) for k in range(4)]
    A='Bm G A Bm D G A F#'.split(); A2='Bm G A D Em G F# Bm'.split(); B='G A D Bm Em A F# F#'.split()
    MA=[('F#5',.75),('B5',.75),('C#6',.5),('D6',1),('B5',1),('D6',.75),('B5',.75),('G5',.5),('B5',2),('C#6',.75),('A5',.75),('E5',.5),('A5',1),('C#6',1),('B5',3),(None,1),
        ('F#5',.75),('A5',.75),('D6',.5),('F#6',1),('D6',1),('E6',.75),('D6',.75),('B5',.5),('G5',2),('A5',.75),('C#6',.75),('E6',.5),('D6',1),('C#6',1),('A#5',1),('C#6',1),('F#5',1),(None,1)]
    MA2=[('F#5',.75),('B5',.75),('C#6',.5),('D6',1),('F#6',1),('G6',.75),('F#6',.75),('D6',.5),('B5',2),('C#6',.75),('E6',.75),('A5',.5),('C#6',1),('E6',1),('D6',3),(None,1),
         ('G5',.75),('B5',.75),('E6',.5),('D6',1),('B5',1),('D6',.75),('B5',.75),('G5',.5),('B5',1),('D6',1),('C#6',.75),('A#5',.75),('F#5',.5),('A#5',1),('C#6',1),('B5',3),(None,1)]
    MB=[('B5',2),('G5',1),('B5',1),('C#6',2),('A5',1),('C#6',1),('D6',1.5),('C#6',.5),('A5',2),('B5',3),('F#5',1),('G5',1.5),('A5',.5),('B5',2),('C#6',1.5),('B5',.5),('A5',2),('A#5',2),('C#6',2),('F#5',3),(None,1)]
    for i,c in enumerate(('Bm','A')): bar(i*4,c,.86); beat(i*4,.7+.2*i,i==1)
    b=8
    for sec,(P,M,who) in enumerate(((A,MA,'flute'),(A2,MA2,'fid'),(B,MB,'acc'),(A2,MA2,'flute'))):
        for i,c in enumerate(P):
            bar(b+i*4,c,.92 if sec==2 else 1); beat(b+i*4,.8 if sec==2 else 1,i==7)
            if sec: [add('str',b+i*4,4.1,p,42+4*sec) for p in X[c][1]]
            if sec in(1,3): [add('pizz',b+k*.5+i*4,.4,N(X[c][1][(k+1)%3])+12,52) for k in (1,2,4,5,7)]
        run(who,b,M,84)
        if sec==1: run('flute',b,M,50)
        if sec==2: run('fid',b,dn(M),52)
        if sec==3: run('fid',b,dn(M),58)
        b+=32
    return b
def chapel():
    start(92,{'org':(19,0,.8,.18,0),'reed':(20,0,.7,.08,.1),'choir':(52,0,.8,.18,-.06),'str':(48,0,.7,.12,.1),'bell':(14,0,.9,.08,.28),'low':(19,0,.7,.20,0)})
    X={'Em':('E2',['G3','B3','E4']),'G':('G2',['G3','B3','D4']),'C':('C2',['G3','C4','E4']),'D':('D2',['F#3','A3','D4']),'Am':('A2',['A3','C4','E4']),'B':('B1',['F#3','B3','D#4']),'Bm':('B1',['F#3','B3','D4'])}
    P1='Em Em G D C G Am B'.split(); P2='C D Bm Em Am Em B Em'.split()
    M1=[('E5',2),('F#5',1),('G5',1),('B5',3),('A5',1),('G5',2),('D5',2),('F#5',3),(None,1),('G5',2),('E5',1),('C5',1),('D5',2),('B4',2),('C5',2),('E5',1),('A5',1),('F#5',3),(None,1)]
    M2=[('E5',2),('G5',1),('C6',1),('A5',2),('F#5',2),('D5',2),('F#5',1),('B5',1),('G5',3),(None,1),('C6',2),('B5',1),('A5',1),('G5',2),('E5',2),('F#5',2),('D#5',2),('E5',4)]
    b=0
    for k,(P,M) in enumerate(((P1,M1),(P2,M2),(P1,M1),(P2,M2))):
        for i,c in enumerate(P):
            lo,t=X[c]; add('low',b+i*4,4.05,lo,64); [add('org',b+i*4,4.05,p,54+4*(k>1)) for p in t]; [add('choir',b+i*4,4.05,p,34+14*(k>0)) for p in t]
            if k==3: [add('str',b+i*4,4.05,p,50) for p in t]
            if i%4==0: add('bell',b+i*4,4,N(t[2])+24,56)
        run('org' if k%2==0 else 'choir',b,M,74); run('reed',b,M,50 if k>1 else 34); b+=32
    return b
def yelin():
    start(120,{'pno':(0,0,.42,.26,-.14),'vib':(11,0,.6,.15,.24),'low':(32,0,.2,.30,0),'str':(48,0,.6,.16,-.06),'horn':(69,0,.55,.24,.10),'cel':(42,0,.5,.18,-.12),'kick':(116,0,.22,.14,0),'hat':(0,128,.16,.06,.3),'choir':(52,0,.7,.08,.04)})
    X={'C':('C2',['G3','C4','E4','B4']),'Am':('A1',['A3','C4','E4','G4']),'G':('G1',['G3','B3','D4','A4']),'F':('F1',['A3','C4','E4','G4']),'Em':('E2',['G3','B3','D4','F#4']),'Dm':('D2',['A3','C4','F4','A4']),'E':('E2',['G#3','B3','D4','E4'])}
    def bar(b,c,hot=1.0):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<31 else 0)
        for k,q,v in ((0,0,86),(1,0,54),(2,7,72),(3,0,54)): add('low',b+k,.9,r+q,v*hot)
        for k in range(12): add('pno',b+k/3,1.0,N(t[(0,1,2,3,2,1)[k%6]])+(12 if k%6==3 else 0),(66 if k%3==0 else 44)*hot)      # 一拍三個音
    def beat(b,hot=1.0):
        for k,v in ((0,84),(2,60)): add('kick',b+k,.4,36,v*hot)
        for k in range(4): add('hat',b+k,.1,42,(40 if k%2==0 else 62)*hot)
    A='C C Am G C F G G'.split(); B='Am Em F C Dm Am E E'.split(); A2='C G Am Em F C G C'.split()
    MA=[('G4',2),('E5',2),('D5',3),('C5',1),('C5',2),('A4',2),('B4',3),(None,1),('G4',2),('E5',2),('F5',2),('A5',2),('G5',2),('D5',2),('D5',3),(None,1)]
    MB=[('A5',3),('G5',1),('G5',2),('B4',2),('C5',2),('F5',2),('E5',3),(None,1),('D5',2),('F5',2),('E5',2),('C5',2),('B4',2),('D5',2),('G#4',3),(None,1)]
    MA2=[('G5',2),('E5',1),('C5',1),('D5',3),('B4',1),('C5',2),('E5',2),('B4',3),(None,1),('A4',2),('C5',1),('F5',1),('E5',2),('G5',2),('D5',2),('B4',2),('C5',3),(None,1)]
    for i in range(2): bar(i*4,'C',.84+.08*i)
    b=8
    for sec,(P,M,who) in enumerate(((A,MA,'horn'),(B,MB,'cel'),(A2,MA2,'horn'),(B,MB,'cel'),(A2,MA2,'horn'))):
        for i,c in enumerate(P):
            bar(b+i*4,c,.96); beat(b+i*4,.8 if sec==0 else 1)
            if sec: [add('str',b+i*4,4.1,p,46) for p in X[c][1][:3]]
            if sec>2: add('choir',b+i*4,4.1,N(X[c][1][2])+12,44)
            if i%2==1: [add('vib',b+i*4+2+k*.5,1.6,N(X[c][1][(3,2,1)[k]])+12,50) for k in range(3)]
        run(who,b,M,84); b+=32
    return b
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
