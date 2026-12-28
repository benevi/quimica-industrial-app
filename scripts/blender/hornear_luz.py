# Luz precalculada (horneada) del suelo y de la entreplanta: sombra de los equipos y oclusión ambiental, calculadas con
# Cycles a partir de la escena real del simulador.
#
#   npm run dev   (en otra terminal)
#   node scripts/blender/exportar-escena.mjs /tmp/escena.glb
#   blender -b -P scripts/blender/hornear_luz.py -- /tmp/escena.glb public/planta
#
# Sale public/planta/luz-suelo.jpg y luz-chapa.jpg: en gris, 1 = tan iluminado como un suelo al aire libre y 0 = sin
# luz. El código (texturas.ts) multiplica por ella la luz del suelo y de la chapa, buscando cada punto por su x y su z.
# Las luces imitan las de la escena (Escena.tsx): sol principal desde (6, 12, 8), otro débil desde (−8, 6, −4) y cielo.
# Si cambia la disposición de los equipos, hay que volver a hornear.

import math
import sys

import bpy
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
ESCENA, SALIDA = args[0], args[1]

# Zonas que se hornean (coordenadas de la escena, x y z): las mismas que LUZ en texturas.ts
ZONAS = {
    "suelo": {"min": (-8.0, -5.9), "tam": (16.0, 13.0), "y": 0.0, "px": (1024, 832)},
    "chapa": {"min": (-4.4, -2.45), "tam": (8.8, 4.85), "y": 3.2, "px": (1024, 564)},
}


def B(x, y, z):
    return (x, -z, y)


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ESCENA)
esc = bpy.context.scene
esc.render.engine = "CYCLES"
esc.cycles.device = "CPU"
esc.cycles.samples = 96
esc.cycles.use_denoising = False  # el Blender de Ubuntu viene sin OpenImageDenoise: con él activo, Cycles devuelve negro
esc.cycles.max_bounces = 3
esc.cycles.diffuse_bounces = 2
esc.render.bake.margin = 6

# Cielo uniforme y dos soles, como las luces de la escena
mundo = bpy.data.worlds.new("cielo")
esc.world = mundo
mundo.use_nodes = True
fondo = mundo.node_tree.nodes["Background"]
fondo.inputs["Color"].default_value = (0.86, 0.9, 0.95, 1)
fondo.inputs["Strength"].default_value = 0.7 / math.pi + 0.08


def sol(nombre, desde, fuerza):
    datos = bpy.data.lights.new(nombre, "SUN")
    datos.energy = fuerza
    datos.angle = math.radians(8)  # sombras algo suaves, como en una nave con luz difusa
    ob = bpy.data.objects.new(nombre, datos)
    esc.collection.objects.link(ob)
    d = -Vector(B(*desde)).normalized()
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


sol("sol", (6, 12, 8), 1.15)
sol("sol2", (-8, 6, -4), 0.35)


def plano(nombre, zona, desplaz=(0.0, 0.0), y=None):
    """Plano horizontal con UV = (x − x0) / ancho, (z − z0) / fondo, como lo busca el código."""
    x0, z0 = zona["min"]
    w, h = zona["tam"]
    yy = zona["y"] + 0.002 if y is None else y
    me = bpy.data.meshes.new(nombre)
    nx, nz = 64, 52
    verts, caras, uvs = [], [], []
    for j in range(nz + 1):
        for i in range(nx + 1):
            x = x0 + w * i / nx + desplaz[0]
            z = z0 + h * j / nz + desplaz[1]
            verts.append(B(x, yy, z))
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i
            caras.append((a, a + 1, a + nx + 2, a + nx + 1))
    me.from_pydata(verts, [], caras)
    me.update()
    capa = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for li in poly.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            x, z = v.x - desplaz[0], -v.y - desplaz[1]
            capa.data[li].uv = ((x - x0) / w, (z - z0) / h)
    # Normal hacia arriba
    for poly in me.polygons:
        if poly.normal.z < 0:
            poly.flip()
    ob = bpy.data.objects.new(nombre, me)
    esc.collection.objects.link(ob)
    return ob


def hornear(ob, px):
    mat = bpy.data.materials.new(ob.name)
    mat.use_nodes = True
    nodos = mat.node_tree.nodes
    nodos["Principled BSDF"].inputs["Base Color"].default_value = (0.45, 0.47, 0.5, 1)
    nodos["Principled BSDF"].inputs["Roughness"].default_value = 0.9
    img = bpy.data.images.new(ob.name, px[0], px[1], float_buffer=True)
    tex = nodos.new("ShaderNodeTexImage")
    tex.image = img
    nodos.active = tex
    ob.data.materials.clear()
    ob.data.materials.append(mat)
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=6)
    a = np.zeros(px[0] * px[1] * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(px[1], px[0], 4)[..., :3].mean(axis=2)


def suavizar(a, pasos=2):
    k = np.array([1, 4, 6, 4, 1], dtype=np.float32)
    k /= k.sum()
    for _ in range(pasos):
        for eje in (0, 1):
            p = np.pad(a, [(2, 2) if e == eje else (0, 0) for e in (0, 1)], mode="edge")
            a = sum(np.take(p, range(d, d + a.shape[eje]), axis=eje) * k[d] for d in range(5))
    return a


# Referencia: un trozo de suelo lejos de la planta, al aire libre
ref_ob = plano("referencia", {"min": (0, 0), "tam": (4, 4), "y": 0.0}, desplaz=(150, 150))
ref = float(np.median(hornear(ref_ob, (32, 32))))
print("referencia", ref)

# El suelo de la escena no viene en el glTF (es lo que se hornea); el plano del suelo hace de suelo para los rebotes
for nombre, zona in ZONAS.items():
    ob = plano("hornear_" + nombre, zona)
    a = suavizar(hornear(ob, zona["px"])) / ref
    a = np.clip(a, 0, 1)
    print(nombre, "min", float(a.min()), "media", float(a.mean()))
    out = bpy.data.images.new("luz-" + nombre, zona["px"][0], zona["px"][1], alpha=False)
    out.colorspace_settings.name = "Non-Color"
    px = np.ones((zona["px"][1], zona["px"][0], 4), dtype=np.float32)
    px[..., 0] = px[..., 1] = px[..., 2] = a
    out.pixels.foreach_set(px.ravel())
    out.update()
    out.file_format = "JPEG"
    out.save(filepath=f"{SALIDA}/luz-{nombre}.jpg", quality=88)
    # Este plano se queda: hace de suelo (o de chapa) en lo que se hornee después
print("OK hornear_luz")
