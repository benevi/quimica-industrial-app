# Revisión técnica de la ruta del operador (diciembre de 2026)

Revisión de las 32 lecciones de `operatorStages` (`src/content/operador.ts`), hecha el 02/12/2026. En cada lección se han
leído el cuerpo, el ejemplo de planta, la hoja de producción, el vocabulario y el test. Se han rehecho todas las cuentas y se
han contrastado los datos y las normas con la fuente oficial cuando se ha podido. En los demás casos se ha usado la tabla de
fuentes de la lección «a fondo» del mismo tema (`docs/fuentes/`). Ninguna de las 32 lecciones es «a fondo», así que ninguna
tiene tabla de fuentes propia que actualizar.

Fuentes consultadas en esta revisión:

- **ICH Q7**, versión Step 4 (PDF de database.ich.org, descargado el 02/12/2026): apartados 1.3, 2.16, 8.15, 8.41, 14.20, 14.21, 14.30, 14.31 y 14.40 a 14.43, y la lista de capítulos.
- **RD 614/2001**, en el BOE (BOE-A-2001-11881), anexo II, «Trabajos sin tensión», apartado A.1.
- Tablas de fuentes ya hechas: `epi-a-fondo`, `emergencias-y-residuos-a-fondo`, `pictogramas-y-fds-a-fondo` e `impurezas-a-fondo`.
- Cálculo: todas las cuentas rehechas con Python.

Leyenda: **correcto** (comprobado), **corregido** (había error y se ha cambiado), **pendiente** (no se ha podido verificar
y no se ha tocado).

## Etapa 1. Tu primer día: seguridad y orden

### empieza-aqui
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Cambio físico y químico; ejemplos de turno | Correcto | Definición general | — |
| 60 ± 5 °C = de 55 a 65 °C; 62,4 y 63 °C dentro; pH ≥ 7,0 admite 7,0 | Correcto | Cálculo | — |
| 1 µm = una milésima de milímetro; µ = millonésima | Correcto | SI | — |
| «2.5 kg» en inglés = 2,5 kg | Correcto | Convención | — |
| Siete etapas de la ruta del operador | Correcto | `operador.ts` (7 etapas) | — |

### planta-de-api
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| API frente a medicamento; QA libera, QC analiza | Correcto | ICH Q7, cap. 2 | — |
| Material en cuarentena no se usa | Correcto | ICH Q7, cap. 7 | — |

### pictogramas-y-fds
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| CLP = Reglamento (CE) 1272/2008, basado en el SGA | Correcto | CLP | — |
| Nueve pictogramas GHS01 a GHS09 y su significado | Correcto | CLP, anexo V | — |
| Texto de H225, H314 y P210 | Correcto | CLP, anexos III y IV; `pictogramas-y-fds-a-fondo` | — |
| FDS de 16 secciones exigida por REACH; secciones 2, 4, 5, 6, 7, 8 y 9 | Correcto | REACH, art. 31 y anexo II | — |
| NaOH 50 %: GHS05, «Peligro», H314; gafas integrales y pantalla encima | Correcto | CLP anexo VI (011-002-00-6); `epi-a-fondo` | — |

### epi
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Jerarquía de control | Correcto | Orden habitual (INSST) | — |
| Colores de filtros EN 14387: A marrón, B gris, E amarillo, K verde, P blanco; A para vapores orgánicos con ebullición > 65 °C | Correcto | EN 14387; `epi-a-fondo` | — |
| Factor de protección teórico: máscara completa + P3 1000; media máscara + P3 50 | Correcto | INSST, tema 8 EPR (tabla), en `epi-a-fondo` | — |
| UNE-EN 136 (máscara completa), UNE-EN 12941 TH1 a TH3 (capuz), UNE-EN 14594 (línea de aire) | Correcto | `epi-a-fondo` (TH1 solo parcial: la norma es de pago) | — |
| Barba y gafas rompen el cierre; filtros no sirven con falta de O₂ | Correcto | `epi-a-fondo` | — |
| Heptano con filtro A2 | Correcto | Heptano hierve a unos 98 °C, por encima de 65 °C | — |

