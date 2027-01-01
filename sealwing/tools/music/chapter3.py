# 影片 11（首都陷落）的四首，全部是新旋律。發聲和混音用 cave.py 的
#   〈破城〉siege：首都被攻進來。132 拍、C 小調，定音鼓固定敲「咚—咚咚—咚」，遠處的警鐘每四小節一下，圓號唱、弦樂追
#   〈雲海〉aerie：哈西德和移索德的山崖。72 拍、D 大調（第四音升高，聽起來飄在空中），豎琴和長笛，人聲很遠
#   〈火之房〉pyre：地牢最深處。66 拍、E 調（第二音降低），低音像心跳，人聲和鐘琴
#   〈試煉〉trial：火之神和金角頭目。150 拍、A 小調，太鼓「3＋3＋2」不停，銅管和人聲一句一句壓上來
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter3.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
from chapter2 import M,octv
N=C.n
def siege():
    start(132,{'timp':(47,0,.34,.30,-.1),'taiko':(116,0,.30,.34,0),'snare':(0,128,.22,.16,.1),'low':(43,0,.22,.34,0),'run':(48,0,.34,.26,-.2),'spc':(45,0,.26,.20,.24),'horn':(60,0,.5,.28,.12),'trp':(56,0,.42,.16,-.12),'str':(48,0,.5,.22,.05),'choir':(52,0,.6,.10,0),'bell':(14,0,.7,.22,.2),'cym':(0,128,.3,.16,-.2)})
    X={'Cm':('C2',['G3','C4','D#4','G4']),'Ab':('G#1',['G#3','C4','D#4','G#4']),'Bb':('A#1',['F3','A#3','D4','F4']),'G':('G1',['G3','B3','D4','G4']),'Fm':('F1',['G#3','C4','F4','G#4']),'Eb':('D#2',['G3','A#3','D#4','G4']),'Db':('C#2',['G#3','C#4','F4','G#4'])}
    def bar(b,c,hot=1.0,i=0,thin=False,fill=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        for x,v in ((0,112),(1.5,82),(2,90),(3,98)): add('taiko',b+x,.5,36 if x in(0,3) else 41,v*hot); add('timp',b+x,.8,r,(v-16)*hot)      # 固定的「咚—咚咚—咚」
        for x,d,v in ((0,1.4,96),(1.5,.45,74),(2,.95,84),(3,.9,88)): add('low',b+x,d,r,v*hot)
        if not thin:
            for k in range(8): add('run',b+k*.5,.42,N(t[(0,1,2,1,3,2,1,2)[k]]),(82 if k in(0,3,4,6) else 58)*hot)
            for k in (1,3,5,7): add('spc',b+k*.5,.3,N(t[(0,2,0,1)[k//2]])+12,46*hot)
        for x,v in ((1,64),(2.5,46),(2.75,50),(3,70)): add('snare',b+x,.2,38,v*hot)
        if fill: [add('snare',b+3+k*.125,.12,38,54+7*k) for k in range(8)]
        if i%4==0: add('bell',b,6,'C4',88*hot); add('cym',b,3,49,(84 if i==0 else 56)*hot)
    V='Cm Cm Ab Ab Fm Fm G G'.split(); A='Cm Ab Bb Cm Fm Cm Db G'.split(); B='Ab Bb Cm Eb Fm Ab Db G'.split()
    MA=M('C5:1.5 G4:.5 C5:1 D#5:1 C5:3 G#4:1 A#4:1.5 F4:.5 A#4:1 D5:1 C5:3 -:1 F5:1.5 C5:.5 F5:1 G#5:1 G5:2 D#5:2 C#5:1.5 F5:.5 G#5:1 F5:1 G5:3 -:1')
    MB=M('D#5:2 C5:1 D#5:1 F5:2 D5:1 F5:1 G5:3 D#5:1 A#5:2 G5:2 G#5:1.5 G5:.5 F5:1 C5:1 D#5:2 G#5:2 F5:1.5 D#5:.5 C#5:1 F5:1 D5:3 -:1')
    b=0
    for i,c in enumerate(V): bar(b+i*4,c,.84+.02*i,i,i<4,i==7); add('str',b+i*4,4.1,X[c][1][1],44+3*i)
    run('horn',b,M('-:8 C4:2 D#4:2 C4:4 -:4 C4:1 F4:1 G#4:2 G4:4'),70); b+=32
    for sec,(P,m,who,h) in enumerate(((A,MA,'horn',.98),(B,MB,'str',1.0),(V,None,None,.88),(A,MA,'horn',1.04),(B,MB,'horn',1.06))):
        for i,c in enumerate(P):
            bar(b+i*4,c,h,i,sec==2 and i<6,i==7)
            if sec!=2: [add('choir',b+i*4,4.05,p,48) for p in X[c][1][1:]]
            elif i%2==0: [add('trp',b+i*4+x,.4,p,70) for x in (0,1.5,2) for p in X[c][1][:3]]
        if m: run(who,b,octv(m,-1) if who=='horn' else m,98 if who=='horn' else 86); sec>2 and (run('str',b,m,82),run('trp',b,octv(m,-1),62))
        else: run('str',b,M('G5:4 G#5:4 C5:4 D#5:4 F5:3 G5:1 G#5:4 G5:2 F5:2 D5:4'),58)
        b+=32
    return b
def aerie():
    start(72,{'harp':(46,0,.66,.30,-.2),'flute':(73,0,.7,.22,.12),'choir':(52,0,.85,.14,.04),'cel':(8,0,.72,.18,.28),'str':(48,0,.7,.15,-.06),'low':(43,0,.42,.15,0),'oboe':(68,0,.66,.15,-.16),'pad':(89,0,.6,.06,0)})
    X={'D':('D2',['A2','F#3','A3','E4']),'E/D':('D2',['B2','G#3','B3','E4']),'Bm':('B1',['F#3','B3','D4','F#4']),'G':('G1',['D3','G3','B3','F#4']),'F#m':('F#1',['C#3','A3','C#4','E4']),'A':('A1',['E3','A3','C#4','E4']),'Em':('E2',['B2','G3','B3','F#4'])}
    def bar(b,c,hot=1.0):
        lo,t=X[c]; add('low',b,4.1,lo,54*hot); s=[N(lo)+12,N(t[1]),N(t[2]),N(t[3]),N(t[1])+12,N(t[2])+12]
        for k,p in enumerate(s+s[::-1][:2]): add('harp',b+k*.5,2.4,p,(68 if k==0 else 46)*hot)
        add('pad',b,4.2,N(t[1])+12,34); [add('str',b,4.2,p,36*hot) for p in t[1:]]
    A='D E/D D E/D Bm G Em A'.split(); B='G A F#m Bm G Em A A'.split()
    MA=M('A5:3 G#5:1 B5:2 E5:2 F#5:3 E5:1 G#5:4 D6:2 C#6:1 B5:1 A5:2 B5:1 F#5:1 G5:2 E5:1 F#5:1 E5:4')
    MB=M('B5:1.5 A5:.5 G5:2 C#6:2 A5:2 E6:2 C#6:1 A5:1 D6:4 B5:1.5 C#6:.5 D6:1 F#6:1 E6:2 B5:2 C#6:2 D6:1 B5:1 A5:4')
    for i,c in enumerate(('D','E/D')): bar(i*4,c,.8)
    b=8
    for sec,(P,m,who) in enumerate(((A,MA,'flute'),(B,MB,'oboe'),(A,MA,'choir'))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.05*sec); sec and [add('choir',b+i*4,4.2,p,38) for p in X[c][1][1:]]; i%2 and [add('cel',b+i*4+2+k*.5,2.2,N(X[c][1][3-k])+24,46) for k in range(3)]
        run(who,b,m,80); who=='choir' and run('flute',b,m,58); who=='oboe' and run('flute',b+.02,m,44); b+=32
    return b
def pyre():
    start(66,{'drum':(116,0,.5,.34,0),'timp':(47,0,.45,.20,-.1),'low':(43,0,.45,.26,0),'choir':(52,0,.85,.22,0),'bell':(8,0,.7,.26,.2),'tub':(14,0,.75,.16,-.24),'cello':(42,0,.6,.24,.16),'pad':(89,0,.6,.08,0),'harp':(46,0,.6,.16,-.3)})
    X={'E':('E1',['E3','B3','E4']),'F':('F1',['F3','C4','F4']),'Am':('A1',['E3','A3','C4']),'Dm':('D2',['F3','A3','D4']),'G':('G1',['D3','G3','B3'])}
    def bar(b,c,hot=1.0):
        lo,t=X[c]
        for x,p,v in ((0,36,92),(.75,41,62)): add('drum',b+x,2,p,v*hot); add('timp',b+x,2,lo,(v-20)*hot)      # 心跳：咚—咚，一小節一次
        add('low',b,4.1,lo,62*hot); add('pad',b,4.2,N(t[0])+12,40); [add('choir',b,4.3,p,44*hot) for p in t]; [add('harp',b+2+k*.25,2,N(t[k%3])+12*(1+k//3),40+2*k) for k in range(6)]
    P='E F E F Am G F E'.split(); Q='Dm Am F E Dm F G E'.split()
    MA=M('B4:3 C5:1 A4:4 B4:2 D5:1 B4:1 C5:4 E5:2 D5:1 C5:1 B4:3 D5:1 C5:2 A4:1 F4:1 E4:4'); MB=M('D5:2 F5:1 E5:1 C5:3 A4:1 C5:2 A4:2 G#4:4 F5:2 E5:1 D5:1 C5:2 F5:2 D5:2 B4:1 D5:1 E5:4')
    b=0
    for sec,(R,m,who) in enumerate(((P,MA,'cello'),(Q,MB,'bell'),(P,MA,'bell'))):
        for i,c in enumerate(R): bar(b+i*4,c,.9+.05*sec); i%4==0 and add('tub',b+i*4,7,'E4',70)
        run(who,b,octv(m,-1) if who=='cello' else octv(m,1),80); sec==2 and run('cello',b,octv(m,-1),72); b+=32
    return b
def trial():
    start(150,{'taiko':(116,0,.3,.38,0),'tom':(117,0,.24,.22,-.18),'low':(43,0,.2,.36,0),'run':(48,0,.34,.28,-.2),'spc':(45,0,.24,.20,.24),'trb':(57,0,.42,.26,.1),'horn':(60,0,.5,.24,-.1),'trp':(56,0,.42,.16,.16),'str':(48,0,.5,.22,.05),'choir':(52,0,.65,.20,0),'tub':(14,0,.6,.14,-.24),'kit':(0,128,.24,.22,.04),'hat':(0,128,.14,.20,.3),'cym':(0,128,.3,.18,-.2)})
    X={'Am':('A1',['A3','C4','E4','A4']),'Bb':('A#1',['A#3','D4','F4','A#4']),'F':('F1',['A3','C4','F4','A4']),'G':('G1',['G3','B3','D4','G4']),'Dm':('D2',['A3','D4','F4','A4']),'E':('E2',['G#3','B3','E4','G#4']),'C':('C2',['G3','C4','E4','G4'])}
    def bar(b,c,hot=1.0,i=0,thin=False,fill=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        for k in range(8):
            a=k in(0,3,6); add('low',b+k*.5,.42,r,(104 if a else 64)*hot); add('hat',b+k*.5,.1,42,(56 if k%2==0 else 36)*hot)
            if not thin: add('run',b+k*.5,.40,N(t[(0,1,2,3,2,1,3,2)[k]])+(0 if i%2==0 else 12),(84 if a else 56)*hot); add('spc',b+k*.5+.25,.3,N(t[(2,3,1,2,3,1,2,3)[k]]),42*hot)
        for k,v in ((0,118),(3,96),(6,106)): add('taiko',b+k*.5,.5,36 if k==0 else 41,v*hot)
        add('kit',b+1,.3,40,84*hot); fill or add('kit',b+3,.3,40,98*hot); add('tom',b+1,.3,45,58*hot); add('tom',b+3,.3,43,72*hot)
        if fill: [add('tom',b+2+k*.25,.25,(50,48,47,45,43,41,40,38)[k],78+5*k) for k in range(8)]
        if i%4==0: add('cym',b,3,49 if i==0 else 57,(94 if i==0 else 62)*hot); add('tub',b,5,'A3' if c!='E' else 'E4',80*hot)
    V='Am Am Bb Bb Am Am F E'.split(); A='Am F G Am Dm Am Bb E'.split(); B='F G Am C Dm F Bb E'.split()
    MA=M('E5:1.5 D5:.5 C5:1 A4:1 C5:3 A4:1 B4:1.5 C5:.5 D5:1 G5:1 E5:3 -:1 F5:1.5 E5:.5 D5:1 F5:1 E5:2 C5:2 D5:1.5 F5:.5 A#5:1 A5:1 G#5:3 -:1')
    MB=M('A5:2 F5:1 A5:1 B5:2 G5:1 B5:1 C6:3 A5:1 G5:2 E5:2 F5:1.5 A5:.5 D6:1 A5:1 C6:2 A5:2 A#5:1.5 C6:.5 D6:1 A#5:1 B5:3 -:1')
    b=0
    for i,c in enumerate(V):
        bar(b+i*4,c,.84+.02*i,i,i<2,i==7); [add('trb',b+i*4+k*.5,.4,N(p)-12,(86 if i%2==0 else 64)) for k in (0,3,6) for p in X[c][1][:2]]
    b+=32
    for sec,(P,m,who,h) in enumerate(((A,MA,'choir',.98),(B,MB,'horn',1.0),(V,None,None,.94),(A,MA,'choir',1.04),(B,MB,'choir',1.06))):
        for i,c in enumerate(P):
            bar(b+i*4,c,h,i,False,i==7); [add('str',b+i*4,4.05,p,50) for p in X[c][1][1:]]
            if sec==2: [add('trb',b+i*4+k*.5,.4,N(p)-12,90 if i%2==0 else 68) for k in (0,3,6) for p in X[c][1][:2]]; [add('choir',b+i*4,4.05,p,72) for p in X[c][1][:3]]
        if m: run(who,b,octv(m,-1) if who=='horn' else m,100); run('trb',b,octv(m,-2),62); sec>2 and (run('horn',b,octv(m,-1),88),run('trp',b,octv(m,-1),64)); sec==1 and run('trp',b,octv(m,-1),58)
        b+=32
    return b
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
