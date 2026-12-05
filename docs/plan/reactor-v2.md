# Reactor R-204 v2: especificación del rediseño

Estado: **en construcción** (5/12/2026). Fase 0 hecha: interfaz, catálogo de planta, firmas del motor y estados de
ejemplo en `src/sim/reactor/v2/` (carpeta aparte para no romper el simulador de hoy mientras se construye). **Fases 1 a 5
del motor hechas** (5/12/2026): lote completo (tramos A–E), hoja, revisión, averías, guía, tramos, misiones y guardado,
con sus pruebas en `npm run check:sim-v2` (`scripts/check-sim-reactor-v2.mjs`); notas y decisiones en 10.5–10.7. Lo implementan dos agentes en paralelo: uno el motor
(`src/sim/reactor/v2/`) y otro la pantalla (`src/components/sim/reactor/`), con la interfaz de tipos del apartado 10.
Las decisiones de Victor del apartado 12 ya están aplicadas en los apartados 0–10 (bola de fondo S-206, carga de HT
cortada a mano, descarga a centrífuga o filtro).

Origen del encargo (Victor, operador en una planta de API): «Añadir los disolventes se tendría que hacer que cuando abres
la válvula vaya llenando el reactor automáticamente, no dándole a un botón. También hay que tener en cuenta que el
reactor tiene camisa. Hay unos HT que es donde metes los disolventes que luego van a ir al reactor, bolas de
decantación, aguas madres… Revisa y vuelve a diseñar el simulador al completo para que se parezca más a la realidad.
Todo lo que tenga que ir solo que lo haga y que tenga también en cuenta los tiempos como pasaría en un proceso real.»

Reglas que siguen valiendo (CLAUDE.md): proceso, producto, equipos y cifras **ficticios**; nada de la empresa de Victor;
cada número sale de una lección del repo (se cita por *slug*), de física básica que se justifica aquí, o se marca como
**valor de ejemplo** (VE). Los números del modelo tienen que cuadrar entre sí y con las lecciones «a fondo» del nivel 12.
En planta manda siempre el procedimiento vigente (SOP).

Índice: 1 Proceso · 2 Equipos e instrumentos · 3 Física y automatismos · 4 Tiempos · 5 Operador y sistema ·
6 Hoja de producción · 7 Averías · 8 Pantalla · 9 Compatibilidad · 10 Plan, interfaz y pruebas · 11 Dudas para Victor.

---

## 0. Qué cambia, en una página

| Hoy (v1) | v2 |
|---|---|
| La carga es un interruptor «P-210 y válvula de carga» con caudal fijo | La solución baja **por gravedad** desde el tanque de cabeza HT-211 al abrir HV-211 (campo) y XV-211 (DCS). El caudal depende de la apertura y de la altura de líquido; el nivel del reactor sube y el peso del HT baja solos. **El operador cierra** XV-211 mirando la báscula WI-211; el DCS solo avisa («faltan 50 kg», «alcanzado»), sin actuar sobre la válvula |
| Camisa: una temperatura y una «salida de TCU» abstracta | Circuito de camisa visible: unidad monofluido con bomba P-204J (y reserva), intercambiadores de vapor, agua de torre y glicol con válvulas en rango partido, temperaturas de entrada y salida de camisa, caudal de circulación, tanque de expansión |
| Etapa: inertizar, cargar, calentar, adicionar, reflujo, enfriar, descargar a R-205 | Etapa completa: lo anterior más **dos lavados acuosos** (bicarbonato y agua) desde HT con reposo y **decantación de la fase inferior** a T-207 (lavado 1 en el reactor; lavado 2 en la **bola de decantación de fondo S-206**), **secado azeotrópico** con la **bola de decantación de cabeza S-204**, **concentración a vacío** al receptor D-204, **cristalización** con siembra y rampa, **descarga de la suspensión** a la centrífuga C-215 o al filtro FN-210 (lo elige el operador según la hoja) con las **aguas madres** llegando a T-208, y **limpieza** |
| Botones que hacen operaciones («Tomar muestra», interruptores de carga) | Solo mandos de DCS y de campo: abrir y cerrar válvulas (XV con finales de carrera, HV con apertura en %), arrancar y parar motores, consignas, modos, rampas, preselecciones. Las acciones de campo (sembrar, muestrear, rellenar barrera) son acciones del operador con su tiempo |
| Unas 11 h de planta | Unas 20 h de planta (un lote a tres turnos), que se practican en 35–60 min reales con aceleración, pausas automáticas en eventos y **tramos** que empiezan en un punto guardado |

Lo que **no** se toca: el modelo físico que ya cuadra con las lecciones (inertización 4,2 / 0,84 / 0,17 %, U = 300
W/(m²·K), cp 1,7 kJ/(kg·K), calentar 20 a 70 °C en unos 72 min, 150 kJ/kg netos de B, 12 kg/min de máximo teórico,
adición de 600 kg en ≥ 60 min entre 68 y 75 °C, reflujo a unos 115 °C, Antoine del tolueno, cascada TIC-204 →
TIC-204J, interlocks I-01 a I-05, las 13 averías). Se amplía alrededor.

---

## 1. Proceso ficticio de la etapa

### 1.1 Química (toda ficticia, VE salvo donde se cita)

> AX-21 + B → AX-22 + HX

| Sustancia | Masa molar | Papel | Dónde acaba |
|---|---|---|---|
| AX-21 | 100 g/mol (VE) | Intermedio de partida, en exceso de 1,2 equivalentes | El exceso (48 kg) en las aguas madres |
| B | 250 g/mol (la de hoy, `docs/simulador-reactor.md`) | Reactivo limitante, se dosifica | Se consume; el que quede, en el IPC |
| AX-22 | 250 g/mol (VE) | Producto: cristaliza en tolueno frío | Torta en FN-210; lo que no cristaliza, en las aguas madres |
| HX | 100 g/mol (VE) | Subproducto neutro e hidrosoluble | Sale en los dos lavados (T-207) |
| HA | ácido ficticio, 60 g/mol (VE) | Impureza ácida que trae la solución de AX-21 (0,4 %, 10,4 kg) | Se neutraliza con bicarbonato: CO₂ al lavador, sal a T-207 |
| Impureza (la de hoy) | 250 g/mol | Crece con la temperatura de adición | Se reparte entre cristales y aguas madres |

Balance por kilo de B que reacciona: 1 kg de B + 0,4 kg de AX-21 → 1 kg de AX-22 + 0,4 kg de HX (masas molares
250 + 100 = 250 + 100). Ventaja para el motor: el AX-22 formado sigue siendo `kg de B convertido`, igual que `mP` hoy,
así que la cinética y el calor de reacción (250 kJ/kg de B, Ea 90 kJ/mol, k = 0,1 min⁻¹ a 70 °C) no cambian.

Composición de la carga (2610 kg de solución, 0,87 kg/L, 3000 L, como hoy y como «El reactor a fondo»,
`reactor-a-fondo`): AX-21 288 kg (2400 mol × 1,2 × 100 g/mol), HA 10,4 kg, tolueno 2311,6 kg (VE).

### 1.2 Secuencia (21 pasos de hoja, 5 tramos)

| Tramo | Paso | Qué se hace | Base en el repo |
|---|---|---|---|
| A. Preparación y reacción | 1 Previas | Reactor, HT, receptores, servicios, etiquetas | `reactor-a-fondo` (arranque), `fluidos-a-fondo` («la ruta completa… que cabe… por dónde respira») |
| | 2 Inertización | 3 ciclos de vacío a ≤ 200 mbar abs y N₂ hasta 1000 mbar abs; O₂ < 2 % | `inertizacion-a-fondo`, `carga-e-inertizacion` |
| | 3 Carga | 2610 kg de solución de AX-21 desde HT-211 **por gravedad**, despacio hasta cubrir el tubo buzo | `fluidos-a-fondo` (gravedad, NTP 225: < 1 m/s hasta sumergir) |
| | 4 Agitación | M-204 a 90 rpm | `agitacion-a-fondo` |
| | 5 Calentamiento | A 70 °C en cascada, ΔT camisa-masa ≤ 50 °C | `reactor-a-fondo` |
| | 6 Adición | 600 kg de B desde HT-205 con P-205, ≥ 60 min, 68–75 °C | `reactor-a-fondo`, `termoquimica-a-fondo` |
| | 7 Reflujo | Consigna 120 °C, la masa hierve a unos 115 °C; 2 h | `destilacion-a-fondo`, `docs/simulador-reactor.md` |
| | 8 IPC 1 | B ≤ 0,5 %, impureza ≤ 0,30 % (30 min de laboratorio) | igual que hoy |
| B. Lavados | 9 Enfriamiento | A 50–60 °C con glicol, ΔT ≤ 50 °C | `calor-y-frio-a-fondo` |
| | 10 Lavado 1 | 800 kg de bicarbonato sódico al 5 % desde HT-213 en ≥ 20 min, con el control de presión venteando (CO₂); agitar 15 min a 80 rpm | `extraccion-a-fondo` («El bicarbonato hace gas») |
| | 11 Decantación 1 | Reposo ≥ 30 min; pH de la fase acuosa ≥ 7,5; descargar la fase inferior (acuosa) a T-207 viendo la mirilla de línea y la conductividad; la capa intermedia va con la acuosa | `extraccion-a-fondo` (operación paso a paso, ver la interfase, capa intermedia) |
| | 12 Lavado 2 | 600 kg de agua purificada desde HT-212 (que antes se llena desde la red; el operador corta al peso); agitar 15 min | `extraccion-a-fondo` (lavar: «dos lavados pequeños limpian más que uno grande») |
| | 13 Decantación 2 (en la bola de fondo) | Reposo ≥ 10 min en el reactor; pasar la fase inferior con la banda a la bola S-206 (unos 700 L); reposo ≥ 20 min en S-206; fase inferior a T-207 viendo la bola; la orgánica que pasó vuelve al R-204 con P-208 | igual; decisión 12.1 (practicar las dos formas de decantar) |
| C. Destilación | 14 Secado azeotrópico | A presión atmosférica, condensado por la bola S-204, purgando el agua, hasta TI-204V ≥ 109 °C | `destilacion-a-fondo` (su ejemplo de planta es este mismo paso en el R-204) |
| | 15 Concentración | Enfriar a 70 °C; vacío a 400 mbar abs y escalones de 50 mbar cada 10 min hasta 200 mbar abs; destilar a D-204 con la masa ≤ 75 °C hasta 2200 L | `destilacion-a-fondo` (escalones, espuma, presión de vapor del tolueno a 70 °C) |
| | 16 IPC 2 | Agua por Karl Fischer ≤ 0,05 % | `destilacion-a-fondo`, `karl-fischer-a-fondo` |
| D. Cristalización y descarga | 17 Siembra | Romper vacío con N₂; enfriar a 52 °C; sembrar 3 kg de AX-22 a 51–53 °C; madurar 30 min | `cristalizacion-a-fondo` (siembra dentro de la zona metaestable, maduración) |
| | 18 Cristalización | Rampa programada a 3 °C en ≥ 180 min, ΔT camisa-masa ≤ 15 °C; mantener ≥ 60 min a 0–5 °C | `cristalizacion-a-fondo` (rampa mínima, incrustaciones) |
| | 19 Descarga | Suspensión con P-207 y agitación al destino que diga la hoja (por defecto la centrífuga C-215; o el filtro FN-210); aclarado con 300 kg de tolueno frío de HT-214; aguas madres a T-208 | `filtros-a-fondo`, `centrifuga-a-fondo`, `reactor-a-fondo` (agitar mientras el nivel lo permita); decisión 12.4 |
| E. Limpieza | 20 Limpieza | Rellenar HT-211 con 260 kg de tolueno desde T-210 (bomba P-210); entrar por la bola de lavado; 60 min a 60 °C con agitación; descargar a T-209; etiqueta | `limpieza-a-fondo` (lavado con disolvente, 300 L a 60 °C, 60 min) |
| | 21 Cierre | Incidencias y firma | `hoja-de-produccion-a-fondo` |

**Por qué este alcance.** Es una etapa real de química fina completa (reacción, tratamiento, aislamiento) en un solo
reactor, como en las plantas de API. Hace salir de forma natural los HT (cinco), las dos bolas de decantación (S-204 en
la cabeza, S-206 en el fondo), los receptores (D-204, T-207), las aguas madres (T-208) y la camisa trabajando en todo su
rango (calentar a 115 °C, enfriar con glicol a 3 °C). **Fuera de alcance**: centrifugar la suspensión en C-215 y
filtrar, lavar y secar la torta en FN-210 (eso son los simuladores de la centrífuga y del Nutsche), preparar la solución
de bicarbonato, tratar T-207/T-208/T-209 y el ERP. C-215 y FN-210 se modelan solo como sumideros que dejan pasar las
aguas madres a T-208 (3.9).

### 1.3 Balance de materia esperado (lote bien hecho, VE coherentes entre sí)

| Corriente | kg | Comprobación |
|---|---|---|
| Entra: solución AX-21 + B + bicarbonato + agua + semilla + aclarado + limpieza | 2610 + 600 + 800 + 600 + 3 + 300 + 260 | |
| Sale a T-207 (lavado 1 desde el reactor, lavado 2 desde la bola S-206 y purgas de S-204) | unos 800 + 240 + 600 + 25 ≈ 1660 (agua, HX, sales) | el nivel de T-207 sube eso |
| CO₂ al lavador | 7,6 (173 mol × 44 g/mol) | física: 1 mol de HA da 1 mol de CO₂ |
| Destilado en D-204 | unos 950 (1090 L de tolueno) | 3290 L antes − 2200 L después ≈ 1090 L (`destilacion-a-fondo`: «el volumen recogido más el que queda tiene que parecerse al de partida») |
| Torta (AX-22 cristalizado) en C-215 o FN-210 | unos 560 | 600 − lo disuelto a 3 °C |
| Aguas madres en T-208 (con el aclarado) | unos 1700 (tolueno, AX-22 disuelto ≈ 37 kg, AX-21 48 kg, HX 9 kg, impureza) | |
| Limpieza a T-209 | 260 | |

El motor guarda cada componente por recipiente (1.1) y la revisión comprueba el balance (6.3).

---

## 2. Equipos e instrumentos

Todos ficticios. Etiquetas estilo ISA (`instrumentos-a-fondo`, `pid-y-simbologia`): primera letra la variable (T, P, L,
W peso, F caudal, A análisis, S velocidad, J potencia, Z posición), las siguientes la función (I indica, C controla,
Q totaliza, A alarma, S interruptor, H/L alto/bajo). Se mantienen todas las etiquetas de hoy que ya citan las lecciones
y la hoja (R-204, TI-204A/B, TIC-204, TIC-204J, PIC-204, PI-204D, LI-204, LI-204S, SI-204, AI-204, M-204, P-205,
FIC-205, FQ-205, WI-205, XV-205, P-206, P-207, XV-204N, XV-204V, XV-204F, E-204, S-204, D-204, PI-N2, T-210).
El catálogo completo, con unidades, decimales y límites, está en `src/sim/reactor/v2/planta.ts` (manda sobre estas
tablas si no coinciden).

### 2.1 Equipos

| Equipo | Qué es | Capacidad y datos | Origen de los números |
|---|---|---|---|
| **R-204** | Reactor vitrificado con camisa | 6000 L nominales, 6,5 m³ de gas + líquido, Ø 1,8 m, fondo 0,47 m³, camisa 1,6 m de virola; volumen mínimo de agitación 500 L | `reactor-a-fondo`, `docs/simulador-reactor.md` (sin cambios) |
| M-204 | Agitador de retroceso con variador | 0–120 rpm; 2,4 kW a 90 rpm con tolueno | `agitacion-a-fondo` (2,43 kW a 90 rpm, rodete de 0,9 m, Np 1,4, VE) |
| Cierre doble | Con depósito de líquido de barrera | LI-204S 40–80 % | hoy |
| SG-204 | Mirilla del reactor con lámpara | Muestra superficie, espuma, fases en reposo | `extraccion-a-fondo` («mirilla del reactor con la luz encendida») |
| SH-204 | Tolva de siembra con doble válvula (esclusa) y barrido de N₂ | 5 kg | VE; evita abrir la boca de hombre (`inertizacion-a-fondo`: al abrir entra aire) |
| **Unidad de camisa (TCU)** | Circuito cerrado monofluido (fluido térmico) con bomba P-204J y reserva P-204JB, tanque de expansión TK-204J, y tres intercambiadores: E-204H (vapor), E-204W (agua de torre), E-204G (glicol) | Circulación 8 kg/s; cp del fluido 2 kJ/(kg·K); calor máx. 60 kW; UA del agua 700 W/K; UA del glicol 2000 W/K; inercia 0,6 MJ/K | 60 kW y 700 W/K de hoy (cuadran con `reactor-a-fondo`: 74 min y 30 kW); 8 kg/s, 2 kJ/(kg·K) y 2000 W/K son VE (2000 W/K es lo que hace falta para seguir la rampa de cristalización hasta 3 °C, cuenta en 3.10); «una sola corriente» y por qué en vitrificado: `calor-y-frio-a-fondo` |
| **HT-211** | Tanque de cabeza de la solución de AX-21 | 4000 L, Ø 1,6 m, inox; salida 4,0 m por encima de la tubuladura de carga del R-204; sobre células de carga; manta de N₂ a 0,03 bar g; llega lleno con 2650 kg (preparado y pesado por el turno anterior) | VE; caudal y tiempos en 3.2 |
| **HT-212** | Tanque de cabeza de agua purificada | 1000 L, Ø 1,1 m; llega vacío; se llena desde la red de agua purificada (`agua-farmaceutica`) a 80 L/min | VE |
| **HT-213** | Tanque de cabeza de solución de bicarbonato sódico al 5 % | 1000 L, Ø 1,1 m; llega con 800 kg (1,03 kg/L, VE), preparada y aprobada | VE; bicarbonato: `extraccion-a-fondo` |
| **HT-214** | Tanque de cabeza de tolueno de aclarado, con camisa de glicol | 500 L; 300 kg a ≤ 10 °C | VE; tolueno frío para no redisolver producto: `cristalizacion-a-fondo` |
| **HT-205** | Tanque de cabeza de B (antes «depósito D-205») | 800 L; 650 kg de B (1,1 kg/L) | hoy |
| P-205 | Bomba dosificadora de B | 0–1200 kg/h | hoy |
| **E-204** | Condensador principal (agua de torre) | UA 1670 W/K (unos 150 kW con 90 K) | hoy; `destilacion-a-fondo` |
| E-204V | Condensador de venteo con glicol, antes de la bomba de vacío | Recoge lo que escapa al E-204 | `destilacion-a-fondo` (trampa fría: protege la bomba, NTP 464) |
| **S-204** | Bola de decantación de cabeza, de vidrio, bajo el condensador | 200 L; el agua se va al fondo y se purga; el tolueno rebosa por arriba y vuelve al reactor | `destilacion-a-fondo` («separador de fases»); 200 L es VE |
| **S-206** | Bola de decantación de fondo, de vidrio borosilicato, debajo de la válvula de fondo del R-204 (decisión 12.1) | 1000 L (Ø equivalente 1,1 m, VE); entrada 1,0 m por debajo de la salida de fondo del R-204; línea de compensación de gases a la cabeza del R-204 (respira por el reactor, inertizada); salida de fondo con XV-206F y la reguladora de campo HV-206F hacia T-207 (por gravedad) o hacia P-208 (retorno al R-204) | VE; decantar en un recipiente aparte: `extraccion-a-fondo` (embudo de decantación a escala de planta) |
| P-208 | Bomba centrífuga de retorno de S-206 al R-204 (entra por la tapa) | 100 L/min fijos | VE; `bombas-a-fondo` |
| **D-204** | Receptor de destilado | 2500 L, nivel LI-204R | `destilacion-a-fondo` («depósito de destilado»); 2500 L VE |
| P-206 | Bomba de vacío de anillo líquido | 180 m³/h, hasta 150 mbar abs | hoy; `bombas-a-fondo` |
| **T-207** | Tanque de aguas de lavado (fase acuosa) | 4000 L | VE |
| P-207 | Bomba de membrana neumática para la suspensión | 100 L/min fijos con las válvulas de ruta abiertas; impulsa a la centrífuga C-215 (XV-210C) o al filtro FN-210 (XV-210F) | VE; suspensiones a menos de 1 m/s (`fluidos-a-fondo`, NTP 225): 100 L/min en DN50 son 0,85 m/s |
| **C-215** | Centrífuga de cesta vertical, inertizada (fuera de alcance, solo recibe; destino por defecto de la hoja, decisión 12.4) | Acepta alimentación solo «lista para cargar» (girando a velocidad de carga, 600 rpm VE); aguas madres a T-208 a 200 L/min / (1 + m_torta / 600 kg); líquido en la cesta con alarma a 300 L | VE; `centrifuga-a-fondo` |
| **FN-210** | Filtro Nutsche cerrado (fuera de alcance, solo recibe; destino alternativo) | Acepta alimentación solo «listo para recibir»; filtrado a T-208 a 120 L/min al principio, menos según crece la torta | VE; `filtros-a-fondo` |
| **T-208** | Tanque de aguas madres | 4000 L | VE |
| T-209 | Tanque de disolventes de limpieza y destilado para recuperar | 4000 L | VE |
| P-209 | Bomba de vaciado de D-204 a T-209 | 150 L/min | VE |
| T-210 | Almacén de tolueno (rellenar HT-211 para la limpieza) | con P-210, 150 L/min | hoy (T-210, P-210) |
| SC-201 | Lavador de gases (destino del venteo) | Solo cuenta emisiones | hoy (venteo «al lavador») |

