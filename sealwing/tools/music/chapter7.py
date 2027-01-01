# 影片 25～28（四根柱子、加里德、礦山、結局）的六首，全部是新旋律。發聲和混音用 cave.py 的
#   〈剩下的名字〉carrid：加里德和公墓。58 拍、D 小調，低音管一個人走，遠遠的鐘；空掉的村子
#   〈撐著洞頂的木頭〉mine：礦坑。84 拍、E 小調，撥弦像鎬子一下一下敲，低音一直往下沉
#   〈不要看我的臉〉last：第四根柱子以後的卡莉蓮恩。160 拍、C 小調，弦樂急奏、銅管、人聲；中間一段忽然只剩鋼琴和人聲
#   〈兩把劍〉twain：多倫和阿路思。126 拍的三拍子、G 小調，小提琴和大提琴一來一往，越疊越近
#   〈雲裡〉white：阿路思和佩莉亞。54 拍、降 A 大調，豎琴、長笛、人聲
#   〈不開始，就不會結束〉ending：尾聲。76 拍、D 大調，第三段把〈小小的翅膀〉的旋律接進來
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter7.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
from chapter2 import M,octv
N=C.n
def carrid():
    start(58,{'bsn':(70,0,.8,.20,-.10),'pad':(89,0,.9,.13,0),'low':(43,0,.6,.22,0),'gtr':(24,0,.72,.20,.22),'str':(48,0,.82,.14,.06),'bell':(14,0,.92,.13,-.28),'eh':(69,0,.8,.18,.12)})
    X={'Dm':('D2',['A3','D4','F4']),'Gm':('G1',['G3','A#3','D4']),'Bb':('A#1',['F3','A#3','D4']),'A':('A1',['E3','A3','C#4']),'C':('C2',['G3','C4','E4']),'F':('F1',['F3','A3','C4']),'Eb':('D#2',['G3','A#3','D#4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.2,lo,46*hot); [add('pad',b,4.4,p,30) for p in t]; [add('str',b,4.2,p,24*hot) for p in t]
        for x,p in ((0,N(lo)+12),(1,N(t[1])),(1.5,N(t[2])),(2.5,N(t[1])),(3,N(t[0]))): add('gtr',b+x,1.7,p,(48 if x==0 else 34)*hot)
        i%4==0 and add('bell',b+.02,7,N(lo)+24,40*hot)
    A='Dm Gm Bb A Dm C Eb A'.split(); B='F C Gm Dm Bb Gm Eb A'.split()
    MA=M('D5:1.5 E5:.5 F5:2 D5:1 A#4:1 G4:2 F4:1 A#4:1 D5:1.5 C5:.5 C#5:3 -:1 F5:1.5 E5:.5 D5:1 A4:1 C5:1 E5:1 G5:2 G5:1 F5:.5 D#5:.5 A#4:2 C#5:1 E5:1 A4:2')
    MB=M('A5:2 F5:1 C5:1 E5:1.5 F5:.5 G5:2 D5:1 G5:1 A#5:1.5 A5:.5 A5:3 F5:1 D5:1 F5:1 A#5:2 G5:1.5 F5:.5 D5:2 D#5:1 G5:1 F5:1 D#5:1 E5:3 -:1')
    b=0; bar(0,'Dm',.8,0); bar(4,'Gm',.8,1); b=8
    for sec,(P,m,who) in enumerate(((A,MA,'bsn'),(B,MB,'eh'),(A,MA,'eh'))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.04*sec,i)
        run(who,b,octv(m,-1) if who=='bsn' else m,80); sec==2 and run('bsn',b,octv(m,-2),56); b+=32
    return b
def mine():
    start(84,{'piz':(45,0,.56,.28,-.18),'low':(43,0,.4,.26,0),'mar':(12,0,.7,.16,.24),'pad':(95,0,.92,.12,0),'bcl':(71,0,.78,.18,.1),'str':(44,0,.8,.14,0),'tk':(115,0,.66,.12,-.3),'taiko':(116,0,.6,.16,0),'choir':(52,0,.92,.09,0)})
    X={'Em':('E1',['G3','B3','E4']),'C':('C2',['G3','C4','E4']),'D':('D2',['F#3','A3','D4']),'Am':('A1',['A3','C4','E4']),'B':('B1',['F#3','B3','D#4']),'F':('F1',['A3','C4','F4']),'G':('G1',['G3','B3','D4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; r=N(lo)+12
        for x,v in ((0,82),(1.5,50),(2,66),(3.5,48)): add('low',b+x,.6,lo if N(lo)>27 else r,v*hot)
        for k in range(8):
            if k in (3,6): continue
            add('piz',b+k*.5,.35,N(t[(0,1,2,0,1,2,0,1)[k]])+(12 if k%4==2 else 0),(56 if k%4==0 else 38)*hot)
        add('mar',b+2.5,1,N(t[2])+12,40*hot); add('mar',b+3.25,1,N(t[1])+12,30*hot); [add('tk',b+x,.2,70,v*hot) for x,v in ((1,44),(3,54))]; i%2==0 and add('taiko',b,.9,36,56*hot)
        [add('pad',b,4.4,p,30) for p in t[:2]]; [add('str',b,4.1,N(p)+12,22*hot) for p in t[1:]]
    A='Em Em C B Em Am F B'.split(); B='C D Em G Am C F B'.split()
    MA=M('E4:1 G4:1 B4:2 A4:1.5 G4:.5 E4:2 C5:1 B4:1 G4:2 F#4:3 -:1 E4:1 G4:1 B4:1 E5:1 E5:1.5 D5:.5 C5:2 A4:1 C5:1 F5:2 D#5:3 -:1')
    MB=M('E5:2 G5:1 E5:1 D5:1.5 E5:.5 F#5:2 G5:1 F#5:.5 E5:.5 B4:2 D5:1 B4:1 G4:2 A4:1 C5:1 E5:2 G5:1.5 E5:.5 C5:2 F5:1 E5:1 C5:1 A4:1 B4:3 -:1')
    b=0
    for i in range(4): bar(b,'Em' if i<3 else 'B',.76+.04*i,i); b+=4
    for sec,(P,m) in enumerate(((A,MA),(B,MB),(A,MA))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.04*sec,i); sec and [add('choir',b+i*4,4.1,p,34) for p in X[c][1]]
        run('bcl',b,octv(m,-1) if sec==1 else m,80); b+=32
    return b
def last():
    start(160,{'str':(48,0,.46,.26,.06),'vln':(40,0,.5,.19,-.18),'low':(43,0,.22,.31,0),'horn':(60,0,.55,.24,.16),'tbn':(57,0,.5,.18,-.1),'choir':(52,0,.76,.27,0),'taiko':(116,0,.32,.34,0),'tom':(117,0,.26,.18,-.2),'kit':(0,128,.26,.20,.05),'hat':(0,128,.14,.12,.3),'org':(19,0,.66,.14,0),'cym':(0,128,.34,.16,-.2),'pno':(0,0,.6,.24,-.1),'tub':(14,0,.6,.15,.26)})
    X={'Cm':('C2',['G3','C4','D#4','G4']),'Ab':('G#1',['G#3','C4','D#4','G#4']),'Fm':('F1',['G#3','C4','F4','G#4']),'G':('G1',['G3','B3','D4','G4']),'Bb':('A#1',['A#3','D4','F4','A#4']),'Eb':('D#2',['G3','A#3','D#4','G4']),'Db':('C#2',['G#3','C#4','F4','G#4']),'D':('D2',['A3','D4','F#4','A4'])}
    def bar(b,c,hot=1.0,i=0,fill=False,thin=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        for k in range(16):
            if thin and k%2: continue
            add('str',b+k*.25,.24,N(t[(0,1,2,3,2,1,2,1)[k%8]])+12,(68 if k%4==0 else 46)*hot)
        for k,v in ((0,104),(.75,70),(1.5,96),(2,64),(2.75,70),(3.5,92)): add('low',b+k,.4,r,v*hot)
        [add('org',b,4,p,36*hot) for p in t[:3]]
        if not thin:
            [add('taiko',b+x,.5,36 if x in(0,1.5) else 41,v*hot) for x,v in ((0,114),(1.5,96),(2,70),(3.5,92))]; add('kit',b+1,.3,40,72*hot); fill or add('kit',b+3,.3,40,92*hot); [add('hat',b+k*.5,.1,42,(46 if k%2==0 else 28)*hot) for k in range(8)]
        if fill: [add('tom',b+2+k*.25,.25,(50,48,47,45,43,41,40,38)[k],74+5*k) for k in range(8)]
        if i%4==0: add('cym',b,3,49 if i==0 else 57,(88 if i==0 else 54)*hot); add('tub',b,5,N(lo)+24,60*hot)
    V='Cm Ab Bb G Cm Fm Db G'.split(); B='Ab Bb Cm Eb Fm Cm D G'.split(); Q='Ab Eb Fm Cm Db Ab G G'.split()
    MA=M('G5:1.5 D#5:.5 C5:2 D#5:1 C5:1 G#4:2 A#4:1 D5:1 F5:1.5 D#5:.5 D5:3 B4:1 C5:1 D#5:1 G5:2 G#5:1.5 G5:.5 F5:2 F5:1 C#5:1 G#5:2 G5:3 -:1')
    MB=M('C6:2 G#5:1 D#5:1 D5:1.5 F5:.5 A#5:2 G5:1 C6:1 D#6:2 D6:1 A#5:1 G5:2 G#5:1.5 G5:.5 F5:1 C5:1 D#5:1 G5:1 C6:2 C6:1 A5:1 F#5:1 A5:1 B5:3 -:1')
    MQ=M('D#5:2 C5:1 D#5:1 G5:3 F5:.5 D#5:.5 F5:2 C5:1 G#4:1 D#5:3 -:1 F5:2 G#5:1 F5:1 D#5:2 C5:2 D5:2 F5:1 D5:1 B4:4')
    b=0
    for i,c in enumerate(('Cm','Cm','Db','G')): bar(b+i*4,c,.84+.04*i,i,i==3,True)
    b+=16
    for sec,(P,m,who,h) in enumerate(((V,MA,'horn',.95),(B,MB,'vln',.98),(V,MA,'vln',1.0))):
        for i,c in enumerate(P): bar(b+i*4,c,h,i,i==7); [add('choir' if sec!=1 else 'tbn',b+i*4,4.05,p,40) for p in X[c][1][:3]]
        run(who,b,octv(m,-1) if who=='horn' else m,94); sec==2 and run('horn',b,octv(m,-1),76); b+=32
    for i,c in enumerate(Q):                              # 中間忽然靜下來：只剩鋼琴和人聲
        lo,t=X[c]; add('low',b+i*4,4.1,N(lo)+(12 if N(lo)<30 else 0),46); [add('choir',b+i*4,4.1,p,46) for p in t[:3]]; [add('pno',b+i*4+k*.5,1.6,N(t[(0,1,2,3,2,1,2,1)[k]]),48 if k==0 else 36) for k in range(8)]
        i>5 and [add('tom',b+i*4+k*.5,.3,45,40+6*k+20*(i-6)) for k in range(8)]
    run('pno',b,octv(MQ,1),78); run('vln',b,MQ,48); b+=32
    for i,c in enumerate(B): bar(b+i*4,c,1.05,i,i==7); [add('choir',b+i*4,4.05,p,48) for p in X[c][1][:3]]
    run('vln',b,MB,92); run('horn',b,octv(MB,-1),84); run('choir',b,MB,70); b+=32
    return b
def twain():
    start(126,{'vln':(40,0,.6,.25,-.2),'vc':(42,0,.6,.27,.2),'str':(48,0,.6,.19,0),'low':(43,0,.3,.26,0),'pno':(0,0,.55,.18,0),'taiko':(116,0,.4,.22,0),'horn':(60,0,.66,.14,.1),'choir':(52,0,.86,.13,0)})
    X={'Gm':('G1',['G3','A#3','D4']),'Eb':('D#2',['G3','A#3','D#4']),'F':('F1',['F3','A3','C4']),'D':('D2',['F#3','A3','D4']),'Cm':('C2',['G3','C4','D#4']),'Bb':('A#1',['F3','A#3','D4']),'Ab':('G#1',['G#3','C4','D#4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<32 else 0); add('low',b,.8,r,86*hot); add('low',b+2,.5,r,52*hot)
        for k in range(6): add('str',b+k*.5,.4,N(t[(0,1,2,1,2,1)[k]])+12,(54 if k==0 else 36)*hot)
        add('pno',b,2.8,N(lo)+12,52*hot); [add('pno',b+1+x,.8,p,36*hot) for x in (0,1) for p in t]; i%2==0 and add('taiko',b,.8,38,70*hot)
    A='Gm Eb Cm D Gm F Ab D'.split(); B='Eb F Gm Bb Cm Gm Ab D'.split()
    V1=M('D5:1.5 C5:.5 A#4:1 G4:3 -:6 D5:1 G5:1 A#5:1 A5:2 F5:1 -:6')                          # 小提琴問
    V2=M('-:6 D#4:1 G4:1 C5:1 C5:.5 A#4:.5 A4:2 -:6 G#4:1 C5:1 D#5:1 D5:3')                     # 大提琴答
    V3=M('G5:2 D#5:1 F5:2 C5:1 D5:1 A#4:1 D5:1 F5:3 D#5:1 G5:1 C6:1 A#5:1.5 A5:.5 G5:1 G#5:2 F5:1 F#5:3')
    V4=M('A#4:1 D#5:1 G5:1 A4:1 C5:1 F5:1 A#4:2 G4:1 D5:3 C5:1 D#5:1 G5:1 D5:2 A#4:1 C5:1 D#5:1 G#5:1 A4:3')
    b=0
    for i in range(4): bar(b,('Gm','Gm','Eb','D')[i],.8+.04*i,i); b+=3
    for sec in range(4):
        P=(A,B)[sec%2]
        for i,c in enumerate(P): bar(b+i*3,c,.92+.04*sec,i); sec>1 and [add('choir' if sec==3 else 'horn',b+i*3,3.1,p,40) for p in X[c][1]]
        if sec%2==0: run('vln',b,V1,92); run('vc',b,V2,96); sec and (run('vc',b,octv(V1,-1),58),run('vln',b,octv(V2,1),54))
        else: run('vln',b,V3,92); run('vc',b,octv(V4,-1),92)
        b+=24
    return b
def white():
    start(54,{'harp':(46,0,.82,.24,.18),'flt':(73,0,.88,.18,-.12),'choir':(52,0,.95,.20,0),'pad':(89,0,.95,.14,0),'str':(48,0,.9,.12,.06),'glk':(9,0,.9,.07,.3),'vc':(42,0,.8,.19,-.06),'low':(43,0,.6,.14,0)})
    X={'Ab':('G#1',['G#3','C4','D#4']),'Db':('C#2',['G#3','C#4','F4']),'Eb':('D#2',['G3','A#3','D#4']),'Fm':('F1',['G#3','C4','F4']),'Cm':('C2',['G3','C4','D#4']),'Bbm':('A#1',['A#3','C#4','F4']),'E':('E2',['G#3','B3','E4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.2,lo,34*hot); [add('choir',b,4.5,p,36*hot) for p in t]; [add('pad',b,4.6,p,28) for p in t]; [add('str',b,4.4,N(p)+12,18*hot) for p in t]
        for k,p in enumerate((N(lo)+12,N(t[0]),N(t[1]),N(t[2]),N(t[0])+12,N(t[1])+12,N(t[2])+12)): add('harp',b+k*.5,2.4,p,(46 if k==0 else 36)*hot)
        i%2 and add('glk',b+3.5,2,N(t[2])+24,28)
    A='Ab Db Ab Eb Fm Db Bbm Eb'.split(); B='Db Eb Cm Fm Db E Ab Ab'.split()
    MA=M('C5:2 D#5:1 G#5:1 F5:3 D#5:.5 C#5:.5 C5:2 G#4:1 C5:1 A#4:3 -:1 C5:1 F5:1 G#5:2 G#5:1.5 F5:.5 C#5:2 F5:1 D#5:1 C#5:1 C5:1 D#5:3 -:1')
    MB=M('F5:1 G#5:1 C#6:2 A#5:1.5 G#5:.5 G5:2 G5:1 D#5:1 C5:2 G#5:3 F5:1 F5:1 G#5:1 F5:1 C#5:1 B4:1 E5:1 G#5:2 C5:4 -:4')
    b=0; bar(0,'Ab',.8,0); bar(4,'Db',.8,1); b=8
    for sec,(P,m,who) in enumerate(((A,MA,'flt'),(B,MB,'vc'),(A,MA,'vc'))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.04*sec,i)
        run(who,b,octv(m,-1) if who=='vc' else m,78); sec==2 and run('flt',b,m,60); b+=32
    return b
def ending():
    start(76,{'pno':(0,0,.62,.24,-.12),'vln':(40,0,.74,.20,-.16),'flt':(73,0,.78,.17,.14),'vc':(42,0,.68,.20,.08),'str':(48,0,.72,.19,0),'harp':(46,0,.7,.16,.26),'horn':(60,0,.74,.18,.12),'low':(43,0,.45,.20,0),'choir':(52,0,.88,.13,0),'glk':(9,0,.85,.07,.3),'tim':(47,0,.6,.14,0),'cym':(0,128,.6,.07,-.2)})
    X={'D':('D2',['A3','D4','F#4']),'A':('A1',['A3','C#4','E4']),'Bm':('B1',['F#3','B3','D4']),'G':('G1',['G3','B3','D4']),'F#m':('F#1',['F#3','A3','C#4']),'Em':('E2',['G3','B3','E4']),'Gm':('G1',['G3','A#3','D4']),'C':('C2',['G3','C4','E4'])}
    def bar(b,c,hot=1.0,i=0,full=0):
        lo,t=X[c]; add('low',b,4.1,lo,(42+14*full)*hot); [add('str',b,4.2,p,(28+14*full)*hot) for p in t]
        for k,p in enumerate((N(lo)+12,N(t[0]),N(t[1]),N(t[2]),N(t[0])+12,N(t[2]),N(t[1]),N(t[2]))): add('pno',b+k*.5,1.8,p,(54 if k==0 else 38)*hot)
        i%2 and [add('harp',b+2+k*.5,1.6,N(t[k])+12,34*hot) for k in range(3)]
        if full: [add('horn',b,4.1,p,38*hot) for p in t[:2]]; i%4==0 and (add('tim',b,1.5,N(lo) if N(lo)>35 else N(lo)+12,66),add('cym',b,4,49,46))
        if full>1: [add('choir',b,4.2,p,44) for p in t]
    A='D A Bm G D F#m G A'.split(); B='G A F#m Bm Em G Gm A'.split(); F='D A Bm G D F#m G A'.split(); Z='G A F#m Bm G A D D'.split()
    MA=M('F#4:1 A4:1 D5:2 C#5:1.5 B4:.5 A4:2 B4:1 D5:1 F#5:1.5 E5:.5 D5:3 B4:1 A4:1 D5:1 F#5:1 A5:1 A5:1.5 G#5:.5 F#5:2 G5:1 F#5:1 D5:1 B4:1 E5:3 -:1')
    MB=M('B5:2 G5:1 D5:1 E5:1.5 F#5:.5 A5:2 A5:1 F#5:1 C#5:2 D5:1 F#5:1 B5:2 G5:1.5 F#5:.5 E5:1 B4:1 D5:1 G5:1 B5:2 A#5:1.5 A5:.5 G5:1 D5:1 E5:1 C#5:1 A5:2')
    MF=M('F#5:1 A5:1 D6:2 C#6:1.5 B5:.5 A5:2 B5:1 D6:1 F#6:2 E6:1 D6:1 B5:2 A5:1 D6:1 F#6:1 A6:1 A6:1 F#6:1 C#6:2 D6:1.5 C#6:.5 B5:1 D6:1 C#6:3 -:1')      # 〈小小的翅膀〉的第一段，從 F 大調搬到 D 大調
    MZ=M('B5:2 D6:2 C#6:1.5 B5:.5 A5:1 E5:1 A5:2 F#5:1 C#5:1 D5:1 F#5:1 B5:2 B5:1.5 A5:.5 G5:1 D5:1 E5:1 G5:1 C#6:1 E6:1 D6:4 -:4')
    b=0; bar(0,'D',.76,0); bar(4,'G',.76,1); b=8
    for sec,(P,m,who,f) in enumerate(((A,MA,'pno',0),(B,MB,'vc',0),(A,MA,'vln',1),(F,octv(MF,-1),'flt',0),(B,MB,'vln',2),(F,octv(MF,-1),'vln',2),(Z,MZ,'vln',2))):
        for i,c in enumerate(P): bar(b+i*4,c,.88+.03*sec,i,f); sec in (3,6) and add('glk',b+i*4+3.5,1.6,N(X[c][1][2])+24,30)
        run(who,b,octv(m,1) if who=='pno' else octv(m,-1) if who=='vc' else m,82); sec==2 and run('vc',b,octv(m,-1),60); sec==3 and run('pno',b,m,44); sec in (4,5,6) and (run('horn',b,octv(m,-1),66),run('flt',b,m,48)); b+=32
    for i,c in enumerate(('G','D','Gm','D')): bar(b+i*4,c,.74-.06*i,1); i==3 and add('glk',b+14,3,N('D6'),34)
    return b+16
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