### emergencias-y-residuos
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Seveso en España: RD 840/2015 | Correcto | BOE | — |
| Lavado de al menos 15 min (INSST: 15 a 20 como mínimo; ojos, a menudo 20); respuesta del test 15 min | Correcto | `emergencias-y-residuos-a-fondo` (INSST 2014 y NTP 500) | — |
| Ley 7/2022 de residuos; Lista Europea de Residuos | Correcto | BOE | — |
| COV: RD 117/2003 | Correcto | BOE | — |
| Diclorometano = halogenado; nada de serrín con oxidantes | Correcto | Química general | — |
| Metanol: guantes de butilo; nitrilo fino solo para salpicaduras | Correcto | Coherente con `fds.ts` y `emergencias-y-residuos-a-fondo` | — |

## Etapa 2. Registrar bien lo que haces

### alcoa-plus
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| ALCOA (iniciales en inglés) + completo, consistente, duradero y disponible | Correcto | Uso habitual (EMA, MHRA); `alcoa-a-fondo` | — |
| Correcciones: una raya, original legible, iniciales, fecha y motivo | Correcto | EU GMP Parte II, 6.14; ICH Q7, 6.14 | — |

### buenas-practicas-documentacion
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Instrucciones frente a registros; hoja = copia controlada del maestro | Correcto | ICH Q7, 6.4 y 6.5 | — |
| Reglas de registro y corrección; tickets de báscula = datos originales | Correcto | ICH Q7, 6.14; coherente con `alcoa-plus` | — |

### gmp-e-ich-q7
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| ICH Q7 = Parte II de EudraLex vol. 4 | Correcto | EudraLex | — |
| Lista de capítulos 2 a 19 de ICH Q7 | Correcto | ICH Q7, índice (leído) | — |
| Las GMP del API empiezan con la entrada del material de partida y su exigencia aumenta hacia el final | Correcto | ICH Q7, 1.3 (leído) | — |

### desviaciones
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Documentar y explicar toda desviación; investigar las críticas (2.16 y 8.15) | Correcto | ICH Q7, 2.16 y 8.15 (leídos) | — |
| Definición de «crítico» | Correcto | ICH Q7, glosario | — |
| Seguir un paso tras IPC no es reprocesar (14.21); reprocesar (14.20); retrabajar (14.30 y 14.31); recuperar (14.40 a 14.43) | Correcto | ICH Q7 (leídos) | — |
| Mezcla de lotes: cada lote cumple antes; nunca OOS para que cumpla (8.41) | Correcto | ICH Q7, 8.41 (leído) | — |
| «Mayor» y «menor» no vienen de la norma | Correcto | ICH Q7 solo habla de desviaciones críticas | — |
| 6M de Ishikawa | Correcto | Uso habitual | — |

## Etapa 3. Las cuentas de la hoja

### matematicas-utiles
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| 14 × 50 / 10 = 70 L; 15 % de 200 = 30 kg; 68/80 = 85 % | Correcto | Cálculo | — |
| 0,0005 = 5 × 10⁻⁴; 3 × 10⁻² % = 0,03 % | Correcto | Cálculo | — |
| 42,8 × 6,0 = 256,8 L; test: 100 L y 85 % | Correcto | Cálculo | — |

### unidades-y-conversiones
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| K = °C + 273,15; 1 bar = 1000 mbar = 100 kPa; 1 bar ≈ 1 atm | Correcto | SI (1 atm = 1,01325 bar) | — |
| 0,12 bar = 120 mbar ≤ 150; test: 2500 L, 80 mbar | Correcto | Cálculo | — |