### 2.2 Instrumentos (todo lo que se lee en pantalla)

| Etiqueta | Mide | Rango y notas |
|---|---|---|
| TI-204A / TI-204B | Temperatura de masa (dos sondas) | −20 a 200 °C; la del control se elige en TIC-204 |
| TIC-204 | Lazo maestro de masa | AUTO/MAN; consigna, rampa (°C/h y destino), límite ΔT camisa-masa (50 °C por defecto) |
| TIC-204J | Lazo esclavo de camisa | MAN/AUTO/CAS; salida −100…+100 % en rango partido (3.4) |
| TI-204JE / TI-204JS | Fluido de camisa a la entrada y a la salida | La diferencia dice cuánto calor pasa |
| FI-204J | Circulación de la camisa | kg/s; FSL a 2 kg/s |
| LI-204J | Tanque de expansión de la camisa | % |
| PI-VAP, TI-CW, TI-GL | Vapor (6 bar g, VE), agua de torre (15 °C), glicol (−10 °C) | servicios |
| FI-CW | Caudal de agua de torre a la TCU | alarma CWL (hoy) |
| PI-204 / PIC-204 | Presión del reactor | bar g y mbar abs; modo «presión» (N₂ y venteo) o «vacío» (válvula de vacío y sangrado de N₂) |
| PI-204D | Entre disco de ruptura y válvula de seguridad | hoy |
| LI-204 | Nivel del reactor (radar) | L y %; con espuma lee alto (VE) |
| SI-204 / JI-204 | Velocidad y potencia del agitador | rpm y kW (la potencia baja si el rodete queda al aire: `agitacion-a-fondo`) |
| AI-204 | Oxígeno en cabeza | % |
| TI-204V | Temperatura de vapor en el cuello | dice qué destila (`destilacion-a-fondo`) |
| TI-CC / FI-CC | Agua del condensador: salida y caudal | hoy |
| LI-204I | Interfase en S-204 (agua acumulada) | L; LAH a 40 L, rebose a 60 L |
| LI-204R | Nivel de D-204 | L y %; LAH 85 %, LAHH 95 % |
| AI-204C | Conductividad en la línea de fondo | mS/cm; fase acuosa con sales: decenas (VE); tolueno: casi 0 (`extraccion-a-fondo`, NTP 225) |
| SG-204F | Mirilla de línea en la salida de fondo | Aspecto de lo que pasa (acuosa, turbia, orgánica, suspensión) |
| LI-206 / LI-206I | Nivel total de la bola de fondo S-206 / altura de la fase inferior (sonda capacitiva de interfase, VE) | L y %; LAH 85 %, LAHH 95 % (I-08) |
| SG-206 | La propia bola S-206 (vidrio): se ven las fases, la banda y la capa intermedia | Vista de campo como las mirillas |
| AI-206C | Conductividad en la salida de fondo de S-206 | mS/cm; AAL-206C como AAL-204C |
| WI-211…WI-214, WI-205 | Peso de cada HT | kg |
| WQ-211…WQ-214, WQ-212A | Totalizadores por pérdida (o ganancia) de peso, con **cantidad objetivo y preaviso** | kg; **solo avisan** (WAP «faltan N kg», WAH «alcanzado»): el operador cierra la XV (decisión 12.3) |
| SI-215 / LI-215 | Velocidad de la centrífuga C-215 y líquido en la cesta | rpm; L, LAH a 300 L |
| LI-210 | Líquido sobre la torta en FN-210 | L |
| FI-211…FI-214 | Caudal calculado por el DCS a partir del peso | kg/min y L/min |
| PI-211…PI-214 | Presión en cabeza de cada HT | bar g; PAL si cae por debajo de −0,05 |
| FIC-205 / FQ-205 / FI-205 | Caudal y total de B | hoy; **FQ-205 sí para P-205 y cierra XV-205 al llegar a la preselección** (bomba dosificadora con totalizador, decisión 12.3) |
| LSHH-212 | Interruptor de nivel muy alto de HT-212 (independiente de la báscula) | protege de rebose |
| LI-207, LI-208, LI-209 | Niveles de T-207, T-208, T-209 | %; LAHH 95 % |
| LI-204S | Barrera del cierre | hoy |
| PI-AI | Aire de instrumentos | 6 bar g (VE); sin aire las XV van a su posición de fallo |
| ZSO/ZSC-xxx | Finales de carrera abierta/cerrada de cada XV | dan «abierta», «cerrada», «abriendo», «cerrando», «discrepancia» |

### 2.3 Válvulas

Dos tipos, como en planta:

- **XV (automáticas, todo/nada)**: las manda el DCS (el operador desde la pantalla o la lógica por sí sola), con actuador
  neumático, carrera de 4 s (VE), finales de carrera y **posición de fallo** sin aire (FC cierra, FO abre).
- **HV (manuales de campo)**: el operador las abre en campo; las reguladoras tienen apertura 0–100 %. No las mueve el
  DCS. En pantalla se ven con su posición, pero marcadas «campo» (3.11).

| Válvula | Tipo | Dónde | Fallo | Notas |
|---|---|---|---|---|
| HV-211 / XV-211 | HV reguladora / XV | Salida de HT-211 / tubuladura de carga del R-204 | — / FC | La cierra el operador al llegar al peso (WQ-211 solo avisa); solo cierra sola por interlocks (I-03, I-04, I-10) |
| XV-212A | XV | Red de agua purificada a HT-212 | FC | La cierra el operador (WQ-212A avisa); cierra sola por LSHH-212 (I-09) |
| HV-212 / XV-212 | HV / XV | HT-212 al R-204 | — / FC | |
| HV-213 / XV-213 | HV reguladora / XV | HT-213 al R-204 | — / FC | La apertura de HV-213 fija el ritmo de bicarbonato |
| HV-214 / XV-214 | HV / XV | HT-214 al R-204 (por la bola de lavado de la tapa) | — / FC | |
| XV-205 | XV | Línea de B en el R-204 | FC | Hoy «aislaB»; cierra por I-01, I-02, I-03 |
| HV-210 / XV-210A | HV / XV | T-210 a HT-211 (con P-210) | — / FC | Solo en limpieza |
| XV-204N | XV | N₂ manual (inertización) | FC | hoy |
| XV-204V | XV | Venteo manual al lavador | FO | hoy |
| PV-204N / PV-204V | Reguladoras del PIC-204 | N₂ y venteo en modo presión | FC / FO | |
| PV-204P | Reguladora del PIC-204 | Vacío (entre E-204V y P-206) en modo vacío | FC | |
| XV-204RF / XV-204SP / XV-204D | XV | Salida del condensado: retorno directo / por S-204 / a D-204 | FO / FC / FC | Con todas cerradas el condensador se inunda (3.7) |
| XV-204S | XV | Purga del agua de S-204 a T-207 | FC | MAN por defecto; AUTO opcional (3.7) |
| XV-204R | XV | Vaciado de D-204 a T-209 con P-209 | FC | |
| XV-CC | XV | Agua al condensador E-204 | FO | hoy «aguaCond» |
| XV-204F | XV | Válvula de fondo del R-204 | FC | Permisivos en 3.12 |
| HV-204F | HV reguladora | Después de la válvula de fondo | — | Para frenar al final de la decantación |
| XV-207 / XV-210 / XV-209 / XV-206 | XV | Ruta de fondo del R-204: a T-207 / a P-207 / a T-209 / a la bola S-206 | FC | Solo una abierta a la vez (permisivo P-2) |
| XV-210C / XV-210F | XV | Impulsión de P-207: a la centrífuga C-215 / al filtro FN-210 | FC | Solo una abierta, y solo con el destino listo (P-6) |
| XV-206F | XV | Válvula de fondo de la bola S-206 | FC | |
| HV-206F | HV reguladora | Después de XV-206F | — | Para frenar al ver llegar la interfase |
| XV-206W / XV-206R | XV | Ruta de fondo de S-206: a T-207 / a P-208 y vuelta al R-204 | FC | Solo una abierta a la vez (P-7) |

---

## 3. Física y automatismos

Paso de cálculo: 1 s de planta, como hoy. Todo lo que sigue ocurre **solo**, sin que el operador pulse nada más que
el mando que lo pone en marcha.

### 3.1 Válvulas con carrera y finales de carrera

- Cada XV tiene `cmd` (lo que pide el DCS) y `pos` (0–100 %). `pos` va hacia `cmd` a 25 %/s (carrera de 4 s).
- ZSO = `pos ≥ 95`, ZSC = `pos ≤ 5`. Estado en texto: «abierta», «cerrada», «abriendo», «cerrando».
- **Discrepancia**: si 10 s después de mandar no llega el final de carrera esperado, alarma ZA-xxx (media) y texto
  «discrepancia». Es lo que se ve en la avería de la válvula que no cierra (7).
- El caudal por una XV es proporcional a `pos/100` (simplificación lineal, VE). Por una HV reguladora, igual con su
  apertura. En serie, se multiplican.
- Sin aire de instrumentos (avería 7) cada XV va a su posición de fallo de 2.3 en 4 s.

### 3.2 Trasvase por gravedad desde un HT

Física (`fluidos-a-fondo`: «Trasvase por gravedad… a medida que el depósito se vacía y el reactor se llena, la
diferencia de altura baja y el caudal también»; Bernoulli con pérdidas turbulentas, caudal ∝ √(altura)):

> Q (L/s) = Cv × a_HV × a_XV × √(Δh)
>
> Δh (m) = z + h_HT + (P_HT − P_R) / (ρ × g)

- z: altura de la salida del HT sobre la tubuladura del reactor (4,0 m, VE). h_HT: altura de líquido en el HT
  (volumen / área). La tubuladura entra por **tubo buzo** hasta el fondo, así que la altura de líquido del reactor no
  resta (simplificación: el tubo buzo descarga cerca del fondo y la contrapresión de esa columna es pequeña; se ignora,
  VE).
- P_HT y P_R: presiones de gas en cabeza del HT y del reactor (bar → Pa). Si Δh ≤ 0, no pasa nada (ni vuelve líquido:
  hay antirretorno, VE).
- Cv de HT-211 = 1,45 L/(s·m^½) (VE), elegido para que con la válvula del todo abierta pasen unos 3,4 L/s (204 L/min) con
  el HT lleno y unos 2,9 L/s (174 L/min) al final. Cuenta: Δh = 4,0 + 1,5 = 5,5 m → 1,45 × √5,5 = 3,40 L/s; con
  Δh = 4,0 → 2,90 L/s.
- Velocidad en DN50 (área 0,001963 m², `fluidos-a-fondo`): 3,4 L/s son 1,73 m/s, por debajo de 7 m/s (NTP 225 en
  `fluidos-a-fondo`). Con HV-211 al 50 % pasan 1,6–1,7 L/s (unos 100 L/min, 0,85 m/s): la hoja pide así los primeros
  300 L, hasta que el tubo buzo queda sumergido («ir muy despacio mientras el extremo del tubo no esté sumergido»,
  NTP 225 en `fluidos-a-fondo`).
- **Tiempo de la carga**: 300 L a unos 100 L/min (3 min) + 2700 L a una media de 3,15 L/s (14 min) ≈ **17 min**.
- Cv de HT-212 y HT-213 = 1,2; de HT-214 = 0,8 (VE). Con HV-213 al 25 % el bicarbonato entra a unos 40 L/min: 800 kg
  en unos 20 min.

**El HT respira.** Cada HT tiene manta de N₂ con su regulador PCV-21x (automático, sin mando para el operador) que
mantiene 0,03 bar g. Con el regulador bien, P_HT es constante. Si el regulador no abre (avería «htN2»), el gas del HT
se expande al bajar el líquido: P_HT = P₀ × V_gas,0 / V_gas (Boyle, `gases-a-fondo`), Δh baja, el caudal cae y se para
cuando Δh = 0 (con HT-211 lleno, tras salir unos 600–800 L). PI-211 marca vacío y salta PAL-211. «Por dónde respira
cada equipo» está en `fluidos-a-fondo`.

**El reactor también respira.** El líquido que entra empuja el gas de cabeza; el PIC-204 en modo presión ventea al
lavador (el modelo de gas de hoy ya lo hace). Con PIC-204 apagado y XV-204V cerrada, la presión sube por Boyle
(`gases-a-fondo`, ejercicio resuelto 1: cargar con el venteo cerrado) y la carga frena sola cuando
P_R alcanza a la columna; si sigue, PAH y luego I-03.

**Cantidad objetivo y aviso; el corte lo hace el operador** (decisión 12.3). El DCS totaliza lo que pierde el HT
(WQ-211 = peso inicial − peso actual) y el operador fija en el faceplate del HT la **cantidad objetivo** (2610 kg) y
un **preaviso** (50 kg por defecto, VE). Al llegar a objetivo − preaviso salta WAP-211 (baja, «faltan 50 kg»); al
llegar al objetivo, WAH-211 (media, «alcanzado: cierra XV-211»). **Ninguna de las dos actúa sobre la válvula**: el
operador manda cerrar XV-211 mirando WI-211 o WQ-211 y después cierra HV-211 en campo. Cuentas: al final pasan unos
2,9 L/s × 0,87 ≈ 2,5 kg/s, así que el preaviso da unos 20 s de margen; con la carrera de 4 s pasan unos 5 kg mientras
cierra (2,5 kg/s × 2 s de media), de modo que quien manda cerrar al ver 2605 kg queda en unos 2610 kg. La hoja admite
2600–2620 kg; **pasarse es posible** y es un hallazgo de la revisión (6.3), con lo que haría Calidad (desviación,
evaluación del exceso de carga). Lo mismo vale para HT-212, HT-213, HT-214, el llenado de HT-212 desde la red
(WQ-212A) y el relleno de HT-211 desde T-210. La pausa automática (4.3) se detiene en WAP y WAH para que dé tiempo a
cerrar aunque se juegue a ×60. Los enclavamientos de seguridad (I-03, I-04, I-09, I-10) **sí** cierran solos.

La única preselección que corta sola es **FQ-205** (bomba dosificadora P-205 con su totalizador): al llegar a
preselección − anticipo para P-205 y cierra XV-205, como hoy. Anticipo por defecto 0,5 kg (VE).

**Trasvase con bomba** (P-210 de T-210 a HT-211, P-209 de D-204 a T-209, P-207 a C-215 o FN-210, P-208 de S-206 al
R-204, red de agua a HT-212):
caudal fijo del VE de 2.1 mientras la bomba marcha, las válvulas de su ruta están abiertas y hay líquido en el origen.
Si el origen se vacía, la bomba se para por nivel bajo (protección de marcha en seco, `bombas-a-fondo`).

### 3.3 Reactor: nivel, composición y fases

- Componentes por recipiente: `tol, ax21, b, ax22 (disuelto), ax22s (cristal), imp, hx, ha, agua, sal, semilla`.
- Densidades (VE salvo tolueno): fase orgánica 0,87 kg/L (tolueno, `densidad-a-fondo`) con los sólidos y disueltos a
  1,1 kg/L como B hoy; fase acuosa 1,03 kg/L con bicarbonato y 1,0 sin él (agua 0,998 a 20 °C, `extraccion-a-fondo`).
- Nivel LI-204 = volumen total / 6000 L (como hoy). Superficie mojada de camisa con la fórmula de hoy (fondo + virola).
- **Dos fases** cuando hay agua libre por encima de su solubilidad en el tolueno (0,05 % en masa, VE). Con agitación
  ≥ 60 rpm, mezcla completa (las fases dispersas). Al parar el agitador empieza el **reposo**:

> fracción decantada f(t) = 1 − e^(−t/τ), con τ = 5 min (VE; 25 min con la avería de emulsión)

  - Agua clara en el fondo: V_acuosa × f. Banda dispersa (gotas de las dos): el resto, repartida en proporción a cada
    fase. Capa intermedia fija de 15 L (VE; 80 L con emulsión) que solo se va al descargar.
  - Con 30 min de reposo y τ = 5 min queda un 0,25 % sin decantar (e^−6): la hoja pide ≥ 30 min. A los 10 min queda un
    13,5 %. Si se vuelve a agitar, f vuelve a 0.
- **Reparto del HX** entre fases (lección: fracción que queda = 1 / (1 + V_acuosa / (K × V_orgánica)),
  `extraccion-a-fondo`, ejemplo 3) con K = 0,05 (VE). Lavado 1 (unos 780 L de acuosa frente a 3300 L de orgánica):
  queda el 17 %; lavado 2 (600 L): queda el 22 % de eso. Del 240 kg de HX quedan unos 9 kg. Se aplica al final de cada
  agitación de 15 min (el equilibrio se alcanza en ese tiempo, VE; si se agita menos de 5 min, solo la mitad del
  reparto, VE).
- **Neutralización y CO₂**: con agitación, cada mol de bicarbonato que entra neutraliza al momento un mol de HA mientras
  quede HA, y libera un mol de CO₂ al gas de cabeza (reacción ácido-base rápida; `acidos-bases-a-fondo` y
  `extraccion-a-fondo`). Sin agitación la reacción va al 5 % de esa velocidad (VE) y el HA se **acumula** con el
  bicarbonato debajo: al arrancar el agitador sale todo el CO₂ de golpe. Datos: 10,4 kg de HA = 173 mol; 800 kg al 5 %
  son 40 kg de bicarbonato = 476 mol (exceso de 2,7). CO₂: 173 mol, unos 4,2 m³ a 20 °C (RT/P = 0,0240 m³/mol). Con la
  hoja (≥ 20 min) se generan como mucho 0,4 mol/s, por debajo de los 0,6 mol/s del venteo (hoy `ventMax`). Echando el
  bicarbonato en 5 min (HV-213 al 100 %) se generan 1,6 mol/s y la presión sube más de 1 bar en un par de minutos con
  2,5 m³ de cabeza: PAH y, si no se frena, I-03 (cuenta: 108 mol × 8,314 × 328 K / 2,47 m³ ≈ 1,2 bar). El CO₂ cuenta
  como inerte en la cabeza (el O₂ % se calcula sobre N₂ + O₂ + CO₂).
- **pH de la fase acuosa** (muestra de campo, resultado en 2 min): 8,2 si sobra bicarbonato (VE; el ejemplo de planta de
  `extraccion-a-fondo` mide 8,1), 4,5 si falta (VE). La hoja pide ≥ 7,5.
- **Espuma** en el lavado 1: si el CO₂ sale a más de 0,5 mol/s, SG-204 muestra espuma y LI-204 lee hasta un 5 % alto
  (VE).

### 3.4 Camisa: unidad monofluido con rango partido

**Decisión**: unidad de termorregulación monofluido (*single-fluid system*), no vapor y agua directos.
Por qué, con las lecciones: «una sola corriente… la temperatura cambia de forma suave» y, con vapor y agua alternos,
el cambio exige cerrar, despresurizar, purgar y meter el agua poco a poco por el golpe de ariete y el choque térmico
del vitrificado (`calor-y-frio-a-fondo`); el vitrificado tiene límite de diferencia de temperatura (`reactor-a-fondo`);
el aceite térmico «calienta y enfría con un solo fluido» (`reactor-y-servicios`). Además conserva la cascada TIC-204 →
TIC-204J que ya enseñan `lazos-a-fondo` y `sistema-de-control-a-fondo` (que cita el R-204). La alternativa (vapor/agua
con purga) queda descrita al final de este apartado como posible fase posterior, según lo que diga Victor (11).

Modelo (dos nudos, ampliación del de hoy):

1. **Camisa** (temperatura media Tj, inercia 0,6 MJ/K como hoy):
   Cj × dTj/dt = Q_tcu − Q_pared − UA_pérdidas × (Tj − 20).
2. **Q_pared** = U × A_mojada × (Tj − Tm), con U como hoy (300 W/(m²·K) a 90 rpm, × 0,2 sin agitar, × 0,6 camisa
   sucia) y **× 0,1 sin circulación** (P-204J parada: el fluido queda quieto, VE).
3. **Entrada y salida**: con circulación ṁ·cp = 8 × 2000 = 16 kW/K (VE): TI-204JE = Tj + Q_pared / (2 × 16 kW/K),
   TI-204JS = Tj − Q_pared / (2 × 16 kW/K). A 60 kW, 3,75 °C de diferencia; parada la bomba, las dos se separan
   despacio y FI-204J marca 0.
