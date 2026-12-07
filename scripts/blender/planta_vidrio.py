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
#   equipos.glb un nodo por equipo, cada uno en las coordenadas del grupo que lo dibuja en el código: «E-521» (local del
#              condensador, sin inclinar), «E-521-bastidor» (escena), «D-524» (base del vidrio), «FN-551», «C-552»,
#              «T-541» y «P-531» (suelo bajo su eje).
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


# ───────────── Más utilidades (resto de equipos) ─────────────


def torno_x(perfil, phi0=0.0, largo=2 * math.pi, seg=48):
    """Pieza de revolución alrededor del eje x de la escena a partir de un perfil [(r, x)]; φ = 0 abajo (−y)."""
    completo = abs(largo - 2 * math.pi) < 1e-6
    n = seg if completo else seg + 1
    bm = bmesh.new()
    anillos = []
    for i in range(n):
        f = phi0 + largo * i / seg
        anillos.append([bm.verts.new(B(x, -r * math.cos(f), r * math.sin(f))) for r, x in perfil])
    k = len(perfil)
    for i in range(seg):
        a, b = anillos[i], anillos[(i + 1) % n]
        for j in range(k):
            bm.faces.new((a[j], a[(j + 1) % k], b[(j + 1) % k], b[j]))
    if not completo:
        bm.faces.new(list(reversed(anillos[0])))
        bm.faces.new(anillos[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # Si el perfil va al revés (piezas en espejo), las caras quedan hacia dentro: se les da la vuelta
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return bm


def anillo_x(r0, r1, x0, x1, seg=48):
    return torno_x([(r0, x0), (r1, x0), (r1, x1), (r0, x1)], seg=seg)


def barra(p0, p1, r, seg=12):
    """Cilindro entre dos puntos de la escena (tubos de la estructura, riostras, tornillos)."""
    from mathutils import Vector

    a, b = Vector(B(*p0)), Vector(B(*p1))
    d = b - a
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length)
    q = d.to_track_quat("Z", "Y")
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=q.to_matrix(), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(a + b) / 2, verts=bm.verts)
    return bm


def juntar(*partes):
    """Une varias mallas de bmesh en una."""
    bm = bmesh.new()
    for p in partes:
        me = bpy.data.meshes.new("tmp")
        p.to_mesh(me)
        p.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    return bm


def copias(nombre, bm, mat, padre, posiciones, suave=True):
    """Una malla y copias que la comparten (en el glTF va una sola vez). Posiciones en coordenadas de la escena."""
    base = objeto(nombre, bm, mat, padre, suave)
    base.location = B(*posiciones[0])
    for i, p in enumerate(posiciones[1:], 1):
        ob = base.copy()
        ob.name = f"{nombre}.{i}"
        bpy.context.scene.collection.objects.link(ob)
        ob.parent = padre
        ob.location = B(*p)
    return base


def en_circulo(r, y, n, phi0=0.0, filtro=None):
    """Puntos (x, y, z) en un círculo horizontal con el criterio de LatheGeometry (x = r·sen φ, z = r·cos φ)."""
    out = []
    for i in range(n):
        f = phi0 + 2 * math.pi * i / n
        if filtro and not filtro(f):
            continue
        out.append((r * math.sin(f), y, r * math.cos(f)))
    return out


def fuera_del_corte(f, margen=0.08):
    """Ángulo φ en la parte del casco que se ve (no en la cuña quitada para ver por dentro)."""
    phi0, largo = R["corteIni"], R["corteLen"]
    f = f % (2 * math.pi)
    return phi0 + margen <= f <= phi0 + largo - margen


