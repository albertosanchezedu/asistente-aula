"""Une out/*.png en la hoja de poses que usa la web."""
import json,os,numpy as np
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__)); D=os.environ.get('DESTINO') or os.path.join(A,'..','..','img'); J=json.load(open(A+'/out/ojos.json'))
N=['g%d'%i for i in range(9)]+['s%d'%i for i in range(6)]+[k+str(i) for k in 'cpl' for i in range(3)]; px=600; cols=6
have=[n for n in N if os.path.exists(f'{A}/out/{n}.png')]
near={n:n if n in have else min([h for h in have if h[0]==n[0]] or ['g4'],key=lambda h:abs(int(h[1])-int(n[1]))) for n in N}
H=Image.new('RGBA',(cols*px,4*px))
def color(im):                                   # etalonaje: más luz y calidez, sin quemar
    a=np.asarray(im.convert('RGBA')).astype(np.float32); c=a[...,:3]/255*[1.19,1.185,1.20]; c=np.where(c>.8,.8+.2*np.tanh((c-.8)/.2),c)
    g=c.mean(-1,keepdims=True); c=np.clip(g+(c-g)*1.08,0,1); a[...,:3]=c*255; return Image.fromarray(a.astype(np.uint8))
def marca(im,n):                                 # dos «ojos» de Dualito en la tapa del portátil
    if n[0]!='p': return im
    from PIL import ImageDraw
    k=4; o=Image.new('RGBA',(im.width*k,im.height*k)); d=ImageDraw.Draw(o); W=im.width*k
    for x,c in((.488,(169,203,255,255)),(.512,(255,176,107,255))): d.rounded_rectangle([W*(x-.0055),W*.575,W*(x+.0055),W*.607],W*.0055,c)
    return Image.alpha_composite(im,o.resize(im.size,Image.LANCZOS))
for k,n in enumerate(N): H.paste(marca(color(Image.open(f'{A}/out/{near[n]}.png').resize((px,px),Image.LANCZOS)),n),(k%cols*px,k//cols*px))
H.save(D+'/dualito-poses.webp',quality=86,method=5)
open(D+'/dualito-poses.js','w').write('window.DUALITO_POSES='+json.dumps(dict(px=px,cols=cols,g=[0,9],s=[9,6],c=[15,3],p=[18,3],l=[21,3],max=12,suelo=round((1310-760+780)/1560*100,2),ojos=[J.get(near[n]) for n in N]),separators=(',',':'))+';\n')
print(os.path.getsize(D+'/dualito-poses.webp')//1024,'KB',len(have),'de',len(N))
