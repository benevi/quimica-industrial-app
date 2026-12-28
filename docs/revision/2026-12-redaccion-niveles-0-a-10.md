# Redacción de los niveles 0 a 10 (diciembre de 2026)

Hecha el 02/12/2026 sobre `src/content/nivel0*.ts` a `nivel10*.ts`, después de la revisión técnica de diciembre
(informes [0–3](2026-12-niveles-0-a-3.md), [4–7](2026-12-niveles-4-a-7.md) y [8–11](2026-12-niveles-8-a-11.md)).
Tres tareas: aplicar las propuestas de esos informes que se pudieron verificar, desarrollar las siglas en su primera
mención de cada lección y quitar las flechas «→» del texto corrido. No se ha tocado ningún id, slug, estructura de test ni
índice de respuesta. Ninguna frase cambiada está en un `buscar` de `operador/src/ajustes.ts`.

## 1. Propuestas de la revisión

### Aplicadas

| Lección | Cambio | Fuente o cálculo | Tabla de fuentes |
|---|---|---|---|
| `energia-y-calor` (`nivel1-energia.ts`) | Calor específico del metanol líquido a 25 °C: 2,55 → **2,53 kJ/(kg·K)** | NIST Chemistry WebBook, metanol, fase condensada (leído en esta sesión): Cp del líquido a 298,15 K entre 80,22 y 81,56 J/(mol·K) en ocho medidas (Costas y Patterson 1985; Andreoli-Ball 1988; Okano 1988; Lankford y Criss 1987; Khasanshin y Zykova 1989; Carlson y Westrum 1971; Zegers y Somsen 1984; Tanaka 1986), mediana unos 81,0. 81,0 / 32,042 = 2,53 (intervalo 2,50–2,55). Ninguna cuenta ni test usa este valor | Fila corregida en `docs/fuentes/energia-y-calor.fuentes.md` (y el «rango 1,70–2,53») |
| `estructura-electronica-a-fondo` (`nivel1-estructura.ts`) | Pd/C: «seco puede inflamarse solo al contacto con el aire, **sobre todo el ya usado, cargado de hidrógeno, o con restos de disolvente**» | `redox-a-fondo` (catalizador gastado, NTP 479 del INSST) y `hidrogenacion-a-fondo` (tras la reacción el metal lleva hidrógeno pegado). Además, solo visto en el buscador (web.stanford.edu no es accesible desde la sesión): ficha LCSS del paladio sobre carbón (*Prudent Practices*, National Research Council), «Palladium on carbon catalysts containing adsorbed hydrogen are pyrophoric, particularly when dry», y el recuperado por filtración «is usually saturated with hydrogen and will ignite spontaneously on exposure to air» | Fila añadida en `docs/fuentes/estructura-electronica-a-fondo.fuentes.md` |
| `cinetica-a-fondo` (`nivel2-cinetica.ts`) | Mismo matiz en el texto («y más aún después de la reacción, cargados de hidrógeno») y en la explicación de la pregunta del Pd/C | Igual | Fila añadida en `docs/fuentes/cinetica-a-fondo.fuentes.md` |
| `oxidacion-reduccion` (`nivel2.ts`) | Tabla de reacciones: «el catalizador seco con disolvente, **y sobre todo el usado, cargado de hidrógeno**, puede inflamarse solo» | Igual. La explicación del test ya decía «con restos de disolvente o hidrógeno» | Lección corta, sin tabla de fuentes |
| `mol-a-fondo` (`nivel1-mol.ts`) | Error de usar °C: «4,8 bar a: cuatro veces la presión de partida y más de tres veces el resultado correcto (1,45 bar a)». Explicación del test: «1,0 × 60 / 20 = 3,0 bar a: el triple de la presión de partida y unas 2,6 veces el resultado correcto» | 4,8 / 1,2 = 4; 4,8 / 1,45 = 3,31; 3,0 / 1,1365 = 2,64 | Fila añadida en `docs/fuentes/mol-a-fondo.fuentes.md` |
| `gases-a-fondo` (`nivel1-gases.ts`) | «12 000 L: el triple de los 4000 L de partida y unas 2,6 veces los 4546 L correctos» | 12 000 / 4000 = 3; 12 000 / 4545,8 = 2,64 | Fila añadida en `docs/fuentes/gases-a-fondo.fuentes.md` |
| `espectroscopia-uv-vis` (`nivel7.ts`) | Ultravioleta «unos 200–400 nm» (antes 190–400) y visible «unos 400–780 nm» (antes 400–800), igual que `espectroscopia-a-fondo` | Criterio: se unifica con la lección «a fondo», que tiene su fila de fuentes y declara los límites aproximados. El ultravioleta de vacío empieza por debajo de 200 nm (IUPAC, *Gold Book*, entrada «ultraviolet»: solo visto en el buscador, la página no es accesible desde la sesión) | Sin cambio en la tabla de `espectroscopia-a-fondo` (ya decía 200–400 y 400–780) |
| `cromatografia-principios` (`nivel7.ts`) | «UPLC, *ultra performance liquid chromatography*» → «UHPLC, *ultra-high performance liquid chromatography*, a presión aún más alta; UPLC es el nombre comercial de un fabricante para esta técnica» | Propuesta del informe 4–7: UHPLC es el término genérico. No se nombra al fabricante | Lección corta, sin tabla de fuentes |

