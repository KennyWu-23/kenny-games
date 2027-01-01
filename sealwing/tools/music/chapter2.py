# 第一章後段（影片 5～10）的四首，全部是新旋律。速度、調性、節奏的重音照錄影量到的，旋律、和弦、鼓點重新寫。發聲和混音用 cave.py 的
#   〈賽比斯的午後〉village：鄉下村子。100 拍、C 大調，吉他撥「3＋3＋2」，陶笛唱、小提琴回答
#   〈水面下的名字〉spring：吳利特泉。60 拍、A 小調，豎琴一直往上爬，人聲和鋼片琴像水面的光
#   〈篷車與營火〉gypsy：吉普賽人的營地。160 拍、A 和聲小調，吉他「咚、恰、恰、恰」、手鼓，小提琴和手風琴輪流
#   〈追影〉escape：首都的夜逃和佩莉亞戰。170 拍、升 G 小調，低音半音半音往下爬，弦樂不停地跑，圓號壓在上面
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter2.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
N=C.n
def M(s):                                       # 'E5:1.5 G5:.5 -:1' → [(音,拍)…]
    o=[]
    for q in s.split(): p,d=q.split(':'); o.append((None if p=='-' else p,float(d)))
    return o
def octv(m,k): return [(p and p[:-1]+str(int(p[-1])+k),d) for p,d in m]
def village():
    start(100,{'gtr':(25,0,.34,.34,-.24),'pizz':(45,0,.28,.18,.2),'low':(32,0,.16,.26,0),'oca':(79,0,.5,.24,.10),'fid':(40,0,.5,.17,-.12),'clar':(71,0,.5,.16,.22),'str':(48,0,.55,.13,-.05),'glock':(9,0,.6,.10,.34),'shake':(0,128,.18,.13,.32),'drum':(116,0,.26,.16,0)})
    X={'C':('C2',['G3','C4','E4','G4']),'G':('G1',['G3','B3','D4','G4']),'Am':('A1',['A3','C4','E4','A4']),'Em':('E2',['G3','B3','E4','G4']),'F':('F1',['A3','C4','F4','A4']),'Dm':('D2',['A3','D4','F4','A4']),'E':('E2',['G#3','B3','E4','G#4'])}
    def bar(b,c,hot=1.0,odd=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<31 else 0)
        for x,q,v in ((0,0,86),(1.5,7,62),(2,0,74),(3.5,7,56)): add('low',b+x,.9 if x in(0,2) else .45,r+q,v*hot)
        for k in range(16): add('gtr',b+k*.25,.8,t[(0,2,3,1,2,3,0,3,2,1,3,2,0,3,1,2)[k]],(78 if k in(0,8) else 66 if k in(3,6,11,14) else 44)*hot)
        for k in (1.5,3.5) if not odd else (1.5,3,3.5): add('pizz',b+k,.4,N(t[2])+12,54*hot)
        for k in range(8): add('shake',b+k*.5,.1,70,(58 if k%2 else 40)*hot)
        for x,p,v in ((0,36,70),(1.5,48,46),(2,36,58),(3,48,54)): add('drum',b+x,.4,p,v*hot)
    A='C G Am Em F C Dm G'.split(); A2='C G Am Em F G C C'.split(); B='F G Em Am F Dm G E'.split()
    MA=M('E5:1.5 G5:.5 E5:1 C5:1 D5:1.5 B4:.5 G4:2 C5:1.5 E5:.5 A5:1 G5:1 E5:3 -:1 F5:1.5 A5:.5 G5:1 F5:1 E5:1.5 C5:.5 G4:2 A4:1 D5:1 F5:1.5 E5:.5 D5:3 -:1')
    MA2=M('E5:1.5 G5:.5 E5:1 C5:1 D5:1.5 G5:.5 B5:2 C6:1.5 B5:.5 A5:1 E5:1 G5:3 -:1 A5:1.5 C6:.5 A5:1 F5:1 G5:1.5 F5:.5 D5:1 B4:1 C5:3 G4:1 C5:3 -:1')
    MB=M('A4:1 C5:1 F5:1.5 E5:.5 D5:2 B4:2 G4:1 B4:1 E5:1.5 D5:.5 C5:3 -:1 A4:1 C5:1 A5:1.5 G5:.5 F5:2 D5:2 G5:1.5 A5:.5 B5:2 G#5:3 -:1')
    b=0
    for sec,(P,m,who) in enumerate(((A,MA,'oca'),(A2,MA2,'oca'),(B,MB,'fid'),(A2,MA2,'oca'))):
        for i,c in enumerate(P):
            bar(b+i*4,c,.92 if sec==0 else 1,i%4==3)
            if sec: [add('str',b+i*4,4.1,p,40 if sec<3 else 48) for p in X[c][1][1:]]
        run(who,b,m,86); sec==3 and run('fid',b,octv(m,-1),62); sec==2 and run('clar',b,octv(m,-1),58)
        if sec in(0,1,3):                      # 小提琴在句子的空白回答
            for x,q in ((14,'G5:.5 B5:.5 G5:.5 E5:.5'),(30,'B4:.5 D5:.5 G5:.5 B5:.5' if sec==0 else 'E5:.5 G5:.5 C6:.5 G5:.5')): run('clar',b+x,M(q),56)
        for x,p in ((7,'D6'),(7.5,'G6'),(23,'E6'),(23.5,'G6')): sec%2 and add('glock',b+x,1.5,p,54)
        b+=32
    return b
