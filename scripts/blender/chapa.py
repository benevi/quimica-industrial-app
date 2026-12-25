# Textura de relieve (normal map) de la chapa lagrimada de la entreplanta, hecha por código: lágrimas alargadas en
# damero, unas a +45° y otras a −45°, como la chapa antideslizante de las plataformas. Se repite sin costuras.
#
#   blender -b -P scripts/blender/chapa.py -- public/planta
#
# Sale public/planta/chapa-normal.jpg (512 × 512 px = un mosaico de 4 × 4 lágrimas; el código lo repite cada 0,24 m,
# el doble del paso real, para que se vea a la distancia de la cámara).

import math
import sys

import bpy
import numpy as np

SALIDA = sys.argv[sys.argv.index("--") + 1]
N = 512
CELDAS = 4
p = N / CELDAS  # paso de una lágrima en píxeles

y, x = np.mgrid[0:N, 0:N].astype(np.float64)
alto = np.zeros((N, N))
for i in range(-1, CELDAS + 1):
    for j in range(-1, CELDAS + 1):
        cx, cy = (j + 0.5) * p, (i + 0.5) * p
        ang = math.pi / 4 if (i + j) % 2 == 0 else -math.pi / 4
        c, s = math.cos(ang), math.sin(ang)
        # Coordenadas de cada píxel en los ejes de la lágrima (con repetición en los bordes)
        dx = (x - cx + N / 2) % N - N / 2
        dy = (y - cy + N / 2) % N - N / 2
        u = (dx * c + dy * s) / (0.36 * p)  # a lo largo
        v = (-dx * s + dy * c) / (0.085 * p)  # a lo ancho
        d = u * u + v * v
        alto = np.maximum(alto, np.where(d < 1, np.sqrt(np.clip(1 - d, 0, 1)), 0))

# Relieve suavizado (un poco) y normal a partir de la pendiente
k = np.array([1, 4, 6, 4, 1], dtype=np.float64)
k /= k.sum()
for eje in (0, 1):
    alto = sum(np.roll(alto, d - 2, axis=eje) * k[d] for d in range(5))
fuerza = 2.2
gx = (np.roll(alto, -1, axis=1) - np.roll(alto, 1, axis=1)) * fuerza
gy = (np.roll(alto, -1, axis=0) - np.roll(alto, 1, axis=0)) * fuerza
nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
nx, ny = -gx * nz, gy * nz  # convención OpenGL (verde hacia arriba), la de three.js

img = bpy.data.images.new("chapa", N, N, alpha=False)
img.colorspace_settings.name = "Non-Color"
px = np.zeros((N, N, 4), dtype=np.float32)
px[..., 0] = nx * 0.5 + 0.5
px[..., 1] = ny * 0.5 + 0.5
px[..., 2] = nz * 0.5 + 0.5
px[..., 3] = 1
# Blender guarda las filas de abajo arriba
img.pixels.foreach_set(px[::-1].ravel())
img.update()
img.filepath_raw = f"{SALIDA}/chapa-normal.jpg"
img.file_format = "JPEG"
img.save(filepath=f"{SALIDA}/chapa-normal.jpg", quality=90)
print("OK chapa")