### Descartadas o fuera de alcance

- `hplc-a-fondo`: actualizar la cita de los límites del INSST de la «edición de 2021» a la LEP 2026. El informe 4–7 dice
  que los valores coinciden, pero no he podido releer la LEP 2026 en esta sesión. Se deja.
- `karl-fischer` (volumétrico «desde ~0,1 %»), `balanzas-a-fondo` (verificación legal cada dos años),
  `espectroscopia-a-fondo` (bandas del poliestireno), `analisis-termico-a-fondo` (OMS TRS 957 frente a TRS 1052),
  `ensayos-microbiologicos-a-fondo` (preguntas y respuestas de la FDA sobre pirógenos) e `impurezas-a-fondo` (revisión 23
  de la EMA sobre nitrosaminas): siguen sin fuente oficial accesible. Sin cambios.
- `lims` / `lims-a-fondo` («QA aprueba» frente a «persona autorizada») y `bombas` («en vacío» por «en seco») son de los
  niveles 11 y 19: fuera de mi alcance.

## 2. Siglas

Se desarrolla cada sigla en su primera aparición en la lección (en el orden en que se lee: idea clave, ejemplo de
planta, hoja de producción, vocabulario y test), con el texto de `src/content/siglas.ts` y el inglés en cursiva cuando
ayuda. Reglas que se han seguido:

- ICH con su guía: «ICH Q7 (del Consejo Internacional de Armonización, *International Council for Harmonisation*)», la
  forma que ya usaban otras lecciones. Si la guía ya llevaba un paréntesis, se ha fusionado: «ICH Q7 (del Consejo…;
  apartado 11.4)».
- Si la sigla sale dentro del título de otra lección («Impurezas en el API»), el desarrollo va después del título:
  «(API: principio activo farmacéutico, *Active Pharmaceutical Ingredient*)». Si un título trae varias, van juntas en un
  paréntesis.
