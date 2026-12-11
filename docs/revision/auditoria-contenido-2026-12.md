# Auditoría de contenido del Aula (diciembre de 2026)

> **Aplicada el 6/12/2026**, con el visto bueno de Victor y estos ajustes suyos: `hidrogenacion-a-fondo` se queda entera;
> de `tecnicas-opticas-a-fondo` se conserva la refractometría, que pasa a `densidad-viscosidad` (ahora «Densidad, viscosidad
> e índice de refracción», la lección superviviente más cercana: es la que ya trata las medidas físicas de un líquido), y
> salen la polarimetría, la turbidez y el color Pt-Co; `mes-y-ebr` se queda corta y `mes-y-ebr-a-fondo` se retira y lleva
> a ella; la teoría de SAP se queda como se propone aquí. Lo demás se aplicó tal como está escrito.
>
> Cifras finales: **123 lecciones y 4486 minutos (unas 75 h)**, frente a 252 lecciones y 6854 minutos (114 h) antes;
> 129 lecciones retiradas, todas en `src/content/retiradas.ts` (su enlace viejo lleva a la lección que las recoge, o al
> nivel si se quitaron sin sustituta, y su progreso pasa a la lección de destino). Los minutos salen por encima de la
> estimación de abajo (4053) porque las lecciones fusionadas se midieron por longitud del texto final y nunca bajan de lo
> que duraba la lección corta. Las tablas de fuentes se renombraron, ampliaron o archivaron (`docs/fuentes/archivo/`).

Revisión de las 252 lecciones con el criterio que eligió Victor el 6/12/2026: *«El resto de contenidos quiero que de verdad sirvan para nuestro cometido, no quiero contenido de paja que no sirva realmente para nada sino solo añadir por añadir»*. Alcance elegido: **operador y certificaciones**. Una lección se queda si la necesita un operador de una planta de principios activos (reactores vitrificados con camisa, recipientes de adición de vidrio, condensadores, filtro Nutsche, centrífuga y secaderos) **o** si la pide el temario oficial de alguno de estos exámenes:

- Certificado de profesionalidad **QUIE0108** (unidades `uf0227` a `uf0232` y `mf0048` de `src/certs/prep.ts`).
- Módulos del **Técnico Superior en Fabricación de Productos Farmacéuticos** (RD 832/2014) que mapea `src/certs/data.ts`: 1387, 1388, 1389, 1390, 1391, 1392, 1394, 1395, 1396 y 0191. También QUIM0109, que está en el mismo archivo.
- **Microcredencial GMP + GDP de la UPV** (unidades `gmp1` a `gmp9` y `gdp` de `prep.ts`).
- La teoría de **SAP C_TS422** (unidades `sap-md`, `sap-plan`, `sap-exec`, `sap-gmp`) se mantiene, con baja prioridad.

El título de Laboratorio de Análisis y Control de Calidad (RD 1395/2007), que cita `docs/temario.md`, **no** está en `src/certs/data.ts`: lo que solo justificaba ese título se ha mirado con más dureza.

Esta auditoría se escribió como propuesta; se aplicó el 6/12/2026 (ver la nota de arriba).

## 1. Cifras

| | Lecciones | Minutos de estudio |
|---|---:|---:|
| Ahora | 252 | 6854 min (114 h) |
| Después de la propuesta | 123 | 4053 min (68 h) (estimado) |
| Diferencia | -129 | -2801 min (-47 h, -41 %) |

El CLAUDE.md recuerda que la auditoría de noviembre midió 27 horas frente a las 610 de QUIE0108 y pidió ampliar. Esta propuesta no contradice eso: lo que baja es la repetición y lo que no pide ningún examen; todos los temas del temario oficial siguen cubiertos. Si después se amplía, que sea en lo de planta (niveles 11 a 15).

Acciones propuestas:

- **Se queda**: 100 lecciones (muchas reciben el contenido de su gemela «a fondo»).
- **Recortar**: 23 lecciones (se dice qué apartados salen).
- **Fusionar**: 105 lecciones desaparecen como lección propia y su contenido útil pasa a otra.
- **Quitar**: 24 lecciones.

Los minutos de después son una estimación: cuando una corta recibe su «a fondo», se cuentan los minutos de la «a fondo» más lo que se le añade y menos lo que se recorta. La mayor parte del ahorro no viene de borrar temas, sino de no estudiar dos veces el mismo tema (la corta y la «a fondo» repiten la idea clave, el ejemplo y el vocabulario).

Por nivel:

| Nivel | Bloque | Lecciones ahora | Minutos ahora | Lecciones después | Minutos después |
|---:|---|---:|---:|---:|---:|
| 0 | Arranque | 9 | 218 | 5 | 162 |
| 1 | Fundamentos de química | 17 | 479 | 9 | 300 |
| 2 | Reacciones químicas | 20 | 609 | 9 | 328 |
| 3 | Química orgánica | 16 | 461 | 8 | 279 |
| 4 | El laboratorio | 12 | 314 | 6 | 146 |
| 5 | Muestreo y preparación de muestras | 8 | 205 | 3 | 92 |
| 6 | Análisis químico clásico | 11 | 297 | 5 | 136 |
| 7 | Análisis instrumental | 16 | 440 | 7 | 184 |
| 8 | Ensayos físicos y fisicoquímicos | 9 | 236 | 5 | 140 |
| 9 | Microbiología y áreas limpias | 9 | 244 | 5 | 152 |
| 10 | Calidad analítica | 11 | 291 | 5 | 144 |
| 11 | Fluidos, sólidos y energía | 12 | 347 | 7 | 272 |
| 12 | Operaciones de planta | 23 | 620 | 13 | 478 |
| 13 | Instrumentación y control | 10 | 278 | 5 | 200 |
| 14 | Mantenimiento y servicios auxiliares | 8 | 214 | 4 | 156 |
| 15 | Seguridad y medio ambiente | 12 | 327 | 6 | 231 |
| 16 | GMP y calidad | 12 | 293 | 6 | 216 |
| 17 | Acondicionamiento y almacén | 8 | 211 | 4 | 154 |
| 18 | Arquitectura de sistemas | 6 | 162 | 2 | 32 |
| 19 | LIMS, MES, SCADA y ERP | 9 | 225 | 4 | 117 |
| 20 | Integridad de datos | 8 | 217 | 4 | 106 |
| 21 | Validación de sistemas informatizados | 6 | 166 | 1 | 28 |

## 2. Cómo se fusiona, en general

1. **Sobrevive el slug de la lección corta** y recibe el texto de la «a fondo». Motivo: las cortas son las que citan `src/certs/prep.ts`, `src/content/operador.ts`, la edición de operador y el progreso guardado de Victor; las largas tienen menos dependencias y su texto es el que está verificado con su tabla de `docs/fuentes/`. También en las fusiones de tres lecciones (estequiometría, cinética, muestreo, espectroscopia y ERP).
2. La lección que sobrevive conserva arriba la idea clave de la corta (lectura de 5 minutos) y debajo la parte «a fondo»: así la ruta del operador (`operador.ts`) sigue teniendo un principio corto.
3. El test se une: se quitan las preguntas repetidas y se dejan las demás. El vocabulario se une sin términos repetidos (el glosario se genera de las lecciones con `npm run gen:catalog`; los términos que solo estaban en una lección quitada desaparecen del glosario: hay que comprobar que siguen los que importan).
4. Para no romper enlaces ni progreso, se añade un mapa de slugs antiguos a nuevos (por ejemplo en `src/content/index.ts`) que use la página `/leccion/[slug]` para redirigir (la web es estática, como ya hace `Redirige.tsx`) y que `src/lib/progress.ts` use para pasar las lecciones hechas al slug nuevo.
5. Las tablas de fuentes se unen: `docs/fuentes/<larga>.fuentes.md` pasa a llamarse como el slug que sobrevive. Las de lecciones quitadas se archivan, no se borran.
6. `src/content/tarjetas.ts`: las tarjetas no se renombran (ids estables); solo se cambia su campo `lesson` al slug que sobrevive. Las de lecciones quitadas se quedan si su contenido sigue en otra lección.
7. La edición de operador (`operador/`, retirada el 2/12/2026) sigue en el CI con `check:operador`: sus `ajustes.ts` cambian textos de lecciones cortas y fallarán cuando cambie el texto. Hay que decidir si se ajustan o si se saca `check:operador` del CI.
8. Hay que actualizar después: el número de lecciones en `src/components/shell/nav.ts` («252 lecciones en 22 niveles») y en el CLAUDE.md, y `docs/temario.md`.

## 3. Lección por lección

«Min» son los minutos de ahora; «Después» los estimados de la lección que queda (0 si desaparece). Las dependencias completas de las lecciones que se fusionan o se quitan están en el apartado 4.

### Nivel 0. Arranque

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `empieza-aqui` | 12 | se queda | 12 | Entrada de la ruta del operador. |
| `matematicas-utiles` | 12 | se queda | 40 | Recibe `matematicas-a-fondo` entero. UF0227 (magnitudes y conversiones). Lo usan los problemas y las tarjetas. |
| `matematicas-a-fondo` | 40 | fusionar con `matematicas-utiles` | 0 | Repite y amplía la corta. Se pasa entera; la corta aporta solo sus preguntas del test. |
| `unidades-y-conversiones` | 18 | se queda | 38 | Recibe `unidades-a-fondo`. UF0227. Ruta del operador. |
| `unidades-a-fondo` | 38 | fusionar con `unidades-y-conversiones` | 0 | Mismo tema. Se pasa entera (bar g y mbar abs son de cada turno). |
| `densidad` | 10 | se queda | 38 | Recibe `densidad-a-fondo`. UF0227 y cada carga de disolvente (litros a kilos). |
| `densidad-a-fondo` | 38 | fusionar con `densidad` | 0 | Mismo tema. Se pasa entera. Lo que trate de medir la densidad en el laboratorio se deja a `densidad-viscosidad` para no repetir. |
| `planta-de-api` | 12 | recortar | 34 | Recibe `planta-a-fondo`. UF0228 (proceso continuo y discontinuo). Se quita «El mapa del temario» (describe el aula, no la planta). |
| `planta-a-fondo` | 38 | fusionar con `planta-de-api` | 0 | Mismo tema; «un turno contado hora a hora» y «quién firma qué» son de operador y se pasan. |

