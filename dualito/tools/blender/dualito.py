"""Dualito en Blender, calcado de la imagen de referencia. Uso: python3 dualito.py [res] [muestras]"""
import bpy, sys, os, math, numpy as np, cv2
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator, CubicSpline
from skimage.measure import marching_cubes
HERE=os.path.dirname(os.path.abspath(__file__)); RES=int(sys.argv[1]) if len(sys.argv)>1 else 500; SAMP=int(sys.argv[2]) if len(sys.argv)>2 else 32
S=400.; CX=1288.; Y0=1316.                      # px de la referencia -> unidades
Z=lambda y:(Y0-np.asarray(y,float))/S
# ---- perfil del cuerpo (fila, semiancho) medido en la referencia
prof=[(197,0),(199,40),(207,85),(220,125),(239,167),(278,219),(317,252),(356,277),(395,298),(434,316),(473,330),(512,343),(551,353),(590,362),(629,371),(700,383),(780,393),(860,401),(942,405),(981,404),(1020,398),(1059,388),(1098,374),(1137,353),(1176,320),(1210,276),(1236,222),(1254,160),(1263,95),(1266,0)]
p=np.array(prof,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
tt=np.linspace(0,t[-1],1500); yy=PchipInterpolator(t,p[:,0])(tt); ww=PchipInterpolator(t,p[:,1])(tt)
ww=np.r_[ww[0],nd.gaussian_filter1d(ww,14,mode='nearest')[1:-1],ww[-1]]; 
# SDF 2D del perfil (r,z)
q=0.0025; NR,NZ=640,1300; z0=-0.2
poly=np.stack([ww/S/q,(Z(yy)-z0)/q],1); poly=np.r_[poly,(poly*[-1,1])[::-1]]; poly[:,0]+=NR
img=np.zeros((NZ,2*NR),np.uint8); cv2.fillPoly(img,[np.round(poly*16).astype(np.int32)],255,shift=4)
sd2=(nd.distance_transform_edt(img==0)-nd.distance_transform_edt(img>0))*q; sd2=nd.gaussian_filter(sd2,2)
# ---- mascara del visor -> SDF, simetrizada y suavizada
v=nd.binary_fill_holes(nd.binary_closing(np.pad(cv2.imread(HERE+'/visor.png',0)>0,60),iterations=25))[60:-60,60:-60]; ys,xs=np.where(v); cxv=(xs.min()+xs.max())/2
crop=v[200:640,int(cxv)-260:int(cxv)+261]; crop=crop.astype(float); crop=(crop+crop[:,::-1])/2
f=lambda m:nd.distance_transform_edt(~m)-nd.distance_transform_edt(m)
vs=nd.gaussian_filter(f(nd.gaussian_filter(crop,5)>.5),4)/S
def visor_sd(x,z): return nd.map_coordinates(vs,[Y0-z*S-200,x*S+260],order=1,mode='nearest')
# ---- campo implicito cuerpo+pies
h=0.0105; DY=0.86
X=np.arange(-1.12,1.12,h,np.float32); Yv=np.arange(-1.0,1.0,h,np.float32); Zv=np.arange(-0.08,2.88,h,np.float32)
def smin(a,b,k): 
    d=np.clip(k-np.abs(a-b),0,None)/k; return np.minimum(a,b)-d*d*k/4
XX,YY=np.meshgrid(X,Yv,indexing='ij'); R=np.sqrt(XX**2+(YY/DY)**2)
F=np.empty((len(X),len(Yv),len(Zv)),np.float32)
for i,z in enumerate(Zv):
    a=nd.map_coordinates(sd2,[np.full(R.size,(z-z0)/q),(R/q+NR).ravel()],order=1,mode='nearest').reshape(R.shape)*0.93
    b=9.
    if z<0.7:
        for s in(-1,1):  # pie: capsula vertical conica
            zz=np.clip(z,0.168,0.5); r=0.168
            b=np.minimum(b,np.sqrt((XX-s*(0.462-0.10*(zz-0.168)))**2+((YY+0.02)/1.12)**2+(z-zz)**2)-r)
        a=smin(a,b,0.10)
    # hueco del visor
    sv=visor_sd(XX.ravel(),np.full(XX.size,z)).reshape(XX.shape)
    g=np.clip((0.012-sv)/0.05,0,1); g=g*g*(3-2*g)
    a=a+np.where(YY<0,g*0.036,0)
    F[:,:,i]=a
V,T,_,_=marching_cubes(F,0.,spacing=(h,h,h)); V+=[X[0],Yv[0],Zv[0]]; print('verts',len(V))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def obj(name,V,T,mat,sm=0):
    me=bpy.data.meshes.new(name); me.from_pydata(V.tolist(),[],T.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(T)); me.materials.append(mat); me.update()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    if sm: m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=sm
    return o
lin=lambda c:tuple(((u/255+.055)/1.055)**2.4 for u in c)+(1,)
def pbr(name,c,rough,spec=.4,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.55,.28); b.inputs['Subsurface Scale'].default_value=.07
    if sss: b.inputs['Coat Weight'].default_value=.24; b.inputs['Coat Roughness'].default_value=.33; b.inputs['Sheen Weight'].default_value=.12; b.inputs['Sheen Roughness'].default_value=.5
    return m,b
CREMA=(240,223,194); crema,_=pbr('crema',CREMA,.42,.45,.3)
cuerpo,b1=pbr('cuerpo',CREMA,.42,.45,.3); nt=cuerpo.node_tree
b2=nt.nodes.new('ShaderNodeBsdfPrincipled'); b2.inputs['Base Color'].default_value=lin((58,53,44)); b2.inputs['Roughness'].default_value=.3; b2.inputs['Specular IOR Level'].default_value=.42
# mascara nitida del visor proyectada de frente
N=2048; u=np.linspace(-.65,.65,N); gx,gz=np.meshgrid(u,np.linspace(1.6,2.9,N)); ms=np.clip(.5-visor_sd(gx.ravel(),gz.ravel()).reshape(N,N)/.004,0,1).astype(np.float32)
im=bpy.data.images.new('visor',N,N,float_buffer=True); im.colorspace_settings.name='Non-Color'; px=np.ones((N,N,4),np.float32); px[...,:3]=ms[...,None]; im.pixels.foreach_set(px.ravel())
L=nt.links.new; geo=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); L(geo.outputs['Object'],sep.inputs[0])
def mr(i,a,b):
    n=nt.nodes.new('ShaderNodeMapRange'); n.inputs[1].default_value=a; n.inputs[2].default_value=b; n.clamp=False; L(sep.outputs[i],n.inputs[0]); return n.outputs[0]
