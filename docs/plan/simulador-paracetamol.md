# Propuesta: el lote del simulador de planta con paracetamol

Propuesta del 7/12/2026, **sustituida** el mismo día por `simulador-aspirina.md`: Victor pidió un producto que use todos
los elementos de la planta, y el paracetamol no destila.

**Hecho el 8/12/2026 como segundo lote** (petición de Victor: «añadir el paracetamol»). Victor confirmó que su empresa no
fabrica paracetamol ni 4-aminofenol y eligió la hoja de 16 pasos, sin destilación ni antidisolvente. Lo construido está en
`docs/simulador-vidrio.md` («El lote de paracetamol») y las fuentes leídas en
`docs/fuentes/simulador-paracetamol.fuentes.md`, que manda sobre la tabla del apartado 9 de este documento. Lo de abajo es
la propuesta original; donde no coincide con el código, manda el código.

Hoy el simulador fabrica un producto ficticio, AX-33, con reactivos también ficticios (AX-31 y B-32). Victor preguntó si
el proceso podría ser de un principio activo (API) real. De los candidatos estudiados, el que mejor encaja en la planta de
vidrio es el **paracetamol** (*acetaminophen*), por la acetilación del 4-aminofenol con anhídrido acético en agua.

Este documento recoge:

- la ruta y lo que se ha podido comprobar de ella;
- cómo quedaría la hoja de 18 pasos;
- los números nuevos del modelo;
- qué hay que cambiar en el código;
- lo que falta por verificar y lo que tiene que decidir Victor.

## 1. Antes de nada: dos decisiones de Victor

1. **Que su empresa no fabrique paracetamol** (ni 4-aminofenol). Si lo fabrica, chocaría con la regla de
   confidencialidad de CLAUDE.md y habría que elegir otro producto.
2. **Cambiar la regla de CLAUDE.md** que dice que proceso, producto y receta son ficticios. La propuesta es:
   - química y producto reales, con datos públicos;
   - cantidades, límites de la «SOP», tiempos y equipos siguen siendo ficticios (R-501, HV-511… no cambian);
   - el simulador lo dice en su pantalla de inicio: «Proceso didáctico inspirado en la síntesis publicada del
     paracetamol. No es un procedimiento de fabricación».

## 2. Por qué el paracetamol

| Lo que pide la planta | Paracetamol |
|---|---|
| Sin presión: todo es de vidrio | Se hace a presión atmosférica |
| Sin frío: solo vapor y agua de torre | Reacción y cristalización entre unos 30 °C y menos de 100 °C |
| Reactivo líquido dosificado desde la esfera HV-511, con reacción que desprende calor | El anhídrido acético es líquido y se añade sobre la suspensión de 4-aminofenol en agua. La reacción desprende calor |
| Reactivo corrosivo, que justifica el vidrio | El anhídrido acético es corrosivo (H314) y el medio acaba siendo ácido acético diluido |
| Inertización con sentido | El 4-aminofenol se oxida al aire y da productos de color rosa a violeta |
| Cristalización, filtro-secador o centrífuga | El paracetamol cristaliza al enfriar y se separa por filtración o centrifugado |
| Monografía de farmacopea | Ph. Eur. 0049, con el 4-aminofenol (impureza K) limitado a 50 ppm |

Descartados en la búsqueda:

- **loratadina y perindopril**: el perindopril lleva una hidrogenación, que necesita presión;
- **lidocaína**: dos lotes, separación de fases y rendimientos bajos (53–65 %) en las fuentes encontradas;
- **amlodipino besilato**: solo sería el último paso (formar la sal).

## 3. La ruta

4-aminofenol + anhídrido acético da paracetamol + ácido acético.

C₆H₇NO + C₄H₆O₃ → C₈H₉NO₂ + C₂H₄O₂

- **Masas molares** (recalculadas con los pesos atómicos de la IUPAC):
  - 4-aminofenol: 109,13 g/mol;
  - anhídrido acético: 102,09 g/mol;
  - paracetamol: 151,17 g/mol;
  - ácido acético: 60,05 g/mol.
  - La ecuación cuadra: 211,22 = 211,22.
