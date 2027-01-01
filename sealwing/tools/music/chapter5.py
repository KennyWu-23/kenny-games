# 影片 16～19（羅德索移、埃思德倫）的四首，全部是新旋律。發聲和混音用 cave.py 的
#   〈插在地上的劍〉rode：羅德索移。68 拍、E 小調，小號一個人吹，鼓在很遠的地方；第二音偶爾降下來，像風吹過來的沙
#   〈八樣花紋〉esder：埃思德倫神殿。73 拍的三拍子、升 G 小調，撥弦和馬林巴互相接話，像踩踏板一樣一步一步
#   〈燒起來的天空〉blaze：多倫記得的那一天。144 拍、升 C 小調，弦樂一直往前趕，人聲在上面喊
#   〈最後一個願望〉oath：兄妹道別、第一代國王和愛利思娜。66 拍、D 小調，大提琴和雙簧管一人一句，最後停在大調上
# 用法：uv run --no-project --with numpy --with scipy python tools/music/chapter5.py 曲名 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
from chapter2 import M,octv
N=C.n
def rode():
    start(68,{'tpt':(56,0,.82,.18,.06),'eng':(69,0,.7,.22,-.14),'low':(43,0,.5,.26,0),'str':(48,0,.72,.16,0),'drum':(116,0,.72,.26,0),'harp':(46,0,.7,.18,.26),'pad':(89,0,.8,.08,0),'choir':(52,0,.88,.10,-.05)})
    X={'Em':('E2',['G3','B3','E4']),'F':('F2',['A3','C4','F4']),'C':('C2',['G3','C4','E4']),'G':('G1',['G3','B3','D4']),'Am':('A1',['A3','C4','E4']),'D':('D2',['A3','D4','F#4']),'Bm':('B1',['F#3','B3','D4']),'B':('B1',['F#3','B3','D#4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.2,lo,58*hot); [add('str',b,4.3,p,42*hot) for p in t]; [add('pad',b,4.4,p,26) for p in t]
        for k,p in enumerate((t[0],t[1],t[2],t[1])): add('harp',b+k,2.4,N(p)+(12 if k==2 else 0),(50 if k==0 else 38)*hot)
        if i%2==0: [add('drum',b+x,1.4,36,v*hot) for x,v in ((0,74),(.66,38),(3.5,44))]
    A='Em F Em C Am G F Em'.split(); B='C D Bm Em Am F B B'.split()
    MA=M('E4:1.5 G4:.5 B4:2 A4:1 C5:1 F4:2 G4:1.5 F#4:.5 E4:2 -:1 G4:1 C5:1 D5:1 E5:3 D5:.5 C5:.5 B4:2 G4:1 B4:1 A4:1.5 G4:.5 F4:2 E4:4')
    MB=M('E5:2 G5:1 E5:1 F#5:1.5 E5:.5 D5:2 D5:1 B4:1 F#4:2 G4:3 B4:1 C5:1.5 B4:.5 A4:1 E5:1 F5:2 C5:1 A4:1 B4:3 A4:.5 G4:.5 F#4:3 -:1')
    b=0
    for i,c in enumerate(('Em','F')): bar(b+i*4,c,.8,i)
    b=8
    for sec,(P,m,who) in enumerate(((A,MA,'tpt'),(B,MB,'eng'),(A,MA,'tpt'))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.06*sec,i); sec==2 and [add('choir',b+i*4,4.3,p,42) for p in X[c][1]]
        run(who,b,m if who=='tpt' else m,78); sec==2 and run('eng',b,octv(m,-1),52); b+=32
    return b
def esder():
    start(73,{'piz':(45,0,.5,.30,-.2),'mar':(12,0,.55,.26,.22),'low':(43,0,.4,.22,0),'bsn':(70,0,.6,.20,-.08),'flt':(73,0,.74,.18,.12),'cel':(8,0,.8,.15,.3),'pad':(89,0,.8,.08,0),'choir':(52,0,.9,.10,0),'tub':(14,0,.8,.10,-.28),'tam':(116,0,.5,.16,0)})
    X={'G#m':('G#1',['D#4','G#4','B4']),'E':('E2',['E4','G#4','B4']),'C#m':('C#2',['E4','G#4','C#5']),'D#':('D#2',['D#4','G4','A#4']),'A':('A1',['E4','A4','C#5']),'F#':('F#1',['C#4','F#4','A#4']),'B':('B1',['D#4','F#4','B4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,2.9,lo,54*hot); add('piz',b,.5,N(lo)+12,74*hot)
        for k,(x,p) in enumerate(((.5,t[0]),(1,t[1]),(2,t[2]),(2.5,t[1]))): add('piz',b+x,.4,p,(50 if k%2==0 else 40)*hot)
        for x,p in ((.75,t[2]),(1.5,t[1]),(1.75,t[0]),(2.75,t[2])): add('mar',b+x,.5,p,46*hot)
        [add('pad',b,3.2,p,26) for p in t]; i%2==0 and add('tam',b,1.4,36,58*hot); i%8==0 and add('tub',b,7,'G#4' if c!='A' else 'A4',54*hot)
    A='G#m E G#m A C#m G#m A D#'.split(); B='E B C#m G#m A F# D# D#'.split()
    MA=M('G#3:1.5 B3:.5 D#4:1 E4:2 B3:1 D#4:1.5 C#4:.5 B3:1 C#4:3 E4:1.5 D#4:.5 C#4:1 B3:2 G#3:1 A3:1 C#4:1 E4:1 D#4:3')
    MB=M('G#5:1.5 F#5:.5 E5:1 D#5:2 B4:1 E5:1 G#5:1 C#5:1 D#5:3 C#5:1.5 E5:.5 A5:1 G#5:1 F#5:1 C#5:1 D#5:1.5 C#5:.5 A#4:1 G4:2 -:1')
    b=0
    for i in range(4): bar(b+i*3,'G#m' if i%2==0 else 'A',.82,i)
    b=12
    for sec,(P,m,who) in enumerate(((A,MA,'bsn'),(B,MB,'flt'),(A,MA,'bsn'),(B,MB,'flt'))):
        for i,c in enumerate(P):
            bar(b+i*3,c,.92+.03*sec,i); sec>1 and [add('choir',b+i*3,3.2,p,34) for p in X[c][1]]
            i%2 and [add('cel',b+i*3+1+k*.5,1.6,N(X[c][1][k])+12,36) for k in range(3)]
        run(who,b,m,80); sec==2 and run('flt',b,octv(m,2),44); sec==3 and run('bsn',b,octv(m,-2),44); b+=24
    return b
def blaze():
    start(144,{'str':(48,0,.5,.26,.06),'vln':(40,0,.5,.18,-.18),'low':(43,0,.22,.30,0),'horn':(60,0,.55,.24,.16),'choir':(52,0,.74,.26,0),'taiko':(116,0,.32,.34,0),'tom':(117,0,.26,.18,-.2),'kit':(0,128,.26,.20,.05),'hat':(0,128,.14,.13,.3),'pno':(0,0,.5,.18,.24),'cym':(0,128,.34,.16,-.2),'tub':(14,0,.6,.13,.26)})
    X={'C#m':('C#2',['G#3','C#4','E4','G#4']),'A':('A1',['A3','C#4','E4','A4']),'E':('E2',['G#3','B3','E4','G#4']),'B':('B1',['F#3','B3','D#4','F#4']),'F#m':('F#1',['A3','C#4','F#4','A4']),'G#':('G#1',['G#3','C4','D#4','G#4']),'D':('D2',['A3','D4','F#4','A4'])}
    def bar(b,c,hot=1.0,i=0,thin=False,fill=False):
        lo,t=X[c]; r=N(lo)+(12 if N(lo)<30 else 0)
        for k in range(16):
            if thin and k%2: continue
            add('str',b+k*.25,.24,N(t[(0,1,2,1,3,1,2,1)[k%8]])+12,(68 if k%4==0 else 46)*hot)
        for k in range(8): add('low',b+k*.5,.42,r,(98 if k in(0,3,6) else 58)*hot); thin or add('hat',b+k*.5,.1,42,(48 if k%2==0 else 30)*hot)
        add('pno',b,1.4,N(lo)+12,70*hot); add('pno',b+1.5,1.4,N(t[3]),52*hot); add('pno',b+3,.9,N(t[2]),52*hot)
        if not thin: [add('taiko',b+x,.5,36 if x in(0,3) else 41,v*hot) for x,v in ((0,112),(1.5,84),(3,98),(3.5,66))]; add('kit',b+1,.3,40,70*hot); fill or add('kit',b+3,.3,40,88*hot)
        if fill: [add('tom',b+2+k*.25,.25,(50,48,47,45,43,41,40,38)[k],74+5*k) for k in range(8)]
        if i%4==0: add('cym',b,3,49 if i==0 else 57,(86 if i==0 else 52)*hot); add('tub',b,5,N(lo)+36 if N(lo)+36<74 else N(lo)+24,60*hot)
    V='C#m A E B C#m A F#m G#'.split(); B='A B C#m E F#m D G# G#'.split()
    MA=M('C#5:1.5 E5:.5 G#5:2 F#5:1 E5:1 C#5:2 B4:1.5 E5:.5 G#4:2 F#5:1.5 E5:.5 D#5:2 C#5:1 E5:1 G#5:1 B5:1 A5:2 E5:1 C#5:1 A5:1.5 G#5:.5 F#5:1 E5:1 D#5:3 -:1')
    MB=M('E5:2 C#5:1 E5:1 F#5:2 D#5:1 F#5:1 G#5:3 E5:1 B5:2 G#5:2 A5:1.5 G#5:.5 F#5:2 F#5:1 A5:1 D6:2 C6:3 G#5:1 D#5:3 -:1')
    b=0
    for i,c in enumerate(('C#m','C#m','A','A')): bar(b+i*4,c,.84+.03*i,i,True,i==3)
    b+=16
    for sec,(P,m,who,h) in enumerate(((V,MA,'horn',.96),(B,MB,'vln',.98),(V,MA,'choir',1.03),(B,MB,'choir',1.05))):
        for i,c in enumerate(P): bar(b+i*4,c,h,i,False,i==7); [add('choir' if sec<2 else 'horn',b+i*4,4.05,p,40) for p in X[c][1][:3]]
        run(who,b,octv(m,-1) if who=='horn' else m,96); sec>1 and (run('horn',b,octv(m,-1),80),run('vln',b,m,70)); sec==1 and run('horn',b,octv(m,-1),58); b+=32
    for i,c in enumerate(('A','A','G#','G#')): bar(b+i*4,c,.86,i,True,i==3); [add('choir',b+i*4,4.1,p,54) for p in X[c][1][:3]]
    return b+16
def oath():
    start(66,{'vc':(42,0,.66,.28,-.14),'oboe':(68,0,.72,.20,.14),'harp':(46,0,.66,.24,.24),'str':(48,0,.76,.15,0),'low':(43,0,.5,.18,0),'pno':(0,0,.6,.16,-.22),'pad':(89,0,.8,.07,0)})
    X={'Dm':('D2',['A3','D4','F4']),'Bb':('A#1',['A#3','D4','F4']),'F':('F2',['A3','C4','F4']),'C':('C2',['G3','C4','E4']),'Gm':('G1',['A#3','D4','G4']),'A':('A1',['A3','C#4','E4']),'D':('D2',['A3','D4','F#4']),'Csus':('C2',['G3','C4','F4'])}
    def bar(b,c,hot=1.0,i=0):
        lo,t=X[c]; add('low',b,4.1,lo,50*hot); [add('str',b,4.2,p,38*hot) for p in t]; [add('pad',b,4.3,p,24) for p in t]
        for k,p in enumerate((N(lo)+12,N(t[0]),N(t[1]),N(t[2]),N(t[1])+12,N(t[2]),N(t[1]),N(t[0]))): add('harp',b+k*.5,2.2,p,(56 if k==0 else 42)*hot)
        i%2 and add('pno',b+2,2.2,N(t[2])+12,40*hot)
    A='Dm Bb F C Gm Dm Bb A'.split(); B='Bb C Dm F Gm Bb A D'.split()
    MA=M('A3:1 D4:1 F4:1.5 E4:.5 D4:2 A#3:1 C4:1 A3:3 F4:1 E4:1.5 D4:.5 C4:2 D4:1 G4:1 A#4:1 A4:1 F4:3 D4:1 D4:1.5 E4:.5 F4:1 D4:1 C#4:3 -:1')
    MB=M('D5:1.5 C5:.5 A#4:2 C5:1 E5:1 G5:2 F5:2 D5:1 A4:1 C5:3 A4:1 A#4:1.5 A4:.5 G4:1 D5:1 F5:2 D5:1 A#4:1 A4:1 C#5:1 E5:2 F#5:4')
    b=0; bar(0,'Dm',.8,0); bar(4,'A',.8,1); b=8
    for sec,(P,m,who) in enumerate(((A,MA,'vc'),(B,MB,'oboe'),(A,MA,'vc'),(B,MB,'oboe'))):
        for i,c in enumerate(P): bar(b+i*4,c,.9+.05*sec,i)
        run(who,b,m,82); sec==2 and run('oboe',b,octv(m,1),50); sec==3 and run('vc',b,octv(m,-1),66); b+=32
    return b
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
