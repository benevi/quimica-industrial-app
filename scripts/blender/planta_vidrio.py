# Modelos de la planta de vidrio en 3D, hechos con Blender por código para poder rehacerlos.
#
#   node scripts/blender/datos.mjs > /tmp/datos.json
#   blender -b -P scripts/blender/planta_vidrio.py -- /tmp/datos.json public/planta
#
# Sale:
#   r501.glb   nodos «R-501» (brida de la tapa con su corona de abrazaderas y las tubuladuras de las bocas) y «M-501»
#              (motorreductor del agitador con su linterna). Coordenadas de la escena: se coloca en el origen.
#   esfera.glb nodo «esfera»: bridas azules del cuello y de la salida y soporte de tubo de inoxidable hasta la
#              entreplanta. Centrado en el centro de la esfera (el vidrio y el líquido los dibuja el código).
#
# Como en las fotos de referencia de Victor (reactor vitrificado CE de dos piezas, ficha 3V Tech CE 6300: «two pieces
# execution with clamped top cover»): tapa y cuerpo azules, abrazaderas de acero, inoxidable pulido y bridas azules en el
# vidrio. Todo genérico y ficticio: sin rótulos ni marcas.
#
# Los materiales llevan nombre (inox, azul, azul_ptfe, junta, negro): el código los cambia por los suyos, para que la luz
# y las texturas sean las de la escena. Las piezas que se mueven (agitador, líquido, tapa de la boca) siguen en código.

import json
import math
import sys

import bmesh
import bpy

args = sys.argv[sys.argv.index("--") + 1 :]
DATOS = json.load(open(args[0]))
SALIDA = args[1]

R = DATOS["R"]
Y_TAPA = DATOS["yTapa"]


# ───────────── Utilidades ─────────────


def B(x, y, z):
    """Punto de la escena (y hacia arriba, three.js) en coordenadas de Blender (z hacia arriba)."""
    return (x, -z, y)


def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()


MATS = {}


def material(nombre, color, metal, rugosidad):
    if nombre in MATS:
        return MATS[nombre]
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rugosidad
    MATS[nombre] = m
    return m


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


def mats():
    return {
        "inox": material("inox", srgb("#c9ced6"), 1.0, 0.22),
        "azul": material("azul", srgb("#1f4fa6"), 0.1, 0.3),
        "azul_ptfe": material("azul_ptfe", srgb("#22408a"), 0.0, 0.45),
        "junta": material("junta", srgb("#eceae4"), 0.0, 0.6),
        "negro": material("negro", srgb("#24282f"), 0.2, 0.55),
    }


def objeto(nombre, bm, mat, padre=None, suave=False):
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    if suave:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(ob)
    if padre:
        ob.parent = padre
    return ob


def vacio(nombre, padre=None, pos=(0, 0, 0)):
    ob = bpy.data.objects.new(nombre, None)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = pos
    if padre:
        ob.parent = padre
    return ob


def caja(sx, sy, sz, centro=(0, 0, 0)):
    """Caja en coordenadas de la escena: sx (x), sy (alto), sz (z)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sz, sy), verts=bm.verts)
    bmesh.ops.translate(bm, vec=B(*centro), verts=bm.verts)
    return bm


def cilindro(r, h, seg=24, centro=(0, 0, 0), r2=None):
    """Cilindro vertical (eje y de la escena)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    bmesh.ops.translate(bm, vec=B(*centro), verts=bm.verts)
    return bm


