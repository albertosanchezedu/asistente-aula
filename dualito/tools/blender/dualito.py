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
# ---- campo implicito: cuerpo + pies (+ brazos que abrazan, fundidos con el cuerpo)
h=0.0115; DY=0.86
def smin(a,b,k):
    d=np.clip(k-np.abs(a-b),0,None)/k; return np.minimum(a,b)-d*d*k/4
def tubo(pts,rad,n=70):
    pts=np.array(pts,float); k=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; t=np.linspace(0,k[-1],n); return CubicSpline(k,pts)(t),PchipInterpolator(k,rad)(t)
def malla(nombre,brazos=None,sentado=False):
    fn=f'{HERE}/cache_{nombre}.npz'
    if os.path.exists(fn): d=np.load(fn); return d['V'],d['T']
    X=np.arange(-1.5,1.5,h,np.float32) if brazos else np.arange(-1.12,1.12,h,np.float32); Yv=np.arange(-1.95,1.0,h,np.float32) if brazos or sentado else np.arange(-1.0,1.0,h,np.float32); Zv=np.arange(-0.12,2.88,h,np.float32)
    XX,YY=np.meshgrid(X,Yv,indexing='ij'); R=np.sqrt(XX**2+(YY/DY)**2); F=np.empty((len(X),len(Yv),len(Zv)),np.float32)
    tubos=[tubo([(s*x,y,z) for x,y,z in brazos[0]],brazos[1]) for s in(-1,1)] if brazos else []
    for i,z in enumerate(Zv):
        a=nd.map_coordinates(sd2,[np.full(R.size,(z-z0)/q),(R/q+NR).ravel()],order=1,mode='nearest').reshape(R.shape)*0.93
        a=np.where(R>1.45,np.maximum(a,R-1.05),a)
        if sentado and z<.75:
            b=9.
            for sg in(-1,1):
                for t in np.linspace(0,1,12): b=np.minimum(b,np.sqrt((XX-sg*(.40+.16*t))**2+(YY+.45+.86*t)**2+(z-.335)**2)-(.225+.02*t))
            a=smin(a,b,.07)
        elif not sentado and z<.7:
            b=9.
            for sg in(-1,1):
                zz=np.clip(z,.168,.5); b=np.minimum(b,np.sqrt((XX-sg*(.462-.10*(zz-.168)))**2+((YY+.02)/1.12)**2+(z-zz)**2)-.168)
            a=smin(a,b,.10)
        sv=visor_sd(XX.ravel(),np.full(XX.size,z)).reshape(XX.shape); g=np.clip((0.012-sv)/0.05,0,1); g=g*g*(3-2*g); a=a+np.where((YY<0)&(YY>-1.1),g*0.036,0)
        for C,rr in tubos:
            if z<C[:,2].min()-.45 or z>C[:,2].max()+.45: continue
            b=9.
            for (cx,cy,cz),r in zip(C,rr): b=np.minimum(b,np.sqrt((XX-cx)**2+(YY-cy)**2+(z-cz)**2)-r)
            a=smin(a,b,.09)
        F[:,:,i]=a
    F=nd.gaussian_filter(F,.6); V,T,_,_=marching_cubes(F,0.,spacing=(h,h,h)); V+=[X[0],Yv[0],Zv[0]]; np.savez(fn,V=V,T=T); return V,T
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
    return m,b