4. **Rango partido de TIC-204J** (salida u, −100…+100 %):
   - u > 0: válvula de vapor TV-204H, Q_tcu = (u/100) × 60 kW (como hoy), si Tj < 140 °C.
   - u < 0: frío con el medio elegido. Agua de torre: Q = (u/100) × 700 W/K × (Tj − 15). Glicol:
     (u/100) × 2000 W/K × (Tj + 10).
5. **Medio de frío**: selector del operador «agua de torre / glicol» (como hoy). Cambiar de medio **tarda 3 min**
   (VE: maniobra de válvulas del grupo y mezcla en el circuito), con el frío al 30 % mientras dura; en pantalla
   «cambiando a glicol 1:40». Se mantiene manual porque en la adición la hoja pide agua (la cuenta de 30 kW y 12 kg/min de
   `reactor-a-fondo` es con agua de torre) y porque la respuesta a la avería «agua» es pasar a glicol.
6. **Límites del lazo maestro**: consigna de camisa entre Tm − ΔTmax y Tm + ΔTmax, con ΔTmax = 50 °C por defecto
   (vitrificado, hoy) y editable en TIC-204 (la hoja pide 15 °C en la cristalización: 3.10).
7. **Rampa en TIC-204**: el operador programa destino y velocidad (°C/h); el DCS mueve la consigna sola. Es el «perfil…
   lo ejecuta el sistema de control en modo automático; tú lo vigilas» de `cristalizacion-a-fondo`.
8. **I-12**: con FI-204J por debajo de 2 kg/s durante 10 s se cierra el vapor (protege el fluido térmico, VE).

Comprobaciones que tienen que salir (las de hoy se conservan): calentar 20 → 70 °C en 69–76 min; adición a 600 kg/h
con agua entre 68 y 75 °C; con agua de torre la camisa retira unos 30 kW a 70 °C. Nuevas: enfriar de 115 a 55 °C con
glicol en unos 70 min (cuenta: con 3545 L, UA de pared 2,9 kW/K; al principio Tj ≈ 55 °C y pasan unos 130 kW; al final
unos 30 kW; media unos 80 kW sobre 337 MJ); con agua de torre tardaría más de 2 h.

*Alternativa vapor/agua/glicol directos* (si Victor dice que su planta es así): la camisa se llena de un medio u otro;
cambiar de vapor a agua exige: cerrar vapor, abrir purga de condensado 2 min, despresurizar, abrir agua con la válvula
de rampa; meter agua con la camisa caliente sin purgar da golpe de ariete (alarma, avería) y ΔT de choque. No entra en
v2 para no duplicar trabajo; se deja como fase 7 opcional.

### 3.5 Presión, nitrógeno, vacío (se reutiliza el modelo de hoy)

- El modelo de gas de hoy se conserva (moles de N₂ y O₂ + presión de vapor por Raoult con Antoine, venteo, vacío con
  anillo líquido, rompevacío, fugas, disco y válvula de seguridad). Se añaden el CO₂ (3.3) y el agua (presión de vapor
  del agua con Antoine: A 8,07131, B 1730,63, C 233,426, `destilacion-a-fondo`).
- **PIC-204 en modo vacío**: consigna en mbar abs; abre PV-204P hacia E-204V y P-206 cuando la presión está por encima,
  y sangra N₂ por PV-204N cuando está por debajo. El operador baja la consigna a escalones (lo pide la hoja) o programa
  una rampa de presión (mbar/min). Para romper el vacío se pasa PIC-204 a modo presión: entra N₂ hasta la consigna en
  bar g. Romper con aire: no hay mando para eso; si entra aire por el rompevacío o por una fuga, la revisión lo ve
  (`destilacion-a-fondo`: «el vacío se rompe con nitrógeno, nunca con aire»).

### 3.6 Reacción y reflujo

Sin cambios respecto a hoy (cinética, impureza, calor, ebullición con Raoult, venteo de lo que no condensa). Cambia
solo el destino del condensado, que ya no es un interruptor «destilar» sino las válvulas de 3.7.

### 3.7 Condensado: reflujo, bola de decantación S-204 y receptor D-204

Caudal de vapor = exceso de calor / calor latente (como hoy). Lo que condensa E-204 (como mucho UA × (T_vapor − 15))
sigue el camino abierto:

| Abiertas | Qué pasa | Para qué |
|---|---|---|
| XV-204RF | Vuelve todo al reactor | Reflujo (paso 7) |
| XV-204SP | Cae a S-204: el agua al fondo (sube LI-204I), el tolueno rebosa y vuelve al reactor | Secado azeotrópico (paso 14) |
| XV-204D | Va a D-204 (sube LI-204R) y no vuelve | Concentración (paso 15) |
| Ninguna | El condensado llena el condensador: pierde superficie (UA × 0,2 tras 60 s, VE) y el vapor sigue al venteo o a la bomba | Error típico: alarma «condensado sin salida» y EMI (`calor-y-frio-a-fondo`: «condensador inundado») |
| Más de una | Se reparte a partes iguales (VE) | Error: la hoja dice una |

**S-204** (bola de cabeza): 200 L. El agua se acumula: LAH a 40 L. A 60 L llega al rebose y el agua **vuelve al reactor** con el tolueno
(el secado deja de avanzar). Purga: XV-204S a T-207 (MAN por defecto; en AUTO el DCS abre a 40 L y cierra a 5 L, con la
interfase vista por la mirilla de la bola). Cada purga queda en el registro con hora y kg.

**Secado azeotrópico** (simplificación didáctica, se dice así en la pantalla y en `docs/simulador-reactor.md`):
- Agua en la orgánica tras dos buenos lavados: unos 25 kg (disuelta y en gotas finas, VE). Con decantaciones cortas,
  más (lo que dejó la banda sin decantar).
- Temperatura de vapor: TI-204V = T_tol − (T_tol − T_az) × w / (w + 5 kg), con w los kg de agua en el reactor,
  T_az = 84,4 °C a 1013 mbar (`destilacion-a-fondo`) y T_tol la ebullición del tolueno a esa presión (110,6 °C a 1013
  mbar; 112,3 °C a 1063 mbar). La masa hierve 3 °C por encima de TI-204V (producto disuelto, `disoluciones-a-fondo`).
- Fracción de agua en el vapor: 0,20 × w / (w + 5) (la lección da cerca de un 20 % en masa en el azeótropo).
  Calor latente de la mezcla: proporcional (tolueno 360 kJ/kg; agua unos 2256 kJ/kg, el dato de Kuphaldt que cita
  `destilacion-a-fondo`: 539,1 cal/g).
- Resultado con 50–55 kW: 25 kg de agua → TI-204V ≥ 109 °C (queda menos de 1 kg) en unos 45–50 min de ebullición,
  más unos 50 min para calentar de 55 a 88 °C. Hora y media en total, como el ejemplo de planta de `destilacion-a-fondo`.

**Concentración a vacío**:
- Enfriar a 70 °C; PIC-204 a vacío. A 70 °C el tolueno tiene unos 272 mbar (`destilacion-a-fondo`) y con el producto
  disuelto la masa empieza a hervir hacia 230 mbar (Raoult, fracción molar de tolueno ≈ 0,85).
- **Ebullición de golpe y espuma**: si al bajar la consigna la masa queda más de 6 °C por encima de su temperatura de
  ebullición (VE), sale de golpe m × cp × ΔT / h_vap de vapor en 30 s. Si eso supera la capacidad del condensador o del
  cuello (200 kg/h, VE), hay **espuma**: SG-204 la muestra, el 2 % (VE) de lo que sube es masa con producto que pasa al
  destilado (AX-22 en D-204: hallazgo) y LI-204 lee alto. Con escalones de 50 mbar cada 10 min no ocurre (comprobado en
  check:sim, 10).
- Destilado: con la masa hirviendo a 63–66 °C, la camisa a su límite y unos 50–55 kW, salen unos 500 kg/h
  (`destilacion-a-fondo`: «a 50 kW salen unos 500 kg por hora, unos 575 litros»). Capacidad del condensador a 200 mbar:
  1670 × (62 − 15) ≈ 78 kW (por encima de lo que da la camisa; `destilacion-a-fondo` hace la misma cuenta).
- 3290 L → 2200 L: unos 1090 L (950 kg) en D-204, unas **2 h** a 200 mbar.
- Agua: el vacío arrastra la que quedara (más volátil); con 1 kg al empezar, el KF final sale ~0,01 %.
- **Pasarse del volumen**: la masa sigue concentrándose; si la concentración de AX-22 supera la solubilidad a la
  temperatura de la masa (3.10), cristaliza **durante la concentración**, sobre la pared (costra: U × 0,8 y hallazgo).
  `destilacion-a-fondo`: «si te pasas, el producto puede empezar a cristalizar antes de tiempo, pegarse a la pared».

**D-204**: LAH 85 %, LAHH 95 % → I-09 cierra XV-204D y abre XV-204RF (el condensado vuelve al reactor). Antes del lote
D-204 debe estar vacío (previas). Vaciado a T-209 con P-209 cuando lo diga la hoja (aquí, al final del tramo C).

### 3.8 Decantación de la fase inferior por la válvula de fondo

- Ruta: XV-204F → SG-204F (mirilla) → AI-204C (conductividad) → HV-204F (reguladora de campo) → una de XV-207 /
  XV-210 / XV-209.
- Caudal por gravedad: Q = 1,1 × a_XV-204F × a_HV-204F × √(2,0 + h_R) L/s (VE: T-207 2 m por debajo; h_R la altura de
  líquido en el reactor). Con el reactor al 70 % (h_R ≈ 1,6 m): unos 2,1 L/s (125 L/min). 780 L de acuosa: unos 7 min.
- **Qué sale primero**: lo que está en el fondo. Orden: agua clara → capa intermedia → banda dispersa (mezcla) →
  orgánica. Lo que pasa se ve en SG-204F («acuosa transparente», «turbia, con nata», «mezcla», «orgánica amarilla», VE)
  y en AI-204C: acuosa 1 unos 30 mS/cm, acuosa 2 unos 3 mS/cm, orgánica casi 0, banda en proporción (VE; el orden de
  magnitud y la caída brusca son los de `extraccion-a-fondo`).
- **Alarma de cambio de fase** AAL-204C cuando AI-204C cae por debajo del 20 % de su valor de partida (VE). **No cierra
  sola** (decisión: la lección dice que qué hace el sistema con esa señal lo fija el procedimiento del equipo; aquí el
  procedimiento es alarma y cierre por el operador viendo la mirilla). En el modo guiado hay una opción «corte
  automático por conductividad» que cierra XV-204F a la vez que la alarma.
- **Qué cuesta cortar mal**:
  - Cerrar tarde: se va orgánica con AX-22 a T-207 (kg de AX-22 perdidos = los kg de orgánica descargada ×
    concentración). Hallazgo si > 5 kg (VE).
  - Cerrar pronto o decantar antes de 30 min: queda agua y banda en el reactor → más agua en el secado (más tiempo,
    más purgas) y más HX en la orgánica.
- **Volumen esperado**: la hoja da la masa esperada de fase acuosa (lavado 1: 980–1060 kg con el HX que se lleva;
  lavado 2: 620–660 kg, VE coherentes con 3.3) para que el operador compare con lo que sube LI-207 (`extraccion-a-fondo`:
  «saber cuánto esperas»).
- La ruta de fondo puede ir también a la **bola S-206** (XV-206): ver 3.8 bis.

### 3.8 bis Decantación en la bola de fondo S-206 (decisión 12.1)

En planta las bolas de decantación pueden ir colgadas del fondo del reactor además de bajo el condensador. Aquí se
practica en el **lavado 2**: se decanta primero un poco en el reactor y se termina de separar en la bola, que es de
vidrio y deja ver la interfase entera.

- **Llenado**: ruta XV-204F → SG-204F → AI-204C → HV-204F → XV-206 → S-206. Caudal por gravedad
  Q = 1,1 × a_XV-204F × a_HV-204F × a_XV-206 × √(1,0 + h_R) L/s (VE: la entrada de S-206 está 1,0 m por debajo de la
  salida de fondo del R-204). Con el reactor al 60 % (h_R ≈ 1,4 m): unos 1,7 L/s (100 L/min). Sale primero lo que
  está en el fondo del reactor (3.8). **Se puede llenar con la mezcla** (agitador en marcha o reposo corto): no hay
  permisivo de agitador hacia S-206 (sí hacia T-207, P-1). La bola respira por la línea de compensación a la cabeza
  del R-204, así que su gas es el del reactor (inerte) y el llenado no la presuriza.
- **Fases en la bola**: el mismo modelo que el reactor (3.3) con su propio cronómetro de reposo, desde que deja de
  entrar líquido: f(t) = 1 − e^(−t/τ_S), con τ_S = 3 min (VE: la altura de líquido es menor que en el reactor y las
  gotas recorren menos camino; 15 min con la avería de emulsión si el lavado afectado es el que pasa por la bola).
  Capa intermedia: la que traiga del reactor. LI-206 da el nivel total; LI-206I, la altura de la fase inferior; SG-206
  (la bola) se ve entera.
- **Vaciado de la fase inferior**: XV-206F → HV-206F → XV-206W → T-207. Caudal Q = 0,6 × a_XV-206F × a_HV-206F ×
  a_XV-206W × √(1,5 + h_S) L/s (VE: T-207 1,5 m por debajo; h_S la altura en la bola). Con 700 L: unos 0,8 L/s
  (50 L/min) al principio. AI-206C y la propia bola dicen cuándo llega la interfase (AAL-206C como AAL-204C, sin corte
  automático salvo la opción «corte automático» del modo guiado, que también cierra XV-206F).
- **Retorno de la orgánica**: con la fase inferior fuera, XV-206W cerrada y XV-206R abierta, P-208 devuelve lo que
  queda en la bola al R-204 a 100 L/min (entra por la tapa). I-11 la para al vaciarse la bola.
- **Qué cuesta hacerlo mal**: reposo en la bola de menos de 20 min (queda banda; si se manda a T-207 se va orgánica
  con AX-22; si se devuelve al reactor, vuelve agua); orgánica a T-207 (kg de AX-22 perdidos, hallazgo si > 5 kg, como
  en 3.8); dejar líquido en la bola al terminar el paso (hallazgo menor: «S-206 sin vaciar»); llenar la bola por
  encima del 95 % (I-08 cierra XV-206).
- **Lavado 2 con la hoja**: reposo ≥ 10 min en el reactor (queda un 13,5 % de banda); pasar a S-206 la fase inferior y
  la banda hasta ver orgánica clara en SG-204F (unos 700 L, 7 min); reposo ≥ 20 min en S-206; fase inferior a T-207
  (620–660 kg, unos 13 min); orgánica de vuelta con P-208 (unos 80 L, 1 min). Unos 45 min en total.

### 3.9 Descarga de la suspensión y aguas madres

- **Destino a elegir** (decisión 12.4): la hoja de cada lote dice si la suspensión va a la **centrífuga C-215** (por
  defecto) o al **filtro FN-210**. El operador lo elige abriendo XV-210C o XV-210F en la impulsión de P-207. Cada
  destino tiene su permisivo (P-6: C-215 «lista para cargar», FN-210 «listo para recibir»), su caudal de aguas madres
  y su hallazgo si se elige el que no dice la hoja (mayor: el producto acaba en un equipo que no estaba previsto para
  ese lote).
- Con la ruta XV-204F → HV-204F → XV-210 → P-207 → XV-210C (o XV-210F) y P-207 en marcha: 100 L/min de suspensión (la
  composición del reactor en ese momento, con sus cristales). Sin agitación, los cristales se van al fondo en 2 min (VE): lo primero que sale es
  más espeso y lo último más claro, y al final queda una capa en el fondo que no sale (hallazgo «producto en el
  reactor»).
- C-215 (fuera de alcance): retiene el sólido en la cesta y deja pasar las aguas madres a T-208 con
  Q = 200 L/min / (1 + m_torta / 600 kg) (VE: la centrífuga escurre mucho más deprisa que el filtro; con 560 kg de
  torta aún pasan unos 100 L/min, lo que manda P-207). El líquido que no ha pasado se ve en LI-215 («líquido en la
  cesta»); por encima de 300 L, LAH-215 (riesgo de desequilibrio y vibración, `centrifuga-a-fondo`): hay que parar
  P-207 y esperar. Con finos (3.10), m_torta cuenta el doble.
- FN-210 (fuera de alcance): retiene el sólido y deja pasar el líquido a T-208 con un caudal
  Q_filtrado = 120 L/min / (1 + m_torta / 200 kg) (VE; ley de Darcy simplificada de `filtros-a-fondo`: más torta, más
  resistencia). Con finos (3.10), m_torta cuenta el doble. El líquido que aún no ha pasado se ve como «líquido sobre la
  torta en FN-210» (LI-210).
- Aclarado: 300 kg de tolueno de HT-214 entran por la bola de lavado de la tapa, arrastran lo que queda en paredes y
  fondo, salen a la centrífuga o al filtro y hacen de lavado de la torta. Con tolueno a ≤ 10 °C se redisuelve poco (S(10 °C) ≈ 34 g/L,
  3.10); a 20 °C, el doble.

### 3.10 Cristalización

- Solubilidad ficticia del AX-22 en tolueno (VE, forma tomada de la curva de `cristalizacion-a-fondo`: casi plana en
  frío, muy empinada en caliente): **S(T) = 20 × e^(T/19) g por litro de tolueno**. Valores: 0 °C 20; 3 °C 23; 10 °C
  34; 20 °C 57; 40 °C 164; 50 °C 278; 56 °C 381; 60 °C 470; 70 °C 796.
- Tras la concentración: 600 kg de AX-22 en unos 1570 L de tolueno: 383 g/L → **saturación a unos 56 °C**. La masa
  hierve a 63–66 °C en la concentración: 7–10 °C por encima (no cristaliza si se respeta el volumen).
- Zona metaestable: sin semilla, no cristaliza hasta 8 °C por debajo de la saturación (unos 48 °C, VE; la lección dice
  que no hay un número universal: este es el del «laboratorio de desarrollo» del proceso ficticio).
- **Siembra** (acción de campo con la tolva SH-204): 3 kg (0,5 %, VE) de AX-22 del lote de semilla indicado.
  - Por encima de la saturación: la semilla se disuelve (hallazgo).
  - 51–53 °C: crece. Por debajo de 48 °C sin haber sembrado: **nucleación espontánea**: en 2 min cristaliza el 40 % de
    lo sobresaturado, los cristales son finos (índice de finos = 1) y sale calor de cristalización de golpe.
- Crecimiento: dm/dt = k × A × (c − S) × V_tol, con A ∝ (m_cristal)^(2/3) (VE, `cristalizacion-a-fondo`: «la
  sobresaturación se gasta en hacer crecer la semilla»). k elegido para que con la rampa de la hoja la sobresaturación
  no pase del 15 % (VE).
- Calor de cristalización: 120 kJ/kg (VE), unos 6 kW de media en la rampa.
- **Rampa** de la hoja: de 52 a 3 °C en ≥ 180 min (≤ 16 °C/h). Más rápida que 0,5 °C/min (30 °C/h) o con
  sobresaturación > 30 %: índice de finos sube (hallazgo y filtración lenta). `cristalizacion-a-fondo`: «enfriar deprisa
  da finos».
- **ΔT camisa-masa ≤ 15 °C** en la cristalización (VE; `cristalizacion-a-fondo`: con mucha diferencia el producto
  cristaliza sobre la pared). Si se supera durante más de 10 min, costra: U × 0,8 y hallazgo.
- Capacidad de frío: con 2200 L (A ≈ 6,6 m², UA de pared ≈ 2,0 kW/K) y glicol a −10 °C con UA 2000 W/K, a 10 °C de masa
  la camisa queda hacia 0 °C y pasan unos 20 kW; a 3 °C, unos 13 kW (cuenta: 2000 × (Tj + 10) = 1990 × (Tm − Tj)). La
  rampa necesita unos 21 kW de media (2000 kg × 1,7 × 49 K + 67 MJ de cristalización en 184 min), así que **los
  últimos grados se retrasan** 10–15 min respecto a la consigna. Es real y la guía lo explica («los últimos grados
  siempre tardan más», `reactor-a-fondo`).
- Rendimiento: AX-22 en aguas madres a 3 °C ≈ 23 g/L × 1570 L ≈ 37 kg (6 %); con el aclarado frío, unos 3 kg más.

### 3.11 Acciones de campo

Lo que en planta se hace a pie (abrir una HV, sembrar, tomar una muestra, rellenar la barrera, leer una mirilla de
campo) lleva **1 min de planta** (VE) en el modo «Realista» (por defecto) y es instantáneo en el modo «Aprendizaje».
Mientras dura, la pantalla dice «En campo: abriendo HV-211…» y el tiempo sigue corriendo. Las muestras van al
laboratorio: IPC 1 y KF tardan 30 min (como hoy); pH, 2 min (pH-metro de planta).

### 3.12 Enclavamientos (interlocks) y permisivos

Los de hoy se conservan con la misma etiqueta y se amplían sus acciones:

| Id | Causa | Acción automática | Rearme |
|---|---|---|---|
| I-01 | Agitador parado o < 45 rpm con B dosificando | Para P-205 y cierra XV-205 | Solo al desaparecer la causa; el operador vuelve a arrancar (hoy) |
| I-02 | Masa ≥ 80 °C en adición | Para B, frío al máximo | hoy |
| I-03 | Presión ≥ 1,5 bar g | Para calor, B y N₂; **cierra XV-211/212/213/214** (nuevo) | hoy |
| I-04 | Nivel R-204 ≥ 90 % | **Cierra todas las entradas de líquido** (XV-211…214, XV-205, XV-210A) | hoy |
| I-05 | O₂ > 2 % | No deja abrir XV-211 ni XV-214 (disolvente) | hoy |
| I-06 | Nivel R-204 < 500 L (volumen mínimo) con el agitador en marcha, 30 s | Para M-204 | Automático al subir el nivel; hay que volver a arrancar |
| I-07 | Nivel muy alto en D-204 (95 %) | Cierra XV-204D y abre XV-204RF | Al bajar el nivel |
| I-08 | Nivel muy alto en T-207, T-208, T-209 o S-206 (95 %) | Cierra la válvula que lo llena (XV-207, XV-204S, XV-206W / para P-207 / XV-209 y P-209 / XV-206) | Al bajar |
| I-09 | LSHH-212 (HT-212 lleno) | Cierra XV-212A | Al bajar |
| I-10 | Paro de emergencia del R-204 (seta en campo y botón en DCS) | Para B, cierra todas las entradas, calor a 0, frío al máximo; **mantiene la agitación** (`calor-y-frio-a-fondo`: «Mantienes la agitación») | Rearme manual del operador |
| I-11 | Bomba P-207, P-208, P-209 o P-210 sin líquido en origen (10 s) | Para la bomba (marcha en seco, `bombas-a-fondo`) | Al volver a arrancar |
| I-12 | Sin circulación en la camisa (FI-204J < 2 kg/s, 10 s) | Cierra el vapor de la TCU | Al volver la circulación |

**Permisivos** (no disparan, pero no dejan hacer):

- P-1: XV-204F hacia T-207 **solo con el agitador parado** (decantar agitando mezcla las fases). Hacia FN-210, solo con el
  agitador en marcha mientras el nivel esté por encima del mínimo (los sólidos se van al fondo). Es la «válvula de fondo
  abierta con agitador» que citó Victor, en la forma en que suele resolverse en un DCS.
- P-2: XV-207, XV-210, XV-209 y XV-206: solo una abierta a la vez. Hacia S-206 no hay permisivo de agitador (se puede
  pasar la mezcla, decisión 12.1).
- P-3: P-206 (vacío) solo con XV-204N y PV-204N cerradas (no hacer vacío y meter N₂ a la vez).
- P-4: XV-204D solo con D-204 por debajo del 85 %.
- P-5: vapor de la TCU solo con P-204J o P-204JB en marcha.
- P-6: XV-210C solo con C-215 «lista para cargar»; XV-210F solo con FN-210 «listo para recibir»; nunca las dos a la vez.
- P-7: XV-206W y XV-206R, solo una abierta; P-208 solo con XV-206R abierta.

No hay permisivos ni cierres por cantidad en las cargas desde HT (decisión 12.3): solo avisos (WAP, WAH).

Si un mando choca con un permisivo, `mandar` devuelve el motivo en texto («XV-204F a T-207 no abre: agitador en
marcha (permisivo P-1)») y queda en el registro de acciones.

### 3.13 Alarmas nuevas (las 25 de hoy siguen)

| Id | Etiqueta | Texto | Prioridad |
|---|---|---|---|
| ZA | XV-xxx | Discrepancia de posición: la válvula no llega a donde se le manda | media |
| PAL-HT | PI-21x | Presión baja (vacío) en el HT: no le entra nitrógeno | media |
| FAL-HT | FI-21x | Válvulas del HT abiertas sin caudal | baja |
| LAH-204I | LI-204I | Agua acumulada en S-204: purgar | media |
| LAH/LAHH-204R | LI-204R | Nivel alto / muy alto en D-204 | media / alta |
| LAH-207/208/209 | LI-20x | Nivel alto en el tanque de destino | media |
| CSS | E-204 | Condensado sin salida: ninguna válvula de condensado abierta con vapor | alta |
| AAL-204C | AI-204C | Cambio de fase en la línea de fondo | media |
| FAL-204J | FI-204J | Sin circulación en la camisa | alta |
| LAL-204J | LI-204J | Nivel bajo en el tanque de expansión de la camisa | baja |
| CHG | TIC-204J | Cambiando de medio de frío | baja (informativa) |
| ESP | SG-204 | Espuma en el reactor | media |
| DTC | TDI-204 | Diferencia camisa-masa por encima del límite fijado en TIC-204 (15 °C en cristalización) | media |
| AIR | PI-AI | Presión baja de aire de instrumentos: válvulas automáticas a posición de fallo | alta |
| PVH | PIC-204 | Vacío que no llega a consigna en 15 min | media |
| ESD | I-10 | Paro de emergencia activado | alta |
| WAP-21x | WQ-21x | Carga desde el HT: faltan N kg para la cantidad objetivo (no actúa) | baja |
| WAH-21x | WQ-21x | Carga desde el HT: cantidad objetivo alcanzada, cerrar la válvula (no actúa) | media |
| LAH/LAHH-206 | LI-206 | Nivel alto / muy alto en la bola de fondo S-206 | media / alta |
| AAL-206C | AI-206C | Cambio de fase en la salida de S-206 | media |
| LAH-215 | LI-215 | Líquido acumulado en la cesta de C-215: parar la alimentación | media |

Cada alarma nueva lleva su «Qué significa y qué hago» en `ayudas.ts` (lo comprueba check:sim, como hoy).

### 3.14 Qué hace solo el sistema (resumen)

Llenar y vaciar recipientes al abrir válvulas; mover niveles y pesos; totalizar y avisar al acercarse a la cantidad
objetivo (sin cerrar: las cargas desde HT las corta el operador); parar la dosificadora P-205 por preselección; cerrar
por enclavamiento; regular temperatura (cascada, rampa, rango partido), presión y vacío; contar el tiempo de reposo, de
reflujo, de maduración y de mantenimiento desde el evento que los inicia (cronómetros del DCS, 5); avisar con alarmas y
pausar el tiempo en los eventos (4.3); devolver el resultado del laboratorio; registrar cada acción en el registro de
auditoría (*audit trail*) del DCS. No decide por el operador: no siembra, no corta fases, no cambia de medio de frío, no
salta pasos.

---

## 4. Tiempos

### 4.1 Duración en planta (lote bien hecho)

| Paso | Tiempo de planta | De dónde sale |
|---|---|---|
| 1 Previas | 10 min | VE (acciones de campo de 1 min) |
| 2 Inertización | 25 min (8 min por ciclo) | hoy |
| 3 Carga por gravedad | 17 min | 3.2 |
| 4–5 Agitar y calentar a 70 °C | 72 min | hoy, `reactor-a-fondo` (74) |
| 6 Adición | 60 min | hoja |
| 7 Calentar a reflujo + 2 h de reflujo | 70 + 120 min | hoy |
| 8 IPC 1 (se enfría mientras) | 30 min | hoy |
| 9 Enfriar a 55 °C con glicol | 70 min (40 más tras el IPC) | 3.4 |
| 10 Lavado 1 (carga 20 + agitar 15) | 35 min | hoja |
| 11 Decantación 1 (reposo 30 + descarga 8) | 38 min | 3.3, 3.8 |
| 12 Lavado 2 (llenar HT-212 en paralelo; carga 5 + agitar 15) | 20 min | 3.2 |
| 13 Decantación 2 (reactor 10 + bola 35) | 45 min | 3.8 bis |
| 14 Secado azeotrópico | 95 min | 3.7, `destilacion-a-fondo` (hora y media) |
| 15 Enfriar a 70, vacío y concentración | 25 + 40 + 120 min | 3.7 |
| 16 IPC 2 (KF) y romper vacío | 30 min | |
| 17 Enfriar a 52 °C, siembra y maduración | 15 + 30 min | `cristalizacion-a-fondo` |
| 18 Rampa y mantenimiento | 195 + 60 min | 3.10 |
| 19 Descarga y aclarado | 25 + 10 min | 3.9 |
| 20 Limpieza | 75 min | `limpieza-a-fondo` |
| **Total** | **unas 20–21 h de planta** | |

El lote empieza a las 06:00 (como hoy) y termina hacia las 03:00 del día siguiente: tres turnos. El simulador avisa en
los cambios de turno (14:00 y 22:00) para practicar el **relevo** (`turno-y-factor-humano-a-fondo`): al pasar,
pide anotar el estado en el parte de relevo de la hoja (campo de texto, sin puntuación propia salvo que falte).

### 4.2 Velocidades y tiempo real

Velocidades: pausa, ×1, ×10, ×60, ×300 (como hoy) y un botón **«Hasta el próximo evento»**, que avanza a ×1200 y se
detiene en el primer evento de 4.3 (no es un botón que haga el proceso: solo deja pasar el tiempo, como mirar el reloj
sin hacer nada).

| Paso | Velocidad recomendada en la guía | Tiempo real aproximado |
|---|---|---|
| Previas | pausa para leer | 3 min |
| Inertización | ×10 | 2,5 min |
| Carga | ×10 (los primeros 300 L a ×1 si se quiere ver el tubo buzo) | 2–3 min |
| Calentar | ×60 | 1,2 min |
| Adición | ×10 los primeros 10 min, luego ×60 | 2,5 min |
| A reflujo y reflujo | ×60, ×300 | 1,5 min |
| IPC y enfriar | ×300 | 0,5 min |
| Lavados y decantaciones | ×10 al cargar y al decantar, ×60 en reposo | 9 min |
| Secado | ×60 | 2 min |
| Concentración | ×60 (cada escalón dura 10 s reales) | 3 min |
| Siembra, rampa y mantenimiento | ×60 y ×300 | 2 min |
| Descarga, aclarado y limpieza | ×10 y ×60 | 4,5 min |
| **Total de simulación** | | **unos 35 min** |
| Más leer la guía, anotar y firmar | | **15–25 min** |

**Tramos**: además de «lote completo», se puede empezar en el tramo B, C, D o E desde un punto guardado (estado
generado por el operador automático de check:sim, siempre igual, sin averías salvo las que se elijan para ese tramo).
Cada tramo son 10–20 min reales. Las misiones de certificación piden lote completo (9.3).

### 4.3 Pausas automáticas

Activadas por defecto (preferencia «Pausar en eventos»). El tiempo se para y se dice por qué cuando:

- salta una alarma nueva de prioridad alta o media, o dispara un interlock;
- salta un aviso de carga de HT (WAP «faltan N kg», WAH «alcanzado») o FQ-205 llega a su preselección;
- llega un resultado del laboratorio o del pH;
- se cumple un tiempo de la hoja que corre en un cronómetro del DCS (2 h de reflujo, 30 min de reposo, 30 min de
  maduración, 60 min de mantenimiento, 15 min de agitación de un lavado);
- la conductividad cae (cambio de fase) o un destino llega al 85 %;
- la masa llega a la consigna (±1 °C) con la velocidad en ×60 o más;
- empieza a hervir o deja de hervir;
- cambio de turno;
- a ×300, cualquier evento de los anteriores.

Las averías **no** pausan por sí mismas (hay que verlas), solo sus alarmas.

---

## 5. Qué hace el operador y qué hace el sistema, paso a paso

Ningún mando del tipo «Cargar», «Enfriar 30 min» o «Decantar». La columna «Operador» es todo lo que el jugador puede
hacer; la otra ocurre sola.

| Paso | Operador (DCS o campo) | Sistema |
|---|---|---|
| 1 Previas | Lee y anota: etiqueta, XV-204F cerrada, PI-204D, LI-204S, PI-N2, pesos de HT-211/213/214/205 y sus etiquetas, D-204 vacío (LI-204R 0 %), espacio libre en T-207/T-208, P-204J en marcha y FI-204J, XV-CC abierta. Firma | Muestra lecturas |
| 2 Inertización | Arranca P-206 y abre PV-204P (o PIC-204 en vacío con consigna 200 mbar abs); para; abre XV-204N; cierra a 1000 mbar abs; ×3; PIC-204 en presión a 0,05 bar g | Presión sube y baja; cuenta ciclos; O₂ |
| 3 Carga | Pone cantidad objetivo WQ-211 = 2610 kg y preaviso 50 kg; abre HV-211 al 50 % (campo); abre XV-211; cuando LI-204 pasa de 300 L, abre HV-211 al 100 % (campo); vigila los dos pesos; con WAP-211 («faltan 50 kg») se prepara; **manda cerrar XV-211** al ver unos 2605 kg; cierra HV-211 en campo; anota | Caudal por gravedad; LI-204 sube, WI-211 baja; I-05 si O₂; avisos WAP-211 y WAH-211 (no cierran nada); cola de unos 5 kg mientras cierra |
| 4 Agitación | Arranca M-204 a 90 rpm (con el nivel por encima de 500 L) | rpm, kW |
| 5 Calentamiento | TIC-204 AUTO 70 °C; TIC-204J en CAS | Cascada; ΔT ≤ 50 |
| 6 Adición | Comprueba HT-205; preselección FQ-205 600; FIC-205 600 kg/h; abre XV-205; arranca P-205; vigila 68–75 °C | Dosifica; para sola a 600 kg; I-01/I-02 |
| 7 Reflujo | Abre XV-CC (si no), XV-204RF; consigna 120 °C | Hierve a ~115 °C; cronómetro de reflujo |
| 8 IPC 1 | Toma muestra (campo, con agitación) | Resultado a los 30 min; pausa |
| 9 Enfriamiento | Selector frío → glicol; TIC-204 a 55 °C | Cambio de medio 3 min; enfría |
| 10 Lavado 1 | Comprueba PIC-204 en presión (ventea); objetivo WQ-213 = 800; abre HV-213 al 25 % (campo) y XV-213; vigila presión y espuma; agitador a 80 rpm; con WAH-213 (o con HT-213 vacío) cierra XV-213 y HV-213; agita 15 min | CO₂, presión controlada; avisos de WQ-213; cronómetro de agitación |
| 11 Decantación 1 | Para el agitador (anota hora); espera ≥ 30 min; muestra de acuosa para pH (campo); abre XV-207 y luego XV-204F; HV-204F al 100 %; al acercarse a lo esperado, HV-204F al 30 %; cierra XV-204F al ver la orgánica en SG-204F o con AAL-204C; cierra XV-207; anota interfase, pH, kg | Cronómetro de reposo; fases; caudal; conductividad; LI-207 sube |
| 12 Lavado 2 | (Mientras reposaba el lavado 1) objetivo WQ-212A = 600, abre XV-212A y la cierra al aviso; luego objetivo WQ-212 = 600, abre HV-212 y XV-212 y las cierra al aviso; agita 15 min | Llena HT-212 (I-09 cierra XV-212A solo si salta LSHH-212); carga por gravedad; avisos |
| 13 Decantación 2 (en la bola S-206) | Para el agitador; reposo ≥ 10 min; abre XV-206 y luego XV-204F y HV-204F; pasa la fase inferior y la banda hasta ver orgánica clara en SG-204F; cierra XV-204F y XV-206; espera ≥ 20 min mirando la bola (SG-206); abre XV-206W y XV-206F (HV-206F al 100 %, al 30 % cerca de la interfase); cierra XV-206F al ver la orgánica en la bola o con AAL-206C; cierra XV-206W; abre XV-206R y XV-206F y arranca P-208 hasta vaciar la bola; para y cierra; anota | Cronómetros de reposo del reactor y de la bola; fases en los dos; caudales; LI-206, LI-206I, AI-206C; LI-207 sube; I-11 para P-208 al vaciarse |
| 14 Secado | Abre XV-204SP, cierra XV-204RF; consigna 120 °C; purga S-204 (XV-204S) cuando LI-204I llega a 40 L; anota hora en que TI-204V pasa de 109 °C | Azeótropo; S-204 se llena de agua; TI-204V sube |
| 15 Concentración | TIC-204 a 70 °C; al llegar, cierra XV-204SP y abre XV-204D; PIC-204 a vacío 400 mbar abs y baja 50 mbar cada 10 min hasta 200; vigila SG-204 (espuma), LI-204, LI-204R; al llegar a 2200 L, calor a 0 (TIC-204 a 60 °C) y cierra XV-204D | Ebullición, destilado, nivel; I-07 si D-204 se llena |
| 16 IPC 2 | Muestra KF (campo); PIC-204 a presión (N₂) | Resultado 30 min |
| 17 Siembra | TIC-204 a 52 °C; al llegar y estable, siembra 3 kg por SH-204 (campo); anota lote de semilla y temperatura; espera 30 min | Crecimiento; aspecto de la suspensión en SG-204 |
| 18 Cristalización | TIC-204: límite ΔT 15 °C, rampa a 3 °C a 16 °C/h; selector frío → glicol; espera; al llegar, 60 min | Rampa; cristaliza; cronómetro de mantenimiento |
| 19 Descarga | Lee en la hoja el destino (C-215 por defecto, o FN-210) y comprueba que está listo (C-215 «lista para cargar» / FN-210 «listo para recibir»); abre XV-210C (o XV-210F), XV-210, XV-204F; arranca P-207 con agitación; vigila LI-215 (o LI-210); al llegar al volumen mínimo, I-06 para el agitador; al vaciarse, objetivo WQ-214 = 300 y abre HV-214/XV-214 (aclarado por la bola de lavado), las cierra al aviso; al terminar, para P-207 y cierra; vacía D-204 a T-209 (XV-204R y P-209) | Caudales, niveles, aguas madres a T-208 desde el destino elegido; I-06; I-11 para P-207 al vaciarse |
| 20 Limpieza | Rellena HT-211 desde T-210 (P-210, cortando al aviso de WQ-211); carga 260 kg al R-204 por la bola de lavado, cortando a mano; agita; TIC-204 60 °C 60 min; descarga a T-209; etiqueta «Sucio» (pendiente de limpieza completa según SOP) | Lo mismo que en las cargas |
| 21 Cierre | Incidencias, parte de relevo, firma | Revisión de Calidad |

**Cronómetros del DCS** (aparecen solos en el panel «Tiempos de la hoja»): reflujo (desde que hierve con
XV-204RF), agitación de lavado (desde que arranca el agitador tras cerrar la XV del HT), reposo (desde que para el
agitador con dos fases; y en la bola, desde que deja de entrar líquido), maduración (desde la siembra), mantenimiento (desde que la masa entra en 0–5 °C). Si se rompe
la condición, el cronómetro se reinicia y lo dice (p. ej. «reposo reiniciado: agitador en marcha a las 15:42»).

---

## 6. Hoja de producción nueva

### 6.1 Pasos y datos

Se conservan los `PasoId` y `Campo.id` de hoy cuando significan lo mismo (para no romper la hoja de partidas en curso
de v1 que se lean en `misiones.ts`, ver 9). `real` y `cuando` como hoy (exactitud y contemporaneidad, ALCOA+).

