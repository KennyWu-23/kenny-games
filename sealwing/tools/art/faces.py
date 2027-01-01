# 對話頭像：ai-draw/sw 的底圖＋表情差分 → game/assets/face/名字_表情.webp（底框一起畫好，頭會高出框）
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/faces.py
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from scipy import ndimage as ndi
SRC='C:/Users/user/ai-draw/sw/'; OUT='game/assets/face/'; Z=420
# 名字：底圖、縮放、頭的中心 x、上緣留白、臉的範圍（只有這塊會換成表情差分，其他都用底圖，頭髮和衣服才不會跳）、表情（圖名，可以另外指定範圍）
WHO={'hasi':('fhasi_9701',.52,520,4,(430,190,640,420),{}), 'hukma':('fhukma_9711',.52,520,4,(430,190,640,420),{}), 'eli':('feli_9722',.52,480,4,(390,230,600,440),{}), 'kirai':('fkiraw_9782',.52,520,4,(430,190,640,420),{}),
     'doulun':('fdu_1101_0',.52,505,4,(300,300,690,585),{'stern':('fdu2_stern',(385,285,700,392)),'annoyed':'fdu2_annoyed','shout':'fdu2_shout'}),
     'patia':('fpb_base',.53,440,2,(345,255,645,565),{e:'fpb_'+e for e in ('calm','grin','shock','shout','worry')}),
     'alus':('fal_4412',.52,500,4,(415,270,725,560),{'tense':'fal_tense4','shout':'falus_shout','smile':'falus_smile','worry':('falus_worry',(370,225,640,215,694,300,664,400,650,470,600,560,480,560,400,430,365,330))}),
     'lady':('flb_5601',.52,425,4,(255,260,520,560),{}),
     'claire':('fcl_6023',.52,470,4,(400,195,625,440),{'worry':'fclaire_x.74','stern':'fcl_stern','smile':'fcl_smile','shock':'fcl_shock'}),
     'claire2':('fcl_6023',.52,470,4,(400,195,625,440),{'worry':'fclaire_x.74','stern':'fcl_stern','smile':'fcl_smile','shock':'fcl_shock'}),      # 逃出皇宮以後的旅行服：衣服換成 fclb，臉和頭髮不變
     'quen':('fclk',.52,470,0,(400,195,625,440),{'worry':'fclaire_x.74','smile':'fcl_smile'}), 'olde':('folde_9941',.52,480,4,(380,240,660,540),{}),      # 戴皇冠的克蕾亞（皇冠是從 fclq 貼過來的）、年老的愛利思娜
     'oden':('fod_6101',.52,520,4,(375,235,670,500),{'sly':'foden_x.74'}),
     'jel':('fjel2_8045',.52,500,4,(380,220,680,520),{}), 'buck':('fbuck_8051',.52,460,4,(330,220,610,500),{}), 'serin':('fserin_8061',.52,480,4,(380,240,660,540),{'smile':'fserin_smile'}), 'begg':('fbg5_calm_.45',.52,455,4,(372,226,650,546),{'smile':'fbg5_smile_.45'}),
     'hyumi':('fhyumi_8081',.52,480,4,(350,280,690,600),{}), 'fion':('ffion_8091',.52,500,4,(400,180,650,480),{}), 'kal':('fkal2_8106',.52,500,4,(390,230,640,500),{'gown':('fkalw_0.82',[(0,470),(330,470),(420,560),(560,560),(640,500),(896,500),(896,896),(0,896)])}), 'ven':('fven_8111',.52,400,4,(240,230,540,520),{}),
     'des':('fdes_6303',.52,490,4,(385,215,660,450),{'stern':'fdes_x.74'}),
     'kris':('fkris_6312',.52,490,4,(385,215,660,470),{'sly':'fkris_x.74'}),
     'joan':('fjoan_9481',.52,476,4,(330,210,620,500),{}), 'teri':('fteri_9491',.52,475,4,(330,210,620,500),{}), 'spark':('fspark_9502',.52,455,4,(330,210,620,500),{}),
     'ibote':('ffirew_9102',.50,505,4,(440,280,690,560),{}),
     'abbot':('fabbot_6321',.52,480,4,(380,180,680,460),{}), 'sis':('fsis_6331',.52,480,4,(380,180,680,460),{}), 'sina':('fsina_6342',.52,480,4,(380,180,680,460),{})}
