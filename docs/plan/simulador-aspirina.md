# Propuesta: el lote del simulador de planta con ácido acetilsalicílico

Propuesta del 7/12/2026. **Aprobada por Victor y hecha el mismo día** (su empresa no fabrica AAS; la regla de
CLAUDE.md cambió como dice el apartado 1). Lo que se construyó y en qué se apartó de este plan está en
`docs/simulador-vidrio.md` («Cambios respecto al plan»); las fuentes leídas, en `docs/fuentes/simulador-aspirina.fuentes.md`.
Este documento se guarda como estaba, salvo esta nota.

Victor pidió un producto que use **todos** los elementos de la planta de vidrio. La propuesta del paracetamol
(`simulador-paracetamol.md`) dejaba sin trabajo al condensador E-521, a los tubos SG-522 y SG-523 y al receptor D-524,
porque esa ruta no destila. Esta propuesta la sustituye.

El producto es el **ácido acetilsalicílico** (AAS, la aspirina; *acetylsalicylic acid*). Se obtiene acetilando el ácido
salicílico con anhídrido acético en ácido acético. Su lote recorre los 18 pasos de la hoja actual y usa todos los equipos:

- R-501;
- HV-511 y HV-512;
- E-521, SG-522, SG-523 y D-524;
- la bomba de vacío P-531;
- FN-551, C-552 y T-541;
- el PPV de disolvente y el palé de sacos.

## 1. Antes de nada: dos decisiones de Victor

Son las mismas que en la propuesta del paracetamol:

1. **Que su empresa no fabrique ácido acetilsalicílico** (ni use esta ruta). Si lo fabrica, chocaría con la regla de
   confidencialidad y habría que elegir otro producto.
2. **Cambiar la regla de CLAUDE.md** de que proceso, producto y receta son ficticios. Se propone:
   - química y producto reales, con datos públicos;
   - cantidades, límites de la «SOP», tiempos y códigos de equipo, ficticios;
   - la pantalla de inicio lo dice: «Proceso didáctico inspirado en la síntesis publicada del ácido acetilsalicílico.
     No es un procedimiento de fabricación».

## 2. Por qué encaja

| Elemento de la planta | Qué hace en el lote del AAS |
|---|---|
| PPV y carga por vacío (paso 3) | Ácido acético glacial, el disolvente. Inflamable y corrosivo: la inertización y el vidrio tienen sentido |
| Palé de sacos y boca con barrido de N₂ (paso 4) | Ácido salicílico sólido |
| HV-511 y FV-511, adición dosificada (pasos 6 y 7) | Anhídrido acético, con reacción que desprende calor y se puede acumular |
| Camisa con vapor y agua de torre | Calentar a la temperatura de reacción y quitar el calor de la adición |
| IPC (paso 9) | Ácido salicílico sin reaccionar |
| E-521, SG-522 y SG-523, D-524 y P-531 (paso 10) | Destilación de parte del ácido acético a vacío, para recuperarlo y concentrar antes de cristalizar |
| HV-512 y siembra (pasos 11 y 12) | Agua. Destruye el anhídrido que sobra, otra vez con calor, y hace de antidisolvente |
| Rampa a 30 °C (paso 13) | Cristalización por enfriamiento; el AAS es poco soluble en agua fría |
| FN-551 o C-552, T-541 (pasos 14 a 16) | Aislamiento, lavado con agua y secado suave; aguas madres con ácido acético a T-541 |

Además da una lección de calidad que el producto ficticio no tenía:

- El AAS se hidroliza en agua y vuelve a ácido salicílico, que es su impureza principal en la monografía (impureza C de
  la Ph. Eur. 0309).
- Si el agua entra demasiado caliente, o el lote se queda mucho tiempo con agua y calor, el producto puede salir fuera
  de especificación.

## 3. La ruta

Ácido salicílico + anhídrido acético da ácido acetilsalicílico + ácido acético.

C₇H₆O₃ + C₄H₆O₃ → C₉H₈O₄ + C₂H₄O₂