- **Reacción secundaria**: el anhídrido que sobra reacciona con el agua y da ácido acético.
  - Desprende 58,4 kJ/mol (NIST, calorimetría a 30 °C).
- **Por qué en agua**:
  - Un estudio de cristalización reactiva da paracetamol de pureza alta cuando hay agua.
  - Sin agua, el producto principal pasa a ser el diacetilado (4-acetoxiacetanilida).
  - La ruta clásica usa un exceso pequeño de anhídrido. El ejemplo de la patente US3113150 usa 1,1 mol por mol de
    4-aminofenol.
- **Rapidez**: la reacción en agua empieza casi al mezclar y acaba en minutos, de 3 a 60 min según la patente US3113150.
- **Separación**: el paracetamol se recupera cristalizando y luego filtrando o centrifugando. Las aguas madres quedan
  saturadas de producto y con mucho ácido acético (US4565890).

## 4. El lote propuesto (todo VE salvo lo que se cita)

VE = valor de ejemplo, como en `docs/simulador-vidrio.md`.

**Carga.** Se escala para que el anhídrido quepa en una sola carga de HV-511 (esfera de 200 L).

| Material | Cantidad | Cuenta |
|---|---|---|
| Agua purificada | 800 L | VE: unas 4 partes de agua por parte de sólido, para que la suspensión se agite bien y pase de los 600 L mínimos del R-501 |
| 4-aminofenol | 200 kg | 1833 mol |
| Anhídrido acético | 206 kg, unos 191 L | 1,1 equivalentes (2016 mol), como la patente; densidad de 1,08 kg/L, por verificar en una ficha de seguridad |

**Rendimiento teórico**: 1833 mol × 151,17 g/mol = 277,0 kg de paracetamol.

**Ácido acético que se forma**: unos 132 kg. Sale de la reacción y de la hidrólisis del exceso de anhídrido.

**Calor**:

- Calor de acetilación: **no se ha encontrado un valor medido**. El único número visto (−100,9 kJ/mol) es una
  suposición de un modelo de proceso hecha por analogía con la acetanilida. Hasta encontrar una fuente, se usaría
  100 kJ/mol como VE y el documento del modelo lo diría.
- Con ese VE:
  - Calor del lote: 1833 × 100 + 183 × 58,4 = 194 MJ.
  - Capacidad calorífica de la masa más el acero: unos 5,9 MJ/K. El cp del agua es de NIST; el de los sólidos, el del
    anhídrido y el reparto del acero son VE.
  - Subida adiabática: unos 33 K.
- Si el anhídrido se acumula a 55 °C y reacciona de golpe, la masa pasaría de unos 88 °C. Es un efecto parecido al del
  lote actual (unos 32 K), así que la lección de dosificar despacio se mantiene.

**Pérdidas en las aguas madres**:

- Solubilidad del paracetamol en agua a 30 °C: 17,39 g por kg de agua (Granberg y Rasmuson, 1999).
- Con unos 930 kg de líquido, se pierden unos 16 kg y el rendimiento máximo queda en un 94 %.
- El ácido acético disuelto seguramente sube la solubilidad. **No hay dato leído** de la mezcla agua–ácido acético: se
  ajustaría como VE, apuntando a un rendimiento de alrededor del 90 %.

## 5. La hoja de producción, paso a paso

Se compara con la hoja actual de 18 pasos (`src/sim/vidrio/hoja.ts`).