CREMA=(241,232,214); crema,_=pbr('crema',CREMA,.62,.28,.25)
cuerpo,b1=pbr('cuerpo',CREMA,.62,.28,.25); nt=cuerpo.node_tree
b2=nt.nodes.new('ShaderNodeBsdfPrincipled'); b2.inputs['Base Color'].default_value=lin((60,56,49)); b2.inputs['Roughness'].default_value=.62; b2.inputs['Specular IOR Level'].default_value=.22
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
V,T=malla('pie'); body=obj('cuerpo',V,T[:,::-1],cuerpo,14); DE_PIE=body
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
area((5.0,-5.6,5.4),318,4.6,(1,.985,.96)); area((-5.5,-5.0,2.8),46,5.5,(1,.96,.92)); area((-2.5,3.6,4.6),40,3.5,(1,.95,.9)); area((0,-1,7.5),45,5,(1,1,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.985,.96,1); w.node_tree.nodes['Background'].inputs[1].default_value=.52
W_PX=1560 # recuadro de la referencia que se renderiza: 1300x1300 px centrado
from bpy_extras.object_utils import world_to_camera_view
bpy.ops.object.camera_add(); cam=bpy.context.object; sc.camera=cam
def camara(elev=5,dist=15,ancho=W_PX/S,zc=float(Z(760))):
    cam.data.type='PERSP'; cam.data.sensor_width=36; cam.data.lens=36*(dist-.4)/ancho; e=math.radians(elev); cam.location=(0,-dist*math.cos(e),zc+dist*math.sin(e)); cam.rotation_euler=(math.pi/2-e,0,0)
camara()
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=SAMP; sc.cycles.use_denoising=True; r.resolution_x=r.resolution_y=RES; r.film_transparent=True; r.use_persistent_data=True; sc.cycles.max_bounces=5; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'
os.makedirs(HERE+'/out',exist_ok=True)
def go(n): r.filepath=f'{HERE}/out/{n}.png'; bpy.ops.render.render(write_still=True)

import json
from mathutils import Matrix
OJ=[(-.2325,2.237),(.2325,2.237)]            # centro de cada ojo
def fondo(x,z):                              # y de la superficie del visor en (x,z)
    ok,l,n,_=body.ray_cast(Vector((x,-3,z)),Vector((0,1,0))); return l.y,n
SUP=[(x,)+fondo(x,z)+(z,) for x,z in OJ]; HB=(.80,.02,1.62)
def ojos():
    """Por ojo: centro en pantalla (%) y hacia donde van 1 unidad «a la derecha» y 1 «arriba» sobre la superficie del visor."""
    bpy.context.view_layer.update(); M=body.matrix_world; o=[]; pr=lambda p:(lambda a:(a.x*100,100-a.y*100))(world_to_camera_view(sc,cam,M@Vector(p)))
    for (x,z),t in zip(OJ,TAN):
        c,r1,r0,u1,u0=[pr(q) for q in t]; o.append([round(v_,3) for v_ in(c[0],c[1],(r1[0]-r0[0])/.12,(r1[1]-r0[1])/.12,(u1[0]-u0[0])/.24,(u1[1]-u0[1])/.24)])
    return o
def _s(x,z): return (x,fondo(x,z)[0]-.004,z)
TAN=[(_s(x,z),_s(x+.06,z),_s(x-.06,z),_s(x,z+.12),_s(x,z-.12)) for x,z in OJ]
def pose(giro=0,alza=0):
    R=Matrix.Rotation(math.radians(giro),4,'Z'); body.matrix_world=R
    for o,sg,a in((AL,-1,0),(AR,1,alza)):
        p=Vector((sg*HB[0],HB[1],HB[2])); o.matrix_world=R@Matrix.Translation(p)@Matrix.Rotation(math.radians(-sg*a),4,'Y')@Matrix.Translation(-p)
def T_(p): return Matrix.Translation(p)
def Rx(a): return Matrix.Rotation(math.radians(a),4,'X')
def Rz(a): return Matrix.Rotation(math.radians(a),4,'Z')
def suave(o,ang=40):
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); m=o.modifiers.new('w','WEIGHTED_NORMAL'); m.keep_sharp=True
def losa(n,w,hh,e,rad,mat,bev=.008,seg=10):          # placa de esquinas redondas en el plano XZ, grosor e en Y
    P=[]
    for cx,cz,a0 in((w/2-rad,hh/2-rad,0),(-w/2+rad,hh/2-rad,90),(-w/2+rad,-hh/2+rad,180),(w/2-rad,-hh/2+rad,270)):
        for k in range(seg+1): a=math.radians(a0+90*k/seg); P.append((cx+rad*math.cos(a),cz+rad*math.sin(a)))
    return extruye(n,P,e,mat,bev)
def extruye(n,P,e,mat,bev=.006):                     # poligono (x,z) extruido en Y
    N_=len(P); V=[(x,-e/2,z) for x,z in P]+[(x,e/2,z) for x,z in P]; F=[tuple(range(N_)),tuple(range(2*N_-1,N_-1,-1))]+[(i,i+N_,(i+1)%N_+N_,(i+1)%N_) for i in range(N_)]
    me=bpy.data.meshes.new(n); me.from_pydata(V,[],F); me.materials.append(mat); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=math.radians(35)
    suave(o); return o