def cut(im):                                            # 去掉洋紅底：取四邊的顏色，邊緣往內收一點免得留粉紅邊
    a=np.asarray(im.convert('RGB')).astype(float); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; e=np.zeros((h,w),bool); e[:14]=1; e[:int(h*.45),:14]=1; e[:int(h*.45),-14:]=1
    X=np.stack([np.ones(e.sum()),xx[e]/w,yy[e]/h],1); bg=np.stack([np.ones(h*w),xx.ravel()/w,yy.ravel()/h],1)@np.linalg.lstsq(X,a[e],rcond=None)[0]; d=np.abs(a-bg.reshape(h,w,3)).sum(2)
    r,g,b=a[...,0],a[...,1],a[...,2]; pink=(r-g>60)&(b-g>25)&(d<150); m=(d<62)|pink; l,n=ndi.label(m); keep=np.zeros(n+1,bool); keep[np.unique(np.concatenate([l[0],l[:int(h*.6),0],l[:int(h*.6),-1]]))]=1
    for i,s in enumerate(ndi.find_objects(l),1): keep[i]|=(l[s]==i).sum()>(40 if 'sina' in sys.argv else 260)
    keep[0]=0; fg=ndi.binary_erosion(~keep[l],iterations=2); return np.dstack([a,ndi.gaussian_filter(fg.astype(float),.8)*255]).clip(0,255).astype('uint8')
def panel():
    P=Image.new('RGBA',(Z*2,Z*2)); d=ImageDraw.Draw(P); d.rounded_rectangle((26,230,Z*2-26,Z*2-8),46,fill=(24,18,26,255)); g=np.asarray(P).copy().astype(float); y=np.linspace(0,1,Z*2)[:,None]; x=np.linspace(-1,1,Z*2)[None]; k=np.clip(1-(x**2+((y-.62)*2.2)**2),0,1)
    for i,(lo,hi) in enumerate(((30,122),(24,92),(34,70))): g[...,i]=lo+(hi-lo)*k
    return Image.fromarray(g.astype('uint8'))