def spring():
    start(60,{'harp':(46,0,.62,.32,-.18),'cel':(8,0,.7,.22,.26),'choir':(52,0,.8,.15,.05),'flute':(73,0,.7,.17,.10),'str':(48,0,.7,.13,-.06),'low':(43,0,.4,.18,0),'box':(10,0,.75,.12,-.34),'pad':(89,0,.6,.06,0)})
    X={'Am':('A2',['E3','A3','C4','E4']),'F':('F2',['C3','F3','A3','E4']),'C':('C2',['G2','E3','G3','D4']),'Dm':('D2',['A2','F3','A3','E4']),'Em':('E2',['B2','G3','B3','D4']),'G':('G2',['D3','G3','B3','E4']),'E':('E2',['B2','G#3','B3','D4'])}
    def bar(b,c,hot=1.0,up=True):
        lo,t=X[c]; add('low',b,4.1,lo,60*hot); s=[N(lo),N(t[0]),N(t[1]),N(t[2]),N(t[3]),N(t[1])+12,N(t[2])+12,N(t[3])+12]
        s=s+s[::-1] if up else (s[:4]+s[2:6])*2
        for k,p in enumerate(s): add('harp',b+k*.25,2.2,p,(72 if k==0 else 56 if k%4==0 else 42)*hot)
        add('pad',b,4.2,N(t[1])+12,34)
    A='Am F C Em F C Dm E'.split(); B='F G Am Em F G C E'.split()
    MA=M('E5:2 A5:1 B5:1 C6:3 A5:1 G5:2 E5:1 D5:1 E5:4 F5:1 A5:1 C6:2 B5:1 G5:1 E5:2 F5:1.5 E5:.5 D5:2 E5:3 -:1')
    MB=M('A5:2 C6:1 F6:1 E6:2 D6:2 C6:1.5 B5:.5 A5:2 G5:3 -:1 A5:1 B5:1 C6:2 D6:1.5 E6:.5 B5:2 C6:2 G5:2 G#5:3 -:1')
    for i,c in enumerate(('Am','F')): bar(i*4,c,.86)
    b=8
    for sec,(P,m,who) in enumerate(((A,MA,'cel'),(B,MB,'flute'),(A,MA,'choir'))):
        for i,c in enumerate(P):
            bar(b+i*4,c,.94+.03*sec); [add('choir',b+i*4,4.2,p,(34,44,50)[sec]) for p in X[c][1][1:]]
            if sec: [add('str',b+i*4,4.2,p,42) for p in X[c][1][:3]]
            if i%2: [add('box',b+i*4+2+k*.5,2,N(X[c][1][(3,2,1)[k]])+24,50) for k in range(3)]
        run(who,b,m,80); who=='choir' and run('cel',b,m,64); who=='flute' and run('cel',b,octv(m,0),40); b+=32
    for i,c in enumerate(('Am','E')): bar(b+i*4,c,.84)
    return b+8
