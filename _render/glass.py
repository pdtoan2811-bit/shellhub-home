# Dark glass set: one object per API, lit by one blue core. blender -b -P glass.py -- <name|all> [spp] [outdir] [scale]
import bpy, bmesh, sys, math
a = sys.argv[sys.argv.index("--") + 1:]; WHICH = a[0]; SPP = int(a[1]) if len(a) > 1 else 128; OUT = a[2] if len(a) > 2 else "/tmp"; SC = float(a[3]) if len(a) > 3 else 1
ASSETS = __file__.rsplit("/", 2)[0] + "/assets/"
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
def rr(w, h, r, n=14):
    p = []
    for cx, cy, s in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 1), (-w / 2 + r, -h / 2 + r, 2), (w / 2 - r, -h / 2 + r, 3)): p += [(cx + r * math.cos((s + i / n) * math.pi / 2), cy + r * math.sin((s + i / n) * math.pi / 2)) for i in range(n + 1)]
    return p
def build(name):
    SPOTS = {}
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 14; S.cycles.transmission_bounces = 12; S.cycles.caustics_refractive = False; S.cycles.caustics_reflective = False
    HUB = name in ("hub", "hubm", "mark"); TALL = name == "hubm"; S.render.resolution_x, S.render.resolution_y = [int(v * SC) for v in ((1800, 800) if name == "hub" else (1000, 1060) if TALL else (1200, 1200) if name == "mark" else (1000, 960))]; S.view_settings.view_transform = "Standard"
    W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = lin("#0A1024"); W.node_tree.nodes["Background"].inputs[1].default_value = 1
    def glass(rough=.06, tint="#C9D6F5", ior=1.45):
        m = bpy.data.materials.new("g"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(tint); b.inputs["Roughness"].default_value = rough; b.inputs["Transmission Weight"].default_value = 1; b.inputs["IOR"].default_value = ior; return m
    def glow(c="#2A66FF", s=7):
        m = bpy.data.materials.new("e"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0, 0, 0, 1); b.inputs["Emission Color"].default_value = lin(c); b.inputs["Emission Strength"].default_value = s; return m
    def lit(top="#6FA2FF", low="#1238C8", s=1.25, span=1.0):
        m = glow(s=s); n = m.node_tree.nodes; L = m.node_tree.links; g = n.new("ShaderNodeTexCoord"); x = n.new("ShaderNodeSeparateXYZ"); a = n.new("ShaderNodeMath"); a.operation = "MULTIPLY_ADD"; a.inputs[1].default_value = .5 / span; a.inputs[2].default_value = .5; c = n.new("ShaderNodeValToRGB"); c.color_ramp.elements[0].color = lin(low); c.color_ramp.elements[1].color = lin(top)
        L.new(g.outputs["Object"], x.inputs[0]); L.new(x.outputs["Y"], a.inputs[0]); L.new(a.outputs[0], c.inputs[0]); L.new(c.outputs[0], n["Principled BSDF"].inputs["Emission Color"]); return m
    def metal(c="#0B0F1E", r=.28):
        m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(c); b.inputs["Metallic"].default_value = .9; b.inputs["Roughness"].default_value = r; return m
    root = bpy.data.objects.new("root", None); S.collection.objects.link(root)
    def solid(pts, z, t, m, bev=.03, loc=(0, 0), rot=0, tilt=(0, 0)):
        me = bpy.data.meshes.new("p"); bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, -t / 2)) for x, y in pts]); g = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, t), verts=[v for v in g["geom"] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new("p", me); S.collection.objects.link(o); me.materials.append(m); o.parent = root; o.location = (loc[0], loc[1], z); o.rotation_euler = (tilt[0], tilt[1], rot)
        for p in me.polygons: p.use_smooth = True
        if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 6; b.limit_method = "ANGLE"; b.angle_limit = math.radians(40); w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True
        return o
    def tube(pts, z, r, m):
        c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6; s = c.splines.new("POLY"); s.points.add(len(pts) - 1)
        for i, (x, y) in enumerate(pts): s.points[i].co = (x, y, z, 1)
        c.use_fill_caps = True; c.materials.append(m); o = bpy.data.objects.new("t", c); S.collection.objects.link(o); o.parent = root; return o
    def ball(x, y, z, r, m):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=64, ring_count=32); o = bpy.context.object; o.data.materials.append(m); o.parent = root; bpy.ops.object.shade_smooth(); return o
    def screen(z, w, h, img, s=.9):
        me = bpy.data.meshes.new("s"); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], "uv", q) for i, q in enumerate(((0, .12), (1, .12), (1, .88), (0, .88)))]; m = glow(s=s); t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(ASSETS + img); m.node_tree.links.new(t.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Emission Color"]); o = bpy.data.objects.new("s", me); S.collection.objects.link(o); me.materials.append(m); o.parent = root; o.location = (0, 0, z); return o
    G, F, E, D = glass(), glass(.28, "#AFC3F5"), glow(), metal()
    yaw, pitch = -.5, .3
    if name == "email": solid(rr(2.44, 1.7, .1), -.34, .05, lit("#C4D7FF", "#1F5BFF", 1.1, .8), .015, loc=(0, .4)); solid(rr(2.9, 1.9, .2), 0, .2, F, .06); tube([(-1.3, .78), (-.12, -.12), (0, -.17), (.12, -.12), (1.3, .78)], .13, .022, glow("#CFE0FF", 1.1))
    if name == "tracking": solid(rr(1.9, 1.9, .12), 0, 1.9, G, .08); solid(rr(.92, .92, .08), 0, .92, lit(span=.5), .05); yaw, pitch = -.68, .5
    if name == "image": [solid(rr(2.4, 1.7, .16), z, .08, F if z < .1 else G, .03) for z in (-.85, -.42)]; screen(.02, 2.2, 1.5, "mug.jpg"); solid(rr(2.4, 1.7, .16), .08, .08, G, .03); solid(rr(2.4, 1.7, .16), -1.2, .04, lit(s=1.1), .01)
    if name == "shield":
        def bz(p0, p1, p2, p3, n=26): return [tuple((1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t * t * p2[i] + t ** 3 * p3[i] for i in (0, 1)) for t in [k / n for k in range(n)]]
        H = bz((0, 1.3), (.3, 1.12), (.66, 1.0), (.98, .98)) + bz((.98, .98), (1.06, .98), (1.1, .92), (1.1, .84), 8) + bz((1.1, .84), (1.12, -.2), (.86, -.92), (0, -1.36)); P = H + [(0, -1.36)] + [(-x, y) for x, y in reversed(H[1:])]
        solid(P, 0, .42, G, .12); solid([(x * .72, y * .72) for x, y in P], -.3, .08, lit(span=.95), .02); tube([(-.36, .02), (-.08, -.28), (.42, .34)], .27, .05, glow("#FFFFFF", 1.2))
    if name == "payment": solid(rr(2.9, 1.8, .18), -.55, .1, F, .04, loc=(.26, .34), rot=-.12); solid(rr(2.9, 1.8, .18), 0, .14, G, .05); solid(rr(2.86, .34, .01), -.02, .05, lit(span=.2), 0, loc=(0, .42)); solid(rr(.46, .34, .06), .09, .04, glow("#BFD3FF", .9), .01, loc=(-1.02, -.2)); tube([(-1.22, -.62), (-.2, -.62)], .09, .02, glow("#BFD3FF", .9))
    if name == "sms": solid(rr(2.3, 1.05, .46), -.4, .22, F, .08, loc=(-.42, .56)); solid(rr(2.5, 1.05, .46), .15, .24, glass(.22, "#5C8BFF"), .08, loc=(.42, -.5)); solid(rr(2.1, .68, .3), -.16, .06, lit(span=.35), .01, loc=(.42, -.5)); [ball(x, .56, -.2, .075, glow("#FFFFFF", 1)) for x in (-.76, -.42, -.08)]
    if HUB:  # the ShellHub mark in thick glass, its bars lit, six dark parts docked around it
        solid(rr(2.5, 2.5, .26), 0, .5, G, .1); X = lambda v: (v - 500) / 1000 * 2.3
        for x0, x1 in ((201, 320.6), (679.4, 799)): solid([(X(x0), X(178)), (X(x1), X(178)), (X(x1), X(822)), (X(x0), X(822))], -.06, .16, lit("#FFFFFF", "#BCD0FF", 1.05, .8), .02)
        solid([(X(317.6), -X(630.1)), (X(682.4), -X(498.7)), (X(682.4), -X(369.9)), (X(317.6), -X(501.3))], -.06, .12, lit("#BCD0FF", "#6F9CFF", 1, .3), .01); solid(rr(2.3, 2.3, .2), -.32, .06, lit("#4C86FF", "#0F35C2", 1.1, 1.1), .01)
        W2 = glow("#CFE0FF", 1.15); circ = lambda x, y, q, n=24: [(x + q * math.cos(k * math.tau / n), y + q * math.sin(k * math.tau / n)) for k in range(n + 1)]
        I = {"mail": [[(-1, .68), (1, .68), (1, -.68), (-1, -.68), (-1, .68), (0, -.12), (1, .68)]], "box": [[(0, 1), (.9, .5), (.9, -.5), (0, -1), (-.9, -.5), (-.9, .5), (0, 1)], [(-.9, .5), (0, 0), (.9, .5)], [(0, 0), (0, -1)]], "photo": [[(-1, .78), (1, .78), (1, -.78), (-1, -.78), (-1, .78)], [(-1, -.4), (-.35, .15), (.2, -.35), (.5, -.05), (1, -.45)], circ(.48, .34, .16)], "shield": [[(0, 1), (.85, .66), (.85, -.05), (.55, -.62), (0, -1), (-.55, -.62), (-.85, -.05), (-.85, .66), (0, 1)], [(-.35, 0), (-.06, -.28), (.4, .28)]], "card": [[(-1, .68), (1, .68), (1, -.68), (-1, -.68), (-1, .68)], [(-1, .22), (1, .22)], [(-.7, -.3), (-.2, -.3)]], "chat": [[(-1, .75), (1, .75), (1, -.45), (-.2, -.45), (-.62, -.95), (-.62, -.45), (-1, -.45), (-1, .75)], [(-.5, .15), (.5, .15)]]}
        for (x, y), k in zip(((-1.75, 2.55), (0, 2.55), (1.75, 2.55), (-1.75, -2.55), (0, -2.55), (1.75, -2.55)) if TALL else ((-2.75, 1.02), (-4.7, 0), (-2.75, -1.02), (2.75, 1.02), (4.7, 0), (2.75, -1.02)) if name == "hub" else (), I):
            solid(rr(1.4, 1.4, .24), 0, .26, F, .07, loc=(x, y)); solid(rr(1.2, 1.2, .2), -.34, .04, lit("#2F5FE0", "#0A1B52", .5, .6), .01, loc=(x, y))
            for q in I[k]: tube([(x + u * .3, y + v * .3) for u, v in q], .16, .017, W2)
            g = lambda v, d: v - math.copysign(d, v); wire = [(x, g(y, .7)), (x, g(y, .98)), (g(x, abs(x) - .6) if x else 0, g(y, .98)), (g(x, abs(x) - .6) if x else 0, math.copysign(1.25, y))] if TALL else [(g(x, .7), y), (math.copysign(1.25, x), y)]
            tube(wire, -.1, .012, glow("#5C8BFF", 1.2)); SPOTS[k] = ((x, y - .7, 0), [(u, v, -.1) for u, v in wire])
        yaw = 0 if TALL else -.24 if name == "hub" else -.62
    root.rotation_euler = (pitch * -1 + .0, 0, 0); root.rotation_mode = "XYZ"; root.rotation_euler = (-pitch, yaw, 0) if name != "tracking" else (pitch, yaw, 0)
    if name != "tracking": root.rotation_euler = (-.22, yaw, .06) if name != "mark" else (-.42, yaw, .16)
    root.location.x = {'payment': -.1, 'image': -.24, 'sms': -.08}.get(name, 0); root.scale = [.9 if name == 'payment' else 1] * 3
    def area(loc, size, power, col="#FFFFFF"):
        l = bpy.data.lights.new("l", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = lin(col)[:3]; o = bpy.data.objects.new("l", l); S.collection.objects.link(o); o.location = loc; from mathutils import Vector; o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if HUB: area((-6, 6, 4), (1, 7), 420, "#DCE7FF"); area((7.5, 2, -4), (1, 9), 420, "#5C8BFF"); area((0, 8, -1), (12, .6), 420)
    else: area((-3.6, 3.2, 1.5), (.5, 4), 120, "#DCE7FF"); area((4, 1, -2.2), (.5, 5), 210, "#5C8BFF"); area((0, 5, -1), (5, .5), 130); area((1.5, -4, 2), (4, .4), 24, "#5C8BFF")
    c = bpy.data.cameras.new("c"); c.lens = 176 if name == "mark" else 106 if TALL else 74 if name == "hub" else 112 if name not in ("tracking", "shield") else 98; o = bpy.data.objects.new("c", c); S.collection.objects.link(o); o.location = (0, 0, 26 if HUB else 13); S.camera = o; c.shift_y = 0 if HUB else -.1
    if HUB:  # where the page puts the names and the running light, in % of the picture
        from bpy_extras.object_utils import world_to_camera_view as see; from mathutils import Vector; import json; bpy.context.view_layer.update(); at = lambda q: [round(100 * v, 2) for v in (lambda e: (e.x, 1 - e.y))(see(S, o, root.matrix_world @ Vector(q)))]
        json.dump({k: {"label": at(l), "wire": [at(q) for q in w]} for k, (l, w) in SPOTS.items()}, open(f"{OUT}/{name}.json", "w"))
    if len(a) > 4:  # every pose of the tilt: "yawsxpitches", for the pointer to turn the object (tilt.py makes the sheet)
        import os; from mathutils import Matrix; nx, ny = map(int, a[4].split("x")); base = root.rotation_euler.to_matrix().to_4x4(); spot0 = root.matrix_world.translation.copy(); sc = root.scale.copy(); root.rotation_mode = "QUATERNION"; S.render.use_persistent_data = True; os.makedirs(f"{OUT}/{name}", exist_ok=True); poses = {}
        AX, AY = (9, 5) if name == "hub" else (17, 9)
        for j in range(ny):
            for i in range(nx):
                u, v = 2 * i / (nx - 1) - 1, 2 * j / (ny - 1) - 1; root.rotation_quaternion = (Matrix.Rotation(math.radians(AX * u), 4, "Y") @ Matrix.Rotation(math.radians(AY * v), 4, "X") @ base).to_quaternion(); bpy.context.view_layer.update()
                if HUB: poses[f"{i},{j}"] = {k: at(l) for k, (l, w) in SPOTS.items()}
                S.render.filepath = f"{OUT}/{name}/{j}-{i:02d}.png"; bpy.ops.render.render(write_still=True)
        if HUB: json.dump(poses, open(f"{OUT}/{name}/poses.json", "w"))
        return
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True)
for n in (["email", "tracking", "image", "shield", "payment", "sms", "hub", "hubm", "mark"] if WHICH == "all" else [WHICH]): build(n)