| # | Hoy (AX-33) | Con paracetamol | Cambio |
|---|---|---|---|
| 1 | Comprobaciones previas | Igual | — |
| 2 | Inertización | Igual. El motivo pasa a ser real: el 4-aminofenol se oxida al aire y colorea el producto; además el anhídrido es inflamable (H226) | Texto |
| 3 | Carga de 2400 L de IPA desde PPV | Carga de 800 L de agua purificada por la línea de agua | Material y origen |
| 4 | Carga de 300 kg de AX-31 por la boca | Carga de 200 kg de 4-aminofenol por la boca con barrido de N₂. EPI para un sólido sospechoso de mutagenicidad (Muta. 2, H341) | Material y EPI |
| 5 | Calentar a 60 °C con vapor | Calentar a 50 °C (VE) | Consigna |
| 6 | Preparar HV-511 (168 kg de B-32) | Preparar HV-511: aspirar 191 L de anhídrido acético | Material |
| 7 | Adición dosificada (≥ 60 min) | Igual, manteniendo la masa entre 50 y 60 °C con agua de torre (VE). El paracetamol empieza a cristalizar durante la adición | Química y aspecto de la masa |
| 8 | Reflujo 1 h | Mantenimiento 1 h a 55–60 °C. No hace falta reflujo | Desaparece el reflujo |
| 9 | IPC 1 (B-32 ≤ 0,5 %) | IPC: 4-aminofenol residual por HPLC (límite VE) | Análisis |
| 10 | Destilación atmosférica | **Desaparece**: la ruta no la necesita (ver apartado 7) | Paso fuera |
| 11 | Preparar HV-512 (190 L de agua) | Preparar HV-512 con agua de lavado y aclarado | Uso |
| 12 | Antidisolvente y siembra | **Desaparece**: el producto ya ha cristalizado en la adición | Paso fuera |
| 13 | Cristalización a 30 °C | Igual: rampa a 30 °C a ≤ 10 °C/h y 1 h de mantenimiento | Curva de solubilidad |
| 14 | Preparar el aislamiento | Igual | — |
| 15 | Descarga y aclarado | Igual; las aguas madres, con ácido acético, van a T-541 | Texto |
| 16 | Lavado y secado | Lavado con agua (lo más fría que deje la torre, unos 30 °C) y secado a ≤ 55 °C (VE; el paracetamol funde hacia 168–172 °C, por verificar en la monografía) | Datos |
| 17 | Envasado | Igual | — |
| 18 | Limpieza y cierre | Igual | — |

Quedarían **16 pasos** en lugar de 18.

## 6. Los números del modelo que cambian (`src/sim/vidrio/parametros.ts` y `materia.ts`)

- **Componentes**: agua, 4-aminofenol (sólido y disuelto), anhídrido acético, ácido acético y paracetamol (disuelto y
  cristal). Salen el IPA y la sal.
- **Masas molares**: las del apartado 3, recalculadas.
- **Densidades y cp**: agua de NIST. El resto, de fichas de seguridad o de NIST, con su fila en un archivo de fuentes
  nuevo; lo que no se encuentre queda como VE.
- **Cinética**: sigue siendo VE (seudoprimer orden). Se ajusta para que la reacción acabe en minutos una vez dosificado,
  como dice la patente. La hidrólisis del anhídrido entra como reacción aparte, con 58,4 kJ/mol leído. Un estudio da
  57,8 kJ/mol de energía de activación aparente para esa hidrólisis.
- **Solubilidad del paracetamol en agua**:
  - leídos: 17,39 g/kg a 30 °C, unos 14 mg/mL a 20–25 °C (1 parte en 70) y 1 parte en 20 en agua hirviendo;
  - la curva entre esos puntos se ajustaría con ellos, porque la tabla de Grant (1984, de 5 a 70 °C) no se ha leído.
- **Alarmas de temperatura en la reacción**: TAH 65 °C y TAHH 72 °C (VE), por debajo del punto de ebullición del agua.
- **IPC, especificación final y LOD**: límites de la SOP ficticia. La revisión de calidad puede citar los de la
  monografía cuando se hayan leído en su texto vigente:
  - impureza K (4-aminofenol): 50 ppm;
  - impureza J: 10 ppm;
  - pérdida por desecación: por verificar.
- **Lo que no cambia**: camisa, vapor, agua de torre, gases, vacío, N₂, choque térmico del vidrio, FN-551, C-552 y
  secado. Es casi todo el motor.

## 7. Lo que se pierde y cómo compensarlo

La ruta del paracetamol **no destila**. El condensador E-521, los tubos SG-522 y SG-523 y el receptor D-524 solo
trabajarían como venteo protegido. Son equipos de la planta real de Victor y hoy se practican en el paso 10.