### Nivel 1. Fundamentos de química

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `la-materia` | 12 | se queda | 38 | Recibe `materia-a-fondo`. UF0227. |
| `materia-a-fondo` | 38 | fusionar con `la-materia` | 0 | Mismo tema. Se pasa entera. |
| `energia-y-calor` | 20 | recortar | 16 | Base de Q = m·cp·ΔT (UF0229, transmisión de calor) y de los problemas. Se quitan «Calor y temperatura no son lo mismo» y «Calor específico», que repite `frio-y-refrigeracion` (antes `calor-y-frio-a-fondo`): se deja uno solo de los dos textos. |
| `atomos-y-tabla-periodica` | 15 | se queda | 36 | Recibe `atomos-a-fondo`. UF0227 (elementos y tabla periódica). |
| `atomos-a-fondo` | 36 | fusionar con `atomos-y-tabla-periodica` | 0 | Mismo tema. Se pasa entera. |
| `enlaces-y-polaridad` | 12 | se queda | 38 | Recibe `enlaces-a-fondo`. UF0227 (enlace). Explica por qué se disuelve o no algo: extracción y cristalización. |
| `enlaces-a-fondo` | 38 | fusionar con `enlaces-y-polaridad` | 0 | Mismo tema. Se pasa entera. |
| `el-mol` | 18 | se queda | 38 | Recibe `mol-a-fondo`. UF0227 y cada cálculo de carga. |
| `mol-a-fondo` | 38 | fusionar con `el-mol` | 0 | Mismo tema. Se pasa entera. |
| `disoluciones` | 15 | se queda | 38 | Recibe `disoluciones-a-fondo`. UF0227; base de la cristalización. |
| `disoluciones-a-fondo` | 38 | fusionar con `disoluciones` | 0 | Mismo tema. Se pasa entera. |
| `sistemas-dispersos-a-fondo` | 38 | recortar | 26 | Emulsiones en la extracción y espumas en reactor y destilación pasan en planta; «sistemas dispersos y agitación» está en el módulo 1389 de la FP. Se quitan «Efecto Tyndall», «Por qué un coloide no se junta: estabilidad» y «Micelas y concentración micelar crítica». |
| `logaritmos-y-exponenciales` | 28 | se queda | 28 | Hace falta para el pH (UF0227) y para el primer orden y Arrhenius de los problemas. Sin duplicado. |
| `acidos-bases-ph` | 15 | se queda | 42 | Recibe `acidos-bases-a-fondo` y dos apartados de `acido-base-avanzado-a-fondo`. UF0227 y UF0231 (pH en planta). |
| `acidos-bases-a-fondo` | 38 | fusionar con `acidos-bases-ph` | 0 | Mismo tema. Se pasa entera. |
| `estructura-electronica-a-fondo` | 40 | quitar | 0 | Orbitales, números cuánticos, Bohr y reglas de llenado: no lo pide UF0227 (que se queda en elementos, tabla periódica y enlace), ni ningún módulo de la FP de fabricación farmacéutica, ni lo usa un operador. Su parte 10 (llama, absorción atómica, ICP) ya está en `otras-tecnicas`. |
| `geometria-molecular-a-fondo` | 40 | quitar | 0 | Lewis con cargas formales, RPECV, hibridación, Born-Haber y bandas metálicas: nivel de bachillerato de ciencias o de grado, fuera de UF0227 y de la FP. La polaridad que necesita un operador ya está en `enlaces-y-polaridad`. |

### Nivel 2. Reacciones químicas

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `ecuaciones-y-estequiometria` | 18 | se queda | 42 | Recibe `estequiometria-a-fondo` y `reactivo-limitante`. UF0227 (estequiometría, reactivo limitante, rendimiento). |
| `reactivo-limitante` | 12 | fusionar con `ecuaciones-y-estequiometria` | 0 | Ya se trata a fondo dentro de `estequiometria-a-fondo` (lo dice el propio CLAUDE.md). Se pasan sus preguntas del test. |
| `estequiometria-a-fondo` | 40 | fusionar con `ecuaciones-y-estequiometria` | 0 | Mismo tema. Se pasa entera. |
| `rendimiento-y-balance` | 12 | se queda | 38 | Recibe `balance-a-fondo`. UF0227 y UF0228 (balances de materia). |
| `balance-a-fondo` | 38 | fusionar con `rendimiento-y-balance` | 0 | Mismo tema. Se pasa entera. |
| `calor-de-reaccion` | 18 | se queda | 40 | Recibe `termoquimica-a-fondo`. UF0228 y UF0230; es la seguridad del reactor. |
| `termoquimica-a-fondo` | 40 | fusionar con `calor-de-reaccion` | 0 | Mismo tema. Se pasa entera. |
| `velocidad-y-catalisis` | 12 | recortar | 46 | Recibe `cinetica-a-fondo` y parte de `ley-de-velocidad-a-fondo`. UF0228 y módulo 1389 (cinética, catalizadores y su regeneración). |
| `cinetica-a-fondo` | 38 | fusionar con `velocidad-y-catalisis` | 0 | Mismo tema. Se pasa entera. |
| `ley-de-velocidad-a-fondo` | 40 | fusionar con `velocidad-y-catalisis` | 0 | Tercera lección del mismo tema. Se pasan solo «Las ecuaciones integradas» (primer orden, que usa el problema `primer-orden`), «Vida útil y envenenamiento» y «Regenerar o recuperar» (módulo 1389). Se quitan «Ley diferencial», «Órdenes a partir de velocidades iniciales», «Seudoorden» y «Cómo saber el orden con los datos del IPC»: son de cinética de laboratorio, no de operador ni de examen. |
| `equilibrio-quimico` | 12 | se queda | 38 | Recibe `equilibrio-a-fondo`. UF0227 (equilibrio químico); el reparto y la solubilidad sirven en extracción y cristalización. |
| `equilibrio-a-fondo` | 38 | fusionar con `equilibrio-quimico` | 0 | Mismo tema. Se pasa entera. |
| `gases-a-fondo` | 38 | recortar | 34 | Nitrógeno, inertización, botellas y gases licuados: tarea diaria; módulo 1392 (gases). Se quita «Equilibrios entre gases: Kp y Kc» (no lo pide nadie y lo repite `equilibrio-quimico`). |
| `diagramas-de-fases-a-fondo` | 40 | recortar | 30 | Presión de vapor, Raoult y azeótropos los pide UF0227 (presión de vapor y ebullición) y el módulo 1389 (diagramas de fases). Se quitan «La regla de las fases», «El diagrama del CO₂, el hielo seco y el punto crítico» y «Ósmosis y presión osmótica». |
| `termodinamica-a-fondo` | 40 | quitar | 0 | Entropía, Gibbs, ley de Hess y energías de enlace: ni UF0227/UF0228 ni el módulo 1389 (que pide balances de materia y energía, ya en `rendimiento-y-balance` y `calor-de-reaccion`) lo piden, y el operador no lo usa. El calor de reacción que sí importa ya está en `calor-de-reaccion`. |
| `acido-base-avanzado-a-fondo` | 40 | fusionar con `acidos-bases-ph` | 0 | Se pasan solo «Tampones: cómo funcionan y cuánto aguantan» y «En planta: el pH decide la fase» (lavados ácidos y básicos). Se quitan Arrhenius/Brønsted, Ka/Kb, grado de disociación, polipróticos y anfóteros: equilibrio iónico de bachillerato, fuera de UF0227. |
| `oxidacion-reduccion` | 15 | recortar | 34 | Recibe `redox-a-fondo`. UF0228 (tipos de reacción). Al pasar `redox-a-fondo` se quitan «Parte 5. La hidrogenación catalítica» (ya está en `hidrogenacion-a-fondo`) y «Parte 9. Pilas y electrodos, solo como idea». |
| `redox-a-fondo` | 40 | fusionar con `oxidacion-reduccion` | 0 | Mismo tema. Se pasa salvo las partes 5 y 9. |
| `formulacion-inorganica-a-fondo` | 38 | recortar | 26 | Leer bien una etiqueta (sosa, ácido clorhídrico, hipoclorito) es de operador y UF0227 habla de compuestos. Se quitan «Parte 7. Oxoácidos y oxoaniones: la familia del cloro» y «Parte 8. Oxisales e hidrogenosales» salvo los cuatro o cinco compuestos que salen en planta. No se pudo releer la ficha oficial de QUIE0108 (ver notas): si la ficha pide formulación completa, se deja entera. |
| `electroquimica-a-fondo` | 40 | quitar | 0 | Pilas, Nernst general, electrólisis, leyes de Faraday y recubrimientos: no lo pide UF0227/UF0228 ni la FP de fabricación farmacéutica. Lo útil ya está en otra parte: el Karl Fischer culombimétrico en `karl-fischer`, la corrosión galvánica en `materiales-y-corrosion-a-fondo` y el electrodo de pH en `potenciometria-conductimetria`. |

### Nivel 3. Química orgánica

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `carbono-y-formulas` | 15 | se queda | 38 | Recibe `organica-a-fondo`. UF0227 (química orgánica). |
| `organica-a-fondo` | 38 | fusionar con `carbono-y-formulas` | 0 | Mismo tema. Se pasa entera. |
| `grupos-funcionales` | 15 | se queda | 38 | Recibe `grupos-funcionales-a-fondo`. UF0227 (grupos funcionales). |
| `grupos-funcionales-a-fondo` | 38 | fusionar con `grupos-funcionales` | 0 | Mismo tema. Se pasa entera. |
| `reacciones-en-api` | 15 | se queda | 40 | Recibe `reacciones-en-api-a-fondo`. UF0228 (tipos de reacción). |
| `reacciones-en-api-a-fondo` | 40 | fusionar con `reacciones-en-api` | 0 | Mismo tema. Se pasa entera. |
| `reactividad-organica-a-fondo` | 40 | quitar | 0 | Mecanismos SN1/SN2, eliminación, Markovnikov y sustitución electrófila aromática: química orgánica de grado, fuera de UF0227/UF0228 y del módulo 1394. El apartado «De la reacción a la impureza» se pasa a `impurezas-ich`. |
| `polimeros-a-fondo` | 38 | recortar | 28 | Juntas, guantes, mangueras y plásticos de planta son del operador; el módulo 0191 pide la degradación de los no metálicos. Se quitan «Dos maneras de enhebrar: adición y condensación» y «Residuos y medio ambiente» (ya en `emergencias-y-residuos`). |
| `disolventes-organicos` | 18 | se queda | 38 | Recibe `disolventes-a-fondo`. UF0227 y cada lote (disolventes residuales, recuperación). |
| `disolventes-a-fondo` | 38 | fusionar con `disolventes-organicos` | 0 | Mismo tema. Se pasa entera. |
| `isomeros-y-quiralidad` | 15 | se queda | 15 | Se deja la corta: explica por qué la especificación pide pureza enantiomérica. No la pide ningún examen del alcance, así que no hace falta más. |
| `quiralidad-a-fondo` | 38 | quitar | 0 | Repite la corta con 38 minutos de descriptores R/S, diastereoisómeros y resolución: no lo pide UF0227 ni la FP de fabricación, y el operador no actúa sobre ello. Basta `isomeros-y-quiralidad`. |
| `polimorfismo-y-sales` | 15 | se queda | 40 | Recibe `polimorfismo-a-fondo`. La forma cristalina cambia con la cristalización, el secado y la molienda que hace el operador; el módulo 1394 pide preformulación. |
| `polimorfismo-a-fondo` | 40 | fusionar con `polimorfismo-y-sales` | 0 | Mismo tema. Se pasa entera. |
| `impurezas-ich` | 18 | se queda | 42 | Recibe `impurezas-a-fondo` y «De la reacción a la impureza» de `reactividad-organica-a-fondo`. Ruta del operador. |
| `impurezas-a-fondo` | 40 | fusionar con `impurezas-ich` | 0 | Mismo tema. Se pasa entera. |

