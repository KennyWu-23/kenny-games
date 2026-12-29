import sys
from PIL import Image
L=[Image.open(f'out/{n}.png').convert('RGBA') for n in sys.argv[2:]]; W=max(i.width for i in L)*2+20; o=Image.new('RGB',(W,sum(i.height for i in L)//2*2//1 if 0 else (sum(max(a.height,b.height) for a,b in zip(L[::2],L[1::2]+[L[-1]]*(len(L)%2)))+30)),(52,60,84)); y=5
for a in range(0,len(L),2):
    for k,i in enumerate(L[a:a+2]): o.paste(i,(5+k*(W//2),y),i)
    y+=max(i.height for i in L[a:a+2])+8
o.save(sys.argv[1]); print(o.size)
