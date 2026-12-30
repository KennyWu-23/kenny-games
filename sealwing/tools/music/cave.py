# 洞穴曲〈石中之詩〉：全新旋律。風格沿用原作洞穴曲的作法：極低的大鼓、高音音樂盒慢慢往下滴、大片空白。
# 用法：uv run --no-project --with numpy --with scipy python tools/music/cave.py 輸出.wav
import sys, os, subprocess, struct, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile
HOME='C:/Users/user/ai-music'
FS=HOME+'/fluidsynth/fluidsynth-v2.6.4-win10-x64-cpp11/bin/fluidsynth.exe'; SF=HOME+'/sf/MuseScore_General.sf3'
SR=44100; TPB=480; BPM=63.0
N={k:i for i,k in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
def n(s): return N[s[:-1]]+12*(int(s[-1])+1)
rnd=np.random.default_rng(12)
# 每軌：名稱 → (音色 program, bank, 殘響送出量, 這一軌的最大音量, 左右位置)
TR={'bell':(8,0,.55,.50,.16),'box':(10,0,.6,.17,-.32),'drum':(116,0,.42,.50,0),'timp':(47,0,.4,.26,-.1),
    'bass':(43,0,.35,.13,.08),'pad':(89,0,.5,.045,0),'choir':(52,0,.7,.085,.05),'harp':(46,0,.5,.13,-.25),'cello':(42,0,.5,.15,.2)}
ev={k:[] for k in TR}
def add(t,beat,dur,pitch,vel):          # 拍點稍微前後浮動，像人彈的
    h=rnd.normal(0,.012) if t not in('pad','bass','choir') else 0
    ev[t].append((max(0,beat+h),dur,n(pitch) if isinstance(pitch,str) else pitch,int(np.clip(vel+rnd.normal(0,3),1,127))))
# B 小調；一句 8 拍，空白佔一半。A＝石頭滴水，B＝有人在念詩，C＝往上看到一線光，再回 A
A1=[(0,'F#6',74),(1,'D6',62),(1.5,'C#6',58),(2.5,'F#5',60),(4,'G5',52),(5,'F#5',46)]
A2=[(0,'E6',72),(1,'C#6',60),(1.5,'B5',56),(2.5,'G5',60),(4,'F#5',50)]
A3=[(0,'D6',72),(.5,'F#6',66),(1.5,'A6',70),(3,'G6',58),(3.5,'E6',54),(5,'C#6',50)]
A4=[(0,'B5',66),(1.5,'A#5',60),(3,'F#5',52),(4.5,'B4',46)]
B1=[(0,'B5',60),(1,'D6',64),(2,'F#6',70),(3.5,'E6',62),(4,'D6',58),(5.5,'E6',56)]
B2=[(0,'C#6',62),(1,'E6',64),(2,'G6',72),(3.5,'F#6',62),(5,'D6',56)]
def phrase(at,mel,box=True,oct2=False):
    for b,p,v in mel:
        add('bell',at+b,2.6,p,v)
        if box and v>=60: add('box',at+b+.02,2.0,n(p)+12,v-24)
        if oct2: add('harp',at+b,1.8,n(p)-12,v-16)
def boom(at,lo,v=104,second=True):       # 咚——咚：第二下高一點，像心跳
    add('drum',at,3,lo,v); add('timp',at,3,lo+12,v-24)
    if second: add('drum',at+.95,3,lo+5,v-14); add('timp',at+.95,3,lo+17,v-34)
def drone(at,dur,ps,v): 
    for p in ps: add('pad',at,dur,p,v)
def low(at,dur,p,v=58): add('bass',at,dur,p,v)
bars=0
def nxt(k=1):
    global bars; b=bars*8; bars+=k; return b
Bm,G,Em,Fs=23,19,16,18
seq=[(A1,'B1',Bm),(A2,'G1',G),(A3,'E1',Em),(A4,'F#1',Fs)]
for r in range(2):
    for i,(m,root,d) in enumerate(seq):
        b=nxt(); boom(b,d+12,100+4*(i==0)); phrase(b+(.0 if i%2==0 else 0),m,box=r>0)
        low(b,7.4,root,50+6*r); drone(b,8.2,[n(root)+24,n(root)+31],34)
        if r: add('choir',b+2,5.6,n(root)+36,34); 
# B 段：大提琴念第一行詩，琴鐘在上面回應
cel=[('B2',3),('D3',1),('F#3',2.5),('E3',1.5),('G3',3),('F#3',1),('E3',1.5),('C#3',2.5),('D3',3),('E3',1),('F#3',2.5),('A3',1.5),('F#3',4),('A#2',4)]
b0=bars*8; t=b0
for p,d in cel: add('cello',t,d*1.03,p,72); t+=d
for m,root,d,ch in [(B1,'B1',Bm,['F#4','D4']),(B2,'E1',Em,['G4','E4']),(B1,'G1',G,['F#4','D4']),(A4,'F#1',Fs,['E4','C#4'])]:
    b=nxt(); boom(b,d+12,88); low(b,7.6,root,58); drone(b,8.2,[n(root)+24,n(root)+31,n(root)+36],36)
    for c in ch: add('choir',b+.5,7.2,c,42)
    for k,(bb,p,v) in enumerate(m):
        if k>=2: add('bell',b+bb+1,2.4,p,v-14)
    for k,iv in enumerate([0,7,12,19,24,19,12,7]): add('harp',b+k,1.6,n(root)+12+iv,40+4*(k%4==0))
# C 段：往上走，看到光
C1=[(0,'D6',66),(.5,'F#6',68),(1,'B6',76),(2.5,'A6',68),(3,'F#6',62),(4,'G6',64),(5.5,'D6',54)]
C2=[(0,'E6',66),(.5,'G6',68),(1,'B6',74),(2.5,'C#7',76),(4,'A#6',64),(5.5,'F#6',54)]
for m,root,d,ch in [(C1,'G1',G,['B4','G4','D4']),(C2,'E1',Em,['B4','G4','E4']),(A3,'B1',Bm,['F#4','D4']),(A4,'F#1',Fs,['F#4','C#4'])]:
    b=nxt(); boom(b,d+12,104); phrase(b,m,True,True); low(b,7.6,root,62); drone(b,8.2,[n(root)+24,n(root)+31,n(root)+36],40)
    for c in ch: add('choir',b,7.8,c,50)
# 最後兩句只剩滴水聲，接回開頭
for m,root,d in [(A1[:4],'B1',Bm),(A4[:2],'F#1',Fs)]:
    b=nxt(); boom(b,d+12,92,second=True); phrase(b,m,False); low(b,7,root,46); drone(b,8.2,[n(root)+24,n(root)+31],30)
BEATS=bars*8; LOOP=BEATS*60/BPM
def vlq(x):
    o=[x&127]; x>>=7
    while x: o.append(x&127|128); x>>=7
    return bytes(o[::-1])
def midi(notes,prog,bank,path):
    e=[]
    for b,d,p,v in notes: e+= [(int(b*TPB),1,p,v),(int((b+d)*TPB),0,p,0)]
    e.sort(key=lambda x:(x[0],x[1])); us=int(6e7/BPM)
    tr=b'\x00\xff\x51\x03'+us.to_bytes(3,'big')+b'\x00\xb0\x00'+bytes([bank])+b'\x00\xc0'+bytes([prog])+b'\x00\xb0\x5b\x00\x00\xb0\x5d\x00'; last=0
    for t,on,p,v in e: tr+=vlq(t-last)+bytes([0x90 if on else 0x80,p,v]); last=t
    tr+=vlq(TPB*8)+b'\xff\x2f\x00'
    open(path,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TPB)+b'MTrk'+struct.pack('>I',len(tr))+tr)