### Nivel 4. El laboratorio

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `material-y-seguridad-laboratorio` | 15 | se queda | 20 | Recibe una parte de `laboratorio-seguridad-a-fondo`. Módulo 1388 (técnicas generales de laboratorio). |
| `laboratorio-seguridad-a-fondo` | 38 | fusionar con `material-y-seguridad-laboratorio` | 0 | Se pasan solo «La vitrina de gases a fondo» y «Riesgos típicos y sus medidas». El resto (familias de material, limpieza del vidrio, cuentas del día) es trabajo del analista, no del operador, y el módulo 1388 lo pide sin esa profundidad. |
| `balanzas-y-pesada` | 15 | recortar | 30 | Recibe `balanzas-a-fondo`. Pesar y dispensar es tarea de operador (QUIM0109, MF0049 dispensado de materiales). Al pasar la larga se quitan «Las cuatro clases de exactitud» y «Cómo mide una balanza por dentro». |
| `balanzas-a-fondo` | 38 | fusionar con `balanzas-y-pesada` | 0 | Mismo tema. Se pasa salvo los dos apartados citados. |
| `material-volumetrico` | 12 | se queda | 12 | Se deja la corta (módulo 1388, técnicas generales de laboratorio). |
| `volumetrico-a-fondo` | 38 | quitar | 0 | Micropipetas, diluidores, calibración gravimétrica de pipetas y cinco repeticiones de una pipeta: trabajo de analista. Ni UF0231 ni el módulo 1388 piden esa profundidad, y el operador no usa material volumétrico. Basta `material-volumetrico`. |
| `metrologia-calibracion` | 15 | recortar | 28 | Recibe `metrologia-a-fondo`. UF0227 (errores) y UF0232 (alcance, error, precisión). Al pasar la larga se quitan «Tipo A y tipo B» y «Un presupuesto de incertidumbre completo». |
| `metrologia-a-fondo` | 40 | fusionar con `metrologia-calibracion` | 0 | Mismo tema. Se pasa salvo los dos apartados citados. |
| `reactivos-patrones-soluciones` | 15 | se queda | 22 | Recibe una parte de `reactivos-patrones-a-fondo`. Módulo 1388 (preparación de disoluciones). |
| `reactivos-patrones-a-fondo` | 38 | fusionar con `reactivos-patrones-soluciones` | 0 | Se pasan solo «Preparar disoluciones: tres cuentas» y «Disoluciones valoradas y el factor». El resto (calidades de reactivo, recepción en el laboratorio, diluciones en serie) es del analista. |
| `buenas-practicas-laboratorio` | 12 | se queda | 34 | Recibe `buenas-practicas-laboratorio-a-fondo`. Capítulo 6 de las GMP (unidad gmp6) y la base de una investigación OOS. |
| `buenas-practicas-laboratorio-a-fondo` | 38 | fusionar con `buenas-practicas-laboratorio` | 0 | Mismo tema. Se pasa salvo «Dos normas con nombres parecidos: GMP del laboratorio y BPL» resumido a un párrafo. |

### Nivel 5. Muestreo y preparación de muestras

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `plan-de-muestreo` | 12 | fusionar con `toma-de-muestras` | 0 | Lección corta que repite la primera parte de `muestreo-a-fondo`. Se pasan sus preguntas del test. |
| `toma-de-muestras` | 15 | se queda | 42 | Recibe `plan-de-muestreo`, `muestreo-a-fondo` y el cuarteo de `preparacion-muestra-a-fondo`. UF0231 (plan de muestreo y técnicas) y gmp6; ruta del operador. Muestrear es tarea del operador. |
| `muestreo-a-fondo` | 38 | fusionar con `toma-de-muestras` | 0 | Mismo tema, contado equipo por equipo (reactor, centrífuga, filtro-secador): se pasa entera. |
| `conservacion-y-custodia` | 10 | se queda | 38 | Recibe `custodia-a-fondo`. UF0231 (conservación y transporte). |
| `custodia-a-fondo` | 38 | fusionar con `conservacion-y-custodia` | 0 | Mismo tema. Se pasa entera. |
| `preparacion-de-la-muestra` | 12 | se queda | 12 | Se deja la corta (módulo 1388, preparación de muestras). |
| `preparacion-muestra-a-fondo` | 40 | fusionar con `toma-de-muestras` | 0 | Solo «Homogeneizar y reducir: el cuarteo paso a paso» va a `toma-de-muestras` (se hace en planta). El resto (disolver, diluir, derivatizar, digerir, blancos) es del analista y lo cubre la corta. |
| `operaciones-laboratorio-a-fondo` | 40 | quitar | 0 | Filtrar, extraer, destilar, rotavapor y recristalizar en el banco del laboratorio: repite en pequeño las operaciones de planta del nivel 12, que son las que usa el operador y pide UF0228. Ningún examen del alcance pide el Soxhlet ni el rotavapor. |

### Nivel 6. Análisis químico clásico

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `volumetrias-acido-base` | 18 | recortar | 30 | Recibe `valoraciones-a-fondo`. Módulo 1388 (métodos volumétricos) y dos problemas. Al pasar la larga se quitan «Valoración por retroceso» y «Valoraciones en medio no acuoso». |
| `valoraciones-a-fondo` | 38 | fusionar con `volumetrias-acido-base` | 0 | Mismo tema. Se pasa salvo los dos apartados citados. |
| `volumetrias-redox-complexometria` | 12 | se queda | 12 | Se deja la corta (módulo 1388, métodos volumétricos). |
| `volumetrias-especiales-a-fondo` | 38 | quitar | 0 | Permanganimetría, yodometría, EDTA y argentometría a fondo: el módulo 1388 pide los métodos volumétricos en general y la corta ya los presenta; el operador no los hace. |
| `gravimetria` | 12 | se queda | 18 | Recibe el residuo de ignición de `gravimetria-a-fondo`. Módulo 1388 (métodos gravimétricos). |
| `gravimetria-a-fondo` | 38 | fusionar con `gravimetria` | 0 | Solo «Residuo de ignición o cenizas sulfatadas» y «La cuenta del residuo, con tres pasos» (ensayo de la especificación del API). El factor gravimétrico, la precipitación y el desecador son del analista. |
| `karl-fischer` | 15 | se queda | 38 | Recibe `karl-fischer-a-fondo`. UF0231 (agua) y control de secado en el simulador. |
| `karl-fischer-a-fondo` | 38 | fusionar con `karl-fischer` | 0 | Mismo tema. Se pasa entera. |
| `calculo-y-expresion-de-resultados` | 12 | se queda | 38 | Recibe `calculo-de-resultados-a-fondo` y los gráficos de control de `estadistica-laboratorio-a-fondo`. UF0231 (tratamiento de resultados). |
| `calculo-de-resultados-a-fondo` | 36 | fusionar con `calculo-y-expresion-de-resultados` | 0 | Mismo tema. Se pasa entera. |
| `estadistica-laboratorio-a-fondo` | 40 | quitar | 0 | t de Student, prueba F, Grubbs, Dixon y adiciones estándar: estadística de analista. UF0231 pide tratamiento de resultados (media, desviación), que ya da `calculo-y-expresion-de-resultados`. Solo «Gráficos de control del laboratorio» se pasa allí. |

### Nivel 7. Análisis instrumental

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `espectroscopia-uv-vis` | 15 | recortar | 26 | Recibe `espectroscopia-infrarrojo` y `espectroscopia-a-fondo`, recortadas. Módulo 1388 (técnicas instrumentales, sin detallar). Una sola lección: «La luz y el espectro: UV-Vis e infrarrojo». |
| `espectroscopia-infrarrojo` | 12 | fusionar con `espectroscopia-uv-vis` | 0 | Mismo bloque (espectroscopia). Se pasa entera: la identificación por IR es el ensayo de identidad del lote. |
| `espectroscopia-a-fondo` | 38 | fusionar con `espectroscopia-uv-vis` | 0 | Se pasan «La ley de Lambert-Beer», «Para qué sirve el UV-Vis en un laboratorio de API» e «Identificar un principio activo». Se quitan «El espectrofotómetro por dentro», «Las comprobaciones del equipo», «Nanómetros y números de onda» y el detalle del FTIR/ATR. |
| `cromatografia-principios` | 15 | recortar | 26 | Recibe `cromatografia-a-fondo`. Módulo 1388 y el 1390 (cromatografía). El operador lee el resultado del control en proceso. |
| `cromatografia-a-fondo` | 38 | fusionar con `cromatografia-principios` | 0 | Se pasan «El cromatograma, pieza a pieza», «La idoneidad del sistema» y «De áreas a resultados: normalización». Se quitan las fórmulas de k′, α, Rs, N y T, el patrón interno y el factor de respuesta relativo: son del analista. |
| `hplc` | 18 | recortar | 28 | Recibe `hplc-a-fondo`. Riqueza e impurezas del lote; módulo 1390. Al pasar la larga se quitan «Preparar 1 L de fase móvil con tampón» y «Cuentas de equipo». |
| `hplc-a-fondo` | 40 | fusionar con `hplc` | 0 | Mismo tema. Se pasa salvo los dos apartados citados. |
| `cromatografia-de-gases` | 12 | se queda | 30 | Recibe `gc-a-fondo`. Disolventes residuales: deciden cuándo para el secado. Módulo 1390. |
| `gc-a-fondo` | 38 | fusionar con `cromatografia-de-gases` | 0 | Mismo tema. Se pasa salvo «Orden de salida». |
| `capa-fina-a-fondo` | 38 | recortar | 24 | La capa fina se usa como control de fin de reacción en planta y el módulo 1390 la nombra. Se quitan «HPTLC», «Revelar: ver lo que no se ve» (a un párrafo) y «De ver a medir: el ensayo límite». |
| `potenciometria-conductimetria` | 12 | se queda | 38 | Recibe `potenciometria-a-fondo`. UF0231 (pH y conductividad en planta): el operador calibra y lee el pH-metro. |
| `potenciometria-a-fondo` | 38 | fusionar con `potenciometria-conductimetria` | 0 | Mismo tema. Se pasa entera. |
| `otras-tecnicas` | 10 | se queda | 12 | Se deja la corta (10 min) con un párrafo sobre ICP y paladio tomado de `otras-tecnicas-a-fondo`: basta para entender un certificado. |
| `otras-tecnicas-a-fondo` | 38 | quitar | 0 | DRX, RMN, espectrometría de masas, LC-MS de nitrosaminas e ICP a fondo: equipos de laboratorio central que ni el operador usa ni pide un examen del alcance. Basta `otras-tecnicas`. |
| `espectroscopia-atomica-a-fondo` | 40 | quitar | 0 | Absorción atómica, horno de grafito, ICP-OES, ICP-MS y fluorescencia molecular: fuera del operador y de los temarios del alcance. El paladio con ICH Q3D ya sale en `impurezas-ich` y en `otras-tecnicas`. |
| `tecnicas-opticas-a-fondo` | 38 | quitar | 0 | Refractometría, polarimetría, turbidez y escala platino-cobalto: el módulo 1388 solo dice «técnicas analíticas instrumentales» y «medida de variables físicas» sin nombrarlas, y no forman parte del trabajo del operador. Si en la planta de Victor se mide el índice de refracción como control en proceso, se deja «La ley de Snell» y «El refractómetro». |

### Nivel 8. Ensayos físicos y fisicoquímicos

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `punto-de-fusion-dsc` | 12 | recortar | 28 | Recibe `analisis-termico-a-fondo`. Módulo 1388 (ensayos físicos) y seguridad de proceso (DSC). Al pasar la larga se quitan «Calibrar el DSC con indio» y «Verificar el aparato con sustancias de referencia». |
| `analisis-termico-a-fondo` | 38 | fusionar con `punto-de-fusion-dsc` | 0 | Mismo tema. Se pasa salvo los dos apartados citados. |
| `identificacion-quimica-a-fondo` | 38 | recortar | 20 | El módulo 1388 pide «identificación de compuestos orgánicos». Se quitan «Ensayos a la llama», «Análisis elemental» y «Derivados y su punto de fusión» (química analítica clásica que la farmacopea ya no usa para un API). |
| `densidad-viscosidad` | 12 | se queda | 32 | Recibe `densidad-y-viscosidad-a-fondo`. UF0227 y UF0231 (densidad y viscosidad). |
| `densidad-y-viscosidad-a-fondo` | 38 | fusionar con `densidad-viscosidad` | 0 | Mismo tema. Se pasa salvo «De la densidad a la concentración: etanol y agua» (tablas de alcoholimetría). |
| `tamano-de-particula` | 12 | se queda | 34 | Recibe `tamano-de-particula-a-fondo`. Lo deciden la cristalización y la molienda que hace el operador. |
| `tamano-de-particula-a-fondo` | 40 | fusionar con `tamano-de-particula` | 0 | Mismo tema. Se pasa salvo «Método 3: el microscopio». |
| `aspecto-solubilidad` | 10 | se queda | 26 | Recibe `aspecto-y-solubilidad-a-fondo`. Módulo 1388 (caracteres organolépticos); el operador es quien ve primero un producto de mal aspecto. |
| `aspecto-y-solubilidad-a-fondo` | 36 | fusionar con `aspecto-solubilidad` | 0 | Se pasa salvo «Cuentas de la solución de ensayo» y «La absorbancia: el color con un número». |

