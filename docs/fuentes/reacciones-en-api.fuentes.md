# Fuentes: reacciones-en-api-a-fondo

Copias locales en `scratchpad/lecciones/tmp-reacciones/dl/` (q7.txt, q11.txt, q3d.txt, ntp1229.txt, ntp479.txt), `scratchpad/lecciones/src_termo/` (ntp527.body.txt, ntp528.body.txt, n529.body.txt) y `scratchpad/lecciones/tmp-fds/dl/clp_layout_full.txt` (Reglamento CLP, texto original de 2008, DOUE L 353). Cálculos en `tmp-reacciones/calc/c.py` y `s.py`.

| Dato, fórmula o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| Definición de *API starting material* (materia prima, intermedio o API incorporado como fragmento estructural importante; comprado o fabricado en casa; propiedades y estructura definidas) | ICH Q7, apartado 1.3 y glosario: https://database.ich.org/sites/default/files/Q7%20Guideline.pdf | Leído en el documento (descargado de database.ich.org) |
| Definición de intermedio (sufre cambio molecular o purificación; aislado o no) y de materia prima (materiales de partida, reactivos y disolventes) | ICH Q7, glosario | Leído |
| La empresa designa y justifica el punto de inicio; en síntesis es la entrada del material de partida; la guía no se aplica antes; la exigencia GMP aumenta hacia las etapas finales, purificación y envasado | ICH Q7, 1.3 y tabla 1 | Leído |
| «Fragmento estructural importante» distingue materiales de partida de reactivos, disolventes y otras materias primas; productos corrientes para sales, ésteres o derivados sencillos son reactivos | ICH Q11, 5.1.1: https://database.ich.org/sites/default/files/Q11%20Guideline.pdf | Leído |
| Cambios al principio del proceso afectan menos; impurezas tempranas tienen más ocasiones de eliminarse; propiedades físicas se fijan en la cristalización final y operaciones posteriores (molienda) | ICH Q11, 5.1.1 | Leído |
| En un proceso convergente cada rama empieza con uno o más materiales de partida y Q7 se aplica a cada rama desde su primer uso | ICH Q11, 5.1.1 | Leído |
| Controles en proceso con criterios definidos, aprobados por calidad y documentados en la hoja | ICH Q7, 8.30 a 8.33 | Leído |
| Continuar una etapa tras un IPC incompleto es proceso normal, no reproceso; repetir una reacción con material sin reaccionar es reproceso salvo que esté en el proceso establecido, con evaluación previa | ICH Q7, 14.21 y 14.22 | Leído |
| Contenido de la hoja de lote en cada paso significativo (fechas y horas, equipo, lotes y pesos, parámetros críticos, muestreos, firmas, IPC, rendimiento, desviaciones) | ICH Q7, 6.52 | Leído |
| Cloruro de acetilo: H225, H314, EUH014; el CLP lo pone como ejemplo de EUH014 | CLP anexo VI (índice 607-011-00-5) y anexo II 1.1.3, texto de 2008, eur-lex | Leído en la copia local del texto de 2008 |
| Cloruro de tionilo: H314, EUH014, EUH029 (además H332, H302) | CLP anexo VI (016-015-00-0), texto de 2008 | Leído |
| Anhídrido acético: H226, H332, H302, H314 | CLP anexo VI (607-008-00-9), texto de 2008 | Leído |
| Cloruro de hidrógeno gas: H331, H314 | CLP anexo VI (017-002-00-2), texto de 2008 | Leído |
| Etano, isobutano (butano e isobutano) y 2-metilpropeno (isobuteno): gas inflamable categoría 1, H220 | CLP anexo VI (601-002-00-X, 601-004-00-0, 601-012-00-4), texto de 2008 | Leído |
| Litio, n-hexillitio e hidruro de sodio: H260 (litio y n-hexillitio además EUH014) | CLP anexo VI (003-001-00-4, 003-002-00-X, 001-003-00-X), texto de 2008 | Leído |
| Texto de EUH029 «En contacto con agua libera gases tóxicos» | CLP anexo II 1.2.1 | Leído |
| Anhídridos y halogenuros de ácido, alquilmetales e hidruros entre compuestos que reaccionan fuertemente con el agua | NTP 479 (INSST), tabla 1: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/14-serie-ntp-numeros-471-a-505-ano-1999/ntp-479-prevencion-del-riesgo-en-el-laboratorio-quimico-reactividad-de-los-productos-quimicos-ii- | Leído (ficha HTML) |
| Cloruro de tionilo: mutagénico, reacciona al instante y por completo con el agua | ICH M7(R2), opción 4 y caso 4 (copia `src_impur/m7.txt`) | Leído |
| Bromuro de etilmagnesio: muy sensible a la humedad, se comercializa en disolución, manipular en atmósfera inerte, da etano con agua; terc-butillitio da isobutano; reacciones con la humedad ambiental o del sudor | NTP 1229 (INSST, 2026): https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/39-serie-ntp-numeros-1229-y-ss-ano-2026/ntp-1229-reacciones-quimicas-peligrosas-con-el-agua-2026 | Leído (texto íntegro en la ficha HTML; el PDF no se pudo descargar) |
| Paladio clase 2B, PDE oral 100 µg/día; los 2B pueden excluirse de la evaluación salvo que se añadan intencionadamente | ICH Q3D(R2): https://database.ich.org/sites/default/files/Q3D-R2_Guideline_Step4_2022_0308.pdf | Leído (tabla A.2.1 y apartado de clases) |
| Concentración = PDE / dosis diaria; con 2,5 g/día, Pd = 40 µg/g (quiz) | ICH Q3D(R2), opción 2a y tabla A.4.3 | Leído y recalculado (100 / 2,5 = 40) |
| Boc: al quitarlo con ácido salen CO₂ e isobuteno, 1 mol de cada por mol | Química de libro de texto; ajuste de la ecuación R–NH–CO–O–C(CH₃)₃ + H⁺ da R–NH₃⁺ + CO₂ + CH₂=C(CH₃)₂ comprobado contando átomos. Productos confirmados solo en fragmentos de buscador (guía ACS GCI Pharmaceutical Roundtable, presentación de Purdue P2SAC) | Fragmento de buscador más recuento de átomos |
| Calor de autocalentamiento exponencial con T, eliminación lineal | NTP 527 (copia `src_termo/ntp527.body.txt`, ficha INSST) | Leído |
| Gráfica de Semenov: temperatura uniforme (masa bien agitada), orden cero, puntos C (estable) y D (crítico, descontrol irreversible), temperatura sin retorno, tangencia, la pendiente cambia con el refrigerante y la agitación | NTP 527 | Leído |
| Tabla de Semenov (13,6; 20,0; 41,8; 83,7; 116,7; 161,3 kW), D ≈ 85,9 °C, fluido crítico ≈ 60,2 °C | Valores de ejemplo declarados (20 kW a 60 °C, U·A = 4 kW/K, fluido 55 °C, Ea = 70 kJ/mol, orden cero) | Recalculado con Arrhenius en `calc/s.py` (D = 85,85 °C; tangencia con fluido a 60,15 °C) |
| ΔTad = 350000 / (3000 × 1,8) = 64,8 °C; MTSR 99,4, 131,8 y 144,8 °C | Valores de ejemplo declarados | Recalculado en `calc/c.py` (64,81; con 64,8 redondeado: 99,44; 131,84; 144,8) |
| Ebullición del tolueno 111 °C | Ficha de seguridad de la app, ya usada en «Calor de reacción a fondo» | Tomado de la lección existente |
| Descomposición desde 150 °C | Valor de ejemplo declarado | — |
| Ensayos con calorímetros DTA, DSC, ARC, SEDEX; pruebas piloto; conocer el calor según temperatura y conversión; un pequeño error de cálculo puede ser grave | NTP 527 | Leído |
| Cambio de catalizador y trazas de hierro de otro acero | NTP 527 | Leído |
| 48 accidentes por pérdida de control (MARS); error humano de procedimiento 17 (35,4 %), impurezas 6 (12,5 %), entrada de agua 2 (4,2 %); causas no excluyentes | NTP 529, tabla 5 (copia `src_termo/n529.body.txt`) | Leído y recalculado (17/48, 6/48, 2/48) |
| Caso β-picolina (materias primas de antibióticos, agitación por aire, capa superior, evaporación, junta, deflagración, dos operarios muertos, causas) | NTP 529, accidentes tipo | Leído |
| Caso óxido de etileno y glicerol (115 a 125 °C, válvula cerrada, alarma desconectada, subió la consigna, tres toneladas, dos heridos graves, conclusión) | NTP 529, accidentes tipo | Leído |
| Determinar velocidad de desprendimiento de gases normal y anormal; medidas de protección (alivio, despresurización, inhibidor, vertido a diluyente frío) | NTP 527 | Leído |
| 1,6 kmol × 24,5 m³/kmol = 39,2 m³; 19,6 m³/h en 2 h | Valores de ejemplo declarados; volumen molar a 25 °C y 1 atm (24,46 m³/kmol, P·V = n·R·T) | Recalculado |
| Adiciones: reactivo erróneo, cantidad equivocada, momento equivocado; manuales más inseguras | NTP 527, apartado «Adiciones» | Leído |
| Pérdida de agitación: mezcla pobre, acumulación, capas que reaccionan al restablecer la agitación; interconexión que corta la adición | NTP 527, apartado «Agitación» | Leído |
| Grignard: retraso en el arranque y acumulación del haluro | Solo fragmentos de buscador (resumen de un artículo de Org. Process Res. Dev. de 1999 y nota de aplicación de un fabricante de calorímetros) | Fragmento de buscador; en el texto se dice que solo se vio en resúmenes y no se dan cifras |
| Quiz: 400 × 600 / (2400 × 2,0) = 50 °C; 70 + 64,8 × 0,80 = 121,84 °C; 4 × 25 = 100 kW; 1,0 × 24,5 = 24,5 m³ | Valores de ejemplo | Recalculado |