def reverb_ir(sec=4.2,pre=.028):         # 大洞穴的殘響：高音先散掉
    m=int(SR*sec); t=np.arange(m)/SR; out=[]
    for ch in range(2):
        w=np.random.default_rng(90+ch).normal(size=m); ir=np.zeros(m)
        for lo,hi,rt in [(60,400,3.6),(400,1800,3.0),(1800,5000,1.9),(5000,11000,.9)]:
            ir+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),w)*np.exp(-6.9*t/rt)
        for d,g in [(.031,.5),(.047,.38),(.071,.3),(.103,.22)]: ir[int((d+ch*.006)*SR)]+=g*6
        ir=np.concatenate([np.zeros(int(pre*SR)),ir]); out.append(ir/np.sqrt((ir**2).sum()))
    return np.stack(out,1)
def main(out):
    tmp=os.path.join(os.path.dirname(os.path.abspath(out)),'_stem'); os.makedirs(tmp,exist_ok=True)
    L=int(LOOP*SR); ps=[]
    for k,(prog,bank,*_) in TR.items():
        midi(ev[k],prog,bank,f'{tmp}/{k}.mid')
        ps.append(subprocess.Popen([FS,'-ni','-q','-R','0','-C','0','-g','0.8','-r',str(SR),'-O','float','-T','wav','-F',f'{tmp}/{k}.wav',SF,f'{tmp}/{k}.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
    for p in ps: assert p.wait()==0
    dry=np.zeros((L+SR*14,2)); wet=np.zeros_like(dry)
    for k,(_,_,send,vol,pan) in TR.items():
        _,x=wavfile.read(f'{tmp}/{k}.wav'); x=x.astype(np.float64); x=x[:len(dry)]
        if k=='bell': x=sosfilt(butter(1,5200,'low',fs=SR,output='sos'),x,axis=0)
        if k in('pad','choir'): x=sosfilt(butter(2,[110,3200],'band',fs=SR,output='sos'),x,axis=0)
        if k=='drum': x=sosfilt(butter(2,900,'low',fs=SR,output='sos'),x,axis=0)
        x*=vol/np.abs(x).max()*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
        pk=np.abs(x).max(); print(f'{k:6s} peak {pk:.3f} notes {len(ev[k])}')
        dry[:len(x)]+=x; wet[:len(x)]+=x*send
    ir=reverb_ir(); w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:len(dry)] for c in range(2)],1)
    y=dry*.78+w*.95; y=sosfilt(butter(2,26,'high',fs=SR,output='sos'),y,axis=0)
    loop=y[:L].copy(); tail=y[L:]; loop[:len(tail)]+=tail      # 尾巴的餘音疊回開頭：循環接起來聽不出斷點
    loop=np.tanh(loop/np.abs(loop).max()*1.25)/np.tanh(1.25)*.84
    wavfile.write(out,SR,(loop*32767).astype(np.int16)); print(f'loop {LOOP:.2f}s  rms {20*np.log10(np.sqrt((loop**2).mean())):.1f} dB  seam {np.abs(loop[0]-loop[-1]).max():.4f}')
if __name__=='__main__': main(sys.argv[1])
