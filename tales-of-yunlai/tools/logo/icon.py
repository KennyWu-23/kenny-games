from badge import *
from PIL import ImageFilter, ImageEnhance
import badge as B
def badge2():
    s=L(256,256); cx=cy=128; R=124; disc,sky=base(s,cx,cy,R,34)
    for q in ([(44,140,20,16),(66,128,20,20),(84,150,30,18)],[(196,150,30,16),(214,134,18,16)]): s.lit(s.puff(q)&sky,CLOUD,10,(1,.72),.4)
    t='TALES OF YUNLAI'; W=dict(I=.62,F=.9,E=.9,L=.86,S=.86,O=1.18,N=1.12,U=1.06); W[' ']=.62; ws=[W.get(c,1) for c in t]; tot=sum(ws); u=0; r=R-20
    for ch,w in zip(t,ws):
        a=math.radians(90+61-122*(u+w/2)/tot); u+=w
        if ch!=' ': g=cinz(s,ch,18,cx+math.cos(a)*r,cy+math.sin(a)*r,90-math.degrees(a)); s.flat(s.shift(g,1,1),'#3c0a1e'); s.flat(g,'#ffeeb0')
    keep=(s.p.copy(),s.a.copy()); paste(s,FC[1],cx+36,cy+90,(sky|(s.yy<cy+6)).astype(float)); paste(s,FC[0],cx-26,cy+100,(sky|(s.yy<cy+44)).astype(float))
    k=~sky&(s.yy>cy+44); s.p=np.where(k[...,None],keep[0],s.p); s.a=np.where(k,keep[1],s.a); s.star(30,86,7,'#fff4c0') if 0 else 0; return s
def duo():
    s=L(256,256); cx=cy=128; R=123; disc,sky=base(s,cx,cy,R,19); keep=(s.p.copy(),s.a.copy()); z=1.14; f=[i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS) for i in FC]
    paste(s,f[1],cx+44,cy+110,(sky|(s.yy<cy+4)).astype(float),3); paste(s,f[0],cx-28,cy+122,(sky|(s.yy<cy+52)).astype(float),3)
    k=~sky&(s.yy>cy+52); s.p=np.where(k[...,None],keep[0],s.p); s.a=np.where(k,keep[1],s.a); return s
def solo(z,dy,w=17,ol=5):
    s=L(256,256); cx=cy=128; disc,sky=base(s,cx,cy,124,w); g=FC[0].resize((round(FC[0].width*z),round(FC[0].height*z)),Image.LANCZOS); keep=(s.p.copy(),s.a.copy()); paste(s,g,cx,cy+dy,(sky|(s.yy<cy+46)).astype(float),ol)
    k=~sky&(s.yy>cy+46); s.p=np.where(k[...,None],keep[0],s.p); s.a=np.where(k,keep[1],s.a); return s
def small(im,z,sh=80):
    q=im.resize((z,z),Image.LANCZOS); a=q.getchannel('A'); q=ImageEnhance.Color(q.convert('RGB').filter(ImageFilter.UnsharpMask(.6,sh,0))).enhance(1.12); q.putalpha(a.point(lambda v:0 if v<90 else 255 if v>170 else v)); return q
def px16(): # 16 點：一格一格排，悟空大頭＋金圈
    R=dict(zip('.kgGrbBfFwepmo',[None,'#2a1018','#f0b838','#ffe48a','#c8322c','#6a3018','#a65d25','#f6bd90','#ffdab4','#ffffff','#241018','#ee8a78','#b83a30','#cf8a3a']))
    M=['.....BoB.oo.....','...BBooBBoBB....','..BooBoooBoBBg..','.gBoooooooooBBg.','.BgGGGgrgGGGgBr.','gBBggGgrgGggBBrg','fBBfffBBfffFBBfg','FfffeefffeefffFf','FFfFewfffewfFfFf','BfFFeefffeefFFfB','gBpFFFFFFFFFFpBg','grBFFFmFFmFFFBrg','.gBBfFFmmFFfBBg.','.grBBffffffBBrg.','..ggrbbbbbbrgg..','....gggggggg....']
    im=Image.new('RGBA',(16,16)); 
    for y,r in enumerate(M):
        assert len(r)==16,(y,len(r))
        for x,c in enumerate(r):
            if R[c]: im.putpixel((x,y),tuple(int(v) for v in hx(R[c]))+(255,))
    return im
bg,du,s1,s2=img(badge2()),img(duo()),img(solo(1.5,142)),img(solo(1.72,164,15,6))
OUT={256:bg,128:small(bg,128,40),64:small(du,64,60),48:small(du,48,80),32:small(s1,32,110),24:small(s2,24,120),16:px16()}
for k,v in OUT.items(): v.save(f'out/icon{k}.png')
bg.resize((512,512),0).save('out/badge512.png')
o=Image.new('RGB',(1180,640),(222,225,230)); o.paste(bg,(5,5),bg); o.paste(du,(270,5),du); x=540
for z in (128,64,48,32,24,16): o.paste(OUT[z],(x,10),OUT[z]); x+=z+10
x=540
for z in (32,24,16): q=OUT[z].resize((192,192),0); o.paste(q,(x,150),q); x+=205
for i,c in enumerate(['#ffffff','#dee1e6','#35363a','#202124']): # 分頁
    d=ImageDraw.Draw(o); d.rectangle((5+i*290,360,285+i*290,400),fill=c); d.text((60+i*290,368),'雲來奇譚',font=ImageFont.truetype('C:/Windows/Fonts/msjh.ttc',15),fill='#222' if i<2 else '#eee'); 
    for j,z in enumerate((16,)): o.paste(OUT[z],(30+i*290,372),OUT[z])
    o.paste(OUT[32],(180+i*290,364),OUT[32])
o.crop((0,0,1180,410)).save('ic2.png')
