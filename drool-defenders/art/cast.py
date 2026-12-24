# Drool Defenders cast. python3 cast.py <character> [frame numbers]  -> raw/<character>_<n>.png
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib.py')).read())
WHO = sys.argv[1]; ONLY = [int(x) for x in sys.argv[2:]]; OUT = '/home/claude/dd/raw'
sin, cos, pi = math.sin, math.cos, math.pi
def cand(name, c, sss=.45): M[name] = mat(name, c, .1, sss, (1, .5, .4), 1, scale=.3)
cand('gred', '#ff2b45'); cand('toff', '#d98324'); cand('toffd', '#a65812'); cand('rr', '#ff3044'); cand('rg', '#3ddb3d'); cand('ry', '#ffd21c'); cand('mint', '#8ff0c4'); cand('mintd', '#4fcf9a'); cand('droolp', '#ff9ec4'); cand('apple', '#f0202f'); cand('leaf', '#4fc23a'); cand('lemon', '#ffe11f')
M['slimeg'] = mat('slimeg', '#7fc832', .2, .4, (.4, .9, .2), .8); M['slimed'] = mat('slimed', '#c5e63a', .12, .5, (.6, .9, .2), 1); M['skin'] = mat('skin', '#ffc9a3', .45, .3); M['hair'] = mat('hair', '#ff8ac6', .4, coat=.3); M['dress'] = mat('dress', '#7b4be0', .55); M['boot'] = mat('boot', '#3a2a55', .3, coat=.6); M['gold'] = mat('gold', '#ffc63a', .2); M['gold'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .9
M['chrome'] = mat('chrome', '#cdd6ea', .12); M['chrome'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1
M['uv'] = mat('uv', '#a044ff', .1, coat=1, emit=1.5); M['uvbody'] = mat('uvbody', '#5a33c8', .2, coat=1); M['glass'] = mat('glass', '#14101f', .04, coat=1); M['water'] = mat('water', '#4cc4ff', .05, .3, (.2, .5, 1), 1); M['white2'] = mat('white2', '#f4fbff', .18, .15, coat=1); M['bag'] = mat('bag', '#d58fb0', .6); M['mug'] = mat('mug', '#fff7e8', .2, coat=1); M['coffee'] = mat('coffee', '#4a2512', .2, coat=1); M['wing'] = mat('wing', '#c9f1ff', .1, coat=1, emit=.25); M['shine'] = mat('shine', '#ffffff', .05, .1, (.6, .8, 1), 1); M['rim'] = mat('rim', '#6cc7ff', .12, coat=1); M['dull'] = mat('dull', '#e6e6dc', .5, .1); M['crack'] = mat('crack', '#5b6480', .8); M['glove'] = mat('glove', '#59b8ff', .4, .1, coat=.3); M['lump'] = mat('lump', '#ffffff', .4, .5, (.7, .7, .7), bump=('n', 30, .6))
def stripes(name, colors, scale, distort=0, direction='DIAGONAL'):
    def f(m, n, l, p):
        g = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.bands_direction = direction; w.wave_profile = 'SAW'; w.inputs['Scale'].default_value = scale; w.inputs['Distortion'].default_value = distort; w.inputs['Detail'].default_value = 0; l.new(g.outputs['Object'], w.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
        while len(e) < len(colors): e.new(.5)
        for i, c in enumerate(colors): e[i].position = i / len(colors); e[i].color = hexc(c)
        l.new(w.outputs['Color'], r.inputs[0]); l.new(r.outputs[0], p.inputs['Base Color'])
    M[name] = mat(name, '#ffffff', .1, .2, (.6, .3, .3), 1, extra=f)
stripes('cane', ['#ffffff', '#e8152f'], .55); stripes('ballc', ['#ff4f9a', '#ffd23a', '#37c8ff', '#ffffff'], .42, 2.5)
for i, cs in enumerate((['#ff3b4e', '#ff8a8f'], ['#2f7bff', '#8fd0ff'], ['#35c94a', '#b6f27a'], ['#ffc21a', '#fff08a'], ['#ffffff', '#ffd9ec'])): stripes('jaw%d' % i, cs, .34, 3.2)

class Ch: pass
def eye2(c, r, iris, parent, lidm, pupil=.55, rolled=0, lid=-.85):
    e = link(D.objects.new('eye', None), parent); e.location = c; ball((0, 0, 0), r, 'white', e); g = link(D.objects.new('gaze', None), e)
    ball((0, -r * .56, 0), (r * .66, r * .5, r * .66), iris, g); ball((0, -r * .72, 0), (r * .66 * pupil * 1.35, r * .42, r * .66 * pupil * 1.35), 'black', g); ball((-r * .24, -r * 1.02, r * .3), r * .15, 'spec', g); ball((r * .18, -r * 1.08, -r * .16), r * .07, 'spec', g)
    me = D.meshes.new('lid'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=r * 1.1); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < -.001], context='VERTS'); b.to_mesh(me); b.free()
    o = link(D.objects.new('lid', me), e); me.materials.append(M[lidm]); so = o.modifiers.new('t', 'SOLIDIFY'); so.thickness = r * .12; o.rotation_euler = (lid, rolled, 0); smooth(o)
    e['r'] = r; return dict(g=g, lid=o, roll=rolled, base=lid)
def start(turn, tilt=-10, s=1):
    c = Ch(); c.root = rig((0, 0, 0), turn, tilt, s); c.B = link(D.objects.new('B', None), c.root); c.eyes = []; c.arms = {}; c.feet = []; c.mouth = None; c.body = None; return c
def eyes(c, z, y, gap, r, iris, lidm, r2=None, z2=None, **k):
    c.eyes = [eye2((-gap, y, z), r, iris, c.B, lidm, rolled=k.pop('roll', 0), **k), eye2((gap, y, z2 or z), r2 or r, iris, c.B, lidm, rolled=-k.get('rolled', 0), **{a: b for a, b in k.items() if a != 'rolled'})]
def carve2(c, body, loc, s, rot=(0, 0, 0)):
    k = ball(loc, s, 'red', c.B, rot, 40); k.hide_render = True; b = body.modifiers.new('mouth', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; c.mouth = k; c.ms = Vector(s)
def arm(c, name, at, side, m, r=.12, hand=.21, ln=1, hm=None):
    e = link(D.objects.new('arm', None), c.B); e.location = at; tube([(0, 0, 0), (side * .34 * ln, -.08, -.2 * ln), (side * .5 * ln, -.3 * ln, -.02)], r, m, e); ball((side * .52 * ln, -.36 * ln, .02), hand, hm or m, e); c.arms[name] = e; e['s'] = side; return e
def foot(c, x, m, r=(.24, .34, .15), y=0):
    e = link(D.objects.new('foot', None), c.root); e.location = (x, y, r[2]); ball((0, -.06, 0), r, m, e); e['x'] = x; e['y'] = y; e['z'] = r[2]; c.feet.append(e); return e
def brows(c, z, y, gap, w, m='brow', angry=.12, th=.07):
    e = link(D.objects.new('brow', None), c.B); e.location = (0, 0, 0); c.brow = e
    for s in (-1, 1): tube([(s * (gap - w), y, z - angry), (s * gap, y - .05, z + abs(angry) * .3 + .03), (s * (gap + w), y + .06, z + angry)], th, m, e)
def blushes(c, x, y, z, r=.15, m='pink'):
    for s in (-1, 1): ball((s * x, y, z), (r, r * .5, r * .65), m, c.B)
def P(c, sq=0, lean=0, lid=None, mouth=1, mw=1, look=(0, 0), arms={}, walk=None, z=0, brow=0, yaw=0):
    c.B.scale = (1 + sq * .6, 1 + sq * .6, 1 - sq); c.B.rotation_euler = (0, math.radians(lean), math.radians(yaw)); c.B.location = (0, 0, z)
    for e in c.eyes: e['g'].rotation_euler = (look[1], 0, look[0]); e['lid'].rotation_euler = ((e['base'] if lid is None else lid), 0 if lid and lid > .8 else e['roll'], 0); [setattr(o, 'hide_render', bool(lid and lid > .6)) for o in e['g'].children]
    if c.mouth: c.mouth.scale = (c.ms.x * mw, c.ms.y, c.ms.z * mouth)
    for n, e in c.arms.items(): e.rotation_euler = [math.radians(a) for a in arms.get(n, (0, 0, 0))]
    if getattr(c, 'brow', None): c.brow.location.z = brow
    for i, f in enumerate(c.feet): a = 0 if walk is None else walk * 2 * pi + i * pi; f.location = (f['x'], f['y'] + (0 if walk is None else -sin(a) * .26), f['z'] + (0 if walk is None else max(0, cos(a)) * .2))
def walkers(c, n=6, swing=26, base={}):
    def f(i):
        a = i / n; s = sin(a * 2 * pi)
        def g(): P(c, sq=-.03 * cos(a * 4 * pi), lean=s * 5, walk=a, z=abs(s) * .06, mouth=.55 + .25 * abs(s), arms={k: tuple(b + (s * swing * e['s'] if j == 0 else 0) for j, b in enumerate(base.get(k, (0, 0, 0)))) for k, e in c.arms.items()})
        return g
    return [f(i) for i in range(n)]
def idles(c, base={}, **k):
    def f(i):
        s = sin(i / 4 * 2 * pi); q = cos(i / 4 * 2 * pi)
        return lambda: P(c, sq=.03 * s, lean=q * 2, arms={n: tuple(b + (s * 6 * e['s'] if j == 1 else 0) for j, b in enumerate(base.get(n, (0, 0, 0)))) for n, e in c.arms.items()}, **k)
    return [f(i) for i in range(4)]
A = {}
def molar():
    c = start(26, -8); b = clay([((0, 0, 1.35), (1.0, .78, .95)), ((-.5, 0, 1.95), (.52, .62, .5)), ((.5, 0, 1.95), (.52, .62, .5)), ((-.5, .05, .55), (.4, .46, .6)), ((.5, .05, .55), (.4, .46, .6)), ((0, 0, .95), (.92, .74, .5))], 'enamel', .05, 8, c.B)
    carve2(c, b, (0, -.8, .98), (.42, .42, .28)); ball((.02, -.6, .84), (.24, .16, .11), 'pink', c.B); eyes(c, 1.56, -.66, .34, .32, 'blue', 'enamel'); brows(c, 2.03, -.98, .37, .27, angry=-.1); blushes(c, .74, -.6, 1.12)
    arm(c, 'L', (-.86, -.05, 1.15), -1, 'enamel'); arm(c, 'R', (.86, -.05, 1.15), 1, 'enamel')
    me = D.meshes.new('cape'); q = bmesh.new(); bmesh.ops.create_grid(q, x_segments=16, y_segments=16, size=1)
    for v in q.verts: x, y = v.co.x, v.co.y; t = (1 - y) / 2; v.co = Vector((x * (.75 + t * .4) - t * .12, .55 + t * .6 + sin(x * 7) * .1 * t, 1.75 - t * 1.4))
    q.to_mesh(me); q.free(); o = link(D.objects.new('cape', me), c.B); me.materials.append(M['c1']); o.modifiers.new('t', 'SOLIDIFY').thickness = .05; o.modifiers.new('s', 'SUBSURF').render_levels = 2; smooth(o); tube([(-.85, -.25, 1.72), (0, .5, 1.8), (.85, -.25, 1.72)], .08, 'c1', c.B)
    h = {'L': (0, 0, 0), 'R': (0, 0, 0)}
    return idles(c, h, mouth=.75) + [lambda: P(c, lid=1.5, mouth=.75), lambda: P(c, sq=-.1, lean=-7, lid=-.4, mouth=.3, mw=.5, arms={'L': (0, -25, 0), 'R': (0, 25, 0)}), lambda: P(c, sq=.07, lean=8, mouth=1.35, mw=.7, brow=.08, arms={'L': (0, 20, 0), 'R': (0, -20, 0)}), lambda: P(c, sq=.03, lean=3, mouth=1), lambda: P(c, sq=.12, lid=-1.3, mouth=1.4, look=(.5, 0), brow=.15, arms={'L': (0, 60, 0), 'R': (0, -60, 0)})]
def gland():
    c = start(12, -10); b = clay([((0, 0, .82), (1.02, .92, .8)), ((0, 0, 1.35), (.72, .66, .66)), ((0, 0, 1.85), (.4, .38, .45)), ((.06, 0, 2.2), (.2, .2, .26)), ((-.62, 0, .5), (.5, .55, .42)), ((.62, 0, .5), (.5, .55, .42))], 'droolp', .05, 8, c.B)
    carve2(c, b, (0, -.88, .72), (.46, .42, .27)); ball((0, -.72, .55), (.33, .32, .13), 'c1', c.B); ball((.1, -.98, .47), (.22, .2, .09), 'c1', c.B); eyes(c, 1.3, -.6, .33, .33, 'brown', 'droolp', lid=-.35, pupil=.7); blushes(c, .74, -.62, .95, .17, 'c1')
    c.dr = clay([((.13, -1.12, .28), (.13, .12, .16)), ((.13, -1.12, .42), (.08, .08, .16)), ((.13, -1.1, .15), (.15, .14, .14))], 'water', .025, 3, c.B); arm(c, 'L', (-.85, -.15, .75), -1, 'droolp', .13, .22, .8); arm(c, 'R', (.85, -.15, .75), 1, 'droolp', .13, .22, .8)
    def d(s, *a, **k): return lambda: (setattr(c.dr, 'scale', (1, 1, s)), P(c, *a, **k))
    f = idles(c, mouth=.9); return [(lambda i, q: lambda: (setattr(c.dr, 'scale', (1, 1, .7 + i * .13)), q()))(i, q) for i, q in enumerate(f)] + [d(.8, lid=1.5, mouth=.9), d(1.3, sq=.14, lid=.9, mouth=.6), d(.3, sq=-.16, lid=-1.2, mouth=1.3, arms={'L': (0, 60, 0), 'R': (0, -60, 0)}), d(.6, sq=.12, lid=-1.3, mouth=1.4, look=(.4, 0))]
def shield():
    c = start(24, -6); pts = [(0, 2.5), (.5, 2.36), (1.02, 2.4), (1.12, 1.6), (.98, .95), (.62, .42), (0, .02)]
    def plate(k, y0, y1, m, bow=.3):
        out = [(x * k, 1.3 + (z - 1.3) * k) for x, z in pts] + [(-x * k, 1.3 + (z - 1.3) * k) for x, z in pts[-2:0:-1]]; me = D.meshes.new('pl'); q = bmesh.new(); vs = [q.verts.new((x, y0, z)) for x, z in out]; f = q.faces.new(vs); r = bmesh.ops.extrude_face_region(q, geom=[f]); bmesh.ops.translate(q, vec=(0, y1 - y0, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(me); q.free()
        o = link(D.objects.new('pl', me), c.B); me.materials.append(M[m]); a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = .045; a.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 14; return o
    plate(1.06, -.05, .3, 'rim'); front = plate(.94, -.3, .1, 'shine'); ball((0, -.2, 1.35), (.78, .28, .92), 'shine', c.B); body = front
    eyes(c, 1.62, -.4, .33, .29, 'blue', 'shine', lid=-.25); tube([(-.34, -.5, .98), (-.02, -.56, .9), (.4, -.48, 1.12)], .055, 'brow', c.B); brows(c, 2.08, -.56, .35, .24, angry=.05); foot(c, -.36, 'rim', (.28, .34, .16), .1); foot(c, .36, 'rim', (.28, .34, .16), .1)
    s1 = [tube([(.62, -.44, 2.1), (.42, -.5, 1.98), (.55, -.5, 1.86), (.36, -.52, 1.78)], .03, 'crack', c.B), tube([(-.75, -.42, 1.1), (-.55, -.48, 1.0), (-.6, -.46, .85)], .03, 'crack', c.B)]
    s2 = [tube([(-.1, -.5, 2.22), (.02, -.55, 2.05), (-.1, -.56, 1.9), (.03, -.58, 1.74), (-.05, -.58, 1.5)], .035, 'crack', c.B), tube([(.7, -.44, 1.35), (.5, -.52, 1.25), (.55, -.52, 1.05), (.3, -.52, .72)], .035, 'crack', c.B), tube([(-.3, -.5, .62), (-.12, -.5, .74), (-.2, -.5, .9)], .03, 'crack', c.B)]
    bites = []
    for q in ((-1.05, -.1, 2.2), (1.1, -.1, 1.2)): k = ball(q, .42, 'crack', c.B); k.hide_render = True; bites.append(k)
    mods = []
    for o in c.B.children:
        if o.name.startswith('pl'):
            for k in bites: m = o.modifiers.new('bite', 'BOOLEAN'); m.object = k; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; mods.append(m)
    def f(st, **k):
        def g():
            for o in s1: o.hide_render = st < 1
            for o in s2: o.hide_render = st < 2
            for m in mods: m.show_viewport = m.show_render = st >= 2
            for o in c.B.children:
                if o.name.startswith('pl') and o.data.materials[0].name in ('shine', 'dull'): o.data.materials[0] = M['dull' if st else 'shine']
            P(c, **k)
        return g
    return [f(0), f(0, sq=.03, look=(.3, 0)), f(0, lid=1.5), f(1, lid=-.8), f(1, lid=1.5), f(2, lid=-1.2, look=(.3, 0)), f(2, lid=1.5)]
def ray():
    c = start(28, -8); clay([((0, 0, .78), (.62, .56, .5)), ((0, 0, 1.15), (.6, .55, .45))], 'uvbody', .05, 6, c.B); rbox((0, 0, 1.34), (1.3, 1.16, .2), .09, 'chrome', c.B); hd = clay([((0, 0, 1.75), (.62, .58, .5)), ((0, 0, 2.05), (.58, .54, .42))], 'uv', .05, 6, c.B); rbox((0, 0, 2.5), (.86, .8, .2), .09, 'chrome', c.B); ball((0, 0, 2.64), (.3, .28, .14), 'uvbody', c.B)
    for a in range(8): t = a / 8 * 2 * pi; tube([(cos(t) * .66, sin(t) * .62, 1.4), (cos(t) * .74, sin(t) * .7, 1.95), (cos(t) * .6, sin(t) * .56, 2.46)], .035, 'chrome', c.B) if sin(t) > -.3 else None
    G = link(D.objects.new('gl', None), c.B); G.location = (0, 0, 0)
    for s in (-1, 1): rbox((s * .3, -.62, 1.98), (.5, .12, .34), .1, 'glass', G, (0, s * .06, 0)); tube([(s * .55, -.6, 2.02), (s * .66, -.2, 2.04)], .04, 'glass', G); rbox((s * .22 - .06, -.69, 2.06), (.13, .02, .05), .01, 'spec', G, (0, -.5, 0))
    tube([(-.08, -.64, 2.06), (.08, -.64, 2.06)], .045, 'glass', G); tube([(-.24, -.6, 1.6), (.04, -.64, 1.55), (.3, -.58, 1.68)], .05, 'glass', c.B)
    arm(c, 'L', (-.56, -.1, .95), -1, 'uvbody', .11, .2, .95, 'white2'); arm(c, 'R', (.56, -.1, .95), 1, 'uvbody', .11, .2, .95, 'white2'); foot(c, -.33, 'c1', (.27, .38, .17)); foot(c, .33, 'c1', (.27, .38, .17))
    def f(glow, gz=0, **k): return lambda: (M['uv'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', glow), setattr(G, 'location', (0, -gz * .3, -gz)), P(c, **k))
    return [f(1.3 + .3 * sin(i * pi / 2), sq=.03 * sin(i * pi / 2), lean=3 * cos(i * pi / 2)) for i in range(4)] + [f(1.3, .16, lean=-3), f(.7, sq=.08, lean=-6, arms={'R': (0, 40, 0)}), f(6, sq=-.05, lean=8, arms={'R': (0, -75, 20), 'L': (0, 20, 0)}), f(3, lean=4, arms={'R': (0, -65, 20)}), f(.8, .3, sq=.12, lean=-8, arms={'L': (0, 80, 0), 'R': (0, -80, 0)})]
def squirt():
    c = start(30, -8, .95); b = clay([((0, 0, z), (.7, .64, .42)) for z in (.55, .85, 1.15, 1.4)], 'water', .05, 7, c.B); rbox((0, 0, .3), (1.42, 1.3, .3), .13, 'white2', c.B); rbox((0, 0, 1.78), (1.24, 1.14, .24), .11, 'white2', c.B); ball((0, .05, 1.94), (.32, .3, .14), 'c4', c.B)
    carve2(c, b, (0, -.66, .8), (.24, .3, .17)); eyes(c, 1.28, -.54, .28, .28, 'brown', 'water', pupil=.62); brows(c, 1.68, -.84, .3, .2, angry=.08); foot(c, -.33, 'white2', (.24, .32, .14)); foot(c, .33, 'white2', (.24, .32, .14))
    N = link(D.objects.new('noz', None), c.B); N.location = (.62, -.62, .82)
    N.rotation_euler = (0, 0, math.radians(-28)); tube([(-.5, 0, -.12), (0, 0, 0), (.35, 0, .02)], .15, 'white2', N, [1.15, 1.2, .9]); tube([(.35, 0, .02), (.7, 0, .05), (.86, 0, .16)], .06, 'c4', N); rbox((-.1, 0, .17), (.26, .14, .1), .04, 'c1', N); ball((-.34, -.1, -.08), .2, 'water', N); ball((.12, -.14, .0), .2, 'water', N)
    tube([(.5, .55, .5), (1.0, .5, .25), (1.05, -.1, .3), (.5, -.62, .62)], .07, 'white2', c.B); tube([(-.62, -.1, .95), (-.55, -.62, .85), (.2, -.88, .75)], .1, 'water', c.B); tube([(.62, -.1, 1.0), (.85, -.4, .9), (.72, -.72, .82)], .1, 'water', c.B)
    def f(n, **k): return lambda: (setattr(N, 'rotation_euler', (0, math.radians(n), math.radians(-28))), P(c, **k))
    return [f(3 * sin(i * pi / 2), sq=.03 * sin(i * pi / 2), lean=2 * cos(i * pi / 2)) for i in range(4)] + [f(0, lid=1.5), f(10, sq=.1, lean=-8, lid=-.4, mouth=.4), f(-8, sq=-.04, lean=-12, lid=-1.3, mouth=1.9, brow=.1), f(-3, lean=-6, lid=-1.2, mouth=1.4), f(12, sq=.14, lid=-1.3, mouth=1.8, look=(.4, 0))]
def gum():
    c = start(14, -10); b = clay([((0, 0, .7), (1.0, .88, .72)), ((-.2, 0, 1.25), (.72, .66, .6)), ((.25, 0, 1.55), (.5, .48, .42)), ((-.8, -.1, .25), (.62, .6, .22)), ((.85, -.1, .25), (.62, .6, .22)), ((0, -.6, .16), (.9, .5, .16)), ((.2, .3, 1.7), (.3, .3, .3))], 'mint', .05, 7, c.B)
    carve2(c, b, (0, -.86, .66), (.42, .4, .2)); rbox((0, -.74, .79), (.44, .1, .1), .04, 'white', c.B); eyes(c, 1.22, -.62, .3, .3, 'green', 'mint', r2=.25, pupil=.6); blushes(c, .7, -.66, .86, .14, 'mintd'); arm(c, 'L', (-.8, -.1, .8), -1, 'mint', .13, .22, .95); arm(c, 'R', (.8, -.1, .8), 1, 'mint', .13, .22, .95)
    M['gbub'] = mat('gbub', '#b9ffe0', .05, .2, (.4, .9, .7), 1); M['gbub'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .72; bub = ball((0, -1.0, .66), 1, 'gbub', c.B, seg=48); 
    def f(s, **k): return lambda: (setattr(bub, 'scale', (max(.001, s),) * 3), setattr(bub, 'location', (0, -.82 - s * .85, .68)), setattr(bub, 'hide_render', s < .05), P(c, **k))
    return [f(0, sq=.05 * sin(i * pi / 2), lean=3 * cos(i * pi / 2), mouth=.9) for i in range(4)] + [f(0, lid=1.5, mouth=.9), f(.22, sq=.08, lid=-.3, mouth=.5, mw=.5), f(.5, sq=-.02, lid=-1.2, mouth=.5, mw=.5, arms={'L': (0, 40, 0), 'R': (0, -40, 0)}), f(.78, sq=-.08, lid=-1.4, mouth=.5, mw=.5, arms={'L': (0, 70, 0), 'R': (0, -70, 0)}), f(0, sq=.16, lid=-1.3, mouth=1.6)]
def fairy():
    c = start(22, -8, .92); z = 0; clay([((0, 0, .72), (.58, .5, .34)), ((0, 0, .95), (.44, .38, .34)), ((0, 0, 1.15), (.32, .28, .25))], 'dress', .045, 6, c.B); tube([(cos(a / 12 * 2 * pi) * .5, sin(a / 12 * 2 * pi) * .43, .86) for a in range(12)], .07, 'boot', c.B, cyclic=True)
    for a in (-.9, -.45, 0, .45, .9): q = (sin(a) * .54, -cos(a) * .48, .74); clay([(Vector(q), (.1, .07, .1)), (Vector(q) + Vector((-.05, 0, -.1)), (.045, .045, .08)), (Vector(q) + Vector((.05, 0, -.1)), (.045, .045, .08))], 'enamel', .02, 2, c.B)
    hd = ball((0, -.03, 1.72), (.62, .56, .56), 'skin', c.B, seg=48); carve2(c, hd, (.03, -.58, 1.46), (.16, .2, .07)); ball((0, -.6, 1.62), (.09, .1, .08), 'skin', c.B)
    clay([((0, .14, 1.9), (.68, .58, .55)), ((-.45, -.22, 2.08), (.3, .3, .2)), ((.45, -.22, 2.08), (.3, .3, .2)), ((0, -.3, 2.2), (.36, .24, .15)), ((-.6, .05, 1.6), (.14, .26, .4)), ((.6, .05, 1.6), (.14, .26, .4))], 'hair', .045, 5, c.B); clay([((.08, .05, 2.62), .3), ((-.12, .1, 2.52), .2), ((.28, 0, 2.55), .18)], 'hair', .04, 4, c.B); tube([(-.3, .0, 2.4), (.05, -.12, 2.43), (.35, .02, 2.4)], .06, 'c2', c.B)
    eyes(c, 1.76, -.46, .24, .22, 'green', 'skin', lid=-.28); brows(c, 2.02, -.63, .25, .15, 'hair', angry=-.02, th=.045)
    for s in (-1, 1): tube([(s * .36, -.6, 1.6), (s * .25, -.67, 1.535), (s * .12, -.655, 1.58)], .035, 'bag', c.B)
    W = []
    for s in (-1, 1): e = link(D.objects.new('wing', None), c.B); e.location = (s * .15, .4, 1.1); ball((s * .52, .1, .42), (.5, .05, .34), 'wing', e, (0, -s * .7, 0)); ball((s * .42, .1, -.08), (.36, .05, .22), 'wing', e, (0, s * .35, 0)); W.append((s, e))
    for s in (-1, 1): tube([(s * .22, 0, .55), (s * .24, -.02, .3)], .11, 'skin', c.B); ball((s * .25, -.1, .16), (.2, .3, .17), 'boot', c.B); tube([(s * .24, 0, .2), (s * .24, 0, .4)], .17, 'boot', c.B)
    aL = arm(c, 'L', (-.33, -.05, 1.15), -1, 'skin', .085, .15, .95); aR = arm(c, 'R', (.33, -.05, 1.15), 1, 'skin', .085, .15, .95)
    wd = link(D.objects.new('wand', None), aR); wd.location = (.5, -.36, .02); tube([(0, 0, -.35), (0, 0, .3), (0, 0, 1.0)], .09, 'stick', wd, [.8, .8, 1.7])
    q = clay([((cos(k * 2 * pi / 5 + pi / 2) * r, 0, 1.22 + sin(k * 2 * pi / 5 + pi / 2) * r), .17 - r * .22) for k in range(5) for r in (0, .1, .2, .3, .4)], 'gold', .035, 3, wd)
    mg = link(D.objects.new('mug', None), aL); mg.location = (-.5, -.5, .1); tube([(0, 0, -.16), (0, 0, .2)], .19, 'mug', mg); ball((0, 0, .205), (.15, .15, .02), 'coffee', mg); tube([(-.17, 0, .12), (-.33, 0, .04), (-.17, 0, -.08)], .035, 'mug', mg)
    def f(fl, w, l, zz=0, wt=0, **k):
        def g():
            for s, e in W: e.rotation_euler = (0, 0, s * math.radians(fl))
            wd.rotation_euler = (0, math.radians(wt), 0); P(c, z=zz, arms={'R': w, 'L': l}, **k)
        return g
    up = (0, -20, 0); lo = (0, 5, 0)
    return [f((-25, 20, -25, 20)[i], up, lo, .1, 35, sq=.01, lean=2 * cos(i * pi / 2)) for i in range(4)] + [f(0, up, lo, .1, 35, lid=1.5), f(25, (0, -120, 0), lo, .15, 60, lean=-14, lid=-.9, mouth=1.8), f(-20, (0, 10, 0), lo, .1, 62, lean=14, lid=-1.1, mouth=3), f(10, (0, 35, 0), lo, .05, 72, lean=8, lid=-.8, mouth=2), f(5, (0, 20, 0), (-40, 45, -35), 0, -25, lid=.7, mouth=.5), f(-5, (0, 20, 0), (-10, 15, 0), 0, -25, lid=-.1, mouth=.9), f(20, (0, -60, 0), (0, 60, 0), 0, 30, lid=-1.3, mouth=3.5)]
def buddy():
    c = start(16, -10); b = clay([((0, 0, 1.0), (1.1, .85, .95)), ((-.55, 0, 1.6), (.56, .66, .5)), ((.55, 0, 1.6), (.56, .66, .5)), ((0, 0, .5), (1.0, .8, .6))], 'enamel', .05, 8, c.B); carve2(c, b, (0, -.88, .72), (.32, .4, .2)); ball((0, -.74, .62), (.2, .16, .08), 'pink', c.B); eyes(c, 1.25, -.76, .33, .27, 'brown', 'enamel', pupil=.7); blushes(c, .76, -.66, .86)
    return [lambda: P(c, mouth=.9), lambda: P(c, sq=.03, mouth=.9, lean=3), lambda: P(c, lid=1.5, mouth=.9), lambda: P(c, sq=-.05, lid=-1.3, mouth=1.6, look=(.5, 0)), lambda: P(c, sq=.05, lid=-1.3, mouth=1.8, mw=1.2, look=(.5, 0), lean=4)]
def apple():
    c = start(24, -10, .95); b = clay([((-.36, 0, 1.0), (.72, .76, .82)), ((.36, 0, 1.0), (.72, .76, .82)), ((-.24, 0, .55), (.5, .5, .42)), ((.24, 0, .55), (.5, .5, .42))], 'apple', .05, 6, c.B); tube([(0, 0, 1.6), (.06, 0, 1.95), (.18, 0, 2.15)], .07, 'coffee', c.B); clay([((.45, 0, 2.08), (.3, .08, .14)), ((.66, 0, 2.14), (.14, .05, .07))], 'leaf', .03, 3, c.B)
    carve2(c, b, (0, -.74, .72), (.3, .34, .13)); rbox((0, -.66, .79), (.42, .1, .09), .03, 'white', c.B); eyes(c, 1.16, -.62, .3, .27, 'brown', 'apple', lid=-.55, pupil=.65); brows(c, 1.55, -.86, .33, .25, angry=.13); foot(c, -.3, 'white2', (.22, .32, .14)); foot(c, .3, 'white2', (.22, .32, .14))
    return idles(c) + [lambda: P(c, lid=1.5), lambda: P(c, sq=.12, lid=-1.2, mouth=1.6, look=(.4, 0))]
def bear():
    c = start(-30, -8); g = 'gred'; b = clay([((0, 0, .85), (.72, .62, .66)), ((0, -.08, .62), (.62, .56, .46)), ((0, 0, 1.75), (.66, .58, .55)), ((-.48, .02, 2.2), (.23, .17, .23)), ((.48, .02, 2.2), (.23, .17, .23)), ((0, -.45, 1.52), (.36, .3, .27))], g, .045, 5, c.B); carve2(c, b, (0, -.72, 1.4), (.25, .22, .12)); ball((0, -.75, 1.68), (.12, .09, .08), 'boot', c.B)
    rbox((-.12, -.74, 1.47), (.1, .06, .1), .02, 'white', c.B); rbox((.12, -.74, 1.47), (.1, .06, .1), .02, 'white', c.B); eyes(c, 1.93, -.46, .26, .22, 'brown', g, lid=-.55); brows(c, 2.2, -.66, .27, .21, 'boot', angry=.12); arm(c, 'L', (-.55, -.1, 1.15), -1, g, .19, .24, .9); arm(c, 'R', (.55, -.1, 1.15), 1, g, .19, .24, .9); foot(c, -.36, g, (.3, .36, .24)); foot(c, .36, g, (.3, .36, .24)); ball((0, -.62, .82), (.38, .12, .36), 'c1', c.B)
    fwd = {'L': (-35, 0, 30), 'R': (-35, 0, -30)}
    return walkers(c, base=fwd) + [lambda: P(c, lean=0, sq=.03, mouth=.4, arms=fwd), lambda: P(c, sq=-.05, mouth=2, z=.05, arms={'L': (-70, 0, 30), 'R': (-70, 0, -30)}), lambda: P(c, sq=-.18, lid=-1.4, mouth=1.8, brow=.12, arms={'L': (0, 75, 0), 'R': (0, -75, 0)}), lambda: P(c, sq=.12, lid=1.5, mouth=.6, lean=8), lambda: P(c, lid=.1, mouth=.8, brow=.08, look=(.3, .1), arms={'L': (0, 100, 0), 'R': (0, -100, 0)})]
def bugchar(body, tail, dark, iris='green', follower=False):
    c = start(-30, -10); b = clay([((0, 0, 1.0), (.92, .86, .9))], body, .045, 3, c.B)
    for s in (-1, 1): foot(c, s * .38, dark, (.26, .36, .16))
    if follower:
        for s in (-1, 1): ball((s * .4, -.76, 1.25), (.16, .08, .13), tail, c.B)
        return c
    carve2(c, b, (0, -.8, .68), (.5, .38, .26)); ball((.05, -.6, .52), (.28, .2, .1), 'c1', c.B); rbox((-.12, -.79, .84), (.21, .1, .2), .04, 'white', c.B); rbox((.13, -.79, .85), (.18, .1, .15), .04, 'white', c.B)
    eyes(c, 1.36, -.6, .35, .36, iris, body, r2=.29, z2=1.31, pupil=.42, lid=-.5); c.eyes[0]['roll'] = .28; c.eyes[1]['roll'] = -.3; brows(c, 1.76, -.92, .36, .28, dark, angry=.14)
    for x, z in ((-.6, 1.75), (.5, 1.85), (0, 1.95)): tube([(x * .8, .1, z - .12), (x * 1.15, .1, z + .16), (x * 1.5, 0, z + .26)], .055, dark, c.B); ball((x * 1.5, 0, z + .28), .11, dark, c.B)
    arm(c, 'L', (-.78, -.15, .9), -1, body, .12, .2, .85); arm(c, 'R', (.78, -.15, .9), 1, body, .12, .2, .85); return c
def germ():
    c = bugchar('bug', 'bug2', 'bugd'); sw = [ball((x, -.95, 1.35), .001, 'spec', c.B) for x in (0,)]
    return walkers(c) + [lambda: P(c, sq=.03, mouth=.3), lambda: P(c, sq=-.05, mouth=1.5), lambda: P(c, sq=-.12, lid=-1.4, mouth=1.7, brow=.14, arms={'L': (0, 70, 0), 'R': (0, -70, 0)}), lambda: P(c, sq=.14, lid=1.5, mouth=.7, lean=9), lambda: P(c, lid=.1, mouth=.7, brow=.08, look=(.3, .1), arms={'L': (0, 90, 0)}), lambda: P(c, sq=-.1, lid=-1.7, mouth=2, mw=1.15, lean=-9, look=(.5, .4), walk=.1, z=.12, arms={'L': (-60, 0, 0), 'R': (60, 0, 0)}), lambda: P(c, sq=-.06, lid=-1.7, mouth=1.7, mw=1.15, lean=-13, look=(-.5, -.3), walk=.6, z=.04, arms={'L': (60, 0, 0), 'R': (-60, 0, 0)})]
def germb(): c = bugchar('bug2', 'bug', 'bugd', follower=True); return walkers(c, 4)
def slime():
    c = start(-30, -8); b = clay([((0, 0, .75), (.66, .58, .6)), ((.05, 0, 1.3), (.6, .54, .6)), ((-.02, 0, 1.8), (.52, .48, .5))], 'slimeg', .045, 5, c.B); clay([((-.2, 0, 2.2), (.42, .42, .22)), ((.25, .02, 2.12), (.36, .4, .24)), ((-.42, -.15, 1.98), (.15, .2, .26)), ((.46, -.12, 1.8), (.14, .2, .34)), ((.05, -.36, 2.1), (.14, .14, .24)), ((.5, -.1, 1.5), (.1, .12, .2))], 'slimed', .04, 4, c.B)
    carve2(c, b, (0, -.56, 1.2), (.32, .3, .15)); rbox((-.14, -.55, 1.29), (.12, .08, .12), .03, 'white', c.B); rbox((.1, -.55, 1.12), (.12, .08, .1), .03, 'white', c.B); eyes(c, 1.66, -.4, .25, .27, 'c1', 'slimeg', r2=.21, lid=-.5, pupil=.45); brows(c, 1.98, -.66, .27, .2, 'boot', angry=.12)
    arm(c, 'L', (-.55, -.1, 1.15), -1, 'slimeg', .11, .17); aR = arm(c, 'R', (.55, -.1, 1.15), 1, 'slimeg', .11, .17); bk = link(D.objects.new('bucket', None), aR); bk.location = (.52, -.42, -.42); tube([(0, 0, -.2), (0, 0, .22)], .24, 'chrome', bk, [.8, 1.05]); ball((0, 0, .22), (.23, .23, .1), 'slimed', bk); tube([(-.24, 0, .2), (0, 0, .48), (.24, 0, .2)], .025, 'boot', bk); foot(c, -.3, 'slimeg', (.22, .32, .14)); foot(c, .3, 'slimeg', (.22, .32, .14))
    return walkers(c, swing=18) + [lambda: P(c, sq=.03, mouth=.4), lambda: P(c, sq=-.05, mouth=1.8), lambda: P(c, sq=-.12, lid=-1.4, mouth=1.9, brow=.12, arms={'L': (0, 75, 0), 'R': (0, -50, 0)}), lambda: P(c, sq=.12, lid=1.5, mouth=.7, lean=8), lambda: P(c, lid=.1, mouth=.8, brow=.08, look=(.3, .1), arms={'L': (0, 95, 0)}), lambda: P(c, lean=9, sq=.05, lid=-.7, arms={'R': (50, -30, 0)}), lambda: P(c, lean=-14, sq=-.06, lid=-1, mouth=2, arms={'R': (-110, 0, -20)})]
def gumball():
    c = start(-28, -8); b = ball((0, 0, 1.12), .95, 'ballc', c.B, seg=64); carve2(c, b, (0, -.88, .78), (.45, .36, .22)); rbox((-.13, -.84, .93), (.2, .1, .16), .03, 'white', c.B); rbox((.13, -.84, .93), (.2, .1, .16), .03, 'white', c.B); eyes(c, 1.42, -.68, .34, .31, 'c4', 'c1', pupil=.5, lid=-.5); brows(c, 1.82, -.93, .36, .28, 'boot', angry=.15); foot(c, -.36, 'boot', (.26, .36, .16)); foot(c, .36, 'boot', (.26, .36, .16))
    def hide(h, q): return lambda: ([setattr(o, 'hide_render', h) for e in c.feet for o in e.children], q())
    return [hide(False, q) for q in walkers(c)] + [hide(False, lambda: P(c, sq=.03, mouth=.3)), hide(False, lambda: P(c, sq=-.05, mouth=1.5)), hide(False, lambda: P(c, sq=-.1, lid=-1.4, mouth=1.6, brow=.12)), hide(False, lambda: P(c, sq=.14, lid=1.5, mouth=.6, lean=8)), hide(False, lambda: P(c, lid=.1, mouth=.8, brow=.08, look=(.3, .1))), hide(True, lambda: P(c, lid=-1.2, mouth=1.4))]
def toffee():
    c = start(-28, -8); b = clay([((x, 0, z), (.42, .42, .42)) for x in (-.42, 0, .42) for z in (.62, 1.0, 1.4)] + [((-.5, 0, .2), (.5, .5, .18)), ((.5, 0, .2), (.45, .5, .18)), ((.5, -.1, 1.72), (.18, .2, .2)), ((-.3, 0, 1.75), (.22, .22, .2))], 'toff', .05, 5, c.B); carve2(c, b, (0, -.44, .74), (.42, .28, .2)); ball((0, -.3, .62), (.26, .16, .08), 'c1', c.B)
    for x in (-.2, .14): tube([(x, -.42, .92), (x + .03, -.45, .74), (x, -.42, .56)], .035, 'toff', c.B)
    eyes(c, 1.28, -.36, .28, .28, 'brown', 'toff', r2=.23, lid=-.4, pupil=.6); brows(c, 1.62, -.62, .3, .2, 'coffee', angry=.05); arm(c, 'L', (-.68, -.1, .95), -1, 'toff', .15, .22); arm(c, 'R', (.68, -.1, .95), 1, 'toff', .15, .22); foot(c, -.4, 'toffd', (.28, .36, .16)); foot(c, .4, 'toffd', (.28, .36, .16)); fw = {'L': (-50, 0, 20), 'R': (-50, 0, -20)}
    return walkers(c, base=fw) + [lambda: P(c, sq=.05, mouth=.4, arms=fw), lambda: P(c, sq=-.06, mouth=1.6, arms=fw), lambda: P(c, sq=-.15, lid=-1.4, mouth=1.7, brow=.12, arms={'L': (0, 70, 0), 'R': (0, -70, 0)}), lambda: P(c, sq=.18, lid=1.5, mouth=.7, lean=6), lambda: P(c, lid=.1, mouth=.8, look=(.3, .1), arms={'L': (0, 90, 0)}), lambda: P(c, sq=.3, lid=.5, mouth=1.5, mw=1.2, arms={'L': (0, 85, 60), 'R': (0, -85, -60)})]
def cane():
    c = start(-24, -6, .95); tube([(.12, 0, .3), (.12, 0, 1.0), (.12, 0, 1.75), (-.05, 0, 2.32), (-.5, 0, 2.5), (-.88, 0, 2.28), (-.92, 0, 1.92)], .3, 'cane', c.B); fc = clay([((.12, -.1, 1.2), (.32, .28, .5))], 'white2', .04, 4, c.B); carve2(c, fc, (.12, -.4, .98), (.2, .2, .13)); eyes(c, 1.42, -.32, .17, .2, 'c1', 'white2', lid=-.5, pupil=.5)
    for e, x in zip(c.eyes, (-.06, .3)): e['g'].parent.location.x = x
    brows(c, 1.68, -.5, .18, .15, 'boot', angry=.1, th=.05); c.brow.location.x = .12; rbox((.06, -.38, 1.05), (.09, .05, .1), .02, 'white', c.B); rbox((.18, -.38, 1.05), (.09, .05, .1), .02, 'white', c.B)
    arm(c, 'L', (-.12, -.1, .95), -1, 'boot', .06, .16, 1.05, 'white2'); arm(c, 'R', (.36, -.1, .95), 1, 'boot', .06, .16, 1.05, 'white2')
    for s in (-1, 1): foot(c, .12 + s * .22, 'boot', (.2, .32, .14))
    return walkers(c, swing=30) + [lambda: P(c, sq=.03, mouth=.4), lambda: P(c, lean=-6, mouth=1.6), lambda: P(c, sq=-.1, lid=-1.4, mouth=1.8, lean=8, arms={'L': (0, 80, 0), 'R': (0, -80, 0)}), lambda: P(c, sq=.06, lid=1.5, mouth=.6, lean=14), lambda: P(c, lid=.1, mouth=.8, look=(.3, .1), lean=4, arms={'L': (0, 95, 0)}), lambda: P(c, lean=16, lid=-.8, arms={'L': (0, 30, 0), 'R': (0, 30, 0)}), lambda: (P(c, lean=-30, sq=-.02, lid=-1.2, mouth=1.8, arms={'L': (0, 60, 0), 'R': (0, 60, 0)}), setattr(c.B.location, 'x', .55), [setattr(f.location, 'x', f['x'] + .4) for f in c.feet])]
def rascal(m):
    c = start(-28, -8, 1.0); b = ball((0, 0, 1.0), (.95, .6, .85), m, c.B, seg=48); carve2(c, b, (0, -.55, .72), (.4, .3, .2)); rbox((0, -.52, .86), (.3, .08, .12), .03, 'white', c.B); eyes(c, 1.22, -.42, .32, .32, 'brown', m, r2=.26, pupil=.6, lid=-.6); brows(c, 1.62, -.68, .34, .24, 'boot', angry=.12); foot(c, -.36, 'boot', (.24, .34, .16)); foot(c, .36, 'boot', (.24, .34, .16)); return walkers(c, 4) + [lambda: P(c, sq=-.05, mouth=1.6), lambda: P(c, sq=-.12, lid=-1.4, mouth=1.7, brow=.12), lambda: P(c, sq=.14, lid=1.5, mouth=.6, lean=8)]
def jaw(i):
    c = start(-20, -8, 1.02); b = ball((0, 0, 1.2), 1.15, 'jaw%d' % i, c.B, seg=72); carve2(c, b, (0, -1.0, .8), (.74, .5, .38)); ball((0, -.72, .58), (.44, .3, .14), 'c1', c.B)
    for x in (-.45, -.22, 0, .22, .45): rbox((x, -.98 + abs(x) * .28, 1.02 - abs(x) * .12), (.19, .1, .2), .03, 'white', c.B)
    for x in (-.3, 0, .3): rbox((x, -.96 + abs(x) * .28, .56 + abs(x) * .1), (.18, .1, .14), .03, 'white', c.B)
    eyes(c, 1.68, -.76, .38, .34, 'c1' if i != 0 else 'green', 'jaw%d' % i, r2=.28, pupil=.38, lid=-.45); c.eyes[0]['roll'] = .25; c.eyes[1]['roll'] = -.25; brows(c, 2.08, -1.0, .42, .34, 'boot', angry=.2, th=.1); foot(c, -.5, 'boot', (.34, .46, .2)); foot(c, .5, 'boot', (.34, .46, .2)); arm(c, 'L', (-1.05, -.2, 1.0), -1, 'boot', .1, .26, .75, 'white2'); arm(c, 'R', (1.05, -.2, 1.0), 1, 'boot', .1, .26, .75, 'white2')
    if i in (1, 2, 3): random.seed(i); [tube([(x := random.uniform(-.8, .8), -math.sqrt(max(.02, 1.3 - x * x - (z := random.uniform(-.2, .95)) ** 2)), 1.2 + z), (x + .12, -math.sqrt(max(.02, 1.32 - (x + .12) ** 2 - (z - .1) ** 2)), 1.1 + z), (x + .04, -math.sqrt(max(.02, 1.32 - (x + .04) ** 2 - (z - .24) ** 2)), .96 + z)], .03, 'boot', c.B) for _ in range(3)]
    return walkers(c, 4, 20) + [lambda: P(c, sq=.05, mouth=.35, lid=-.3, brow=-.05), lambda: P(c, sq=-.07, mouth=1.35, lid=-1, z=.08, arms={'L': (0, 80, 0), 'R': (0, -80, 0)}), lambda: P(c, sq=.1, mouth=1.2, lid=-1.5, brow=.14, look=(-.3, 0), arms={'L': (0, 50, 0), 'R': (0, -50, 0)})]
def props():
    sets = []
    def grp(): e = link(D.objects.new('grp', None)); sets.append(e); return e
    def cute(e, y, z, g=.26, r=.13): [ball((s * g, y, z), (r, r * .6, r * 1.15), 'black', e) for s in (-1, 1)]; [ball((s * g - .04, y - r * .55, z + r * .4), r * .3, 'spec', e) for s in (-1, 1)]; tube([(-.13, y - .02, z - .27), (0, y - .06, z - .34), (.13, y - .02, z - .27)], .035, 'black', e)
    e = grp(); clay([((0, 0, .85), (.72, .62, .68)), ((0, 0, 1.3), (.5, .45, .45)), ((0, 0, 1.68), (.28, .26, .35)), ((.03, 0, 2.0), (.12, .12, .24))], 'water', .045, 7, e); cute(e, -.62, 1.0)
    e = grp(); clay([((0, 0, 1.1), (.85, .68, .7)), ((-.75, 0, 1.1), (.28, .25, .24)), ((.75, 0, 1.1), (.28, .25, .24))], 'lemon', .045, 6, e); tube([(-.42, -.62, 1.3), (-.22, -.7, 1.2), (-.42, -.65, 1.12)], .045, 'black', e); tube([(.42, -.62, 1.3), (.22, -.7, 1.2), (.42, -.65, 1.12)], .045, 'black', e); tube([(-.2, -.66, .84), (-.1, -.68, .92), (0, -.69, .84), (.1, -.68, .92), (.2, -.66, .84)], .035, 'black', e); clay([((.2, 0, 1.85), (.26, .1, .13))], 'leaf', .03, 3, e)
    e = grp(); [rbox(p, (.62, .62, .62), .09, 'lump', e, r) for p, r in (((-.38, 0, .5), (.1, .1, .4)), ((.36, -.1, .46), (0, .2, 1)), ((0, -.05, 1.0), (.2, 0, .2)))]
    e = grp(); ball((0, 0, 1.1), (.8, .16, .8), 'gold', e); tube([(cos(a / 24 * 2 * pi) * .66, -.13, 1.1 + sin(a / 24 * 2 * pi) * .66) for a in range(24)], .05, 'gold', e, cyclic=True); clay([((0, -.17, 1.2), (.28, .1, .24)), ((-.15, -.17, .95), (.1, .08, .2)), ((.15, -.17, .95), (.1, .08, .2))], 'enamel', .03, 3, e)
    e = grp(); e.rotation_euler = (0, math.radians(-28), 0); clay([((0, 0, 1.9), (.55, .4, .6)), ((0, 0, 2.5), (.42, .36, .5))] + [((-.36 + i * .02, -.3, 1.5 + i * .2), (.42, .17, .13)) for i in range(4)] + [((.2, -.36, 1.75), (.16, .15, .36))], 'glove', .045, 5, e); tube([(-.25, -.32, 2.3), (-.12, -.32, 1.2), (0, -.32, .75)], .08, 'aqua', e); clay([((.02, -.32, .55), (.2, .13, .16)), ((.03, -.32, .3), (.17, .1, .2)), ((.04, -.32, .12), (.08, .05, .1))], 'white2', .025, 3, e); tube([(-.42, 0, 2.62), (.42, 0, 2.62)], .1, 'glove', e)
    def f(i): return lambda: [setattr(o, 'hide_render', j != i) for j, e in enumerate(sets) for o in e.children_recursive]
    return [f(i) for i in range(len(sets))]
def mirror():
    c = start(24, -8); stripes('mgl', ['#bfeaff', '#e8f8ff', '#a9dcf7'], .3); tube([(0, .05, .35), (0, .05, 1.0), (0, .02, 1.45)], .17, 'chrome', c.B, [1.15, 1, .8]); tube([(0, .05, .5), (0, .05, .85)], .25, 'c4', c.B)
    ball((0, 0, 1.75), (.98, .2, .92), 'chrome', c.B, seg=48); d = ball((0, -.1, 1.75), (.84, .2, .79), 'mgl', c.B, seg=48); carve2(c, d, (0, -.3, 1.4), (.24, .24, .13)); eyes(c, 1.86, -.26, .3, .27, 'blue', 'mgl', lid=-.7); brows(c, 2.24, -.36, .31, .2, angry=-.04, th=.055); blushes(c, .58, -.27, 1.6, .12)
    arm(c, 'L', (-.16, 0, .95), -1, 'c4', .09, .18, 1.05, 'white2'); arm(c, 'R', (.16, 0, .95), 1, 'c4', .09, .18, 1.05, 'white2'); foot(c, -.26, 'c4', (.25, .34, .16)); foot(c, .26, 'c4', (.25, .34, .16))
    return idles(c) + [lambda: P(c, lid=1.5), lambda: P(c, sq=.08, lean=-10, lid=-.3, mouth=.5), lambda: P(c, sq=-.05, lean=10, mouth=1.7, brow=.06, arms={'L': (0, 60, 0), 'R': (0, -60, 0)}), lambda: P(c, lean=5, mouth=1.2, arms={'R': (0, -30, 0)}), lambda: P(c, sq=.12, lid=-1.3, mouth=1.8, look=(.4, 0), lean=-6)]
def pickc():
    c = start(28, -6, .98); clay([((0, 0, .6), (.4, .38, .36)), ((0, 0, .95), (.44, .4, .4)), ((0, 0, 1.3), (.42, .38, .38)), ((0, 0, 1.6), (.3, .28, .26))], 'c2', .045, 5, c.B); [tube([(cos(a / 14 * 2 * pi) * .43, sin(a / 14 * 2 * pi) * .4, z) for a in range(14)], .035, 'chrome', c.B, cyclic=True) for z in (.62, 1.66)]
    tube([(0, 0, 1.7), (0, 0, 2.05), (.08, 0, 2.38), (.42, 0, 2.62), (.78, 0, 2.5), (.92, 0, 2.18)], .1, 'chrome', c.B, [1.5, 1.2, 1, .85, .6, .18])
    m = ball((0, -.34, .96), (.2, .12, .1), 'red', c.B); c.mouth = m; c.ms = Vector((.2, .12, .1)); rbox((0, -.42, 1.02), (.2, .06, .06), .02, 'white', c.B); eyes(c, 1.3, -.34, .2, .22, 'brown', 'c2', lid=-.5, pupil=.62); brows(c, 1.58, -.5, .21, .16, angry=.1, th=.055)
    arm(c, 'L', (-.38, -.05, .95), -1, 'c2', .1, .18, 1, 'white2'); arm(c, 'R', (.38, -.05, .95), 1, 'c2', .1, .18, 1, 'white2'); foot(c, -.24, 'c1', (.23, .34, .16)); foot(c, .24, 'c1', (.23, .34, .16))
    def g(x, **k): return lambda: (P(c, **k), setattr(c.B.location, 'x', x), [setattr(f.location, 'x', f['x'] + x * .6) for f in c.feet])
    return [g(0, sq=.03 * sin(i * pi / 2), lean=3 * cos(i * pi / 2)) for i in range(4)] + [g(0, lid=1.5), g(-.25, lean=-22, sq=.05, lid=-.8, arms={'L': (0, 30, 0), 'R': (0, 30, 0)}), g(-.3, lean=42, sq=-.05, lid=-1.1, mouth=2.2, arms={'L': (0, 60, 0), 'R': (0, -30, 0)}), g(-.12, lean=20, mouth=1.4), g(0, sq=.12, lid=-1.3, mouth=2.2, look=(.4, 0))]
def slurp():
    c = start(26, -8, .97); M['tubeb'] = mat('tubeb', '#7fe3ff', .08, .3, (.3, .7, 1), 1); clay([((0, 0, .5), (.62, .58, .4)), ((0, 0, .9), (.52, .5, .42)), ((0, 0, 1.3), (.47, .45, .4)), ((.06, -.05, 1.68), (.47, .47, .4)), ((.2, -.2, 1.95), (.46, .46, .38))], 'tubeb', .05, 7, c.B)
    H = link(D.objects.new('H', None), c.B); H.location = (.42, -.5, 1.62); H.rotation_euler = (0, 0, math.radians(38)); hd = clay([((0, 0, 0), (.4, .34, .38)), ((0, -.3, -.03), (.46, .26, .44))], 'white2', .04, 5, H); k = ball((0, -.62, -.03), (.36, .4, .34), 'red', H, seg=40); k.hide_render = True; b = hd.modifiers.new('m', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'; tube([(cos(a / 16 * 2 * pi) * .42, -.5, -.03 + sin(a / 16 * 2 * pi) * .4) for a in range(16)], .07, 'c4', H, cyclic=True)
    eyes(c, 2.2, -.42, .24, .25, 'brown', 'tubeb', pupil=.62); brows(c, 2.55, -.62, .25, .18, angry=.02, th=.055)
    for e in c.eyes: e['g'].parent.location.x += .12
    c.brow.location.x = .12; tube([(-.3, .35, .4), (-.9, .5, .25), (-1.05, .3, .15)], .13, 'tubeb', c.B); foot(c, -.3, 'c4', (.27, .38, .17)); foot(c, .3, 'c4', (.27, .38, .17)); arm(c, 'L', (-.48, -.15, 1.0), -1, 'tubeb', .1, .18, .9, 'white2')
    def f(h, **k): return lambda: (setattr(H, 'scale', (h, 1, h)), P(c, **k), setattr(c.brow.location, 'x', .12))
    return [f(1 + .04 * sin(i * pi / 2), sq=.03 * sin(i * pi / 2), lean=2 * cos(i * pi / 2)) for i in range(4)] + [f(1, lid=1.5), f(.72, sq=.12, lean=-8, lid=-.3), f(1.4, sq=-.07, lean=10, lid=-1.4, brow=.1), f(1.2, sq=.02, lean=5, lid=-1.1), f(.9, sq=.13, lid=-1.3, look=(.4, 0))]
def pop():
    c = start(-28, -8); stripes('popc', ['#ff4f86', '#ff8fc0', '#62d0ff'], .22, 1.2, 'Z'); b = clay([((x, 0, z), (.36, .34, .4)) for x in (-.3, .3) for z in (.75, 1.05, 1.4, 1.75, 2.0)] + [((0, 0, z), (.4, .3, .4)) for z in (.75, 1.1, 1.5)], 'popc', .045, 4, c.B); k = ball((.72, -.1, 2.35), .42, 'white2', c.B); k.hide_render = True; bb = b.modifiers.new('bite', 'BOOLEAN'); bb.object = k; bb.operation = 'DIFFERENCE'; bb.solver = 'EXACT'; bb.material_mode = 'TRANSFER'
    carve2(c, b, (0, -.36, 1.02), (.34, .24, .17)); rbox((-.1, -.32, 1.14), (.13, .08, .13), .03, 'white', c.B); rbox((.12, -.32, 1.14), (.11, .08, .1), .03, 'white', c.B); eyes(c, 1.52, -.3, .25, .25, 'c4', 'popc', r2=.21, lid=-.5, pupil=.45); brows(c, 1.84, -.52, .26, .2, 'boot', angry=.13)
    clay([((-.45, -.05, 2.28), (.24, .28, .1)), ((-.1, -.05, 2.36), (.28, .3, .1)), ((-.6, -.1, 1.95), (.08, .16, .3))], 'white2', .035, 4, c.B); [ball((x, -.33, z), r, 'white2', c.B) for x, z, r in ((-.5, .8, .06), (.52, 1.3, .05), (.45, .7, .07), (-.56, 1.4, .05))]
    for s in (-1, 1): e = foot(c, s * .24, 'stick', (.2, .32, .13)); tube([(0, 0, 0), (0, .02, .45)], .1, 'stick', e)
    arm(c, 'L', (-.56, -.05, 1.1), -1, 'popc', .1, .18, 1, 'white2'); arm(c, 'R', (.56, -.05, 1.1), 1, 'popc', .1, .18, 1, 'white2')
    return walkers(c) + [lambda: P(c, sq=.03, mouth=.4), lambda: P(c, sq=-.05, mouth=1.7), lambda: P(c, sq=-.12, lid=-1.4, mouth=1.8, brow=.12, arms={'L': (0, 75, 0), 'R': (0, -75, 0)}), lambda: P(c, sq=.12, lid=1.5, mouth=.6, lean=8), lambda: P(c, lid=.1, mouth=.8, brow=.08, look=(.3, .1), arms={'L': (0, 95, 0)})]
def cone():
    c = start(-28, -8); stripes('paper', ['#ffffff', '#ffd84d'], .8, 0, 'X'); stripes('ice', ['#ff3b6b', '#ffb400', '#35c9ff', '#8f6bff'], .3, 2.2)
    tube([(0, 0, .22), (0, 0, 1.12)], .5, 'paper', c.B, [.42, 1.5]); random.seed(3); b = clay([((0, 0, 1.45), (.82, .76, .62))] + [((cos(a) * .55, sin(a) * .5, 1.28 + random.uniform(0, .5)), random.uniform(.2, .3)) for a in [i * .7 for i in range(9)]] + [((0, 0, 1.95), (.45, .42, .32))], 'ice', .045, 3, c.B); carve2(c, b, (0, -.78, 1.28), (.34, .3, .17)); rbox((-.1, -.76, 1.4), (.13, .08, .12), .03, 'white', c.B); rbox((.12, -.76, 1.4), (.13, .08, .12), .03, 'white', c.B); eyes(c, 1.76, -.6, .28, .27, 'c4', 'ice', r2=.22, lid=-.5, pupil=.45); brows(c, 2.08, -.82, .29, .22, 'boot', angry=.12)
    tube([(.35, .1, 1.9), (.55, .12, 2.6), (.75, .1, 2.72)], .07, 'c1', c.B); aL = arm(c, 'L', (-.62, -.1, 1.1), -1, 'boot', .07, .17, 1, 'white2'); arm(c, 'R', (.62, -.1, 1.1), 1, 'boot', .07, .17, 1, 'white2'); sb = ball((-.55, -.62, .2), .26, 'lump', aL); foot(c, -.24, 'boot', (.22, .34, .15)); foot(c, .24, 'boot', (.22, .34, .15))
    def h(q, on=True): return lambda: (setattr(sb, 'hide_render', not on), q())
    return [h(q) for q in walkers(c, swing=16)] + [h(lambda: P(c, sq=.03, mouth=.4)), h(lambda: P(c, sq=-.05, mouth=1.7)), h(lambda: P(c, sq=-.12, lid=-1.4, mouth=1.8, brow=.12, arms={'L': (0, 75, 0), 'R': (0, -75, 0)}), False), h(lambda: P(c, sq=.12, lid=1.5, mouth=.6, lean=8), False), h(lambda: P(c, lid=.1, mouth=.8, brow=.08, look=(.3, .1), arms={'L': (0, 95, 0)}), False), h(lambda: P(c, lean=12, sq=.05, lid=-.8, arms={'L': (20, 95, 0)})), h(lambda: P(c, lean=-14, sq=-.06, lid=-1, mouth=2, arms={'L': (-60, 10, 0)}), False)]
def bigtooth():
    c = start(0, -4, 1.05); b = clay([((0, 0, 1.15), (1.08, .8, .95)), ((-.55, 0, 1.85), (.56, .62, .5)), ((.55, 0, 1.85), (.56, .62, .5)), ((-.5, 0, .55), (.5, .6, .6)), ((.5, 0, .55), (.5, .6, .6))], 'enamel', .045, 8, c.B); carve2(c, b, (0, -.84, .92), (.32, .36, .2)); ball((0, -.68, .82), (.2, .16, .08), 'pink', c.B); eyes(c, 1.42, -.72, .34, .27, 'brown', 'enamel', pupil=.7); blushes(c, .76, -.62, 1.05)
    return [lambda: P(c, mouth=.8), lambda: P(c, lid=1.5, mouth=1), lambda: P(c, sq=.05, lid=-1.3, mouth=1.8), lambda: P(c, sq=-.03, lid=.35, mouth=1.5, mw=1.25), lambda: (P(c), setattr(c.root, 'rotation_euler', (math.radians(-4), 0, pi))), lambda: (P(c), setattr(c.root, 'rotation_euler', (math.radians(-62), 0, pi)), setattr(c.root, 'location', (0, 0, .75)))]
def tools():
    sets = []
    def grp(rot=0): e = link(D.objects.new('grp', None)); e.rotation_euler = (0, math.radians(rot), 0); sets.append(e); return e
    e = grp(); tube([(-1.45, 0, 1.38), (-.6, 0, 1.42), (.3, 0, 1.38), (.8, .05, 1.4)], .15, 'aqua', e, [1.25, 1.4, .95, .8]); rbox((1.15, .02, 1.42), (.95, .24, .26), .1, 'aqua', e); tube([(-1.1, -.14, 1.43), (-.4, -.16, 1.45)], .06, 'white2', e); [tube([(.76 + a * .088, y, 1.5), (.75 + a * .089, y, 1.9)], .037, 'bristb' if 3 < a < 6 else 'brist', e) for a in range(10) for y in (-.07, .02, .1)]
    e = grp(); clay([((0, 0, z), (.62, .5, .42)) for z in (.5, .9, 1.3, 1.6)], 'mint', .045, 6, e); rbox((0, 0, 2.08), (.62, .5, .5), .1, 'white2', e); rbox((0, -.44, 1.05), (.8, .1, .72), .06, 'white2', e); [ball((s * .17, -.52, 1.16), (.07, .04, .09), 'black', e) for s in (-1, 1)]; tube([(-.14, -.53, .92), (0, -.55, .84), (.14, -.53, .92)], .03, 'black', e)
    e = grp(); rbox((0, 0, 1.0), (1.35, .6, 1.15), .2, 'white2', e); rbox((0, .02, 1.72), (1.25, .55, .35), .13, 'c4', e); [ball((s * .24, -.31, 1.1), (.09, .05, .12), 'black', e) for s in (-1, 1)]; tube([(-.18, -.32, .84), (0, -.34, .74), (.18, -.32, .84)], .035, 'black', e); tube([(.3, -.2, 1.62), (.75, -.35, 1.85), (1.1, -.35, 1.45), (1.0, -.35, .8)], .035, 'white2', e)
    def f(i): return lambda: [setattr(o, 'hide_render', j != i) for j, e in enumerate(sets) for o in e.children_recursive]
    return [f(i) for i in range(len(sets))]
TABLE = dict(mirror=mirror, pick=pickc, slurp=slurp, pop=pop, cone=cone, bigtooth=bigtooth, tools=tools, molar=molar, gland=gland, shield=shield, ray=ray, squirt=squirt, gum=gum, fairy=fairy, buddy=buddy, apple=apple, bear=bear, germ=germ, germb=germb, slime=slime, gumball=gumball, toffee=toffee, cane=cane, rred=lambda: rascal('rr'), rgreen=lambda: rascal('rg'), ryellow=lambda: rascal('ry'), jaw0=lambda: jaw(0), jaw1=lambda: jaw(1), jaw2=lambda: jaw(2), jaw3=lambda: jaw(3), jaw4=lambda: jaw(4), props=props)
frames = TABLE[WHO]()
def lamp(loc, at, size, power, color):
    d = D.lights.new('l', 'AREA'); d.shape = 'DISK'; d.size = size; d.energy = power; d.color = color; o = link(D.objects.new('l', d)); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
lamp((-4, -6, 7), (0, 0, 1), 3, 520, (1, .96, .9)); lamp((5, -3, 4), (0, 0, 1), 3, 170, (1, .75, .82)); lamp((1, 5, 5), (0, 0, 1.4), 2.5, 420, (.75, .85, 1))
w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .82, .84, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
el = math.radians(18); cd = D.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = 3.7; cam = link(D.objects.new('c', cd)); at = Vector((0, 0, 1.38)); cam.location = at + Vector((0, -10 * cos(el), 10 * sin(el))); cam.rotation_euler = (at - cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam
R = sc.render; R.engine = 'CYCLES'; S = 440 if WHO.startswith('jaw') or WHO in ('bigtooth', 'tools') else 288; R.resolution_x = R.resolution_y = S; R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.use_persistent_data = True
cy = sc.cycles; cy.samples = 28; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .04; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 4; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 4
sc.view_settings.view_transform = 'Khronos PBR Neutral'
for i, f in enumerate(frames):
    if ONLY and i not in ONLY: continue
    f(); bpy.context.view_layer.update(); R.filepath = f'{OUT}/{WHO}_{i:02d}.png'; bpy.ops.render.render(write_still=True)
print('DONE', WHO, len(frames))
