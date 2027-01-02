# 村民：兩倍細、會走路。每個人只有一張三面圖（ai-draw/sw/pp），不拆關節，用推擠的方式讓衣服和腿動起來：
#   長袍、長裙＝下襬左右擺、膝蓋往前頂；穿褲子的＝衣服下緣以下是兩條腿，一前一後，從衣服下緣開始慢慢偏出去，不會有接縫
# 用法（在 sealwing/ 底下）：uv run --no-project --with pillow --with numpy --with scipy python tools/art/folk.py [人…]
#   → game/assets/folk/人.webp（三列＝正面、朝左、背面；13 欄＝站、走 12 格）。不給名字就全部重產，並重寫 game/src/folkpics.js（圖的清單和腳底位置）
import math, os, sys, json; sys.path.insert(0,'tools/art')
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import people as P, actors as A, armswing as SW, hold as HO
AI='C:/Users/user/ai-draw/sw/'; N=12; W,H=96*A.K,152*A.K; BASE=144*A.K; VC=(211,608,1008)
# 衣服下緣在三面圖的第幾列（正面、側面、背面）：以下是兩條腿。沒列的人是長袍或長裙
HEM=dict(man=(526,526,526),elder=(534,534,534),keeper=(604,604,516),painter=(522,522,522),clerk=(593,593,592),guard=(580,580,580),boy=(562,563,562),kid=(560,566,560),und1=(532,532,532),und2=(528,530,528),buck=(604,606,604),hyumi=(600,602,598),ding=(524,524,524),gyp=(524,526,524),frans=(526,526,522),simi=(576,578,580),oben=(614,613,614),anni=(512,510,510),joan=(564,564,564),josen=(537,535,537),aino=(558,560,560),rad=(532,532,532),mayor=(612,614,614),leiyin=(523,525,525),teri=(524,526,524),earf=(528,532,532),arch=(527,526,528),jeik=(531,531,531),digg=(500,506,502),clown=(610,612,612))
STIFF=('guard','oden','arch','painter','lida','old','iren','granny','raya','suesa','sina','isol','eli','olde')      # 手上拿著東西、兩手握在身前：手不甩
FREE=('arch','painter','old','granny')                                # 側面看到的是空著的那隻手，可以甩
ARM=13                                                   # 走路時手擺多少：正面、背面一高一低（底圖的點數）。側面見 armswing.py
NOARM=('buck','aubon','clem')                             # 側面看不到手（在斗篷裡）
# 側面那隻手的大概輪廓（底圖座標，朝左），邊線由 limb() 自己貼齊。沒列的人手和衣服顏色分得開，自動找
ARMP=dict(guard=[(601,343),(654,343),(654,400),(640,442),(628,498),(592,498),(586,465),(598,405)], lida=[(580,292),(631,295),(634,380),(637,476),(602,470),(603,490),(596,504),(580,504),(566,490),(568,466),(556,460),(570,390)], old=[(609,316),(630,305),(653,316),(661,353),(665,464),(634,474),(632,491),(599,493),(592,474),(592,466),(582,455),(586,412),(599,382),(604,345)], granny=[(595,301),(609,282),(634,287),(642,320),(651,387),(660,437),(655,458),(615,460),(620,478),(605,486),(586,474),(584,451),(575,445),(561,424),(565,403),(584,353),(592,324)], ding=[(595,316),(609,303),(628,301),(649,320),(649,378),(642,437),(642,468),(624,473),(624,503),(620,516),(592,516),(579,499),(580,478),(590,469),(583,453),(590,428),(597,387),(595,341)], gyp=[(595,316),(576,391),(575,412),(584,449),(595,450),(632,484),(639,480),(649,416),(654,374),(654,312),(626,278),(609,278)], leiyin=[(582,312),(601,300),(622,300),(638,324),(639,395),(640,453),(622,477),(621,516),(615,525),(597,525),(580,512),(581,499),(585,487),(585,476),(570,458),(576,408),(580,353)], frans=[(597,343),(613,328),(634,326),(651,345),(649,387),(645,437),(630,469),(626,471),(625,499),(620,507),(597,503),(588,491),(588,474),(596,462),(585,451),(590,420),(599,387)], aino=[(595,416),(607,403),(624,401),(638,416),(640,458),(642,523),(628,526),(627,547),(620,553),(599,551),(592,539),(592,523),(586,521),(588,474)], rad=[(607,351),(647,351),(648,391),(645,437),(645,478),(638,479),(639,524),(630,530),(609,526),(595,505),(597,491),(602,476),(600,466),(603,395)], kid=[(584,417),(592,396),(609,390),(628,398),(633,429),(631,471),(631,529),(617,542),(613,562),(599,565),(582,554),(583,538),(574,521),(578,475),(584,446)], teri=[(584,340),(632,340),(632,467),(618,488),(613,504),(608,523),(609,535),(588,535),(577,525),(578,504),(575,496),(579,481),(572,471),(576,421)], jeik=[(565,304),(580,283),(601,279),(622,296),(626,333),(628,392),(630,438),(623,452),(623,465),(624,492),(615,508),(597,508),(581,492),(581,467),(576,465),(576,452),(563,433),(563,367)], tomas=[(611,295),(584,349),(559,428),(563,441),(577,458),(577,474),(605,486),(636,495),(642,480),(639,445),(640,370),(639,308)], lina=[(588,297),(586,349),(559,416),(560,426),(560,449),(584,462),(627,510),(648,491),(648,474),(634,387),(626,297)], max=[(605,303),(590,353),(564,432),(576,449),(576,478),(592,482),(622,520),(628,516),(629,492),(638,491),(651,449),(649,353),(642,308)], rio=[(584,358),(654,372),(658,497),(632,505),(630,520),(599,521),(590,495),(568,483),(572,449),(578,408)], oben=[(561,312),(568,305),(613,316),(605,332),(584,372),(583,395),(580,416),(556,417),(547,397),(553,374)], priest=[(572,389),(628,404),(626,497),(608,498),(608,528),(568,526),(568,495),(560,487),(562,428),(572,416)], nun=[(588,351),(607,324),(609,358),(648,376),(648,468),(609,465),(609,479),(583,478),(582,443),(569,432),(569,421)], mage=[(613,316),(590,395),(577,453),(577,468),(620,503),(661,519),(670,503),(665,478),(657,445),(655,374),(653,316)], evan=[(555,395),(557,424),(576,487),(613,525),(630,521),(647,487),(655,449),(655,374),(649,320),(609,308),(576,366)], witch=[(588,328),(572,370),(547,451),(574,512),(622,547),(651,497),(655,445),(645,387),(639,312),(605,310)], wife=[(596,295),(609,280),(634,282),(649,308),(650,374),(648,445),(625,466),(621,517),(590,516),(590,462),(572,428),(595,366)], elicia=[(588,295),(586,312),(561,372),(563,382),(572,389),(572,416),(582,426),(602,410),(607,408),(624,437),(622,455),(642,478),(631,505),(649,474),(649,441),(634,374),(628,295)], rosa=[(608,374),(601,403),(591,474),(587,503),(588,537),(605,542),(622,535),(625,487),(632,437),(639,380)], keeper=[(574,350),(582,322),(601,310),(624,314),(636,337),(637,445),(639,476),(618,488),(620,522),(588,526),(577,508),(577,483),(568,466),(574,399)], maris=[(603,295),(588,349),(577,420),(585,437),(585,458),(607,465),(608,451),(659,542),(669,540),(665,495),(655,437),(651,353),(647,295)], boy=[(592,412),(603,393),(624,390),(643,412),(647,503),(630,526),(626,561),(596,560),(597,530),(585,512),(592,449)], und1=[(579,382),(586,328),(609,310),(636,316),(649,387),(638,391),(635,424),(622,478),(618,517),(588,516),(577,491),(590,462),(592,416),(597,382)], und2=[(592,349),(590,320),(607,305),(632,308),(643,332),(639,408),(640,428),(624,487),(622,522),(597,526),(578,508),(580,487),(590,453),(592,408)], hyumi=[(592,437),(636,443),(639,470),(632,487),(625,503),(622,526),(607,530),(590,522),(588,499),(588,470)], clown=[(584,324),(572,362),(557,391),(557,414),(568,439),(575,453),(575,474),(592,483),(611,476),(612,453),(622,449),(624,439),(647,426),(651,395),(649,320),(634,282),(601,287)], gari=[(585,347),(613,360),(645,382),(649,395),(636,416),(637,449),(611,449),(612,472),(592,479),(576,470),(576,443),(571,437),(574,412),(582,387)], gypw=[(583,299),(632,324),(632,489),(612,499),(610,525),(590,527),(579,512),(579,490),(568,483),(583,387)], simi=[(592,458),(597,435),(620,422),(639,435),(649,478),(650,547),(629,551),(627,578),(593,576),(592,547),(580,542),(590,499)], tail=[(590,422),(603,410),(625,420),(628,453),(636,503),(620,528),(618,561),(596,559),(596,530),(578,510),(579,487),(590,449)], hasi=[(599,282),(588,312),(558,374),(557,414),(582,411),(599,441),(609,503),(624,515),(632,470),(638,428),(645,353),(645,282)], joan=[(608,428),(660,428),(664,514),(651,516),(649,547),(615,547),(613,516),(606,512)], olive=[(601,308),(645,308),(642,366),(634,420),(625,451),(624,493),(592,495),(582,466),(585,428),(592,370)], spark=[(597,364),(639,364),(637,519),(612,516),(612,542),(586,542),(586,517),(562,504),(564,491),(590,414)], clara=[(588,416),(620,416),(625,470),(605,501),(597,521),(575,518),(575,503),(582,487),(573,466),(586,437)], fion=[(597,320),(578,374),(563,418),(573,435),(576,458),(620,521),(649,499),(652,437),(651,316),(626,295)], hukma=[(599,274),(568,345),(545,391),(542,414),(553,430),(557,453),(605,520),(618,495),(624,395),(623,278)], elik=[(584,424),(601,416),(630,430),(632,524),(612,541),(609,568),(584,566),(584,537),(570,520),(584,466)], earf=[(607,245),(655,245),(658,312),(657,368),(633,399),(631,442),(599,437),(598,414),(607,397),(593,366),(607,295)], arch=[(584,351),(638,353),(635,441),(625,476),(619,518),(580,516),(577,487),(574,468),(582,408)], quen=[(597,305),(636,305),(636,428),(630,464),(611,478),(609,512),(578,510),(577,470),(568,447),(592,370)], pgown=[(595,364),(638,364),(638,499),(622,532),(618,583),(582,583),(580,553),(590,528),(581,491),(592,437)], digg=[(578,349),(592,295),(626,282),(646,312),(647,441),(638,468),(620,470),(620,502),(580,501),(577,472),(571,453),(578,395)], monk=[(592,372),(650,379),(650,510),(625,512),(624,523),(588,521),(588,503),(578,495),(590,420)]); ARMP['zeal']=ARMP['fion']
MID=('mage','evan','witch','maris','hukma','elicia','hasi','fion','zeal','clown','digg','earf','nun','tomas','lina','max','gyp')      # 袖子和肩膀連在一起、從上臂中間切開的人：從切開的地方開始擺，才不會看到切口
WIDE=('mage','evan','witch','maris','hukma','elicia','hasi','fion','zeal','tomas','lina','max','nun','gyp')      # 寬袖長袍：擺小一點，袖子不會翻起來
SKIP=dict(smith=lambda r,g,b,X,Y:(r-b>20)&(X<620), witch=lambda r,g,b,X,Y:(r-b>20)&(Y>374), wife=lambda r,g,b,X,Y:r+g+b<=330, nun=lambda r,g,b,X,Y:g-r>8, monk=lambda r,g,b,X,Y:r+g+b<420, serin=lambda r,g,b,X,Y:(r>b)|(r+g+b<430), elicia=lambda r,g,b,X,Y:(b-g>38)|(r+g+b<480), tomas=lambda r,g,b,X,Y:(r-b>-20)|(b>140), rio=lambda r,g,b,X,Y:r-b>0, earf=lambda r,g,b,X,Y:(r-g>50)&(Y<330), hukma=lambda r,g,b,X,Y:(r-b>14)|(b-r>20), jessica=lambda r,g,b,X,Y:g-r<30, shaman=lambda r,g,b,X,Y:r+g+b<380, emil=lambda r,g,b,X,Y:(g-r>20)|(r+g+b<420), qilai=lambda r,g,b,X,Y:(r+g+b<420)|(r-b>60), pgown=lambda r,g,b,X,Y:(r+g+b<380)|(g<188)&(r-b>60), girl=lambda r,g,b,X,Y:(r+g+b>260)&(r+g+b<600))      # 補衣服的時候不要接過去的顏色：腰繩、圍裙邊、頭髮、金邊
PROP=('guard','arch','oden','painter','lida','old')
DARK=('buck','clown','josen','aino','tomas','hasi','smith')         # 腳下畫了一圈影子，去掉
# 背面的手在三面圖的哪裡：底圖畫成看得到虎口，改成手背朝外（actors.py 的 palm）。rosa、anni 的手是張開的
HAND=dict(priest=[[908,480,932,529],[1080,492,1108,530]],monk=[[907,498,933,524],[1082,498,1108,525]],smith=[[907,483,933,519],[1088,484,1112,518]],wife=[[902,475,925,513],[1102,476,1117,509]],maid=[[908,477,933,516],[1089,478,1115,517]],lida=[[910,471,927,507]],rosa=[[1094,466,1128,538],[881,479,917,537]],girl=[[900,473,931,513],[1085,473,1115,513]],man=[[1079,485,1111,528],[905,486,939,527]],elder=[[895,459,924,511],[1081,460,1111,511]],keeper=[[1075,484,1113,528],[898,485,936,528]],painter=[[902,457,934,508],[1083,458,1114,507]],clerk=[[891,478,927,512],[1099,478,1134,513]],kid=[[912,540,940,568],[1066,540,1091,567]],und1=[[945,445,968,530],[1049,454,1061,520],[899,473,935,516],[1076,473,1111,515]],und2=[[897,474,937,521],[1083,474,1122,520]],hyumi=[[914,491,941,533],[1075,493,1103,533]],clown=[[887,446,920,485],[1102,447,1127,485]],jessica=[[909,472,932,512],[1087,473,1112,511]],serin=[[913,483,935,523],[1088,483,1110,523]],gypw=[[1091,477,1127,530]],shaman=[[911,485,935,526],[1081,486,1104,526]],frans=[[898,467,933,507],[1087,468,1119,508]],anni=[[910,462,945,509],[1072,463,1105,510]],rio=[[1085,493,1108,519]],emil=[[905,521,927,561],[1100,521,1121,560]],hali=[[914,446,933,483]],joan=[[1078,512,1110,551],[912,513,944,550]],josen=[[915,501,947,531],[1065,502,1093,531]],aino=[[917,519,947,549],[1075,519,1102,549]],rad=[[905,477,939,528],[1081,478,1114,527]],mayor=[[1099,464,1124,500],[903,465,928,499]],leiyin=[[898,486,930,528],[1086,486,1116,528]],dryad=[[915,484,938,526],[1081,484,1103,526]],qilai=[[903,501,929,553],[1092,502,1116,551]],olive=[[902,449,929,496],[1087,449,1113,497]],earf=[[905,382,937,439],[935,382,968,487],[1049,382,1076,496],[1078,382,1108,441]],arch=[[857,459,896,601],[1085,467,1113,518]],quen=[[907,475,932,510],[1094,475,1118,511]],jeik=[[1079,468,1109,511],[909,469,939,511]],digg=[[892,460,929,502],[1087,460,1123,502]],wido=[[907,454,935,493],[1084,454,1111,494]],boy=[[911,535,940,565],[1070,533,1099,563]],ding=[[897,466,933,514],[1088,466,1121,514]],simi=[[917,551,949,588],[1075,551,1107,588]],gari=[[918,447,950,475],[1067,445,1098,475]],elik=[[920,546,948,574],[1066,544,1094,572]],spark=[[918,520,945,548],[1068,518,1096,546]],teri=[[905,503,933,547],[1089,503,1117,547]],tail=[[915,539,939,569],[1073,535,1099,567]],pgown=[[897,528,927,572],[1089,528,1119,572]])
BOW=[(500,520),(532,520),(535,545),(546,590),(561,625),(583,648),(583,662),(566,666),(538,612),(508,545)]
OPEN=('rosa','anni')
def src(n,raw=False):                                    # raw：守衛不加長槍和盾
    f=[q for q in sorted(os.listdir(P.D)) if q.startswith(('fion' if n=='zeal' else n)+'_') and q.endswith('.png')]
    im=P.crook(Image.open(AI+'rd/oden_7201_.72.png').convert('RGB')) if n=='oden' else Image.open(AI+'rd/rio_7701_.8.png') if n=='rio' else Image.open(P.D+f[0]); a,m=P.matte(im); r,g,b=[a[...,i] for i in range(3)]; Y=np.arange(a.shape[0])[:,None]
    if n=='hasi': m=m&~((r-g>24)&(b-g>14)&(Y>634)&(a.sum(2)<420))
    if n in ('rad','josen','aino'): m=m&~((r-g>50)&(b-g>18))
    if n in DARK and n!='hasi': m=m&~((r-g>34)&(b-g>8)&(Y>640))
    if n=='rosa': p=Image.new('L',(m.shape[1],m.shape[0])); ImageDraw.Draw(p).polygon([(538,126),(584,98),(631,88),(657,87),(693,134),(698,165),(693,196),(678,217),(636,230),(632,191),(628,185),(610,187),(590,188),(563,171),(542,150)],fill=1); m=m|(np.asarray(p)>0)
    if n in P.HEAD and n!='oden':
        for v,c in enumerate(VC): ys,k=P.HEAD[n]; q=np.where(m[ys-70:ys-10,c-110:c+110].any(0))[0]; c0=c-110+(q[0]+q[-1])/2 if v!=1 else c; w=196 if n in ('simi','leiyin') else 150 if n=='clown' else 108; a,m=A.smallhead(a,m,c0,ys,k,40,int(c-w),int(c+w))
    if n not in ('rosa','witch','shaman','tomas','buck','wife','painter','raya'):        # 手臂和身體中間夾著的底色：去背時沒連到外面，留下一條粉紅
        bg=np.median(np.concatenate([a[:16].reshape(-1,3),a[:,:16].reshape(-1,3)]),0); loc=ndi.uniform_filter(np.where(m[...,None],0,a),(61,61,1))/np.maximum(ndi.uniform_filter((~m).astype(float),61),.02)[...,None]; lo,hi=dict(oden=(0,190),clown=(260,999),clem=(0,300),elder=(200,999)).get(n,(0,999)); z=m&(Y>=lo)&(Y<hi)&(np.minimum(np.abs(a-loc).sum(2),np.abs(a-bg).sum(2))<110)&(r-g>45)&(b-g>18)&(r>b+12); z=ndi.binary_opening(z,iterations=1); l,c=ndi.label(z); q=ndi.sum(z,l,range(1,c+1)) if c else []; z=np.isin(l,1+np.where(np.array(q)>=24)[0]); m=m&~(ndi.binary_dilation(z,iterations=2)&(r-g>34)&(b-g>8))
    if n=='clem': m=ndi.binary_fill_holes(m)            # 國王下襬的小洞
    a=a.astype(float); R,G,B=[a[...,i] for i in range(3)]; skin=(R>150)&(R-B>40)&(R-G>14)&(R-G<115)&(G>B-4)
    for x0,y0,x1,y1 in HAND.get(n,()):
        z=np.zeros_like(m); z[y0:y1,x0:x1]=m[y0:y1,x0:x1]; keep=m&~z; w=m.copy(); q=z&skin; l,c=ndi.label(ndi.binary_closing(q,iterations=3)&z); q=l==(1+int(np.argmax(ndi.sum(q,l,range(1,c+1))))) ; q=ndi.binary_fill_holes(ndi.binary_dilation(q,iterations=2)&z); w[y0:y1,x0:x1]=q[y0:y1,x0:x1]      # 只拿手，袖子和衣服不碰
        k=max(1,225/np.percentile(R[q],70)) if q.any() else 1; a[y0:y1,x0:x1]*=k      # 膚色深的人先調亮再畫，畫完調回來
        A.palm(a,w,((x0,y0,x1,y1),1 if (x0+x1)/2<1008 else -1,'open' if n in OPEN else 'fist')); a[y0:y1,x0:x1]/=k; m|=w
    m=ndi.binary_erosion(m,iterations=1); l,c=ndi.label(m); z=ndi.sum(m,l,range(1,c+1)); m=np.isin(l,1+np.where(z>260)[0])
    core=ndi.binary_erosion(m,iterations=3); i=ndi.distance_transform_edt(~core,return_distances=False,return_indices=True); r,g,b=[a[...,q] for q in range(3)]; bg=a[4:20,4:60].mean((0,1)); z=m&~core&(np.abs(a-bg).sum(2)<150)&(r>g+30)&(b>g+10)      # 邊緣沾到的底色換成裡面的顏色
    a[z]=a[i[0],i[1]][z]*.8
    if n in ('sina','buck'):                             # 頭髮不要偏橘，跟頭像一樣是金黃色
        h=np.asarray(Image.fromarray(a.clip(0,255).astype('uint8')).convert('HSV')).astype(float); k=m&(h[...,0]>(17 if n=='sina' else 19))&(h[...,0]<40)&(h[...,1]>95)&(h[...,2]>70)&(Y<(480 if n=='sina' else 300)); h[...,0][k]=h[...,0][k]*.3+33*.7; h[...,1][k]*=.8 if n=='sina' else .95; a=np.asarray(Image.fromarray(h.astype('uint8'),'HSV').convert('RGB')).astype(float)
    return zeal(a,m) if n=='zeal' else (a,m) if raw else armed(a,m) if n=='guard' else HO.views(n,a,m) if n in HO.HOLD else (a,m)
