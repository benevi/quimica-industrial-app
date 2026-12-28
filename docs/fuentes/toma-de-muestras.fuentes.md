# Fuentes de la lección `toma-de-muestras`

Hasta el 6/12/2026 esta tabla era la de la lección `muestreo-a-fondo`. Esa lección se unió a `toma-de-muestras` («Toma de muestras de sólidos y líquidos») y es ahora su parte «A fondo» (docs/revision/auditoria-contenido-2026-12.md).

Todos los documentos se descargaron con curl el 21 de noviembre de 2026, se pasaron a texto (`pdftotext -layout` o limpieza del HTML) y se leyeron los apartados citados. Las copias están en `src_muestreo/`. El buscador solo se usó para localizar URL; ninguna cifra ni cita se apoya en un fragmento de buscador.

## Documentos leídos

| Clave | Documento | URL |
|---|---|---|
| Q7 | ICH Q7, Good Manufacturing Practice Guide for Active Pharmaceutical Ingredients | https://database.ich.org/sites/default/files/Q7%20Guideline.pdf |
| OMS | WHO Technical Report Series n.º 929 (2005), anexo 4, «WHO guidelines for sampling of pharmaceutical products and related materials» | https://cdn.who.int/media/docs/default-source/medicines/norms-and-standards/guidelines/inspections/trs929-annex4-guidelinessamplingpharmproducts.pdf?sfvrsn=c47a0070_1&download=true |
| A8 | EudraLex vol. 4, anexo 8 «Sampling of starting and packaging materials» | https://health.ec.europa.eu/document/download/22d03c04-8512-4336-89dd-556771fca388_en?filename=anx08_en.pdf |
| GTAQ | INSST, Guía técnica para la evaluación y prevención de los riesgos relacionados con agentes químicos (2022) | https://www.insst.es/documents/94886/2927460/Gu%C3%ADa+t%C3%A9cnica+para+la+evaluaci%C3%B3n+y+prevenci%C3%B3n+de+los+riesgos+relacionados+con+agentes+qu%C3%ADmicos+2022.pdf |
| NTP225 | INSST, NTP 225: Electricidad estática en el trasvase de líquidos inflamables | https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/6-serie-ntp-numeros-191-a-225-ano-1989/ntp-225-electricidad-estatica-en-el-trasvase-de-liquidos-inflamables |
| NTP768 | INSST, NTP 768: Trasvase de agentes químicos: medidas básicas de seguridad (2007) | https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/22-serie-ntp-numeros-751-a-785-ano-2007/nota-tecnica-de-prevencion-ntp-768 |
| FDA | FDA, Investigating Out-of-Specification (OOS) Test Results for Pharmaceutical Production, Revision 1, mayo de 2022 | https://www.fda.gov/media/158416/download |
| App | Lecciones de la app: `inertizacion-a-fondo`, `secado-a-fondo`, `envasado-a-fondo`, `oos-y-oot`, `plan-de-muestreo`, `toma-de-muestras`, `conservacion-y-custodia`, `recepcion-a-fondo` | src/content y scratchpad/lecciones |

## Afirmaciones normativas y técnicas

