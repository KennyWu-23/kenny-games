# 西倫森林那一段的兩首，都是全新旋律。風格照錄影量到的：速度、調性、編制像原作，旋律、和弦、鼓點重新寫。發聲和混音用 cave.py 的
#   〈西倫森林〉forest：在森林裡走動。每分鐘 92 拍、C 多利亞調式（小調，但第六音是亮的）；低音一路撥著十六分音符，高音笛踩著附點一階一階往下走
#   〈市民團〉camp：走到據點外圍、進了屋子也是這一首。每分鐘 120 拍，低音來回四個音不停，重音固定「3＋3＋2」
# 要好跟：鼓型固定兩小節一輪，每一拍都踩得到；旋律的長音都落在拍子上
# 用法：uv run --no-project --with numpy --with scipy python tools/music/scene10.py forest|camp 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
from scene5 import run
N=C.n
def forest():
    start(92,{'harp':(46,0,.34,.30,-.22),'pizz':(45,0,.28,.20,.20),'low':(32,0,.16,.30,0),'flute':(72,0,.55,.24,.14),'rec':(74,0,.5,.22,-.14),'box':(10,0,.6,.07,-.4),'str':(48,0,.55,.15,-.05),'horn':(60,0,.6,.15,.22),'drum':(116,0,.30,.22,0),'shake':(0,128,.18,.09,.32),'choir':(52,0,.6,.05,.05)})
    # 每個和弦：低音、撥弦用的四個音
    X={'Cm':('C2',['C3','G3','D#4','G4']),'F':('C2',['C3','A3','C4','F4']),'Bb':('A#1',['A#2','F3','D4','F4']),'Gm':('G1',['G2','G3','A#3','D4']),'G':('G1',['G2','G3','B3','D4']),'Ab':('G#1',['G#2','G#3','C4','D#4']),'Eb':('D#2',['D#3','G3','A#3','D#4']),'Fm':('F1',['F2','G#3','C4','F4'])}
    PAT=[0,1,2,3,1,2,0,1,2,3,1,2,0,2,3,2]                         # 3＋3＋3＋3＋4：撥弦自己就有附點的味道，落點跟笛子一樣
    def bar(b,c,hot=1.0,full=True):
        lo,t=X[c]
        for k in range(16): add('harp',b+k*.25,.7,t[PAT[k]],(74 if k==0 else 62 if k in(3,6,9,12) else 46)*hot)
        for x,d,q,v in ((0,1.4,0,84),(1.5,.45,7 if c!='F' else 5,66),(2,1.4,0,78),(3.5,.45,12,62)): add('low',b+x,d,N(lo)+q+(12 if N(lo)<28 else 0),v*hot)
        if full:
            for k in (0,3,6,9,12): add('pizz',b+k*.25,.4,N(t[2 if k%2 else 3])+12,(66 if k==0 else 52)*hot)
    def beat(b,hot=1.0,odd=False):                                 # 手鼓：咚　噠咚　噠；沙鈴每半拍一下
        for x,p,v in ((0,36,92),(1,48,58),(1.5,43,54),(2,38,82),(3,48,64))+(((3.5,43,58),(3.75,43,48)) if odd else ()): add('drum',b+x,.5,p,v*hot)
        for k in range(8): add('shake',b+k*.5,.1,70,(66 if k%2==0 else 44)*hot)
    A='Cm F Cm G Cm F Ab G'.split(); A2='Cm F Bb Eb Ab Fm G G'.split(); B='Ab Bb Gm Cm Ab Bb F G'.split()
    MA=[('G6',1.5),('F6',.5),('D#6',1),('D6',1), ('C6',1.5),('D6',.5),('A5',2), ('G5',.75),('C6',.75),('D#6',.5),('D6',1),('C6',1), ('B5',1.5),('C6',.5),('D6',2),
        ('G6',1.5),('F6',.5),('D#6',1),('F6',1), ('A6',1.5),('G6',.5),('F6',2), ('D#6',.75),('C6',.75),('G#5',.5),('C6',1),('D#6',1), ('D6',3),(None,1)]
    MA2=[('D#6',.75),('G6',.75),('C7',.5),('A#6',1),('G6',1), ('A6',1.5),('F6',.5),('C6',2), ('D6',.75),('F6',.75),('A#6',.5),('A6',1),('F6',1), ('G6',1.5),('D#6',.5),('A#5',2),
         ('C6',.75),('D#6',.75),('G#6',.5),('G6',1),('D#6',1), ('F6',1.5),('G6',.5),('C6',2), ('B5',1),('D6',1),('G6',1.5),('F6',.5), ('D6',3),(None,1)]
    MB=[('C5',1.5),('D#5',.5),('G#5',2), ('F5',1.5),('D5',.5),('A#4',2), ('D5',.75),('G5',.75),('A#5',.5),('A5',1),('G5',1), ('G5',1.5),('F5',.5),('D#5',2),
        ('C5',1.5),('D#5',.5),('C6',2), ('A#5',1.5),('A5',.5),('F5',2), ('A5',.75),('G5',.75),('F5',.5),('A5',1),('C6',1), ('B5',3),(None,1)]
    for i in range(2): bar(i*4,'Cm',.86+.08*i,i==1); beat(i*4,.7+.2*i,i==1)
    b=8
    for i,c in enumerate(A): bar(b+i*4,c); beat(b+i*4,1,i%2==1)
    run('flute',b,MA,80); b+=32
    for i,c in enumerate(A2):
        bar(b+i*4,c,1.02); beat(b+i*4,1,i%2==1); [add('str',b+i*4,4.1,N(p)+(0 if k else 12),44) for k,p in enumerate(X[c][1][1:])]
    run('flute',b,MA2,84); run('rec',b,[(p and p[:-1]+str(int(p[-1])-1),d) for p,d in MA2],62); b+=32
    for i,c in enumerate(B):                                       # 換木笛和圓號，暗一點，像走進樹蔭
        bar(b+i*4,c,.88,False); beat(b+i*4,.8,i%2==1); [add('str',b+i*4,4.1,p,50) for p in X[c][1][1:]]; [add('choir',b+i*4,4.1,p,46) for p in X[c][1][2:]]
    run('rec',b,MB,86); run('horn',b,[(p and p[:-1]+str(int(p[-1])-1),d) for p,d in MB],56)
    for x,p in ((3,'D#7'),(3.5,'C7'),(11,'D7'),(11.5,'A#6'),(19,'C7'),(19.5,'D#7'),(27,'F7'),(27.5,'C7'),(30,'D7'),(30.5,'B6'),(31,'G6')): add('box',b+x,2,p,58)
    b+=32
    for i,c in enumerate(A): bar(b+i*4,c,1.04); beat(b+i*4,1.05,i%2==1); [add('str',b+i*4,4.1,p,46) for p in X[c][1][1:]]
    run('flute',b,MA,88); run('horn',b,[('C4',4),('A3',4),('G3',4),('B3',4),('C4',4),('C4',4),('C4',4),('B3',3.6)],62); return b+32