def armed(a,m):                                           # 守衛：底圖只有正面拿著長槍和盾，把同一支槍、同一面盾放到側面和背面，轉身時才不會消失
    Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]; cx=90+(Y-90)*.0385; pole=m&(np.abs(X-cx)<14)&(X<200); arm=m&A.poly(m.shape,[(84,352),(112,346),(118,318),(150,318),(150,372),(128,408),(84,408)]); sh=m&A.poly(m.shape,[(277,383),(343,380),(343,470),(330,520),(306,556),(290,530),(279,470)])
    o,k=a.copy(),m.copy()
    def put(w,f,under=False,tint=None):                   # w：正面的哪一塊；f：那一塊的 x 換到哪裡；under：放在身體後面
        ys,xs=np.where(w); x=np.rint(f(xs)).astype(int); c=a[ys,xs]; c=tint(c) if tint else c; g=~k[ys,x] if under else np.ones(len(x),bool); o[ys[g],x[g]]=c[g]; k[ys[g],x[g]]=True
    inside=lambda c:np.where((c[:,2]>c[:,0]+30)[:,None]|((c[:,0]>c[:,2]+60)[:,None]),np.array((84,64,54.)),c*.62)      # 盾的裡面：木頭色
    put(pole|arm,lambda x:x+436,True); put(sh,lambda x:x+312)
    cut=k&(X>1080)&(X<1160)&(Y>352)&(Y<505); k[cut]=False; put(pole|arm,lambda x:1218-x); put(sh,lambda x:1218-x,True,inside)
    d=Image.fromarray(o.clip(0,255).astype('uint8')); g=ImageDraw.Draw(d); g.rounded_rectangle((1096,360,1134,402),9,fill=(150,152,166),outline=(44,42,56),width=4); g.line([(1100,374),(1130,374)],fill=(84,84,100),width=3); g.line([(1100,387),(1130,387)],fill=(84,84,100),width=3); g.line([(1102,366),(1126,366)],fill=(214,216,226),width=4)      # 背面看到的是手背的護甲
    q=Image.new('L',d.size); ImageDraw.Draw(q).rounded_rectangle((1096,360,1134,402),9,fill=1); k[360:403,1096:1140]=(np.asarray(q)>0)[360:403,1096:1140]; return np.asarray(d).astype(float),k
