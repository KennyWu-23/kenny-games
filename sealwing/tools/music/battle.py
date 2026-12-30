# 戰鬥曲〈巢穴鼓聲〉和勝利短曲：風格照原作（大鼓、銅管重擊、高音笛），鼓點和旋律全新。
# 用法：uv run --no-project --with numpy --with scipy python tools/music/battle.py battle|win 輸出.wav
import sys, os, subprocess, struct, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
HOME='C:/Users/user/ai-music'; FS=HOME+'/fluidsynth/fluidsynth-v2.6.4-win10-x64-cpp11/bin/fluidsynth.exe'; SF=HOME+'/sf/MuseScore_General.sf3'
SR=44100; TPB=480; NN={k:i for i,k in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
def n(s): return s if isinstance(s,int) else NN[s[:-1]]+12*(int(s[-1])+1)
NN2={'Bb':'A#','Eb':'D#','Ab':'G#'}; rnd=np.random.default_rng(7)
# 名稱 → (音色, 殘響, 音量, 左右)；kit 是鼓組
TR={'str':(48,.32,.30,-.25),'spic':(45,.25,.24,-.35),'low':(42,.22,.30,.25),'bass':(33,.08,.30,0),'horn':(60,.4,.30,.2),'brass':(61,.3,.52,.12),'trp':(56,.35,.26,.05),'flute':(73,.4,.20,-.15),
    'choir':(52,.5,.13,0),'harp':(46,.4,.16,-.4),'bell':(14,.5,.12,.35),'timp':(47,.3,.34,.1),'taiko':(116,.28,.74,-.12),'tom':(117,.24,.50,.2),'cym':(0,.22,.52,.1),'boom':(118,.1,.50,0),'hit':(55,.3,.46,-.1),'tuba':(58,.2,.13,-.1),'rev':(119,.3,.26,0),'swirl':(48,.45,.95,-.3),'trem':(44,.45,.8,.3),'fue':(77,.42,.30,.08),'pan':(75,.4,.16,-.2),'kit':(0,.14,.46,0)}
LAG=dict(low=60,bass=26,horn=35,brass=15,trp=10,fue=41,pan=32,hit=6,str=60)      # 這些取樣起音慢（毫秒，量出來的），混音時提前，才會跟鼓點落在一起
ev={k:[] for k in TR}
def add(t,b,d,p,v): ev[t].append((max(0,b+(rnd.normal(0,.008) if t not in('str','choir') else 0)),d,n(p),int(np.clip(v+rnd.normal(0,4),1,127))))
CH={'Am':('A',0,3,7),'F':('F',0,4,7),'G':('G',0,4,7),'Em':('E',0,3,7),'Dm':('D',0,3,7),'E':('E',0,4,7),'C':('C',0,4,7),'Bd':('B',0,3,6),'A':('A',0,4,7)}
def root(c,o): return n(CH[c][0]+str(o))
def tones(c,lo,k=3):                                     # 從 lo 往上找 k 個和弦音
    r=root(c,0)%12; s={(r+i)%12 for i in CH[c][1:]}; o=[]; p=lo
    while len(o)<k:
        if p%12 in s: o.append(p)
        p+=1
    return o
def drums(b,fill=False,half=False,crash=False):
    if crash: add('kit',b,1,49,104)
    for i in range(8):
        if fill and i>=5: continue
        add('kit',b+i*.5,.2,42 if i%4!=3 else 46,66 if i%2==0 else 50)
    for x in ((0,1.5,2.5) if not half else (0,2.5)): add('kit',b+x,.3,36,108)
    for x in (1,3): add('kit',b+x,.3,38,102 if not half else 84)
    if fill:
        for i,p in enumerate((50,50,48,48,45,43)): add('kit',b+2.5+i*.25,.2,p,92+i*4)
    add('taiko',b,1,36,96); add('taiko',b+2.5,.6,41,72)
def groove(b,c,st=1.0,pump=True):                         # 弦樂碎弓、低音、銅管墊底
    r=root(c,2); r=r if r>=n('E2') else r+12; t=tones(c,n('E4'),3)
    pat=[0,0,2,0,1,0,2,1]
    for i in range(8): add('spic',b+i*.5,.42,t[pat[i]],(86 if i%4==0 else 66)*st); add('low',b+i*.5,.4,r+(12 if i in(3,6) else 0),(92 if i%4==0 else 72)*st)
    if pump:
        for x,d,q in ((0,.9,0),(1,.4,0),(1.5,.9,0),(2.5,.4,12),(3,.45,7 if CH[c][3]==7 else 6),(3.5,.4,0)): add('bass',b+x,d,r-12+q if r-12>=28 else r+q,98*st)
def pad(b,c,v=54,ch=True):
    for p in tones(c,n('G3'),3): add('str',b,3.95,p,v)
    if ch:
        for p in tones(c,n('A3'),3): add('choir',b,3.9,p,v-6)
def mel(t,b,s,v=92,tr=0):                                 # 「音名:拍」一串，- 是休止
    for w in s.split():
        p,d=w.split(':'); d=float(d)
        if p!='-': add(t,b,d*.94,n(p)+tr,v+(6 if d>=1.5 else 0))
        b+=d
CH.update({'Cm':('C',0,3,7),'Ab':('G#',0,4,7),'Bb':('A#',0,4,7),'Eb':('D#',0,4,7),'Fm':('F',0,3,7),'Gm':('G',0,3,7)})
def battle():
    # 風格照原作戰鬥曲（量錄影得到的）：每分鐘 162 拍、C 小調系，大鼓一路連打、開頭一陣渦流，後半才進來高音笛。鼓點、和弦、旋律都是新寫的。
    # 拍子要好跟：鼓型固定兩小節一輪、每一拍都有低音大鼓踩著、第二四拍是小鼓；重音永遠是同一組「3＋3＋2」，銅管、低音、旋律全部落在這組重音上。過門只在第八小節。
    N=lambda q:' '.join(NN2.get(w.split(':')[0][:-1],w.split(':')[0][:-1])+w.split(':')[0][-1]+':'+w.split(':')[1] if w[0]!='-' else w for w in q.split())
    def drum8(b,ch,hot=1.0,stab=1.0,pad_=0):
        for r in range(8):
            x=b+r*4; c=ch[r]; fill=r==7; r1=root(c,1); r1=r1 if r1>=n('E1') else r1+12
            for k in range(8):
                y=x+k*.5; acc=k in(0,3,6)
                if fill and k>=4: break
                add('taiko',y,.45,36 if k%2==0 else 43,((122 if k==0 else 108) if k%2==0 else 74 if acc else 50)*hot)            # 每拍一下重的，中間輕輕帶過
                if acc: add('tom',y,.4,38 if k==0 else 43,(104 if k==0 else 92)*hot); add('cym',y,.6,55 if k else 49 if r%4==0 else 57,((112 if r==0 else 84) if k==0 and r%4==0 else 58 if k==0 else 70)*hot)
                add('cym',y,.15,42,(58 if k%2==0 else 44)*hot)
            for q in ((1,3) if not fill else (1,)): add('kit',x+q,.3,40,(96 if q==1 else 108)*hot)                                      # 第二、第四拍
            for q in ((0,2) if not fill else (0,)): add('kit',x+q,.4,36,112*hot); add('boom',x+q,.5,'C2',104 if q==0 else 84)
            for k in range(8): add('low',x+k*.5,.42,r1+12,(100 if k in(0,3,6) else 70)*hot); add('bass',x+k*.5,.42,r1 if r1>=28 else r1+12,(98 if k in(0,3,6) else 72)*hot)
            if stab and r%2==0:                              # 銅管：單數小節敲三下「3＋3＋2」，雙數小節讓大鼓回答
                f=root(c,3); f=f if f>=n('G3') else f+12; t=[f,f+7,f+12]+[f+12+CH[c][2]]
                for k in (0,3,6):
                    for q in t: add('brass',x+k*.5,.36,q,104*stab); add('hit',x+k*.5,.3,q,72*stab)
            elif not fill:
                g=root(c,2); g=g if g<=n('C3') else g-12
                for k,q,v in ((4,g+7,92),(5,g+7,82),(6,g+(3 if CH[c][2]==3 else 4),100),(7,g+2,90)): add('timp',x+k*.5,.5,q,v)
            if pad_:
                for q in tones(c,n('G3'),3): add('str',x,3.95,q,pad_)
        for k in range(8): add('kit',b+30+k*.25,.2,(50,50,48,48,47,47,43,43)[k],84+k*5); add('taiko',b+30+k*.25,.2,43 if k%2 else 38,82+k*5)
    A='Cm Cm Ab Bb Cm Eb Ab G'.split(); D='Cm Cm Ab Bb Cm Cm Ab G'.split(); B='Ab Bb Gm Cm Ab Bb Fm G'.split()
    MA=N('C5:1.5 D5:1.5 Eb5:1 G5:3 F5:.5 Eb5:.5 C5:1.5 Eb5:1.5 F5:1 D5:3 -:1 C5:1.5 D5:1.5 Eb5:1 Bb5:3 G5:1 Ab5:1.5 G5:1.5 F5:1 G5:3 -:1')
    HA=N('G4:1.5 G4:1.5 C5:1 Eb5:3 C5:1 Ab4:1.5 C5:1.5 C5:1 Bb4:3 -:1 G4:1.5 G4:1.5 C5:1 G5:3 Eb5:1 C5:1.5 C5:1.5 C5:1 B4:3 -:1')
    MB=N('Eb5:3 D5:.5 C5:.5 D5:2 F5:2 D5:1.5 Eb5:1.5 F5:1 G5:3 -:1 C6:3 Bb5:.5 Ab5:.5 Bb5:1.5 Ab5:1.5 F5:1 Ab5:1.5 G5:1.5 F5:1 G5:3 -:1')
    # 前奏兩小節：弦樂和木管亂竄的渦流，底下的大鼓已經穩穩地數拍子
    R=np.random.default_rng(5); add('cym',0,3,49,116); add('boom',0,1,'C2',120); add('rev',4.2,3.7,60,90)
    for k in range(120):
        x=float(R.uniform(0,7)); top=60+22*min(1,x/5); add('swirl',x,.22,int(R.integers(58,int(top)+3)),56+30*min(1,x/4))
        if k%2: add('trem',x,.5,int(R.integers(63,int(top)+4)),50)
    for k in range(8): add('taiko',k,.5,36,84+k*5); add('timp',k,.5,'C2',70+k*5)
    for k in (0,3,6,8,11,14): add('tom',k*.5,.4,38,84+k*2)
    b=8; drum8(b,D); b+=32
    drum8(b,D,1.0,.9,40); mel('horn',b,N('C4:1.5 D4:1.5 Eb4:1 G4:4 -:8 C4:1.5 D4:1.5 Eb4:1 G4:4 -:8'),96); b+=32
    drum8(b,A,.94,.62,44); mel('fue',b,MA,104); mel('pan',b,MA,80); b+=32
    drum8(b,B,.96,.62,50); mel('fue',b,MB,108); mel('pan',b,MB,84); mel('horn',b,N('Ab3:4 Bb3:4 Bb3:4 C4:4 Ab3:4 Bb3:4 C4:4 B3:3 -:1'),84); b+=32
    drum8(b,A,1.0,.7,52); mel('horn',b,MA,104,-12); mel('trp',b,MA,88,-12); mel('fue',b,MA,104); mel('pan',b,HA,92); b+=32
    drum8(b,B,1.0,.7,56); mel('fue',b,MB,110); mel('pan',b,MB,92); mel('horn',b,MB,100,-12); mel('trp',b,MB,84,-12)
    return b+32,162.0
def win():                                               # 勝利：同一個動機改成大調，收在明亮的和弦
    mel('trp',0,'E5:.33 E5:.33 E5:.34 A5:1 G#5:.5 E5:.5 F#5:.5 G#5:.5 A5:3',104); mel('horn',0,'C#5:.33 C#5:.33 C#5:.34 E5:1 E5:.5 C#5:.5 D5:.5 E5:.5 E5:3',92); mel('brass',0,'A4:.33 A4:.33 A4:.34 C#5:1 B4:.5 A4:.5 A4:.5 B4:.5 C#5:3',92)
    for x,p in ((0,'A2'),(1,'A2'),(2,'E2'),(3,'D2'),(4,'A2'),(5,'A2')): add('timp',x,.9,p,100); add('low',x,.9,p,92)
    for i,p in enumerate(('A4','C#5','E5','A5','C#6','E6','A6')): add('harp',4+i*.12,2,p,82); add('bell',4+i*.12,2,p,60)
    add('kit',4,2,49,96); add('kit',0,1,49,80)
    for p in ('A3','C#4','E4','A4'): add('str',4,3.4,p,76)
    return 12,116.0
def vlq(x):
    o=[x&127]; x>>=7
    while x: o.append(x&127|128); x>>=7
    return bytes(o[::-1])
def midi(notes,prog,ch,bpm,path):
    e=[]
    for b,d,p,v in notes: e+=[(int(b*TPB),1,p,v),(int((b+d)*TPB),0,p,0)]
    e.sort(key=lambda x:(x[0],x[1])); tr=b'\x00\xff\x51\x03'+int(6e7/bpm).to_bytes(3,'big')+bytes([0,0xC0|ch,prog,0,0xB0|ch,91,0,0,0xB0|ch,93,0]); last=0
    for t,on,p,v in e: tr+=vlq(t-last)+bytes([(0x90 if on else 0x80)|ch,p,v]); last=t
    tr+=vlq(TPB*6)+b'\xff\x2f\x00'; open(path,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TPB)+b'MTrk'+struct.pack('>I',len(tr))+tr)