- En los títulos de apartado (###) el desarrollo va sin el inglés, para no alargarlos.
- Plural concordado («muchos API (principios activos farmacéuticos…)»).
- No se desarrolla una sigla cuando la propia frase ya la explica de otra forma (por ejemplo, «la FDA, la agencia de
  medicamentos de Estados Unidos»; «el Reglamento CLP de clasificación y etiquetado»; «UE/mg (unidades de endotoxina)»).

Resultado: unas 290 primeras menciones desarrolladas en 106 lecciones. Por sigla: ICH 54, API 43, GMP 16, HPLC 16,
FDA 14, OMS 12, IPC 10, NTP 10, CLP 8, CoA 7, ALCOA+ 7, OOS 5, OOT 6, UFC 5, LIMS 5, NIST 4, INSST 4, BOE 4, RMN 4 y
otras con una a tres menciones (UV, UV-Vis, UE, QA, IUPAC, ISO, IEC, IR, ICP, ICP-OES, ICP-MS, GC, LC-MS, GC-MS, FTIR, ATR,
EPI, CAS, CAPA, SOP, SCADA, MES, ERP, RSD, PIC/S, PDE, MTSR, LAL, EMA, DSC, DRX, CFR, BPL, LOD, OIT, HR, THF). En
`vestimenta-a-fondo`, «RD 773/1997» pasa a «Real Decreto 773/1997» (dos veces).

Sin desarrollar a propósito:

- Opciones de las preguntas que piden identificar una técnica por su sigla (`espectroscopia-infrarrojo`: ICP, FID, KF;
  `cromatografia-de-gases`: HPLC, IR; `otras-tecnicas`: IR, TLC, LOD, UV-Vis). Desarrollar solo algunas opciones daría
  pistas; la explicación de la respuesta ya aclara la correcta.
- Siglas muy comunes o que son el propio nombre en una tabla de siglas: ADN, PTFE (columna «siglas» de
  `polimeros-a-fondo`), EDTA en `volumetrias-especiales-a-fondo` (se trata en la lección), y la cita «ficha ICSC 0021»
  (ya va con «ficha internacional de seguridad química» delante).

### Siglas que faltan en `siglas.ts` (no se ha editado)

Salen en varias lecciones y convendría añadirlas al glosario:

| Sigla | Significado propuesto | Archivos de lecciones donde sale |
|---|---|---|
| CoA | Certificado de análisis (*Certificate of Analysis*) | 12 |
| THF | Tetrahidrofurano | 8 |
| PTFE | Politetrafluoroetileno (teflón) | 6 |
| DMF | N,N-dimetilformamida | 5 |
| ADN | Ácido desoxirribonucleico (*DNA*) | 5 |
| OIT | Organización Internacional del Trabajo | 4 |
| HR | Humedad relativa | 4 |
| COV | Compuesto orgánico volátil (*VOC*) | 4 |
| MTBE | Metil terc-butil éter | 3 |
| DCM | Diclorometano | 2 |
| EDTA | Ácido etilendiaminotetraacético | 2 |
| ENAC | Entidad Nacional de Acreditación | 2 |
| UHPLC | Cromatografía de líquidos de ultra alta resolución (*ultra-high performance liquid chromatography*); UPLC es un nombre comercial | 1 (nuevo en `cromatografia-principios`) |

## 3. Flechas «→»

En las lecciones de los niveles 0 a 10 quedaban 13. Se han cambiado las 6 que estaban en texto corrido de
`grupos-funcionales` y `polimorfismo-y-sales` (`nivel3.ts`): «ácido y alcohol dan éster y agua», «ácido o derivado y
amina dan amida», «por ejemplo, de cetona a alcohol», «Bases (aminas) con HCl dan clorhidrato», «Ácidos con NaOH dan sal
sódica» y la explicación «el ácido acético y el etanol dan el éster». Se dejan las de ecuaciones químicas
(`nivel2.ts`: paracetamol, metano, hidrógeno; `nivel1.ts`: HCl + NaOH) y las de `empieza-aqui`, que explican cómo se
lee el símbolo.

## Comprobaciones

`node scripts/gen-catalog.mjs`, `npm run check` (252 lecciones, 0 errores), `npm run check:repaso` (0 errores) y
`npm run check:problemas` (0 errores) pasan. `npm run check:operador` da un único error ajeno a este trabajo: «la
edición de operador carga src/content/practica.ts», por el cambio en curso de otro agente en `src/components/Quiz.tsx`
(importa `@/content/practica`). Ningún ajuste de texto de la edición de operador falla. No se ha ejecutado `build` ni se
ha hecho commit.