def torno(perfil, phi0=0.0, largo=2 * math.pi, seg=64, tapas=True):
    """
    Pieza de revolución alrededor del eje y de la escena a partir de un perfil cerrado [(r, y)], entre los ángulos
    phi0 y phi0 + largo con el mismo criterio que LatheGeometry de three.js (x = r·sen φ, z = r·cos φ). Si no da la
    vuelta entera, cierra los dos cortes.
    """
    completo = abs(largo - 2 * math.pi) < 1e-6
    n = seg if completo else seg + 1
    bm = bmesh.new()
    anillos = []
    for i in range(n):
        f = phi0 + largo * i / seg
        anillos.append([bm.verts.new(B(r * math.sin(f), y, r * math.cos(f))) for r, y in perfil])
    k = len(perfil)
    for i in range(seg):
        a, b = anillos[i], anillos[(i + 1) % n]
        for j in range(k):
            bm.faces.new((a[j], a[(j + 1) % k], b[(j + 1) % k], b[j]))
    if not completo and tapas:
        bm.faces.new(list(reversed(anillos[0])))
        bm.faces.new(anillos[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def rect(r0, r1, y0, y1):
    return [(r0, y0), (r1, y0), (r1, y1), (r0, y1)]


def biselar(ob, ancho=0.004, segmentos=2):
    m = ob.modifiers.new("bisel", "BEVEL")
    m.width = ancho
    m.segments = segmentos
    m.limit_method = "ANGLE"
    return ob


def aplicar(ob):
    """Aplica los modificadores a la malla, para que las copias la compartan (en el glTF va una sola vez)."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear()
    ob.data = me
    return ob


def girar_y(ob, ang):
    """Gira un objeto alrededor del eje y de la escena (z de Blender) con el criterio de three.js."""
    ob.rotation_euler = (0, 0, ang)


def exportar(nombre):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=f"{SALIDA}/{nombre}",
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_normals=True,
        export_texcoords=False,
        export_extras=False,
        export_cameras=False,
        export_lights=False,
    )


# ───────────── Abrazadera (C con tornillo) ─────────────


def abrazadera_malla(nombre, alto, fondo, ancho, M):
    """
    Abrazadera en C mirando hacia +x (hacia fuera) con su origen en el borde interior de las mordazas: espalda
    vertical por fuera, mordaza de arriba y de abajo hacia dentro, tornillo vertical con tuerca encima.
    """
    e = 0.028 * alto / 0.26  # grosor de las chapas
    bm = bmesh.new()
    partes = [
        caja(e, alto, ancho, (fondo - e / 2, 0, 0)),  # espalda
        caja(fondo, e, ancho, (fondo / 2, alto / 2 - e / 2, 0)),  # mordaza de arriba
        caja(fondo, e, ancho, (fondo / 2, -alto / 2 + e / 2, 0)),  # mordaza de abajo
    ]
    for p in partes:
        me = bpy.data.meshes.new("tmp")
        p.to_mesh(me)
        p.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    ob = objeto(nombre, bm, M["inox"])
    aplicar(biselar(ob, 0.003 * alto / 0.26))
    # Tornillo y tuerca (aparte, en acero oscuro)
    rt = 0.011 * alto / 0.26
    t = cilindro(rt, alto * 0.42, 10, (fondo * 0.45, alto / 2 + alto * 0.12, 0))
    tu = cilindro(rt * 2.0, alto * 0.08, 6, (fondo * 0.45, alto / 2 + alto * 0.02, 0))
    bm2 = bmesh.new()
    for p in (t, tu):
        me = bpy.data.meshes.new("tmp")
        p.to_mesh(me)
        p.free()
        bm2.from_mesh(me)
        bpy.data.meshes.remove(me)
    tornillo = objeto(nombre + "_tornillo", bm2, M["negro"])
    tornillo.parent = ob
    return ob


def corona(nombre, padre, centro, r_in, y, alto, n, M, angulos=None, fondo=None, ancho=None):
    """Anillo de abrazaderas alrededor de una brida (centro en coordenadas de la escena)."""
    fondo = fondo or alto * 0.55
    ancho = ancho or alto * 0.3
    base = abrazadera_malla(nombre + "_0", alto, fondo, ancho, M)
    grupo = vacio(nombre, padre, B(*centro))
    hechas = 0
    for i in range(n):
        f = 2 * math.pi * i / n + math.pi / n
        if angulos and not angulos(f):
            continue
        if hechas == 0:
            ob = base
        else:
            ob = base.copy()  # comparte la malla: en el glTF es una sola
            bpy.context.scene.collection.objects.link(ob)
            for h in base.children:
                c = h.copy()
                bpy.context.scene.collection.objects.link(c)
                c.parent = ob
        ob.parent = grupo
        # La abrazadera mira hacia +x; se lleva al ángulo f (x = r·sen f, z = r·cos f)
        ob.location = B(r_in * math.sin(f), y - centro[1], r_in * math.cos(f))
        ob.rotation_euler = (0, 0, f - math.pi / 2)
        hechas += 1
    return grupo


# ───────────── R-501 ─────────────


def reactor():
    limpiar()
    M = mats()
    r501 = vacio("R-501")
    phi0, largo = R["corteIni"], R["corteLen"]
    en_corte = lambda f: (f % (2 * math.pi)) >= phi0 + 0.06 and (f % (2 * math.pi)) <= phi0 + largo - 0.06  # noqa: E731

    # Brida de la tapa (CE: tapa embridada con abrazaderas) a la altura de la unión de la virola con la tapa
    yb = R["yc1"]
    re = R["r"] + 0.035  # radio exterior de la pared
    objeto("brida_cuerpo", torno(rect(re - 0.01, 1.17, yb - 0.075, yb), phi0, largo, 96), M["azul"], r501, True)
    objeto("junta", torno(rect(re - 0.01, 1.14, yb, yb + 0.008), phi0, largo, 96), M["junta"], r501, True)
    objeto("brida_tapa", torno(rect(re - 0.01, 1.17, yb + 0.008, yb + 0.083), phi0, largo, 96), M["azul"], r501, True)
    corona("abrazaderas", r501, (0, 0, 0), 1.11, yb + 0.004, 0.25, 32, M, angulos=en_corte, fondo=0.13, ancho=0.075)

    # Tubuladuras de las bocas: cuello azul (acero vitrificado pintado por fuera), brida azul, contrabrida de acero y
    # sus abrazaderas
    for b in DATOS["bocas"]:
        x, y, z = b["p"]
        rs = max(0.045, b["dn"] / 1000 * 0.62)
        alto = 0.16
        g = vacio("boca_" + b["id"], r501, B(x, 0, z))
        objeto("cuello_" + b["id"], cilindro(rs, alto + 0.04, 24, (0, y + (alto - 0.04) / 2, 0)), M["azul"], g, True)
        objeto("brida_" + b["id"], cilindro(rs * 2.0, 0.03, 32, (0, y + alto - 0.015, 0)), M["azul"], g, True)
        objeto("contrabrida_" + b["id"], cilindro(rs * 1.95, 0.025, 32, (0, y + alto + 0.016, 0)), M["inox"], g, True)
        corona("abr_" + b["id"], g, (0, 0, 0), rs * 1.55, y + alto, 0.09, 6 if b["dn"] < 100 else 8, M)

    # Mirilla y luz de mirilla: solo el cuello azul hasta la tapa (el visor y la lámpara los dibuja el código)
    for nombre, p in (("mirilla", DATOS["EQ"]["mirilla"]), ("luz", DATOS["EQ"]["luzMirilla"])):
        objeto("cuello_" + nombre, cilindro(0.1 if nombre == "mirilla" else 0.08, 0.08, 24, (p[0], p[1] - 0.03, p[2])), M["azul"], r501, True)

    # M-501: motorreductor del agitador sobre su boca central
    m501 = vacio("M-501")
    yt = Y_TAPA
    objeto("cuello_agitador", cilindro(0.3, 0.16, 48, (0, yt + 0.02, 0)), M["azul"], m501, True)
    objeto("brida_agitador", cilindro(0.42, 0.04, 48, (0, yt + 0.11, 0)), M["azul"], m501, True)
    objeto("contrabrida_agitador", cilindro(0.41, 0.03, 48, (0, yt + 0.145, 0)), M["inox"], m501, True)
    corona("abr_agitador", m501, (0, 0, 0), 0.33, yt + 0.125, 0.12, 10, M)
    # Linterna de acero: placa, cuatro columnas y aro de arriba (se ve el acoplamiento por dentro)
    objeto("linterna_base", cilindro(0.3, 0.03, 40, (0, yt + 0.175, 0)), M["inox"], m501, True)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        objeto(f"linterna_col{k}", cilindro(0.03, 0.4, 12, (0.24 * math.sin(a), yt + 0.39, 0.24 * math.cos(a))), M["inox"], m501, True)
    objeto("linterna_aro", cilindro(0.3, 0.04, 40, (0, yt + 0.61, 0)), M["inox"], m501, True)
    objeto("acoplamiento", cilindro(0.09, 0.18, 24, (0, yt + 0.4, 0)), M["negro"], m501, True)
    # Reductor (caja con aletas) y motor eléctrico vertical con su ventilador
    red = objeto("reductor", caja(0.56, 0.36, 0.48, (0, yt + 0.81, 0)), M["azul"], m501)
    biselar(red, 0.03, 3)
    objeto("reductor_tapa", cilindro(0.2, 0.06, 32, (0, yt + 1.02, 0)), M["azul"], m501, True)
    objeto("motor", cilindro(0.2, 0.52, 40, (0, yt + 1.31, 0)), M["azul"], m501, True)
    for k in range(5):
        objeto(f"motor_aleta{k}", cilindro(0.215, 0.018, 40, (0, yt + 1.12 + k * 0.09, 0)), M["azul"], m501, True)
    objeto("ventilador", cilindro(0.205, 0.16, 40, (0, yt + 1.65, 0), r2=0.17), M["azul"], m501, True)
    caja_b = objeto("caja_bornas", caja(0.16, 0.14, 0.12, (0.25, yt + 1.3, 0)), M["azul"], m501)
    biselar(caja_b, 0.01, 2)

    exportar("r501.glb")


# ───────────── Esferas HV-511 y HV-512 ─────────────


def esfera():
    limpiar()
    M = mats()
    r = DATOS["EQ"]["rEsfera"]
    yc = DATOS["EQ"]["hv511"][1]
    assert abs(DATOS["EQ"]["hv512"][1] - yc) < 1e-6, "las dos esferas tienen que estar a la misma altura"
    suelo = DATOS["yEntreplanta"] - yc  # la entreplanta, desde el centro de la esfera
    e = vacio("esfera")

    # Cuello de arriba: brida azul de vidrio (tipo QVF) con su contrabrida de acero y tornillos, y una tapa de
    # conexiones de acero encima
    yn = r + 0.1
    objeto("brida_cuello", torno(rect(0.09, 0.15, yn, yn + 0.035), seg=40), M["azul_ptfe"], e, True)
    objeto("contrabrida_cuello", cilindro(0.15, 0.025, 40, (0, yn + 0.05, 0)), M["inox"], e, True)
    for k in range(6):
        a = k * math.pi / 3 + math.pi / 6
        objeto(f"tornillo_cuello{k}", cilindro(0.008, 0.1, 8, (0.125 * math.sin(a), yn + 0.025, 0.125 * math.cos(a))), M["negro"], e)
    # Salida de abajo: brida azul y su contrabrida
    ys = -r - 0.085
    objeto("brida_salida", torno(rect(0.05, 0.095, ys, ys + 0.03), seg=32), M["azul_ptfe"], e, True)
    objeto("contrabrida_salida", cilindro(0.095, 0.02, 32, (0, ys - 0.012, 0)), M["inox"], e, True)

    # Soporte: aro de inoxidable con almohadilla azul donde apoya el vidrio, cuatro patas de tubo pulido hasta la
    # entreplanta con un arriostramiento y pies
    ya = -r * 0.55
    ra = math.sqrt(r * r - ya * ya)
    objeto("aro", torno([(ra + 0.012 + 0.018 * math.cos(t), ya + 0.018 * math.sin(t)) for t in [2 * math.pi * i / 12 for i in range(12)]], seg=48), M["inox"], e, True)
    objeto("almohadilla", torno(rect(ra - 0.012, ra + 0.006, ya - 0.012, ya + 0.016), seg=48), M["azul_ptfe"], e, True)
    rp = 0.5
    largo = ya - suelo
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        px, pz = rp * math.sin(a), rp * math.cos(a)
        objeto(f"pata{k}", cilindro(0.024, largo, 16, (px, suelo + largo / 2, pz)), M["inox"], e, True)
        objeto(f"pie{k}", cilindro(0.05, 0.015, 16, (px, suelo + 0.0075, pz)), M["inox"], e, True)
        # Brazo del aro a la pata
        brazo = objeto(f"brazo{k}", caja(rp - ra, 0.03, 0.03, ((rp + ra) / 2, ya, 0)), M["inox"], e)
        girar_y(brazo, a - math.pi / 2)
        brazo.location = (0, 0, 0)
        # Arriostramiento a media altura entre patas vecinas (cuadrado de lado rp·√2)
        b = a + math.pi / 4
        lado = rp * math.sqrt(2)
        d = rp * math.cos(math.pi / 4)
        for yy in (suelo + largo * 0.35, suelo + largo * 0.75):
            tr = objeto(f"riostra{k}_{yy:.2f}", cilindro(0.016, lado, 12, (0, 0, 0)), M["inox"], e, True)
            # El cilindro (eje z de Blender) se tumba con el giro en x y se orienta en la tangente con el giro en z
            tr.rotation_euler = (math.pi / 2, 0, b + math.pi / 2)
            tr.location = B(d * math.sin(b), yy, d * math.cos(b))
    exportar("esfera.glb")


reactor()
esfera()
print("OK planta_vidrio")
