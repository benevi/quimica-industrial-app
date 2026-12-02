# Revisión técnica de diciembre de 2026

Revisión de las 252 lecciones antes de presentar la edición completa a la empresa. Cada informe tiene una tabla por
lección (afirmación revisada, resultado, fuente o cálculo, cambio). Solo se corrigió lo verificado; lo dudoso quedó
anotado sin tocar.

| Informe | Lecciones | Correcciones |
|---|---|---|
| [Ruta del operador](2026-12-ruta-operador.md) | 32 | 2 |
| [Niveles 0 a 3](2026-12-niveles-0-a-3.md) | 51 | 2 |
| [Niveles 4 a 7](2026-12-niveles-4-a-7.md) | 46 | 4 |
| [Niveles 8 a 11](2026-12-niveles-8-a-11.md) | 38 | 2 |
| [Niveles 12 y 15](2026-12-niveles-12-y-15.md) | 24 | 1 (y la ventana de siembra del simulador del lote) |
| [Niveles 13, 14, 16 y 17](2026-12-niveles-13-14-16-17.md) | 31 | 1 |
| [Niveles 18 a 21](2026-12-niveles-18-a-21.md) | 28 | 1 |
| **Total** | **250** (+ 2 de la ruta repetidas en su nivel) | **13** |

Material de repaso añadido a partir de las lecciones revisadas: [tarjetas y problemas nuevos](2026-12-repaso.md)
(60 tarjetas y 10 tipos de problema, con la lección fuente de cada uno).

## Pendientes de verificar (sin cambios en las lecciones)

Sin fuente oficial accesible desde la sesión o de pago:

- Filtros de pulido de 0,2 a 1 µm; humedad de torta del 10 al 30 % a la entrada del secadero (ruta del operador).
- Hidrógeno como gas inflamable «categoría 1» frente a 1A/1B del Reglamento (UE) 2019/521 (`hidrogenacion-a-fondo`;
  EUR-Lex no sirve la página a peticiones automáticas).
- Descripciones de equipos apoyadas solo en fragmentos de buscador de fabricantes (reactor, centrífuga, filtros, secado).
- Letras de ISA 5.1 y valores de agua purificada y WFI de la Farmacopea Europea (normas de pago).
- Guía de la OMS para laboratorios: TRS 957 anexo 1 frente a TRS 1052 anexo 4 (`analisis-termico-a-fondo`).
- Preguntas y respuestas de la FDA sobre pirógenos, edición 2 (2026), y la revisión 23 de las de la EMA sobre nitrosaminas.
- Karl Fischer volumétrico «desde ~0,1 %»; verificación legal de balanzas cada dos años (Orden ICT/155/2020);
  bandas del poliestireno en espectroscopia.
- Salida 261 de SAP sobre un lote en control de calidad (`sap-en-planta`).

Propuestas de redacción (no son errores comprobados):

- Calor específico del metanol: 2,55 → 2,53 kJ/(kg·K) (`energia-y-calor`).
- Pd/C: matizar que se inflama al aire sobre todo el catalizador usado, cargado de hidrógeno.
- Error de calcular gases en °C: compararlo con el resultado correcto (`mol-a-fondo`, `gases-a-fondo`).
- Ultravioleta: el corte sale como 190 nm en una lección y 200 nm en otra; «UPLC» (marca) por «UHPLC».
- `lims` dice «QA aprueba»; `lims-a-fondo`, «persona autorizada»: unificar.
- `bombas`: «aguanta trabajar en vacío» por «en seco».
- Pasada de estilo: unas 130 primeras menciones de siglas comunes sin desarrollar y algunas flechas «→» en lecciones cortas.

## Normativa

A 02/12/2026 los borradores 2025 del capítulo 4, el anexo 11 y el anexo 22 de EU GMP siguen sin publicarse como
definitivos, y NIS2 sigue sin ley española de trasposición.