def motor_vertical(nombre, padre, base, escala, M):
    """Motorreductor vertical azul (como el M-501, más pequeño): reductor, motor con aletas y ventilador."""
    x, y, z = base
    k = escala
    objeto(nombre + "_brida", cilindro(0.24 * k, 0.04 * k, 40, (x, y + 0.02 * k, z)), M["inox"], padre, True)
    red = objeto(nombre + "_reductor", caja(0.48 * k, 0.3 * k, 0.4 * k, (x, y + 0.19 * k, z)), M["azul"], padre)
    aplicar(biselar(red, 0.025 * k, 3))
    objeto(nombre + "_tapa", cilindro(0.17 * k, 0.05 * k, 32, (x, y + 0.365 * k, z)), M["azul"], padre, True)
    objeto(nombre + "_motor", cilindro(0.17 * k, 0.44 * k, 40, (x, y + 0.61 * k, z)), M["azul"], padre, True)
    aleta = cilindro(0.183 * k, 0.016 * k, 40)
    copias(nombre + "_aleta", aleta, M["azul"], padre, [(x, y + (0.45 + i * 0.08) * k, z) for i in range(5)])
    objeto(nombre + "_ventilador", cilindro(0.175 * k, 0.13 * k, 40, (x, y + 0.895 * k, z), r2=0.145 * k), M["azul"], padre, True)
    cb = objeto(nombre + "_bornas", caja(0.13 * k, 0.12 * k, 0.1 * k, (x + 0.21 * k, y + 0.61 * k, z)), M["azul"], padre)
    aplicar(biselar(cb, 0.008 * k, 2))


def boca_vertical(nombre, padre, p, r, alto, M, azul=False):
    """Tubuladura vertical con brida: p es el centro de la brida (arriba); el cuello baja «alto»."""
    x, y, z = p
    objeto(nombre + "_cuello", cilindro(r, alto, 20, (x, y - alto / 2, z)), M["inox"], padre, True)
    objeto(nombre + "_brida", cilindro(r * 1.9, 0.025, 28, (x, y, z)), M["azul" if azul else "inox"], padre, True)


# ───────────── Condensador E-521 ─────────────


