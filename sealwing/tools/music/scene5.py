# 石碑兩首，都是全新旋律；發聲和混音用 cave.py 的（同一個洞穴的殘響）
#   〈雙刃啟程〉verse：派蒂亞唸石碑。先只有高音鐘一閃一閃，低弦再慢慢墊進來；主題是洞穴曲〈石中之詩〉開頭四個音移到 E 小調
#   〈被禁止的名字〉omen：唸完以後的談話。撥弦穩穩地走八分音符，大提琴偶爾問一句，停在沒有解決的 D 和弦上再接回開頭
# 用法：uv run --no-project --with numpy --with scipy python tools/music/scene5.py verse|omen 輸出.wav
import sys; sys.path.insert(0,'tools/music')
import cave as C
from scene3 import start,add
def chord(b,d,root,ch,sv,pv=40):
    add('low',b,d*1.03,root,58); add('pad',b,d*1.03,C.n(root)+24,pv)
    for c in ch: add('str',b,d*1.04,c,sv)
def run(t,at,mel,v,tw=None,up=12,tv=26):
    for p,d in mel:
        if p: add(t,at,d*1.05,p,v+(5 if d>=1.5 else 0)); tw and d>=1 and add(tw,at+.02,min(d,2),C.n(p)+up,v-tv)
        at+=d
def verse():
    start(92,{'bell':(8,0,.62,.36,.14),'box':(10,0,.65,.13,-.3),'low':(43,0,.4,.22,0),'str':(48,0,.6,.19,-.05),'harp':(46,0,.5,.12,-.22),'cello':(42,0,.55,.20,.18),'flute':(73,0,.65,.13,-.12),'choir':(52,0,.7,.08,.05),'timp':(47,0,.4,.15,-.1),'pad':(89,0,.5,.05,0)})
    for i in range(4):                                         # 前奏：空五度，像石頭上的字一個一個亮起來
        b=i*4; hi=['E4','B4','E5','B5','E6','B5'] if i<2 else ['A4','E5','A5','E6','B5','E5']
        for k,p in enumerate(hi): add('bell',b+k*.5,3,p,44+4*k if k<5 else 50); k%2 and add('box',b+k*.5+.02,2.4,C.n(p)+12,38)
        add('pad',b,4.1,'E3',34)
        if i>=2: add('low',b,4.1,'E1',46); [add('str',b,4.15,c,30+3*i) for c in ('E3','B3')]
    Em,Cj,Am,Bj,G,Dj=('E1',['G3','B3','E4']),('C2',['G3','C4','E4']),('A1',['A3','C4','E4']),('B1',['F#3','B3','D#4']),('G1',['G3','B3','D4']),('D2',['F#3','A3','D4'])
    prog=[Em,Cj,Am,Bj,Em,G,Am,Bj, Cj,G,Dj,Em,Am,Em,Cj,Bj, Em,Cj,Am,Bj,Cj,Dj,Em,Em]
    for i,(r,ch) in enumerate(prog):
        b=16+i*4; chord(b,4,r,ch,(42 if i<8 else 50 if i<16 else 54)-(12 if i==23 else 0))
        if i>=4:
            root=C.n(r)+24; q=[C.n(c)+12 for c in ch]
            for k,p in enumerate([root,q[0],q[1],q[2],q[1]+0,q[2],q[1],q[0]]): i<23 and add('harp',b+k*.5,1.4,p,(50 if k==0 else 38)+(4 if i>=16 else 0))
        if i>=16: [add('choir',b,4.1,c,46) for c in ch[1:]]
        if i%4==0: add('timp',b,3,C.n(r)+12 if C.n(r)<30 else C.n(r),58)
    A=[('B5',1.5),('G5',.5),('F#5',1),('B4',1),('E5',2),('G5',1),('E5',1),('C6',1.5),('A5',.5),('G5',1),('E5',1),('F#5',3),('D#5',1),
       ('B5',1.5),('G5',.5),('F#5',1),('B4',1),('D5',1),('G5',1),('B5',2),('A5',1),('C6',1),('E6',1.5),('D6',.5),('B5',4)]
    run('bell',16,A,68,'box')
    B=[('G3',2),('C4',1),('D4',1),('D4',3),('B3',1),('A3',1.5),('D4',.5),('F#4',2),('E4',4),('C4',1.5),('B3',.5),('A3',2),('B3',2),('G3',1),('B3',1),('E4',1.5),('D4',.5),('C4',1),('G3',1),('F#3',2),('B3',1),('D#4',1)]
    run('cello',48,B,74)
    for b,p in [(51,'G5'),(51.5,'E5'),(55,'D6'),(55.5,'B5'),(59,'A5'),(61,'B5'),(61.5,'G5'),(62.5,'E5'),(67,'E6'),(67.5,'C6'),(70.5,'B5'),(75,'G5'),(78,'D#6'),(79,'B5')]: add('bell',b,2.6,p,52); add('box',b+.02,2,C.n(p)+12,32)
    D=[('B5',1.5),('G5',.5),('F#5',1),('B4',1),('E5',1),('G5',1),('C6',1.5),('B5',.5),('C6',1),('E6',1.5),('D6',.5),('C6',1),('D#6',2),('B5',2),('E6',1.5),('D6',.5),('C6',1),('G5',1),('D6',1.5),('C6',.5),('A5',1),('F#5',1),('E5',4)]
    run('bell',80,D,72,'box'); run('flute',80,[(p,d) for p,d in D],58)
    for k,p in enumerate(['E5','B5','E6','B5']): add('bell',108+k*.5,3,p,46-3*k)
    return 112