def gypsy():
    start(160,{'gtr':(24,0,.26,.30,-.26),'gt2':(25,0,.26,.20,.28),'low':(32,0,.12,.32,0),'vln':(40,0,.42,.26,-.06),'acc':(21,0,.38,.17,.18),'clar':(71,0,.42,.18,.1),'str':(48,0,.5,.12,0),'tamb':(0,128,.2,.10,.34),'clap':(0,128,.24,.09,-.3),'drum':(116,0,.24,.24,0)})
    X={'Am':('A1',['A3','C4','E4']),'E':('E2',['G#3','B3','E4']),'Dm':('D2',['A3','D4','F4']),'F':('F1',['A3','C4','F4']),'C':('C2',['G3','C4','E4']),'G':('G1',['G3','B3','D4'])}
    def bar(b,c,hot=1.0,clap=False,i=0):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<31 else 0); add('low',b,.8,r,98*hot); add('low',b+2,.8,r+(7 if i%2==0 else -5),88*hot)
        for x in (1,1.5,3,3.5) if i%4==3 else (1,3,3.5):
            for k,p in enumerate(t): add('gtr',b+x+.012*k,.30,p,(74 if x in(1,3) else 50)*hot)
        for k in range(8): add('gt2',b+k*.5,.4,N(t[(0,1,2,1,0,2,1,2)[k]])+12,(52 if k%2==0 else 38)*hot)
        add('drum',b,.4,36,84*hot); add('drum',b+1.5,.3,45,54*hot); add('drum',b+2,.4,38,70*hot); add('drum',b+3.5,.3,45,58*hot)
        for k in range(8): add('tamb',b+k*.5,.1,54,(74 if k in(2,6) else 40)*hot)
        if clap: [add('clap',b+x,.1,39,v*hot) for x,v in ((1,70),(3,76),(3.5,50))]
    A='Am Am E Am Dm Am E Am'.split(); A2='Am Am E Am Dm Am E Am'.split(); B='F C Dm Am F C E E'.split(); D='Dm Dm Am Am E E Am Am'.split()
    MA=M('A5:1 B5:.5 C6:.5 B5:1 A5:1 E5:1 A5:.5 B5:.5 C6:2 B5:1 C6:.5 B5:.5 G#5:1 E5:1 A5:3 -:1 D6:1 C6:.5 B5:.5 A5:1 F5:1 E5:1 A5:1 C6:2 B5:.5 C6:.5 B5:.5 A5:.5 G#5:1 B5:1 A5:3 -:1')
    MA2=M('E6:1 D6:.5 C6:.5 B5:1 A5:1 C6:1 B5:.5 A5:.5 E5:2 G#5:.5 A5:.5 B5:1 D6:1 B5:1 C6:3 -:1 F6:1 E6:.5 D6:.5 C6:1 A5:1 E6:1 C6:1 A5:2 G#5:.5 A5:.5 B5:.5 C6:.5 D6:.5 B5:.5 G#5:1 A5:3 -:1')
    MB=M('C5:2 F5:1 A5:1 G5:2 E5:2 F5:1.5 E5:.5 D5:2 E5:3 -:1 A5:2 C6:1 A5:1 G5:2 C6:2 B5:1 G#5:1 E5:1 F5:1 G#5:3 -:1')
    MD=M('F5:.5 E5:.5 D5:1 F5:1 A5:1 D6:1 C6:.5 B5:.5 A5:2 E5:.5 D5:.5 C5:1 E5:1 A5:1 C6:1 B5:.5 A5:.5 E5:2 D5:.5 E5:.5 G#5:1 B5:1 D6:1 E6:1 D6:.5 C6:.5 B5:2 A5:1 E5:1 A5:1 C6:1 A5:2 -:2')
    b=0
    for sec,(P,m,who,h) in enumerate(((A,MA,'vln',.9),(A2,MA2,'vln',1),(B,MB,'acc',.92),(D,MD,'clar',.96),(A,MA,'vln',1.04),(A2,MA2,'vln',1.08))):
        for i,c in enumerate(P):
            bar(b+i*4,c,h,sec in(1,4,5),i); sec in(2,3,5) and [add('str',b+i*4,4.05,p,44) for p in X[c][1]]
        run(who,b,m,92); sec in(4,5) and run('acc',b,octv(m,-1),70); sec==2 and run('clar',b,octv(m,-1),50); b+=32
    return b
