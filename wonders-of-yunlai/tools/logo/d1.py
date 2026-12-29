from eng import *
import sys
def n1(): # 圓徽章＋金色毛筆字
    s=L(690,276); cx,cy,R=138,144,122
    m=s.ell(cx,cy,R); s.line(m,3); s.lit(m,GOLD,7,(.7,.45),.4); s.flat(s.ell(cx,cy,R-6),'#1a1020'); ring=s.ell(cx,cy,R-8); s.lit(ring,RED,14,(.5,.34),.15); inn=s.ell(cx,cy,R-32); s.flat(s.grow(inn,4),'#1a1020'); s.lit(s.grow(inn,3),GOLD,4,(.7,.5),.4); s.flat(inn,'#1a1020')
    sky=s.ell(cx,cy,R-34); s.lit(sky,BLUE,1,(.45,.92),0)
    for q in [[(70,176,20,14),(92,170,22,18),(118,180,24,14)],[(170,172,24,18),(196,180,22,14),(148,184,24,14)]]: 
        c=s.puff(q)&sky; s.lit(c,CLOUD,10,(1,.7),.4)
    top=(s.yy<cy+58)|s.ell(cx,cy,R-34); clip=(s.ell(cx,cy,R-34)|(s.yy<cy+8))
    s.spr('heroes-841f66ded7',cx+42,cy+92,k=1,clip=clip); s.spr('heroes-8479429783',cx-34,cy+100,clip=clip)
    # 下緣蓋回圓環
    low=ring&~s.grow(inn,3)&(s.yy>cy+30); s.lit(low,RED,14,(.5,.34),.15); rim=s.grow(inn,3)&~sky&(s.yy>cy+20); s.lit(rim,GOLD,2,(.7,.5),.2)
    t='WONDERS OF YUNLAI'; n=len(t)
    for i,ch in enumerate(t):
        if ch==' ': continue
        a=math.radians(90+62-124*i/(n-1)); r=R-20; g=s.glyph(ch,'cinzel',19,cx+math.cos(a)*r,cy+math.sin(a)*r,rot=math.degrees(a)-90,fat=.5); s.flat(s.shift(g,1,1),'#3c0a1e'); s.flat(g,'#ffeaa0')
    for a in (168,12): x,y=cx+math.cos(math.radians(a))*(R-20),cy+math.sin(math.radians(a))*(R-20); s.pearl(x,y,6)
    X=[316,416,516,622]; Y=[128,150,134,146]; Z=[128,100,112,122]; m=np.zeros((s.H,s.W),bool)
    for ch,x,y,z in zip(T,X,Y,Z): m|=s.glyph(ch,'syuku',z,x,y,fat=1.2,rot=-3)
    e=s.ext(m,3,5,5); s.line(e,3); s.flat(e,'#6a2410'); s.lit(m,GOLD,5,(.86,.42),.36)
    s.seal(654,190,25,72,'小冒險'); s.save('01')
def n2(): # 立體大字＋角色站滿
    s=L(640,284); m=np.zeros((s.H,s.W),bool); X=[116,254,388,524]
    for i,(ch,x) in enumerate(zip(T,X)): m|=s.glyph(ch,'mochi',134,x,150)
    rng=np.random.default_rng(3); no=nd.gaussian_filter(rng.random((s.H,s.W)),1.2); tex=(no-no.mean())*1.4
    e=s.ext(m,12,12,12); s.line(e,3); s.lit(e,ramp('#1c2848 #2c4070 #44609c #6484b8'),3,(.5,.3),.3); s.lit(m,STONE,5,(.86,.5),.34,tex)
    s.cloud([(34,250,26,17),(68,242,34,24),(104,250,40,20),(150,244,34,22),(204,252,40,18),(250,244,30,22),(300,250,42,20),(350,242,34,24),(400,252,40,18),(452,244,36,22),(506,250,40,20),(552,242,36,24),(590,248,32,20)],sw=[(52,240,11),(152,246,10,-1),(252,246,10),(350,244,11,-1),(452,246,10),(552,242,11,-1)])
    s.spr(WU[0],128,90,WU[1],0); s.spr('enemies-746e58ea67',206,97,23); s.spr(LO[0],372,88,LO[1],0); s.spr('enemies-d2ced75360',466,96,23,2); s.spr('enemies-86672458e3',560,84,23)
    s.spr('enemies-e59e73ead8',72,242,24); s.spr('enemies-4280cf8744',194,246,12); s.spr('enemies-3f278c2005',310,248,12); s.spr('enemies-a5abb3cb76',436,246,8); s.spr('npcs-3a6187d00e',578,250,32)
    s.spr('items-33edf6987f',252,238); s.spr('items-4147ada47b',42,128); s.spr('items-17636a5a12',406,238); s.save('02')
def n3(): # 金毛筆＋鎮雲珠＋金箍棒底線
    s=L(620,250); s.glow(128,104,120,'#58e0b8',.6); 
    s.staff(70,214,570,196,11)
    X=[126,266,388,520]; Y=[104,112,106,116]; Z=[176,124,122,140]; m=np.zeros((s.H,s.W),bool)
    for ch,x,y,z in zip(T,X,Y,Z): m|=s.glyph(ch,'boku',z,x,y,fat=1.6,shear=.08)
    e=s.ext(m,3,5,5); s.line(e,3); s.flat(e,'#7a2a10'); s.lit(m,GOLD,6,(.9,.44),.38)
    s.pearl(212,42,15); s.star(222,30,9); s.star(560,40,8,'#fff2b0'); s.seal(586,34,24,70,'小冒險'); s.save('03')
def n4(): # 胖雲字
    s=L(600,260); X=[100,234,364,500]; Y=[118,130,118,130]; m=np.zeros((s.H,s.W),bool)
    s.cloud([(50,204,40,26),(108,214,50,28),(172,206,44,30),(240,218,54,26),(310,208,48,30),(378,218,54,26),(446,206,44,30),(506,214,46,28),(556,206,34,22)],sw=[(110,210,15),(240,214,13,-1),(376,214,13),(506,210,15,-1)])
    for i,(ch,x,y) in enumerate(zip(T,X,Y)): m|=s.glyph(ch,'potta',132,x,y,rot=[-5,3,-3,5][i],fat=.6)
    e=s.ext(m,0,8,8); s.line(e,7,'#ffffff'); s.line(s.grow(e,7),3,'#22307c'); s.line(e,3,'#22307c'); s.flat(e,'#2c4cb0'); s.lit(m,ramp('#2c6cdc #58a8f8 #a0dcff #e8faff #ffffff',10),8,(.95,.28),.34)
    s.spr('items-4147ada47b',300,40,k=1); s.spr(WUUP[0],38,96,WUUP[1],4) if 0 else 0
    s.star(172,44,10); s.star(560,60,9); s.star(40,60,7); s.save('04')
for f in sys.argv[1:]: globals()[f]()
