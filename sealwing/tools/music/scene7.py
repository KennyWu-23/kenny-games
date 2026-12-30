# 牆破了那一段的兩首，都是全新旋律。風格照錄影量到的：速度、調性、重音的位置像原作，旋律、和弦、鼓點重新寫。發聲和混音用 battle.py 的
#   〈崩落〉crumble：洞穴快塌了。每分鐘 146 拍，低音 D 一直敲不停，上面的弦樂用半音磨著，沒有真正的旋律，只有銅管一次比一次高
#   〈出口〉wayout：牆破以後往外跑。每分鐘 152 拍、B 小調，重音固定「3＋3＋2」，弦樂和小號的主題一路往上；開頭四個音就是洞穴曲〈石中之詩〉反過來往上走
# 用法：uv run --no-project --with numpy --with scipy python tools/music/scene7.py crumble|wayout 輸出.wav
import sys; which,out=sys.argv[1:3]; sys.argv=['battle.py','none',out]; sys.path.insert(0,'tools/music')
import battle as B
from battle import add,mel,n,root,tones,CH
CH.update({'F#m':('F#',0,3,7),'F#':('F#',0,4,7),'Bm':('B',0,3,7),'D':('D',0,4,7),'C#d':('C#',0,3,6),'A#d':('A#',0,3,6)})
def low8(b,r,hot=1.0,deg=(0,0,0,12,0,0,12,0)):                 # 低音八分音符，重音在 0、3、6
    for k in range(8): v=(104 if k in(0,3,6) else 72)*hot; add('low',b+k*.5,.42,r+deg[k],v); add('bass',b+k*.5,.42,(r if r-12<28 else r-12)+deg[k],v)
def beat(b,hot=1.0,first=False,fill=False,snare=True):          # 固定一小節的鼓型，每一拍都踩得到
    for k in range(8):
        if fill and k>=4: break
        acc=k in(0,3,6); add('taiko',b+k*.5,.45,36 if k%2==0 else 43,((118 if k==0 else 102) if k%2==0 else 76 if acc else 50)*hot); add('cym',b+k*.5,.15,42,(58 if k%2==0 else 42)*hot)
        if acc: add('tom',b+k*.5,.4,38 if k==0 else 43,(100 if k==0 else 86)*hot)
    for q in ((0,2) if not fill else (0,)): add('kit',b+q,.4,36,108*hot)
    if snare:
        for q in ((1,3) if not fill else (1,)): add('kit',b+q,.3,40,(90 if q==1 else 102)*hot)
    if fill:
        for k in range(8): add('kit',b+2+k*.25,.2,(50,50,48,48,47,47,43,43)[k],84+k*4); add('taiko',b+2+k*.25,.2,43 if k%2 else 38,80+k*4)
    if first: add('cym',b,3,49,106)
def crumble():
    D=n('D2'); prog=[(0,('G3','A#3','C#4')),(0,('G3','A#3','C#4')),(1,('G3','B3','D#4')),(0,('F#3','A#3','D4')),(0,('G3','A#3','C#4')),(0,('G3','A#3','E4')),(-1,('G3','A#3','E4')),(-1,('A3','C#4','G4'))]
    for r in range(2):
        for i,(s,ch) in enumerate(prog):
            b=(r*8+i)*4; low8(b,D+s,.94+.06*r,(0,0,0,1,0,0,-1,0)); beat(b,.92+.08*r,i==0,i==7)
            for c in ch: add('str',b,3.95,c,58+3*i+4*r)
            for k in range(8): add('spic',b+k*.5,.4,n(ch[(0,1,2,1,0,2,1,2)[k]])+12,(84 if k in(0,3,6) else 58)+4*r)
            if i%2==0:                                          # 銅管半音往上頂，下一小節換定音鼓回答
                for k in (0,3,6): [add('brass',b+k*.5,.36,n(c)+(1 if k==6 else 0),88+3*i+4*r) for c in ch[:2]]; add('hit',b,.3,n(ch[0]),80)
            else:
                for k,q in ((3,0),(4,0),(5,1),(6,0),(7,-1)): add('timp',b+k*.5,.45,D+12+s+q-12,84+3*k)
            for p,(x,d) in zip((n(ch[2])+12,n(ch[2])+13),((0,3),(3,1))): add('trem',b+x,d,p,46+3*i)
        mel('horn',r*32,'D4:3 D#4:1 D4:4 D#4:3 F#4:1 D4:4 D4:3 F4:1 E4:4 G4:3 F4:1 C#4:4',92+8*r); mel('trp',r*32+16,'D5:3 F5:1 E5:4 G5:3 F5:1 C#5:3 -:1',74+8*r)
    return 64,146.0
