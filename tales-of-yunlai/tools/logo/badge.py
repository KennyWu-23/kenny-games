# 正方形徽章：badge(文字環) 給 128 以上；mini 給 64 以下（沒有字、環變細、臉放大）
from eng import *
import eng,base64,io,re
P=re.findall(r'base64,([^@<]+)@@',open('_fexp.txt',encoding='utf8').read()); FC=[Image.open(io.BytesIO(base64.b64decode(p))).convert('RGBA') for p in P]; FC=[f.crop(f.getbbox()) for f in FC]
def paste(s,im,x,y,clip,ol=0):
    A=np.asarray(im).astype(float); h,w=A.shape[:2]; X,Y=int(x-w/2),int(y-h); B=np.zeros((s.H,s.W,4)); x0,y0,x1,y1=max(0,X),max(0,Y),min(s.W,X+w),min(s.H,Y+h); B[y0:y1,x0:x1]=A[y0-Y:y1-Y,x0-X:x1-X]; a=B[...,3]/255*clip
    if ol: s.flat(s.grow(a>.5,ol),LINE)
    s.p=B[...,:3]*a[...,None]+s.p*(1-a[...,None]); s.a=a+s.a*(1-a)
def cinz(s,ch,sz,x,y,rot):
    f=ImageFont.truetype('fonts/Cinzel.ttf',sz*SS); f.set_variation_by_axes([800]); t=Image.new('L',(sz*SS*3,sz*SS*3)); ImageDraw.Draw(t).text((sz*SS*1.5,sz*SS*1.86),ch,font=f,fill=255,anchor='ms',stroke_width=1); t=t.rotate(rot,Image.BICUBIC); B=s._big(); B.paste(t,(int(x*SS-t.width/2),int(y*SS-t.height/2))); return s._dn(B)
def base(s,cx,cy,R,w,sqr=0):
    disc=(lambda r: s.rect(cx-r,cy-r,cx+r,cy+r,max(4,sqr-(R-r)))) if sqr else (lambda r: s.ell(cx,cy,r))
    m=disc(R); s.line(m,3); s.lit(m,GOLD,6,(.76,.42),.42); s.flat(disc(R-6),LINE); s.lit(disc(R-8),RED,16,(.56,.36),.18); s.flat(disc(R-w+4),LINE); s.lit(disc(R-w+3),GOLD,4,(.5,.76),.35); s.flat(disc(R-w),LINE); sky=disc(R-w-2); s.lit(sky,BLUE,1,(.42,.95),0)
    s.glow(cx,cy-R*.2,R*.8,'#fff0b0',.0)
    return disc,sky
def finish(s,disc,sky,keep,ycut): # 臉的下半身收進環裡：環的下半圈蓋回來
    k=~sky&(s.yy>ycut); s.p=np.where(k[...,None],keep[0],s.p); s.a=np.where(k,keep[1],s.a)
def badge():
    s=L(256,256); cx=cy=128; R=124; disc,sky=base(s,cx,cy,R,34)
    for q in ([(56,150,22,16),(84,142,24,20),(110,156,26,16)],[(150,150,22,16),(176,140,24,20),(204,152,22,16)]): s.lit(s.puff(q)&sky,CLOUD,10,(1,.72),.4)
    t='TALES OF YUNLAI'; W=dict(I=.62,F=.9,E=.9,L=.86,S=.86,O=1.18,N=1.12,U=1.06); W[' ']=.62; ws=[W.get(c,1) for c in t]; tot=sum(ws); u=0; r=R-20
    for ch,w in zip(t,ws):
        a=math.radians(90+61-122*(u+w/2)/tot); u+=w
        if ch!=' ': g=cinz(s,ch,18,cx+math.cos(a)*r,cy+math.sin(a)*r,90-math.degrees(a)); s.flat(s.shift(g,1,1),'#3c0a1e'); s.flat(g,'#ffeeb0')
    keep=(s.p.copy(),s.a.copy()); clip=(sky|(s.yy<cy+42)).astype(float)
    paste(s,FC[1],cx+42,cy+88,clip); paste(s,FC[0],cx-24,cy+100,clip); finish(s,disc,sky,keep,cy+42); return s
def mini(sqr=0,solo=False):
    s=L(256,256); cx=cy=128; R=122; disc,sky=base(s,cx,cy,R,20,sqr); keep=(s.p.copy(),s.a.copy()); z=1.2; f=[i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS) for i in FC]; clip=(sky|(s.yy<cy+48)).astype(float)
    if solo: g=FC[0].resize((round(FC[0].width*1.5),round(FC[0].height*1.5)),Image.LANCZOS); paste(s,g,cx,cy+148,clip,4)
    else: paste(s,f[1],cx+54,cy+116,clip,3); paste(s,f[0],cx-22,cy+126,clip,3)
    finish(s,disc,sky,keep,cy+48); return s
def img(s): return Image.fromarray(np.dstack([s.p.clip(0,255),s.a*255]).round().astype(np.uint8),'RGBA')
if __name__=='__main__':
    A={'badge':img(badge()),'mini':img(mini()),'miniq':img(mini(56)),'solo':img(mini(0,True)),'soloq':img(mini(56,True))}
    for k,v in A.items(): v.save(f'out/{k}.png')
    o=Image.new('RGB',(1330,620),(222,225,230)); [o.paste(v,(5+i*264,5),v) for i,v in enumerate(A.values())]
    for i,v in enumerate(A.values()):
        x=5+i*264
        for z in (64,48,32,24,16): q=v.resize((z,z),Image.LANCZOS); o.paste(q,(x,275),q); x+=z+8
        for j,z in enumerate((32,16)): q=v.resize((z,z),Image.LANCZOS).resize((120,120),0); o.paste(q,(5+i*264+j*128,350),q)
    o.crop((0,0,1330,480)).save('ic.png')