def condensador(raiz, M):
    """
    Nodo «E-521» en coordenadas locales del condensador (centro de la carcasa, sin inclinar: el código lo inclina) y
    nodo «E-521-bastidor» (bastidor de tubo de inoxidable) en coordenadas de la escena.
    """
    E = DATOS["E521"]
    r, L2 = E["r"], E["largo"] / 2
    g = vacio("E-521", raiz)
    rb = r + 0.09  # radio de las bridas
    for s in (-1, 1):
        x = s * L2
        # Brida azul en el extremo del vidrio, placa tubular, brida del cabezal y cabezal de inoxidable abombado
        objeto(f"brida_vidrio{s}", anillo_x(r - 0.01, rb, x - s * 0.07, x), M["azul_ptfe"], g, True)
        objeto(f"junta{s}", anillo_x(r - 0.01, rb - 0.02, x, x + s * 0.006), M["junta"], g, True)
        objeto(f"placa{s}", anillo_x(0.0001, rb, x + s * 0.006, x + s * 0.04), M["inox"], g, True)
        objeto(f"brida_cabezal{s}", anillo_x(0.0001, rb, x + s * 0.04, x + s * 0.075), M["inox"], g, True)
        perfil = [(0.0001, x + s * 0.075)]
        rc, d = r + 0.02, 0.13
        x1 = x + s * 0.12
        perfil += [(rc, x + s * 0.075), (rc, x1)]
        for i in range(1, 9):
            t = i / 8
            rr = rc * math.cos(t * math.pi / 2)
            perfil.append((max(0.0001, rr), x1 + s * d * math.sin(t * math.pi / 2)))
        objeto(f"cabezal{s}", torno_x(perfil, seg=40), M["inox"], g, True)
        # Tornillos que atraviesan las bridas
        tornillo = juntar(torno_x([(0.0001, -0.11), (0.011, -0.11), (0.011, 0.11), (0.0001, 0.11)], seg=8))
        pos = []
        for i in range(16):
            f = 2 * math.pi * i / 16
            pos.append((x + s * 0.0, -(rb - 0.03) * math.cos(f), (rb - 0.03) * math.sin(f)))
        copias(f"tornillos{s}", tornillo, M["negro"], g, pos, suave=False)
        # Tubuladura del agua de torre en el cabezal (entra abajo por el extremo bajo, sale arriba por el alto)
        ya = -s * 0.1
        xa0, xa1 = x + s * 0.16, s * (E["xCabezal"] + 0.06)
        cuello = torno_x([(0.0001, min(xa0, xa1)), (0.045, min(xa0, xa1)), (0.045, max(xa0, xa1)), (0.0001, max(xa0, xa1))], seg=20)
        ob = objeto(f"agua{s}", cuello, M["inox"], g, True)
        ob.location = B(0, ya, 0)
        br = objeto(f"brida_agua{s}", anillo_x(0.03, 0.085, xa1 - s * 0.03, xa1, seg=24), M["inox"], g, True)
        br.location = B(0, ya, 0)
    # Unión central de los dos tramos de vidrio: dos bridas azules con su junta
    objeto("brida_centro_a", anillo_x(r - 0.01, rb, -0.065, -0.004), M["azul_ptfe"], g, True)
    objeto("junta_centro", anillo_x(r - 0.01, rb - 0.02, -0.004, 0.004), M["junta"], g, True)
    objeto("brida_centro_b", anillo_x(r - 0.01, rb, 0.004, 0.065), M["azul_ptfe"], g, True)
    tornillo = juntar(torno_x([(0.0001, -0.09), (0.011, -0.09), (0.011, 0.09), (0.0001, 0.09)], seg=8))
    copias("tornillos_centro", tornillo, M["negro"], g, [(0, -(rb - 0.03) * math.cos(2 * math.pi * i / 12), (rb - 0.03) * math.sin(2 * math.pi * i / 12)) for i in range(12)], suave=False)
    # Bocas de vidrio: bridas azules y contrabridas de inoxidable (el cuello de vidrio lo dibuja el código)
    for nombre, xb, arriba, rn in (("vapores", E["xVapor"], True, 0.1), ("venteo", E["xVenteo"], True, 0.05), ("salida", E["xSalida"], False, 0.05)):
        s = 1 if arriba else -1
        yb = s * (r + (0.09 if rn > 0.06 else 0.06))
        b1 = cilindro(rn * 1.6, 0.03, 32, (xb, yb - s * 0.015, 0))
        objeto("brida_" + nombre, b1, M["azul_ptfe"], g, True)
        objeto("contrabrida_" + nombre, cilindro(rn * 1.6, 0.025, 32, (xb, yb + s * 0.0125, 0)), M["inox"], g, True)

    # Bastidor de tubo de inoxidable sobre la entreplanta, con cunas y almohadillas azules bajo el vidrio
    bas = vacio("E-521-bastidor", raiz)
    c = DATOS["EQ"]["e521"]
    incl = E["incl"]
    ye = DATOS["yEntreplanta"]
    yv = 6.72
    xs = (c[0] - 0.48, c[0] + 0.82)
    rt = 0.035
    for xi in xs:
        ycx = c[1] - (xi - c[0]) * math.tan(incl)
        for dz in (-0.38, 0.38):
            objeto(f"pata{xi:.2f}{dz}", barra((xi, ye, c[2] + dz), (xi, yv, c[2] + dz), rt, 16), M["inox"], bas, True)
            objeto(f"pie{xi:.2f}{dz}", caja(0.14, 0.015, 0.14, (xi, ye + 0.0075, c[2] + dz)), M["inox"], bas)
        objeto(f"travesano{xi:.2f}", barra((xi, yv, c[2] - 0.42), (xi, yv, c[2] + 0.42), rt, 16), M["inox"], bas, True)
        objeto(f"tirante{xi:.2f}", barra((xi, 5.0, c[2] - 0.38), (xi, 5.0, c[2] + 0.38), rt * 0.7, 12), M["inox"], bas, True)
        # Cruz de San Andrés en el pórtico
        objeto(f"cruz_a{xi:.2f}", barra((xi, 5.0, c[2] - 0.38), (xi, yv, c[2] + 0.38), rt * 0.5, 10), M["inox"], bas, True)
        objeto(f"cruz_b{xi:.2f}", barra((xi, 5.0, c[2] + 0.38), (xi, yv, c[2] - 0.38), rt * 0.5, 10), M["inox"], bas, True)
        # Cuna: alma de chapa, media luna de apoyo y almohadilla azul contra el vidrio
        yfondo = ycx - (r + 0.03)
        objeto(f"alma{xi:.2f}", caja(0.02, yfondo - yv, 0.5, (xi, (yfondo + yv) / 2, c[2])), M["inox"], bas)
        cuna = torno_x([(r + 0.012, -0.04), (r + 0.045, -0.04), (r + 0.045, 0.04), (r + 0.012, 0.04)], -1.05, 2.1, 24)
        ob = objeto(f"cuna{xi:.2f}", cuna, M["inox"], bas, True)
        ob.location = B(xi, ycx, c[2])
        alm = torno_x([(r, -0.03), (r + 0.012, -0.03), (r + 0.012, 0.03), (r, 0.03)], -1.0, 2.0, 24)
        ob = objeto(f"almohadilla{xi:.2f}", alm, M["azul_ptfe"], bas, True)
        ob.location = B(xi, ycx, c[2])
    for dz in (-0.38, 0.38):
        objeto(f"larguero{dz}", barra((xs[0], yv, c[2] + dz), (xs[1], yv, c[2] + dz), rt, 16), M["inox"], bas, True)
        objeto(f"larguero_bajo{dz}", barra((xs[0], 5.0, c[2] + dz), (xs[1], 5.0, c[2] + dz), rt * 0.7, 12), M["inox"], bas, True)