- **Masas molares** (recalculadas con los pesos atómicos de la IUPAC):
  - ácido salicílico: 138,12 g/mol;
  - anhídrido acético: 102,09 g/mol;
  - AAS: 180,16 g/mol;
  - ácido acético: 60,05 g/mol.
  - La ecuación cuadra: 240,21 = 240,21.
- **Condiciones publicadas**:
  - Una patente hace la mezcla de ácido salicílico y anhídrido acético entre 40 y 95 °C, con un exceso de anhídrido de
    alrededor del 20 % en moles.
  - Lo habitual es usar un catalizador ácido (sulfúrico o fosfórico).
  - En la industria se trabaja sobre todo por lotes.
  - El ácido acético que se recupera se recicla destilándolo.
- **Calor de reacción** (recalculado con la ley de Hess, a partir de dos datos de NIST):
  - anhídrido acético + agua da 2 de ácido acético: −58,4 kJ/mol (calorimetría a 30 °C);
  - AAS (sólido) + agua da ácido salicílico + ácido acético: −27,2 kJ/mol (Nelander, 1964);
  - por tanto, la acetilación da −58,4 − (−27,2) = **−31,2 kJ/mol**.
  - Es una estimación con los estados de esos dos datos, no un valor medido en el medio del lote. Si se encuentra una
    medida por calorimetría, manda la medida.
- **Lo que pasa al añadir agua**:
  - El anhídrido que sobra reacciona y desprende 58,4 kJ/mol. Una práctica de laboratorio avisa de que la mezcla puede
    llegar a hervir por ese calor.
  - El AAS se hidroliza poco a poco: en agua sin tampón, a 22,5 °C, tiene una vida media de unos 153 h, y la hidrólisis
    se acelera con la temperatura.
- **Solubilidad en agua**: unos 3 g/L a 25 °C y unos 10 g/L a 37 °C (ficha de Sigma-Aldrich; PubChem da 1 g en 300 mL
  y 1 g en 100 mL).

## 4. El lote propuesto (todo VE salvo lo que se cita)

VE = valor de ejemplo, como en `docs/simulador-vidrio.md`.

**Carga.** Se escala para que el anhídrido quepa en una sola carga de HV-511 (esfera de 200 L).

| Material | Cantidad | Cuenta |
|---|---|---|
| Ácido acético glacial | 600 L (unos 630 kg) | VE: suspensión agitable, por encima de los 600 L mínimos del R-501 con todo dentro |
| Ácido salicílico | 220 kg | 1593 mol |
| Ácido sulfúrico (catalizador) | unos pocos kg, por la boca | VE: cantidad y si hace falta, **por verificar** |
| Anhídrido acético | 195 kg, unos 181 L | 1,2 equivalentes (1911 mol), como la patente; densidad de 1,08 kg/L, por verificar |
| Agua purificada (HV-512) | 2 cargas de 190 L | VE |

**Rendimiento teórico**: 1593 mol × 180,16 g/mol = 287,0 kg de AAS.

**Calor de la adición**:

- 1593 mol × 31,2 kJ/mol = 50 MJ.
- Con unos 3,9 MJ/K de masa más acero (cp del ácido acético por leer en NIST; el resto VE), la subida adiabática es de
  unos 13 K.
- Si el anhídrido se acumula a 60 °C, la masa llegaría a unos 73 °C, por encima de un TAH de 70 °C (VE).
- Es menos brusco que el lote ficticio (unos 32 K), porque la reacción real desprende menos calor. Se mantiene la
  lección de dosificar sin acumular, con la cinética ajustada para que se note.

**Calor del agua**:

- Las 318 mol de anhídrido que sobran dan unos 19 MJ al añadir la primera agua, unos 5 K más.
- Por eso la primera carga de HV-512 se dosifica despacio y con la camisa en agua.

## 5. La hoja de producción, paso a paso

Se compara con la hoja actual de 18 pasos (`src/sim/vidrio/hoja.ts`). **No se quita ningún paso.**