def zeal(a,m):                                            # 法莉亞的信徒：菲奧林的袍子改成灰色，臉藏在兜帽的影子裡，只看得到兩點紅光
    o=a.copy(); L=a.mean(2); Y=np.arange(a.shape[0])[:,None]; skin=m&(a[...,0]>a[...,2]+12)&(Y<260); t=np.clip((L-34)/90,0,1)[...,None]; o[m]=(np.array((34,32,40))*(1-t)+np.array((146,152,142))*t)[m]; o[ndi.binary_dilation(skin,iterations=3)&m]=(26,20,28); d=Image.fromarray(o.astype('uint8')); g=ImageDraw.Draw(d)
    for v,c in enumerate(VC[:2]):
        ys,xs=np.where(skin[:,c-100:c+100]); xs=xs+c-100; y=int(np.percentile(ys,42)); q=(xs.min()+xs.max())/2
        for x in ((q-14,q+14) if v==0 else (xs[np.abs(ys-y)<4].min()+9,)): g.ellipse((x-7,y-5,x+7,y+5),fill=(150,30,52)); g.ellipse((x-4,y-3,x+4,y+3),fill=(255,104,120))
    return np.asarray(d).astype(float),m
def cuts(m): col=np.convolve(m[60:690].sum(0),np.ones(5),'same'); return [0]+[int(q0+np.argmin(col[q0:q1])) for q0,q1 in ((320,500),(720,900))]+[1216]
def under(n,a,hole,m,ink):                                # 手底下的衣服：拿最近的衣服顏色（跳過描邊），再抹掉細碎的條紋。手旁邊畫好的影子會連成一片，不會留下一個手的形狀
    s=m&~ndi.binary_dilation(hole,iterations=5)&~ndi.binary_dilation(ink,iterations=1)
    if n in SKIP: Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]; s&=~SKIP[n](a[...,0],a[...,1],a[...,2],X,Y)
    return SW.under(a,hole,s)
