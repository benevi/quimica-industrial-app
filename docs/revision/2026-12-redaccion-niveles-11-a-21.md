# Pasada de redacción: niveles 11 a 21 (diciembre de 2026)

Alcance: las lecciones de `src/content/nivel11*.ts` a `src/content/nivel21*.ts` (101 lecciones). Hay tres tareas:
aplicar las propuestas de la revisión técnica que caen en estos niveles, explicar las siglas la primera vez que salen en cada
lección y quitar las flechas «→» del texto. No se ha cambiado ningún número, id, slug, test ni respuesta correcta. Tampoco se
ha tocado ninguna frase que aparezca en un `buscar` de `operador/src/ajustes.ts`.

## 1. Propuestas de la revisión

| Propuesta | Lección | Decisión | Fuente o motivo |
|---|---|---|---|
| «QA aprueba» frente a «persona autorizada» | `lims` (paso 6) | **Aplicada**: «un segundo analista revisa y una persona autorizada lo aprueba», igual que `lims-a-fondo` | ICH Q7, 6.60: los registros del laboratorio llevan la firma de una segunda persona que revisa los originales. OMS TRS 1052, anexo 4, 6.56: los resultados los revisa y aprueba o rechaza «personal designado y cualificado». Las dos están leídas en `docs/fuentes/lims-a-fondo.fuentes.md`. ICH Q7 no dice que tenga que ser QA: quién aprueba lo fija cada empresa en su procedimiento. Es una lección corta y no tiene tabla de fuentes. |
| Aviso de que no todos colocan igual el PLC en ISA-95 | `sistemas-isa-95` | **Aplicada**: una frase después de la tabla de niveles. Dice que algunos textos ponen los instrumentos en el nivel 1 y todo el control (PLC, DCS, SCADA y pantallas) en el 2, y que el orden es el mismo | Coherente con `mapa-de-sistemas-a-fondo`, que ya lo explica. La norma (IEC 62264) es de pago y no se ha leído. La frase no remite a otra lección porque `sistemas-isa-95` también se usa sin las «a fondo». |
| «Aguanta trabajar en vacío» por «en seco» | `bombas` | **Descartada** | No se ha encontrado fuente. `docs/fuentes/bombas-a-fondo.fuentes.md` anota que las fuentes de fabricante se contradicen sobre si una bomba neumática aguanta trabajar en seco: depende del material de la membrana. Además, el ejemplo de planta de la propia lección hace que el operador pare la bomba de membrana «antes de que trabaje en seco». Con «en seco», la lección se contradiría. La frase actual no es falsa, así que se queda como está. |
| Comprobar en help.sap.com si una 261 puede salir del stock en control de calidad | `sap-en-planta` | Sin cambios | La fuente no se ha podido verificar. Sigue pendiente. |
| Poner al día las fechas «a 21 de noviembre de 2026» de las lecciones de normas | nivel 20 | Sin cambios | A 02/12/2026 siguen siendo ciertas (ver `README.md`). |
| Pendientes de los informes de los niveles 12 y 15 y de los niveles 13 a 17 (categoría 1/1A del hidrógeno en el CLP, descripciones de equipos apoyadas en fragmentos de fabricantes, letras de ISA 5.1, monografías de agua de la Ph. Eur.) | varias | Sin cambios | No hay fuente oficial accesible. No eran propuestas de redacción. |

No se ha cambiado ningún dato de una lección «a fondo». Por eso no hay filas nuevas en `docs/fuentes/`.

## 2. Siglas

Criterio: en cada lección, la primera vez que sale una sigla en el texto (idea clave, ejemplo de planta y hoja) va su significado
al lado. Se ha seguido `src/content/siglas.ts`. Se ha usado un formato corto y siempre igual. Por ejemplo, «ICH Q7 (del
Consejo Internacional de Armonización, *International Council for Harmonisation*)», «QA (garantía de calidad)» o «MES (sistema
de ejecución de fabricación)». Cuando la sigla salía primero en un título de apartado, se reescribió el título con el término en
español y la sigla entre paréntesis («Calidad de los gases según las normas de correcta fabricación (GMP)»). Si el título ya
iba seguido de la explicación, se dejó como estaba.

Aplicadas: **unas 280 explicaciones en 64 archivos**. Por sigla, las más frecuentes son ICH (unas 55), API (unas 35), GMP (unas 35), MES
(unas 20), QA (13), FDA (11), ERP, SCADA, PIC/S, ALCOA+, LIMS, IPC, GAMP, CAPA, PLC, INSST, DCS, P&ID, EPI, CLP, ATEX,
IQ/OQ/PQ, EMA, APQ, OMS, HMI, HPLC, REACH, NIST, MHRA, SOP, UFC, PTFE y OIT.

Casos particulares:

- **API en el sentido informático** (`mapa-de-sistemas-a-fondo`, `ciberseguridad-ot-a-fondo`, `scada-e-historiador-a-fondo`):
  se explica como «interfaz de programación (*Application Programming Interface*)» para que no se confunda con el principio activo.
- **OT como orden de trabajo** (`audit-trail-a-fondo`, tabla del audit trail): se escribe «orden de trabajo (OT)» para que no
  se confunda con la tecnología de operación.

Se han dejado sin tocar, a propósito:

- Siglas que salen primero en el título de otra lección citada («Leer un P&ID a fondo», «[DCS, PLC, SCADA y
  recetas](/leccion/dcs-scada-recetas)», «Desviaciones y CAPA a fondo»…). Si la sigla vuelve a salir en el texto, se explica
  allí.
