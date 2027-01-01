# 影片 20～24（塔頂、裂縫、另一個次元）的六首，全部是新旋律。發聲和混音用 cave.py 的
#   〈塔頂的風〉aloft：塔頂。80 拍、升 F 小調，小提琴一個人在高處拉，底下的弦樂慢慢換氣
#   〈打不開的縫〉breach：特利密亞山頂。96 拍的五拍子、B 小調，低音一直踩著不整齊的步子
#   〈照著影子走〉beyond：另一個次元。62 拍、A 小調，鐵琴和倒過來的長音；低半音的和弦一直把路帶歪
#   〈沒有客人的宮殿〉kpal：卡莉蓮恩的宮。104 拍的三拍子、C 小調，大鍵琴和管風琴跳一支沒有人跳的舞
#   〈小小的翅膀〉feather：露台。66 拍、F 大調，鋼琴和長笛，第二段換大提琴接話
#   〈最後一次〉doom：最後的卡莉蓮恩。152 拍、F 小調，管風琴、人聲、銅管一起往前推
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter6.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
from chapter2 import M,octv
N=C.n
def aloft():
    start(80,{'vln':(40,0,.8,.20,-.10),'str':(48,0,.78,.17,.08),'low':(43,0,.5,.22,0),'harp':(46,0,.7,.18,.24),'pad':(89,0,.85,.09,0),'tub':(14,0,.8,.10,-.26),'choir':(52,0,.9,.10,0),'vc':(42,0,.66,.18,.14)})
    X={'F#m':('F#1',['A3','C#4','F#4']),'D':('D2',['A3','D4','F#4']),'A':('A1',['A3','C#4','E4']),'E':('E2',['G#3','B3','E4']),'Bm':('B1',['F#3','B3','D4']),'G#':('G#1',['G#3','C4','D#4']),'C#':('C#2',['G#3','C#4','F4']),'C#m':('C#2',['G#3','C#4','E4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.1,lo,50*hot); [add('str',b,4.3,p,42*hot) for p in t]; [add('pad',b,4.4,p,28) for p in t]
        for k,p in enumerate((t[2],t[1],t[0],t[1])): add('harp',b+.5+k,1.6,N(p)+12,(40 if k%2==0 else 32)*hot)
        i%4==0 and add('tub',b,6,N(lo)+24,46*hot)
    A='F#m D A E Bm F#m G# C#'.split(); B='D E C#m F#m Bm D C# C#'.split()
    MA=M('C#5:2 A4:1 F#4:1 F#4:1 A4:1 D5:1.5 C#5:.5 E5:3 C#5:1 B4:2 G#4:1 B4:1 D5:1.5 C#5:.5 B4:1 F#5:1 C#5:3 A4:1 C5:1 D#5:1 F#5:1 D#5:1 F5:2.5 -:1.5')
    MB=M('A5:2 F#5:1 A5:1 G#5:1.5 F#5:.5 E5:2 G#5:1 E5:1 C#5:1 E5:1 F#5:3 C#5:1 D5:1 F#5:1 B5:1.5 A5:.5 A5:1 F#5:1 D5:2 F5:2 G#5:1 B5:1 G#5:3 -:1')
    b=0; bar(0,'F#m',.8,0); bar(4,'D',.8,1); b=8
    for sec,(P,m) in enumerate(((A,MA),(B,MB),(A,MA),(B,MB))):
        for i,c in enumerate(P): bar(b+i*4,c,.88+.05*sec,i); sec>1 and [add('choir',b+i*4,4.2,p,38) for p in X[c][1]]
        run('vc' if sec==2 else 'vln',b,octv(m,-1) if sec==2 else m,80); sec==3 and run('vc',b,octv(m,-2),58); b+=32
    return b
def breach():
    start(96,{'low':(43,0,.3,.26,0),'piz':(45,0,.5,.24,-.2),'str':(48,0,.7,.16,.06),'horn':(60,0,.7,.22,.12),'vln':(40,0,.72,.17,-.12),'cel':(8,0,.82,.14,.3),'taiko':(116,0,.5,.24,0),'pad':(89,0,.8,.09,0),'choir':(52,0,.85,.13,0)})
    X={'Bm':('B1',['F#3','B3','D4']),'G':('G1',['G3','B3','D4']),'Em':('E2',['G3','B3','E4']),'F#':('F#1',['F#3','A#3','C#4']),'D':('D2',['F#3','A3','D4']),'C':('C2',['G3','C4','E4']),'A':('A1',['A3','C#4','E4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; r=N(lo)+12
        for x,v in ((0,84),(1,52),(1.5,56),(3,76),(4,54),(4.5,50)): add('low',b+x,.45,lo,v*hot)
        for k in range(10): add('piz',b+k*.5,.3,N(t[(0,1,2,1,0,2,1,2,1,0)[k]])+12,(54 if k in(0,6) else 36)*hot)
        [add('str',b,5.2,p,42*hot) for p in t]; [add('pad',b,5.3,p,26) for p in t]; [add('taiko',b+x,.8,41,v*hot) for x,v in ((0,78),(3,56))]
        i%2 and [add('cel',b+2+k*.5,1.4,N(t[k%3])+24,34) for k in range(3)]
    A='Bm G Em F# Bm D C F#'.split(); B='Em G A D Em C F# F#'.split()
    MA=M('F#4:2 B4:1 D5:2 D5:1.5 C#5:.5 B4:3 E5:2 D5:1 B4:2 C#5:2 A#4:3 B4:1 D5:1 F#5:3 F#5:1.5 E5:.5 D5:1 A4:2 G5:2 E5:1 C5:2 C#5:2 A#4:1 F#4:2')
    MB=M('G5:2 F#5:1 E5:2 D5:1 G5:1 B5:3 A5:1.5 G5:.5 E5:1 C#5:2 F#5:3 D5:2 E5:1 G5:1 B5:1.5 A5:.5 G5:1 G5:2 E5:1 C5:2 A#4:1 C#5:1 F#5:1 E5:2 C#5:4 -:1')
    b=0; bar(0,'Bm',.8,0); bar(5,'Bm',.84,1); b=10
    for sec,(P,m,who) in enumerate(((A,MA,'horn'),(B,MB,'vln'),(A,MA,'horn'),(B,MB,'vln'))):
        for i,c in enumerate(P): bar(b+i*5,c,.9+.04*sec,i); sec>1 and [add('choir',b+i*5,5.1,p,42) for p in X[c][1]]
        run(who,b,m,82); sec==2 and run('vln',b,octv(m,1),50); sec==3 and run('horn',b,octv(m,-1),58); b+=40
    return b
def beyond():
    start(62,{'vib':(11,0,.86,.22,-.10),'pad':(89,0,.92,.16,0),'pad2':(95,0,.92,.12,.2),'low':(43,0,.6,.22,0),'cel':(8,0,.9,.13,.28),'bsn':(70,0,.8,.16,.10),'str':(44,0,.8,.13,0),'tub':(14,0,.9,.10,-.3)})
    X={'Am':('A1',['A3','C4','E4']),'Bb':('A#1',['A#3','D4','F4']),'Gm':('G1',['G3','A#3','D4']),'F':('F2',['A3','C4','F4']),'E':('E2',['G#3','B3','E4']),'Dm':('D2',['A3','D4','F4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.2,lo,50*hot); [add('pad',b,4.5,p,40) for p in t]; [add('pad2',b+2,3.0,p,30) for p in t]; [add('str',b,4.2,N(p)+12,24*hot) for p in t[:2]]
        for k,x in enumerate((1.5,2.25,3.25)): add('cel',b+x,1.8,N(t[2-k])+24,30*hot)
        i%4==0 and add('tub',b,7,N(lo)+24,42*hot)
    A='Am Bb Am Gm Am F Bb E'.split(); B='Dm Am Bb F Dm Gm E E'.split()
    MA=M('A4:1 C5:1 E5:2 D5:1.5 C5:.5 A#4:2 E4:1 A4:1 C5:2 A#4:1.5 A4:.5 G4:2 A4:1 C5:1 E5:1 A5:1 A5:1.5 G5:.5 F5:2 F5:1 D5:1 A#4:1 D5:1 E5:2 G#4:2')
    MB=M('F5:2 D5:1 A4:1 C5:2 E5:2 D5:1 F5:1 A#5:1.5 A5:.5 A5:3 C5:1 F5:1 E5:1 D5:2 D5:1 A#4:1 G4:2 B4:1 D5:1 E5:1 G#5:1 E5:3 -:1')
    b=0; bar(0,'Am',.8,0); bar(4,'Bb',.8,1); b=8
    for sec,(P,m,who) in enumerate(((A,MA,'vib'),(B,MB,'bsn'),(A,MA,'vib'))):
        for i,c in enumerate(P): bar(b+i*4,c,.94+.03*sec,i)
        run(who,b,octv(m,-1) if who=='bsn' else m,78); sec==1 and run('vib',b,m,46); sec==2 and run('bsn',b,octv(m,-2),52); b+=32
    return b
def kpal():
    start(104,{'hps':(6,0,.6,.20,-.16),'org':(19,0,.8,.20,0),'low':(43,0,.4,.22,0),'cel':(8,0,.8,.14,.28),'str':(48,0,.72,.14,.08),'vln':(40,0,.7,.16,-.06),'tub':(14,0,.8,.11,.2),'choir':(52,0,.9,.11,0)})
    X={'Cm':('C2',['G3','C4','D#4']),'Ab':('G#1',['G#3','C4','D#4']),'Fm':('F2',['G#3','C4','F4']),'G':('G1',['G3','B3','D4']),'Db':('C#2',['G#3','C#4','F4']),'Bb':('A#1',['A#3','D4','F4']),'Eb':('D#2',['G3','A#3','D#4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,.9,lo,70*hot); add('hps',b,.8,N(lo)+12,62*hot)
        for x in (1,2): [add('hps',b+x,.5,p,(46 if x==1 else 40)*hot) for p in t]
        [add('org',b,3.0,p,38*hot) for p in t]; i%2 and [add('cel',b+x,.9,N(t[k])+24,32) for k,x in enumerate((.5,1.5,2.5))]; i%8==0 and add('tub',b,6,N(lo)+24,46*hot)
    A='Cm Ab Fm G Cm Db G Cm'.split(); B='Fm Bb Eb Ab Fm Cm Db G'.split()
    MA=M('G4:1 C5:1 D#5:1 C5:2 G#4:1 F5:1 D#5:.5 C5:.5 G#4:1 B4:2 D5:1 D#5:1 G5:1 C6:1 C6:1 G#5:1 F5:1 G5:1 F5:1 D5:1 C5:3')
    MB=M('G#5:2 F5:1 D5:1 F5:1 A#5:1 G5:2 D#5:1 C5:1 D#5:1 G#5:1 F5:1.5 G5:.5 G#5:1 G5:1 D#5:1 C5:1 C#5:1 F5:1 G#5:1 G5:2 -:1')
    b=0
    for i in range(4): bar(b+i*3,'Cm' if i%2==0 else 'Db',.84,i)
    b=12
    for sec,(P,m,who) in enumerate(((A,MA,'hps'),(A,MA,'vln'),(B,MB,'vln'),(A,MA,'org'),(B,MB,'vln'))):
        for i,c in enumerate(P): bar(b+i*3,c,.9+.03*sec,i); sec>1 and [add('choir',b+i*3,3.1,p,36) for p in X[c][1]]
        sec and [add('str',b+i*3,3.0,p,34) for i,c in enumerate(P) for p in X[c][1]]; run(who,b,octv(m,1) if who=='hps' else m,84); sec==3 and run('hps',b,octv(m,1),56); sec==4 and run('cel',b,octv(m,1),40); b+=24
    return b
def feather():
    start(66,{'pno':(0,0,.66,.24,-.12),'flt':(73,0,.8,.19,.12),'vc':(42,0,.7,.22,-.06),'str':(48,0,.8,.14,0),'harp':(46,0,.72,.16,.26),'pad':(89,0,.85,.08,0),'low':(43,0,.5,.14,0),'glk':(9,0,.85,.08,.3)})
    X={'F':('F2',['A3','C4','F4']),'C':('C2',['G3','C4','E4']),'Dm':('D2',['A3','D4','F4']),'Bb':('A#1',['A#3','D4','F4']),'Am':('A1',['A3','C4','E4']),'Gm':('G1',['G3','A#3','D4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.1,lo,40*hot); [add('str',b,4.2,p,34*hot) for p in t]; [add('pad',b,4.3,p,22) for p in t]
        for k,p in enumerate((N(lo)+12,N(t[0]),N(t[1]),N(t[2]),N(t[0])+12,N(t[2]),N(t[1]),N(t[2]))): add('pno',b+k*.5,1.8,p,(54 if k==0 else 40)*hot)
        i%2 and [add('harp',b+2+k*.5,1.6,N(t[k])+12,34*hot) for k in range(3)]
    A='F C Dm Bb F Am Bb C'.split(); B='Bb C Am Dm Gm Bb C F'.split()
    MA=M('A4:1 C5:1 F5:2 E5:1.5 D5:.5 C5:2 D5:1 F5:1 A5:2 G5:1 F5:1 D5:2 C5:1 F5:1 A5:1 C6:1 C6:1 A5:1 E5:2 F5:1.5 E5:.5 D5:1 F5:1 E5:3 -:1')
    MB=M('D5:2 F5:2 G5:1.5 F5:.5 E5:1 C5:1 E5:2 C5:1 A4:1 D5:1 F5:1 A5:2 A#5:1.5 A5:.5 G5:2 F5:1 D5:1 A#4:1 D5:1 C5:1 E5:1 G5:2 F5:4')
    b=0; bar(0,'F',.8,0); bar(4,'Bb',.8,1); b=8
    for sec,(P,m,who) in enumerate(((A,MA,'flt'),(B,MB,'vc'),(A,MA,'flt'),(B,MB,'vc'))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.04*sec,i); sec>1 and add('glk',b+i*4+3.5,1.5,N(X[c][1][2])+24,30)
        run(who,b,octv(m,-1) if who=='vc' else m,80); sec==2 and run('vc',b,octv(m,-2),50); sec==3 and run('flt',b,m,58); b+=32
    return b
def doom():
    start(152,{'org':(19,0,.6,.20,0),'str':(48,0,.5,.24,.06),'vln':(40,0,.5,.17,-.18),'low':(43,0,.22,.30,0),'horn':(60,0,.55,.24,.16),'tbn':(57,0,.5,.18,-.1),'choir':(52,0,.74,.27,0),'taiko':(116,0,.32,.34,0),'tom':(117,0,.26,.18,-.2),'kit':(0,128,.26,.20,.05),'hat':(0,128,.14,.12,.3),'hps':(6,0,.4,.13,.24),'cym':(0,128,.34,.16,-.2),'tub':(14,0,.6,.15,.26)})
    X={'Fm':('F1',['G#3','C4','F4','G#4']),'Db':('C#2',['G#3','C#4','F4','G#4']),'Eb':('D#2',['G3','A#3','D#4','G4']),'C':('C2',['G3','C4','E4','G4']),'Ab':('G#1',['G#3','C4','D#4','G#4']),'Bbm':('A#1',['A#3','C#4','F4','A#4']),'Cm':('C2',['G3','C4','D#4','G4']),'Gb':('F#1',['A#3','C#4','F#4','A#4'])}
    def bar(b,c,hot=1.0,i=0,thin=False,fill=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        for k in range(16):
            if thin and k%2: continue
            p=N(t[(0,2,1,2,3,2,1,2)[k%8]])+12; add('str',b+k*.25,.24,p,(66 if k%4==0 else 44)*hot); k%2==0 and add('hps',b+k*.25,.3,p,40*hot)
        for k in range(8): add('low',b+k*.5,.42,r,(100 if k in(0,3,6) else 60)*hot); thin or add('hat',b+k*.5,.1,42,(46 if k%2==0 else 28)*hot)
        [add('org',b,4.0,p,42*hot) for p in t[:3]]; add('org',b,4.0,r,40*hot)
        if not thin: [add('taiko',b+x,.5,36 if x in(0,2.5) else 41,v*hot) for x,v in ((0,114),(1,70),(2.5,100),(3.5,72))]; add('kit',b+1,.3,40,70*hot); fill or add('kit',b+3,.3,40,90*hot)
        if fill: [add('tom',b+2+k*.25,.25,(50,48,47,45,43,41,40,38)[k],74+5*k) for k in range(8)]
        if i%4==0: add('cym',b,3,49 if i==0 else 57,(88 if i==0 else 54)*hot); add('tub',b,5,N(lo)+36 if N(lo)+36<74 else N(lo)+24,64*hot)
    V='Fm Db Eb C Fm Ab Bbm C'.split(); B='Db Eb Fm Cm Db Bbm Gb C'.split()
    MA=M('F5:1.5 G5:.5 G#5:2 G#5:1 F5:1 C#5:2 D#5:1.5 F5:.5 G5:2 G5:1 E5:1 C5:2 F5:1 G#5:1 C6:2 C6:1 D#6:1 C6:1 G#5:1 A#5:1.5 G#5:.5 F5:1 C#5:1 E5:3 -:1')
    MB=M('F5:2 G#5:2 G5:1.5 D#5:.5 A#5:2 G#5:1 F5:1 C6:2 C6:1 G5:1 D#5:2 F5:1 G#5:1 C#6:2 C#6:1.5 C6:.5 A#5:2 A#5:1 F#5:1 C#6:2 C6:3 -:1')
    b=0
    for i,c in enumerate(('Fm','Fm','Gb','C')): bar(b+i*4,c,.84+.03*i,i,True,i==3)
    b+=16
    for sec,(P,m,who,h) in enumerate(((V,MA,'horn',.95),(B,MB,'vln',.98),(V,MA,'choir',1.02),(B,MB,'choir',1.05))):
        for i,c in enumerate(P): bar(b+i*4,c,h,i,False,i==7); [add('choir' if sec<2 else 'tbn',b+i*4,4.05,p,42) for p in X[c][1][:3]]
        run(who,b,octv(m,-1) if who=='horn' else m,96); sec>1 and (run('horn',b,octv(m,-1),80),run('vln',b,m,70)); sec==1 and run('horn',b,octv(m,-1),58); b+=32
    for i,c in enumerate(('Db','Db','C','C')): bar(b+i*4,c,.86,i,True,i==3); [add('choir',b+i*4,4.1,p,56) for p in X[c][1][:3]]
    return b+16
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