def limb(n,a,m,extra=None,cut=None):                                          # 側面：把手切成一層，底下的衣服補上顏色 → 手的範圍、補好的圖、補好的範圍、肩膀和手的高度
    k=P.SPEC[n][0].get('k',1); c=VC[1]; ys=np.where(m[:,430:800])[0]; sh=ys.max()+1-386*k; Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]]; w=m&(np.abs(X-c)<130)
    lum=ndi.gaussian_filter(a,(1,1,0)); g=sum(np.hypot(ndi.sobel(lum[...,i],0),ndi.sobel(lum[...,i],1)) for i in range(3))/6; e=lum.mean(2); cost=np.clip(g*.5+(ndi.grey_closing(e,size=(7,7))-e)*1.6,0,254).astype('uint8'); mk=np.zeros(m.shape,'int16')
    if n in ARMP: q=A.poly(m.shape,ARMP[n])&w; z=ndi.distance_transform_edt(q)-ndi.distance_transform_edt(~q); mk[(z<-6)|~w]=2; mk[z>7]=1
    else:
        r_,g_,b_=[a[...,i] for i in range(3)]; z=w&(r_>130)&(r_-b_>38)&(r_-g_>12)&(r_-g_<120)&(Y>sh+125*k)&(Y<sh+300*k)&(np.abs(X-c)<75*k); l,q=ndi.label(ndi.binary_closing(z,iterations=2)); h=l==1+int(np.argmax(ndi.sum(z,l,range(1,q+1)))); hy,hx=ndi.center_of_mass(h); r=np.where(w[int(sh+45*k)])[0]; x0,y0=(r[0]+r[-1])/2+4,sh+38*k
        d=np.array([hx-x0,hy-y0]); L=np.hypot(*d); u=d/L; t=(X-x0)*u[0]+(Y-y0)*u[1]; tt=np.clip(t,0,L); z=np.hypot(X-x0-tt*u[0],Y-y0-tt*u[1]); mk[(z>42*k)|~w|(Y<y0-30*k)|(Y>hy+26*k)]=2; mk[w&(z<7*k)&(t>12*k)]=1; mk[ndi.binary_erosion(h,iterations=2)]=1
    M=ndi.binary_opening((ndi.watershed_ift(cost,mk,np.ones((3,3)))==1)&w,iterations=2); l,q=ndi.label(M); M=ndi.binary_fill_holes(l==1+int(np.argmax(ndi.sum(M,l,range(1,q+1)))))
    if n in ARMP: M|=w&A.poly(m.shape,ARMP[n])&(z>1)      # 袖口的尖角
    ink=w&((ndi.grey_closing(e,size=(9,9))-e>26)|(e<70)&(ndi.uniform_filter(e,25)>110)); M=M|ndi.binary_dilation(M,iterations=4,mask=ink|M)      # 外框跟著手走
    hole=ndi.binary_dilation(M,iterations=3)&m
    if n not in HEM:                                      # 裙子、長袍上畫好的手影：手會擺開，影子留在原地很怪，一起抹掉
        q=M.copy(); q[:int(sh+38*k+.62*(np.where(M)[0].max()-sh-38*k))]=False; q=ndi.binary_dilation(q,iterations=int(9*k)); hole|=(q|np.roll(q,int(14*k),0)|np.roll(q,int(28*k),0))&m
    if extra is not None: hole|=extra&m                   # 手上的東西也要拿掉；cut：拿掉以後不是身體的地方
    i=ndi.distance_transform_edt(M,return_distances=False,return_indices=True); bm=m&(~M|m[i[0],i[1]]); bm&=~hole|ndi.binary_opening(bm,iterations=4); bm=bm if cut is None else bm&~cut; o=under(n,a,hole,m,ink); my,mx=np.where(M); y1=my.max(); y0=max(sh+28*k,my.min()+(16 if n=='earf' else 2)); q=(my>=y0)&(my<y0+.45*(y1-y0)); return M,o,bm,mx[q].mean(),y0,y1,sh+38*k+.47*(y1-sh-38*k)