def ir(sec=2.0):
    m=int(SR*sec); t=np.arange(m)/SR; out=[]
    for c in range(2):
        w=np.random.default_rng(40+c).normal(size=m); h=np.zeros(m)
        for lo,hi,rt in [(120,600,1.7),(600,2500,1.5),(2500,8000,1.0)]: h+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),w)*np.exp(-6.9*t/rt)
        h=np.concatenate([np.zeros(int(.018*SR)),h]); out.append(h/np.sqrt((h**2).sum()))
    return np.stack(out,1)
def main(which,out):
    beats,bpm=dict(battle=battle,win=win)[which](); L=int(beats*60/bpm*SR); tmp=os.path.join(os.path.dirname(os.path.abspath(out)),'_stem_'+which); os.makedirs(tmp,exist_ok=True); ps=[]; use=[k for k in TR if ev[k]]
    for k in use:
        midi(ev[k],TR[k][0],9 if k in('kit','cym') else 0,bpm,f'{tmp}/{k}.mid'); ps.append(subprocess.Popen([FS,'-ni','-q','-R','0','-C','0','-g','0.8','-r',str(SR),'-O','float','-T','wav','-F',f'{tmp}/{k}.wav',SF,f'{tmp}/{k}.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
    for p in ps: assert p.wait()==0
    dry=np.zeros((L+SR*6,2)); wet=np.zeros_like(dry)
    for k in use:
        _,send,vol,pan=TR[k]; _,x=wavfile.read(f'{tmp}/{k}.wav'); x=x.astype(np.float64)[int(LAG.get(k,0)*SR/1000) if which=='battle' else 0:][:len(dry)]; rms=np.sqrt((x**2).mean()); g=min(vol/np.abs(x).max(),vol*(1 if k in('swirl','trem') else .24)/max(rms,1e-6)); x=x*g*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
        if k=='cym': x=sosfilt(butter(2,500,'high',fs=SR,output='sos'),x,axis=0)
        if k in('choir','str','spic','low'): x=sosfilt(butter(1,90 if k!='low' else 45,'high',fs=SR,output='sos'),x,axis=0)
        print(f'{k:6s} peak {np.abs(x).max():.3f} rms {np.sqrt((x**2).mean()):.4f} notes {len(ev[k])}'); dry[:len(x)]+=x; wet[:len(x)]+=x*send
    h=ir(); w=np.stack([fftconvolve(wet[:,c],h[:,c])[:len(dry)] for c in range(2)],1); y=sosfilt(butter(2,32,'high',fs=SR,output='sos'),dry*.85+w*.9,axis=0)
    if which=='battle': z=y[:L].copy(); tail=y[L:]; z[:len(tail)]+=tail      # 餘音疊回開頭，循環沒有斷點
    else: z=y[:L]; f=SR; z[-f:]*=np.linspace(1,0,f)[:,None]
    z=np.tanh(z/np.abs(z).max()*1.9)/np.tanh(1.9)*.82; wavfile.write(out,SR,(z*32767).astype(np.int16)); print(os.path.basename(out),f'{len(z)/SR:.2f}s rms {20*np.log10(np.sqrt((z**2).mean())):.1f} dB')
if __name__=='__main__': main(sys.argv[1],sys.argv[2])