| Paso (id) | Dato (id) | Especificación | Dónde se lee |
|---|---|---|---|
| previas | estado, fondo, pdisco, barrera, n2 (como hoy) | Limpio; Cerrada; 0,00; 40–80 %; ≥ 4,0 bar g | hoy |
| | ht211 | 2640–2660 kg | WI-211 |
| | ht213 / ht214 / ht205 | 790–810 kg / 295–305 kg y ≤ 10 °C / ≥ 605 kg | WI-213, WI-214 y TI-214, WI-205 |
| | d204 | 0 % | LI-204R |
| | tcu | P-204J en marcha, FI-204J ≥ 6 kg/s | faceplate TCU |
| inertizacion | ciclo1–3, o2 (hoy) | ≤ 200 mbar abs; < 2,0 % | hoy |
| carga | cargado | 2600–2620 kg (lo corta el operador; pasarse es hallazgo) | WQ-211 |
| | caudalIni | ≤ 120 L/min hasta 300 L | FI-211 (el DCS guarda el máximo hasta 300 L) |
| | nivelCarga (hoy) | unos 50 % | LI-204 |
| agitacion | rpm (hoy) | 85–95 | SI-204 |
| calentamiento | horaCal, tmCal (hoy) | 68–75 °C | hoy |
| adicion | iniAd, finAd, kgB, tminAd, tmaxAd (hoy) | 597–603 kg; ≥ 60 min; 68–75 °C | hoy |
| reflujo | iniRef, finRef, tmRef (hoy) | 120 min | hoy |
| ipc | horaIpc, bRes, imp (hoy) | ≤ 0,5 %; ≤ 0,30 % | hoy |
| enfriamiento | tmFin (cambia de spec) | 50–60 °C | TI-204 |
| lavado1 | kgBic | 795–805 kg | WQ-213 |
| | iniBic, finBic | ≥ 20 min | reloj / registro de XV-213 |
| | pmaxBic | ≤ 0,30 bar g | PI-204 (máximo guardado por el DCS en la carga) |
| | paroAg1 | hora | reloj |
| decantacion1 | interfase1 | select: Nítida / Con capa intermedia fina / Turbia / Emulsión | SG-204 (mirilla del reactor) |
| | ph1 | ≥ 7,5 | resultado del pH |
| | iniDec1, finDec1 | inicio ≥ 30 min tras paroAg1 | reloj |
| | kgAcuosa1 | 980–1060 kg | subida de LI-207 (el faceplate de T-207 la da en kg) |
| lavado2 | kgAgua | 595–605 kg | WQ-212 |
| | paroAg2 | hora | reloj |
| decantacion2 | reposoR2 | ≥ 10 min de reposo en el reactor antes de pasar a la bola | reloj |
| | interfase2 | select, como interfase1, mirando la bola | SG-206 (la bola) |
| | iniBola, finBola | hora en que deja de entrar líquido en S-206 / hora de empezar a vaciarla: ≥ 20 min | reloj, cronómetro de la bola |
| | kgAcuosa2 | 620–660 kg | subida de LI-207 |
| | bolaVacia | select: Vacía / Con líquido; spec Vacía | LI-206 |
| secado | iniSec | hora en que empieza a hervir | E-204 |
| | purgas | kg de agua purgada de S-204 (suma) | registro de S-204 |
| | horaTv | hora en que TI-204V ≥ 109 °C | E-204 |
| | tvFin | ≥ 109 °C | TI-204V |
| concentracion | pmin | 195–210 mbar abs | PIC-204 |
| | tmaxConc | ≤ 75 °C | máximo de TI-204 en el paso (faceplate) |
| | volFinal | 2150–2250 L | LI-204 |
| | volDest | 1000–1180 L | LI-204R |
| ipc2 | horaKf, kf | ≤ 0,05 % | laboratorio |
| siembra | tSiembra | 51–53 °C | TI-204 |
| | kgSemilla, loteSemilla | 2,9–3,1 kg; texto (lo da la etiqueta del saco de la pantalla de campo) | campo |
| | aspecto | select: Se enturbia poco a poco / La semilla desaparece / Espesa de golpe | SG-204 |
| cristalizacion | iniRampa, finRampa | ≥ 180 min | TIC-204 |
| | tFinal | 0–5 °C | TI-204 |
| | finMant | ≥ 60 min a 0–5 °C | cronómetro |
| | maxDTcrist | ≤ 15 °C | TDI-204 (máximo del paso) |
| descarga | destino | select: Centrífuga C-215 / Filtro FN-210; spec la que diga la hoja del lote (por defecto C-215) | hoja y faceplate de P-207 |
| | iniDesc, finDesc | | reloj |
| | kgAclarado | 295–305 kg | WQ-214 |
| | l208 | lo que marca T-208 al final (L) | LI-208 |
| | kgDesc (hoy) | masa descargada al destino | faceplate P-207 |
| | volD204 | volumen vaciado a T-209 | LI-204R antes y después |
| limpieza | kgLimp | 255–265 kg | WQ-211 |
| | tLimp, minLimp | 55–65 °C; ≥ 60 min | TI-204, cronómetro |
| | estadoFin (hoy) | Sucio | etiqueta |
| cierre | relevo (nuevo, texto), incidencias (hoy) | | |

### 6.2 Instrucciones de cada paso (texto para `PASOS`)

Las de hoy de los pasos 1–8 se mantienen con estos cambios: paso 3, «Cargar 2610 kg de solución de AX-21 en tolueno
desde HT-211 por gravedad. Cantidad objetivo WQ-211 = 2610 kg con preaviso de 50 kg: el DCS avisa, pero cierras tú
XV-211 al llegar (WI-211). Los primeros 300 L con HV-211 al 50 % (tubo buzo sin sumergir, ≤ 120 L/min); después, HV-211
abierta del todo. El interlock I-05 no deja abrir XV-211 con oxígeno por encima del 2 %.» Los pasos 9–21 llevan las instrucciones de las columnas «Qué se hace» de 1.2 y «Operador» de 5, con sus
especificaciones. Cada instrucción con número lleva entre paréntesis dónde se lee.

### 6.3 Qué revisa Calidad (ampliación de `revisar`)

Se conserva todo lo de hoy (datos sin anotar, inexactos, no contemporáneos, fuera de especificación sin explicar,
firmas, averías sin aviso o sin respuesta, alarmas sin reconocer) y se añaden hallazgos de proceso, cada uno con «Por
qué importa» y «Repasa»:

| Hallazgo | Gravedad | Lección |
|---|---|---|
| Carga a más de 120 L/min con el tubo buzo sin cubrir | mayor | `fluidos-a-fondo`, `atex-a-fondo` |
| Carga desde un HT por encima de la especificación (p. ej. WQ-211 > 2620 kg): el operador no cortó a tiempo. Qué haría Calidad: desviación, evaluar el exceso (estequiometría, nivel) y decidir si el lote sigue | mayor | `hoja-de-produccion-a-fondo`, `estequiometria-a-fondo` |
| Cualquier carga desde HT con O₂ > 2 % | crítica | `inertizacion-a-fondo` |
| Bicarbonato en menos de 20 min o presión > 0,30 bar g en el lavado | mayor (crítica si dispara I-03) | `extraccion-a-fondo` |
| pH de la fase acuosa < 7,5 y se siguió | mayor | `acidos-bases-a-fondo` |
| Reposo de menos de 30 min | mayor | `extraccion-a-fondo` |
| Más de 5 kg de AX-22 enviados a T-207 (orgánica por la válvula de fondo) | mayor | `extraccion-a-fondo` |
| Capa intermedia dejada en el reactor (la hoja la manda con la acuosa) | menor | `extraccion-a-fondo` |
| Reposo en la bola S-206 de menos de 20 min, o bola sin vaciar al terminar el paso | mayor / menor | `extraccion-a-fondo` |
| Agua en S-204 que llegó al rebose (volvió al reactor) | menor | `destilacion-a-fondo` |
| Secado terminado con TI-204V < 109 °C | mayor | `destilacion-a-fondo` |
| Espuma con arrastre de producto a D-204 | mayor | `destilacion-a-fondo` |
| Masa por encima de 75 °C en la concentración | mayor | `destilacion-a-fondo` |
| Volumen final fuera de 2150–2250 L, o cristalización durante la concentración | mayor | `destilacion-a-fondo`, `cristalizacion-a-fondo` |
| KF > 0,05 % y se siguió | crítica | `karl-fischer-a-fondo` |
| Vacío roto con aire (O₂ > 5 % en cabeza con la masa caliente) | crítica | `destilacion-a-fondo`, `inertizacion-a-fondo` |
| Siembra fuera de 51–53 °C; semilla disuelta; nucleación espontánea | mayor | `cristalizacion-a-fondo` |
| Rampa de menos de 180 min o tramos a más de 30 °C/h | mayor | `cristalizacion-a-fondo` |
| ΔT camisa-masa > 15 °C más de 10 min en la cristalización (costra) | mayor | `cristalizacion-a-fondo`, `calor-y-frio-a-fondo` |
| Mantenimiento de menos de 60 min, o descarga por encima de 5 °C | mayor | `cristalizacion-a-fondo` |
| Descarga sin agitación al principio (producto en el fondo) | mayor | `reactor-a-fondo` |
| Suspensión descargada a un destino distinto del que dice la hoja (centrífuga frente a filtro) | mayor | `centrifuga-a-fondo`, `filtros-a-fondo` |
| Cesta de C-215 con más de 300 L de líquido (se siguió alimentando) | menor | `centrifuga-a-fondo` |
| Aclarado con tolueno a más de 10 °C | menor | `cristalizacion-a-fondo` |
| Balance de materia que no cuadra en más de 2 % (entradas frente a T-207 + D-204 + C-215 o FN-210 + T-208 + T-209 + venteo) | mayor | `balance-a-fondo` |
| Rendimiento estimado < 90 % (AX-22 en la torta frente al teórico) | mayor (informativo con causa) | `cristalizacion-a-fondo` |
| Cambio de medio de frío con ΔT > 50 °C o vapor sin circulación | mayor | `calor-y-frio-a-fondo` |
| Interlocks disparados (cualquiera) | según cuál, como hoy | `alarmas-y-seguridad-a-fondo` |
| Sin parte de relevo en un cambio de turno | menor | `turno-y-factor-humano-a-fondo` |

El veredicto y el resumen de hoy se mantienen; el resumen añade: kg a T-207, agua purgada, volumen destilado, KF, kg de
torta y rendimiento, AX-22 en aguas madres.

---

## 7. Averías

Se mantienen las 13 de hoy (mismos ids, para no romper `GUIA`, misiones ni pruebas), con su momento revisado cuando
el proceso ha cambiado, y se añaden 8. Cada una con síntomas, dos pistas, acción clave, pasos, porqué, cómo es en planta y
lecciones (formato de `guia.ts`).

| Id | Avería | Cuándo | Qué se ve | Acción clave |
|---|---|---|---|---|
| vacio | Fuga de aire con vacío | inertización | hoy | avisar, no cargar |
| camisaSucia | Camisa sucia | todo el lote | hoy; además rampa de cristalización que no sigue antes | avisar |
| sensor | Sonda TT-204A congelada | al calentar | hoy | pasar a TT-204B y avisar |
| disco | Fuga del disco | al calentar | hoy | avisar |
| tcuAtascada | Válvula de vapor de la TCU atascada | al calentar | hoy (salida del lazo que no mueve TI-204JE) | avisar, no adicionar |
| caudalimetro | FT-205 marca de menos | adición | hoy; WI-205 baja más de lo que dice FQ-205 | bajar caudal / parar a 600 kg por WI-205, avisar |
| agua | Sin agua de torre en la TCU | adición | hoy (FI-CW, CWL) | pasar a glicol o parar adición, avisar |
| agitador | Disparo del agitador | adición | hoy | parar B (I-01), avisar, rearmar |
| valvulaB | XV-205 no cierra del todo | fin de adición | hoy; además ZA-205 discrepancia | cerrar la manual de HT-205 en campo (antes «aislaB»), avisar |
| condensador | Sin agua en el condensador | reflujo | hoy | quitar calor, avisar |
| corte | Corte de corriente 3 min | reflujo | hoy; además las XV quedan donde estaban (tienen aire) y las bombas paradas | reiniciar en orden |
| barrera | Pierde líquido de barrera | reflujo | hoy | avisar, rellenar |
| nitrogeno | Sin presión de N₂ en la red | al romper el vacío tras la concentración (antes: al enfriar) | PI-N2 baja, N2L; el vacío no se rompe | **no** romper con aire; mantener vacío y avisar |
| htValvula | XV-211 no cierra cuando el operador la manda cerrar | carga | ZA-211, WQ-211 pasa de 2610 y sigue subiendo a un 20 % del caudal | cerrar HV-211 en campo, avisar, anotar los kg reales |
| htN2 | El regulador de N₂ de HT-211 no abre | carga | El caudal cae sin tocar nada, PI-211 en vacío, PAL-HT | cerrar XV-211, avisar; no abrir el HT a la atmósfera |
| emulsion | Emulsión en el lavado 1 | decantación 1 | A los 30 min la interfase sigue turbia (SG-204), capa intermedia gruesa, conductividad que baja despacio | esperar (hasta 60 min, hoja) y avisar; no forzar; capa intermedia con la acuosa |
| conductimetro | AI-204C se queda alto | decantación 1 o 2 | La conductividad no baja aunque SG-204F ya muestra orgánica | cortar por mirilla y por kg esperados; avisar a instrumentación |
| receptor | D-204 no se vació en el lote anterior (600 L dentro) y las previas lo pasaron | concentración | LAH-204R antes de tiempo; si no, I-07 | pasar a reflujo (XV-204RF), parar calor, avisar; vaciar D-204 con permiso; anotar. Si se anotó «0 %» en previas: hallazgo de exactitud |
| bombaCamisa | P-204J dispara | concentración o rampa | FI-204J a 0, FAL-204J, I-12 corta vapor, TI-204JE y JS se separan | arrancar P-204JB, avisar |
| vacioBomba | P-206 pierde el líquido del anillo | concentración | La presión sube aunque PV-204P esté abierta, PVH; menos destilado | parar calor (TIC-204 bajo), avisar; no subir la camisa |
| aire | Falta de aire de instrumentos 5 min | lavado 2 o descarga | AIR; todas las XV a posición de fallo (XV-204F cierra, XV-204V abre, vapor cierra); totalizadores paran | reconocer, comprobar posiciones, avisar; al volver el aire, nada se reabre solo: reabrir en orden |

Respuesta registrada (para la revisión) como hoy: `evaluarRespuestas` comprueba el estado; las urgentes cuentan solo en
la primera hora. Mantenimiento resuelve en 20 min las reparables (hoy); no se reparan durante el lote: camisaSucia,
corte (vuelve solo), receptor (se resuelve vaciando), emulsion (se rompe sola a los 50 min de reposo), aire (vuelve a
los 5 min).

**Turno real**: una avería al azar por tramo (A: vacio, camisaSucia, sensor, disco, tcuAtascada, htValvula, htN2;
A-adición: caudalimetro, agua, agitador, valvulaB; reflujo: condensador, corte, barrera; B: emulsion, conductimetro,
aire; C/D: receptor, bombaCamisa, vacioBomba, nitrogeno), con un 30 % de probabilidad de que falte cada una, como hoy;
de dos a cuatro en total.

---

## 8. Pantalla

### 8.1 Distribución

Escritorio (≥ 1024 px): arriba la barra de tiempo (hora de planta, velocidad, «Hasta el próximo evento», pausa
automática, turno), debajo la guía «Qué hacer ahora» (plegable, como hoy). Cuerpo en dos columnas: a la izquierda el
**sinóptico** (vista general o un área), a la derecha el **faceplate** del elemento elegido y, debajo, alarmas. Debajo de
todo, pestañas: Hoja · Tendencias · Tiempos de la hoja · Laboratorio y avisos · Registro de acciones · Cómo leer las
etiquetas.

Móvil (< 640 px): barra de tiempo fija arriba con el contador de alarmas. Selector de **área** en pestañas
desplazables: General · Tanques de cabeza · Reactor y camisa · Cabeza (condensador, S-204, D-204) · Fondo (decantación y
descarga) · Servicios. El sinóptico de cada área ocupa el ancho y se pulsa cualquier equipo, válvula o instrumento: el
**faceplate** sale como hoja inferior (*bottom sheet*) con «Cerrar» y foco atrapado. La guía, la hoja y las alarmas son
pestañas a pantalla completa con un botón «Volver al sinóptico» (pendiente de la revisión de diciembre). Sin desplazamiento
horizontal: el SVG se escala (`viewBox`) y las etiquetas de cada área se recolocan para 360 px de ancho.

### 8.2 Boceto del sinóptico (vista general)

```
 N₂ PI-N2 4,1 bar g   Vapor PI-VAP 6,0   Torre TI-CW 15 °C   Glicol TI-GL −10 °C   Aire PI-AI 6,0      06:42 · ×10

 ┌HT-211 sol. AX-21┐ ┌HT-212 agua AP┐ ┌HT-213 NaHCO₃5%┐ ┌HT-214 tolueno┐ ┌HT-205 B ──┐
 │▓▓▓▓▓▓▓▓░░░  74 %│ │░░░░░░░░░   0 %│ │▓▓▓▓▓▓▓░  80 %│ │▓▓▓▓░░  60 %│ │▓▓▓▓▓▓▓ 81 %│
 │WI-211  1968 kg │ │WI-212     0 kg│ │WI-213  800 kg│ │WI-214 300 kg│ │WI-205 650 kg│
 │PI-211 0,03     │ │◇XV-212A cerrada│ │              │ │TI-214  6 °C │ │             │
 └───────┬────────┘ └──────┬────────┘ └──────┬───────┘ └──────┬──────┘ └─────┬──────┘
   HV-211 [campo] 100 %   HV-212 0 %       HV-213 0 %       HV-214 0 %      P-205 parada
   ◇ XV-211 abierta       ■ XV-212 cerrada  ■ XV-213 cerrada ■ XV-214 cerrada FIC-205 0 kg/h  ■ XV-205
   FI-211 186 L/min ═▶═▶═╗                                                   FQ-205 0 kg
   WQ-211 642 / 2610 kg  ║        ┌──── E-204 ────┐ TI-CC 24 °C  ◇ XV-CC abierta
                         ║        │  condensador  │──── E-204V ── PV-204P ── P-206 (vacío)
                         ║        └──┬─────┬──────┘
                         ║  TI-204V 26 °C  ◇ XV-204RF abierta (reflujo)
                         ║           │     ■ XV-204SP ──▶ S-204 bola ░ agua 0 L ── ■ XV-204S ─▶ T-207
                         ║           │     ■ XV-204D ──▶ D-204 receptor LI-204R 0 L
             PIC-204 1063 mbar abs · 0,05 bar g ── PV-204V ─▶ lavador SC-201   AI-204 O₂ 0,2 %
            ┌────────────╨─────── R-204 ───────────┐
  TCU       │ SG-204 [mirilla]   M-204 90 rpm 2,4 kW│
  P-204J ●──▶ camisa TI-204JE 62,1 °C              │   LI-204 2130 L · 36 %
  FI-204J   │ ≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈   │   TI-204A 41,3 · TI-204B 41,2 °C
  8,0 kg/s  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   │   TIC-204 AUTO sp 70 → TIC-204J CAS sp 91
  E-204H vapor TV 64 %   ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   │   PI-204D 0,00   LI-204S 65 %
  E-204W agua  TV  0 %   camisa TI-204JS 58,4 °C ◀┘
  E-204G glicol TV 0 %  Frío: agua de torre
            └───────────────┬──────────────────────┘
                     ■ XV-204F cerrada
                     SG-204F [mirilla]  AI-204C 0,0 mS/cm  HV-204F [campo] 100 %
                       ├─ ■ XV-207 ─▶ T-207 aguas de lavado  LI-207 0 %
                       ├─ ■ XV-206 ─▶ S-206 bola de fondo LI-206 0 L ── ■ XV-206F ─ HV-206F ─┬─ ■ XV-206W ─▶ T-207
                       │                                                                       └─ ■ XV-206R ─ P-208 ─▶ R-204
                       ├─ ■ XV-210 ─▶ P-207 ─┬─ ■ XV-210C ─▶ C-215 centrífuga ─┐
                       │                     └─ ■ XV-210F ─▶ FN-210 filtro ────┴─▶ T-208 aguas madres LI-208 0 %
                       └─ ■ XV-209 ─▶ T-209 limpieza         LI-209 0 %
```

Leyenda: `◇` válvula abierta (hueca, borde azul de acento y texto «abierta»), `■` cerrada (rellena y texto
«cerrada»), `◐` abriendo o cerrando (media y texto), contorno rojo discontinuo y texto «discrepancia». HV con icono de
volante y la palabra «campo». Sin verde (CLAUDE.md, `docs/diseno.md`). El estado nunca va solo por color: siempre texto.

### 8.3 Cómo se ven las cosas moverse

- **Niveles**: cada recipiente dibuja su líquido con la altura real (el reactor con su fondo abombado). Dos fases en
  el reactor y en S-204: la acuosa abajo (azul claro con rayado horizontal) y la orgánica arriba (ámbar, el color de
  producto de los simuladores), la banda dispersa con trama de puntos y la capa intermedia como franja gris. Cristales:
  trama de puntos densa. Espuma: ondas sobre la superficie. El nivel se anima con `transition` de 0,6 s (como `Level`
  de `Equipment.tsx`), sin animación si `prefers-reduced-motion`.
- **Líneas**: gris sin flujo; con flujo, trazo discontinuo animado con el color del fluido y el texto del caudal junto
  a la línea («186 L/min», «CO₂ 0,4 mol/s», «vapor 480 kg/h»). Colores: producto y orgánica ámbar, acuosa azul claro,
  agua de servicio violeta (CLAUDE.md), vapor de calefacción rojo oscuro, glicol cian, N₂ gris, vacío gris punteado.
  Cada uno, además, con su texto.
- **Lecturas**: Geist Mono, cifras tabulares, unidad completa («mbar abs», «bar g»). Fuera de límite: texto «Fuera de
  límite» además del color (componente `Indicador` de hoy).
- **Mirillas** (SG-204, SG-204F y la bola S-204): al pulsarlas, una vista pequeña dibujada (no foto) de lo que se ve:
  fases, turbidez, espuma, color de lo que pasa por la línea, con una frase («Interfase nítida, franja fina de nata»).
  Es la «vista de campo» que pide la lección: «Ningún sensor sustituye a mirar».
