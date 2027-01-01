# 影片 12～15（西卡拉和聖地）的四首，全部是新旋律。發聲和混音用 cave.py 的
#   〈太平的村子〉sikara：92 拍的三拍子、G 大調。吉他和木笛，開朗得有點過頭；每一段的尾巴會飄來一個不該出現的和弦
#   〈聖地〉tower：塔裡面。72 拍的三拍子、升 C 小調，管風琴壓著低音，鋼片琴一圈一圈地轉，人聲很遠
#   〈光的裡面〉void：別的次元、夢裡。60 拍，沒有鼓，玻璃和豎琴，和弦一直不落地
#   〈滅亡的經文〉altar：塔裡的頭目。158 拍、升 C 小調（第二音降低），管風琴快速的琶音加上人聲的長音
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter4.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
from chapter2 import M,octv
N=C.n
def sikara():
    start(92,{'gtr':(24,0,.5,.30,-.16),'bass':(32,0,.3,.30,0),'flute':(74,0,.62,.28,.10),'oboe':(68,0,.6,.20,-.10),'str':(48,0,.6,.13,.05),'acc':(21,0,.55,.10,.22),'tam':(0,128,.3,.10,.25),'glk':(9,0,.66,.14,.3),'pad':(89,0,.6,.05,0)})
    X={'G':('G2',['D4','G4','B4']),'D':('F#2',['D4','F#4','A4']),'Em':('E2',['B3','E4','G4']),'C':('C2',['C4','E4','G4']),'GB':('B2',['D4','G4','B4']),'Am':('A2',['C4','E4','A4']),'D0':('D2',['C4','F#4','A4']),'B7':('B2',['D#4','F#4','A4']),'Cm':('C2',['C4','D#4','G4']),'Bm':('B2',['B3','D4','F#4']),'F':('F2',['C4','F4','A4']),'Ab':('G#2',['C4','D#4','G#4'])}
    def bar(b,c,hot=1.0,i=0,tam=True):
        lo,t=X[c]; add('bass',b,1.7,lo,78*hot); add('bass',b+2,.8,N(lo)+(7 if c not in('B7','D') else 0),52*hot)
        for k,p in enumerate((t[0],t[1],t[2],t[1],t[2],t[1])): add('gtr',b+k*.5,1.1,p,(66 if k==0 else 52 if k%2==0 else 42)*hot)
        if tam: add('tam',b+1,.2,54,46*hot); add('tam',b+2,.2,54,56*hot); i%4==3 and add('tam',b+2.5,.2,54,38*hot)
        [add('pad',b,3.1,p,26) for p in t[1:]]
    A='G D Em C GB Am D0 G G D Em B7 C Cm D0 G'.split(); B='Em Bm C G Am Em F D0 Em Bm C G Ab Ab D0 D0'.split()
    MA=M('B4:1.5 C5:.5 D5:1 A4:2 D5:1 G4:1.5 A4:.5 B4:1 E5:2 C5:1 D5:1 B4:1 G4:1 C5:1.5 B4:.5 A4:1 B4:1 A4:1 F#4:1 G4:3 B4:1.5 C5:.5 D5:1 F#5:2 D5:1 G5:1.5 F#5:.5 E5:1 D#5:2 B4:1 E5:1 G5:1 E5:1 D#5:1.5 C5:.5 G4:1 B4:1 A4:1 F#4:1 G4:3')
    MB=M('G5:1.5 F#5:.5 E5:1 D5:2 B4:1 C5:1.5 D5:.5 E5:1 D5:3 C5:1 E5:1 A5:1 G5:2 E5:1 F5:1.5 E5:.5 C5:1 D5:3 G5:1.5 F#5:.5 E5:1 D5:2 F#5:1 E5:1 D5:1 C5:1 B4:3 C5:1.5 D#5:.5 G#5:1 G5:1 D#5:1 C5:1 D5:2 A4:1 F#4:3')
    b=0
    for i,c in enumerate(('G','D','G','D')): bar(b+i*3,c,.85,i,i>1)
    b=12
    for sec,(P,m,who) in enumerate(((A,MA,'flute'),(B,MB,'oboe'),(A,MA,'flute'))):
        for i,c in enumerate(P):
            bar(b+i*3,c,.94+.04*sec,i); sec and [add('str',b+i*3,3.1,p,40) for p in X[c][1][:2]]
            if i%2 and sec!=1: [add('glk',b+i*3+1+k*.5,1.6,N(X[c][1][k])+12,36) for k in range(3)]
            if sec==2: [add('acc',b+i*3+x,.5,p,44) for x in (1,2) for p in X[c][1]]
        run(who,b,octv(m,1) if who=='flute' else m,82); who=='oboe' and run('flute',b,octv(m,1),38); sec==2 and run('oboe',b,m,54); b+=48
    for i,c in enumerate(('Ab','Ab','G','G')): bar(b+i*3,c,.8,i,False)      # 不該出現的和弦
    run('glk',b,M('D#6:1 C6:1 G#5:1 G5:3 D6:1 B5:1 G5:1 D5:3'),44); return b+12