| # | Hoy (AX-33) | Con AAS | Cambio |
|---|---|---|---|
| 1 | Comprobaciones previas | Igual | — |
| 2 | Inertización | Igual. Motivo: el ácido acético y el anhídrido son inflamables (H226) | Texto |
| 3 | Carga de 2400 L de IPA desde PPV | Carga de 600 L de ácido acético glacial desde PPV, por vacío | Material y cantidad |
| 4 | Carga de 300 kg de AX-31 por la boca | Carga de 220 kg de ácido salicílico y del catalizador. EPI: polvo que daña los ojos (H318) y sospechoso de dañar al feto (H361d) | Material y EPI |
| 5 | Calentar a 60 °C con vapor | Igual (60 °C, VE dentro de los 40–95 °C de la patente) | — |
| 6 | Preparar HV-511 (168 kg de B-32) | Preparar HV-511: aspirar 181 L de anhídrido acético | Material |
| 7 | Adición dosificada (≥ 60 min) | Igual, manteniendo 60–65 °C con agua de torre | Química |
| 8 | Reflujo 1 h | Mantenimiento 1 h a 80 °C (VE) para completar la reacción. No hierve: el ácido acético hierve a unos 118 °C | Consigna; sin reflujo |
| 9 | IPC 1 (B-32 ≤ 0,5 %) | IPC: ácido salicílico residual por HPLC (límite VE) | Análisis |
| 10 | Destilación atmosférica | Destilación **a vacío** con P-531 de unos 300 L de ácido acético a D-524, por E-521, mirando SG-522 y SG-523 | Pasa a vacío |
| 11 | Preparar HV-512 (190 L de agua) | Igual | — |
| 12 | Antidisolvente y siembra | Primera agua despacio, con la masa a ≤ 60 °C (destruye el anhídrido y desprende calor), y siembra con 1,5 kg de AAS | Calor nuevo al dosificar agua |
| 13 | Cristalización a 30 °C | Igual: segunda carga de agua, rampa a 30 °C a ≤ 10 °C/h y 1 h | Curva de solubilidad |
| 14 | Preparar el aislamiento | Igual | — |
| 15 | Descarga y aclarado | Igual; las aguas madres (ácido acético diluido) a T-541 | Texto |
| 16 | Lavado y secado | Lavado con agua de torre y secado a ≤ 50 °C (VE), para no hidrolizar ni descomponer el producto | Consigna |
| 17 | Envasado | Igual | — |
| 18 | Limpieza y cierre | Igual | — |

**Por qué destilar a vacío.** A presión atmosférica el ácido acético hierve a unos 118 °C. La camisa llegaría con vapor
a 3 bar g (143,7 °C), pero tener el producto horas a esa temperatura es arriesgado para un éster que se descompone al
fundir. **No se ha encontrado una fuente** que diga a qué temperatura se degrada en ácido acético. A vacío se destila
más frío (VE: unos 150–200 mbar abs).

Esto añade al simulador una destilación a vacío: la P-531 ya existe y hoy solo se usa para inertizar y cargar. Hay que
calcular la temperatura de ebullición con la presión, con la ecuación de Antoine del ácido acético de NIST, todavía por
leer.

## 6. Los números del modelo que cambian

- **Componentes**: ácido acético (disolvente), agua, ácido salicílico (sólido y disuelto), anhídrido acético, AAS
  (disuelto y cristal) y catalizador. Salen el IPA y la sal.
- **Reacciones**:
  - acetilación (−31,2 kJ/mol, recalculado);
  - hidrólisis del anhídrido (−58,4 kJ/mol, leído);
  - hidrólisis lenta del AAS a ácido salicílico, más rápida con agua y temperatura (VE ajustado con la vida media leída).
  - Cinéticas con Arrhenius, VE.
- **Ebullición y destilación**:
  - Antoine del ácido acético (NIST, por leer).
  - Raoult ideal, como hoy. El ácido acético en vapor forma dímeros y se aleja del ideal: no se modelaría y el
    documento del modelo lo diría.
