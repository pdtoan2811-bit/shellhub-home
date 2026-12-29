# The ShellHub wordmark in glass, once dark and once lit, for the footer. blender -b -P word.py -- [spp] [outdir] [scale]
import bpy, sys, math; from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]; SPP = int(a[0]); OUT = a[1]; SC = float(a[2]); SVG = __file__.rsplit("/", 2)[0] + "/assets/shellhub-logo-on-ink.svg"
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils; addon_utils.enable("io_curve_svg")
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.max_bounces = 12; S.cycles.transmission_bounces = 10; S.cycles.caustics_refractive = S.cycles.caustics_reflective = False; S.view_settings.view_transform = "Standard"; S.render.resolution_x, S.render.resolution_y = int(2880 * SC), int(760 * SC)
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = lin("#0A1024")
def mat(**k):
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    for q, v in k.items(): b.inputs[q.replace("_", " ")].default_value = v
    return m
bpy.ops.import_curve.svg(filepath=SVG); C = [o for o in S.objects if o.type == "CURVE"]; bpy.context.view_layer.update()
P = [o.matrix_world @ Vector(v) for o in C for v in o.bound_box]; x0, x1 = min(p.x for p in P), max(p.x for p in P); y0, y1 = min(p.y for p in P), max(p.y for p in P); k = 10 / (x1 - x0); print("CURVES", len(C), x0, x1, y0, y1)
glass = mat(Base_Color=lin("#CBD8F7"), Roughness=.05, Transmission_Weight=1, IOR=1.45); cores = []
for i, o in enumerate(sorted(C, key=lambda o: min((o.matrix_world @ Vector(v)).x for v in o.bound_box))):
    hub = i >= 5; o.scale = [q * k for q in o.scale]; o.location = (-(x0 + x1) / 2 * k, -(y0 + y1) / 2 * k, 0); d = o.data; d.dimensions = "2D"; d.fill_mode = "BOTH"; u = o.scale.x
    c = o.copy(); c.data = d.copy(); S.collection.objects.link(c)
    d.materials.clear(); d.materials.append(glass); d.extrude = .17 / u; d.bevel_depth = .022 / u; d.bevel_resolution = 4; d.offset = -.022 / u; d.resolution_u = 24
    m = mat(Base_Color=(0, 0, 0, 1), Emission_Color=lin("#3F7BFF" if hub else "#C9DAFF"), Emission_Strength=1); n = m.node_tree.nodes; L = m.node_tree.links; t = n.new('ShaderNodeNewGeometry'); x = n.new('ShaderNodeSeparateXYZ'); e = n.new('ShaderNodeMapRange'); e.inputs[1].default_value = -.9; e.inputs[2].default_value = .9; g = n.new('ShaderNodeValToRGB'); g.color_ramp.elements[0].color = lin('#1238C8' if hub else '#6F9CFF'); g.color_ramp.elements[1].color = lin('#6FA2FF' if hub else '#FFFFFF'); L.new(t.outputs['Position'], x.inputs[0]); L.new(x.outputs['Y'], e.inputs[0]); L.new(e.outputs[0], g.inputs[0]); L.new(g.outputs[0], n['Principled BSDF'].inputs['Emission Color']); c.data.materials.clear(); c.data.materials.append(m); c.data.extrude = .03 / u; c.data.offset = -.035 / u; c.data.resolution_u = 24; c.location.z = -.1; cores.append((m, hub))
def area(loc, size, power, col="#FFFFFF"):
    l = bpy.data.lights.new("l", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = lin(col)[:3]; o = bpy.data.objects.new("l", l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area((-6, 5, 3), (1.2, 6), 420, "#DCE7FF"); area((7, 2, -3), (1, 8), 420, "#5C8BFF"); area((0, 6, -.6), (14, .5), 420); area((0, -5, 2), (12, .4), 90, "#5C8BFF")
c = bpy.data.cameras.new("c"); c.lens = 58; o = bpy.data.objects.new("c", c); S.collection.objects.link(o); o.location = (0, -5.2, 17); o.rotation_euler = (Vector((0, -.02, 0)) - o.location).to_track_quat("-Z", "Y").to_euler(); S.camera = o
for name, s in (("word-off", .05), ("word-on", 1.1)):
    for m, hub in cores: m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = s * (1.25 if hub else .95)
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True)