def tower():
    start(72,{'org':(19,0,.8,.16,0),'low':(43,0,.45,.24,0),'cel':(8,0,.74,.24,.22),'choir':(52,0,.88,.18,-.05),'cello':(42,0,.62,.22,-.16),'drum':(116,0,.55,.22,0),'tub':(14,0,.8,.12,-.25),'harp':(46,0,.68,.14,.3)})
    X={'C#m':('C#2',['G#3','C#4','E4']),'A':('A1',['A3','C#4','E4']),'G#m':('G#1',['G#3','B3','D#4']),'F#m':('F#1',['A3','C#4','F#4']),'D':('D2',['A3','D4','F#4']),'G#':('G#1',['G#3','C4','D#4']),'E':('E2',['G#3','B3','E4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,3.1,lo,62*hot); add('org',b,3.1,lo,56*hot); [add('org',b,3.1,p,34*hot) for p in t]
        for k in range(6): add('cel',b+k*.5,1.8,N(t[(0,2,1,2,1,2)[k]])+12+(12 if k==3 else 0),(60 if k==0 else 44)*hot)
        i%2==0 and (add('drum',b,2,36,70*hot),add('drum',b+2.5,1,41,40*hot)); i%8==0 and add('tub',b,7,'C#4',66*hot)
    A='C#m C#m A G#m C#m F#m D G#'.split(); B='A E F#m C#m D A G# G#'.split()
    MA=M('G#4:2 C#5:1 B4:1.5 A4:.5 G#4:1 E5:2 C#5:1 D#5:3 C#5:1 E5:1 G#5:1 F#5:2 A4:1 F#5:1.5 E5:.5 D5:1 C5:3')
    MB=M('E5:2 C#5:1 B4:3 A4:1 C#5:1 F#5:1 E5:3 D5:1.5 F#5:.5 A5:1 G#5:1 E5:1 C#5:1 D#5:3 C5:2 G#4:1')
    b=0
    for i in range(4): bar(b+i*3,'C#m' if i%2==0 else 'D',.82,i)
    b=12
    for sec,(P,m,who) in enumerate(((A,MA,'cello'),(B,MB,'choir'),(A,MA,'choir'),(B,MB,'cello'))):
        for i,c in enumerate(P):
            bar(b+i*3,c,.92+.04*sec,i); sec>1 and [add('choir',b+i*3,3.2,p,36) for p in X[c][1]]; i%2 and [add('harp',b+i*3+1.5+k*.25,1.6,N(X[c][1][k%3])+12*(1+k//3),34+2*k) for k in range(6)]
        run(who,b,octv(m,-1) if who=='cello' else m,80); sec==2 and run('cello',b,octv(m,-1),58); b+=24
    return b
def void():
    start(60,{'glass':(92,0,.9,.16,0),'cry':(98,0,.8,.13,.25),'harp':(46,0,.8,.24,-.22),'voice':(53,0,.9,.18,.04),'pad':(89,0,.8,.10,0),'cel':(8,0,.85,.16,.3),'low':(43,0,.6,.10,0)})
    X={'E':('E2',['B3','D#4','G#4','B4']),'F#':('E2',['A#3','C#4','F#4','A#4']),'C#m':('C#2',['B3','E4','G#4','B4']),'C':('C2',['B3','E4','G4','B4']),'Am':('A1',['C4','E4','G4','B4']),'D':('D2',['A3','C#4','F#4','A4'])}
    P='E F# C#m C E F# Am D'.split(); MA=M('-:1 B4:1 D#5:1 F#5:1 E5:3 C#5:1 -:1 B4:1 G#4:1 E5:1 D#5:4 -:1 G#5:1 F#5:1 D#5:1 C#5:3 A#4:1 B4:1 C5:1 E5:2 F#5:4')
    b=0
    for sec in range(3):
        for i,c in enumerate(P):
            lo,t=X[c]; B=b+i*4; add('low',B,4.3,lo,44); [add('pad',B,4.6,p,40) for p in t]; [add('glass',B+.5,4,N(p)+12,34) for p in t[1:3]]
            for k in range(6): add('harp',B+k*.5,3,N(t[k%4])+12*(k//4),50-3*k)
            add('cel',B+(2.5 if i%2 else 3),2.5,N(t[3])+12,40); add('cel',B+(3.25 if i%2 else 3.5),2.5,N(t[1])+24,34); i%4==2 and add('cry',B,5,N(t[2])+12,42)
        sec and run('voice',b,MA,70 if sec==1 else 78); sec==2 and run('cel',b,octv(MA,1),40); b+=32
    return b
def altar():
    start(158,{'org':(19,0,.55,.24,-.1),'orb':(19,0,.5,.20,0),'low':(43,0,.2,.32,0),'taiko':(116,0,.3,.34,0),'tom':(117,0,.24,.18,-.18),'kit':(0,128,.24,.22,.04),'hat':(0,128,.14,.17,.3),'str':(48,0,.5,.24,.08),'horn':(60,0,.5,.24,.16),'choir':(52,0,.7,.26,0),'trb':(57,0,.42,.20,-.14),'tub':(14,0,.6,.16,.24),'cym':(0,128,.3,.17,-.2)})
    X={'C#m':('C#2',['G#3','C#4','E4','G#4']),'D':('D2',['A3','D4','F#4','A4']),'A':('A1',['A3','C#4','E4','A4']),'B':('B1',['B3','D#4','F#4','B4']),'G#':('G#1',['G#3','C4','D#4','G#4']),'F#m':('F#1',['A3','C#4','F#4','A4']),'E':('E2',['G#3','B3','E4','G#4'])}
    def bar(b,c,hot=1.0,i=0,thin=False,fill=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        add('orb',b,4,lo,60*hot)
        for k in range(8):
            add('org',b+k*.5,.42,N(t[(0,2,1,3,2,3,1,2)[k]])+12,(74 if k%4==0 else 54)*hot); not thin and add('org',b+k*.5+.25,.3,N(t[(1,3,2,1,3,1,2,0)[k]])+12,42*hot)      # 管風琴一直跑
            add('low',b+k*.5,.42,r,(104 if k in(0,3,4,7) else 62)*hot); add('hat',b+k*.5,.1,42,(54 if k%2==0 else 34)*hot)
        if not thin:
            for k,v in ((0,116),(3,88),(4,104),(7,84)): add('taiko',b+k*.5,.5,36 if k%4==0 else 41,v*hot)
            add('kit',b+1,.3,40,82*hot); fill or add('kit',b+3,.3,40,98*hot)
        if fill: [add('tom',b+2+k*.25,.25,(50,48,47,45,43,41,40,38)[k],78+5*k) for k in range(8)]
        if i%4==0: add('tub',b,6,'C#4' if c!='D' else 'D4',86*hot); add('cym',b,3,49 if i==0 else 57,(92 if i==0 else 58)*hot)
    V='C#m D C#m D A B C#m G#'.split(); A='C#m A B C#m F#m C#m D G#'.split(); B='A B E C#m F#m D G# G#'.split()
    MA=M('C#5:3 D5:1 E5:2 C#5:2 D#5:1.5 E5:.5 F#5:1 B4:1 C#5:3 G#4:1 A4:1 C#5:1 F#5:2 E5:3 C#5:1 D5:2 F#5:1 A5:1 G#5:3 -:1')
    MB=M('C#6:2 A5:1 E5:1 D#6:2 B5:1 F#5:1 G#5:3 B5:1 E5:2 C#5:2 A5:1.5 G#5:.5 F#5:1 C#5:1 D5:2 F#5:2 D#5:1 G#5:1 C6:2 G#5:3 -:1')
    b=0
    for i,c in enumerate(V): bar(b+i*4,c,.82+.025*i,i,i<4,i==7); i>3 and [add('trb',b+i*4,3.6,N(p)-12,70) for p in X[c][1][:2]]
    b+=32
    for sec,(P,m,who,h) in enumerate(((A,MA,'horn',.98),(B,MB,'str',1.0),(V,None,None,.92),(A,MA,'choir',1.04),(B,MB,'choir',1.06))):
        for i,c in enumerate(P):
            bar(b+i*4,c,h,i,sec==2 and i<4,i==7); [add('choir' if sec!=2 else 'str',b+i*4,4.05,p,46) for p in X[c][1][:3]]
            if sec==2: [add('trb',b+i*4+x,.45,N(p)-12,88) for x in (0,1.5,2,3.5) for p in X[c][1][:2]]
        if m: run(who,b,octv(m,-1) if who=='horn' else m,98); sec>2 and (run('horn',b,octv(m,-1),84),run('str',b,m,74)); sec==0 and run('trb',b,octv(m,-2),54)
        b+=32
    return b
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