- **Solubilidad del AAS**:
  - en agua: los dos puntos leídos (3 g/L a 25 °C y 10 g/L a 37 °C);
  - en mezclas de ácido acético y agua: **no hay dato leído**. Se ajustaría como VE para un rendimiento de alrededor
    del 90 %.
- **Alarmas**: TAH 70 °C y TAHH 78 °C en la adición; en el agua, las mismas (VE).
- **Especificación final**: ácido salicílico libre (impureza C) y pérdida por desecación, con los límites de la
  monografía vigente cuando se hayan leído. Las versiones vistas no coinciden entre sí (ver apartado 9).
- **Lo que no cambia**: camisa, vapor, agua de torre, gases, N₂, choque térmico del vidrio, condensador, FN-551, C-552,
  secado y envasado.

## 7. Averías y errores clásicos que encajan

Las 12 averías actuales siguen valiendo. Dos ganan sentido propio:

- **Agua de torre caliente**: el agua no se lleva el calor de la adición ni el del anhídrido al añadir agua.
- **Bomba de vacío que no llega**: ahora también estropea la destilación, porque el lote hierve más caliente.

Errores de libro nuevos para el operador automático (`operador.ts`):

- añadir el agua de golpe: hierve por el anhídrido que sobra;
- añadir el agua con la masa caliente: sube el ácido salicílico libre y el lote sale fuera de especificación;
- secar demasiado caliente: el mismo efecto.

## 8. Qué hay que cambiar en el código (estimación)

- **Motor** (`src/sim/vidrio/`):
  - `parametros.ts` y `materia.ts` (componentes y datos);
  - `proceso.ts` (tres reacciones, destilación a vacío, cristalización);
  - `gas.ts` (vacío durante la destilación);
  - `hoja.ts` y `pasos.ts` (los mismos 18 pasos, con textos y límites nuevos);
  - `operador.ts`, `seguridad.ts` y `averias.ts`.
- **Partidas guardadas**: clave nueva `quimica-app:planta-vidrio:v2`.
- **Pantalla** (`src/components/sim/planta/`): textos de `guia.ts`, `fichas.ts`, `Inicio.tsx`, `Final.tsx`,
  `Controles.tsx` y las etiquetas que nombran AX-31, B-32 o AX-33.
- **Lecciones y misiones**:
  - Los botones «Practicar» (`src/content/practica.ts`) no cambian de número de paso, porque siguen siendo 18.
  - Hay que revisar los textos que hablan de destilación atmosférica.
- **Fichas de seguridad**: añadir en `src/content/fds.ts` el ácido salicílico, el anhídrido acético y el ácido acético,
  con las frases H y P del texto oficial del CLP.
- **Documentos**:
  - `docs/simulador-vidrio.md` y `docs/plan/reactor-vidrio.md`;
  - un archivo de fuentes nuevo en `docs/fuentes/`;
  - CLAUDE.md (la regla del apartado 1).
- **Pruebas**: `check:sim-vidrio` con el lote bueno por FN-551 y por C-552, la acumulación, el agua de golpe, el agua
  caliente, el balance de materia y el rendimiento.

## 9. Fuentes y lo que falta por verificar

Todo se ha visto **solo en los resúmenes del buscador**. Desde esta sesión no se pueden abrir patents.google.com, ECHA ni
NIST. Antes de escribir código hay que leer las páginas completas.