### Nivel 9. Microbiología y áreas limpias

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `microorganismos-y-contaminacion` | 12 | se queda | 38 | Recibe `microbiologia-a-fondo`. Módulos 1392 (desinfección) y 1390; capítulos 3 y 5 de las GMP. |
| `microbiologia-a-fondo` | 38 | fusionar con `microorganismos-y-contaminacion` | 0 | Mismo tema. Se pasa entera. |
| `recuento-microbiano-endotoxinas` | 15 | se queda | 20 | Recibe una parte de `ensayos-microbiologicos-a-fondo`. Módulo 1388 (análisis microbiológico). |
| `ensayos-microbiologicos-a-fondo` | 38 | fusionar con `recuento-microbiano-endotoxinas` | 0 | Solo «Primero, qué se aplica a tu planta» y la monitorización ambiental. Se quitan la cuenta de UFC/g, los microorganismos específicos, la máxima dilución válida y los controles del LAL: trabajo del microbiólogo. |
| `tecnicas-microbiologicas-a-fondo` | 40 | recortar | 18 | El módulo 1388 pide «controles de esterilidad y eficacia de la esterilización»: se quedan «Esterilizar», «El autoclave», «D, z y F0», «Filtración esterilizante» y «Bioindicadores y cintas». Se quitan microscopio, tinción de Gram, medios, siembra, identificación, NMP, grupos de riesgo y cabina de seguridad biológica (laboratorio de microbiología, no planta química). |
| `salas-limpias` | 15 | se queda | 38 | Recibe `salas-limpias-a-fondo`. Unidad gmp3 y módulo 1392. |
| `salas-limpias-a-fondo` | 38 | fusionar con `salas-limpias` | 0 | Mismo tema. Se pasa entera; revisar que no repita «cascada de presiones» de `hvac-y-presiones`. |
| `vestimenta-y-comportamiento` | 10 | se queda | 38 | Recibe `vestimenta-a-fondo`. Unidad gmp2 (personal e higiene) y entrada diaria a planta. |
| `vestimenta-a-fondo` | 38 | fusionar con `vestimenta-y-comportamiento` | 0 | Mismo tema. Se pasa entera. |

### Nivel 10. Calidad analítica

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `especificaciones-y-metodos` | 12 | se queda | 40 | Recibe `especificaciones-a-fondo`. Unidades gmp6 y uf0231. |
| `especificaciones-a-fondo` | 40 | fusionar con `especificaciones-y-metodos` | 0 | Mismo tema. Se pasa entera. |
| `validacion-de-metodos` | 15 | se queda | 15 | Se deja la corta: el capítulo 6 de las GMP y el módulo 1387 piden saber que los métodos se validan, no cómo. |
| `validacion-de-metodos-a-fondo` | 38 | quitar | 0 | Las cuentas de recuperación, repetibilidad, recta de calibrado y LOD/LOQ con ICH Q2(R2) son del analista que valida. Ni UF0231 ni la microcredencial GMP lo piden; basta `validacion-de-metodos`. |
| `oos-y-oot` | 12 | se queda | 36 | Recibe `oos-a-fondo`. Unidad gmp6; en la fase II el investigador pregunta al operador. |
| `oos-a-fondo` | 38 | fusionar con `oos-y-oot` | 0 | Mismo tema. Se pasa salvo «Resultados atípicos y pruebas estadísticas». |
| `estabilidad` | 12 | se queda | 15 | Recibe «Qué tiene que ver todo esto contigo» de `estabilidad-a-fondo`. Unidad gmp6. |
| `estabilidad-a-fondo` | 38 | fusionar con `estabilidad` | 0 | Solo el último apartado. Zonas climáticas, ICH Q1B y Q1E y cámaras climáticas son del laboratorio de estabilidad; la corta ya da lo que pide gmp6. |
| `certificado-de-analisis` | 10 | se queda | 38 | Recibe `liberacion-de-lotes-a-fondo`. Unidades gmp6 y sap-exec (decisión de empleo). |
| `liberacion-de-lotes-a-fondo` | 38 | fusionar con `certificado-de-analisis` | 0 | Mismo tema. Se pasa entera (incluye qué mira calidad en la hoja del operador). |
| `calidad-del-laboratorio-a-fondo` | 38 | quitar | 0 | ISO 17025, acreditación ENAC, ensayos de aptitud y puntuación z: es del título de Laboratorio de Análisis (RD 1395/2007), que no está en `src/certs/data.ts`. Un laboratorio de control de un API trabaja con GMP, no con 17025, y el operador no lo toca. |

### Nivel 11. Fluidos, sólidos y energía

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `fluidos-a-fondo` | 38 | se queda | 38 | UF0229 (mecánica de fluidos) y módulo 1392 (estática y dinámica de fluidos). Sin duplicado. |
| `tuberias-y-valvulas` | 15 | se queda | 38 | Recibe `tuberias-y-valvulas-a-fondo`. UF0229, UF0230 y UF0232. |
| `tuberias-y-valvulas-a-fondo` | 38 | fusionar con `tuberias-y-valvulas` | 0 | Mismo tema. Se pasa entera. |
| `materiales-y-corrosion-a-fondo` | 38 | se queda | 38 | Reactores vitrificados y acero inoxidable: los equipos de Victor. Módulo 0191 (corrosión). |
| `bombas` | 15 | se queda | 40 | Recibe `bombas-a-fondo`. UF0229 (bombas). |
| `bombas-a-fondo` | 40 | fusionar con `bombas` | 0 | Mismo tema. Se pasa entera. |
| `calor-vapor-intercambiadores` | 18 | se queda | 38 | Recibe `vapor-y-calderas-a-fondo`. UF0229 y UF0230 (vapor y purgadores); módulo 1392. |
| `vapor-y-calderas-a-fondo` | 38 | fusionar con `calor-vapor-intercambiadores` | 0 | Mismo tema. Se pasa entera. |
| `frio-y-refrigeracion` | 12 | se queda | 40 | Recibe `calor-y-frio-a-fondo`. UF0230 (refrigeración). Pasa a llamarse «Intercambio de calor y frío». |
| `calor-y-frio-a-fondo` | 40 | fusionar con `frio-y-refrigeracion` | 0 | Mismo tema. Se pasa entera; de ella se queda el único texto de «calor específico» (se quita de `energia-y-calor`). |
| `solidos-y-balances` | 15 | se queda | 40 | Recibe `solidos-a-fondo`. UF0228; cargar polvos es tarea de operador. Su apartado de balance de materia se quita porque ya está en `rendimiento-y-balance`. |
| `solidos-a-fondo` | 40 | fusionar con `solidos-y-balances` | 0 | Mismo tema. Se pasa entera. |

### Nivel 12. Operaciones de planta

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `reactor-y-servicios` | 15 | se queda | 38 | Recibe `reactor-a-fondo`. UF0228 y UF0230. Equipo principal de Victor. |
| `reactor-a-fondo` | 38 | fusionar con `reactor-y-servicios` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `agitacion-a-fondo` | 38 | se queda | 38 | UF0228 (agitación y mezcla) y módulo 1389. Revisar al fusionar el reactor que «Agitación: para qué sirve» y «Tipos de agitador» de `reactor-a-fondo` no repitan esta lección: allí basta un párrafo y un enlace. |
| `hidrogenacion-a-fondo` | 40 | se queda | 40 | Hidrogenaciones y catalizadores son habituales en plantas de API; el módulo 1389 pide catalizadores y su regeneración. Si en la planta de Victor no se hidrogena, se puede recortar a la mitad (seguridad del hidrógeno y del catalizador pirofórico). |
| `carga-e-inertizacion` | 15 | se queda | 32 | Recibe `inertizacion-a-fondo`. UF0230, MF0048 y gmp5. |
| `inertizacion-a-fondo` | 30 | fusionar con `carga-e-inertizacion` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `extraccion-liquido-liquido` | 15 | se queda | 38 | Recibe `extraccion-a-fondo`. UF0228. |
| `extraccion-a-fondo` | 38 | fusionar con `extraccion-liquido-liquido` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `destilacion` | 15 | se queda | 38 | Recibe `destilacion-a-fondo`. UF0227, UF0228 y UF0230. |
| `destilacion-a-fondo` | 38 | fusionar con `destilacion` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `cristalizacion` | 18 | se queda | 38 | Recibe `cristalizacion-a-fondo`. UF0228. |
| `cristalizacion-a-fondo` | 38 | fusionar con `cristalizacion` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `adsorcion-y-absorcion-a-fondo` | 40 | se queda | 40 | Tratamiento con carbón en el reactor, lavador de gases y evaporación: módulo 1389 (separación por difusión). |
| `centrifuga` | 15 | se queda | 32 | Recibe `centrifuga-a-fondo`. UF0228 y UF0230. Equipo de Victor. |
| `centrifuga-a-fondo` | 30 | fusionar con `centrifuga` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `filtros` | 12 | se queda | 34 | Recibe `filtros-a-fondo`. UF0228 y UF0230. Nutsche y filtro-secador de Victor. |
| `filtros-a-fondo` | 32 | fusionar con `filtros` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `secaderos` | 15 | se queda | 32 | Recibe `secado-a-fondo`. UF0228. Equipo de Victor. |
| `secado-a-fondo` | 30 | fusionar con `secaderos` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `molienda-y-tamizado` | 12 | se queda | 40 | Recibe `molienda-a-fondo`. UF0228. |
| `molienda-a-fondo` | 40 | fusionar con `molienda-y-tamizado` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |
| `limpieza-de-equipos` | 18 | se queda | 38 | Recibe `limpieza-a-fondo`. UF0230 y gmp3. |
| `limpieza-a-fondo` | 38 | fusionar con `limpieza-de-equipos` | 0 | Mismo tema. Se pasa entera; la corta aporta sus preguntas y lo que verías en la hoja. |

### Nivel 13. Instrumentación y control

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `medidas-de-proceso` | 18 | se queda | 40 | Recibe `instrumentos-a-fondo`. UF0232 (medida de variables) y módulo 1395. |
| `instrumentos-a-fondo` | 40 | fusionar con `medidas-de-proceso` | 0 | Mismo tema. Se pasa entera. |
| `pid-y-simbologia` | 15 | se queda | 38 | Recibe `pid-a-fondo`. UF0228, UF0229 y UF0232. |
| `pid-a-fondo` | 38 | fusionar con `pid-y-simbologia` | 0 | Mismo tema. Se pasa entera. |
| `lazos-de-control` | 15 | se queda | 40 | Recibe `lazos-a-fondo`. UF0232 y módulo 1395. |
| `lazos-a-fondo` | 40 | fusionar con `lazos-de-control` | 0 | Mismo tema. Se pasa entera. |
| `dcs-scada-recetas` | 15 | se queda | 40 | Recibe `sistema-de-control-a-fondo`. UF0232 y módulo 1395 (DCS, SCADA, PLC). |
| `sistema-de-control-a-fondo` | 40 | fusionar con `dcs-scada-recetas` | 0 | Mismo tema. Se pasa entera. |
| `alarmas-y-enclavamientos` | 15 | se queda | 42 | Recibe `alarmas-y-seguridad-a-fondo`. UF0229, UF0230 y UF0232. |
| `alarmas-y-seguridad-a-fondo` | 42 | fusionar con `alarmas-y-enclavamientos` | 0 | Mismo tema. Se pasa entera. |