def main():
    os.makedirs(OUT,exist_ok=True)
    for name,(base,s,cx,top,box,ex) in WHO.items():
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        B=Image.open(SRC+base+'.png').convert('RGB')
        if name=='claire2': m=Image.new('L',B.size); ImageDraw.Draw(m).polygon([(0,0),(896,0),(896,300),(680,470),(600,452),(520,470),(440,452),(330,474),(200,452),(0,440)],fill=255); B=Image.composite(B,Image.open(SRC+'fclb_.72.png').convert('RGB'),m.filter(ImageFilter.GaussianBlur(9)))
        deep=lambda i:ImageEnhance.Color(ImageEnhance.Contrast(i).enhance(1.16)).enhance(1.08) if name=='begg' else i; B=deep(B)      # 貝加路思這張畫得比別人淡
        todo=[('smile' if name=='patia' else '',None)]+[(e,e) for e in ex]
        for lab,e in todo:
            lab=lab or 'calm'; im=B      # 沒有表情名的那張：派蒂亞是微笑，其他人是平常
            if e:
                f,bx=(ex[e],box) if isinstance(ex[e],str) else ex[e]; f=SRC+f+'.png'
                if not os.path.exists(f): print('還沒有',f); continue
                m=Image.new('L',B.size); D=ImageDraw.Draw(m); (D.ellipse if len(bx)==4 else D.polygon)(bx,fill=255); E=deep(Image.open(f).convert('RGB'))
                if e=='gown':                                          # 王座上的白洋裝：臉不變，只拿衣服；底色換回原本那張的，去背才會乾淨
                    q=np.asarray(E).astype(float); o=np.asarray(B).astype(float); c0=np.median(q[:60].reshape(-1,3),0); k=ndi.binary_opening(np.abs(q-c0).sum(2)<80,iterations=2); l_,_n=ndi.label(k); k=np.isin(l_,[i for i in range(1,_n+1) if (l_==i).sum()>1500]); k=ndi.binary_dilation(k,iterations=3); q=np.clip((q-118)*1.16+138,0,255); q[k]=o[8:20].mean((0,1)); E=Image.fromarray(q.astype('uint8'))
                if e=='shout' and name=='doulun':                     # 嘴角多畫了一顆直的怪牙，塗成嘴巴裡的暗色
                    k=ImageDraw.Draw(E); k.polygon([(550,472),(565,474),(561,480),(558,494),(556,503),(551,503),(552,494),(549,482)],fill=(52,18,26))
                if name in('claire','claire2','oden'):                           # 臉頰多一顆黑點，補成旁邊的膚色；主教這張的眼珠畫淺了，壓回跟平常那張一樣深
                    q=np.asarray(E).astype(float).copy(); yy,xx=np.mgrid[:q.shape[0],:q.shape[1]]; d=np.hypot(xx-460,yy-346); q[d<9]=np.median(q[(d>10)&(d<15)],0)
                    if name=='oden':
                        for x,y in((479,291),(589,303)): t=np.clip(13-np.hypot(xx-x,(yy-y)*1.05),0,2)[...,None]/2; q=q*(1-t)+q*t*np.clip((q.mean(2,keepdims=True)-150)/90,.28,1)
                    E=Image.fromarray(q.astype('uint8'))
                im=Image.composite(E,B,m.filter(ImageFilter.GaussianBlur(16)))
            if name=='oden':                                         # 白色的交叉領像和服，改成金色聖帶（跟小人的金領圈一致）
                q=np.asarray(im).astype(float); y=q[455:665,365:600]; g=y.mean(2); w=((g>95)&(y.max(2)-y.min(2)<34)); w=ndi.binary_dilation(ndi.binary_opening(w,iterations=2),iterations=2)&(y.max(2)-y.min(2)<60)&(g>80); t=np.clip(y*.82+30,0,255)*np.array([.93,.74,.36]); q=q.copy(); q[455:665,365:600]=np.where(w[...,None],t,y); im=Image.fromarray(q.astype('uint8'))
            c=cut(im)
            if name=='ibote': q=c[...,:3].astype(int); w=(q[...,0]>100)&(q[...,2]>q[...,1]+26)&(q[...,2]>78); c[ndi.binary_dilation(w,iterations=2)&(q[...,2]>q[...,1]+8),:3]=(58,22,20)      # 髮絲縫裡沒去乾淨的粉紅底
            c=Image.fromarray(c); k=s*2; c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS); fig=Image.new('RGBA',(Z*2,Z*2)); fig.paste(c,(round(Z-cx*k),top*2))
            P=panel(); clip=Image.new('L',(Z*2,Z*2)); d=ImageDraw.Draw(clip); d.rounded_rectangle((32,236,Z*2-32,Z*2-14),40,fill=255); d.rectangle((60,0,Z*2-60,430),fill=255); a=np.asarray(fig).copy(); a[...,3]=np.minimum(a[...,3],np.asarray(clip)); P.alpha_composite(Image.fromarray(a))
            rim=Image.new('RGBA',(Z*2,Z*2)); r=ImageDraw.Draw(rim); r.rounded_rectangle((26,230,Z*2-26,Z*2-8),46,outline=(122,90,52,255),width=9); r.rounded_rectangle((31,235,Z*2-31,Z*2-13),42,outline=(226,190,120,255),width=3); q=np.asarray(rim).copy(); body=(a[...,3]>40)&(np.arange(Z*2)[:,None]<520); q[body,3]=0; P.alpha_composite(Image.fromarray(q))
            P.resize((Z,Z),Image.LANCZOS).save(OUT+f'{name}_{lab}.webp',quality=90,method=6); print(name,lab,os.path.getsize(OUT+f'{name}_{lab}.webp'))
main()