def ruido(m,b,esc,fuerza,c1=None,c2=None,estira=(1,1,1)):  # textura fina: relieve y variacion de tono
    nt=m.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=estira; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=esc; n.inputs['Detail'].default_value=6
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs['Vector']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=fuerza; bu.inputs['Distance'].default_value=.01; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    if c1: r_=nt.nodes.new('ShaderNodeValToRGB'); r_.color_ramp.elements[0].position=.3; r_.color_ramp.elements[1].position=.7; r_.color_ramp.elements[0].color=lin(c1); r_.color_ramp.elements[1].color=lin(c2); nt.links.new(n.outputs[0],r_.inputs[0]); nt.links.new(r_.outputs[0],b.inputs['Base Color'])
def grupo(os_,M):
    for o in os_: o.matrix_world=M@o.matrix_world
    return os_
def pon(o,M): o.matrix_world=M; return o
def caja(W=1.16,D=.86,A=.74):
    car,b=pbr('carton',(205,158,108),.86,.15); ruido(car,b,26,.10,(198,150,101),(211,166,116),(1,1,5))
    cin,_=pbr('cinta',(150,112,78),.42,.35); tin,_=pbr('tinta',(66,44,30),.8,.1); osc,_=pbr('junta',(120,84,54),.9,.1); L_=[]
    c=extruye('caja',[(-W/2,-A/2),(W/2,-A/2),(W/2,A/2),(-W/2,A/2)],D,car,.012); L_.append(c)
    def b_(n,w,d,h_,p,m,bv=.0015): return pon(extruye(n,[(-w/2,-h_/2),(w/2,-h_/2),(w/2,h_/2),(-w/2,h_/2)],d,m,bv),T_(p))
    t=.004; L_+= [b_('junta',.010,D*.985,.003,(0,0,A/2+.001),osc,0),b_('cs',.17,D+2*t,t,(0,0,A/2+t/2),cin),b_('cf',.17,t,.20,(0,-D/2-t/2,A/2-.10),cin),b_('cl',.17,t,.20,(0,D/2+t/2,A/2-.10),cin)]
    x=.24
    for k,wd in enumerate([2,1,1,3,1,2,1,1,2,3,1,1,2]): w_=wd*.0075; L_.append(b_('bar%d'%k,w_,.0014,.13,(x+w_/2,-D/2-.0006,-.20),tin,0)); x+=w_+.0075
    L_.append(b_('bl',.29,.0014,.008,(.385,-D/2-.0006,-.285),tin,0))
    for x in(-.42,-.30): L_+= [b_('fl',.016,.0014,.085,(x,-D/2-.0006,-.235),tin,0),pon(extruye('pt',[(-.036,0),(.036,0),(0,.05)],.0014,tin,0),T_((x,-D/2-.0006,-.195)))]
    L_.append(b_('fb',.20,.0014,.010,(-.36,-D/2-.0006,-.288),tin,0)); return L_
def portatil():
    al,b=pbr('aluminio',(186,170,160),.42,.5); b.inputs['Metallic'].default_value=.35; te,_=pbr('teclas',(58,54,52),.6,.3); L_=[]; W=1.18; D=.80; H=.80
    pa=bpy.data.materials.new('panel'); pa.use_nodes=True; pb=pa.node_tree.nodes['Principled BSDF']; pb.inputs['Emission Color'].default_value=lin((214,228,255)); pb.inputs['Emission Strength'].default_value=1.1
    L_.append(pon(losa('base',W,D,.042,.075,al,.012),Rx(-90)))                                   # base tumbada
    for f in range(4):
        for c in range(11): L_.append(pon(losa('k',.078,.078,.010,.016,te,.003,4),T_((-.47+c*.094,.02+(f*.094)-.24+.10,.024))@Rx(-90)))
    B=T_((0,-D/2+.02,.02))@Rx(17)                                                               # tapa abierta hacia delante
    L_.append(pon(losa('tapa',W,H,.030,.075,al,.011),B@T_((0,0,H/2)))); L_.append(pon(losa('panel',W-.07,H-.07,.004,.04,pa,0),B@T_((0,.0165,H/2))))
    az,_=pbr('m1',(150,186,232),.5); na,_=pbr('m2',(240,168,108),.5)
    for x,m in((-.05,az),(.05,na)): L_.append(pon(losa('logo',.034,.10,.004,.0169,m,.001,8),B@T_((x,-.0155,H/2+.02))))
    return L_
def puesto():                                       # portatil apoyado en una caja grande; Dualito, de pie
    return grupo(caja(1.52,1.0,.76),T_((0,-1.66,.386)))+grupo(portatil(),T_((0,-1.56,.795)))