### Nivel 14. Mantenimiento y servicios auxiliares

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `agua-farmaceutica` | 15 | se queda | 40 | Recibe `agua-a-fondo`. UF0230 y módulo 1392 (aguas farmacéuticas). |
| `agua-a-fondo` | 40 | fusionar con `agua-farmaceutica` | 0 | Mismo tema. Se pasa entera. |
| `aire-y-nitrogeno` | 12 | se queda | 40 | Recibe `gases-de-planta-a-fondo`. UF0229, UF0230 y módulo 1392. |
| `gases-de-planta-a-fondo` | 40 | fusionar con `aire-y-nitrogeno` | 0 | Mismo tema. Se pasa entera. |
| `hvac-y-presiones` | 12 | se queda | 36 | Recibe `hvac-y-salas-a-fondo`. gmp3 y módulo 1392 (climatización). Al fusionar se quita lo que repite `salas-limpias` (grados A-D). |
| `hvac-y-salas-a-fondo` | 40 | fusionar con `hvac-y-presiones` | 0 | Mismo tema. Se pasa entera. |
| `mantenimiento-gmp` | 15 | se queda | 40 | Recibe `mantenimiento-a-fondo`. UF0229, gmp3 y módulo 0191. |
| `mantenimiento-a-fondo` | 40 | fusionar con `mantenimiento-gmp` | 0 | Mismo tema. Se pasa entera. |

### Nivel 15. Seguridad y medio ambiente

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `pictogramas-y-fds` | 15 | se queda | 38 | Recibe `pictogramas-y-fds-a-fondo`. MF0048 y módulo 1391; ruta del operador. |
| `pictogramas-y-fds-a-fondo` | 38 | fusionar con `pictogramas-y-fds` | 0 | Mismo tema. Se pasa entera. |
| `epi` | 18 | se queda | 42 | Recibe `epi-a-fondo`. MF0048 y módulo 1391; ruta del operador. |
| `epi-a-fondo` | 42 | fusionar con `epi` | 0 | Mismo tema. Se pasa entera. |
| `incendio-y-atex` | 18 | se queda | 38 | Recibe `atex-a-fondo`. MF0048 y módulo 1391; ruta del operador. |
| `atex-a-fondo` | 38 | fusionar con `incendio-y-atex` | 0 | Mismo tema. Se pasa entera. |
| `exposicion-y-contencion` | 15 | se queda | 35 | Recibe `exposicion-a-fondo`. MF0048 y módulo 1391; ruta del operador. |
| `exposicion-a-fondo` | 35 | fusionar con `exposicion-y-contencion` | 0 | Mismo tema. Se pasa entera. |
| `permisos-y-consignacion` | 15 | se queda | 38 | Recibe `permisos-a-fondo`. MF0048 y módulo 1391; ruta del operador. |
| `permisos-a-fondo` | 38 | fusionar con `permisos-y-consignacion` | 0 | Mismo tema. Se pasa entera. |
| `emergencias-y-residuos` | 15 | se queda | 40 | Recibe `emergencias-y-residuos-a-fondo`. MF0048 y módulo 1391; ruta del operador. |
| `emergencias-y-residuos-a-fondo` | 40 | fusionar con `emergencias-y-residuos` | 0 | Mismo tema. Se pasa entera. |

### Nivel 16. GMP y calidad

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `gmp-e-ich-q7` | 15 | se queda | 34 | Recibe `sistema-de-calidad-a-fondo`. Unidades gmp1, gmp2 y gmp7; ruta del operador. |
| `sistema-de-calidad-a-fondo` | 34 | fusionar con `gmp-e-ich-q7` | 0 | Mismo tema. Se pasa entera. |
| `buenas-practicas-documentacion` | 15 | se queda | 38 | Recibe `hoja-de-produccion-a-fondo`. Unidad gmp4; la hoja es la herramienta principal del operador. |
| `hoja-de-produccion-a-fondo` | 34 | fusionar con `buenas-practicas-documentacion` | 0 | Mismo tema (registrar en la hoja de lote). Se pasa entera y se quita de ella lo que ya repita `alcoa-plus` (buenas prácticas en papel). |
| `turno-y-factor-humano-a-fondo` | 38 | se queda | 38 | Relevo, comunicación y error humano: trabajo diario del operador. Sin duplicado. |
| `desviaciones` | 15 | se queda | 36 | Recibe `desviaciones-y-capa-a-fondo` y la parte de CAPA de `capa-y-control-de-cambios`. Unidades gmp5, gmp8, gmp9 y mf0048. |
| `capa-y-control-de-cambios` | 12 | fusionar con `desviaciones` | 0 | Lección de 12 minutos con dos temas: la parte CAPA va a `desviaciones` y la de control de cambios a `gestion-de-riesgos`. Las unidades gmp1 y gmp9 que la citan pasan a citar esas dos. |
| `desviaciones-y-capa-a-fondo` | 34 | fusionar con `desviaciones` | 0 | Mismo tema. Se pasa entera. |
| `cualificacion-y-validacion` | 15 | se queda | 34 | Recibe `validacion-a-fondo`. Unidades gmp3 y gmp5. |
| `validacion-a-fondo` | 34 | fusionar con `cualificacion-y-validacion` | 0 | Mismo tema. Se pasa entera. |
| `gestion-de-riesgos` | 12 | se queda | 36 | Recibe `cambios-y-riesgos-a-fondo` y la parte de control de cambios de `capa-y-control-de-cambios`. Unidades gmp1 y mf0048. Pasa a llamarse «Control de cambios y gestión de riesgos». |
| `cambios-y-riesgos-a-fondo` | 35 | fusionar con `gestion-de-riesgos` | 0 | Mismo tema. Se pasa entera. |

### Nivel 17. Acondicionamiento y almacén

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `recepcion-y-cuarentena` | 15 | se queda | 38 | Recibe `recepcion-a-fondo`. Unidades gmp5 y sap-exec; módulo 1396. |
| `recepcion-a-fondo` | 38 | fusionar con `recepcion-y-cuarentena` | 0 | Mismo tema. Se pasa entera. |
| `almacenamiento` | 15 | se queda | 40 | Recibe `almacen-a-fondo`. Unidades gdp y uf0230; módulo 1396. |
| `almacen-a-fondo` | 40 | fusionar con `almacenamiento` | 0 | Mismo tema. Se pasa entera. |
| `envasado-y-etiquetado` | 15 | se queda | 38 | Recibe `envasado-a-fondo`. Unidades gdp; módulo 1396. |
| `envasado-a-fondo` | 38 | fusionar con `envasado-y-etiquetado` | 0 | Mismo tema. Se pasa entera. |
| `trazabilidad-y-distribucion` | 12 | se queda | 38 | Recibe `trazabilidad-a-fondo`. Unidades gdp y gmp8. |
| `trazabilidad-a-fondo` | 38 | fusionar con `trazabilidad-y-distribucion` | 0 | Mismo tema. Se pasa entera. |

### Nivel 18. Arquitectura de sistemas

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `sistemas-isa-95` | 15 | se queda | 18 | Recibe «Cuando un sistema se cae» de `mapa-de-sistemas-a-fondo`. Saber qué sistema hace qué basta al operador; ningún examen del alcance pide ISA-95. |
| `mapa-de-sistemas-a-fondo` | 38 | quitar | 0 | Repite la corta con 38 minutos de modelo físico ISA-95, escalas de tiempo e interfaces: no lo pide QUIE0108, la FP de fabricación (que solo nombra «sistemas informáticos») ni la microcredencial GMP, y el operador no lo necesita. «Cuando un sistema se cae» se pasa a `sistemas-isa-95`. |
| `datos-maestros-e-integracion` | 18 | fusionar con `sap-en-planta` | 0 | Datos maestros pesan un 11-20 % del examen SAP (unidad sap-md), que se mantiene en baja prioridad. Se pasan «Datos maestros y datos de transacción» y «Trampas clásicas»; bases de datos relacionales e interfaces se quitan (no las usa el operador ni las pregunta SAP). |
| `datos-maestros-a-fondo` | 38 | quitar | 0 | Datos maestros, listas de materiales e interfaces a fondo: no es tarea del operador ni lo piden QUIE0108, la FP o la microcredencial; para SAP basta lo que pasa a `sap-en-planta`. «Por qué un cambio de maestro pasa por control de cambios» puede ir en un párrafo a `gestion-de-riesgos`. |
| `ciberseguridad-ot` | 15 | recortar | 14 | Se deja la corta para «Lo que te toca a ti» (memorias USB, correos, contraseñas) y recibe «Trabajar en modo degradado» de la larga. Se quita «IEC 62443» y «Normativa». Ningún examen del alcance la pide. |
| `ciberseguridad-ot-a-fondo` | 38 | quitar | 0 | Redes industriales, DMZ, amenazas documentadas y marco legal: ni el operador ni ningún examen del alcance (QUIE0108, FP de fabricación, GMP) lo piden. «Trabajar en modo degradado» se pasa a `ciberseguridad-ot`. |

### Nivel 19. LIMS, MES, SCADA y ERP

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `lims` | 15 | se queda | 15 | Se deja la corta: el operador solo ve el estado de la muestra. |
| `lims-a-fondo` | 38 | quitar | 0 | Plantillas de especificación, cálculos validados y audit trail del LIMS: trabajo del laboratorio y del equipo de sistemas. Ningún examen del alcance lo pide; basta `lims`. |
| `mes-y-ebr` | 15 | se queda | 38 | Recibe `mes-y-ebr-a-fondo`. Hoja de producción electrónica: si la planta de Victor tiene MES, es su herramienta diaria. Unidad sap-exec. |
| `mes-y-ebr-a-fondo` | 38 | fusionar con `mes-y-ebr` | 0 | Mismo tema. Se pasa entera. |
| `scada-e-historiador` | 15 | recortar | 28 | Recibe `scada-e-historiador-a-fondo`. Leer una tendencia es tarea del operador y el módulo 1395 pide SCADA. Al fusionar se quita «Una pantalla de supervisión, como la verás en el turno», que repite `dcs-scada-recetas`, y «Exportar datos para un informe». |
| `scada-e-historiador-a-fondo` | 38 | fusionar con `scada-e-historiador` | 0 | Mismo tema. Se pasa salvo los dos apartados citados. |
| `erp-y-sap-a-fondo` | 38 | fusionar con `sap-en-planta` | 0 | Tercera lección sobre el ERP. Se pasan «Los estados de la orden de proceso», «Las clases de movimiento, comprobadas», «El recorrido de un lote, documento a documento» y «Estados de stock y cuarentena». Se quitan «Por qué el ERP se valida» (ya en `validacion-de-sistemas`) y la trazabilidad (ya en `trazabilidad-y-distribucion`). |
| `erp-y-trazabilidad` | 10 | fusionar con `sap-en-planta` | 0 | 10 minutos que repiten el principio de `sap-en-planta`. Las unidades sap-md, sap-plan y sap-exec que la citan pasan a citar `sap-en-planta`. |
| `sap-en-planta` | 18 | recortar | 36 | Recibe `erp-y-trazabilidad`, parte de `erp-y-sap-a-fondo` y parte de `datos-maestros-e-integracion`. Teoría de SAP C_TS422 (baja prioridad, pero se mantiene) y notificaciones que puede hacer el operador. Una sola lección «ERP y SAP en la planta». |