# ───────────── Receptor D-524 ─────────────


def receptor(raiz, M):
    """Nodo «D-524», con el origen en la base del vidrio: bridas azules, fondo y tapa de inoxidable y soporte de tubo."""
    g = vacio("D-524", raiz)
    r = DATOS["EQ"]["rD524"]
    h = DATOS["EQ"]["hD524"]
    rb = r + 0.08
    # Brida azul de abajo y de arriba del vidrio, fondo y tapa de inoxidable con sus tornillos
    objeto("brida_baja", torno(rect(r - 0.005, rb, 0.0, 0.05), seg=56), M["azul_ptfe"], g, True)
    objeto("fondo", torno([(0.0001, -0.07), (rb, -0.035), (rb, 0.0), (0.0001, 0.0)], seg=56), M["inox"], g, True)
    objeto("brida_alta", torno(rect(r - 0.005, rb, h - 0.05, h), seg=56), M["azul_ptfe"], g, True)
    objeto("tapa", torno([(0.0001, h + 0.06), (rb, h + 0.03), (rb, h), (0.0001, h)], seg=56), M["inox"], g, True)
    tornillo = cilindro(0.01, 0.13, 8)
    pos = en_circulo(rb - 0.035, -0.02, 12, math.pi / 12) + en_circulo(rb - 0.035, h + 0.015, 12, math.pi / 12)
    copias("tornillos", tornillo, M["negro"], g, pos, suave=False)
    # Entrada del condensado arriba (centro), venteo y salida abajo
    boca_vertical("entrada", g, (0, h + 0.13, 0), 0.04, 0.1, M)
    boca_vertical("venteo", g, (0.28, h + 0.1, -0.12), 0.025, 0.08, M)
    objeto("salida", cilindro(0.04, 0.08, 20, (0, -0.1, 0)), M["inox"], g, True)
    # Soporte: tres patas de tubo pulido hasta la entreplanta, aro bajo la brida y aro alto con almohadillas azules
    ye = DATOS["yEntreplanta"] - DATOS["EQ"]["d524"][1]
    rp = rb + 0.06
    angs = (math.radians(30), math.radians(150), math.radians(270))
    for i, a in enumerate(angs):
        px, pz = rp * math.sin(a), rp * math.cos(a)
        objeto(f"pata{i}", barra((px, ye, pz), (px, 0.62, pz), 0.025, 16), M["inox"], g, True)
        objeto(f"pie{i}", caja(0.1, 0.012, 0.1, (px, ye + 0.006, pz)), M["inox"], g)
        objeto(f"brazo{i}", barra((px, 0.6, pz), ((r + 0.012) * math.sin(a), 0.6, (r + 0.012) * math.cos(a)), 0.012, 10), M["inox"], g, True)
        objeto(f"tope{i}", caja(0.05, 0.08, 0.05, ((r + 0.012) * math.sin(a), 0.6, (r + 0.012) * math.cos(a))), M["azul_ptfe"], g)
    objeto("aro_bajo", torno([(rp + 0.02 * math.cos(t), -0.05 + 0.02 * math.sin(t)) for t in [2 * math.pi * i / 10 for i in range(10)]], seg=56), M["inox"], g, True)


