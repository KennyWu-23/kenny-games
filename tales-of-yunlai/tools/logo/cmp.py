from icon import *
ico=Image.open('hero_src.ico'); hd=ico.ico.getimage((64,64)).convert('RGBA'); hd=hd.crop(hd.getbbox())
def simp(k,dy,w,rim=8):
    s=L(256,256); disc=lambda r:s.ell(128,128,r); m=disc(125); s.flat(m,'#3a1218'); s.flat(disc(121),'#f0b838'); s.flat(disc(121-rim),'#8a1c22'); s.flat(disc(121-rim-2),'#d23a30')
    g=hd.resize((round(hd.width*k),round(hd.height*k)),Image.LANCZOS); paste(s,g,128,128+dy,np.ones((256,256))); return img(s)
C={'a32':small(simp(3.3,98,0,10),32,60),'a24':small(simp(3.4,100,0,12),24,60),'b32':OUT[32],'b24':OUT[24]}
o=Image.new('RGB',(900,260),(222,225,230)); x=5
for k,q in C.items(): o.paste(q,(x,5),q); r=q.resize((192,192),0); o.paste(r,(x,50),r); x+=215
o.save('ic3.png'); 