### Nivel 20. Integridad de datos

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `alcoa-plus` | 15 | se queda | 38 | Recibe `alcoa-a-fondo`. Unidades gmp4, uf0231 y sap-gmp; ruta del operador. |
| `alcoa-a-fondo` | 38 | fusionar con `alcoa-plus` | 0 | Mismo tema. Se pasa entera. |
| `part-11-y-anexo-11` | 20 | se queda | 22 | Se deja la corta (unidad gmp4, documentación) y recibe «Qué cambia para ti en el turno» de la larga. |
| `normas-integridad-a-fondo` | 38 | quitar | 0 | 21 CFR Part 11 apartado por apartado, la guía de la FDA de 2003 y el anexo 11 punto por punto: lectura de técnico de sistemas o de garantía de calidad. Ni el operador ni la microcredencial GMP (que pide el capítulo 4, no el anexo 11 a fondo) lo necesitan. Ojo: el CLAUDE.md la tiene en la lista de lecciones que se actualizan cuando salgan los borradores de 2025; si se quita, sale de esa lista. |
| `audit-trail-y-firma-electronica` | 12 | se queda | 32 | Recibe `audit-trail-a-fondo`. Unidades gmp4 y sap-gmp; el operador firma electrónicamente en el MES. |
| `audit-trail-a-fondo` | 38 | fusionar con `audit-trail-y-firma-electronica` | 0 | Mismo tema. Se pasa salvo «Cómo se configura». |
| `accesos-copias-y-archivo` | 18 | recortar | 14 | Se deja la corta para cuentas personales, contraseñas y segregación. Se quitan «Continuidad de negocio» y la parte de copias de seguridad (las lleva sistemas). |
| `accesos-y-archivo-a-fondo` | 38 | quitar | 0 | Matrices de perfiles, revisiones de accesos, cuentas de copias y plazos de conservación: trabajo de sistemas y calidad. No lo pide ningún examen del alcance; lo del operador ya está en la corta. |

### Nivel 21. Validación de sistemas informatizados

| Lección | Min | Acción | Después | Motivo |
|---|---:|---|---:|---|
| `validacion-de-sistemas` | 12 | se queda | 28 | Recibe `ciclo-de-vida-validacion` y `sistemas-en-operacion` resumidas. Unidad sap-gmp; el módulo 1387 solo pide «validación» de sistemas en general. Una lección «Sistemas informatizados validados»: qué es, el modelo en V, tu papel como usuario clave y qué hacer ante una incidencia. |
| `validacion-de-sistemas-a-fondo` | 38 | quitar | 0 | AMFE de un sistema, categorías GAMP, proveedores y CSA de la FDA: trabajo de validación de sistemas. No es del operador ni de ningún examen del alcance (la teoría SAP solo pide la idea). «Tu papel: usuario clave, pruebas y fallos» se pasa a `validacion-de-sistemas`. |
| `ciclo-de-vida-validacion` | 20 | fusionar con `validacion-de-sistemas` | 0 | Se pasan «El modelo en V» y «Cómo es una prueba». URS, especificaciones y matriz de trazabilidad se quedan en una frase. |
| `ciclo-de-validacion-a-fondo` | 38 | quitar | 0 | Validación paso a paso de un sistema de pesadas (URS, FS, IQ/OQ/PQ, matriz, migración): de técnico de validación, no de operador ni de los exámenes del alcance. |
| `sistemas-en-operacion` | 18 | fusionar con `validacion-de-sistemas` | 0 | Se pasan «Incidencias» y una frase de control de cambios. Nube, hojas de cálculo, IA y retirada se quitan. El CLAUDE.md la lista para actualizar con los borradores de 2025: si se fusiona, sale de esa lista. |
| `sistemas-en-operacion-a-fondo` | 40 | quitar | 0 | Parches, entornos, recuperación ante desastres, nube, anexo 22 de IA: gestión de sistemas. Ni operador ni examen del alcance. El CLAUDE.md la lista para actualizar con los borradores de 2025: si se quita, sale de esa lista. |

## 4. Dependencias de lo que se fusiona o se quita

Para cada lección que deja de existir como tal, lo que la cita y hay que cambiar al slug que sobrevive (o quitar). Leyenda: `prep.ts` con las unidades que la citan; `operador.ts`, ruta del operador; `practica.ts`, botón «Practicar»; `tarjetas.ts` con el número de tarjetas cuyo campo `lesson` la cita; `problemas` con el número de generadores de `src/problemas/generadores.ts` que la citan; `edición de operador`, `operador/src/edicion.ts` y `operador/src/ajustes.ts`; `media.ts`, vídeos o imágenes de `lessonMedia`; enlaces `/leccion/slug` desde el texto de otras lecciones o desde páginas; y su tabla de fuentes.

### Se fusionan