## Lo que se quería incluir y se dejó fuera

- **Accidente de T2 Laboratories (2007)**: www.csb.gov no es accesible desde esta sesión (error de red); solo se vieron fragmentos del buscador. No se cita.
- **Bhopal** (agua en el depósito de isocianato de metilo, NTP 529): verificado, pero se quitó al recortar el texto; ya aparece en «Alarmas, enclavamientos y sistemas de seguridad a fondo».
- **Sensibilidad al oxígeno de los catalizadores de paladio** en los acoplamientos: no se encontró en una fuente leída; en el texto solo se justifica la inertización por los disolventes inflamables.
- **Riesgos concretos de la desprotección Boc** (exotermia inicial, isobuteno que se queda disuelto y se libera después, lavadores ácidos): solo en fragmentos de buscador (guía ACS GCI, presentación de Purdue P2SAC); no se incluyen.
- **Criterios de criticidad de Stoessel, TMRad, MTT y la regla de margen de temperatura respecto al inicio del DSC**: no se pudieron leer en una fuente gratuita accesible. Se omiten; no se da ningún margen numérico.
- **Calor de reacción de acilaciones, Grignard o formación de sales concretas**: sin fuente leída; todos los números de calor son valores de ejemplo.
- **Productos de la hidrólisis del cloruro de tionilo** (SO₂ y HCl): no leídos en una fuente oficial; el texto solo dice que libera gases tóxicos (EUH029).
- **ICH Q7 8.20** (hidrogenación terminada por muestreo): verificado, pero se quitó al recortar porque ya está en «Velocidad de reacción a fondo».
- Las clasificaciones CLP son las del texto original de 2008; no se ha comprobado si alguna adaptación posterior las cambió.