def step(p): q=(p/(2*math.pi))%1; st=q<.6; return ((1-2*q/.6) if st else -math.cos((q-.6)/.4*math.pi)),0 if st else math.sin((q-.6)/.4*math.pi)      # 一隻腳：往前多少（1＝最前面）、抬多高。踩地時往後滑，抬起來往前跨
def bake(n,a,m,v,x0,x1,t,arm=None,hold=None):                                # t：None 站著，0～1 走到哪裡
    ys,xs=np.where(m[:,x0:x1]); xs=xs+x0; foot=ys.max()+1; mid=(xs.min()+xs.max()+1)/2; s=A.SC*P.BIG.get(n,1); k_=P.SPEC[n][0].get('k',1); c=VC[v]; hem=HEM[n][v] if n in HEM else None; sh=foot-386*k_; Y,X=np.mgrid[0:H,0:W].astype('float32'); sx=(X+.5-W/2)/s+mid; sy=(Y+.5-BASE)/s+foot; out=np.zeros((H,W,4),'float32'); w=t is not None; p=2*math.pi*(t or 0); face=1 if v==0 else -1
    if n in PROP:                                         # 手上的長東西不算，人要站在格子中間，轉身時才不會左右跳
        y=int(foot-470*k_); q=np.where(ndi.binary_opening(m[y-60:y+30,c-88:c+89],np.ones((1,25))).any(0))[0]; mid=c-88+(q[0]+q[-1]+1)/2
    back,front,both=[],[],None
    if hold: a,m,arm,back,front,both=hold                # hold.py 做的側面：身體、手、手上的東西各是一層
    def draw(qx,qy,ok,dim=1,m_=None,a_=None):
        mm=m if m_ is None else m_; aa=a if a_ is None else a_
        ix,iy=np.floor(qx).astype(int),np.floor(qy).astype(int); z=ok&(ix>=x0)&(ix<x1)&(iy>=0)&(iy<foot); q=np.zeros((H,W),bool); q[z]=mm[iy[z],ix[z]]; out[q]=np.dstack([aa*dim,np.full(mm.shape,255.)])[iy[q],ix[q]]
    stack=lambda L,y:[draw(sx,y,y<foot,1,q[1],q[0]) for q in L]
    if not w:
        if hold:
            hang=lambda dx,dim:draw(*SW.bend(sx-dx,sy,*arm[2:],0,0,k_),sy>arm[3]-60*k_,dim,arm[0],arm[1])
            if both: hang(-7*k_,.76)      # both：空著的是身體後面那隻手；None：兩手都拿著東西
            stack(back,sy); draw(sx,sy,sy<foot)
            if both is False: hang(0,1)
            stack(front,sy)
        else: draw(sx,sy,sy<foot)
        return Image.fromarray(out.clip(0,255).astype('uint8'))
    cu=float(A.BOB((t*8)%4)); by=sy+3*cu*k_*np.clip((foot-sy)/(250*k_),0,1); two=[step(p+math.pi),step(p)]; lead=max(two[0][0],two[1][0]); waist=sh+120*k_; u=np.clip((by-waist)/(foot-waist),0,1.1); far=np.clip(np.abs(sx-c)/(80*k_),0,1.3); d=np.zeros_like(sx)
    swing=math.cos(p)*(0 if not hold and n in STIFF and not (v==1 and n in FREE) else 1); ay=np.clip((by-sh-10*k_)/(110*k_),0,1)*np.clip((sh+290*k_-by)/(60*k_),0,1)
    palm=lambda:None
    if v==1:                                              # 側面：手是獨立的一層，從肩膀往下越擺越多
        if hold and both is None: stack(back,by); palm=lambda:stack(front,by)
        elif swing and arm is not None:
            M,a0,m0,ax,y0,y1,eb=arm if not hold else (arm[0],a,m,*arm[2:]); b0=arm[1] if hold else a; a,m=a0,m0; g=SW.ease(swing)*(.5 if n=='arch' else .65 if n in ('lida','oden') else 1); kd='wide' if n in WIDE else 'arm' if n in HEM else 'sleeve'
            def hand(g,dx,dim): qx,qy=SW.bend(sx-dx,by,ax,y0,y1,eb,*SW.pose(g,kd),k_); draw(qx,qy,by>y0-60*k_,dim,M,b0)
            if hold:                                     
                if both: hand(-g,-7*k_,.76)
                stack(back,by)
            elif n not in STIFF or n=='granny': hand(-g,-7*k_,.76)      # 遠的那隻手：在身體後面，跟近的這隻一前一後
            palm=lambda:(stack(front,by) if both else hand(g,0,1)) if hold else hand(g,0,1)
    else: by=by+ARM*k_*swing*face*np.sign(sx-c)*np.clip((np.abs(sx-c)-46*k_)/(30*k_),0,1)*ay      # 正面、背面：一手高一手低
    if hem is None:
        if v==1: bk=np.clip((sx-(c-10))/(80*k_),0,1.2); d=d-(lead-.45)*26*k_*np.exp(-((u-.74)/.34)**2)*np.clip(1-bk,0,1)**.7+bk*u**1.7*k_*(7+6*np.sin(2*p-u*2.6-.7))
        else: d=d+u**1.6*k_*(4*np.sin(p-u*1.5)+far*np.sign(sx-c)*(2+2.5*np.sin(2*p-u*1.8))); by=by-5*k_*np.clip(u,0,1.1)**2.5*math.sin(p)*np.clip((sx-c)/(50*k_),-1,1)
        if n in ('oden','old') and not hold:               # 手杖是硬的，不跟著袍子擺
            q=np.where(m[foot-64:foot-44,x0:x1].any(0))[0]+x0; z=np.clip((sx-q[0]-26)/16,0,1) if v==1 else np.clip((q[-1]-26-sx)/16,0,1); d=d*z; by=sy+(by-sy)*z
        draw(sx-d,np.minimum(by,foot-.5+(by-foot)*(by>foot+1)*9),sy<foot+8); palm(); return Image.fromarray(out.clip(0,255).astype('uint8'))
    lm=m if hold else m&~A.poly(m.shape,BOW) if n=='arch' and v==1 else m&~A.poly(m.shape,[(500,560),(562,560),(563,703),(500,703)]) if n=='guard' and v==1 else m      # 弓手側面：弓的下半截靠在鞋尖上，不跟著腿動
    L=foot-hem; ank=foot-34*k_; up_=lambda e:np.clip((by-hem)/(ank-hem),0,1)
    for i,(go,up) in enumerate(two):                      # 兩條腿：衣服下緣不動，越往下偏越多；腳掌整個平移，不會歪
        e=up_(0); near=i==1
        if v==1: st=STRIDE(L)*k_; D=-go*st*e**.9-up*9*k_*np.sin(math.pi*np.clip(e,0,1)); lift=up*13*k_*e**2; draw(sx-D,by+lift,(by>hem-5)&(np.abs(sx-D-LX(n,c,m,hem,foot))<LW(n)*k_),1 if near else .76,lm)
        else: half=(sx>=c) if near else (sx<c); drop=face*go*6*k_-up*10*k_; draw(sx,np.where(by>hem,hem+(by-hem)*L/(L+drop),by),(by>hem-5)&half&(np.abs(sx-c)<LW(n)*k_),1 if face*go>-.2 or up>.3 else .9)
    q=np.clip((by-waist)/max(1,hem-waist),0,1); d=d+q**2*k_*((3*np.sin(p-1)) if v!=1 else 3+3*np.sin(2*p-1.2)); body=(by<=hem)|(np.abs(sx-(LX(n,c,m,hem,foot) if v==1 else c))>=LW(n)*k_); draw(sx-d*(by<=hem),by,body)
    if lm is not m: draw(sx,by,by>hem,1,m&~lm)
    palm()
    return Image.fromarray(out.clip(0,255).astype('uint8'))