- **Faceplates**:
  - XV: etiqueta, qué es, estado con finales de carrera (ZSO/ZSC), Abrir/Cerrar, posición de fallo, interlocks y
    permisivos que la bloquean ahora (texto), última acción del registro.
  - HV: «Ir a campo y dejar en …» con 0/25/50/75/100 % y campo numérico; dice que tarda 1 min de planta en el modo
    realista.
  - HT: peso, nivel, presión, cantidad objetivo y preaviso (editables; solo avisan, el operador cierra), totalizador,
    caudal, estado del regulador de N₂,
    etiqueta del contenido (material, lote ficticio, estado «Aprobado»).
  - Motor: marcha/paro, estado (en marcha, parado, disparado), rearme, consumo; bombas con su ruta.
  - Lazos: modo, consigna, salida, PV, rampa (destino y °C/h, con hora prevista de llegada), límite ΔT; PIC-204 con
    modo presión/vacío y lista de ciclos (hoy).
  - TCU: los tres intercambiadores con su válvula en %, medio de frío, cambio en curso, P-204J/P-204JB, FI-204J,
    TI-204JE/JS, LI-204J, U·A de pared (hoy en «camisa»).
  - S-204 y D-204: niveles, purgas hechas con hora y kg, selector MAN/AUTO de la purga.
- **Tiempos de la hoja**: lista de cronómetros activos y cumplidos (5).
- **Tendencias** (reutiliza `Trends`): series nuevas TI-204V, PI-204 en mbar abs, LI-204R, AI-204C, TI-204JE/JS;
  ventanas de 30 min, 2 h, 8 h y **24 h** (la de 8 h ya no cubre el lote); cursor para leer un instante (pendiente de la
  revisión de diciembre).

### 8.4 Qué se reutiliza

| Pieza de hoy | En v2 |
|---|---|
| `GuiaPanel` y `pasos.ts` («Qué hacer ahora») | Igual, con 21 pasos. Cada acción enlaza al elemento del sinóptico (abre su faceplate y cambia de área) |
| `ayudas.ts` (alarmas, interlocks, mandos, etiquetas) | Ampliado con lo nuevo; prueba de que no falta ninguna |
| `AlarmList` y prioridades | Igual; añade «ir al equipo» |
| `Trends` | Con las series y la ventana nuevas |
| `HojaPanel` y `Review` | Igual; pasos nuevos, firma que avanza, «Dónde lo lees» |
| `guia.ts` (averías, pistas, revisión de averías) | Igual formato; 8 averías nuevas |
| `Indicador`, `Toggle` (textos Abierta/Cerrada, En marcha/Parado), `NumInput`, `Face` | Igual |
| Pantalla de inicio con modos de avería y placa del equipo | Añade tramo y modo Realista/Aprendizaje |
| `Valve`, `Level`, `Pipe` de `src/components/sim/Equipment.tsx` | De inspiración; el sinóptico v2 lleva sus propias piezas con texto de estado (los compartidos no se cambian para no tocar el lote completo) |
| `MisionesAviso` | Igual |
| Accesibilidad: todo con teclado, foco visible, estado por texto, contraste AA claro y oscuro | Igual; cada elemento del sinóptico es un `<button>` dentro del SVG con `aria-label` («XV-211, abierta, carga de HT-211 al R-204») |

---

## 9. Compatibilidad

### 9.1 Claves de localStorage

| Clave | Hoy | v2 |
|---|---|---|
| `quimica-app:reactor-r204` | Partida v1 `{ s, hoja, started, scenario }` | **Se deja intacta**, solo lectura. Si existe al abrir el simulador, aviso: «Tienes un lote del simulador anterior. Ya no se puede continuar; cuenta para tus misiones si estaba terminado.» con «Descartarlo» (la borra) |
| `quimica-app:reactor-r204:v2` | — | Partida v2 `{ version: 2, s, hoja, started, scenario, tramo, modo }` |
| `quimica-app:reactor-r204-guia` | Mostrar u ocultar la guía | Igual |
| `quimica-app:reactor-r204-prefs` | — | `{ pausaEventos: boolean, modo: "realista" \| "aprendizaje" }` |

Las tres nuevas llevan el prefijo `quimica-app:` (entran en la copia de seguridad). Añadir las dos partidas a
`KEY_LABELS` de `src/lib/backup.ts` («Lote en curso del reactor R-204»), que hoy no tiene la del reactor.

Tamaño: el historial de 20 h a una muestra cada 10 s serían 7200 puntos (unos 0,7 MB por guardado). En v2: una muestra
cada 10 s de las últimas 2 h y una cada 60 s del resto (unos 1900 puntos); guardar cada 5 s reales como hoy, pero solo si
ha cambiado algo.

### 9.2 Misiones (`src/certs/misiones-planta.ts`, `src/sim/misiones.ts`)

- **Ids**: `pl-r204-conforme` y `pl-r204-turno` **se mantienen**. Textos nuevos: conforme, «Haz un lote completo del
  R-204 (reacción, lavados, destilación y cristalización) y descarga la suspensión al filtro sin hallazgos críticos ni
  mayores»; turno, igual que hoy con «lote completo». El `porque` de conforme cita HT, decantación y cristalización.
- **Comprobación**: `misionesReactor(s, h)` pasa a la v2: cuenta si el lote empezó en el tramo A (`s.tramo === "A"`) y la
  suspensión se descargó (`s.mDescargado > 0`, el campo se mantiene con ese nombre y significado: kg enviados a FN-210).
- **Partidas v1**: `misionesGuardadas` lee las dos claves. Para la v1 usa una copia congelada del motor y la hoja de hoy
  en `src/sim/reactor/v1/` (`model.ts`, `hoja.ts`, `guia.ts`, sin la pantalla), con `misionesReactorV1`. Así un lote v1
  terminado sigue contando. La comprobación actual `Array.isArray(reactor.s.faults)` se mantiene para la v1; para la v2
  se mira `version === 2`.
- Las misiones ya marcadas viven en `quimica-app:certificaciones:v1` (`useCertState`): no se pierden.

### 9.3 Pruebas existentes

Los escenarios 9–14 y la parte del R-204 del 19 de `scripts/check-sim.mjs` se reescriben (10.3). Las comprobaciones de
coherencia de hoy (oxígeno por ciclo, 72 min, 12 kg/min, 68–75 °C, 110,6 °C, acumulación a 55 °C, adición rápida,
avería de agua, fuga de vacío, ciclos sin pausa, guía y ayudas completas, las 13 averías bien llevadas) se conservan
adaptadas al nuevo `reactorLote`.

### 9.4 Documentos y lecciones que hay que actualizar

| Dónde | Qué cambia |
|---|---|
| `docs/simulador-reactor.md` | Reescribir: proceso completo, equipos, modelo de camisa monofluido, trasvases, fases, destilación, cristalización, tablas de coherencia y de parámetros con origen (este documento es la base). Mantener «Lo que el modelo simplifica» con lo nuevo (fases como exponencial, secado azeotrópico interpolado, filtro como sumidero) |
| `docs/revision/2026-12-simulador-reactor.md` | Nada (es histórico); añadir una línea al final: «Sustituido por la v2 (docs/plan/reactor-v2.md)» |
| `destilacion-a-fondo` (plant) | Hoy: «Concentrar con la masa ≤ 75 °C desde 3000 L hasta 1000 L… escalones de 100 mbar cada 10 min… Con 1990 L recogidos, el nivel marca 1010 L». Pasar a 3290 → 2200 L, unos 1090 L recogidos, vacío a 400 mbar y escalones de 50 mbar; mantener la anécdota de la espuma. Y su tabla de fuentes en `docs/fuentes/destilacion-a-fondo.fuentes.md` |
| `destilacion-a-fondo` (body) | «En el simulador del R-204 esta avería aparece durante el reflujo»: sigue siendo cierto |
| `inertizacion-a-fondo` (plant) | Su hoja dice 150 mbar abs; el simulador, 200. No es incoherente (otra hoja), pero conviene igualarlo a 200 para no confundir, o decir «en este lote» |
| `reactor-a-fondo` (plant) | «Cargas el tolueno»: añadir que baja desde el tanque de cabeza por gravedad; lo demás vale |
| `agitacion-a-fondo` | Vale (P-205, 90 rpm, U con y sin agitación) |
| `sistema-de-control-a-fondo` (`nivel19-scada`) | Ventanas de tendencia: añadir 24 h; la cascada sigue igual |
| `cristalizacion-a-fondo`, `extraccion-a-fondo`, `filtros-a-fondo` | Opcional: una línea «Lo practicas en el simulador del R-204» y en `src/content/practica.ts` los botones «Practicar» para `extraccion-a-fondo`, `extraccion-liquido-liquido`, `destilacion-a-fondo`, `cristalizacion-a-fondo` |
| `src/content/practica.ts` | Texto de REACTOR: «Tanques de cabeza, camisa, lavados con decantación, destilación y cristalización, con interlocks y averías» |
| `nivel12-centrifuga` | Usa «el cristalizador R-204» con otro producto (VX-…): no choca, se deja |
| `CLAUDE.md` | Línea del simulador del reactor en «Dónde está cada cosa» y en «Estado y pendientes» |
| Edición de operador | No carga simuladores; si se tocan lecciones con ajustes (`operador/src/ajustes.ts`), pasar `check:operador` |

---

## 10. Plan de implementación

### 10.1 Archivos

El motor nuevo vive en `src/sim/reactor/v2/` mientras se construye, para no romper el simulador de hoy
(`src/sim/reactor/*.ts`, su pantalla y `check:sim` siguen igual). Cuando el tramo A sea jugable (fase 1) la pantalla
nueva pasa a usarlo; en la fase 5 la v1 se congela en `src/sim/reactor/v1/` (solo para misiones) y v2 queda como el
motor del simulador.

```
src/sim/reactor/v2/
  tipos.ts        ← interfaz acordada (10.2). HECHO en la fase 0
  planta.ts       ← catálogo: áreas, recipientes (capacidad, diámetro, altura de salida, Cv, manta de N₂), equipos,
                    instrumentos (tag, descripción, unidad, decimales, área, rango, límites), válvulas (tipo, fallo,
                    de, a, línea), reguladoras de los lazos, motores, lazos, totalizadores (si cortan o solo avisan),
                    líneas (de dónde a dónde, fluido, unidad), alarmas, interlocks, permisivos, pasos y destinos.
                    HECHO en la fase 0. Lo usan motor y pantalla
  model.ts        ← newState, step, mandar, lecturas, flujos, eventosPausa, avisar, pedirPista, ackAlarm, fmt…
                    Fase 0: firmas, mandos con permisivos sencillos, válvulas con carrera, acciones de campo, turnos
  fixtures.ts     ← estados de ejemplo para la pantalla (fase 0: inicio, carga a medias, decantación en la bola de
                    fondo, concentración con D-204 llenándose; uno por paso de la hoja al terminar)
  fisica/         ← gases.ts (de hoy), camisa.ts, trasvases.ts, fases.ts, destilacion.ts, cristal.ts, reaccion.ts
  control.ts      ← lazos, rampas, avisos de carga y preselección de FQ-205, cronómetros
  seguridad.ts    ← lógica de interlocks y permisivos (los textos están en planta.ts)
  averias.ts      ← FAULTS, disparo, evaluarRespuestas
  hoja.ts, pasos.ts, guia.ts, ayudas.ts  ← ampliados
  tramos.ts       ← puntos de partida de los tramos B–E (se generan con el operador automático)
src/sim/reactor/v1/ ← copia congelada de model.ts, hoja.ts y guia.ts de hoy, solo para misiones (fase 5)
src/components/sim/reactor/
  ReactorSim.tsx (bucle, guardado, inicio), Sinoptico/*.tsx (una por área + general), Faceplates/*.tsx,
  Mirilla.tsx, Tiempos.tsx, Registro.tsx; GuiaPanel, HojaPanel, AlarmList, Trends de hoy adaptados
```

### 10.2 Interfaz acordada (`src/sim/reactor/v2/tipos.ts`)

La pantalla **solo** lee `State` a través de `lecturas`, `flujos` y unos pocos campos estructurales (`recipientes` y
`fases` para dibujar niveles y fases, `valvulas`, `valvulasLazo`, `motores`, `inputs.lazos`, `inputs.presel`,
`totales`, `cronometros`, `campo`, `alarms`, `samples`, `hist`, `receptores`, `destinoHoja`), y **solo** cambia el
estado con `mandar`. Así los dos agentes trabajan en paralelo con `fixtures.ts`. **El código manda**: el texto
completo y comentado está en `src/sim/reactor/v2/tipos.ts` (historial de cambios en su cabecera). Resumen:

- **Ids**: `RecipienteId` (los 5 HT, R-204, las dos bolas S-204 y S-206, D-204, T-207…T-210, y los sumideros C-215 y
  FN-210), `XvId` y `HvId` (juntos, `ValvulaId`), `ValvulaLazoId` (PV-204N/V/P, TV-204H/W/G), `MotorId` (con P-208),
  `LazoId`, `TotalizadorId`, `LineaId` (42 líneas), `PasoId` (21 pasos), `InterlockId` (I-01…I-12), `PermisivoId`
  (P-1…P-7), `AlarmId` (las 25 de hoy y las nuevas, con plantillas por equipo: `ZA-XV-211`, `WAP-211`, `WAH-211`,
  `PAL-211`…), `Fault` (13 de hoy + 8 nuevas), `Mirilla` (SG-204, SG-204F, SG-204S, SG-206), `AreaId`,
  `DestinoDescarga` (`"C-215" | "FN-210"`).
- **Materia**: `Componente` (los de 3.3 más `bic`, el bicarbonato que sobra), `Masa`, `Recipiente` `{ m, T, pGas }` y
  `Fases` `{ reposoDesde, f, capaIntermedia, condInicial }` para el R-204 y la bola S-206.
- **Elementos**: `Valvula` `{ cmd, pos, estado, tCmd, bloqueo }`, `Motor`, `Lazo` (modo, consigna, salida, rampa,
  límite ΔT, modo de presión), `Preseleccion` `{ kg, preaviso, anticipo }`: en los WQ de los HT **solo avisa** (WAP y
  WAH); en FQ-205 corta la dosificadora (decisión 12.3).
- **Inputs** (lo que pide el operador): válvulas, motores, consigna del agitador, lazos, medio de frío, sonda, cantidades
  objetivo, purga de S-204, corte automático (modo guiado), etiqueta.
- **Comando**: `valvula` (XV 0/100; HV 0–100 como acción de campo), `motor`, `agitador`, `lazo`, `frio`, `sonda`,
  `preseleccion` (kg, preaviso, anticipo), `totalizadorACero`, `purgaS204`, `corteAuto`, `campo` (`sembrar`,
  `muestra` ipc/ph/kf, `rellenarBarrera`, `mirar` una mirilla), `ackAlarma`, `rearme`, `paroEmergencia`, `etiqueta`.
  No hay mando de «destino»: se elige abriendo XV-210C (C-215) o XV-210F (FN-210).
- **Salidas**: `Lectura` `{ valor, unidad, estado }` por etiqueta (las variantes en otra unidad llevan sufijo:
  `PI-204.abs`, `LI-204.pct`, `LI-207.kg`); `Flujo` `{ activo, texto, fluido }` por línea; `EventoPausa`.
- **State**: `version: 2`, tiempo, tramo, modo, `destinoHoja`, `recipientes`, `fases`, `r` (gas de cabeza con CO₂,
  camisa y TCU, agitador, ebullición, TI-204V, cristal, sin corriente, sin aire, paro de emergencia), `receptores`
  (C-215 y FN-210: listo, torta, líquido), `valvulas`, `valvulasLazo`, `motores`, `totales`, `caudales` (por línea, en
  la unidad de `LINEAS`), `bIndicado`, `bAlimentado`, `mDescargado` (nombres de hoy), `cronometros`, `campo` (cola de
  acciones de campo), `trips`, `alarms`, `faults`, `hist`, `samples` (ipc, ph, kf), `registros` (lo que necesitan la
  hoja y la revisión), `pausas`, `eventos`, `auditoria`, `inputs`.

Funciones que exporta `model.ts` (firmas fijas desde la fase 0):

```ts
newState(o?: { averias?: Fault[]; tramo?: TramoId; modo?: ModoJuego; destinoHoja?: DestinoDescarga }): State
step(s: State, dt?: number): void                     // dt en s, en pasos de 1 s
mandar(s: State, c: Comando): string | null           // null = hecho; texto = motivo del rechazo
lecturas(s: State): Record<Tag, Lectura>
flujos(s: State): Record<LineaId, Flujo>
eventosPausa(s: State, desde: number): EventoPausa[]
avisar(s: State, texto: string): void
pedirPista(s: State): { id: Fault; n: number } | null
proximaReparacion(s: State): number | null
ackAlarm(s: State, id?: string): void
spEfectiva(s: State, id: LazoId): number              // consigna de camisa calculada en CAS
fmt, fmtHora                                          // de hoy
```

### 10.3 Fases y reparto

| Fase | Motor (`src/sim/reactor`) | Pantalla (`src/components/sim/reactor`) | Termina cuando |
|---|---|---|---|
| 0 (1 día) | **Hecha (5/12/2026)** en `src/sim/reactor/v2/`: `tipos.ts`, `planta.ts` completos; `model.ts` con firmas y un `step` que solo mueve válvulas (carrera, finales de carrera, discrepancia, posición de fallo), motores y acciones de campo; `fixtures.ts` con 4 estados | Lee el documento y `planta.ts`; esqueleto de áreas | Los dos aprueban `tipos.ts` |
| 1 | **Motor hecho (5/12/2026).** Recipientes y composición; trasvases por gravedad y por bomba; avisos de carga (WAP/WAH) y preselección de FQ-205; reactor de hoy portado (gases, camisa monofluido, reacción, reflujo); interlocks I-01…I-06, I-12 (y I-07…I-11, I-10); tramo A completo | Sinóptico general y áreas HT y reactor/camisa; faceplates de XV, HV, HT, motor, lazos y TCU; barra de tiempo con «Hasta el próximo evento» y pausas | Tramo A jugable de principio a fin; check:sim 9–11 en verde |
| 2 | **Motor hecho (5/12/2026).** Fases, CO₂, pH, conductividad, decantación en el reactor y en la bola S-206 (P-208), T-207; lavados; cronómetros | Área fondo con S-206, mirillas, «Tiempos de la hoja» | Tramo B jugable |
| 3 | **Motor hecho (5/12/2026).** S-204, D-204, secado azeotrópico, vacío del PIC, espuma, concentración | Área cabeza, faceplates S-204/D-204, PIC en vacío | Tramo C |
| 4 | **Motor hecho (5/12/2026).** Cristalización, descarga a C-215 o FN-210, T-208, limpieza, T-209, T-210 | Tendencias nuevas, vista de cristales | Tramos D y E |
| 5 | **Motor hecho (5/12/2026)** salvo la copia congelada de v1 (ver 10.7). Hoja (6), revisión (6.3), averías nuevas (7) y `evaluarRespuestas`, `tramos.ts`, misiones v2 y v1 congelada, guardado v2 | `HojaPanel`, `Review`, `GuiaPanel` con 21 pasos, pantalla de inicio (tramo, modo), registro de acciones, aviso de partida v1 | check:sim completo; lote completo por la interfaz |
| 6 | `docs/simulador-reactor.md`, lecciones de 9.4, `practica.ts`, `backup.ts`, CLAUDE.md | Accesibilidad (axe-core claro y oscuro), móvil a 360 px, Playwright: lote completo sin averías y con dos averías | lint, tsc, check:sim, check:certs, check, build y build:operador en verde |
| 7 | Descartada (decisión 12.2: camisa monofluido con TCU) | — | — |

Coordinación: el agente de motor es dueño de `tipos.ts` y `planta.ts`; cualquier cambio se anuncia y se versiona en
el propio archivo (comentario «cambio n.º y fecha»). La pantalla no importa nada de `fisica/` ni de `control.ts`.

### 10.4 Pruebas para `scripts/check-sim.mjs`

Un operador automático `reactorLoteV2(opts)` que sigue la guía paso a paso usando **solo** `mandar` y `step`
(como haría la interfaz), anota la hoja y firma. `opts` permite cambiar cada decisión (consignas, tiempos, cortes,
averías y respuesta) para los casos malos.

Coherencia física (con tolerancias):

1. Inertización: O₂ por ciclo 4,2 / 0,84 / 0,17 % (± hoy).
2. Carga por gravedad de 2610 kg en 14–20 min; caudal máximo con HV al 100 % entre 190 y 215 L/min; con HV al 50 %
   ≤ 120 L/min; el caudal al final es un 10–20 % menor que al principio; WAP-211 salta a 2560 kg y WAH-211 a 2610 kg
   **sin mover XV-211**; si el operador manda cerrar a 2605 kg, WQ-211 queda en 2600–2620; si no cierra, la carga sigue
   hasta vaciar el HT (o hasta I-04) y la revisión lo señala. FQ-205 sí para P-205 a 600 kg.
3. Con la avería htN2 el caudal cae por debajo del 30 % antes de 1000 L y PI-211 < −0,05 bar g.
4. Calentar 20 → 70 °C en 60–85 min; adición a 600 kg/h entre 68 y 75 °C; a 55 °C acumula B > 200 kg; a 1200 kg/h
   supera 75 °C (hoy). Máximo teórico 11–13,5 kg/min con agua (hoy).