- Siglas ya explicadas de otra forma: en la frase siguiente, con el término inglés o como etiqueta de un P&ID. Por ejemplo,
  «PSV-404: presión, seguridad, válvula», «% del LIE» tras «límite inferior de explosividad», «la nota abrevia “equipo de
  primera intervención” como EPI», o la tabla de IQ/OQ/PQ con la columna en inglés.
- Siglas que solo salen en el vocabulario, en el test, en código de ejemplo (la consulta SQL con `'KF'`) o en nombres de
  método o equipo (KF-02).
- `turno-y-factor-humano-a-fondo`: «CAPA» sale primero en la frase «En la lección «Desviaciones y CAPA a fondo» tienes un caso
  resuelto…». Esa frase es un `buscar` de `operador/src/ajustes.ts`, así que no se ha cambiado.
- Títulos de documentos oficiales que llevan sigla dentro («*SUPAC: Manufacturing Equipment Addendum*», «*GxP Data Integrity
  Guidance*», «*Data Integrity and Compliance With Drug CGMP*»).
- Prefijos de norma (ISO, IEC, ISA, UNE, EN, RD, CFR, TRS, NTP seguida de número) y SAP.

## 3. Flechas «→»

En los niveles 11 a 21 no queda ninguna flecha «→» en el texto de las lecciones: no había nada que cambiar.

## Siglas que faltan en `siglas.ts`

Estas siglas salen sin entrada en `src/content/siglas.ts` en dos lecciones o más de los niveles 11 a 21. No se ha editado
`siglas.ts`. Durante esta pasada otro agente añadió OIT, PTFE, COV y otras. Propuesta de entradas, con el desarrollo que ya usan
las lecciones:

| Sigla | Significado | Lecciones (aprox.) |
|---|---|---|
| eQMS | Sistema electrónico de gestión de la calidad (*electronic Quality Management System*) | 8 menciones |
| CMMS / GMAO | Sistema informatizado de gestión del mantenimiento (*Computerized Maintenance Management System*) | 4 / 3 |
| FMEA / AMFE | Análisis modal de fallos y efectos (*Failure Mode and Effects Analysis*); FMECA si añade criticidad | 4 / 3 |
| NPR / RPN | Número de prioridad de riesgo (*Risk Priority Number*) | 3 / 2 |
| CSV | Validación de sistemas informatizados (*Computerised System Validation*) | 4 |
| CDS | Sistema de datos cromatográficos (*Chromatography Data System*) | 4 |
| ISPE | Sociedad internacional de ingeniería farmacéutica, que publica GAMP (*International Society for Pharmaceutical Engineering*) | 4 |
| CGMP | GMP «actuales» en la terminología de la FDA (*Current Good Manufacturing Practice*) | 7 (casi siempre en títulos de guías) |
| DQ | Cualificación de diseño (*Design Qualification*); se podría añadir a «IQ / OQ / PQ» | 3 |
| IBC / FIBC | Contenedor intermedio para graneles / contenedor flexible (big bag) (*Intermediate Bulk Container*) | 3 / 2 |
| PAPR | Equipo filtrante con ventilación asistida (*Powered Air-Purifying Respirator*) | 3 |
| SCBA | Equipo de respiración autónomo (*Self-Contained Breathing Apparatus*) | 2 |
| OEL / OEB | Límite de exposición profesional / banda de exposición (*Occupational Exposure Limit / Band*) | 2 / 2 |
| TWA / STEL | Equivalentes en inglés de VLA-ED / VLA-EC; se podrían añadir a esa entrada | 2 / 2 |
| VLB | Valor límite biológico (documento LEP del INSST) | 2 |
| LOTO | Consignación con candado y etiqueta (*Lockout / Tagout*) | 2 |
| LER | Lista europea de residuos (códigos de residuo) | 2 |
| CPP | Parámetro crítico de proceso (*Critical Process Parameter*) | 2 |
| WMS | Sistema de gestión de almacén (*Warehouse Management System*) | 2 |
| DMZ | Zona desmilitarizada: red intermedia entre la red de oficina y la de planta | 2 |
| MFA | Autenticación de varios factores (*Multi-Factor Authentication*) | 2 |
| RTO / RPO | Tiempo máximo de recuperación / pérdida máxima de datos admisible (*Recovery Time / Point Objective*) | 3 / 2 |
| NIS2 | Directiva europea de ciberseguridad (UE) 2022/2555 | 2 |
| PW | Agua purificada (*Purified Water*); va junto a WFI | 2 |
| RTD | Sonda de temperatura de resistencia (Pt100) (*Resistance Temperature Detector*) | 2 |
| AODD | Bomba de membrana neumática doble (*Air-Operated Double Diaphragm*) | 2 |
| MIE APQ / ITC | Instrucciones técnicas complementarias del reglamento APQ (RD 656/2017); se podría añadir a la entrada APQ | 5 / 3 |
| SIF | Función instrumentada de seguridad (*Safety Instrumented Function*) | 3 menciones |
| LLM | Modelo grande de lenguaje (*Large Language Model*) | 3 |

## Comprobaciones

Pasan sin errores:

- `node scripts/gen-catalog.mjs`: 252 lecciones, 2569 términos.
- `npm run check`: 252 lecciones, 0 errores.
- `npm run check:operador`: todo correcto.
- `npm run check:repaso`: 0 errores.

No se ha ejecutado `build` ni se ha hecho commit. No se ha tocado `docs/revision/README.md` porque otro agente trabaja a la vez
en los niveles 0 a 10. Conviene quitar de su lista de propuestas la de `lims` (aplicada), la de `bombas` (descartada) y la línea
de «pasada de estilo» cuando estén las dos mitades.