def camp():
    start(120,{'low':(32,0,.14,.32,0),'gtr':(24,0,.30,.26,-.24),'dul':(15,0,.42,.20,.28),'rec':(74,0,.5,.24,.06),'str':(48,0,.5,.13,-.06),'horn':(60,0,.55,.16,.18),'drum':(116,0,.26,.30,0),'tom':(117,0,.22,.18,-.12),'shake':(0,128,.16,.10,.3)})
    # 低音來回：每半拍一下，重音在 0、3、6
    X={'Am':('A1','G1',['A3','C4','E4']),'G':('G1','F1',['G3','B3','D4']),'F':('F1','E1',['A3','C4','F4']),'C':('C2','B1',['G3','C4','E4']),'Dm':('D2','C2',['A3','D4','F4']),'Em':('E1','D2',['G3','B3','E4'])}
    def bar(b,c,hot=1.0,gt=True):
        r,s,ch=X[c]; r=N(r)+(12 if N(r)<31 else 0); s=N(s)+(12 if N(s)<31 else 0)
        for k,q in enumerate((r,r,s,r,r+7,r,s,r+7)): add('low',b+k*.5,.44,q,(96 if k==0 else 88 if k in(3,6) else 62)*hot)
        if gt:
            for k in range(8):
                if k in(0,3,6): [add('gtr',b+k*.5+j*.012,.7,p,(78 if k==0 else 68)*hot) for j,p in enumerate(ch)]
                else: add('gtr',b+k*.5,.4,N(ch[k%3])+12,44*hot)
    def beat(b,hot=1.0,fill=False):
        for k in range(8): add('drum',b+k*.5,.4,36 if k in(0,4) else 43,(104 if k==0 else 90 if k in(3,6) else 76 if k==4 else 40)*hot); add('shake',b+k*.5,.1,70,(70 if k%2==0 else 48)*hot)
        for k in (0,3,6): add('tom',b+k*.5,.4,38 if k==0 else 45,(84 if k==0 else 72)*hot)
        if fill: [add('tom',b+3+k*.25,.2,(50,48,45,43)[k],70+6*k) for k in range(4)]
    A='Am Am G Am F G Am Am'.split(); A2='Am C G Am F G Em Am'.split(); B='F G C Am F G Em Em'.split()
    MA=[('E5',1.5),('A5',1.5),('G5',1), ('E5',1.5),('D5',1.5),('C5',1), ('D5',1.5),('G5',1.5),('B5',1), ('A5',3),(None,1),
        ('C6',1.5),('A5',1.5),('F5',1), ('B5',1.5),('G5',1.5),('D5',1), ('E5',1.5),('G5',1.5),('D5',1), ('E5',3),(None,1)]
    MA2=[('A5',1.5),('C6',1.5),('B5',1), ('G5',1.5),('E5',1.5),('C5',1), ('D5',1.5),('B4',1.5),('D5',1), ('E5',3),('G5',1),
         ('A5',1.5),('C6',1.5),('D6',1), ('B5',1.5),('A5',1.5),('G5',1), ('G5',1.5),('F#5',1.5),('E5',1), ('A5',3),(None,1)]
    MB=[('A4',3),('C5',1), ('B4',1.5),('D5',1.5),('G5',1), ('E5',3),('D5',1), ('C5',1.5),('B4',1.5),('A4',1), ('F5',3),('E5',1), ('D5',1.5),('G5',1.5),('D5',1), ('E5',4), ('B4',2.5),(None,1.5)]
    for i in range(4): bar(i*4,'Am',.8+.06*i,i>1); beat(i*4,.66+.1*i,i==3)
    b=16
    for i,c in enumerate(A): bar(b+i*4,c); beat(b+i*4,1,i==7)
    run('dul',b,MA,82); b+=32
    for i,c in enumerate(A2): bar(b+i*4,c); beat(b+i*4,1,i==7); [add('str',b+i*4,4.1,p,44) for p in X[c][2]]
    run('rec',b,MA2,88); run('dul',b,[(p and p[:-1]+str(int(p[-1])-1),d) for p,d in MA2],58); b+=32
    for i,c in enumerate(B): bar(b+i*4,c,.92); beat(b+i*4,.85,i==7); [add('str',b+i*4,4.1,p,54) for p in X[c][2]]
    run('horn',b,MB,84); run('dul',b+2,[('C6',.5),('E6',.5),('A6',2.5),(None,4.5),('E6',.5),('G6',.5),('C7',2.5),(None,4.5),('C6',.5),('F6',.5),('A6',2.5),(None,4.5),('B5',.5),('E6',.5),('G6',2.5)],56); b+=32
    for i,c in enumerate(A): bar(b+i*4,c,1.03); beat(b+i*4,1.05,i==7); [add('str',b+i*4,4.1,p,48) for p in X[c][2]]
    run('rec',b,MA,90); run('horn',b,[(p and p[:-1]+str(int(p[-1])-1),d) for p,d in MA],64); return b+32
if __name__=='__main__':
    k=globals()[sys.argv[1]](); C.LOOP=k*60/C.BPM; C.main(sys.argv[2])
