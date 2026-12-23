# The mouth board, 1 unit = 100 px. python3 board.py out.png width samples
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib.py')).read())
out, W, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); EL = math.radians(54); SY = math.sin(EL)
def fy(py): return (360 - py) / 100 / SY
def floor_look(m, n, l, p):
    g = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = .7; l.new(g.outputs['Object'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[0].color = hexc('#f07f92'); r.color_ramp.elements[1].position = .68; r.color_ramp.elements[1].color = hexc('#ffa3ae'); l.new(t.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
M['floor'] = mat('floor', '#f58a98', .42, .25, coat=.12, bump=('v', 3.2, .22), extra=floor_look)
def rot_look(m, n, l, p):
    g = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.5; t.inputs['Detail'].default_value = 3; l.new(g.outputs['Object'], t.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .38; e[0].color = hexc('#4b2c14'); e[1].position = .62; e[1].color = hexc('#f0dfae'); q = e.new(.5); q.color = hexc('#c79a4a'); l.new(t.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
M['rot'] = mat('rot', '#e8d6a0', .3, .2, coat=.4, bump=('n', 3, .3), extra=rot_look)
rbox((0, 0, -.5), (18, 14, 1), .1, 'floor')
random.seed(2)
# left: a plump gum ridge for the good teeth to stand behind
clay([((-6.55 + .12 * math.sin(i), fy(-60 + i * 62), -.05), (.72, .55, .5)) for i in range(15)], 'gum', .07, 14)
# top: gum rim and the dark throat behind the buttons
clay([((-7 + i * .62, fy(42) + .1 * math.sin(i * 1.7), -.02), (.6, .36, .42)) for i in range(24)], 'gum', .07, 14); rbox((0, fy(0) + 1.4, .1), (18, 3.0, .5), .1, 'throat')
# right: rotten teeth and slime
def crown(p, s, turn, m): r = rig(p, turn, 0, s); clay([((0, 0, .5), (.62, .55, .62))] + [((a * .3, b * .27, .85), (.33, .3, .42)) for a in (-1, 1) for b in (-1, 1)], m, .05, 7, r); return r
clay([((6.62 + .1 * math.sin(i * 2), fy(-60 + i * 62), -.08), (.62, .55, .5)) for i in range(15)], 'throat', .07, 12)
for i, y in enumerate((120, 262, 392, 520, 655)):
    r = crown((6.25 + .12 * (i % 2), fy(y + 30), .1), .82, 20 * math.sin(i * 3), 'rot'); clay([((random.uniform(-.45, .45), random.uniform(-.55, .1), random.uniform(.35, 1.1)), random.uniform(.12, .24)) for _ in range(6)], 'plaque', .04, 4, r)
for x, y, s in ((5.35, 175, 1), (5.0, 300, .7), (5.5, 330, 1.1), (5.25, 470, .8), (5.6, 575, 1.1), (4.85, 640, .7), (4.5, 210, .45), (4.4, 520, .4)):
    clay([((x + random.uniform(-.35, .35) * s, fy(y) + random.uniform(-.2, .2) * s, .0), (random.uniform(.18, .34) * s, random.uniform(.15, .26) * s, .07)) for _ in range(6)], 'plaque', .03, 4)
for x, y in ((5.65, 200), (5.15, 395), (5.45, 640)): rbox((x, fy(y), .13), (.24,) * 3, .04, 'sugar', rot=(.1, .2, random.random()))
def lamp(loc, at, size, power, color):
    d = D.lights.new('l', 'AREA'); d.shape = 'DISK'; d.size = size; d.energy = power; d.color = color; o = link(D.objects.new('l', d)); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
lamp((-6, -6, 11), (-1, 0, 0), 6, 1500, (1, .96, .9)); lamp((8, 2, 8), (3, 0, 0), 5, 420, (.95, .85, .6))
w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .75, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
cd = D.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = 12.8; c = link(D.objects.new('c', cd)); c.location = (0, -20 * math.cos(EL), 20 * SY); c.rotation_euler = (-Vector(c.location)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
R = sc.render; R.engine = 'CYCLES'; R.resolution_x = W; R.resolution_y = W * 9 // 16; R.filepath = out; R.image_settings.file_format = 'PNG'
cy = sc.cycles; cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 4; cy.caustics_reflective = cy.caustics_refractive = False; sc.view_settings.view_transform = 'Khronos PBR Neutral'
bpy.ops.render.render(write_still=True)