| Afirmación | Fuente | Estado |
|---|---|---|
| Ácido salicílico + anhídrido acético entre 40 y 95 °C, con unos 20 % de exceso molar de anhídrido | Resumen de patente encontrado al buscar sobre la producción de aspirina (posiblemente [US3373187A](https://patents.google.com/patent/US3373187A/en)) | Buscador; hay que identificar la patente exacta |
| Catalizador ácido (sulfúrico o fosfórico); producción por lotes | [ChemAnalyst](https://www.chemanalyst.com/NewsAndDeals/NewsDetails/inside-the-chemistry-industrial-production-process-of-aspirin-38477) | Buscador; fuente divulgativa |
| Antidisolvente, centrifugado y reciclado del ácido acético por destilación | Póster de diseño de la [Universidad de Maryland](https://expo.umd.edu/sites/expo.umd.edu/files/design-expo/team-posters/Poster%20draft%20%2824%20x%2018%20in%29.pdf) | Buscador; trabajo de estudiantes |
| El ácido acético queda retenido en las agujas finas del AAS | Patente [US2209019A](https://patents.google.com/patent/US2209019A/en) | Buscador |
| Hidrólisis del anhídrido: −58,4 ± 0,4 kJ/mol a 303 K | [NIST WebBook](https://webbook.nist.gov/cgi/cbook.cgi?ID=C108247&Mask=8) | Buscador |
| Hidrólisis del AAS sólido: −27,2 ± 0,3 kJ/mol | [NIST WebBook](https://webbook.nist.gov/cgi/cbook.cgi?ID=C50782&Mask=8) (Nelander, 1964) | Buscador |
| La mezcla puede hervir al añadir agua por el anhídrido que sobra | Práctica de laboratorio ([CCSF](https://fog.ccsf.edu/~pherrman/documents/aspirin.pdf)) | Buscador |
| Solubilidad en agua: 3 mg/mL a 25 °C y 10 mg/mL a 37 °C | [Sigma-Aldrich](https://www.sigmaaldrich.com/product/sigma/a5376) | Buscador |
| Vida media en agua sin tampón a 22,5 °C: unos 153 h; más rápida con la temperatura | [PMC8816733](https://pmc.ncbi.nlm.nih.gov/articles/PMC8816733) y un estudio de [DergiPark](https://dergipark.org.tr/en/download/article-file/4705273) | Buscador |
| Ph. Eur. 0309: el ácido salicílico es la impureza C | [BP 2013](https://www.drugfuture.com/Pharmacopoeia/BP2013/data/6893.html), [Ph. Eur. 7.0](https://www.drugfuture.com/Pharmacopoeia/EP7/DATA/0309E.PDF) | Buscador; **los límites no coinciden entre ediciones**: hay que leer el texto vigente |
| Ácido salicílico: Acute Tox. 4 H302, Eye Dam. 1 H318, Repr. 2 H361d, armonizado | Opinión del RAC ([ECHA](https://echa.europa.eu/documents/10162/13794bcd-8882-b609-46b4-a4bc1263e6e3)) e [INRS, ficha 331](https://www.inrs.fr/publications/bdd/fichetox/fiche.html?refINRS=FICHETOX_331) | Buscador; **hay que confirmar en el anexo VI** qué ATP lo incluye |
| Anhídrido acético: Flam. Liq. 3 H226, Acute Tox. 4 H302 + H312 + H332, Skin Corr. 1B H314 | Ver `simulador-paracetamol.md` | Buscador; por confirmar en el anexo VI |

**No encontrado** (quedaría como VE y se diría):

- el calor de acetilación medido por calorimetría (se usa el recalculado con la ley de Hess);
- la solubilidad del AAS en ácido acético y en sus mezclas con agua;
- a qué temperatura y en cuánto tiempo se degrada el AAS en ácido acético caliente;
- la cantidad de catalizador y si una planta lo usa;
- la clasificación CLP armonizada del ácido acético, sus datos de Antoine y su cp (NIST y anexo VI, por leer);
- la densidad del anhídrido acético.

## 10. Siguientes pasos

1. Victor decide lo del apartado 1.
2. Leer las fuentes completas del apartado 9 (hace falta abrir patents.google.com, NIST y ECHA desde la sesión, o
   descargar los PDF) y abrir `docs/fuentes/simulador-aspirina.fuentes.md`.
3. Cambiar el motor y sus pruebas; después la pantalla; por último las lecciones, las fichas de seguridad y la
   documentación.
4. Revisión con Victor, con capturas, antes de publicar.