# ───────────── Filtro-secador FN-551 ─────────────


def filtro(raiz, M):
    """
    Nodo «FN-551» con el origen en el suelo bajo su eje. El casco cortado, la torta y las palas los dibuja el código;
    aquí van las bridas del casco (cortadas como él), las patas, el motorreductor azul de las palas, las tubuladuras
    de la tapa y la boca de descarga.
    """
    g = vacio("FN-551", raiz)
    phi0, largo = R["corteIni"], R["corteLen"]
    r = 0.85
    # Brida de la placa filtrante (abajo) y brida de la tapa (arriba), con sus tornillos donde no hay corte
    for nombre, y0, y1 in (("brida_baja", 0.48, 0.6), ("brida_alta", 1.66, 1.78)):
        objeto(nombre, torno(rect(r - 0.005, r + 0.1, y0, y1), phi0, largo, 64), M["inox"], g, True)
    tornillo = cilindro(0.012, 0.18, 8)
    pos = en_circulo(r + 0.06, 0.54, 28, filtro=fuera_del_corte) + en_circulo(r + 0.06, 1.72, 28, filtro=fuera_del_corte)
    copias("tornillos", tornillo, M["negro"], g, pos, suave=False)
    # Cuatro patas cortas con sus pies bajo el fondo
    for i, (px, py, pz) in enumerate(en_circulo(0.62, 0, 4, math.pi / 4)):
        objeto(f"pata{i}", barra((px, 0.0, pz), (px, 0.32, pz), 0.05, 16), M["inox"], g, True)
        objeto(f"pie{i}", caja(0.18, 0.02, 0.18, (px, 0.01, pz)), M["inox"], g)
    # Motorreductor de las palas sobre la tapa
    objeto("cuello_eje", cilindro(0.16, 0.1, 32, (0, 1.97, 0)), M["inox"], g, True)
    motor_vertical("m551", g, (0, 2.02, 0), 0.8, M)
    # Cilindros hidráulicos que suben y bajan las palas, a los dos lados, con el yugo que sujeta el motor
    for i, a in enumerate((math.radians(125), math.radians(305))):
        px, pz = 0.55 * math.sin(a), 0.55 * math.cos(a)
        ytop = 1.91
        objeto(f"hidraulico{i}", barra((px, ytop - 0.02, pz), (px, 2.4, pz), 0.05, 16), M["inox"], g, True)
        objeto(f"vastago{i}", barra((px, 2.4, pz), (px, 2.62, pz), 0.022, 12), M["inox"], g, True)
    a = math.radians(125)
    p1 = (0.55 * math.sin(a), 2.64, 0.55 * math.cos(a))
    yugo = objeto("yugo", barra(p1, (-p1[0], 2.64, -p1[2]), 0.04, 4), M["inox"], g)
    # Tubuladuras de la tapa: carga de suspensión, N₂, vacío y venteo (donde llegan las tuberías)
    for nombre, (x, y, z), rr in (("carga", (-0.45, 1.95, 0.0), 0.06), ("n2", (0.45, 1.85, 0.0), 0.03), ("vacio", (0.25, 1.85, -0.45), 0.035), ("venteo", (-0.25, 1.85, 0.45), 0.03)):
        boca_vertical("boca_" + nombre, g, (x, y + 0.01, z), rr, 0.12, M)
    # Mirilla de la tapa: aro de inoxidable alrededor del vidrio
    ob = objeto("aro_mirilla", torno(rect(0.07, 0.11, 1.95, 1.99), seg=24), M["inox"], g, True)
    ob.location = B(0.3, 0, -0.2)
    # Boca lateral de descarga del producto seco, con su brida y tapa con bisagra
    ob = objeto("descarga_cuello", torno_x([(0.0001, 0.83), (0.1, 0.83), (0.1, 0.94), (0.0001, 0.94)], seg=24), M["inox"], g, True)
    ob.location = B(0, 0.9, 0)
    ob = objeto("descarga_brida", anillo_x(0.07, 0.15, 0.94, 0.97, seg=28), M["inox"], g, True)
    ob.location = B(0, 0.9, 0)
    objeto("bisagra", caja(0.05, 0.08, 0.05, (0.97, 0.9 + 0.17, 0)), M["inox"], g)