Opciones, para que elija Victor:

1. **Aceptarlo**: el lote del paracetamol no usa el condensador. Es lo más honesto con la química.
2. **Segundo lote de recristalización**:
   - disolver el paracetamol bruto en agua casi hirviendo, con carbón activo;
   - filtrar en caliente y cristalizar enfriando (las patentes describen este paso).
   - Pegas:
     - con 1 parte en 20 de agua hirviendo, 277 kg necesitan unos 5500 L de agua;
     - a 30 °C se perderían unos 95 kg en las aguas madres;
     - hace falta un filtro de clarificación en caliente que la planta no tiene.
   - Concentrar destilando agua con el E-521 lo arreglaría, pero ese paso **no se ha encontrado en una fuente**:
     sería inventado.
3. **Mantener AX-33 como segundo proceso**: el simulador ofrece los dos lotes, el real (paracetamol) y el ficticio
   (con destilación y antidisolvente). Es lo que más trabajo da: dos hojas, dos operadores automáticos y dos juegos de
   pruebas.

Recomendación: la opción 1 primero; la 3 solo si Victor echa de menos el condensador.

## 8. Qué hay que cambiar en el código (estimación)

- **Motor** (`src/sim/vidrio/`): `parametros.ts`, `materia.ts`, `proceso.ts` (reacción, hidrólisis y cristalización
  sin antidisolvente), `hoja.ts` y `pasos.ts` (16 pasos), `operador.ts` (lote bueno y errores), `averias.ts` (revisar en
  qué paso cae cada avería) y `seguridad.ts` (alarmas).
- **Partidas guardadas**: cambiar la clave a `quimica-app:planta-vidrio:v2`; la v1 no se puede continuar con otra
  química.
- **Pantalla** (`src/components/sim/planta/`): textos de `guia.ts`, `fichas.ts`, `Inicio.tsx`, `Final.tsx` y
  `Controles.tsx`, y las etiquetas de la escena que nombran AX-31, B-32 o AX-33.
- **Lecciones**: los botones «Practicar» (`src/content/practica.ts`) citan el número de paso. Con 16 pasos hay que
  renumerar; `check:sim` lo comprueba.
- **Misiones de planta** (`src/sim/misiones.ts`): revisar las que miran la destilación o el antidisolvente.
- **Fichas de seguridad**: añadir a `src/content/fds.ts` el 4-aminofenol y el anhídrido acético, con las frases H y P
  del texto oficial del CLP, leídas en la tabla del anexo VI (ver apartado 9).
- **Documentos**: `docs/simulador-vidrio.md`, `docs/plan/reactor-vidrio.md`, un archivo de fuentes nuevo en
  `docs/fuentes/` y CLAUDE.md (la regla del apartado 1).
- **Pruebas**: `check:sim-vidrio` con el lote bueno por FN-551 y por C-552, la acumulación de anhídrido, el balance de
  materia y el rendimiento.

## 9. Fuentes y lo que falta por verificar

Todo lo de esta propuesta se ha visto **solo en los resúmenes del buscador**. Desde esta sesión no se pudieron abrir
patents.google.com ni las páginas de ECHA. Antes de escribir código hay que leer las páginas completas.