### densidad
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Densidades a 20 °C: metanol 0,79; acetona 0,79; tolueno 0,87; DCM 1,33; H₂SO₄ 98 % 1,84 kg/L | Correcto | Valores de tablas (0,791; 0,784; 0,867; 1,326; 1,84); coherentes con el resto de lecciones | — |
| 300 / 0,79 ≈ 380 L; 300 × 0,79 = 237 kg (21 % menos) | Correcto | Cálculo (379,7 L; 237 kg; −21 %) | — |
| Test: 174 kg; 50 L | Correcto | Cálculo | — |

### atomos-y-tabla-periodica
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Z y masas atómicas de H, C, N, O, Na, S, Cl, K, Pd; 118 elementos | Correcto | IUPAC | — |
| NaH desprende H₂ con agua | Correcto | Química general | — |
| NaCl = 58,44 g/mol | Correcto | 22,99 + 35,45 | — |

### el-mol
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Avogadro 6,022 × 10²³; H₂O 18,02; NaOH 40,00 | Correcto | IUPAC; cálculo (18,015; 39,997) | — |
| 50,0 / 151,2 = 0,3307 kmol; × 1,1 = 0,3638; × 40,00 = 14,55 kg | Correcto | Cálculo | — |
| Paracetamol M = 151,2 g/mol | Correcto | C₈H₉NO₂ = 151,16 | — |
| Test: 2,00 mol; 32,04 g/mol; 27,35 kg | Correcto | Cálculo | — |

### ecuaciones-y-estequiometria
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| C₆H₇NO + C₄H₆O₃ → C₈H₉NO₂ + C₂H₄O₂ ajustada (C 10, H 13, N 1, O 4) | Correcto | Recuento | — |
| 50,0 / 109,13 = 0,4582 kmol; × 151,16 = 69,26 kg; anhídrido 1,1 eq = 51,45 kg | Correcto | Cálculo (69,257; 51,452) | — |

### rendimiento-y-balance
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| 58,9 / 69,26 = 85,0 %; 60,0 × 0,985 = 59,1 kg | Correcto | Cálculo (85,04 %) | — |
| Rendimiento > 100 % indica humedad o error | Correcto | Balance de materia | — |

## Etapa 4. Tus equipos

### tuberias-y-valvulas
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| DN, PN, AISI 316L, vitrificado, PTFE | Correcto | Uso habitual | — |
| Tipos de válvula, FC/FO/FL, XV, ZSO/ZSC, discrepancia | Correcto | Simbología ISA-5.1 habitual | — |
| Vapor a camisa FC; agua de refrigeración FO | Correcto | Criterio de posición segura | — |

### reactor-y-servicios
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Vitrificado: lo atacan HF y fluoruros, fosfórico concentrado caliente y bases fuertes calientes; choque térmico | Correcto | Datos de fabricantes recogidos en `materiales-y-corrosion-a-fondo` | — |
| 316L sufre con cloruros (HCl) | Correcto | Ídem | — |
| Agua de torre no baja del bulbo húmedo ni de 0 °C; bajo cero, salmuera o glicol | Correcto | Física de torres de refrigeración | — |

### carga-e-inertizacion
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| O₂ final = O₂ inicial × (P baja / P alta)ⁿ en absoluta | Correcto | Balance de dilución (supone N₂ puro) | — |
| 21 % × 0,2 = 4,2 %; × 0,2 = 0,84 % | Correcto | Cálculo | — |
| LOC: por debajo no arde; límites habituales 5 % o 2 % los fija el procedimiento | Correcto | `inertizacion-a-fondo` | — |