def escape():
    start(170,{'run':(48,0,.34,.30,-.2),'spc':(45,0,.24,.22,.24),'low':(43,0,.2,.36,0),'bass':(38,0,.1,.14,0),'horn':(60,0,.5,.25,.12),'trp':(56,0,.42,.17,-.1),'str':(48,0,.5,.24,.05),'choir':(52,0,.6,.12,0),'wood':(68,0,.5,.18,-.16),'taiko':(116,0,.3,.36,0),'tom':(117,0,.24,.20,-.16),'hat':(0,128,.14,.26,.3),'kit':(0,128,.24,.24,.04),'cym':(0,128,.3,.18,-.2)})
    X={'G#m':('G#1',['G#3','B3','D#4','G#4']),'F#':('F#1',['F#3','A#3','C#4','F#4']),'F':('F1',['G#3','B3','D4','F4']),'E':('E2',['G#3','B3','E4','G#4']),'D':('D2',['A3','D4','F#4','A4']),'C#m':('C#2',['G#3','C#4','E4','G#4']),'D#':('D#2',['G3','A#3','D#4','G4']),'B':('B1',['F#3','B3','D#4','F#4']),'A':('A1',['A3','C#4','E4','A4'])}
    def bar(b,c,hot=1.0,arp=1,i=0,fill=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<28 else 0)
        for k in range(8):
            a=k in(0,3,6); add('low',b+k*.5,.42,r,(104 if a else 66)*hot); add('bass',b+k*.5,.4,r,(96 if a else 66)*hot)
            if arp: add('run',b+k*.5,.40,N(t[(0,2,1,3,2,1,3,2)[k]])+12*(arp-1),(86 if a else 60)*hot); add('spc',b+k*.5+.25,.3,N(t[(2,1,3,2,1,3,2,1)[k]])+12*(arp-1),46*hot)
            add('hat',b+k*.5,.1,42,(60 if k%2==0 else 40)*hot)
        for k,v in ((0,118),(3,92),(6,102)): add('taiko',b+k*.5,.5,36 if k==0 else 41,v*hot)
        add('kit',b+1,.3,40,92*hot); fill or add('kit',b+3,.3,40,104*hot); add('tom',b+1,.3,45,62*hot); add('tom',b+3,.3,43,78*hot)
        if fill: [add('tom',b+2+k*.25,.25,(50,48,47,45,43,41,40,38)[k],76+5*k) for k in range(8)]
        if i%4==0: add('cym',b,3,49 if i==0 else 57,(96 if i==0 else 70)*hot)
    V='G#m G#m F# F# F F E D#'.split(); A='G#m F# E D# G#m B C#m D#'.split(); B='E F# D#  G#m C#m A D D#'.split()
    MA=M('G#5:1.5 D#5:1.5 G#5:1 A#5:1.5 F#5:1.5 C#5:1 B5:3 G#5:1 A#5:1.5 G5:1.5 D#5:1 G#5:1.5 B5:1.5 D#6:1 C#6:1.5 B5:1.5 F#5:1 E5:1.5 G#5:1.5 C#6:1 A#5:3 -:1')
    MB=M('G#5:3 B5:1 A#5:3 C#6:1 D#6:1.5 A#5:1.5 G5:1 G#5:3 D#5:1 E5:1.5 G#5:1.5 C#6:1 E6:1.5 C#6:1.5 A5:1 D6:1.5 A5:1.5 F#5:1 G5:3 -:1')
    b=0
    for i,c in enumerate(V): bar(b+i*4,c,.86+.02*i,1,i,i==7); add('str',b+i*4,4.05,X[c][1][3],50+3*i)
    run('wood',b,M('-:8 A#4:.5 C#5:.5 F#5:3 -:4 B4:.5 D5:.5 F5:3 -:4 G4:.5 A#4:.5 D#5:3'),70); b+=32
    for sec,(P,m,who,h) in enumerate(((A,MA,'horn',.98),(B,MB,'str',1.0),(V,None,None,.92),(A,MA,'horn',1.04),(B,MB,'horn',1.06))):
        for i,c in enumerate(P):
            bar(b+i*4,c,h,2 if sec==1 else 1,i,i==7)
            if sec!=2: [add('choir',b+i*4,4.05,p,52) for p in X[c][1][1:]]
            else:                             # 喘一口氣：銅管敲「3＋3＋2」，其他人不唱
                for k in (0,3,6): [add('trp',b+i*4+k*.5,.35,p,84 if i%2==0 else 62) for p in X[c][1][:3]]
        if m: run(who,b,octv(m,-1) if who=='horn' else m,98 if who=='horn' else 88); sec in(3,4) and (run('str',b,m,86),run('trp',b,octv(m,-1),70)); sec==0 and run('wood',b,m,56)
        b+=32
    return b
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
