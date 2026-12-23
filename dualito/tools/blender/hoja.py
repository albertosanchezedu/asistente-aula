"""Une out/*.png en la hoja de poses que usa la web."""
import json,os,numpy as np
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__)); D=os.environ.get('DESTINO') or os.path.join(A,'..','..','img'); J=json.load(open(A+'/out/ojos.json'))
N=['g%d'%i for i in range(9)]+['s%d'%i for i in range(6)]+list('cplh'); px=680; cols=5
have=[n for n in N if os.path.exists(f'{A}/out/{n}.png')]
near={n:n if n in have else (min([h for h in have if h[0]==n[0] and len(h)>1] or ['g4'],key=lambda h:abs(int(h[1])-int(n[1]))) if len(n)>1 else 'g4') for n in N}
borde=np.minimum(1,np.minimum.outer(*[np.minimum(np.arange(px),px-1-np.arange(px))/(px*.09)]*2))   # la sombra se desvanece antes del borde
def limpia(im):
    a=np.asarray(im.convert('RGBA').resize((px,px),Image.LANCZOS)).astype(np.float32); al=a[...,3]/255; som=(a[...,:3].max(-1)<70)&(al<.93)
    al=np.where(som,al*.72*borde,al); a[...,3]=al*255; return Image.fromarray(a.astype(np.uint8))
H=Image.new('RGBA',(cols*px,4*px))
for k,n in enumerate(N): H.paste(limpia(Image.open(f'{A}/out/{near[n]}.png')),(k%cols*px,k//cols*px))
H.save(D+'/dualito-poses.webp',quality=88,method=5)
open(D+'/dualito-poses.js','w').write('window.DUALITO_POSES='+json.dumps(dict(px=px,cols=cols,g=[0,9],s=[9,6],c=[15,1],p=[16,1],l=[17,1],h=[18,1],max=12,suelo=85,ojos=[J[near[n]] for n in N]),separators=(',',':'))+';\n')
print(os.path.getsize(D+'/dualito-poses.webp')//1024,'KB',len(have),'de',len(N))