### calor-de-reaccion
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| ΔT adiabático = calor por kg de masa total / cp; 250 / 2,0 = 125 °C; 20 + 125 = 145 °C; test 180 / 1,8 = 100 °C | Correcto | Cálculo | — |
| cp agua 4,18 y tolueno ≈ 1,7 kJ/(kg·K) | Correcto | Tablas; coherente con otras lecciones (1,70) | — |
| Ejemplo de planta: la T pasa a 25,5 °C con límite T ≤ 25 °C; el operador para y reanuda sin avisar a nadie, y solo se comunica si el límite es crítico | **Corregido** | ICH Q7, 2.16 y 8.15: toda desviación se documenta y se explica; y la lección `desviaciones` dice que quien clasifica es Calidad y que hay que avisar de inmediato. El texto anterior contradecía las dos | `src/content/nivel2.ts`: ahora avisa al supervisor, reanuda como diga el procedimiento, registra el valor real y es Calidad quien decide si es desviación y cómo se clasifica |

### centrifuga
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Tipos (descarga superior e inferior, rasqueta horizontal, tela invertida) y ciclo | Correcto | `centrifuga-a-fondo` | — |
| 42,5 + 44,0 + 41,8 = 128,3 kg | Correcto | Cálculo | — |

### filtros
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Nutsche, filtro-secador, ΔP, colmatación, torta agrietada | Correcto | `filtros-a-fondo` | — |
| Filtros de pulido de 0,2 a 1 µm | Pendiente | Rango habitual de catálogo; no se ha leído en una fuente oficial en esta revisión. Es plausible y no se ha tocado | — |

### secaderos
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| LOD, KF, disolventes residuales por GC (ICH Q3C) | Correcto | ICH Q3C; Ph. Eur. 2.2.32 | — |
| LOD (2,000 − 1,990) / 2,000 = 0,5 % | Correcto | Cálculo | — |
| Romper el vacío con N₂, no con aire | Correcto | Triángulo del fuego; `secado-a-fondo` | — |
| Torta húmeda «a veces un 10–30 %» | Pendiente | Orden de magnitud habitual, sin fuente leída en esta revisión. No se ha tocado | — |

## Etapa 5. Leer el panel de control

### medidas-de-proceso
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Pt100 = 100 Ω a 0 °C | Correcto | IEC 60751 | — |
| bar a = bar g + 1,013; 200 mbar abs ≈ −0,81 bar g | Correcto | Cálculo (−0,813) | — |
| 4–20 mA: 12 mA en 0–10 bar = 5 bar; 8 mA en 0–150 cm = 37,5 cm | Correcto | Cálculo | — |
| Electromagnético solo conductores; Coriolis mide masa | Correcto | Principio de medida | — |

### dcs-scada-recetas
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Jerarquía ISA-88: procedimiento, procedimiento de unidad, operación, fase; receta maestra y de control | Correcto | ISA-88 | — |
| Anexo 11 de EU GMP y GAMP 5 | Correcto | EudraLex vol. 4 | — |

### alarmas-y-enclavamientos
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| ISA-18.2 (gestión de alarmas); IEC 61511 y SIL | Correcto | Normas citadas | — |
| Capas de protección y puentes solo con permiso | Correcto | `alarmas-y-seguridad-a-fondo` | — |

## Etapa 6. Trabajar sin accidentes

### incendio-y-atex
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Acetona: LII ≈ 2,5 % y LSI ≈ 13 % en volumen; 10 % del LII = 0,25 % = 2500 ppm | Correcto | Datos de la acetona (2,5–12,8 %); cálculo | — |
| Test: 10 % de 2,0 % = 2000 ppm | Correcto | Cálculo | — |
| Directiva 1999/92/CE y RD 681/2003; zonas 0/1/2 y 20/21/22; Directiva 2014/34/UE | Correcto | `atex-a-fondo` | — |
| Clases de fuego A, B, C, D y F | Correcto | UNE-EN 2 | — |

### exposicion-y-contencion
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| VLA-ED (8 h) y VLA-EC (15 min) del INSST; TWA y STEL | Correcto | INSST, «Límites de exposición profesional para agentes químicos en España» | — |
| Bandas OEB propias de cada empresa | Correcto | `exposicion-a-fondo` | — |