| Lección | Pasa a | Dependencias |
|---|---|---|
| `matematicas-a-fondo` | `matematicas-utiles` | docs/fuentes/matematicas-a-fondo.fuentes.md |
| `unidades-a-fondo` | `unidades-y-conversiones` | media.ts; enlaces desde `datos-maestros-a-fondo`; docs/fuentes/unidades-a-fondo.fuentes.md |
| `densidad-a-fondo` | `densidad` | media.ts; enlaces desde `datos-maestros-a-fondo`; docs/fuentes/densidad-a-fondo.fuentes.md |
| `planta-a-fondo` | `planta-de-api` | docs/fuentes/planta-a-fondo.fuentes.md |
| `materia-a-fondo` | `la-materia` | media.ts; docs/fuentes/materia-a-fondo.fuentes.md |
| `atomos-a-fondo` | `atomos-y-tabla-periodica` | media.ts; docs/fuentes/atomos-a-fondo.fuentes.md |
| `enlaces-a-fondo` | `enlaces-y-polaridad` | media.ts; docs/fuentes/enlaces-a-fondo.fuentes.md |
| `mol-a-fondo` | `el-mol` | media.ts; docs/fuentes/mol-a-fondo.fuentes.md |
| `disoluciones-a-fondo` | `disoluciones` | media.ts; docs/fuentes/disoluciones-a-fondo.fuentes.md |
| `acidos-bases-a-fondo` | `acidos-bases-ph` | media.ts; docs/fuentes/acidos-bases-a-fondo.fuentes.md |
| `reactivo-limitante` | `ecuaciones-y-estequiometria` | prep.ts: uf0227; tarjetas.ts (2); problemas (1); media.ts |
| `estequiometria-a-fondo` | `ecuaciones-y-estequiometria` | media.ts; docs/fuentes/estequiometria-a-fondo.fuentes.md |
| `balance-a-fondo` | `rendimiento-y-balance` | enlaces desde `erp-y-sap-a-fondo`; docs/fuentes/balance-a-fondo.fuentes.md |
| `termoquimica-a-fondo` | `calor-de-reaccion` | practica.ts; docs/fuentes/termoquimica-a-fondo.fuentes.md |
| `cinetica-a-fondo` | `velocidad-y-catalisis` | practica.ts; problemas (1); media.ts; docs/fuentes/cinetica-a-fondo.fuentes.md |
| `ley-de-velocidad-a-fondo` | `velocidad-y-catalisis` | problemas (1); media.ts; docs/fuentes/ley-de-velocidad-a-fondo.fuentes.md |
| `equilibrio-a-fondo` | `equilibrio-quimico` | docs/fuentes/equilibrio-a-fondo.fuentes.md |
| `acido-base-avanzado-a-fondo` | `acidos-bases-ph` | media.ts; docs/fuentes/acido-base-avanzado-a-fondo.fuentes.md |
| `redox-a-fondo` | `oxidacion-reduccion` | media.ts; docs/fuentes/redox-a-fondo.fuentes.md |
| `organica-a-fondo` | `carbono-y-formulas` | media.ts; docs/fuentes/organica-a-fondo.fuentes.md |
| `grupos-funcionales-a-fondo` | `grupos-funcionales` | media.ts; docs/fuentes/grupos-funcionales-a-fondo.fuentes.md |
| `reacciones-en-api-a-fondo` | `reacciones-en-api` | docs/fuentes/reacciones-en-api-a-fondo.fuentes.md |
| `disolventes-a-fondo` | `disolventes-organicos` | media.ts; docs/fuentes/disolventes-a-fondo.fuentes.md |
| `polimorfismo-a-fondo` | `polimorfismo-y-sales` | media.ts; docs/fuentes/polimorfismo-a-fondo.fuentes.md |
| `impurezas-a-fondo` | `impurezas-ich` | docs/fuentes/impurezas-a-fondo.fuentes.md |
| `laboratorio-seguridad-a-fondo` | `material-y-seguridad-laboratorio` | media.ts; docs/fuentes/laboratorio-seguridad-a-fondo.fuentes.md |
| `balanzas-a-fondo` | `balanzas-y-pesada` | enlaces desde `mes-y-ebr-a-fondo`; docs/fuentes/balanzas-a-fondo.fuentes.md |
| `metrologia-a-fondo` | `metrologia-calibracion` | enlaces desde `buenas-practicas-laboratorio-a-fondo`, `calculo-de-resultados-a-fondo`, `calidad-del-laboratorio-a-fondo`, `estadistica-laboratorio-a-fondo`; docs/fuentes/metrologia-a-fondo.fuentes.md |
| `reactivos-patrones-a-fondo` | `reactivos-patrones-soluciones` | enlaces desde `buenas-practicas-laboratorio-a-fondo`, `calidad-del-laboratorio-a-fondo`, `lims-a-fondo`; docs/fuentes/reactivos-patrones-a-fondo.fuentes.md |
| `buenas-practicas-laboratorio-a-fondo` | `buenas-practicas-laboratorio` | enlaces desde `calidad-del-laboratorio-a-fondo`; docs/fuentes/buenas-practicas-laboratorio-a-fondo.fuentes.md |
| `plan-de-muestreo` | `toma-de-muestras` | prep.ts: gmp6, uf0231 |
| `muestreo-a-fondo` | `toma-de-muestras` | enlaces desde `buenas-practicas-laboratorio-a-fondo`; docs/fuentes/muestreo-a-fondo.fuentes.md |
| `custodia-a-fondo` | `conservacion-y-custodia` | enlaces desde `buenas-practicas-laboratorio-a-fondo`, `lims-a-fondo`; docs/fuentes/custodia-a-fondo.fuentes.md |
| `preparacion-muestra-a-fondo` | `toma-de-muestras` | media.ts; docs/fuentes/preparacion-muestra-a-fondo.fuentes.md |
| `valoraciones-a-fondo` | `volumetrias-acido-base` | problemas (1); media.ts; docs/fuentes/valoraciones-a-fondo.fuentes.md |
| `gravimetria-a-fondo` | `gravimetria` | media.ts; docs/fuentes/gravimetria-a-fondo.fuentes.md |
| `karl-fischer-a-fondo` | `karl-fischer` | media.ts; enlaces desde `calculo-de-resultados-a-fondo`; docs/fuentes/karl-fischer-a-fondo.fuentes.md |
| `calculo-de-resultados-a-fondo` | `calculo-y-expresion-de-resultados` | media.ts; enlaces desde `estadistica-laboratorio-a-fondo`; docs/fuentes/calculo-de-resultados-a-fondo.fuentes.md |
| `espectroscopia-infrarrojo` | `espectroscopia-uv-vis` | media.ts |
| `espectroscopia-a-fondo` | `espectroscopia-uv-vis` | media.ts; docs/fuentes/espectroscopia-a-fondo.fuentes.md |
| `cromatografia-a-fondo` | `cromatografia-principios` | media.ts; enlaces desde `buenas-practicas-laboratorio-a-fondo`, `calculo-de-resultados-a-fondo`; docs/fuentes/cromatografia-a-fondo.fuentes.md |
| `hplc-a-fondo` | `hplc` | enlaces desde `buenas-practicas-laboratorio-a-fondo`; docs/fuentes/hplc-a-fondo.fuentes.md |
| `gc-a-fondo` | `cromatografia-de-gases` | media.ts; docs/fuentes/gc-a-fondo.fuentes.md |
| `potenciometria-a-fondo` | `potenciometria-conductimetria` | docs/fuentes/potenciometria-a-fondo.fuentes.md |
| `analisis-termico-a-fondo` | `punto-de-fusion-dsc` | media.ts; docs/fuentes/analisis-termico-a-fondo.fuentes.md |
| `densidad-y-viscosidad-a-fondo` | `densidad-viscosidad` | media.ts; docs/fuentes/densidad-y-viscosidad-a-fondo.fuentes.md |
| `tamano-de-particula-a-fondo` | `tamano-de-particula` | media.ts; docs/fuentes/tamano-de-particula-a-fondo.fuentes.md |
| `aspecto-y-solubilidad-a-fondo` | `aspecto-solubilidad` | media.ts; docs/fuentes/aspecto-y-solubilidad-a-fondo.fuentes.md |
| `microbiologia-a-fondo` | `microorganismos-y-contaminacion` | media.ts; docs/fuentes/microbiologia-a-fondo.fuentes.md |
| `ensayos-microbiologicos-a-fondo` | `recuento-microbiano-endotoxinas` | media.ts; docs/fuentes/ensayos-microbiologicos-a-fondo.fuentes.md |
| `salas-limpias-a-fondo` | `salas-limpias` | docs/fuentes/salas-limpias-a-fondo.fuentes.md |
| `vestimenta-a-fondo` | `vestimenta-y-comportamiento` | docs/fuentes/vestimenta-a-fondo.fuentes.md |
| `especificaciones-a-fondo` | `especificaciones-y-metodos` | enlaces desde `calculo-de-resultados-a-fondo`, `datos-maestros-a-fondo`, `lims-a-fondo`; docs/fuentes/especificaciones-a-fondo.fuentes.md |
| `oos-a-fondo` | `oos-y-oot` | enlaces desde `buenas-practicas-laboratorio-a-fondo`, `calculo-de-resultados-a-fondo`, `estadistica-laboratorio-a-fondo`; docs/fuentes/oos-a-fondo.fuentes.md |
| `estabilidad-a-fondo` | `estabilidad` | docs/fuentes/estabilidad-a-fondo.fuentes.md |
| `liberacion-de-lotes-a-fondo` | `certificado-de-analisis` | enlaces desde `lims-a-fondo`; docs/fuentes/liberacion-de-lotes-a-fondo.fuentes.md |
| `tuberias-y-valvulas-a-fondo` | `tuberias-y-valvulas` | docs/fuentes/tuberias-y-valvulas-a-fondo.fuentes.md |
| `bombas-a-fondo` | `bombas` | docs/fuentes/bombas-a-fondo.fuentes.md |
| `vapor-y-calderas-a-fondo` | `calor-vapor-intercambiadores` | tarjetas.ts (4); docs/fuentes/vapor-y-calderas-a-fondo.fuentes.md |
| `calor-y-frio-a-fondo` | `frio-y-refrigeracion` | tarjetas.ts (4); docs/fuentes/calor-y-frio-a-fondo.fuentes.md |
| `solidos-a-fondo` | `solidos-y-balances` | practica.ts; docs/fuentes/solidos-a-fondo.fuentes.md |
| `reactor-a-fondo` | `reactor-y-servicios` | practica.ts; tarjetas.ts (10); problemas (3); edición de operador (edicion.ts); enlaces desde `scada-e-historiador-a-fondo`; enlace en `simulador/reactor-v1`; docs/fuentes/reactor-a-fondo.fuentes.md |
| `inertizacion-a-fondo` | `carga-e-inertizacion` | practica.ts; tarjetas.ts (5); problemas (1); edición de operador (edicion.ts); enlace en `simulador/reactor-v1`; docs/fuentes/inertizacion-a-fondo.fuentes.md |
| `extraccion-a-fondo` | `extraccion-liquido-liquido` | practica.ts; docs/fuentes/extraccion-a-fondo.fuentes.md |
| `destilacion-a-fondo` | `destilacion` | practica.ts; docs/fuentes/destilacion-a-fondo.fuentes.md |
| `cristalizacion-a-fondo` | `cristalizacion` | practica.ts; docs/fuentes/cristalizacion-a-fondo.fuentes.md |
| `centrifuga-a-fondo` | `centrifuga` | practica.ts; tarjetas.ts (4); problemas (1); edición de operador (edicion.ts); docs/fuentes/centrifuga-a-fondo.fuentes.md |
| `filtros-a-fondo` | `filtros` | practica.ts; tarjetas.ts (5); problemas (1); edición de operador (edicion.ts); docs/fuentes/filtros-a-fondo.fuentes.md |
| `secado-a-fondo` | `secaderos` | practica.ts; tarjetas.ts (6); problemas (1); edición de operador (edicion.ts); docs/fuentes/secado-a-fondo.fuentes.md |
| `molienda-a-fondo` | `molienda-y-tamizado` | docs/fuentes/molienda-a-fondo.fuentes.md |
| `limpieza-a-fondo` | `limpieza-de-equipos` | practica.ts; docs/fuentes/limpieza-a-fondo.fuentes.md |
| `instrumentos-a-fondo` | `medidas-de-proceso` | docs/fuentes/instrumentos-a-fondo.fuentes.md |
| `pid-a-fondo` | `pid-y-simbologia` | docs/fuentes/pid-a-fondo.fuentes.md |
| `lazos-a-fondo` | `lazos-de-control` | practica.ts; docs/fuentes/lazos-a-fondo.fuentes.md |
| `sistema-de-control-a-fondo` | `dcs-scada-recetas` | enlaces desde `scada-e-historiador-a-fondo`; docs/fuentes/sistema-de-control-a-fondo.fuentes.md |
| `alarmas-y-seguridad-a-fondo` | `alarmas-y-enclavamientos` | practica.ts; enlaces desde `scada-e-historiador-a-fondo`; docs/fuentes/alarmas-y-seguridad-a-fondo.fuentes.md |
| `agua-a-fondo` | `agua-farmaceutica` | docs/fuentes/agua-a-fondo.fuentes.md |
| `gases-de-planta-a-fondo` | `aire-y-nitrogeno` | tarjetas.ts (5); problemas (1); docs/fuentes/gases-de-planta-a-fondo.fuentes.md |
| `hvac-y-salas-a-fondo` | `hvac-y-presiones` | docs/fuentes/hvac-y-salas-a-fondo.fuentes.md |
| `mantenimiento-a-fondo` | `mantenimiento-gmp` | docs/fuentes/mantenimiento-a-fondo.fuentes.md |
| `pictogramas-y-fds-a-fondo` | `pictogramas-y-fds` | practica.ts; tarjetas.ts (1); docs/fuentes/pictogramas-y-fds-a-fondo.fuentes.md |
| `epi-a-fondo` | `epi` | tarjetas.ts (1); docs/fuentes/epi-a-fondo.fuentes.md |
| `atex-a-fondo` | `incendio-y-atex` | tarjetas.ts (5); problemas (1); docs/fuentes/atex-a-fondo.fuentes.md |
| `exposicion-a-fondo` | `exposicion-y-contencion` | tarjetas.ts (1); problemas (1); docs/fuentes/exposicion-a-fondo.fuentes.md |
| `permisos-a-fondo` | `permisos-y-consignacion` | tarjetas.ts (5); docs/fuentes/permisos-a-fondo.fuentes.md |
| `emergencias-y-residuos-a-fondo` | `emergencias-y-residuos` | tarjetas.ts (4); enlaces desde `calidad-del-laboratorio-a-fondo`; docs/fuentes/emergencias-y-residuos-a-fondo.fuentes.md |
| `sistema-de-calidad-a-fondo` | `gmp-e-ich-q7` | enlaces desde `calidad-del-laboratorio-a-fondo`; docs/fuentes/sistema-de-calidad-a-fondo.fuentes.md |
| `hoja-de-produccion-a-fondo` | `buenas-practicas-documentacion` | practica.ts; edición de operador (edicion.ts, ajustes.ts); enlaces desde `alcoa-a-fondo`, `datos-maestros-a-fondo`, `mes-y-ebr-a-fondo`; docs/fuentes/hoja-de-produccion-a-fondo.fuentes.md |
| `capa-y-control-de-cambios` | `desviaciones` | prep.ts: gmp1, gmp9; tarjetas.ts (2) |
| `desviaciones-y-capa-a-fondo` | `desviaciones` | practica.ts; enlaces desde `calidad-del-laboratorio-a-fondo`, `erp-y-sap-a-fondo`, `sistemas-en-operacion-a-fondo`; docs/fuentes/desviaciones-y-capa-a-fondo.fuentes.md |
| `validacion-a-fondo` | `cualificacion-y-validacion` | enlaces desde `validacion-de-sistemas-a-fondo`; docs/fuentes/validacion-a-fondo.fuentes.md |
| `cambios-y-riesgos-a-fondo` | `gestion-de-riesgos` | enlaces desde `datos-maestros-a-fondo`, `sistemas-en-operacion-a-fondo`, `validacion-de-sistemas-a-fondo`; docs/fuentes/cambios-y-riesgos-a-fondo.fuentes.md |
| `recepcion-a-fondo` | `recepcion-y-cuarentena` | docs/fuentes/recepcion-a-fondo.fuentes.md |
| `almacen-a-fondo` | `almacenamiento` | enlaces desde `erp-y-sap-a-fondo`; docs/fuentes/almacen-a-fondo.fuentes.md |
| `envasado-a-fondo` | `envasado-y-etiquetado` | docs/fuentes/envasado-a-fondo.fuentes.md |
| `trazabilidad-a-fondo` | `trazabilidad-y-distribucion` | enlaces desde `erp-y-sap-a-fondo`; docs/fuentes/trazabilidad-a-fondo.fuentes.md |
| `datos-maestros-e-integracion` | `sap-en-planta` | enlaces desde `datos-maestros-a-fondo` |
| `mes-y-ebr-a-fondo` | `mes-y-ebr` | enlaces desde `normas-integridad-a-fondo`, `sistemas-en-operacion-a-fondo`; docs/fuentes/mes-y-ebr-a-fondo.fuentes.md |
| `scada-e-historiador-a-fondo` | `scada-e-historiador` | docs/fuentes/scada-e-historiador-a-fondo.fuentes.md |
| `erp-y-sap-a-fondo` | `sap-en-planta` | docs/fuentes/erp-y-sap-a-fondo.fuentes.md |
| `erp-y-trazabilidad` | `sap-en-planta` | prep.ts: sap-exec, sap-md, sap-plan |
| `alcoa-a-fondo` | `alcoa-plus` | practica.ts; enlaces desde `buenas-practicas-laboratorio-a-fondo`, `scada-e-historiador-a-fondo`; docs/fuentes/alcoa-a-fondo.fuentes.md |
| `audit-trail-a-fondo` | `audit-trail-y-firma-electronica` | enlaces desde `buenas-practicas-laboratorio-a-fondo`, `scada-e-historiador-a-fondo`; docs/fuentes/audit-trail-a-fondo.fuentes.md |
| `ciclo-de-vida-validacion` | `validacion-de-sistemas` | enlaces desde `validacion-de-sistemas-a-fondo` |
| `sistemas-en-operacion` | `validacion-de-sistemas` | enlaces desde `normas-integridad-a-fondo`, `validacion-de-sistemas-a-fondo` |