# ───────────── Centrífuga C-552 ─────────────


def centrifuga(raiz, M):
    """Nodo «C-552» con el origen en el suelo bajo su eje: bancada azul con amortiguadores, motor, tapa y bocas."""
    g = vacio("C-552", raiz)
    phi0, largo = R["corteIni"], R["corteLen"]
    ban = objeto("bancada", caja(1.7, 0.2, 1.7, (0, 0.18, 0)), M["azul"], g)
    aplicar(biselar(ban, 0.03, 3))
    amort = cilindro(0.08, 0.08, 20)
    copias("amortiguador", amort, M["negro"], g, [(sx * 0.7, 0.04, sz * 0.7) for sx in (-1, 1) for sz in (-1, 1)])
    # Motor vertical en la esquina de atrás y cubrecorreas hasta el eje
    a = math.radians(225)
    mx, mz = 0.93 * math.sin(a), 0.93 * math.cos(a)
    motor_vertical("m552", g, (mx, 0.28, mz), 0.75, M)
    from mathutils import Vector

    d = Vector((-mx, 0, -mz))
    cub = objeto("cubrecorreas", caja(0.25, 0.1, d.length, (0, 0, 0)), M["inox"], g)
    aplicar(biselar(cub, 0.02, 2))
    cub.location = B(mx / 2, 0.33, mz / 2)
    cub.rotation_euler = (0, 0, math.atan2(mx, mz))
    # Brida de la tapa (cortada como el casco), bisagra atrás y boca de carga
    objeto("brida_tapa", torno(rect(0.655, 0.74, 1.14, 1.2), phi0, largo, 56), M["inox"], g, True)
    tornillo = cilindro(0.01, 0.12, 8)
    copias("tornillos", tornillo, M["negro"], g, en_circulo(0.71, 1.17, 20, filtro=fuera_del_corte), suave=False)
    objeto("bisagra", caja(0.2, 0.1, 0.08, (0, 1.2, -0.76)), M["inox"], g)
    boca_vertical("carga", g, (0, 1.42, -0.4), 0.06, 0.18, M)
    boca_vertical("inspeccion", g, (-0.25, 1.36, 0.05), 0.08, 0.1, M)
    # Brida de la salida de sólidos (hacia el FN-551) y de la salida de aguas madres
    ob = objeto("salida_brida", anillo_x(0.07, 0.14, 0.68, 0.71, seg=28), M["inox"], g, True)
    ob.location = B(0, 0.9, 0.3)


# ───────────── Tanque de aguas madres T-541 ─────────────


def tanque(raiz, M):
    """Nodo «T-541» con el origen en el suelo bajo su eje: patas, brida alta cortada, boca de hombre y tubuladuras."""
    g = vacio("T-541", raiz)
    phi0, largo = R["corteIni"], R["corteLen"]
    r = DATOS["EQ"]["rT541"]
    h = DATOS["EQ"]["hT541"]
    for i, (px, py, pz) in enumerate(en_circulo(r - 0.12, 0, 4, math.pi / 4)):
        objeto(f"pata{i}", barra((px, 0.0, pz), (px, 0.27, pz), 0.045, 16), M["inox"], g, True)
        objeto(f"pie{i}", caja(0.16, 0.02, 0.16, (px, 0.01, pz)), M["inox"], g)
    # Refuerzo de la virola arriba y abajo (cortado como el casco)
    for nombre, y in (("aro_alto", h - 0.04), ("aro_bajo", 0.3)):
        objeto(nombre, torno(rect(r - 0.005, r + 0.03, y - 0.03, y + 0.03), phi0, largo, 64), M["inox"], g, True)
    # Boca de hombre en la tapa, con su tapa abatible y abrazaderas
    a = math.radians(200)
    bx, bz = 0.45 * math.sin(a), 0.45 * math.cos(a)
    objeto("hombre_cuello", cilindro(0.24, 0.2, 40, (bx, h + 0.15, bz)), M["inox"], g, True)
    objeto("hombre_tapa", cilindro(0.28, 0.04, 40, (bx, h + 0.27, bz)), M["inox"], g, True)
    objeto("hombre_asa", barra((bx - 0.1, h + 0.33, bz), (bx + 0.1, h + 0.33, bz), 0.012, 8), M["inox"], g, True)
    corona("hombre_abr", g, (bx, 0, bz), 0.24, h + 0.25, 0.08, 6, M)
    boca_vertical("entrada", g, (0, h + 0.2, 0), 0.05, 0.1, M)
    boca_vertical("venteo", g, (0.3, h + 0.17, 0.25), 0.03, 0.1, M)