### permisos-y-consignacion
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Pasos de la consignación (identificar, aislar, bloquear, liberar, verificar) | Correcto | `permisos-a-fondo` | — |
| RD 614/2001: «cinco reglas de oro», la quinta solo «señalizar la zona» | **Corregido** | RD 614/2001, anexo II, A.1 (BOE, leído): la quinta etapa es «proteger frente a elementos próximos en tensión, en su caso, y establecer una señalización de seguridad para delimitar la zona de trabajo». El real decreto las llama «etapas»; «reglas de oro» es el nombre habitual | `src/content/nivel15.ts`: cita el anexo II, dice «cinco etapas, conocidas como las cinco reglas de oro» y completa la quinta |
| Espacios confinados: medir O₂, inflamables y tóxicos; vigilante | Correcto | `permisos-a-fondo` | — |

## Etapa 7. La calidad en tu turno

### toma-de-muestras
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Purgar la válvula; etiquetar en el momento; puesta a tierra con inflamables | Correcto | `muestreo-a-fondo` | — |

### mantenimiento-gmp
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Tipos de mantenimiento; GMAO/CMMS | Correcto | Uso habitual | — |
| Lubricante H1 = contacto incidental | Correcto | Clasificación NSF H1 | — |
| Igual por igual frente a control de cambios; aceptación tras mantenimiento | Correcto | ICH Q7, 5.2 y 13; `mantenimiento-a-fondo` | — |

### impurezas-ich
| Afirmación | Resultado | Fuente o cálculo | Cambio |
|---|---|---|---|
| Umbrales ICH Q3A (≤ 2 g/día): 0,05 %; 0,10 % o 1,0 mg/día; 0,15 % o 1,0 mg/día. Por encima de 2 g/día: 0,03 %, 0,05 % y 0,05 % | Correcto | ICH Q3A(R2), anexo 1; `impurezas-a-fondo` | — |
| 500 mg × 0,10 % = 0,5 mg/día; 0,15 % = 0,75 mg/día | Correcto | Cálculo | — |
| ICH Q3D: clase 1 = Cd, Pb, As, Hg; Pd oral 100 µg/día | Correcto | ICH Q3D; coherente con las otras 4 lecciones que lo citan | — |
| ICH M7: TTC 1,5 µg/día | Correcto | ICH M7 | — |

## Coherencia entre lecciones

Se ha comprobado que estos datos salen con el mismo valor en todo el temario: densidad del metanol (0,79 kg/L, 9 apariciones), del
tolueno y del diclorometano; cp del tolueno (1,70 kJ/(kg·K)); PDE oral del paladio (100 µg/día, 5 apariciones); TTC de M7
(1,5 µg/día); el 10 % del LII de la acetona y el tiempo de lavado de ojos (al menos 15 min). No hay contradicciones.

La única incoherencia encontrada era la de `calor-de-reaccion` con `desviaciones` (quién avisa y quién clasifica), ya corregida.

## Resumen

- Lecciones revisadas: **32** (todas las de la ruta del operador).
- Errores corregidos: **2**.
  - `permisos-y-consignacion` (`src/content/nivel15.ts`): quinta etapa del RD 614/2001, que estaba incompleta.
  - `calor-de-reaccion` (`src/content/nivel2.ts`): el ejemplo de planta no avisaba al supervisor tras pasar el límite de la hoja y daba a entender que lo clasifica el operador.
- Pendientes de verificar: **2**, plausibles y sin tocar: el rango de 0,2 a 1 µm de los filtros de pulido (`filtros`) y la humedad de la torta del 10 al 30 % (`secaderos`).
- Ajustes de operador afectados: **ninguno**. Ninguna frase cambiada está en un `buscar` de `operador/src/ajustes.ts`.
- Comprobaciones: `node scripts/gen-catalog.mjs`, `npm run check`, `npm run check:operador` y `npm run check:repaso` pasan.
