import bpy,sys,math
from pathlib import Path
from mathutils import Vector
src,tmp,x,depth,yaw,lens=sys.argv[sys.argv.index('--')+1:]
x,depth,yaw,lens=map(float,(x,depth,yaw,lens))
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=2
s.cycles.use_denoising=False
s.render.resolution_percentage=100
s.render.resolution_x=540
s.render.resolution_y=960
s.view_settings.view_transform='Standard'
def material(name,color):
    m=b.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    emit=nodes.new('ShaderNodeEmission')
    emit.inputs[0].default_value=color
    m.node_tree.links.new(emit.outputs[0],nodes.get('Material Output').inputs[0])
    return m,emit
b.ops.object.camera_add(location=(0,-depth,1.35))
cam=b.context.object
s.camera=cam
cam.data.lens=lens
cam.data.sensor_fit='VERTICAL'
cam.data.sensor_height=36
cam.rotation_euler=(Vector((0,0,.92))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.rotation_euler.z+=math.radians(yaw)
b.ops.mesh.primitive_plane_add(size=2)
plane=b.context.object
plane.name='Location background'
plane.parent=cam
plane.location=(0,0,-18)
m,e=material('Photo',(1,1,1,1))
tex=m.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=b.data.images.load(src)
tex.image.pack()
m.node_tree.links.new(tex.outputs['Color'],e.inputs[0])
plane.data.materials.append(m)
ratio=tex.image.size[0]/tex.image.size[1]
height=18*36/lens*max(1,.5625/ratio)*1.01
plane.scale=(height*ratio/2,height/2,1)
b.ops.object.empty_add(location=(x*.25,0,0))
rig=b.context.object
rig.name='Character position'
mat,_=material('Preview silhouette',(.045,.65,.42,1))
def part(a,z,w,h):
    b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10)
    obj=b.context.object
    obj.parent=rig
    obj.location=(a,0,z)
    obj.scale=(w,w,h)
    obj.data.materials.append(mat)
part(0,1.6,.12,.15)
part(0,1.13,.205,.39)
for side in (-1,1):
    part(.105*side,.46,.093,.46)
    part(.225*side,1.08,.068,.36)
s.render.filepath=str(Path(tmp)/'preview.png')
b.ops.render.render(write_still=True)
s.render.filepath='//preview.png'
b.ops.wm.save_as_mainfile(filepath=str(Path(tmp)/'stage.blend'))