### Se quitan

| Lección | Dependencias | Qué hacer con ellas |
|---|---|---|
| `estructura-electronica-a-fondo` | media.ts; docs/fuentes/estructura-electronica-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `geometria-molecular-a-fondo` | media.ts; docs/fuentes/geometria-molecular-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `termodinamica-a-fondo` | docs/fuentes/termodinamica-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `electroquimica-a-fondo` | media.ts; docs/fuentes/electroquimica-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `reactividad-organica-a-fondo` | docs/fuentes/reactividad-organica-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `quiralidad-a-fondo` | media.ts; docs/fuentes/quiralidad-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `volumetrico-a-fondo` | media.ts; docs/fuentes/volumetrico-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `operaciones-laboratorio-a-fondo` | media.ts; docs/fuentes/operaciones-laboratorio-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `volumetrias-especiales-a-fondo` | docs/fuentes/volumetrias-especiales-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `estadistica-laboratorio-a-fondo` | problemas (1); media.ts; enlaces desde `calidad-del-laboratorio-a-fondo`; docs/fuentes/estadistica-laboratorio-a-fondo.fuentes.md | El problema `media-desviacion` pasa a `calculo-y-expresion-de-resultados`. Los enlaces que salen de ella desaparecen con ella; el enlace que llega desde `calidad-del-laboratorio-a-fondo` también se va (se quita). |
| `otras-tecnicas-a-fondo` | media.ts; docs/fuentes/otras-tecnicas-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `espectroscopia-atomica-a-fondo` | media.ts; docs/fuentes/espectroscopia-atomica-a-fondo.fuentes.md | Quitar sus vídeos o imágenes de `lessonMedia` y archivar su tabla de fuentes. |
| `tecnicas-opticas-a-fondo` | docs/fuentes/tecnicas-opticas-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `validacion-de-metodos-a-fondo` | media.ts; enlaces desde `estadistica-laboratorio-a-fondo`; docs/fuentes/validacion-de-metodos-a-fondo.fuentes.md | El enlace desde `estadistica-laboratorio-a-fondo` desaparece con esa lección. Vídeos de media.ts: pasarlos a `validacion-de-metodos` si siguen sirviendo. |
| `calidad-del-laboratorio-a-fondo` | docs/fuentes/calidad-del-laboratorio-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `mapa-de-sistemas-a-fondo` | enlaces desde `erp-y-sap-a-fondo`, `lims-a-fondo`, `mes-y-ebr-a-fondo`, `scada-e-historiador-a-fondo`; docs/fuentes/mapa-de-sistemas-a-fondo.fuentes.md | Cambiar los cuatro enlaces a `/leccion/sistemas-isa-95` (los de `erp-y-sap-a-fondo`, `mes-y-ebr-a-fondo` y `scada-e-historiador-a-fondo` se pasan con su texto; el de `lims-a-fondo` se va con ella). |
| `datos-maestros-a-fondo` | enlaces desde `erp-y-sap-a-fondo`, `lims-a-fondo`; docs/fuentes/datos-maestros-a-fondo.fuentes.md | El enlace desde `erp-y-sap-a-fondo` se cambia a `/leccion/sap-en-planta` al pasar su texto; el de `lims-a-fondo` se va con ella. Sus enlaces salientes a `unidades-a-fondo`, `densidad-a-fondo`, `hoja-de-produccion-a-fondo` y otros desaparecen. |
| `ciberseguridad-ot-a-fondo` | enlaces desde `accesos-y-archivo-a-fondo`, `normas-integridad-a-fondo`, `sistemas-en-operacion-a-fondo`; docs/fuentes/ciberseguridad-ot-a-fondo.fuentes.md | Los tres enlaces llegan desde lecciones que también se quitan (`accesos-y-archivo-a-fondo`, `normas-integridad-a-fondo`, `sistemas-en-operacion-a-fondo`): no queda ninguno roto. |
| `lims-a-fondo` | docs/fuentes/lims-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `normas-integridad-a-fondo` | enlaces desde `validacion-de-sistemas-a-fondo`; docs/fuentes/normas-integridad-a-fondo.fuentes.md | El enlace desde `validacion-de-sistemas-a-fondo` se va con ella. Quitarla de la lista de «borradores 2025» del CLAUDE.md. |
| `accesos-y-archivo-a-fondo` | enlaces desde `sistemas-en-operacion-a-fondo`; docs/fuentes/accesos-y-archivo-a-fondo.fuentes.md | El enlace desde `sistemas-en-operacion-a-fondo` se va con ella. |
| `validacion-de-sistemas-a-fondo` | docs/fuentes/validacion-de-sistemas-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `ciclo-de-validacion-a-fondo` | docs/fuentes/ciclo-de-validacion-a-fondo.fuentes.md | Archivar su tabla de fuentes. |
| `sistemas-en-operacion-a-fondo` | docs/fuentes/sistemas-en-operacion-a-fondo.fuentes.md | Quitarla de la lista de «borradores 2025» del CLAUDE.md. |

Ninguna de las lecciones que se quitan está en `prep.ts`, en la ruta del operador (`operador.ts`), en `practica.ts` ni en la edición de operador. Solo una tiene un problema generado (`estadistica-laboratorio-a-fondo`) y ninguna tiene tarjetas.

### Lecciones que se quedan pero cambian de texto y tienen dependencias sensibles

- Las que cita `prep.ts` y desaparecen: `reactivo-limitante` (uf0227), `plan-de-muestreo` (gmp6, uf0231), `capa-y-control-de-cambios` (gmp1, gmp9), `erp-y-trazabilidad` (sap-md, sap-plan, sap-exec). En `prep.ts` se cambia cada una por el slug que sobrevive (para `capa-y-control-de-cambios`: `desviaciones` en gmp9 y `gestion-de-riesgos` más `desviaciones` en gmp1).
- Botones «Practicar» (`src/content/practica.ts`) que cuelgan de una «a fondo» que se fusiona: `reactor-a-fondo`, `termoquimica-a-fondo`, `cinetica-a-fondo`, `inertizacion-a-fondo`, `extraccion-a-fondo`, `destilacion-a-fondo`, `cristalizacion-a-fondo`, `centrifuga-a-fondo`, `filtros-a-fondo`, `secado-a-fondo`, `limpieza-a-fondo`, `lazos-a-fondo`, `alarmas-y-seguridad-a-fondo`, `pictogramas-y-fds-a-fondo`, `hoja-de-produccion-a-fondo`, `desviaciones-y-capa-a-fondo`, `alcoa-a-fondo`, `solidos-a-fondo`. Se pasan a la clave del slug que sobrevive, uniendo las listas sin repetir. `check:sim` comprueba estas claves.
- Páginas con enlace fijo a una «a fondo»: `src/app/simulador/reactor-v1/page.tsx` enlaza `/leccion/reactor-a-fondo` y `/leccion/inertizacion-a-fondo` (pasan a `reactor-y-servicios` y `carga-e-inertizacion`, o los resuelve el mapa de redirecciones).
- Problemas que citan una «a fondo» que se fusiona (campo `leccion` de `src/problemas/generadores.ts`): `gases-a-fondo` se queda; `reactivo-limitante` pasa a `ecuaciones-y-estequiometria`; `ley-de-velocidad-a-fondo` y `cinetica-a-fondo` pasan a `velocidad-y-catalisis`; `valoraciones-a-fondo` a `volumetrias-acido-base`; `reactor-a-fondo` (3), `inertizacion-a-fondo`, `centrifuga-a-fondo`, `filtros-a-fondo`, `secado-a-fondo`, `gases-de-planta-a-fondo`, `atex-a-fondo` y `exposicion-a-fondo` a su corta. Los ids de los problemas no cambian (se guardan en `quimica-app:problemas:v1`).
- `scripts/check-sim-reactor-v2.mjs` contiene las cadenas «cristalizacion» y «centrifuga», pero como nombres de paso del simulador, no como slugs: no le afecta.

## 5. Lo que no se pudo verificar o depende de la planta

- **Ficha oficial de QUIE0108 (Lanbide)**: no se pudo abrir en esta sesión (la red no permite `web.lanbide.eus`). Para las decisiones de UF0227 a UF0232 se ha usado el desglose de temas de `src/certs/prep.ts`, que dice salir de esa ficha. Antes de quitar `estructura-electronica-a-fondo`, `geometria-molecular-a-fondo`, `termodinamica-a-fondo` y `electroquimica-a-fondo`, y de recortar `formulacion-inorganica-a-fondo`, conviene leer los contenidos de UF0227 en la ficha y confirmar que no piden configuración electrónica, formulación completa, entropía ni electroquímica.
- **Módulos de la FP (RD 832/2014)**: se leyeron en el BOE (texto consolidado, 6/12/2026). El 1388 pide gravimetría, volumetría, identificación de compuestos orgánicos, análisis microbiológico y esterilidad, y «técnicas analíticas instrumentales» sin nombrarlas; el 1390 nombra capa fina, HPLC y GC; el 1389 pide diagramas de fases, cinética, catalizadores y su regeneración, sistemas dispersos y agitación; el 1392 aguas farmacéuticas, climatización, gases, vapor y frío; el 1395 instrumentos, lazos, DCS, SCADA y PLC; el 1387 solo nombra «sistemas informáticos» y «validación»; ninguno nombra LIMS, MES, ERP, ciberseguridad ni integridad de datos.
- **Depende de la planta de Victor** (pregúntale): si se hidrogena (`hidrogenacion-a-fondo`), si se mide índice de refracción o rotación óptica en planta (`tecnicas-opticas-a-fondo`), si hay MES con hoja electrónica (`mes-y-ebr`) y si el operador usa SAP para notificar (`sap-en-planta`). Las propuestas están hechas para el caso más probable en una planta de API y se dice en cada fila qué cambiaría.
- **Minutos de después**: estimados a partir de los apartados que salen; los reales salen al reescribir.

## 6. Orden de trabajo sugerido

1. Victor da el visto bueno a esta lista (sobre todo a las que se quitan).
2. Mapa de slugs antiguos y redirección de `/leccion/[slug]` y del progreso, antes de tocar ninguna lección.
3. Quitar las lecciones sin dependencias y archivar sus fuentes (niveles 1, 2, 3, 7 y 10).
4. Fusionar por niveles, empezando por los que pide Victor como prioridad (11, 12, 13), y después 0-3, 15-17, 4-10 y 18-21. En cada nivel: unir texto, test, vocabulario y fuentes; cambiar `prep.ts`, `practica.ts`, `tarjetas.ts`, `problemas` y enlaces; `npm run check`, `check:certs`, `check:repaso`, `check:media`, `check:sim`, `check:problemas`, lint, tipos y build.
5. Actualizar `nav.ts`, `docs/temario.md` y el CLAUDE.md con los números nuevos.