5. TI-204JE − TI-204JS entre 2 y 5 °C con 50–60 kW; con P-204J parada, I-12 cierra el vapor en ≤ 15 s.
6. Reflujo a 113–117 °C; tolueno puro a 110,6 °C a 1 atm.
7. Enfriar de 115 a 55 °C con glicol en 50–90 min; con agua de torre, > 110 min.
8. Lavado 1 con la hoja: presión máxima ≤ 0,3 bar g, CO₂ total 170–176 mol, pH 8,2. Con HV-213 al 100 %: PAH y presión
   > 0,5 bar g. Sin agitar y luego agitando: pico de CO₂ mayor que con agitación desde el principio.
9. Decantación: con 30 min de reposo y corte por AAL-204C, a T-207 van 980–1060 kg y < 2 kg de AX-22; cortando a los
   10 min, quedan en el reactor > 50 L de acuosa; dejando correr 100 L de más, a T-207 van > 5 kg de AX-22 y la revisión
   lo señala. HX final en la orgánica 6–12 kg. Bola S-206 (lavado 2 con la hoja): a T-207 van 620–660 kg y < 2 kg de
   AX-22; la bola queda vacía; P-208 devuelve la orgánica; con 5 min de reposo en la bola y vaciado hasta ver orgánica,
   pasa banda y la revisión lo señala.
10. Secado: TI-204V empieza en 84–92 °C y pasa de 109 °C en 30–70 min de ebullición; S-204 recoge 22–30 kg de agua con
    purga a 40 L; sin purgar, llega al rebose y el secado no termina en 120 min.
11. Concentración con la hoja: sin espuma; la masa entre 62 y 68 °C; D-204 recoge 1000–1180 L; LI-204 final 2150–2250 L;
    balance de volumen ± 3 %; KF ≤ 0,05 %. Bajando de 400 a 200 mbar de golpe: espuma y AX-22 en D-204.
    Concentrando a 1600 L: cristaliza durante la concentración y la revisión lo señala.
12. Cristalización: S(56 °C) ≈ 380 g/L; con siembra a 52 °C no hay nucleación espontánea; sin siembra, nucleación entre
    46 y 50 °C; con rampa de 60 min, índice de finos > 0 y hallazgo; la masa llega a ≤ 5 °C como mucho 20 min después
    de la consigna; ΔT camisa-masa ≤ 15 °C con el límite puesto; rendimiento 90–95 %.
13. Descarga: 2200 L en 20–30 min; agitador parado por I-06 al bajar de 500 L; producto en el fondo < 5 kg; T-208 recibe
    las aguas madres y el aclarado, tanto por C-215 como por FN-210; LI-215 no pasa de 300 L con la hoja; masa total
    cuadra ± 2 % (balance de 1.3). Con destino distinto del de la hoja, hallazgo mayor; XV-210C no abre con C-215 parada.
14. Duración total en planta del lote bien hecho: 19–22 h.
15. Rendimiento del motor: un lote completo en Node en menos de 10 s (paso de 1 s), para que ×300 y «Hasta el próximo
    evento» vayan fluidos en el navegador.

Hoja, guía y ayudas:

16. Lote completo siguiendo la guía: ningún hallazgo crítico ni mayor; misión `pl-r204-conforme` cumplida; tramo B
    empezado en su punto guardado no cumple la misión.
17. Cada `PASOS` tiene su `GUIA_PASOS` con `hacer` y `mirar` sin errores en cada fixture; cada alarma de `ALARMS` tiene
    `AYUDA_ALARMA`; cada interlock, `AYUDA_INTERLOCK`; cada instrumento de `planta.ts` sale en `lecturas`; cada línea,
    en `flujos`; cada `Comando` rechazado devuelve texto.
18. Errores típicos (uno por caso, la revisión lo señala con su lección): carga a chorro, pasarse de carga desde un HT,
    bicarbonato rápido, reposo corto, corte tarde, reposo corto en la bola, bola sin vaciar, destino de descarga equivocado, secado corto, vacío sin escalones, sobreconcentrar, siembra a 58 °C, rampa de 60 min, descarga
    sin agitar, romper vacío sin N₂ (forzando la avería nitrogeno y abriendo XV-204V), datos inventados, firma que falta.
19. Ciclos de inertización encadenados sin pausa cuentan tres (hoy).

Averías:

20. Cada una de las 21 aparece en su fase; con el operador que sigue la guía de averías, la respuesta queda registrada
    y no hay hallazgos críticos; sin aviso, la revisión lo señala (como el 12 y 14 de hoy).
21. Turno real: de dos a cuatro averías, en tramos distintos.
22. Avería aire: todas las XV en su posición de fallo en ≤ 5 s; nada se reabre solo al volver el aire.

Compatibilidad:

23. Una partida v1 terminada guardada en `quimica-app:reactor-r204` da `pl-r204-conforme` con `misionesReactorV1`;
    `misionesGuardadas` no falla con las dos claves presentes ni con una partida corrupta.

---

### 10.5 Fases 1 y 2 del motor: qué hay y qué se decidió (5/12/2026)

**Archivos** (`src/sim/reactor/v2/`): `nucleo.ts` (parámetros, masa y volumen, fases y capas del fondo, gases, alarmas y
eventos), `fisica.ts` (trasvases desde los HT, red de agua, P-205, fondo del R-204 y bola S-206 con P-208, reposo,
neutralización, reacción, camisa, masa y ebullición, gas de cabeza), `control.ts` (cascada con rampa y límite ΔT, rango
partido y cambio de medio, PIC-204 en presión o vacío, WAP/WAH, FQ-205, cronómetros, registros, ciclos de inertización,
pausas de laboratorio y de consigna), `seguridad.ts` (interlocks I-01…I-12, permisivos P-1…P-7, alarmas de v1 y de
3.13), `averias.ts` (aparición y efecto físico de las averías de los tramos A y B; la respuesta y la revisión, fase 5) y
`model.ts` (paso de tiempo, mandos, lecturas y flujos; sigue exportando todo lo de la fase 0). `tipos.ts`: cambio n.º 2,
solo añade (`State.interno`, `Registros.disparos`, `Registros.co2Max`).

**Pruebas** (`npm run check:sim-v2`, también en el CI): un operador automático lleva los tramos A y B usando solo
`mandar` y `step`. Grupos de 10.4 cubiertos: 1–9, 15, 17 (lecturas, flujos, mandos rechazados con su motivo, estados de
ejemplo), 19, 22, interlocks I-01, I-04, I-06, I-08 e I-10, pausas de 4.3 y los errores típicos de estos tramos (carga a
chorro, pasarse de carga, bicarbonato rápido o sin agitar, reposo corto, corte tarde, reposo corto en la bola, bola sin
vaciar, válvula de fondo con agitador). Resultados del lote bien hecho: O₂ 4,18 / 0,83 / 0,17 %; carga de 2610 kg en
unos 18 min de caudal (192 L/min al principio con HV-211 al 100 %, 99 L/min con el tubo buzo sin cubrir, 164 L/min al
final), WAP-211 a 2561 kg, WQ-211 final 2610 kg; calentar a 70 °C en 72 min; adición entre 71,0 y 73,7 °C; reflujo a
115,5 °C; IPC 0 % de B y 0,16 % de impureza; enfriar a 55 °C con glicol en 84 min; bicarbonato en 23 min con 0,21 bar g
como máximo y 173 mol de CO₂; pH 8,2; 998 kg a T-207 en la decantación 1 (0,6 kg de AX-22, unos 34 mS/cm); 636 kg desde
la bola S-206 (0,2 kg de AX-22); 9,5 kg de HX en la orgánica al final. Rendimiento: unos 30–50 µs por paso de 1 s (el
objetivo era ≤ 150 µs); los tramos A y B (10,5 h de planta) se simulan en 1,6 s.

**Decisiones y diferencias con lo escrito arriba** (el código manda; revisar al hacer la hoja y la revisión, fase 5):

1. *Presión en la carga por gravedad*. Con la fórmula de 3.2 completa, el reactor a 0,05 bar g y el HT a 0,03 restan
   0,23 m de columna: con HV-211 al 100 % pasan unos 192 L/min, no 204 (sigue dentro de 190–215).
2. *Bicarbonato con HV-213 al 100 %*. El CO₂ presuriza el reactor y, por la misma fórmula de 3.2, la columna del HT deja
   de empujar: la carga se frena sola hacia 0,45 bar g (pasa de la especificación de 0,30, pero no llega a PAH). PAH,
   espuma y, en su caso, I-03 salen con el otro error: echar el bicarbonato sin agitar y arrancar después el agitador
   (el CO₂ acumulado sale de golpe). La prueba 8 comprueba las dos cosas así.
3. *Decantar antes de tiempo*. Mientras se descarga (unos 7 min en el reactor, 12 min en la bola), la fase sigue
   decantando, así que el error cuesta menos de lo que decía 10.4: a los 10 min de reposo quedan unos 30 L de acuosa
   (no más de 50), y con 5 min de reposo en la bola se pierde poco más producto que con 20. La revisión (fase 5) lo
   señalará por el reposo registrado en `registros.decantaciones`, que ya se guarda.
4. *Agua en la orgánica tras los lavados*. El modelo deja solo la disuelta (0,05 % del tolueno, unos 1,5 kg); 3.7 cuenta
   con unos 25 kg «disuelta y en gotas finas». Para el secado azeotrópico (fase 3) hay que añadir las gotas finas que no
   decantan (VE) o subir la solubilidad; queda pendiente para la fase 3.
5. *La adición termina a 597 kg* (como v1) y FQ-205 corta a 599,5 kg (600 − 0,5 de anticipo): dura 59,7 min. La hoja de
   la fase 5 tiene que aceptar ese redondeo frente a «≥ 60 min».
6. *Densidades*. AX-21 y HA van a 0,87 kg/L (no 1,1) para que 2610 kg de solución ocupen 3000 L, como en v1 y en
   `reactor-a-fondo`. *Raoult*: como en v1, solo B, AX-22 e impureza (250 g/mol) bajan la fracción de tolueno; así la masa
   hierve a 115,5 °C a reflujo y la concentración del 3.7 sale con x ≈ 0,85.
7. *Reparto del HX*: en equilibrio en cada momento (no «la mitad si se agita menos de 5 min»); con la hoja da lo mismo.
8. *Venteo*: el gas que sale por PV-204V o XV-204V pasa por el condensador; con agua, el vapor de tolueno que arrastra es
   el de unos 25 °C (VE). Sin agua en el condensador, el de la masa.
9. *Válvulas al empezar*: además de XV-CC, quedan abiertas del lote anterior las manuales de aislamiento HV-205 y de fondo
   HV-204F y HV-206F (VE; la hoja de previas las nombrará en la fase 5). Cambiar PIC-204 de presión a vacío exige poner a
   la vez la consigna en su unidad (si no, se rechaza: evita confundir 0,05 bar g con 0,05 mbar abs).
10. *Valores de ejemplo nuevos* (marcados «VE» en el código): sangrado de N₂ del PIC-204 en vacío 0,2 mol/s y banda de
    ±10 mbar; cuello TI-204V sin ebullición a 20 + 0,3 × (Tm − 20); cp del agua 4180 y de las sales 1000 J/(kg·K);
    conductividad de la capa intermedia 0,6 y de la banda 0,5 de la acuosa clara; banda dispersa con tanta orgánica
    como acuosa; S-204 rebosa a 150 L (fase 3 lo afina); condensado a 30 °C; calor latente del vapor de la TCU 2086 kJ/kg
    (solo para el caudal que se muestra); caudales mostrados de agua de torre y glicol de la TCU (25 y 20 m³/h al 100 %).
11. *Averías*: ya aparecen y actúan las de los tramos A y B (las 13 de v1, htValvula, htN2, emulsion, conductimetro y
    aire). receptor deja 600 L en D-204 desde el principio; receptor, bombaCamisa, vacioBomba y nitrogeno se disparan en
    la fase 3. La respuesta del operador, las pistas y su revisión son de la fase 5.

### 10.6 Fases 3 y 4 del motor: qué hay y qué se decidió (5/12/2026)

`fisica.ts` añade la bola de cabeza S-204 (agua al fondo, rebose del tolueno a 160 L, el agua al rebose con 60 L, purga
MAN o AUTO a T-207), el destilado a D-204, el vapor con agua (0,20 × w/(w + 5)) y el calor latente de la mezcla, la
ebullición de golpe al bajar el vacío y la espuma con arrastre de producto, la cristalización (solubilidad, siembra,
crecimiento, disolución, nucleación espontánea, costra), la descarga con P-207 a C-215 o FN-210 (cristales que
sedimentan y se compactan sin agitar, aclarado que los arrastra) y las aguas madres a T-208. `control.ts` lleva los
registros de la cristalización y los cronómetros de maduración, mantenimiento y limpieza. `tipos.ts`: cambios n.º 3
(campos internos y registros) y n.º 4 (para la pantalla: `observaciones` de las mirillas, `prio` y `velocidadMin` en
las pausas, semántica de la rampa sin signo).

Resultados del lote bien hecho (`npm run check:sim-v2`): unos 23 kg de agua al empezar el secado; TI-204V empieza en
85,7 °C y pasa de 109 °C a los 87 min de ebullición; 23 kg purgados de S-204 sin rebose; concentración en 124 min con la
masa entre 64,6 y 67,7 °C, sin espuma, 903 L a D-204 y 2196 L en el reactor; KF 0,00 %; siembra a 51,8 °C; rampa de
184 min a ≤ 19 °C/h, camisa-masa ≤ 14,9 °C; descarga en 25 min, 0,05 kg en el fondo; torta de 564 kg (94 %); 36,5 kg de
AX-22 en las aguas madres; balance de materia del lote dentro del 2 %; emisiones 6,6 kg; lote completo 25,3 h.

Decisiones y diferencias (VE nuevos marcados en el código):

1. *Agua en la orgánica*: la orgánica retiene sin decantar 0,01 kg de agua en gotas finas por kg de tolueno (VE) además
   de la disuelta: unos 24 kg tras los lavados (los «unos 25 kg» de 3.7). Por eso a T-207 van unos 975 kg en la
   decantación 1 (la hoja da 950–1040, no 980–1060). El condensado de S-204 y D-204 no tiene gotas.
2. *Secado*: tarda unos 87 min de ebullición, no 45–50: mientras sale la última agua, la masa tiene que calentarse de
   unos 88 a 112 °C (unos 100 MJ). LAH-204I (40 L) no salta en un lote bien hecho (solo hay unos 23 kg): se purga al
   acabar el secado. El rebose solo llega con agua de más (decantaciones malas) y sin purgar.
3. *Concentración*: D-204 recoge unos 900 L, no 1090: la bola S-204 se queda unos 140 L de tolueno y el reactor empieza
   con unos 3100 L. La hoja da 800–1000 L. Lo que E-204 no condensa al bajar la presión lo condensa la trampa E-204V
   (glicol, unos −5 °C) y escurre a D-204 (VE).
4. *Espuma*: a partir de 5 °C por encima de la ebullición (VE; el documento decía 6, que quedaba justo en el límite al
   bajar de 400 a 200 mbar de golpe).
5. *Cristalizar en la concentración*: con los números de 3.10 la masa (unos 68 °C a 1600 L) queda por encima de la
   saturación (unos 65 °C); se cuenta que la superficie que se evapora y la pared por encima del nivel van 5 °C más
   frías (VE), y así concentrar a 1600 L cristaliza sobre la pared.
6. *Sobresaturación*: al sembrar a 52 °C ya es del 22 % (saturación a unos 56 °C); la de la rampa, que es la que pide
   ≤ 15 %, se mide desde que empieza la rampa (k de crecimiento 0,015, VE).
7. *Limpieza*: 300 L no llegan al volumen mínimo de agitación (500 L): se calienta sin agitar y tarda unos 2 h (el
   documento estimaba 75 min). El lote completo dura unas 25 h (el documento, 20–21 h).
8. *C-215 y FN-210* están los dos listos al empezar: elegir el que no dice la hoja es posible y es un hallazgo.

### 10.7 Fase 5 del motor: qué hay y qué se decidió (5/12/2026)

Archivos nuevos en `src/sim/reactor/v2/`: `hoja.ts` (21 pasos con sus instrucciones, los datos de 6.1 con su
especificación, dónde se leen, valor real y momento; `anotar`, `revisar` con los hallazgos de 6.3, incluidos pasarse de
carga desde un HT y el destino de descarga equivocado), `guia.ts` (las 13 averías de v1 reutilizadas y las 8 nuevas),
`averias.ts` (`evaluarRespuestas` para las 21), `ayudas.ts` (`AYUDA_ALARMA_V2` para cada alarma de `planta.ts` y
`AYUDA_INTERLOCK_V2` para I-01…I-12), `pasos.ts` (`GUIA_PASOS` de los 21 pasos y `pasoActual`), `operador.ts` (operador
automático que lleva el lote solo con `mandar` y `step`, anota y firma), `tramos.ts` (`puntoDePartida` de los tramos B–E
generados con ese operador y guardados en memoria; `sortearTurno` del turno real), `misiones.ts` (`misionesReactorV2`:
mismos ids, solo si el lote empezó en el tramo A) y `guardado.ts` (`quimica-app:reactor-r204:v2`). Fuera de v2, un
cambio que solo añade en `src/sim/misiones.ts`: `misionesGuardadas` lee también la partida v2.

Pruebas (`check:sim-v2`, unos 70 s): el lote completo del operador automático sale **conforme, sin ningún hallazgo**, y
cumple `pl-r204-conforme`; un lote empezado en el tramo B no la cumple; los cuatro puntos de partida se generan; la guía,
las ayudas y la guía de averías cubren todos los pasos, alarmas, interlocks y averías; 15 errores típicos los señala la
revisión con su lección; cada una de las 20 averías (la del aire, en la 22) aparece en su fase y, llevada como dice la
guía, queda respondida y sin hallazgos críticos; sin aviso, la revisión lo señala; el turno real da 2–4 averías en tramos
distintos; la misión se lee de la partida v2 guardada y no falla con partidas corruptas.

Decisiones:

1. *Adición de 59,7 min*: la adición termina cuando FQ-205 corta (599 kg reales, 599,5 en el totalizador): dura 59,9 min.
   La hoja dice «≥ 60 min (el totalizador corta 0,5 kg antes: 59,9 min cuenta como 60)» y la revisión, como v1, señala
   menos de 59,5 min.
2. *Hallazgo camisa-masa*: es el del vitrificado (más de 50 °C, como v1); el de 15 °C de la cristalización es el de la
   costra. Además, con la cascada en servicio la TCU no da más calor (ni frío) con la camisa ya en el límite de diferencia
   (protección del vitrificado), para que el lazo esclavo no se pase del límite al calentar volúmenes pequeños.
3. *Rango de la hoja* coherente con el lote bien hecho: fase acuosa del lavado 1 950–1040 kg; destilado 800–1000 L.
4. *Falta de nitrógeno*: aparece al final de la concentración (N2L antes de romper el vacío), para que se pueda responder
   como dice la guía (mantener el vacío y avisar); romper el vacío abriendo el venteo deja aire con la masa caliente.
5. *Copia congelada de v1* (9.2): no se ha hecho, porque la pantalla de hoy sigue usando el motor v1 en su sitio y las
   partidas v1 terminadas siguen contando sin cambios. `guia.ts` y `ayudas.ts` de v2 importan los textos de
   `src/sim/reactor/guia.ts` y `ayudas.ts`: si la v1 se mueve a `v1/`, hay que cambiar esas dos rutas.
6. *Pendiente para la pantalla y la fase 6*: añadir las dos partidas a `KEY_LABELS` de `src/lib/backup.ts`, guardar
   solo si cambia algo y reducir el historial al guardar; generar el tramo E tarda unos 4 s (conviene un aviso de
   «preparando el tramo»).

## 11. Dudas para decidir con Victor (y riesgos)

Las dudas 1, 2, 3 y 5 ya están contestadas: ver el apartado 12, que manda y ya está aplicado en los apartados 0–10.

Preguntas sobre **cómo se hace en general** en una planta como la suya, sin datos, documentos ni nombres de su empresa
(CLAUDE.md, confidencialidad):

1. **«Bolas de decantación»**: ¿son los recipientes de vidrio bajo el condensador donde se separa el agua del destilado
   (aquí S-204), o recipientes de vidrio donde se recoge la fase inferior al decantar desde el reactor? El diseño
   pone la bola en la cabeza y la fase acuosa va por la mirilla de línea a T-207. Si en su planta es lo otro, se añade
   una bola D-206 en la línea de fondo (poco trabajo: un recipiente más con su mirilla).
2. **Camisa**: ¿unidad monofluido (un fluido térmico y el sistema decide calentar o enfriar) o vapor, agua y salmuera
   directos con purga al cambiar? El diseño elige monofluido (3.4); la otra opción queda como fase 7.