| Afirmación de la lección | Fuente | Cómo se comprobó |
|---|---|---|
| Muestra representativa: obtenida con un procedimiento para que las distintas partes del lote estén representadas en su proporción | OMS, 1.2 glosario «Representative sample» | Leído |
| Muestrear es tomar una fracción pequeña; con muestras no representativas no se sacan conclusiones válidas del conjunto | A8, «Principle» | Leído |
| Señales de falta de uniformidad: diferencias de forma, tamaño o color de partículas, costras húmedas en higroscópicos, posos en líquidos, estratificación; se muestrean aparte y no se juntan porque puede ocultar contaminación o baja riqueza | OMS, 2.2 | Leído |
| Cuchara pequeña: los granos grandes se caen y hay sesgo; no dar golpecitos a la cuchara (segrega) | OMS, apéndice 1 «Scoops» | Leído |
| Una sonda en vertical puede sacar granos de distinto tamaño que en ángulo | OMS, apéndice 1 «Thieves» | Leído |
| Sedimentación de sólidos en suspensión con el agitador parado; estratificación tras extracción; segregación en tolva y bidones (ejemplos de dónde se ve) | Práctica general, declarada como ejemplos | No normativo; coherente con OMS 2.2 y 4.2 (riesgo de segregación en el transporte de graneles) |
| Definición de control en proceso | Q7, glosario «In-Process Control» | Leído |
| Contenido de 8.30 a 8.36 (procedimientos, criterios del desarrollo, menos estrictos al principio, críticos aprobados por calidad, personal de producción cualificado y ajuste dentro de límites aprobados, documentar en la hoja, muestreo científicamente sólido, sin contaminar e integridad de la muestra, sin investigación OOS en IPC de vigilancia o ajuste) | Q7, 8.30–8.36 | Leído |
| Laboratorios de controles en proceso dentro de zonas de producción si no se afectan | Q7, 4.16 | Leído |
| Cuando se trabaja hasta un objetivo (pH, hidrogenación, secado a especificación) el final lo decide el muestreo, no un límite de tiempo; cumplir los límites de tiempo y documentar y evaluar desviaciones | Q7, 8.20 | Leído |
| La hoja del lote recoge todo muestreo hecho y los resultados en proceso y de laboratorio | Q7, 6.52 | Leído |
| Capa de cristales húmedos que queda en el cesto de la centrífuga tras descargar, citada como arrastre al lote siguiente | Q7, 8.50 | Leído |
| Ejemplos de IPC (conversión, pH, LOD, disolvente residual, aspecto, oxígeno) y sus criterios | Valores de ejemplo declarados en el texto | — |
| El medidor de oxígeno mide en su punto de muestra; la lectura deja de valer si se abre el equipo | Lección `inertizacion-a-fondo` | Leído |
| Abrir la boca de hombre rompe la inertización (entra aire) | Lección `inertizacion-a-fondo` | Leído |
| Tras un trasvase el líquido queda cargado hasta pasar el tiempo de relajación; posible chispa entre el líquido y un muestreador de líquido metálico introducido por la boca, donde suele estar la atmósfera inflamable | NTP225, apartado sobre llenado de recipientes | Leído |
| Esperar el tiempo de relajación antes de abrir tapas o tomar muestras | NTP225 «Control de los tiempos de relajación»; NTP768, apartado «Trasvase»; GTAQ (focos de ignición) | Leído |
| Mínimo 30 s para líquidos conductores y 1 min para no conductores | NTP768, apartado «Trasvase» (la NTP 225 solo da los 30 s de los conductores) | Leído |
| Las muestras nunca se devuelven al lote | OMS, 2.2 | Leído |
| Tramo muerto, purga del líquido estancado, frasco de 100 mL, purga a recipiente aparte, agitador en marcha, muestra caliente que cristaliza o pierde disolvente, no abrir una toma a presión si no está diseñada para ello | Práctica general declarada y remitida al procedimiento; la purga ya figura en la lección `toma-de-muestras` | No normativo |
| En el secado se para el giro y se rompe el vacío con nitrógeno antes de muestrear | Lección `secado-a-fondo` | Leído |
| Algunos equipos tienen tomamuestras que saca producto sin abrir la boca de hombre | Práctica general declarada («algunos equipos»), remitida al procedimiento | No normativo |
| Molino y envasado: muestrear al principio, en medio y al final | Práctica general declarada | No normativo |
| Envase que no interactúa ni contamina, que protege de luz, aire y humedad, cerrado y preferiblemente con precinto | OMS, 2.3 | Leído |
| Líquidos en frascos de rosca con junta inerte, cierre estanco al vapor y a la humedad | OMS, 2.3 | Leído |
| Ámbar o vidrio incoloro envuelto en aluminio o papel oscuro para sensibles a la luz; espacio de cabeza mínimo; gaseado con nitrógeno si se acuerda | OMS, 2.3 | Leído |
| Bolsas y botes de rosca para sólidos | OMS, 2.3 y apéndice 4 | Leído |
| Útiles inertes, muy limpios, limpieza documentada | OMS, 2.1 | Leído |
| Etiquetar en el momento; datos del lote, envase, cantidad, finalidad, tipo de muestra, código, fecha, condiciones de conservación y precauciones; etiquetar todas las piezas de los envases que se separan | OMS, 2.2 y 2.3 | Leído |
| Etiqueta mínima de una muestra de proceso (producto, lote, etapa, punto, fecha y hora, quién, análisis) | Pedido por el encargo y coherente con OMS 2.2 y 1.6 (fecha y persona en el registro) | Leído (parcial) / práctica general |
| Toma de muestras entre las operaciones con riesgo por contacto que requieren procedimiento; procedimientos de toma de muestras inexistentes, insuficientes o no actualizados como factor de riesgo | GTAQ (tabla de factores de riesgo en reacciones peligrosas; apartado de manipulación) | Leído |
| Agentes cancerígenos prohibidos admitidos como intermedios (2-naftilamina, 4-aminodifenilo, bencidina, 4-nitrodifenilo): muestrear la menor cantidad posible con equipos y procedimientos que eviten su dispersión | GTAQ, comentario al artículo 8 del RD 374/2001 (prohibiciones y excepciones) | Leído. La frase «una buena idea para cualquier producto peligroso» es una recomendación general, no una cita |
| Protección según la ficha; formación en protección respiratoria si se usa | OMS, 1.7 | Leído |
| «Testing into compliance»: repetir hasta que cumpla y descartar los OOS sin justificación es acientífico e inaceptable («unscientific and objectionable») | FDA, sección sobre retesting | Leído |
| Resampling solo según procedimientos y estrategias de muestreo predeterminados | FDA, «Resampling» | Leído |
| Reserva: para evaluación futura, no para estabilidad; mismo envase o equivalente o más protector; cantidad para al menos dos análisis completos | Q7, 11.70–11.72 | Leído |
| Formación de quien muestrea: aspecto visual del material y registrar circunstancias inesperadas o inusuales | A8, apartado 1 | Leído |
| Un IPC que aún no cumple y está previsto en la hoja no es normalmente un OOS | Q7 8.36 y lección `oos-y-oot` | Leído |

