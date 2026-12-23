"""Une out/*.png en la hoja de poses que usa la web."""
import cv2,json,numpy as np,sys,os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img',''); J=json.load(open('out/ojos.json')) if os.path.exists('out/ojos.json') else {}
N=['g%02d'%i for i in range(17)]+['s%02d'%i for i in range(12)]; px=560; cols=6
H=Image.new('RGBA',(cols*px,5*px))
for k,n in enumerate(N):
    a=np.asarray(Image.open(f'out/{n}.png').convert('RGBA')).astype(np.float32); a[...,:3]=np.clip(a[...,:3]*[1.075,1.06,1.045],0,255)
    H.paste(Image.fromarray(a.astype(np.uint8)).resize((px,px),Image.LANCZOS),(k%cols*px,k//cols*px))
H.save(D+'dualito-poses.webp',quality=88,method=5)
suelo=round((1310-760+780)/1560*100,2)
open(D+'dualito-poses.js','w').write('window.DUALITO_POSES='+json.dumps(dict(px=px,cols=cols,giro=17,saludo=12,suelo=suelo,ojos=[J[n] for n in N]),separators=(',',':'))+';\n')
print(os.path.getsize(D+'dualito-poses.webp')//1024,'KB')
