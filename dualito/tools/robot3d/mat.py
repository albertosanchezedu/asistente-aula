import sys,math
A='/home/claude/b3d/'; sys.argv=['x','512','64']; s=open(A+'dualito.py').read(); g={'__file__':A+'dualito.py','__name__':'x'}; exec(compile(s,'d','exec'),g)
bpy=g['bpy']; sc=g['sc']
for o in sc.objects:
    if o.type=='MESH' and o.name[:5]!='Plane' or o is g['suelo']: o.hide_render=True
bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=1,location=(0,0,1.35)); e=bpy.context.object; e.data.polygons.foreach_set('use_smooth',[True]*len(e.data.polygons)); e.data.materials.append(g['crema'])
c=g['cam']; c.data.type='ORTHO'; c.data.ortho_scale=2; c.location=(0,-10,1.35); c.rotation_euler=(math.pi/2,0,0)
sc.render.filepath=A+'r3/goma.png'; bpy.ops.render.render(write_still=True)