## Cálculos (recalculados con python, redondeados como en el texto)

| Cálculo | Resultado | Tipo |
|---|---|---|
| V = π × 0,025² / 4 × 0,80 | 0,000393 m³ = 393 mL (392,7) | Cálculo con valores de ejemplo |
| Purga 3 × 393 mL | 1178 mL ≈ 1,2 L (3 × 392,7 = 1178,1) | Regla de tres volúmenes: valor de ejemplo declarado |
| Envasado de 18 bidones con regla «primero, último y uno de cada cinco» | 1, 5, 10, 15, 18: 5 muestras | Regla de ejemplo declarada |
| 30 + 20 + 100 + 150 + 150 g; 0,45 / 300 × 100 | 450 g; 0,15 % | Valores de ejemplo |
| Quiz: π × 0,020² / 4 × 1,5 | 471 mL (471,2) | Cálculo |
| Quiz: π × 0,015² / 4 × 2,0 × 3 | 353 mL; 1060 mL (1060,3) | Cálculo |
| Quiz: regla de ejemplo con 26 bidones | 1, 5, 10, 15, 20, 25, 26: 7 | Cálculo |
| Quiz: 0,36 / 120 × 100 | 0,3 % | Cálculo |
| Quiz: 2 × 40 g (Q7 11.72) | 80 g | Cálculo |
| Plant: 2,4 % y 0,7 % de material de partida, horas 10:42 y 11:51 | — | Valores de ejemplo (caso ficticio) |

## Lo que se dejó fuera por no poder verificarlo

- Un número concreto de volúmenes de purga del tramo muerto (3, 5, 10) como norma: no hay fuente gratuita leída que lo fije; se presenta como valor de ejemplo de un procedimiento ficticio.
- Una regla oficial de muestreo para el envasado o la descarga del molino (principio, medio, final o cada N bidones): no se encontró en Q7, OMS ni anexo 8; queda como práctica general y regla de ejemplo. Los planes de la OMS para producto terminado remiten a ISO 2859 (de pago), que no se cita.
- Una NTP del INSST dedicada a la toma de muestras de productos de proceso o a tomamuestras cerrados: no se encontró; las NTP de «toma de muestras» del INSST tratan de contaminantes en el aire. Se usaron la guía técnica de agentes químicos y las NTP 225 y 768.
- Cantidades de muestra típicas por ensayo (gramos para LOD, KF o disolventes residuales): dependen del método; solo valores de ejemplo.
- Los plazos de conservación de la muestra de reserva (11.71) se omiten aquí a propósito porque ya están en `envasado-a-fondo` y `conservacion-y-custodia`.
- Tablas de tiempos de relajación por disolvente (tabla 3 de la NTP 768): no se reproducen.
- Diseños comerciales de tomamuestras cerrados o tomamuestras a vacío para secaderos: sin fuente de fabricante leída; se menciona solo que «algunos equipos» los tienen.

## Revisión de diciembre de 2026

| Cambio | Motivo | Estado |
|---|---|---|
| «La NTP 225 del INSST explica…» pasa a «La nota técnica de prevención (NTP) 225 del INSST explica…», y la frase siguiente queda «Las NTP 225 y 768 piden» | Regla del proyecto: la sigla se explica la primera vez que sale en la lección (antes se explicaba en la segunda mención). No cambia ningún dato | Corregido el 02/12/2026 |

