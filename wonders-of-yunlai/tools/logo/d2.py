from eng import *
import sys
def n5(): # 金箍棒橫掃：尖字、斜的，悟空站在棒頭上
    s=L(716,290); YB=lambda x:252-(x-30)*.178
    for off,x0,x1,c,w in [(20,60,560,'#ffb03a',7),(31,130,500,'#ff6a2a',4)]: s.flat(s.stroke([(x0,YB(x0)+off),(x1,YB(x1)+off)],1,w),c)
    s.staff(30,YB(30),694,YB(694),15)
    X=[106,236,364,502]; Y=[146,137,126,116]; Z=[150,132,132,150]; m=np.zeros((s.H,s.W),bool)
    for ch,x,y,z in zip(T,X,Y,Z): m|=s.glyph(ch,'reggae',z,x,y,shear=.2,rot=-7,fat=1)
    e=s.ext(m,-7,8,8); s.line(e,3); s.lit(e,ramp('#3c0a1e #7c1424 #b42a24'),4,(.7,.3),.3); s.line(m,1,'#3c0a1e'); s.lit(m,ORANGE,4,(.98,.4),.3)
    s.spr(WUA[0],634,YB(634)-6,WUA[1],0); s.star(158,58,11,'#fff4c0'); s.star(570,42,8,'#fff4c0'); s.save('05')
def n6(): # 兩位主角一人一半，中間是鎮雲珠
    s=L(820,276); s.glow(150,140,150,'#ff8a30',.55); s.glow(670,140,150,'#48a8ff',.55)
    s.spr('heroes-8479429783',100,264,ol=2); s.spr('heroes-841f66ded7',728,264,flip=True,ol=2)
    X=[242,350,470,578]; Y=[112,164,164,112]; Z=[106,106,106,106]
    for a,b,R,dk in [(0,2,ORANGE,'#6a1414'),(2,4,ramp('#142878 #2458c8 #48a4f4 #a8ecff #ffffff',11),'#141c64')]:
        m=np.zeros((s.H,s.W),bool)
        for i in range(a,b): m|=s.glyph(T[i],'mochi',Z[i],X[i],Y[i],rot=[5,3,-3,-5][i],fat=.8)
        e=s.ext(m,0,8,8); s.line(e,4,'#fff6dc'); s.line(s.grow(e,4),3); s.line(e,1.5); s.flat(e,dk); s.lit(m,R,5,(.92,.4),.34)
    s.glow(410,72,60,'#5cf0c0',.7); s.pearl(410,72,25); s.star(424,54,10); s.save('06')
