from eng import *
import sys
def shard(s,x,y,r,a,R=JADE):
    P=[(x+math.cos(a+t)*r*q,y+math.sin(a+t)*r*q) for t,q in [(0,1.25),(1.2,.6),(2.6,.9),(3.9,.7),(5.2,.62)]]; m=s.poly(P); s.line(m,1.6); s.lit(m,R,4,(.85,.4),.5)
def n9(): # 鎮雲珠：大珠子＋九片碎片
    s=L(620,276); cx,cy=310,132; s.glow(cx,cy,190,'#5cf0c0',.75,150)
    m=s.ell(cx,cy,112); s.line(m,3); 
    # 裂紋把珠子分成幾瓣
    s.lit(m,JADE,100,(.75,.34),.55); s.flat(s.ell(cx-46,cy-62,24,13)&m,'#f4fff8',.9); s.flat(s.ell(cx-14,cy-82,7,4)&m,'#f4fff8',.8)
    for P in [[(310,20),(300,50),(322,78),(304,104),(318,132)],[(318,132),(282,150),(250,140),(214,160)],[(318,132),(350,158),(340,190),(366,226)],[(322,78),(362,70),(398,84)]]: s.flat(s.stroke(P,4,2)&m,'#0c3c40'); s.flat(s.shift(s.stroke(P,1.6,1),1,1)&m,'#d8ffe8')
    for i,(x,y,r) in enumerate([(150,42,15),(86,52,11),(470,40,16),(536,50,11),(190,20,9),(430,20,9),(52,236,12),(566,234,13),(310,262,10)]): shard(s,x,y,r,i*1.3)
    o=np.zeros((s.H,s.W),bool)
    for ch,x,y,z in zip(T,[96,236,378,526],[148,156,156,148],[142,124,124,142]): o|=s.glyph(ch,'rock' if 0 else 'antique',z,x,y,fat=1.6)
    e=s.ext(o,0,7,7); s.line(e,4,'#fff8d8'); s.line(s.grow(e,4),3); s.line(e,1.5); s.flat(e,'#7a2c10'); s.lit(o,GOLD,5,(.95,.42),.34); s.save('09')
def n10(): # 朱紅大印
    s=L(300,300); m=s.rect(22,22,278,278,22); rng=np.random.default_rng(7); no=nd.gaussian_filter(rng.random((s.H,s.W)),1.6); no=(no-no.mean())/no.std(); no2=nd.gaussian_filter(rng.random((s.H,s.W)),5); no2=(no2-no2.mean())/no2.std()
    dt=nd.distance_transform_edt(m); m=m&(dt+no*1.6>1.5); c='#c8281e'; s.line(m,4,'#fff2dc'); s.line(s.grow(m,4),2.5); s.lit(m,ramp('#8a1418 #b4221e #d43626 #e8543a'),2,(.6,.45),.1,tex=no2*.08)
    ink=np.zeros((s.H,s.W),bool); ink|=s.rect(32,32,268,268,15)&~s.rect(38,38,262,262,11)
    for ch,x,y in zip(T,[206,206,94,94],[96,204,96,204]): ink|=s.glyph(ch,'boku' if 0 else 'antique',100,x,y,fat=2.6)
    ink&=(no<1.9); s.flat(ink,'#fff4e0'); s.save('10')
def n11(): # 水墨卷軸
    s=L(660,270); bd=s.rect(34,34,626,236,2); s.line(bd,3); rng=np.random.default_rng(5); no=nd.gaussian_filter(rng.random((s.H,s.W)),(1,6)); no=(no-no.mean())/no.std(); s.lit(bd,PAPER,2,(.74,.62),.1,tex=no*.02)
    for a,b in ((42,48),(222,228)): s.flat(s.rect(34,a,626,b),'#b4823c')
    in_=s.rect(34,50,626,220); s.flat(s.ell(322,96,38)&in_,'#f0b478'); s.flat(s.ell(322,96,34)&in_,'#e8623c')
    def mt(P,c,a): 
        p=s.poly([(34,222)]+P+[(626,222)])&in_; q=np.clip((220-s.yy)/90+.12,0,1)*a; q=np.clip(np.round(q*8+s.b)/8,0,1); s.flat(p.astype(float)*q,c)
    mt([(60,180),(110,140),(150,168),(210,96),(250,150),(300,128),(360,176),(430,150),(520,184),(626,160)],'#8898a8',.75); mt([(34,190),(80,170),(140,196),(420,204),(480,170),(530,140),(566,176),(600,150),(626,168)],'#5c6c80',.7)
    for cs in [[(120,204,26,8),(150,200,20,9),(96,208,20,6)],[(420,206,30,8),(452,202,20,9)],[(588,204,24,8)]]: s.flat(s.puff(cs)&in_,'#fffaf0',.85)
    m=np.zeros((s.H,s.W),bool)
    for ch,x,y,z in zip(T,[140,262,378,502],[132,140,130,140],[150,112,112,132]): m|=s.glyph(ch,'syuku',z,x,y,fat=1.4)
    s.line(m,2.4,'#fff6dc'); s.lit(m,INKR,5,(.4,.1),.5); s.seal(582,64,26,78,'小冒險')
    for x in (24,636): # 軸
        r=s.rect(x-12,26,x+12,244,5); s.line(r,3); s.lit(r,WOOD,11,(.6,.45),.5)
        for y in (18,252): k=s.rect(x-9,y-8,x+9,y+8,4); s.line(k,3); s.lit(k,GOLD,7,(.75,.45),.5)
    s.spr(WU[0],70,222,WU[1],0) ; s.spr(LO[0],590,222,LO[1],0); s.save('11')
def n12(): # 筋斗雲：雲尾巴畫成一道弧線托著字
    s=L(660,276)
    cs=[]
    for i in range(200): t=i/199; cs.append((24+t*516,236-math.sin(t*2.7)*20-(t**3)*34,3+t*22,2.5+t*17+abs(math.sin(t*t*17))*t*5))
    G=ramp('#d07820 #f4b03c #ffe07c #fff8c8 #ffffff',9)
    s.cloud(cs+[(500,196,34,26),(540,182,44,32),(590,188,42,30),(622,202,28,22),(560,212,56,22)],R=G,olc='#6a2c10',bev=15,sw=[(536,196,15,1,'#e09030'),(604,200,13,-1,'#e09030'),(430,204,11,-1,'#e09030')])
    m=np.zeros((s.H,s.W),bool)
    for ch,x,y,z,r in zip(T,[78,190,306,426],[122,112,102,92],[112,118,124,132],[-5,-5,-5,-5]): m|=s.glyph(ch,'mochi',z,x,y,rot=r,shear=.06)
    e=s.ext(m,4,8,8); s.line(e,4,'#ffffff'); s.line(s.grow(e,4),3,'#2a1040'); s.line(e,1.5,'#2a1040'); s.flat(e,'#5c1c50'); s.lit(m,ramp('#c02840 #f0503c #ff9040 #ffd458 #fff6b4',11),5,(.12,.86),.3)
    s.spr('heroes-1a2a13ef0a',596,172,12,0) if 0 else s.spr('heroes-ffd637f0b7',600,170); s.spr('heroes-dfed1abf95',548,164); s.star(500,34,9); s.star(30,60,7); s.save('12')
for f in sys.argv[1:]: globals()[f]()