co=nt.nodes.new('ShaderNodeCombineXYZ'); L(mr(0,-.65,.65),co.inputs[0]); L(mr(2,1.6,2.9),co.inputs[1])
tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=im; tx.extension='CLIP'; L(co.outputs[0],tx.inputs[0])
fr=nt.nodes.new('ShaderNodeMath'); fr.operation='LESS_THAN'; fr.inputs[1].default_value=0; L(sep.outputs[1],fr.inputs[0])
mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L(tx.outputs[0],mu.inputs[0]); L(fr.outputs[0],mu.inputs[1])
mx=nt.nodes.new('ShaderNodeMixShader'); L(mu.outputs[0],mx.inputs[0]); L(b1.outputs[0],mx.inputs[1]); L(b2.outputs[0],mx.inputs[2]); L(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
body=obj('cuerpo',V,T[:,::-1],cuerpo,16)
# ---- aletas: barrido liso, sin dedos
ctl=np.array([(650,-318,30),(680,-343,47),(720,-376,57),(786,-416,64),(864,-451,66),(942,-471,62),(1000,-481,55),(1030,-483,48)],float)
def aleta(s):
    c=np.stack([s*-ctl[:,1]/S*1.0,np.full(len(ctl),.02),Z(ctl[:,0])],1); r=ctl[:,2]/S
    k=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; a=np.linspace(0,k[-1],90); C=CubicSpline(k,c)(a); Rr=CubicSpline(k,r)(a); D=CubicSpline(k,c)(a,1); D/=np.linalg.norm(D,axis=1)[:,None]
    rings=[]; th=np.linspace(0,2*np.pi,64,endpoint=False)
    cap=np.linspace(np.pi/2,0,14,endpoint=False)[0:]
    seq=[(C[0]-D[0]*Rr[0]*math.sin(e),Rr[0]*math.cos(e),D[0]) for e in cap]+list(zip(C,Rr,D))+[(C[-1]+D[-1]*Rr[-1]*math.sin(e),Rr[-1]*math.cos(e),D[-1]) for e in cap[::-1]]
    for cc,rr,dd in seq:
        n=np.cross(dd,[0,1,0]); n/=np.linalg.norm(n); m=np.array([0,1.,0]); rr=max(rr,1e-4); rings.append(cc+rr*np.cos(th)[:,None]*n+rr*1.7*np.sin(th)[:,None]*m)
    P=np.concatenate(rings); m=len(rings); n=64; F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m-1) for j in range(n)]
    o=obj('aleta',P,np.array(F),crema,3)
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
AL,AR=aleta(-1),aleta(1)
bpy.ops.mesh.primitive_plane_add(size=40); suelo=bpy.context.object; suelo.is_shadow_catcher=True
from mathutils import Vector
def area(loc,e,size,col):
    bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object; l.data.energy=e; l.data.size=size; l.data.color=col; l.rotation_euler=(Vector((0,0,1.4))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((3.0,-4.6,5.6),270,1.7,(1,.965,.91))      # principal alta y compacta: brillo definido
area((-5.2,-3.6,1.8),46,4,(1,.90,.80))           # relleno cálido lateral
area((-3.4,3.0,3.8),55,1.8,(1,.86,.70)); area((3.9,2.8,2.6),38,1.8,(.86,.92,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.985,.96,1); w.node_tree.nodes['Background'].inputs[1].default_value=.30
W_PX=1300 if len(sys.argv)<4 else 1560 # recuadro de la referencia que se renderiza: 1300x1300 px centrado
bpy.ops.object.camera_add(location=(0,-12,Z(760)),rotation=(math.pi/2,0,0)); cam=bpy.context.object; cam.data.type='ORTHO'; cam.data.ortho_scale=W_PX/S; sc.camera=cam
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=SAMP; sc.cycles.use_denoising=True; r.resolution_x=r.resolution_y=RES; r.film_transparent=True; r.use_persistent_data=True; sc.cycles.max_bounces=4; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'
os.makedirs(HERE+'/out',exist_ok=True)
def go(n): r.filepath=f'{HERE}/out/{n}.png'; bpy.ops.render.render(write_still=True)

import json
from mathutils import Matrix
OJ=[(-.2325,2.237),(.2325,2.237)]            # centro de cada ojo
def fondo(x,z):                              # y de la superficie del visor en (x,z)
    ok,l,n,_=body.ray_cast(Vector((x,-3,z)),Vector((0,1,0))); return l.y,n
SUP=[(x,)+fondo(x,z)+(z,) for x,z in OJ]; HB=(.80,.02,1.62)
def pose(giro=0,alza=0,cierra=0):
    R=Matrix.Rotation(math.radians(giro),4,'Z'); body.matrix_world=R
    for o,s,a in((AL,-1,cierra),(AR,1,alza)):
        p=Vector((s*HB[0],HB[1],HB[2])); o.matrix_world=R@Matrix.Translation(p)@Matrix.Rotation(math.radians(-s*a),4,'Y')@Matrix.Translation(-p)
    e=[]
    for x,y,n,z in SUP:
        q=R@Vector((x,y,z)); m=R.to_3x3()@n; e.append([round((q.x*S+W_PX/2)/W_PX*100,2),round((Y0-q.z*S-760+W_PX/2)/W_PX*100,2),round(max(.2,abs(m.y)),3)])
    return e

def bloque(n,dim,pos,rot,col,rough=.55,bev=.03):
    m,_=pbr(n,col,rough,.35); bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.name=n; o.scale=dim; bpy.ops.object.transform_apply(scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(dim)*.45); b.segments=5; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); w=o.modifiers.new('w','WEIGHTED_NORMAL')
    o.data.materials.append(m); o.matrix_world=Matrix.Translation(pos)@Matrix.Rotation(math.radians(rot[2]),4,'Z')@Matrix.Rotation(math.radians(rot[0]),4,'X')@Matrix.Rotation(math.radians(rot[1]),4,'Y'); return o
def utiles():
    C=(201,152,98); T=(168,118,70)
    return {
     'c':[bloque('caja',(1.12,.72,.80),(0,-1.28,.98),(0,0,0),C,.75,.035),bloque('cinta',(.2,.73,.81),(0,-1.283,.983),(0,0,0),T,.5,.03),bloque('etiq',(.30,.01,.20),(.36,-1.645,.80),(0,0,0),(248,246,240),.6,.004)]+[bloque('b%d'%k,(.014+.012*(k%3==0),.01,.10),(.255+k*.03,-1.652,.80),(0,0,0),(40,38,36),.6,.001) for k in range(8)],
     'p':[bloque('mesa',(5,1.5,.62),(0,-1.75,.31),(0,0,0),(226,214,194),.6,.05),bloque('tapa',(1.30,.05,.84),(0,-1.62,1.06),(14,0,0),(47,79,163),.35,.05),bloque('base',(1.30,.85,.05),(0,-1.25,.645),(0,0,0),(42,68,140),.4,.03)],
     'l':[x for t in(-1,1) for x in(bloque('tapaL%d'%t,(.60,.05,.74),(t*.29,-1.40,1.02),(-24,0,-t*20),(232,118,43),.5,.03),bloque('hoja%d'%t,(.56,.13,.72),(t*.275,-1.31,1.075),(-24,0,-t*20),(252,248,238),.7,.02),bloque('banda%d'%t,(.34,.012,.05),(t*.30,-1.455,1.18),(-24,0,-t*20),(255,240,222),.6,.004),bloque('banda2%d'%t,(.22,.012,.035),(t*.30,-1.43,1.08),(-24,0,-t*20),(255,240,222),.6,.004))]}
def brazos(giro,abre,frente,dentro):
    R=Matrix.Rotation(math.radians(giro),4,'Z')
    for o,s in((AL,-1),(AR,1)):
        p=Vector((s*HB[0],HB[1],HB[2])); o.matrix_world=R@Matrix.Translation(p)@Matrix.Rotation(math.radians(s*dentro),4,'Z')@Matrix.Rotation(math.radians(-frente),4,'X')@Matrix.Rotation(math.radians(s*abre),4,'Y')@Matrix.Translation(-p)
if len(sys.argv)>3 and sys.argv[3]=='utiles':
    suelo.hide_render=True; U=utiles(); J=json.load(open(HERE+'/out/ojos.json')) if os.path.exists(HERE+'/out/ojos.json') else {}
    todo=[(k+str(t),-4+4*t,0,cfg) for t in(1,0,2) for k,cfg in(('c',(20,62,-22)),('p',(20,58,-24)),('l',(20,66,-30)))]
    todo=todo[:3]+[('g4',0,0,None),('s5',-9,112,None)]+todo[3:]+[('g%d'%i,-12+3*i,0,None) for i in(0,8,2,6,1,3,5,7)]+[('s%d'%i,-9*(i+1)/6,112*(i+1)/6,None) for i in(2,4,0,1,3)]
    if len(sys.argv)>4: todo=[q for q in todo if q[0][0] in sys.argv[4]]
    for n,g,al,cfg in todo:
        J[n]=pose(g,al)
        if cfg: brazos(g,*cfg)
        for kk,os_ in U.items():
            for o in os_: o.hide_render=not(cfg and kk==n[0])
        json.dump(J,open(HERE+'/out/ojos.json','w')); go(n)
    print('FIN'); sys.exit()
if len(sys.argv)<4: pose(); go('completo')
else:
    J={}; ini=int(sys.argv[4]) if len(sys.argv)>4 else 0; paso=int(sys.argv[5]) if len(sys.argv)>5 else 1
    L_=[('g%02d'%i,(-24+3*i,0,0)) for i in range(17)]
    for i in range(12):
        t=(i+1)/12; t=t*t*(3-2*t); L_.append(('s%02d'%i,(-9*t,112*t,0)))
    L_=[L_[8],L_[0],L_[28]]+[l for i,l in enumerate(L_) if i not in(8,0,28)]
    for k,(n,a) in enumerate(L_):
        J[n]=pose(*a)
        if k%paso==ini and not os.path.exists(f'{HERE}/out/{n}.png'): go(n)
    json.dump(J,open(HERE+'/out/ojos.json','w'))