def n7(): # 雲來鎮的牌匾
    s=L(600,276)
    # 屋簷
    P=[(8,62),(40,50),(90,40),(150,18),(450,18),(510,40),(560,50),(592,62),(566,70),(500,66),(100,66),(34,70)]; roof=s.poly(P); tl=np.where((s.xx+((s.yy-18)*.0))%14<3,-.3,0)+np.where((s.yy%12)<2,-.12,0); s.line(roof,3); s.lit(roof,ramp('#101c3c #243c68 #3c6494 #6c9cc4 #b4dcec'),7,(.75,.4),.35,tex=tl); rg=s.stroke([(146,18),(454,18)],9); s.line(rg,2); s.lit(rg,GOLD,4,(.7,.45),.4)
    for x in (146,454): c=s.ell(x,16,9); s.line(c,2); s.lit(c,GOLD,7,(.7,.5),.5)
    bd=s.rect(66,78,534,226,8); s.line(bd,3); s.lit(bd,GOLD,6,(.78,.4),.42); s.line(s.rect(80,92,520,212,4),2); w=s.rect(80,92,520,212,4); gr=np.sin(s.yy*.5+np.sin(s.xx*.018)*5+np.sin(s.xx*.05)*.8); s.lit(w,ramp('#1c0a14 #3c141c #64242a #8c3a34'),3,(.62,.42),.2,tex=gr*.09)
    for x,y in [(73,85),(527,85),(73,219),(527,219)]: c=s.ell(x,y,4.5); s.lit(c,RED,4,(.7,.5),.4)
    m=np.zeros((s.H,s.W),bool)
    for ch,x in zip(T,[136,246,354,464]): m|=s.glyph(ch,'syuku',112,x,153,fat=2)
    s.flat(s.shift(m,3,4)&w,'#14060c'); s.line(m,1.5,'#2a0c10'); s.lit(m,GOLD,5,(.88,.5),.36)
    for x in (30,570): # 紅燈籠
        s.flat(s.stroke([(x,64),(x,98)],2),LINE); s.glow(x,124,58,'#ffb04a',.6); b=s.ell(x,124,20,23); s.line(b,2); s.lit(b,ramp('#8a1420 #d8382c #ff7a3c #ffd070 #fff4b8'),15,(.6,.45),.3,tex=np.where(np.abs(((s.xx+.5-x)/np.sqrt(np.clip(1-((s.yy-124)/24)**2,.05,1)))%8-4)<.7,-.16,0))
        for yy in (100,148): c=s.rect(x-10,yy-3,x+10,yy+4,1); s.line(c,1.5); s.lit(c,GOLD,3,(.7,.5),.3)
        for d in (-4,0,4): s.flat(s.stroke([(x+d,152),(x+d*1.3,174)],2),'#d8382c')
    s.spr(WU[0],112,274,WU[1],0,ol=0); s.spr(LO[0],488,274,LO[1],0); s.spr('npcs-3a6187d00e',300,274,32); s.save('07')
def n8(): # 四盞花燈
    s=L(620,276); pts=[(x,22+26*math.sin(x/620*3.14)) for x in range(0,621,10)]; s.line(s.stroke(pts,3),1.5); s.flat(s.stroke(pts,3),'#c89040')
    X=[92,238,384,530]; Y=[142,158,158,142]; C=['#ff9c3c','#ff6c50','#5cc4ff','#8c8cff']; Rs=[ramp('#7a2010 #d8641c #ffb040 #ffe490 #fffce0'),ramp('#6a1020 #c43030 #ff7850 #ffc894 #fff4dc'),ramp('#123c78 #2c84c8 #6cd0f8 #c0f4ff #ffffff'),ramp('#24206c #5450c0 #9094f4 #d0d4ff #ffffff')]
    for ch,x,y,c,R in zip(T,X,Y,C,Rs): s.glow(x,y,118,c,.55)
    for k,(ch,x,y,c,R) in enumerate(zip(T,X,Y,C,Rs)):
        yt=22+26*math.sin(x/620*3.14); s.flat(s.stroke([(x,yt),(x,y-72)],3),LINE); b=s.ell(x,y,68,64); s.line(b,3); rib=np.abs(((s.xx+.5-x)/np.sqrt(np.clip(1-((s.yy-y)/66)**2,.05,1)))%17-8.5)<.6
        d=np.hypot((s.xx-x)/68,(s.yy-y)/64); s.lit(b,R,26,(.8,.62),.1,tex=.12-d*d*.34-rib*.1)
        for yy,w in ((y-64,30),(y+64,26)): c_=s.rect(x-w,yy-6,x+w,yy+6,3); s.line(c_,2); s.lit(c_,GOLD,5,(.75,.45),.35)
        for d_ in range(-14,15,7): s.flat(s.stroke([(x+d_,y+73),(x+d_*1.15,y+100)],3,2),['#c8322c','#ffb040'][abs(d_)//7%2])
        m=s.glyph(ch,'potta',92,x,y); s.line(m,2.6,'#fff8e0'); s.line(s.grow(m,2.6),1,'#7a2c18' if k<2 else '#1c2c74'); s.lit(m,ramp('#3c0a14 #84141c #c02c20') if k<2 else ramp('#0c1040 #1c2c84 #2c50b4'),4,(.75,.4),.3)
    s.save('08')
for f in sys.argv[1:]: globals()[f]()