def omen():
    start(92,{'pizz':(45,0,.45,.32,-.12),'low':(43,0,.4,.22,0),'str':(48,0,.6,.13,-.05),'cello':(42,0,.55,.24,.18),'bell':(8,0,.62,.20,.2),'box':(10,0,.65,.08,-.3),'timp':(47,0,.4,.18,-.1),'choir':(52,0,.7,.06,.05),'pad':(89,0,.5,.05,0)})
    Em,Cj,Am,G,Dj,Bm=('E2',['G3','B3','E4']),('C2',['G3','C4','E4']),('A1',['A3','C4','E4']),('G1',['G3','B3','D4']),('D2',['F#3','A3','D4']),('B1',['F#3','B3','D4'])
    prog=[Am,G,Dj,Em,Am,G,Cj,Dj, Cj,Dj,Bm,Em,Am,Em,Dj,Dj]
    for i,(r,ch) in enumerate(prog):
        b=i*4; chord(b,4,r,ch,40 if i<8 else 48,36); n=C.n(r)+(12 if C.n(r)>=33 else 24); q=[C.n(c) for c in ch]
        pat=[n,q[0],q[1],q[2],q[1],q[2],q[1],q[0]] if i%2==0 else [n,q[0],q[1],q[0],q[2],q[1],q[0],q[1]]
        for k,p in enumerate(pat): add('pizz',b+k*.5,.5,p,(84 if k==0 else 70 if k==4 else 58)+(4 if i>=8 else 0))
        if i%2==0: add('timp',b,3,C.n(r) if C.n(r)>=33 else C.n(r)+12,64)
        if i>=8: [add('choir',b,4.1,c,40) for c in ch[1:]]
    run('cello',0,[('E3',3),('C3',1),('D3',2),('B2',2),('A2',1.5),('D3',.5),('F#3',2),('E3',4),('C3',1),('E3',1),('A3',2),('G3',1.5),('F#3',.5),('D3',2),('E3',2),('G3',1),('E3',1),('F#3',4)],72)
    run('cello',32,[('G3',1.5),('E3',.5),('C4',2),('B3',1),('A3',1),('F#3',2),('D3',1.5),('F#3',.5),('B3',2),('G3',3),('E3',1),('A3',1.5),('B3',.5),('C4',2),('B3',2),('G3',2),('A3',4),('F#3',3.5)],78)
    for b,p in [(14,'B5'),(15,'G5'),(15.5,'F#5'),(29,'A5'),(30,'D6'),(31,'F#5'),(46,'B5'),(47.5,'G5'),(48,'F#5'),(58,'B5'),(59.5,'A5'),(60,'F#5'),(61.5,'D5')]: add('bell',b,2.6,p,58); add('box',b+.02,2,C.n(p)+12,34)
    return 64
if __name__=='__main__':
    n=globals()[sys.argv[1]](); C.LOOP=n*60/C.BPM; C.main(sys.argv[2])