def libro():
    cu,b=pbr('tapa',(126,106,92),.72,.25); ruido(cu,b,90,.10); pg,b=pbr('papel',(250,246,237),.85,.1); L_=[]; W,H=.70,.90
    nt=pg.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); wv=nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction='Y'; wv.inputs['Scale'].default_value=34; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.004; nt.links.new(tc.outputs['Object'],wv.inputs[0]); nt.links.new(wv.outputs[1],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    ANG=27
    for sg in(-1,1):
        M=T_((sg*.055,0,0))@Rz(sg*ANG)
        L_.append(pon(losa('tapa',W,H,.030,.022,cu,.009),M@T_((sg*W/2,0,0))))
        # bloque de paginas con la curva del lomo (perfil en planta, extruido en alto)
        xs=np.linspace(0,1,30); top=.035+.105*np.sin(np.pi*np.minimum(1,xs/.36)/2)*(1-.42*np.clip((xs-.36)/.64,0,1)**1.4)
        P=[(sg*(x*(W-.045)),t) for x,t in zip(xs,top)]+[(sg*(W-.045),.017),(0,.017)]
        o=extruye('pags',P,H-.055,pg,.003); L_.append(pon(o,M@Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))))
    a=np.linspace(-90,90,13); P=[(.075*math.sin(math.radians(k)),-.020-.040*math.cos(math.radians(k))) for k in a]+[(.075,.012),(-.075,.012)]
    L_.append(pon(extruye('lomo',P,H,cu,.006),Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1))))); return L_
def corazon():
    n=110; g=np.linspace(-1.35,1.35,n); x,y,z=np.meshgrid(g,g,g,indexing='ij'); f=(x*x+2.6*y*y+z*z-1)**3-x*x*z**3-.12*y*y*z**3; f=np.sign(f)*np.abs(f)**(1/3)
    V,T,_,_=marching_cubes(nd.gaussian_filter(f,1.6),-.02,spacing=(g[1]-g[0],)*3); V=(V-1.35)*.36; m,_=pbr('corazon',(222,84,80),.5,.35,.15); return [obj('corazon',V,T[:,::-1],m,6)]
# codo y mano de cada postura (se reflejan a los dos lados); radios de hombro a mano
POS={'c':dict(br=([(.64,.08,1.50),(.92,-.30,1.29),(.93,-.80,1.08),(.72,-1.20,1.00)],[.12,.165,.182,.168]),ob=caja,M=T_((0,-1.40,1.02)),giro=-36,sent=False),
     'p':dict(br=([(.64,.08,1.48),(.92,-.30,1.25),(.92,-.78,1.03),(.46,-1.20,.93)],[.12,.165,.182,.160]),ob=puesto,M=T_((0,0,0)),giro=-27,sent=False),
     'l':dict(br=([(.64,.08,1.50),(.92,-.28,1.27),(.95,-.78,1.05),(.75,-1.24,1.00)],[.12,.160,.172,.158]),ob=libro,M=T_((0,-1.50,1.17))@Rx(20),giro=0,sent=False),
     'h':dict(br=([(.64,.08,1.50),(.92,-.28,1.28),(.92,-.76,1.09),(.50,-1.10,1.10)],[.12,.160,.175,.160]),ob=corazon,M=T_((0,-1.20,1.16)),giro=0,sent=False)}
def escena(k):
    global body
    d=POS[k]; V,T=malla(k,d['br'],d['sent']); body=obj('c_'+k,V,T[:,::-1],cuerpo,14); baja=-.11 if d['sent'] else 0; R=Rz(d['giro']); body.matrix_world=R@T_((0,0,baja)); bpy.context.view_layer.update()
    O=grupo(d['ob'](),R@d['M']); DE_PIE.hide_render=AL.hide_render=AR.hide_render=True; camara(9 if k!='l' else 13); return O
if __name__=='__main__':
    modo=sys.argv[3] if len(sys.argv)>3 else 'prueba'; fj=HERE+'/out/ojos.json'; J=json.load(open(fj)) if os.path.exists(fj) else {}
    def saca(n): J[n]=ojos(); json.dump(J,open(fj,'w')); go(n)
    if modo in POS: escena(modo); saca(modo)
    elif modo=='giros':
        for i in(4,0,8,2,6,1,3,5,7): pose(-12+3*i); saca('g%d'%i)
        for i in(5,2,4,0,1,3): pose(-9*(i+1)/6,112*(i+1)/6); saca('s%d'%i)
    else: pose(); saca('g4')
    print('FIN')