def wayout():
    A='Bm G D A Bm G Em F#'.split(); C='G A F#m Bm G A F# F#'.split(); E='Bm A G D Em Bm G F#'.split()
    MA='F#4:1.5 C#5:1.5 D5:1 F#5:1.5 G5:1.5 D5:1 A5:3 F#5:.5 G5:.5 E5:3 -:1 F#4:1.5 C#5:1.5 D5:1 B5:1.5 A5:1.5 G5:1 G5:1.5 F#5:1.5 E5:1 F#5:3 -:1'
    MC='D5:1.5 E5:1.5 G5:1 C#6:3 A5:1 A5:1.5 G#5:1.5 F#5:1 F#5:3 -:1 D5:1.5 E5:1.5 G5:1 E6:3 C#6:1 D6:1.5 C#6:1.5 B5:1 A#5:3 -:1'
    ME='F#6:3 D6:1 E6:1.5 C#6:1.5 A5:1 D6:3 B5:1 A5:1.5 D6:1.5 F#6:1 G6:3 E6:1 F#6:1.5 D6:1.5 B5:1 D6:1.5 E6:1.5 D6:1 C#6:3 -:1'
    def sec(b0,ch,hot,stab,padv,arp=False):
        for i,c in enumerate(ch):
            b=b0+i*4; r=root(c,1); r=r+12 if r<n('E2') else r; low8(b,r,hot); beat(b,hot,i==0,i==7)
            t=tones(c,n('F#4'),3)
            for k in range(8): add('spic',b+k*.5,.42,t[(0,1,2,0,1,2,0,1)[k]],(90 if k in(0,3,6) else 62)*hot)
            for q in tones(c,n('F#3'),3): add('str',b,3.95,q,padv)
            if stab and i%2==0:
                f=root(c,3); f=f if f>=n('F#3') else f+12
                for k in (0,3,6):
                    for q in (f,f+7,f+12): add('brass',b+k*.5,.36,q,96*stab)
            if arp:
                for k in range(8): add('harp',b+k*.5,.8,tones(c,n('B4'),4)[(0,1,2,3,2,1,2,3)[k]],62); 
                for q in tones(c,n('A3'),3): add('choir',b,3.9,q,56)
            if i%4==0: add('timp',b,2,r+(12 if r<n('A2') else 0),96)
    sec(0,A,.86,.0,46); mel('horn',0,MA,88,-12); mel('fue',0,MA,86)                                 # 先圓號起頭
    sec(32,A,1,.7,52); mel('trp',32,MA,92); mel('horn',32,MA,94,-12); mel('fue',32,MA,96)
    sec(64,C,.96,.62,56,True); mel('fue',64,MC,104); mel('pan',64,MC,82); mel('horn',64,'B3:4 C#4:4 C#4:4 D4:4 B3:4 E4:4 D4:4 C#4:3 -:1',84)
    sec(96,E,1.04,.8,60,True); mel('trp',96,ME,98,-12); mel('fue',96,ME,104); mel('horn',96,ME,90,-24); mel('bell',96,ME,60)
    return 128,152.0
if __name__=='__main__': B.battle=lambda:dict(crumble=crumble,wayout=wayout)[which](); B.main('battle',out)
