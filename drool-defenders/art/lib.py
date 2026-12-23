# Booger Patrol: sample of the mouth board. Run: python3 scene.py out.png width samples [camera]
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler, Quaternion

random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection; D = bpy.data
def link(o, parent=None):
    col.objects.link(o)
    if parent: o.parent = parent
    return o
def hexc(h): h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (1,)
def mat(name, color, rough=.35, sss=0, sssc=(1, .3, .2), coat=0, emit=0, bump=None, trans=0, scale=.25, extra=None):
    m = D.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; p = n['Principled BSDF']
    p.inputs['Base Color'].default_value = hexc(color); p.inputs['Roughness'].default_value = rough
    p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = sssc; p.inputs['Subsurface Scale'].default_value = scale
    p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .08; p.inputs['Transmission Weight'].default_value = trans
    if emit: p.inputs['Emission Color'].default_value = hexc(color); p.inputs['Emission Strength'].default_value = emit
    if bump:
        kind, sz, st = bump; t = n.new('ShaderNodeTexVoronoi' if kind == 'v' else 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sz
        g = n.new('ShaderNodeTexCoord'); l.new(g.outputs['Object'], t.inputs['Vector']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = .06; b.invert = kind == 'v'
        l.new(t.outputs['Distance' if kind == 'v' else 'Fac'], b.inputs['Height']); l.new(b.outputs[0], p.inputs['Normal'])
    if extra: extra(m, n, l, p)
    return m
M = dict(
  enamel=mat('enamel', '#fffaf0', .16, .35, (.9, .7, .45), .6), gum=mat('gum', '#f0637c', .28, .3, coat=.5, bump=('n', 5, .25)), lip=mat('lip', '#d8364f', .3, .25, coat=.6, bump=('n', 3, .3)),
  tongue=mat('tongue', '#ff93a4', .38, .35, coat=.25, bump=('v', 9, .55)), throat=mat('throat', '#8a2a5e', .4, .2, coat=.4, bump=('n', 2, .5)), dark=mat('dark', '#4a0d20', .5), red=mat('mouthin', '#9c1f3a', .35, coat=.4),
  white=mat('eyew', '#ffffff', .08, coat=1), black=mat('pupil', '#120a18', .06, coat=1), spec=mat('spec', '#ffffff', emit=3),
  blue=mat('irisb', '#2f8df0', .15, coat=1), green=mat('irisg', '#7ad12a', .15, coat=1), brown=mat('irisbr', '#7a4a20', .15, coat=1),
  bug=mat('bug', '#a23be0', .22, .35, (.8, .3, .9), .7), bug2=mat('bug2', '#e0409a', .22, .35, (.9, .3, .5), .7), bugd=mat('bugd', '#6a1fa8', .3, coat=.5),
  plaque=mat('plaque', '#d9cf3a', .2, .5, (.7, .7, .2), .9, bump=('n', 6, .5)), brow=mat('brow', '#3b2340', .5), aqua=mat('aqua', '#18c3c9', .2, coat=.8), brist=mat('brist', '#f4fbff', .5), bristb=mat('bristb', '#3f9bff', .5),
  steel=mat('steel', '#dfe6ee', .18), bib=mat('bib', '#3fa7ff', .75), bibr=mat('bibr', '#ffffff', .7), sugar=mat('sugar', '#ffffff', .45, .4, (.6, .6, .6), bump=('n', 40, .5)),
  c1=mat('c1', '#ff3b5c', .1, .3, coat=1), c2=mat('c2', '#ffb400', .1, .3, (1, .6, .1), 1), c3=mat('c3', '#35c94a', .1, .3, (.3, .9, .3), 1), c4=mat('c4', '#2f9dff', .1, .3, (.2, .5, 1), 1), foam=mat('foam', '#ffffff', .1, .3, (.6, .8, 1), 1), stick=mat('stick', '#fff3df', .6), pink=mat('pink', '#ff9fb0', .5, .3))
M['steel'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1
def cell_look(m, n, l, p): # a neutrophil really has a nucleus made of several linked lobes, so it shows faintly inside
    g = n.new('ShaderNodeTexCoord'); best = None
    for c, r in (((-.62, -.62, 2.08), .42), ((0, -.6, 2.3), .36), ((.62, -.62, 2.08), .42)):
        d = n.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = c; l.new(g.outputs['Object'], d.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'DIVIDE'; q.inputs[1].default_value = r; l.new(d.outputs['Value'], q.inputs[0])
        if best: k = n.new('ShaderNodeMath'); k.operation = 'SMOOTH_MIN'; k.inputs[2].default_value = .35; l.new(best, k.inputs[0]); l.new(q.outputs[0], k.inputs[1]); best = k.outputs[0]
        else: best = q.outputs[0]
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .75; r.color_ramp.elements[0].color = hexc('#a58af0'); r.color_ramp.elements[1].position = 1.25; r.color_ramp.elements[1].color = hexc('#eaf3ff'); l.new(best, r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
M['cell'] = mat('cell', '#eaf3ff', .25, .6, (.5, .6, 1), .5, scale=.4, extra=cell_look)
# ---------------------------------------------------------------- building blocks
def smooth(o): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def ball(c, r, m=None, parent=None, rot=(0, 0, 0), seg=32):
    me = D.meshes.new('ball'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=1); b.to_mesh(me); b.free()
    o = link(D.objects.new('ball', me), parent); o.location = c; o.scale = r if hasattr(r, '__len__') else (r,) * 3; o.rotation_euler = rot
    if m: me.materials.append(M[m])
    return smooth(o)
def rbox(c, s, bev, m, parent=None, rot=(0, 0, 0)):
    me = D.meshes.new('box'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=s, verts=b.verts); bmesh.ops.bevel(b, geom=b.edges[:], offset=bev, segments=5, profile=.5, affect='EDGES'); b.to_mesh(me); b.free()
    o = link(D.objects.new('box', me), parent); o.location = c; o.rotation_euler = rot; me.materials.append(M[m]); return smooth(o)
def clay(balls, m, voxel=.06, it=10, parent=None): # many balls melted into one soft shape
    b = bmesh.new()
    for c, r in balls:
        r = r if hasattr(r, '__len__') else (r,) * 3
        bmesh.ops.create_icosphere(b, subdivisions=4, radius=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)))
    me = D.meshes.new('clay'); b.to_mesh(me); b.free(); o = link(D.objects.new('clay', me), parent); me.materials.append(M[m])
    a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = voxel; a.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = it; return o
def tube(pts, r, m, parent=None, radii=None, cyclic=False):
    cu = D.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.resolution_u = 16; cu.use_fill_caps = True; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for i, (q, p) in enumerate(zip(s.bezier_points, pts)): q.co = p; q.handle_left_type = q.handle_right_type = 'AUTO'; q.radius = radii[i] if radii else 1
    cu.materials.append(M[m]); return link(D.objects.new('tube', cu), parent)
def rig(loc, turn=0, tilt=0, s=1, lean=0):
    e = link(D.objects.new('rig', None)); e.location = loc; e.scale = (s,) * 3; e.rotation_euler = (math.radians(tilt), math.radians(lean), math.radians(turn)); return e
def eye(c, r, iris, parent, look=(0, 0), lid=None, lidm=None, pupil=.5, rolled=0):
    e = link(D.objects.new('eye', None), parent); e.location = c; ball((0, 0, 0), r, 'white', e); g = link(D.objects.new('gaze', None), e); g.rotation_euler = (look[1], 0, look[0])
    ball((0, -r * .56, 0), (r * .66, r * .5, r * .66), iris, g); ball((0, -r * .72, 0), (r * .66 * pupil * 1.35, r * .42, r * .66 * pupil * 1.35), 'black', g); ball((-r * .24, -r * 1.02, r * .3), r * .15, 'spec', g); ball((r * .18, -r * 1.08, -r * .16), r * .07, 'spec', g)
    if lid is not None: # eyelid: a slice of a slightly bigger ball
        me = D.meshes.new('lid'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=r * 1.09); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < -.001], context='VERTS'); b.to_mesh(me); b.free()
        o = link(D.objects.new('lid', me), e); me.materials.append(M[lidm]); so = o.modifiers.new('t', 'SOLIDIFY'); so.thickness = r * .12; o.rotation_euler = (lid, rolled, 0); smooth(o)
def carve(body, c, s, rot=(0, 0, 0)):
    k = ball(c, s, 'red', body.parent, rot, 48); k.hide_render = True; k.hide_viewport = False; k.display_type = 'WIRE'
    b = body.modifiers.new('mouth', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'
