# SMR Tech · Horneado de iluminación (lightmaps) con Blender Cycles
# Uso:  blender -b -P hornear.py -- [muestras] [division_resolucion]
#   ej: blender -b -P hornear.py -- 1024 1
# Lee escena.glb y luces.json de esta carpeta y deja los mapas en ./lm/
import bpy, json, sys, os, math, time
import numpy as np

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SAMPLES = int(argv[0]) if len(argv) > 0 else 1024
DIV = int(argv[1]) if len(argv) > 1 else 1
D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, "lm"); os.makedirs(OUT, exist_ok=True)
RES = {"LM_floor": 2048, "LM_ceil": 1024, "LM_wallB": 1024, "LM_wallL": 1024, "LM_wallR": 1024}
t0 = time.time()

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D, "escena.glb"))
sc = bpy.context.scene

# ---------- GPU (OptiX > CUDA > HIP > CPU) ----------
dev = "NONE"
try:
    pr = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            pr.compute_device_type = t
            pr.get_devices()
            if any(d.type == t for d in pr.devices):
                dev = t
                break
        except Exception:
            pass
    for d in pr.devices:
        d.use = (d.type == dev)
except Exception as e:
    print("Sin preferencias de Cycles:", e)
sc.render.engine = "CYCLES"
sc.cycles.device = "GPU" if dev != "NONE" else "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.max_bounces = 6
sc.cycles.diffuse_bounces = 4
sc.cycles.use_denoising = False
print(">> Dispositivo:", dev, "| muestras:", SAMPLES)

# ---------- materiales: rehacer desde los datos exportados ----------
def g(m, k, d):
    try:
        v = m.get(k)
        return list(v) if v is not None and hasattr(v, "__len__") else (v if v is not None else d)
    except Exception:
        return d
for m in bpy.data.materials:
    c = g(m, "c", None)
    if c is None:
        continue
    e = g(m, "e", [0, 0, 0]); al = g(m, "al", 1.0)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (c[0], c[1], c[2], 1)
    b.inputs["Roughness"].default_value = float(g(m, "rough", .8))
    b.inputs["Metallic"].default_value = float(g(m, "metal", 0))
    b.inputs["Alpha"].default_value = float(al)
    if max(e) > 0:
        b.inputs["Emission Color" if "Emission Color" in b.inputs else "Emission"].default_value = (e[0], e[1], e[2], 1)
        b.inputs["Emission Strength"].default_value = 1.0
    nt.links.new(b.outputs[0], o.inputs[0])

# ---------- luces (misma escala que three.js: W = 4π·cd) ----------
for ob in [o for o in bpy.data.objects if o.type == "LIGHT"]:
    bpy.data.objects.remove(ob, do_unlink=True)
L = json.load(open(os.path.join(D, "luces.json")))
def gl2bl(p):  # glTF (Y arriba) -> Blender (Z arriba)
    return (p[0], -p[2], p[1])
world = bpy.data.worlds.new("W"); sc.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.01, 0.008, 0.02, 1); bg.inputs[1].default_value = 1
from mathutils import Vector
for l in L:
    col = l["color"]; I = l["intensity"]
    if l["type"] == "HemisphereLight":
        continue  # luz ambiente falsa: en el horneado la sustituye la luz rebotada real
    if l["type"] == "PointLight":
        d = bpy.data.lights.new("p", "POINT"); d.energy = 4 * math.pi * I; d.shadow_soft_size = .15
    elif l["type"] == "SpotLight":
        d = bpy.data.lights.new("s", "SPOT"); d.energy = 4 * math.pi * I; d.spot_size = 2 * l.get("angle", .8); d.spot_blend = l.get("penumbra", .5); d.shadow_soft_size = .08
    elif l["type"] == "DirectionalLight":
        d = bpy.data.lights.new("d", "SUN"); d.energy = I; d.angle = .05
    else:
        continue
    d.color = col
    ob = bpy.data.objects.new(d.name, d); sc.collection.objects.link(ob)
    ob.location = gl2bl(l["pos"])
    if "target" in l:
        v = Vector(gl2bl(l["target"])) - Vector(ob.location)
        ob.rotation_euler = v.to_track_quat("-Z", "Y").to_euler()

# ---------- horneado ----------
sc.render.bake.use_pass_direct = True
sc.render.bake.use_pass_indirect = True
sc.render.bake.use_pass_color = False
sc.render.bake.margin = 16
res = {}
def blur(a, r=2):
    k = np.ones(2 * r + 1) / (2 * r + 1)
    for ax in (0, 1):
        a = np.apply_along_axis(lambda m: np.convolve(np.pad(m, r, mode="edge"), k, "valid"), ax, a)
    return a
for name, size in RES.items():
    ob = bpy.data.objects.get(name)
    if ob is None:
        ob = next((o for o in bpy.data.objects if o.name.startswith(name)), None)
    if ob is None or ob.type != "MESH":
        print("!! No encuentro", name); continue
    size //= DIV
    img = bpy.data.images.new(name, size, size, float_buffer=True)
    m = ob.active_material.copy(); ob.active_material = m
    n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = img
    for x in m.node_tree.nodes: x.select = False
    n.select = True; m.node_tree.nodes.active = n
    bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    t1 = time.time()
    bpy.ops.object.bake(type="DIFFUSE")
    a = np.array(img.pixels[:], dtype=np.float32).reshape(size, size, 4)[:, :, :3]
    a = np.stack([blur(a[:, :, i]) for i in range(3)], -1)
    s = float(np.percentile(a.max(-1), 99.7)) or 1.0
    enc = np.clip(a / s, 0, 1) ** (1 / 2.2)
    out = np.concatenate([enc, np.ones((size, size, 1), np.float32)], -1)
    im2 = bpy.data.images.new(name + "_png", size, size); im2.colorspace_settings.name = "Non-Color"
    im2.pixels = out.ravel(); im2.filepath_raw = os.path.join(OUT, name + ".png"); im2.file_format = "PNG"; im2.save()
    res[name] = round(s, 5)
    print(">> %s %dpx listo en %.0fs (escala %.4f)" % (name, size, time.time() - t1, s))
json.dump({"scale": res, "k": 2.2, "samples": SAMPLES, "device": dev}, open(os.path.join(OUT, "lm.json"), "w"), indent=1)
print(">> TERMINADO en %.0f s. Mapas en: %s" % (time.time() - t0, OUT))