def STRIDE(L): return min(36,12+.17*L)                 # 一步跨多大：腿露出來越長，跨得越開
def LW(n): return {'guard':84,'arch':70}.get(n,100)      # 腿最多離中間多遠；再外面的是長槍、弓，不跟著腿動
def LX(n,c,m,hem,foot): xs=np.where(m[int((hem+foot)/2):foot,c-90:c+90].any(0))[0]; return c-90+(xs[0]+xs[-1])/2 if n!='arch' or not m[500:560,500:540].any() else c+16
S_={}; L_={}
def cell(q):
    n,v,t=q
    if n not in S_: a,m=src(n); cu=cuts(m); S_.clear(); S_[n]=(a,m,cu)
    a,m,cu=S_[n]; h=None
    if v in (1,3) and n in HO.HOLD:                       # v==3：朝右，先照朝左畫再翻過來
        if HO.HOLD[n][v//3]:
            if (n,'h') not in L_: L_.clear(); z=src(n,True) if n=='guard' else None; t_=src('tomas') if n=='oden' else None; L_[n,'h']=HO.side(n,a,m,limb,z,(*t_,limb('tomas',*t_)) if t_ else None)
            h=L_[n,'h']; h=h[v//3] if n=='painter' else h
    f3=v==3; v=1 if f3 else v
    if v==1 and n in P.FLIP: a,m=a.copy(),m.copy(); z=np.s_[:,VC[1]-180:VC[1]+181]; a[z]=a[z][:,::-1]; m[z]=m[z][:,::-1]
    if v==1 and not h and n not in L_: L_[n]=None if n in NOARM or (n in STIFF and n not in FREE) else limb(n,a,m)
    o=bake(n,a,m,v,cu[v],cu[v+1],t,L_.get(n) if v==1 and not h else None,h); return A.shrink(o.transpose(Image.FLIP_LEFT_RIGHT) if f3 else o,A.K//A.D)
def still(al):                                            # 站著時兩隻腳在哪裡（離格子中間幾像素）：看最下面那幾排
    b=np.where(al.any(1))[0][-1]; xs=np.where(al[b-9:b+1].any(0))[0]; w=[q for q in np.split(xs,np.where(np.diff(xs)>3)[0]+1) if len(q)>6]; w=sorted(sorted(w,key=len)[-2:],key=lambda q:q[0])
    return [(q.mean()-95.5)/2 for q in w] if len(w)==2 else [((xs[0]+xs[-1])/2-95.5)/2+e*min(11,(xs[-1]-xs[0])*.11) for e in (-1,1)]
def one(n):
    ts=[None]+[i/N for i in range(N)]; w,h=192,304; rows=4 if n in HO.HOLD else 3      # 第四列：朝右（手上拿東西的人才有）
    if n=='begg':                                         # 貝加路思直接用隊伍裡的那張（robe.py），才會是同一張臉
        b=np.asarray(Image.open('game/assets/hd/begg.webp').convert('RGBA')); o=np.concatenate([np.concatenate([b[r*h:(r+1)*h,c*w:(c+1)*w] for c in [0]+[1+i*2 for i in range(N)]],1) for r in range(3)],0)
    else:
        C=np.zeros((h*rows,w*len(ts),3),'float32'); M=np.zeros(C.shape[:2],'float32')
        for v in range(rows):
            for i,t in enumerate(ts): C[v*h:(v+1)*h,i*w:(i+1)*w],M[v*h:(v+1)*h,i*w:(i+1)*w]=cell((n,v,t))
        o=A.crisp(C,M)
    a=o.copy(); a[a[...,3]<4,3]=0; a[~ndi.binary_dilation(a[...,3]>0,iterations=5)]=0; os.makedirs(OUT,exist_ok=True); Image.fromarray(a).save(OUT+n+'.webp',quality=86,alpha_quality=92,method=4,exact=True); F=[]
    k=P.SPEC[n][0].get('k',1); pants=n in HEM
    for v in range(rows):
        if v==3: F+=[q if i%3 else -q for i,q in enumerate(F[78:156])]; continue
        z=still(o[v*h:(v+1)*h,:w,3]>128); mid=sum(z)/2; st=(STRIDE(686-HEM[n][v]) if pants else 16)*k*.348
        for t in ts:
            if t is None: F+=[z[0],0,0,z[1],0,0]; continue
            for i in (0,1): go,up=step(2*math.pi*t+(math.pi if i==0 else 0)); F+=[mid-go*st,0,up*4*k] if v==1 else [z[i],go*(1 if v==0 else -1)*2*k,up*3*k]
    return n,[int(round(2*q)) for q in F]      # 單位是半個像素，跟 feet.js 一樣
OUT=os.environ.get('OUT','game/assets/')+'folk/'
if __name__=='__main__':
    who=sys.argv[1:] or list(P.SPEC); R={}; J='tools/art/folkfeet.json'
    if os.path.exists(J): R=json.load(open(J))
    with ProcessPoolExecutor(int(os.environ.get("JOBS",8))) as ex:
        for n,f in ex.map(one,who): R[n]=f
    json.dump(R,open(J,'w'),separators=(',',':')); L=[n for n in P.SPEC if n in R]
    open('game/src/folkpics.js','w',encoding='utf8',newline='\n').write('// tools/art/folk.py 產的，不要手改：每個居民一張圖（放在 game/pics/，進遊戲時才載入），和每一格兩隻腳的（左右、往鏡頭、離地），單位是半個像素\n'+''.join(f"import {n}_ from '../assets/folk/{n}.webp';\n" for n in L)+'export const PICS = { '+', '.join(f'{n}: {n}_' for n in L)+' };\nexport const STEPPED = {\n'+''.join(f"  {n}: {json.dumps(R[n],separators=(',',':'))},\n" for n in L)+'};\n'); print(len(who),'人')