| Afirmación | Fuente | Estado |
|---|---|---|
| Acetilación en agua, casi instantánea, 1,1 mol de anhídrido por mol | Patente [US3113150A](https://patents.google.com/patent/US3113150A/en) | Buscador |
| Separación por cristalización y filtración o centrifugado; aguas madres con ácido acético | Patente [US4565890](https://patents.google.com/patent/US4565890) y [CA 1297129](https://brevets-patents.ic.gc.ca/opic-cipo/cpd/eng/patent/1297129/summary.html) | Buscador |
| Recristalización en agua caliente con carbón activo | Patente [US5155273](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5155273) | Buscador |
| Con agua, paracetamol de pureza alta; sin agua, 4-acetoxiacetanilida | Chem. Eng. Process. 2018, doi 10.1016/j.cep.2018.07.006 (cristalización reactiva) | Buscador |
| Solubilidad en agua: 17,39 g/kg a 30 °C | Granberg y Rasmuson, J. Chem. Eng. Data 44 (1999) 1391 ([UL](https://pure.ul.ie/en/publications/solubility-of-paracetamol-in-pure-solvents/)) | Buscador |
| 1 parte en 70 de agua a temperatura ambiente; 1 en 20 hirviendo | Revisión de bioexención de 2006, citada en [PubChem](https://pubchem.ncbi.nlm.nih.gov/compound/Acetaminophen) | Buscador |
| Hidrólisis del anhídrido: −58,4 ± 0,4 kJ/mol a 303 K | [NIST WebBook](https://webbook.nist.gov/cgi/cbook.cgi?ID=C108247&Mask=8) (Conn, Kistiakowsky y otros, 1942) | Buscador |
| Energía de activación de la hidrólisis: 57,8 kJ/mol | [J. Therm. Anal. Calorim. 2021](https://link.springer.com/doi/10.1007/s10973-021-11065-x) | Buscador |
| Ph. Eur. 0049: impureza K (4-aminofenol) ≤ 50 ppm; J ≤ 10 ppm; no especificadas ≤ 0,05 %; total ≤ 0,2 % | Copia de la monografía (Ph. Eur. 10.0, 04/2018:0049) | Buscador; hay que leer el texto vigente |
| El 4-aminofenol se oxida al aire a productos rosa o violeta | [PubChem](https://pubchem.ncbi.nlm.nih.gov/compound/PLIKAWJENQZMHA-UHFFFAOYSA-N), [CAMEO](https://cameochemicals.noaa.gov/report?key=CH3929) | Buscador |
| Anhídrido acético, armonizado en el anexo VI (607-008-00-9): Flam. Liq. 3 H226, Acute Tox. 4 H302 + H312 + H332, Skin Corr. 1B H314 | Agregador NextSDS e [INRS, ficha 219](https://inrs.fr/dam/ficheTox/FicheFicheTox/FICHETOX_219-1.pdf) | Buscador. **Corregido el 7/12/2026** tras leer el anexo VI: es H226, H302, H332 y H314, sin H312; el H330 es solo de algunos notificantes (ver `docs/fuentes/simulador-aspirina.fuentes.md`) |
| 4-aminofenol, armonizado: Acute Tox. 4 H302 y H332, Muta. 2 H341, Aquatic Acute 1 H400, Aquatic Chronic 1 H410 | Documento de [ECHA](https://chesar.echa.europa.eu/documents/10162/0020acd0-d93c-4ccd-dc78-b6d20ea0bdfb) | Buscador. **Confirmado el 8/12/2026** en el anexo VI consolidado: el índice es 612-128-00-X (el 612-127-00-4 que decía aquí es el 3-aminofenol). Ver `docs/fuentes/simulador-paracetamol.fuentes.md` |

**No encontrado** (quedaría como VE y se diría):

- el calor de acetilación del 4-aminofenol medido por calorimetría;
- la curva de solubilidad del paracetamol en agua de 30 a 100 °C y en mezclas con ácido acético (la tabla de Grant y
  otros, Int. J. Pharm. 18, 1984, 25–38, no se ha leído);
- la solubilidad del 4-aminofenol en agua: las fuentes vistas van de 6,5 a 16 g/L a unos 20 °C;
- la temperatura de reacción de una planta: las patentes vistas no la daban en el resumen;
- la densidad y el cp del anhídrido acético (por leer en NIST o en una ficha de seguridad).

Para leer las patentes completas hace falta que la sesión pueda abrir patents.google.com (ajuste de red del entorno) o
que alguien descargue los PDF.

## 10. Siguientes pasos

1. Victor decide lo del apartado 1 y la opción del apartado 7.
2. Leer las fuentes completas del apartado 9 y abrir `docs/fuentes/simulador-paracetamol.fuentes.md`.
3. Cambiar el motor y sus pruebas, después la pantalla y por último las lecciones, las misiones y la documentación.
4. Revisión con Victor, con capturas, antes de publicar.
