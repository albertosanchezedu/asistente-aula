"""Exporta el modelo de Dualito para el navegador y pinta los 'matcaps' (cómo recibe la luz cada material) con Blender."""
import sys,os,json,base64,numpy as np,re
A='/home/claude/b3d/'; src=open(A+'dualito.py').read()
g={'__file__':A+'dualito.py','__name__':'x'}; sys.argv=['x','400','32']
i=src.index("bpy.ops.wm.read_factory_settings"); exec(src[:i],g)
from scipy import ndimage as nd
from skimage.measure import marching_cubes
sd2,NR,z0,q,visor_sd,DY,smin=[g[k] for k in('sd2','NR','z0','q','visor_sd','DY','smin')]
sd2=nd.gaussian_filter(sd2,(.075/q,.03/q),mode='nearest')
def cuerpo_sd(x,y,z,pies=True):
    R=np.sqrt(x**2+(y/DY)**2); a=nd.map_coordinates(sd2,[(z-z0)/q,R/q+NR],order=1,mode='nearest')*.93
    if pies:
        for s in(-1,1):
            zz=np.clip(z,.168,.5); b=np.sqrt((x-s*(.462-.10*(zz-.168)))**2+((y+.02)/1.12)**2+(z-zz)**2)-.168; a=np.where(z<.75,smin(a,b,.10),a)
    return a
PROF=.085
def smax(a,b,k): return -smin(-a,-b,k)
def F(x,y,z):
    a=cuerpo_sd(x,y,z); s=cuerpo_sd(x,y,z,False)
    v=visor_sd(x.ravel(),z.ravel()).reshape(x.shape)
    hueco=smax(v,-(s+PROF),.02)                    # prisma del visor hasta PROF de hondo
    return np.where(y<0,smax(a,-hueco,.075),a)       # labio redondeado
h=.027
def eje(tr):  # rejilla más fina donde está el borde del visor
    o=[]
    for a,b,h in tr: o+=list(np.linspace(a,b,max(2,int(round((b-a)/h))),endpoint=False))
    return np.array(o+[tr[-1][1]])
X=eje([(-1.12,-.66,.040),(-.66,.66,.0175),(.66,1.12,.040)]); Y=eje([(-1,-.42,.0175),(-.42,1,.046)]); Zz=eje([(-.06,.45,.026),(.45,1.62,.044),(1.62,2.74,.0175),(2.74,2.87,.022)])
G=np.meshgrid(X,Y,Zz,indexing='ij'); f=F(*G); V,T,_,_=marching_cubes(f,0); V=np.stack([np.interp(V[:,i],np.arange(len(e)),e) for i,e in enumerate((X,Y,Zz))],1)
def grad(F,V,e=.012):
    n=np.stack([F(*(V+np.eye(3)[i]*e).T)-F(*(V-np.eye(3)[i]*e).T) for i in range(3)],1); return n/np.linalg.norm(n,axis=1)[:,None]
N=grad(F,V)
ao=np.ones(len(V))
for d,w in((.03,.5),(.07,.35),(.14,.22),(.25,.12)): ao-=w*np.clip(d-F(*(V+N*d).T),0,None)/d
ao=np.clip(ao,.25,1)
# lente: superficie del cuerpo hundida, convexa y lisa
n=54; xs=np.linspace(-.60,.60,n); zs=np.linspace(1.72,2.68,n); gx,gz=np.meshgrid(xs,zs); y=np.full(gx.shape,-.9)
lo=np.full(gx.shape,-1.2); hi=np.zeros(gx.shape)
for _ in range(30): m=(lo+hi)/2; s=cuerpo_sd(gx,m,gz,False); lo=np.where(s>0,m,lo); hi=np.where(s>0,hi,m)
yl=nd.gaussian_filter(lo,3)+.052
LV=np.stack([gx,yl,gz],-1).reshape(-1,3); ln=np.stack([gx*.95,-np.ones_like(gx),(gz-2.22)*.95],-1).reshape(-1,3); ln/=np.linalg.norm(ln,axis=1)[:,None]
uv=np.stack([(gx+.60)/1.2,(gz-1.72)/.96],-1).reshape(-1,2)
sdl=visor_sd(gx.ravel(),gz.ravel()); LT=[]
for a in range(n-1):
    for b in range(n-1):
        k=a*n+b
        if min(sdl[[k,k+1,k+n,k+n+1]])<.03: LT+=[(k,k+1,k+n+1),(k,k+n+1,k+n)]
LT=np.array(LT)
# corazon
m_=44; g1=np.linspace(-1.35,1.35,m_); a,b,c=np.meshgrid(g1,g1,g1,indexing='ij'); H=(a*a+2.6*b*b+c*c-1)**3-a*a*c**3-.12*b*b*c**3; H=nd.gaussian_filter(np.sign(H)*np.abs(H)**(1/3),2.2)
HV,HT,_,_=marching_cubes(H,-.02,spacing=(g1[1]-g1[0],)*3); gr=np.stack(np.gradient(H),-1); HN=np.stack([nd.map_coordinates(gr[...,i],(HV/(g1[1]-g1[0])).T,order=1) for i in range(3)],1); HN/=np.linalg.norm(HN,axis=1)[:,None]; HV=(HV-1.35)*.36
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def pk(V,N,T,flip=True,**k): 
    T=T[:,::-1] if flip else T; return dict(p=b64((V*10000).round().astype('<i2')),n=b64((N*32767).round().astype('<i2')),t=b64(T.astype('<u2' if len(V)<65536 else '<u4')),**k)
fn=np.cross(V[T[0,1]]-V[T[0,0]],V[T[0,2]]-V[T[0,0]]); flip=fn@N[T[0,0]]<0
fh=np.cross(HV[HT[0,1]]-HV[HT[0,0]],HV[HT[0,2]]-HV[HT[0,0]])@HN[HT[0,0]]<0
# contorno del visor como mapa de distancias (borde perfecto a cualquier zoom) y radio del cuerpo a cada altura
m2=192; ax,az=np.meshgrid(np.linspace(-.75,.75,m2),np.linspace(1.55,2.80,m2)); SD=visor_sd(ax.ravel(),az.ravel()).reshape(m2,m2); SD=nd.gaussian_filter(SD,1.2); SD8=(np.clip(SD/.4+.5,0,1)*255).round().astype('u1')
from PIL import Image; import io; bb=io.BytesIO(); Image.fromarray(SD8).save(bb,'PNG'); 
zz=np.linspace(0,2.9,24); PR=[]
for z in zz:
    r=np.linspace(0,1.3,400); d=cuerpo_sd(r,0*r,0*r+z,False); PR.append(float(r[np.argmax(d>0)]))
print('cuerpo',len(V),len(T),'lente',len(LV),'corazon',len(HV),flip,fh)
M=dict(sd=base64.b64encode(bb.getvalue()).decode(),perfil=[round(v,3) for v in PR],cuerpo=pk(V,N,T,flip,ao=b64((ao*255).astype('u1'))),lente=pk(LV,ln,LT,False,uv=b64((uv*65535).astype('<u2'))),corazon=pk(HV,HN,HT,fh))
json.dump(M,open(A+'r3/modelo.json','w')); print(os.path.getsize(A+'r3/modelo.json')//1024,'KB')