# ───────────── Bomba de vacío P-531 ─────────────


def bomba(raiz, M):
    """
    Nodo «P-531» con el origen en la entreplanta bajo la aspiración: bancada, cuerpo de inoxidable de la bomba de anillo
    líquido y motor azul con aletas. El ventilador que gira (y dice si está en marcha) lo dibuja el código.
    """
    g = vacio("P-531", raiz)
    for dz in (-0.17, 0.17):
        objeto(f"perfil{dz}", caja(1.25, 0.1, 0.06, (0.22, 0.05, dz)), M["inox"], g)
    for x in (-0.3, 0.22, 0.74):
        objeto(f"traviesa{x}", caja(0.06, 0.06, 0.4, (x, 0.07, 0)), M["inox"], g)
    # Bomba: cuerpo con dos tapas y pies, aspiración arriba (donde llega la tubería) e impulsión de lado
    ob = objeto("bomba_cuerpo", torno_x([(0.0001, -0.18), (0.22, -0.18), (0.22, 0.18), (0.0001, 0.18)], seg=40), M["inox"], g, True)
    ob.location = B(0, 0.34, 0)
    for s in (-1, 1):
        ob = objeto(f"bomba_tapa{s}", anillo_x(0.0001, 0.235, s * 0.18, s * 0.21, seg=40), M["inox"], g, True)
        ob.location = B(0, 0.34, 0)
    objeto("bomba_pies", caja(0.36, 0.14, 0.3, (0, 0.15, 0)), M["inox"], g)
    boca_vertical("aspiracion", g, (0, 0.6, 0), 0.05, 0.1, M)
    objeto("impulsion", barra((0.0, 0.34, -0.2), (0.0, 0.34, -0.3), 0.04, 16), M["inox"], g, True)
    # Acoplamiento con su protección y motor azul
    ob = objeto("protector", torno_x([(0.0001, 0.21), (0.1, 0.21), (0.1, 0.3), (0.0001, 0.3)], seg=24), M["inox"], g, True)
    ob.location = B(0, 0.34, 0)
    ob = objeto("motor", torno_x([(0.0001, 0.3), (0.17, 0.3), (0.17, 0.72), (0.0001, 0.72)], seg=40), M["azul"], g, True)
    ob.location = B(0, 0.34, 0)
    aleta = anillo_x(0.17, 0.183, -0.008, 0.008, seg=40)
    copias("motor_aleta", aleta, M["azul"], g, [(0.36 + i * 0.08, 0.34, 0) for i in range(5)])
    objeto("motor_pie", caja(0.38, 0.16, 0.3, (0.51, 0.16, 0)), M["azul"], g)
    cb = objeto("bornas", caja(0.12, 0.1, 0.12, (0.5, 0.55, 0)), M["azul"], g)
    aplicar(biselar(cb, 0.008, 2))
    # Tapa del ventilador abierta por detrás (se ve girar el ventilador)
    tapa = bmesh.new()
    bmesh.ops.create_cone(tapa, cap_ends=False, segments=40, radius1=0.175, radius2=0.175, depth=0.1)
    me = objeto("tapa_ventilador", tapa, M["azul"], g, True)
    me.rotation_euler = (0, math.pi / 2, 0)
    me.location = B(0.77, 0.34, 0)


def equipos():
    limpiar()
    M = mats()
    raiz = vacio("equipos")
    condensador(raiz, M)
    receptor(raiz, M)
    filtro(raiz, M)
    centrifuga(raiz, M)
    tanque(raiz, M)
    bomba(raiz, M)
    exportar("equipos.glb")



reactor()
esfera()
equipos()
print("OK planta_vidrio")