3. **Cargas desde HT**: ¿abre el operador una válvula manual en campo y otra desde el DCS, y el DCS cierra solo por peso,
   o el operador cierra a mano mirando la báscula? ¿Los HT están sobre básculas o llevan nivel?
4. **Corte de fases**: ¿a mano mirando la mirilla, o el sistema corta solo por conductividad u otro detector?
5. **Destino de la suspensión**: ¿filtro Nutsche o centrífuga? Su planta tiene las dos (CLAUDE.md). Cambiar FN-210 por una
   centrífuga solo cambia el sumidero.
6. **Aguas madres**: ¿se recogen en un tanque propio tras el filtro o la centrífuga, como aquí (T-208)?
7. **Acciones de campo con tiempo** (1 min por acción en modo realista): ¿le ayuda o le molesta?
8. **Duración**: un lote de 20 h de planta. ¿Lo prefiere entero (unos 50 min reales) o por tramos?

Riesgos:

- **Carga de trabajo**: es casi un simulador nuevo (unas 3–4 veces el motor de hoy). Por eso las fases cierran cada
  una un tramo jugable; si hay que parar, el tramo A ya sustituye al simulador de hoy con la carga por gravedad y la
  camisa visible.
- **Complejidad para un principiante**: 5 HT, 20 válvulas y 21 pasos. Mitigación: la guía, las áreas en móvil, el modo
  «Aprendizaje», los tramos y el «corte automático» opcional en el modo guiado.
- **Exactitud**: muchas cifras nuevas son VE (Cv, alturas, tiempos de reposo, conductividades, solubilidad, calor de
  cristalización, UA del glicol). Están marcadas aquí y deben ir marcadas en `docs/simulador-reactor.md`. Las que
  enlazan con lecciones (tiempos de calentamiento, 150 kJ/kg, 12 kg/min, azeótropo a 84,4 °C, 272 mbar del tolueno a
  70 °C, 500 kg/h a 50 kW, fórmulas de reparto y de ciclos) se comprueban en check:sim.
- **Rendimiento en el navegador**: más física por paso. Presupuesto: ≤ 0,15 ms por paso (prueba 15).
- **Lecciones**: el ejemplo de planta de `destilacion-a-fondo` cambia de números (9.4); revisar su tabla de fuentes.
- **Partidas v1**: se pierden como partida jugable (no se pueden continuar), aunque cuentan para misiones.

## 12. Decisiones de Victor (5/12/2026) — mandan sobre lo anterior

1. **Bolas de decantación en los dos sitios.** En su planta las bolas pueden ir conectadas al fondo del reactor o
   directamente desde el condensador. Se mantiene S-204 en la cabeza (bajo E-204, secado azeotrópico con retorno del
   tolueno) y se añade una **bola de fondo** (p. ej. S-206, vidrio, con mirilla y válvula de fondo): la fase inferior,
   o la mezcla, se puede llevar del reactor a la bola, reposar allí y separar fases en la bola (fase inferior a T-207;
   la superior vuelve al reactor o va a donde diga la hoja). La hoja usa la bola de fondo en al menos un lavado, para
   practicar las dos formas de decantar (en el reactor y en la bola).
2. **Camisa monofluido con unidad de termorregulación (TCU)**, como en 3.4. La opción de servicios directos con purga
   (fase 7) se descarta.
3. **La carga desde los HT la corta el operador a mano.** No hay cierre automático por preselección: el operador mira
   la báscula del HT (o el nivel) y cierra la válvula al llegar. Se puede dejar una **alarma de aviso** configurable
   («faltan 50 kg», «alcanzado») que no actúa sobre la válvula. Pasarse de carga es posible y es un hallazgo en la
   revisión (con lo que haría Calidad). Las bombas dosificadoras con totalizador (adición de B) pueden mantener su
   preselección, porque es así en un sistema de control; la decisión 3 se refiere a las cargas por gravedad desde HT.
   Los enclavamientos de seguridad (nivel alto del reactor, rebose) sí actúan solos.
4. **Descarga de la suspensión a centrífuga o a filtro**, según el producto: el operador elige el destino al empezar la
   descarga (la hoja del lote dice cuál; la del lote por defecto, centrífuga C-2xx). Las aguas madres llegan a T-208
   desde cualquiera de los dos. Los dos caminos tienen su permisivo, su caudal y su hallazgo si se elige el equivocado.

**Dónde quedan aplicadas** (5/12/2026): la 1 en 2.1 (S-206, P-208), 2.2, 2.3, 3.8 bis, 5 (paso 13), 6.1 (decantacion2) y
6.3; la 2 en 3.4 (fase 7 descartada); la 3 en 0, 2.2, 2.3, 3.2 («Cantidad objetivo y aviso»), 3.12, 3.13 (WAP, WAH),
3.14, 4.3, 5 (pasos 3, 10, 12, 19 y 20), 6.1, 6.2, 6.3, 7 (htValvula) y 10.4; la 4 en 1.2, 2.1 (C-215), 2.3 (XV-210C,
XV-210F), 3.9, 3.12 (P-6), 5 (paso 19), 6.1 (destino) y 6.3. La centrífuga se llama C-215 (código inventado). En el
código: `src/sim/reactor/v2/tipos.ts` y `planta.ts`.

## 13. Decisiones de Victor (5/12/2026, tarde) — un solo simulador de principio a fin

Victor, al ver la app: «lo que quiero no es que lo distingas si no que el simulador sea completo desde principio a fin,
no por secciones». Respuestas a las preguntas de ese día:

1. **Un único simulador de lote.** El R-204 v2 deja de terminar en la descarga de la suspensión: el lote sigue hasta el
   producto seco envasado. Sustituye al «Lote completo» FX-101 (`src/sim/engine.ts`) y al Nutsche FD-401
   (`src/sim/nutsche.ts`), que dejan de ser modos del simulador. `/simulador` es el R-204; la auditoría de hojas sigue
   como ejercicio aparte (no es un simulador de lote).
2. **Filtro-secador.** El equipo de aislamiento y secado es el filtro-secador agitado FN-210 (tipo Nutsche, con camisa,
   agitador de palas que sube y baja, placa filtrante, vacío y N₂): filtrar la suspensión, lavar la torta con tolueno
   frío de HT-214, escurrir y soplar con N₂, secar a vacío con la camisa caliente y el agitador, IPC de pérdida por
   secado (LOD), enfriar la torta (≤ 30 °C, como el Nutsche actual) y descargar el producto seco por la válvula lateral
   a bidones o big-bag con báscula, etiquetas y muestra para control de calidad. La centrífuga C-215 se mantiene como
   alternativa que dice la hoja (decisión 12.4): centrifuga y lava en cargas sucesivas de la cesta, y la torta húmeda
   se pasa al FN-210 solo para secarla.
3. **Sin tramos.** El lote siempre empieza por el principio y llega al final; se guarda y se sigue otro día. Los puntos
   de partida (`tramos.ts`) solo quedan para las pruebas y los arranques internos, no en la pantalla.
4. Todo lo que la planta hace sola lo hace sola (caudales, filtración que avanza con la torta, secado que avanza con la
   temperatura y el vacío, LOD que baja con el tiempo) y con tiempos reales de planta, con la aceleración de siempre.

## 14. Aislamiento y secado: filtro-secador FN-210 y centrífuga C-215

Desarrollo de la decisión 13.2 (5/12/2026, motor en `src/sim/reactor/v2/aislamiento.ts`). Todo es ficticio y las cifras
marcadas «VE» son valores de ejemplo elegidos para que el modelo cuadre con las lecciones `filtros-a-fondo`,
`secado-a-fondo` y `centrifuga-a-fondo` (nivel 12); no son datos de ningún fabricante ni de ninguna planta. En planta
manda el SOP vigente.

### 14.1 Dos caminos de la hoja

- **FN-210 directo** (por defecto desde este cambio; `newState` pone `destinoHoja: "FN-210"`): la suspensión entera y
  el aclarado entran en el filtro-secador, que filtra, lava, sopla, seca, enfría y descarga.
- **C-215 y secado en FN-210** (si la hoja del lote dice centrífuga): la suspensión se centrifuga en cargas sucesivas
  de la cesta (cargar, escurrir, lavar, escurrir, rasquetear) y cada torta húmeda cae por la tolva (XV-215D) al FN-210,
  que solo la seca, la enfría y la descarga.

Los dos caminos terminan igual: producto seco en bidones de 50 kg con su etiqueta y la muestra para Calidad. Después
viene la limpieza del R-204 y el cierre de la hoja (el cierre es siempre el último paso).

### 14.2 Filtro-secador FN-210

**Equipo e instrumentos.** FN-210 (4000 L, placa filtrante, camisa, agitador de palas M-210 que gira a 8 rpm y sube y
baja a 1 %/s), TCU-210 (TIC-210, 5–90 °C, la camisa sigue la consigna con 10 min de constante), PCV-210 (N₂ a
1,0 bar g), PSV-210 (2,0 bar g), condensador E-210 con glicol, bomba de vacío seca P-211 (30 mbar abs con el equipo
estanco), receptor de condensado D-210 (500 L). Lecturas: AI-210 (O₂), PI-210 y PI-210.abs, TI-210 (sonda A, en la
placa) y TI-210B (sonda B, en el eje), TI-210J, TIC-210, ZI-210 (altura de las palas), SI-210, II-210 (intensidad de
M-210), FI-210S (filtrado), LI-210F (líquido sobre la torta), WI-210F (torta), LI-210C (condensado en D-210).

**Válvulas (todas XV de fallo cerrado).** XV-210N (N₂), XV-210V (venteo al lavador), XV-210P (vacío por E-210),
XV-210S (filtrado a T-208), XV-210D (descarga lateral al envase), XV-214F (tolueno frío de HT-214 a la bola de lavado),
XV-210B (relleno de HT-214 desde T-210 con P-210). La entrada de suspensión sigue siendo XV-210F.

**Física (cada segundo, sin que el operador haga nada más que abrir, arrancar y poner consignas).**

- *Gas.* La presión va hacia 1,0 bar g con N₂ (τ 20 s), hacia la atmosférica con el venteo y hacia 30 mbar abs con
  P-211 (τ 120 s). El N₂ que entra diluye el oxígeno en la proporción de presiones (como `inertizacion-a-fondo`): dos
  ciclos de 1000 a 190 mbar abs dejan el O₂ por debajo del 1 %. Cada bajada de 200 mbar y subida a 950 mbar abs
  queda en `registros.ciclosFN`.
- *Torta.* El cristal es la torta; el líquido se reparte entre el retenido en los poros (`fn.retenido`, hasta 0,40 kg
  por kg de cristal, VE) y el libre que queda encima.
- *Filtración.* Darcy simplificada: Q = 2 L/s · ΔP / (1 + m_torta/200 kg) (VE), con ΔP = presión de N₂ más 0,1 bar de
  columna de líquido; solo con XV-210S abierta. Con unos 2400 L y 1 bar g tarda unos 50 min, más despacio a medida que
  crece la torta. Termina cuando el líquido llega a la torta (LI-210F ≤ 10 L).
- *Lavado por desplazamiento.* Cada kg de lavado que atraviesa la torta empuja 0,9 kg de aguas madres retenidas (VE);
  con la torta agrietada solo 0,3 (`filtros-a-fondo`: el lavado se va por las grietas). La torta se agrieta si el gas
  la atraviesa descubierta más de 2 min antes de terminar los dos lavados (VE).
- *Soplado.* Con la torta descubierta y N₂ empujando, el retenido baja hacia 0,12 kg/kg con una constante de 900 s a
  1 bar (VE): tras 30 min la torta queda con un 12–14 % de LOD.
- *Secado.* Calor de la camisa Q = U·A·(Tj − T), A = 6 m², U = 15 W/(m²·K) sin agitar y 35 con las palas dentro
  girando (VE). A vacío el tolueno hierve a unos 20 °C (Antoine, el mismo `tEbullicion` del reactor). Por debajo de la
  humedad crítica (0,20 kg/kg, VE: la torta soplada ya está debajo) la evaporación es la fracción
  f = (X − Xeq)/(Xc − Xeq) de la máxima y el producto se calienta hacia Tj − f·(Tj − Tb): el periodo decreciente de
  `secado-a-fondo`. Lo evaporado va a D-210 por E-210; sin vacío, a 50 °C el tolueno no hierve y la torta no seca. Si
  se agita la torta aún pastosa (LOD > 15 %, VE) se forman bolas y el periodo decreciente va al 60 % (VE).
- *LOD.* Pérdida por secado en base húmeda de la torta: volátiles retenidos / (cristal + retenido). El operador solo la
  conoce por la muestra (resultado a los 20 min, VE); las tendencias guardan la del modelo (`Hist.lodfn`).
- *Descarga.* Con XV-210D abierta, M-210 en marcha y las palas por debajo del 50 %, salen hasta 0,1 kg/s (VE) al
  envase de la báscula; queda un talón de unos 4 kg sobre la tela. Sin envase, o con el envase lleno, cae al suelo
  (`registros.derramado`).

### 14.3 Centrífuga C-215

M-215 con variador (0–1200 rpm, 10 rpm/s); rasqueta; tubo de lavado desde HT-214 (XV-214C); tolva con XV-215D al FN-210.
Escurrido Q = 4,2 L/s · (rpm/1000)² / (1 + m_torta/300 kg) (VE): a 800 rpm escurre más deprisa que lo que manda P-207
(100 L/min) al principio de la carga y más despacio al final, así que el líquido de la cesta (LI-215, LAH-215 a 300 L)
se controla parando y arrancando P-207. La torta escurrida a 1000 rpm retiene 0,10 kg/kg (VE). La rasqueta solo baja
con la cesta a ≤ 100 rpm y XV-215D abierta, corta la torta en 2 min y deja 3 kg de talón (VE). Cada carga queda en
`registros.cargasC215`. Con el FN-210 el lote de ejemplo da 4 cargas de unos 150 kg de torta húmeda y una pequeña con
el aclarado.

### 14.4 Envasado

Báscula WI-210E bajo XV-210D, que se verifica con una pesa patrón de 20 kg antes de empezar (19,9–20,1 kg). Bidones de
50 kg netos (WAH-210E avisa a 50 kg; no cierra nada) o big-bag. Al cerrar cada envase queda su etiqueta con el peso que
marca la báscula y el peso real (`envasado.cerrados`). Muestra para Calidad del primer bidón (`muestrasSecado`,
`que: "qc"`). Nota de exactitud: la LOD no distingue disolventes; para un disolvente de clase 2 de ICH Q3C como el
tolueno, en planta el disolvente residual se mide por cromatografía de gases (`secado-a-fondo`). El simulador solo
modela la LOD.

### 14.5 Enclavamientos, permisivos y alarmas

| Id | Qué hace |
|---|---|
| I-13 | FN-210 a 1,5 bar g o más: cierra XV-210N y XV-210F |
| I-14 | II-210 ≥ 130 % durante 3 s: dispara M-210 (rearme manual) |
| I-08 | Ahora también cierra XV-210S si T-208 llega al 95 % |
| I-05 | XV-214F no abre con más de un 2 % de O₂ en el FN-210 |
| P-8 | XV-210P no abre con XV-210N o XV-210V abiertas (ni al revés); P-211 no arranca con XV-210N abierta |
| P-9 | XV-210D solo a presión atmosférica (± 50 mbar), con M-210 en marcha y un envase en la báscula |
| P-10 | XV-215D solo con el FN-210 listo para recibir; la rasqueta solo a ≤ 100 rpm y con XV-215D abierta |

El FN-210 está «listo para recibir» (permisivo P-6 de XV-210F) con las palas arriba (≥ 90 %), XV-210D y XV-210P
cerradas, O₂ < 2 % y sin presión (≤ 0,2 bar g). Alarmas nuevas: PAH-210 (> 1,3 bar g), PVH-210 (> 100 mbar abs 15 min
con P-211), TAH-210 (producto > 55 °C), TDA-210 (sondas A y B separadas más de 3 °C), OAH-210 (O₂ > 2 % con tolueno
dentro), IAH-210 (sobreintensidad de M-210), WAH-210E (bidón a 50 kg) y SAH-215 (filtrado turbio en C-215).

### 14.6 Averías nuevas

| Id | Cuándo | Qué se ve | Respuesta que cuenta |
|---|---|---|---|
| `telaRota` | 2.ª carga de C-215 | SG-215 turbio, SAH-215; el 5 % del cristal que entra va a T-208 (VE) | avisar y parar P-207; la tela se cambia con la cesta vacía y parada (20 min desde el aviso) |
| `vacioSecado` | a los 5 min de secado | PI-210 se queda en unos 400 mbar abs; PVH-210; el O₂ sube 0,004 %/s (VE) y salta OAH-210 antes que PVH-210 | avisar y romper el vacío con N₂ (no subir la camisa) |
| `agitadorSecador` | secando, palas abajo, LOD < 10 % | II-210 150 %, IAH-210, I-14 | avisar y subir las palas antes de rearmar |
| `sondaTorta` | al enfriar, producto < 50 °C | TI-210 marca casi la camisa; TDA-210 | avisar y fiarse de TI-210B |
| `bascula` | al empezar el enfriado (antes de verificar) | la pesa de 20 kg marca 19,2 kg (−4 %, VE) | avisar y no cerrar ningún envase hasta que la ajusten |

`telaRota` y `sondaTorta` no las repara mantenimiento a los 20 min (como `receptor`); la tela se cambia con la cesta
vacía y parada. Las cinco tienen su guía con dos pistas (`guia.ts`) y entran en el «turno real» como sexto grupo
(`AVERIAS_POR_TRAMO`); `sortearTurno(rnd, destino)` quita `telaRota` si la hoja dice FN-210.

### 14.7 Hoja y revisión de Calidad

Pasos nuevos (la hoja pasa de 21 a 29): 19 `preparacionFN`, 20 `descarga`, 21 `filtracion`, 22 `lavadoTorta`,
23 `soplado`, 24 `secadoFN`, 25 `lod`, 26 `enfriadoFN`, 27 `envasado`, 28 `limpieza`, 29 `cierre`. Los datos que solo
valen para un camino llevan `aplica` en `Campo` y la revisión no los pide en el otro. Hallazgos nuevos (con su lección):

- **Críticos:** suspensión en el FN-210 con O₂ > 2 %; aire con disolvente en el FN-210; producto descargado sin secar
  a vacío, sin LOD o con LOD > 0,5 %; producto por encima de 55 °C.
- **Mayores:** torta sin lavar o con un solo lavado (o cargas de C-215 sin lavar); torta agrietada; descarga con el
  producto a más de 30 °C; vacío del secado > 100 mbar abs; FN-210 a más de 1,3 bar g; cristal en T-208 por la tela
  rota; báscula sin verificar o verificada fuera de tolerancia; envases fuera de 50,0 ± 0,5 kg; falta la muestra para
  Calidad; producto derramado.
- **Menores:** sin los 30 min de soplado; lavado a más de 10 °C; agitar la torta pastosa; carga de C-215 con más de
  300 L.

El rendimiento se calcula con el cristal envasado, el del FN-210 y el de C-215. El balance de materia suma D-210 y lo
envasado.

### 14.8 Tiempos del lote completo y pruebas

Con el operador automático (`operador.ts`, solo `mandar` y `step`), el lote completo dura unas **41 h de planta** por
los dos caminos (dentro de los 35–45 h previstos):

| Tramo | Duración aproximada |
|---|---|
| Reactor hasta la descarga | unas 24 h |
| Filtración con N₂ | unos 50 min |
| Dos lavados | unos 25 min |
| Soplado | 30 min |
| Secado a vacío | unas 9 h |
| LOD | 20 min |
| Enfriado a ≤ 30 °C | unas 2,5 h |
| Envasado de unos 560 kg en 12 bidones | unas 1,6 h |
| Limpieza del R-204 | unas 2 h |

`npm run check:sim-v2` comprueba:

- los dos caminos sin ningún hallazgo, con el balance de toda la planta dentro del ± 0,2 %;
- LOD ≤ 0,5 %, descarga a ≤ 30 °C y el tolueno de la torta en D-210;
- cada avería nueva con lo que se ve;
- los errores típicos: no lavar, soplar antes de lavar, secar sin vacío, camisa a 80 °C y descargar caliente;
- los permisivos P-8, P-9 y P-10.

### 14.9 Compatibilidad

El estado gana `fn`, `cf`, `envasado`, `muestrasSecado`, el recipiente D-210 y registros nuevos (cambio n.º 5 de
`tipos.ts`, todo aditivo). La clave sigue siendo `quimica-app:reactor-r204:v2`. `esPartidaV2` rechaza las partidas
guardadas antes de este cambio (sin `fn`) y `hayPartidaAntigua()` permite avisar de que hay que empezar un lote nuevo.
Las misiones `pl-r204-*` y las del lote (`loteTerminado` en `src/sim/misiones.ts`) cuentan solo con el producto
envasado; `pl-nutsche` se cumple al secar y descargar en el FN-210.