## Apartados traídos de `reactividad-organica-a-fondo` (6/12/2026)

La lección `reactividad-organica-a-fondo` («Cómo reaccionan las moléculas orgánicas a fondo») se retiró; de ella pasaron a esta lección solo algunas preguntas del test. Abajo van sus filas tal como estaban; las que tratan apartados que no se trajeron ya no se usan aquí. La tabla original completa, con su explicación de la columna «Comprobación», está en `archivo/reactividad-organica-a-fondo.fuentes.md`.

| Afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| Química de 2.º de Bachillerato, bloque C.2 «Reactividad orgánica»: propiedades químicas de las funciones orgánicas y «principales tipos de reacciones orgánicas» | Real Decreto 243/2022, BOE-A-2022-5521 (https://www.boe.es/buscar/act.php?id=BOE-A-2022-5521), copia en `auditoria-temario/boe/` | Leído en el documento (título del RD en el XML; texto del bloque C) |
| Módulo 0066 «Análisis químicos», RA 4: «Analiza funciones orgánicas, describiendo el tipo de reacción que tiene lugar»; criterio a) reacciones características de los grupos funcionales | RD 1395/2007 en la redacción del RD 290/2023, BOE-A-2023-10396 | Leído en el documento |
| Afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| Definiciones de nucleófilo, electrófilo, grupo saliente, carbocatión; flecha curva; δ+ y δ− por electronegatividad | Explicación de libro de texto sin fuente leída (Gold Book inaccesible) | — |
| Orden de estabilidad de carbocationes terciario > secundario > primario | Explicación de libro de texto; fragmento de buscador (savemyexams, ncstate.pressbooks.pub, wisc.pb.unizin.org) | Fragmento de buscador |
| «Acetaldehyde is a strong electrophile and is capable of reacting with strong nucleophiles, for example DNA bases» | ICH M7(R2) Addendum, monografía del acetaldehído, https://database.ich.org/sites/default/files/ICH_M7%28R2%29_Addendum_Step4_2023_0216.pdf | Leído en el documento |
| «In vivo, DMS forms alkylated DNA bases» (sulfato de dimetilo) | ICH M7(R2) Addendum, monografía del sulfato de dimetilo | Leído |
| Agente alquilante como electrófilo que une un grupo de carbono a un nucleófilo; daño al ADN | Explicación de libro de texto; el addendum de M7 habla del estireno metabolizado a «un electrófilo» que interactúa con macromoléculas nucleófilas y forma aductos por alquilación de la N7-guanina | Leído (addendum, monografía del estireno); la definición general es de libro de texto |
| Afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| SN2: un paso, ataque por el lado contrario al grupo saliente, inversión de configuración; mejor en carbono primario | Libro de texto; fragmento de buscador (openstax, wikipedia SN2, lumenlearning) | Fragmento de buscador |
| SN1: dos pasos, carbocatión plano, velocidad solo del sustrato, propia de terciarios y nucleófilos débiles | Libro de texto; fragmento de buscador (openstax 11.4, ncstate.pressbooks.pub) | Fragmento de buscador |
| La racemización del SN1 rara vez es completa porque el grupo saliente tapa una cara (par iónico) | Fragmento de buscador (texto tipo OpenStax citado en el resultado; artículo de Chem. Sci. 2020 en pubs.rsc.org) | Fragmento de buscador |
| Ecuaciones CH₃CH₂Br + NaOH; (CH₃)₃CBr + H₂O; CH₃CH₂CH₂Br + CH₃ONa | Ejemplos de libro de texto | Balance atómico comprobado a mano en el texto |
| Eliminación E1/E2, base que arranca el H del carbono vecino; regla de Zaitsev | Libro de texto sin fuente leída (la búsqueda no devolvió nada de Zaitsev) | — |
| Tabla de factores (primario/terciario, base fuerte y voluminosa, temperatura) | Libro de texto; la parte de temperatura con fragmento de buscador | Fragmento de buscador |
| El calor favorece la eliminación: más moléculas, ΔS mayor, término −TΔS; y la eliminación suele tener mayor energía de activación | Fragmento de buscador (masterorganicchemistry.com, rose-hulman.edu, lumenlearning) | Fragmento de buscador; enlaza con `termodinamica-a-fondo` y `cinetica-a-fondo` |
| Ejercicio 2: Ea 100 y 80 kJ/mol; de 40 a 60 °C, × 10,03 y × 6,33; 2 % pasa a 3,1 % | Valores de ejemplo declarados; cálculo con Arrhenius (R = 8,314 J/(mol·K), T en K = °C + 273,15) | Recalculado (calc.py: 10,03; 6,33; 3,14 %) |
| Afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| Regla de Markovnikov: el H al carbono con más H; explicación por el carbocatión más estable; propeno + HBr da sobre todo 2-bromopropano | Libro de texto; fragmento de buscador (sathee.iitk.ac.in, savemyexams, ncstate.pressbooks.pub) | Fragmento de buscador. Se quitó el año de la regla (1869) por venir solo del buscador |
| Isobuteno sale en la desprotección Boc | Lección `reacciones-en-api-a-fondo` (ya en la app) | Leído en el repo |
| Isobuteno + HCl da 2-cloro-2-metilpropano (carbocatión terciario) | Aplicación de la regla de Markovnikov; libro de texto sin fuente leída. En la lección no se afirma que ocurra en un proceso concreto | — |
| M7, nota 5: cloruros de alquilo monofuncionales «commonly used in drug synthesis», clase estructural de carcinógeno conocido | ICH M7(R2), https://database.ich.org/sites/default/files/ICH_M7%28R2%29_Guideline_Step4_2023_0216_0.pdf | Leído |
| El addendum de M7 da ingesta aceptable propia al cloruro de metilo (1361 µg/día) y al de etilo (1810 µg/día) | ICH M7(R2) Addendum, tabla de AI/PDE | Leído (en la lección solo se dice que tienen límites propios, sin cifras) |
| Sustitución electrófila aromática: el electrófilo cambia un H y el anillo se conserva; nitración con HNO₃ y H₂SO₄ vía ion nitronio | Libro de texto; fragmento de buscador (openpress.usask.ca, jove.com, chem.ucla.edu) | Fragmento de buscador |
| Cloración con Cl₂ y FeCl₃; acilación de Friedel-Crafts; posible segunda sustitución con exceso o calor | Libro de texto sin fuente leída | — |
| Nitrobenceno hidrogenado da anilina | Lección `hidrogenacion-a-fondo` (ya en la app) | Leído en el repo |
| Cuenta de nitración: 390 kg, 5 kmol, 315 kg HNO₃, 615 kg nitrobenceno, 90 kg agua, balance 705 kg | Valores de ejemplo; cálculo con masas redondeadas C 12, H 1, N 14, O 16 | Recalculado |
| Afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| Esterificación en equilibrio (cuentas en `equilibrio-a-fondo`); el ácido fuerte la acelera | Lección de la app; el «porque hace más electrófilo el C=O» es libro de texto sin fuente leída | — |
| Amina + cloruro de ácido da amida + HCl | Lección `reacciones-en-api-a-fondo` | Leído en el repo |
| Nelfinavir mesilato; último paso con ácido metanosulfónico; depósito de espera fuera del procedimiento de limpieza; limpiado con etanol sin secar; el etanol residual reaccionó con el ácido y formó metanosulfonato de etilo; esterificación lenta a temperatura ambiente y dependiente del tiempo; lotes hasta 2300 ppm; causas añadidas por los inspectores (vapores de etanol por el diseño de las conexiones de etanol y nitrógeno; transesterificación del metanosulfonato de metilo del ácido); causa general, falta de conocimiento del proceso; límite NMT 3 ppm de EMS en el ácido pedido por el CHMP | EMA, Viracept, «Assessment report – lifting of suspension» (EMEA/H/C/164/Z/109), https://www.ema.europa.eu/en/documents/variation-report/viracept-h-c-164-z-109-epar-assessment-report-lifting-suspension_en.pdf, apartado 2.1.1 | Leído en el documento |
| Mesilato de etilo «a known genotoxic substance» | EMA, «Questions and answers on the follow-up to the Viracept recall», https://www.ema.europa.eu/en/documents/medicine-qa/questions-and-answers-follow-viracept-recall_en.pdf | Leído |
| No se nombra la marca ni la empresa del caso (decisión de redacción) | — | — |
| Ecuación CH₃SO₃H + CH₃CH₂OH da CH₃SO₃CH₂CH₃ + H₂O; masas 96 + 46 = 124 + 18 | Cálculo con masas redondeadas (S 32) | Recalculado. No se describe el mecanismo de formación del sulfonato (quién es el electrófilo), porque no se leyó fuente sobre ello |
| ICH Q1A(R2): el estrés debe evaluar «the susceptibility of the drug substance to hydrolysis across a wide range of pH values» | https://database.ich.org/sites/default/files/Q1A%28R2%29%20Guideline.pdf, apartado 2.1.2 | Leído |
| Saponificación completa con base; amidas más resistentes | Lección `grupos-funcionales-a-fondo` (ya en la app) | Leído en el repo |
| Ácido acetilsalicílico se hidroliza a ácido salicílico y ácido acético | Libro de texto sin fuente leída | — |
| Ejercicio 4: éster 300 g/mol, ácido 272 g/mol, 100 kg, 0,5 % molar, 0,4533 kg | Valores de ejemplo; cálculo | Recalculado |
| Afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| Alcohol primario da aldehído y luego ácido; secundario, cetona; terciario no se oxida en condiciones normales | Libro de texto; fragmento de buscador (libretexts, vanderbilt.edu, pearson) | Fragmento de buscador |
| NaBH₄ reduce aldehídos a alcoholes primarios y cetonas a secundarios; no reduce ésteres | Fragmento de buscador (libretexts, lumenlearning) | Fragmento de buscador |
| Los aldehídos se oxidan con facilidad (al aire) | Lección `grupos-funcionales-a-fondo` | Leído en el repo |
| Pregunta | Fuente | Comprobación |
|---|---|---|
| 1. 218 kg bromoetano (109) dan 92 kg etanol | Cálculo (Br 80) | Recalculado |
| 2. 390 kg benceno dan 615 kg nitrobenceno | Cálculo | Recalculado |
| 3. 112 kg isobuteno dan 185 kg de 2-cloro-2-metilpropano (92,5) | Cálculo (Cl 35,5) | Recalculado |
| 4. 0,45 kg de ácido de hidrólisis | Cálculo | Recalculado (0,4533) |
| 5. 3,1 % de alqueno | Cálculo con factores dados | Recalculado (3,13 con factores redondeados) |
| 6 a 10. SN1 en terciario, calor y eliminación, Markovnikov, esterificación en depósito, oxidación de alcohol secundario | Mismas fuentes que el body | — |