## Apartados traídos de `preparacion-muestra-a-fondo` (6/12/2026)

La lección `preparacion-muestra-a-fondo` («Preparación de la muestra a fondo: de la muestra al vial que entra en el equipo») se retiró y estos apartados suyos pasaron a esta lección: «Homogeneizar y reducir: el cuarteo paso a paso». Abajo van sus filas tal como estaban; las que tratan apartados que no se trajeron ya no se usan aquí. La tabla original completa, con su explicación de la columna «Comprobación», está en `archivo/preparacion-muestra-a-fondo.fuentes.md`.

| Dato o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| El HPLC necesita una disolución; un equipo de metales, la muestra digerida | FDA ORA IV-03 (partes del HPLC) y IV-06 4.3.4 (digestión antes del ICP) | Leído |
| El error se separa en el de la medida y el de la preparación (pesadas y diluciones) | WHO TRS 1052 an. 4, apéndice 3 («measurement related … and associated with sample preparation operations (weighing, dilution)»; grupos 1 y 2) | Leído |
| En el ejemplo de riqueza por HPLC, U_tg = 2,0 %; U_Meas = 0,5 × U_tg y U_SP = 0,5 × U_tg (la mitad para cada uno) | WHO TRS 1052 an. 4, apéndice 3, ejemplo 1 | Leído |
| Pesar 50,0 mg con 0,2 mg: 0,4 %; tomar 1,0 mL: 0,74 % | WHO TRS 1052 an. 4, apéndice 3, tabla 1 | Leído; 0,2 / 50 × 100 = 0,4 recalculado |
| Una investigación puede concluir que la muestra se preparó mal y no era representativa; pista: resultados muy distintos entre alícuotas de un compuesto | FDA OOS 2022, apartado sobre remuestreo («Improper sample preparation might be indicated … by widely varied results obtained from several aliquots») | Leído |
| Definiciones de muestra elemental, global, reducida y final | Reg. (CE) 152/2009, anexo I, punto 3 | Leído (texto español oficial) |
| Muestra final = lista para aplicar el procedimiento de ensayo | WHO TRS 929 an. 4, glosario («Final sample: Sample ready for the application of the test procedure») | Leído |
| Porción de ensayo (*test portion*) como lo que se pesa | WHO TRS 1052 an. 4, apéndice 3 («m and m0 are the test portions») | Leído |
| Es habitual dividir la muestra en tres partes: análisis, confirmación, retención | WHO TRS 1052 an. 4, 6.7 | Leído |
| Deshacer los grumos de la muestra global | Reg. 152/2009, anexo I, nota (1) del 6.4 | Leído |
| Analogía de las nueces que suben en el bote | Valor de ejemplo declarado / analogía | Sin fuente; analogía cotidiana |
| Reducir con divisor mecánico o por cuarteo | Reg. 152/2009, anexo I, 6.4 | Leído |
| Divisores: aparatos que reparten en partes aproximadamente iguales; estacionarios o rotatorios | Reg. 152/2009, anexo I 4.2.3 y anexo II A.3 | Leído |
| No se recomienda el cono y cuarteo por su elevado error de división; preferencia por montones alternos o divisores | Reg. 152/2009, anexo II, A.3 | Leído |
| El cono y cuarteo y el tratamiento de los finos existen como procedimientos; remiten a ISO | WHO TRS 929 an. 4, 4.1 | Leído |
| Pasos del cono y cuarteo (superficie plana no absorbente, cono con pala, aplastar, cuatro partes, apartar dos opuestos, repetir) | Manual de muestreo de aduanas de la Comisión Europea (sampling-manual-customs-taxation.ec.europa.eu, ficha D01-01) y glosario de la IUPAC (C01265) | Fragmento de buscador (host no accesible); se declara así en el texto. No se usó para ninguna cifra |
| Cada cuarteo deja la mitad | Cálculo (2 de 4 cuartos) | Recalculado |
| Cuenta 1: 500, 250, 125, 62,5, 31,25 g; 4 cuarteos; con 5, 15,6 g | Cálculo | Recalculado (log2(500/30) = 4,06) |
| No usar molinos que calienten perceptiblemente; moler a mano lo sensible al calor | Reg. 152/2009, anexo II, A.2 | Leído |
| Moler, mezclar y tamizar rápido, con poca exposición al aire y la luz | Reg. 152/2009, anexo II, A.2 | Leído |
| Si la humedad cambia al preparar, determinarla antes y después | Reg. 152/2009, anexo II, A.2 | Leído |
| El instrumental no debe contaminar con oligoelementos | Reg. 152/2009, anexo II, A.2 | Leído |
| La molienda y la micronización pueden causar conversión de forma polimórfica | FDA 2007, III.C.2 | Leído |
| Trabajar en vitrina siempre que sea posible | NTP 432 | Leído |
| Tal cual y base seca; muchas especificaciones de riqueza en base seca | Lección existente `especificaciones-y-metodos` («98,0–102,0 % (sobre sustancia seca)») y WHO TRS 1052 an. 4, apéndice 3 («without calculation to dry/volatile solvent-free substance») | Leído |
| Secar en estufa y enfriar en desecador antes de pesar | Reg. 152/2009, anexo III, parte A («dejar enfriar a temperatura ambiente en el desecador y pesar») | Leído |
| Fórmula base seca = tal cual × 100 / (100 − volátiles) | Cálculo (balance de masa) | Recalculado; coherente con `secado-a-fondo` |
| Cuenta 2: 97,6 × 100 / 98,2 = 99,4 % | Cálculo, valores de ejemplo declarados | Recalculado (99,389) |
| El método describe la preparación: extracción, dilución, mezcla por ultrasonidos o agitación y tiempo | FDA 2015, IV.E | Leído |
| Ultrasonidos: frecuencias que el oído no percibe | NTP 205 («Los sonidos emitidos en un rango superior … no son percibidos por el oído humano») | Leído |
| El baño de ultrasonidos sirve para mezclar y dispersar (deshacer grumos) | Documento de la Universidad de Zaragoza visto en el buscador | Fragmento de buscador; afirmación cualitativa |
| Calentar inflamables con sistemas por debajo de la autoignición, p. ej. baño maría; meter los balones en los baños calientes poco a poco | NTP 433 | Leído |
| Lo que no se disuelve no se mide (resultado bajo) | Cálculo / razonamiento | Deducción directa |
| Extracción incompleta del analito como fuente de variación que debe descartarse en desarrollo y validación | WHO TRS 1052 an. 4, apéndice 3 | Leído |
| Matraz calibrado a una temperatura; enrasar en caliente da disolución más concentrada | Lección `volumetrico-a-fondo` (tabla de errores) | Leído en la app |
| Exposición a ultrasonidos por contacto sobre todo en las manos (limpieza y desengrase); tapar los equipos cuando no se usan | NTP 205 | Leído |
| Cuenta 3: 0,50 × 100 = 50,0 mg | Cálculo, valores de ejemplo | Recalculado |
| Cuenta 4: 50,8 / 100 = 0,508 mg/mL | Cálculo | Recalculado |
| Intervalo de trabajo: niveles más bajo y más alto presentados al equipo con resultados fiables | ICH Q2(R2), glosario | Leído |
| El intervalo informable puede depender de la preparación (diluciones) | ICH Q2(R2), apartado de intervalo | Leído |
| Intervalo de trabajo de la muestra antes de preparar y del equipo | ICH Q14, glosario (definición marcada «ICH Q2») | Leído |
| Factor = volumen final / volumen tomado; en cadena se multiplican | Lección existente `preparacion-de-la-muestra` | Leído en la app; recalculado |
| Cuenta 5: 12,5 × 20 = 250 | Cálculo | Recalculado |
| Cuenta 6: 0,508 / 250 = 0,002032 mg/mL = 2,03 µg/mL | Cálculo | Recalculado |
| Intervalo de 1 a 5 µg/mL | Valor de ejemplo declarado | — |
| Cuenta 7: 0,0497 × 10 × 100 = 49,7 mg; 49,7 / 50,8 = 97,8 %; base seca con 0,9 %: 98,7 % | Cálculo, valores de ejemplo | Recalculado (97,835; 98,723) |
| Cuenta 8: 4,0 × 5 = 20 µg/L; × 0,050 L = 1,0 µg; / 0,500 g = 2,0 µg/g | Cálculo, valores de ejemplo | Recalculado |
| 1 ppm = 1 µg/g | Cálculo (10⁻⁶) | Recalculado; coherente con `calculo-y-expresion-de-resultados` |
| Revisar cálculos y transferencias de datos de forma sistemática | WHO TRS 1052 an. 4, 6.39 | Leído |
| Filtro de 0,45 µm o menos (para desgasificar el medio de disolución) | FDA ORA IV-03, pregunta 3 sobre el medio de disolución (cita USP ‹711›) | Leído; se dice en el texto para qué uso lo cita |
| El método indica el tipo de filtro | FDA 2015, IV.B («alternative column, filter type») | Leído |
| Membranas de nailon que retienen algunos principios activos y otras (PTFE, PVDF) que no | Nota técnica de Merck/Sigma-Aldrich «Millex filter analyte binding» | Fragmento de buscador; en el texto se declara como tal, sin cifras |
| La membrana retiene producto al principio o suelta sustancias (extraíbles); se descarta un volumen inicial que fija la validación | Nota de Merck y FAQ de USP sobre ‹1092› | Fragmento de buscador; sin cifras en el texto |
| Extracción en fase sólida (cartuchos SPE) entre las columnas de cromatografía | FDA ORA IV-03, 8.4.6 | Leído |
| Extracción líquido-líquido: dos líquidos que no se mezclan | Lección existente `extraccion-liquido-liquido` | Leído en la app |
| Centrífuga: repartir la carga simétricamente; no arranca con la tapa abierta ni se abre con el rotor girando | NTP 433 | Leído |
| Derivatización para hacer volátiles o estables compuestos para cromatografía de gases | FDA ORA IV-03, apartado de GC | Leído |
| Digestión en microondas en recipiente cerrado con ácido concentrado, calentado hasta ~200 °C; ácido nítrico; agua oxigenada; dilución con agua | FDA ORA IV-06, 4.3.4 | Leído |
| Digestiones ácidas en vitrina; guantes, gafas y EPI | NTP 433 (espectrofotómetro de absorción atómica) | Leído |
| Robustez incluye la estabilidad de las preparaciones de muestra y reactivos durante el procedimiento | ICH Q2(R2) 3.4; ICH Q14 5.1; tabla de ICH Q2(R2) («Stability of sample and reference material preparations») | Leído |
| El método indica la estabilidad de las disoluciones y su conservación | FDA 2015, IV.E y IV.F | Leído |
| Automuestreadores habituales en HPLC | FDA ORA IV-03, partes del HPLC («Autosamplers are commonly used») | Leído |
| «Estable 24 horas» | Valor de ejemplo declarado | — |
| Tapón con septo; evaporación con tapón mal cerrado concentra | Razonamiento | Sin fuente específica leída; afirmación cualitativa |
| Guardar las preparaciones, si son estables, hasta terminar la investigación; examinarlas y reinyectarlas | FDA OOS 2022 (fase I); WHO TRS 957 an. 1, 18.2 (g); WHO TRS 1052 an. 4, 6.76 | Leído |
| Blancos de reactivos en las prácticas de preparación | FDA ORA IV-05, 6.11 y 6.12 («reagent blank») | Leído |
| Anotar todos los valores, incluidos los del blanco | WHO TRS 1052 an. 4, 6.38 | Leído |
| Preparaciones replicadas en ensayos cuantitativos | FDA 2015, IV.E | Leído |
| Determinación = valor de una sola preparación | ICH Q2(R2), glosario | Leído |
| Criterio de diferencia máxima 1,0 % entre preparaciones | Valor de ejemplo declarado | — |
| Media 98,05 %, diferencia 2,1 % | Cálculo | Recalculado |
| Promediar esconde la variabilidad; evaluar resultados individuales | FDA OOS 2022, «Averaging», usos inadecuados | Leído |
| Error identificado: se invalida y se repite; si no hay causa, no se descarta sin más | WHO TRS 957 an. 1, 18.3 | Leído |
| Tabla de errores y su efecto | Razonamiento sobre las fuentes anteriores (Reg. 152/2009, FDA 2007, `volumetrico-a-fondo`, `conservacion-y-custodia`) | Deducción |
| Caso narrado: 99,2 × (1 − 0,018) = 97,4 % | Cálculo, valores de ejemplo | Recalculado (97,414) |
| Plant: no mezclar porciones de aspecto distinto; se muestrean aparte, porque mezclar puede ocultar problemas | WHO TRS 929 an. 4, 2.2 | Leído |
| Batch record: señales de falta de uniformidad (diferencias de forma, tamaño o color, costras húmedas) | WHO TRS 929 an. 4, 2.2 | Leído |
| Quiz: 800 a 50 g, 4 cuarteos; 99,3 %; 0,812 mg/mL; factor 100; 97,8 %; 1 µg/g | Cálculo | Recalculado (99,291; 97,782; 0,25 µg / 0,250 g) |
