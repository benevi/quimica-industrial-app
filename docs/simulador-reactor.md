# Simulador del reactor R-204 (v2): modelo y origen de cada número

Especificación completa y decisiones: `docs/plan/reactor-v2.md` (manda el código si no coinciden; las diferencias con el
plan están en sus apartados 10.5–10.7). Código del motor: `src/sim/reactor/v2/` (`nucleo.ts` parámetros, masa, fases y
gases; `fisica.ts` trasvases, fondo, reacción, camisa, ebullición, destilación, cristalización y descarga; `control.ts`
lazos, avisos, cronómetros y registros; `seguridad.ts` interlocks, permisivos y alarmas; `averias.ts`; `hoja.ts` hoja y
revisión; `pasos.ts`, `guia.ts` y `ayudas.ts` textos de ayuda; `operador.ts` y `tramos.ts` operador automático y puntos
de partida). Pruebas: `npm run check:sim-v2` (`scripts/check-sim-reactor-v2.mjs`). El simulador anterior (v1:
`src/sim/reactor/model.ts`, `hoja.ts`) se conserva para las partidas guardadas y sus pruebas siguen en `npm run check:sim`.

Proceso, producto (AX-21, B, AX-22, HX, HA), equipos (R-204, HT-211…214, HT-205, S-204, S-206, D-204, T-207…T-210, C-215,
FN-210…) y límites son **ficticios**. El modelo es didáctico: sirve para practicar causa y efecto con números coherentes
con las lecciones, no para diseñar procesos. En planta manda el procedimiento vigente (SOP).

**VE** = valor de ejemplo elegido para que todo cuadre; **v1** = viene del simulador anterior, que ya cuadraba con las
lecciones; *slug* = lección del repo de la que sale el número.

## El lote (29 pasos, unas 41 h de planta)

| Tramo | Pasos | Qué ocurre solo en el motor |
|---|---|---|
| A. Preparación y reacción | previas, inertización, carga por gravedad desde HT-211, agitación, calentamiento, adición de B, reflujo, IPC 1 | Caudal por gravedad, peso del HT y nivel del reactor; avisos WAP/WAH (el operador cierra); FQ-205 para P-205; cascada; reacción con acumulación; ebullición y reflujo |
| B. Lavados | enfriamiento, lavado 1 (bicarbonato), decantación 1 en el reactor, lavado 2 (agua), decantación 2 en la bola de fondo S-206 | CO₂ y presión; reparto del HX; reposo con banda dispersa y capa intermedia; salida de fondo capa a capa; conductividad; P-208 |
| C. Destilación | secado azeotrópico con la bola S-204, concentración a vacío a D-204, Karl Fischer | Azeótropo y purga del agua; vacío con escalones; ebullición de golpe y espuma |
| D. Cristalización y descarga | siembra, rampa, mantenimiento, preparación del FN-210 (y de C-215), descarga al FN-210 (o a C-215 por cargas), aclarado | Solubilidad, crecimiento, nucleación, costra; sedimentación sin agitar; inertización del FN-210; escurrido de la cesta y rasqueta al FN-210 |
| E. Aislamiento, secado, envasado y limpieza | filtración con N₂, lavados de la torta, soplado, secado a vacío, LOD, enfriado, envasado; limpieza del R-204 y cierre | Filtración que se frena con la torta (Darcy); lavado por desplazamiento; soplado; secado por periodo decreciente con la camisa y el vacío; descarga lateral a la báscula; calentamiento sin agitación en la limpieza |

Tiempos de un lote bien hecho (operador automático, `check:sim-v2`): carga 18 min de caudal; calentar a 70 °C 72 min;
adición 59,9 min; reflujo 2 h; enfriar a 55 °C con glicol 84 min; bicarbonato 23 min; secado 87 min de ebullición;
concentración 124 min; rampa de cristalización 184 min; descarga 25 min; filtración con N₂ unos 50 min; dos lavados unos 25 min; soplado 30 min;
secado a vacío unas 9 h; enfriado del producto unas 2,5 h; envasado unas 1,6 h; lote completo unas 41 h por los dos caminos
(FN-210 directo o C-215 y secado en FN-210; apartado 14 del plan). Se juega con aceleración (×1 a ×300 y «hasta el próximo evento») y con
pausas automáticas en los eventos (apartado 4.3 del plan; cada pausa dice desde qué velocidad pausa).

## Qué calcula, segundo a segundo

- **Válvulas**: las automáticas (XV) tardan 4 s en abrir o cerrar (VE), con finales de carrera, discrepancia a los 10 s
  (VE) y posición de fallo sin aire; las manuales de campo (HV) cambian al terminar la acción de campo (1 min, VE).
- **Cargas desde los HT por gravedad**: Q = Cv × a_HV × a_XV × √Δh, con Δh = 4,0 m + altura en el HT + (P_HT − P_R)/(ρg)
  (`fluidos-a-fondo`: el caudal baja al vaciarse el depósito). Cv de HT-211 1,45 L/(s·m^½) (VE): unos 192 L/min con el HT
  lleno y HV-211 al 100 %, 164 L/min al final; 99 L/min con HV-211 al 50 % (≤ 120 hasta cubrir el tubo buzo, NTP 225 en
  `fluidos-a-fondo`). La manta de N₂ de los HT (0,03 bar g, VE) los hace respirar; sin ella el gas se expande (Boyle) y la
  carga se para. Si el reactor se presuriza (CO₂), la columna deja de empujar y la carga se frena sola.
- **Masa por componentes** en cada recipiente (tolueno, AX-21, B, AX-22 disuelto y cristal, impureza, HX, HA, agua,
  bicarbonato, sal). Volumen = Σ m/ρ (tolueno y la solución 0,87 kg/L, `densidad-a-fondo`; B, AX-22, HX 1,1, como B en v1).
- **Camisa monofluido con TCU** (`calor-y-frio-a-fondo`, `reactor-y-servicios`): un nudo de camisa con inercia 0,6 MJ/K
  (v1); rango partido vapor 60 kW (v1), agua de torre UA 700 W/K (v1) y glicol UA 2000 W/K (VE); circulación 8 kg/s de un
  fluido de 2 kJ/(kg·K) (VE), con entrada y salida de camisa que difieren Q/16 kW/K; cambio de medio de frío en 3 min (VE);
  sin circulación, U × 0,1 e I-12 corta el vapor. Q = U·A·ΔT con U = 300 W/(m²·K) a 90 rpm (`reactor-a-fondo`), × 0,2 sin
  agitar, × 0,6 con la camisa sucia, × 0,8 con costra, y A la superficie mojada.
- **Cascada** TIC-204 → TIC-204J con antisaturación (v1), rampa de consigna (unidades por hora, sin signo) y límite
  camisa-masa (50 °C del vitrificado; 15 °C en la cristalización). Con la camisa ya en el límite, la TCU no da más calor ni
  más frío.
- **Reacción** AX-21 + B → AX-22 + HX (v1): seudoprimer orden en B, k = 0,1 min⁻¹ a 70 °C, Ea 90 kJ/mol, 250 kJ/kg de B;
  1 kg de B consume 0,4 kg de AX-21 y da 0,4 kg de HX (masas molares 250 y 100 g/mol, VE). Impureza que crece con la
  temperatura (v1).
- **Gas de cabeza** (v1, `gases-a-fondo`): moles de N₂, O₂ y CO₂ más la presión de vapor (Raoult para el tolueno con
  Antoine; el agua con su presión de vapor × w/(w + 5 kg), interpolación didáctica del secado). Vacío con P-206 (180 m³/h,
  hasta 150 mbar abs), N₂ manual y del PIC-204, venteo al lavador, rompevacío, fugas, disco y válvula de seguridad. El
  vapor que sale por el venteo pasa por el condensador (a unos 25 °C, VE) y el de la bomba de vacío por la trampa fría de
  glicol (unos −5 °C, VE).
- **Ebullición y condensado** (v1 y 3.7): el exceso de energía se va en vapor; el condensador (UA 1670 W/K, v1) lo condensa y
  va por la ruta abierta: reflujo (XV-204RF), bola S-204 (XV-204SP) o D-204 (XV-204D); sin ruta, el condensador se
  inunda. Si al bajar el vacío la masa queda por encima de su ebullición, sale vapor de golpe en unos 30 s; con más de
  5 °C (VE) y más de 200 kg/h (VE), espuma con un 2 % de arrastre de masa al destilado (VE).
- **Fases líquidas** (`extraccion-a-fondo`): reposo f(t) = 1 − e^(−t/τ) (τ = 5 min en el reactor, 3 min en la bola,
  25 min con emulsión; VE); capa intermedia de 15 L (80 con emulsión, VE); banda dispersa con tanta orgánica como acuosa
  (VE); la salida de fondo saca primero lo de abajo. HX repartido con K = 0,05 (VE; la fórmula de la lección). La orgánica
  retiene el agua disuelta (0,05 %, VE) y gotas finas que no decantan (0,01 kg por kg de tolueno, VE: unos 24 kg tras los
  lavados, los que se quitan en el secado).
- **Neutralización**: cada mol de bicarbonato que entra neutraliza un mol de HA y da un mol de CO₂ (173 mol en el lote);
  sin agitar, al 5 % (VE), y lo acumulado sale de golpe al agitar.
- **Cristalización** (`cristalizacion-a-fondo`): S(T) = 20 × e^(T/19) g/L de tolueno (VE): satura hacia 56 °C tras la
  concentración; nucleación espontánea 8 °C por debajo de la saturación (VE); crecimiento sobre la semilla
  (k = 0,015 s⁻¹·kg^(−2/3), VE); calor de cristalización 120 kJ/kg (VE); finos si se enfría a más de 30 °C/h; costra si
  la camisa va más de 15 °C por debajo de la masa más de 10 min; al concentrar de más cristaliza sobre la pared (que se
  toma 5 °C más fría que la masa, VE).
- **Descarga** con P-207 a 100 L/min (VE): sin agitar, los cristales se van al fondo en unos 2 min y se compactan (VE); el
  aclarado por la bola de lavado los arrastra. C-215 y FN-210 retienen el sólido y dejan pasar las aguas madres a T-208 a
  200 / (1 + m/600) L/min y 120 / (1 + m/200) L/min (VE, Darcy simplificado de `filtros-a-fondo`).
- **Interlocks** I-01…I-12 y permisivos P-1…P-7 (apartado 3.12 del plan): actúan solos mientras dura la causa y no dejan
  reabrir; al desaparecer la causa nada se reabre solo. Las cargas desde los HT no se cortan solas (decisión de Victor):
  solo avisan (WAP, WAH); FQ-205 sí para la dosificadora.
- **Averías** (21): las 13 de v1 y 8 nuevas (XV-211 que no cierra, regulador de N₂ del HT, emulsión, conductímetro,
  receptor lleno, bomba de la camisa, bomba de vacío, aire de instrumentos), cada una en su fase, con dos pistas, su
  respuesta comprobada (`evaluarRespuestas`) y su guía.

## Coherencia con las lecciones (comprobada en `check:sim-v2`)

| Dato | Lección | Simulador v2 |
|---|---|---|
| Inertización con vacío a 200 mbar abs | `inertizacion-a-fondo`: 4,2 / 0,84 / 0,17 % | 4,18 / 0,83 / 0,17 % |
| Carga | `reactor-a-fondo`: 2610 kg, 3000 L, la mitad del reactor | 2610 kg, 50 % |
| Calentar de 20 a 70 °C | `reactor-a-fondo`: unos 74 min | 72 min |
| Calor neto de la adición | `termoquimica-a-fondo`: 150 kJ/kg | 250 − 2,0 × 50 = 150 kJ/kg |
| Adición máxima con agua de torre | `reactor-a-fondo`: unos 12 kg/min | 11–13,5 kg/min |
| Adición de la hoja | 600 kg en 60 min a 68–75 °C | 71,0–73,7 °C |
| Reflujo | tolueno 110,6 °C a 1 atm (`destilacion-a-fondo`) | la masa a 115,5 °C a 0,05 bar g (producto disuelto) |
| Bicarbonato | `extraccion-a-fondo`: el bicarbonato hace gas; pH de la acuosa 8,1 | 173 mol de CO₂, ≤ 0,30 bar g, pH 8,2 |
| Reparto del HX en dos lavados | `extraccion-a-fondo`, fórmula de la fracción que queda | 17 % y 22 %: 9,5 kg al final |
| Secado azeotrópico | `destilacion-a-fondo`: azeótropo a 84,4 °C; hora y media | TI-204V empieza en 85,7 °C; 87 min de ebullición |
| Concentración a 200 mbar abs | `destilacion-a-fondo`: el tolueno a 70 °C tiene unos 272 mbar; unos 500 kg/h a 50 kW | la masa hierve a 64–68 °C; unos 900 L en 2 h |
| Cristalización | `cristalizacion-a-fondo`: siembra en la zona metaestable, enfriar despacio | siembra a 52 °C; rampa de 184 min; rendimiento 94 % |

## Parámetros y de dónde salen

| Parámetro | Valor | Origen |
|---|---|---|
| R-204: volumen, diámetro, fondo, camisa | 6000 L nominales, 6,5 m³, Ø 1,8 m, 0,47 m³, 1,6 m | v1 (`reactor-a-fondo`) |
| Volumen mínimo de agitación | 500 L | v1 (VE) |
| HT-211: altura de salida, Cv, manta | 4,0 m; 1,45 L/(s·m^½); 0,03 bar g | VE |
| HT-212/213/214: Cv | 1,2 / 1,2 / 0,8 | VE |
| Red de agua purificada | 80 L/min | VE |
| Salida de fondo del R-204 y de S-206 | Cv 1,1 y 0,6; 2,0, 1,0 y 1,5 m de desnivel | VE |
| P-205, P-207, P-208, P-209, P-210 | 1200 kg/h; 100, 100, 150, 150 L/min | v1 / VE |
| TCU: vapor, agua, glicol | 60 kW; 700 W/K; 2000 W/K | v1; v1; VE |
| Fluido de la camisa | 8 kg/s, 2 kJ/(kg·K) | VE |
| U con agitación | 300 W/(m²·K) | `reactor-a-fondo` |
| cp de la solución y de B | 1,7 y 2,0 kJ/(kg·K) | v1 (`reactor-a-fondo`) |
| Calor de vaporización tolueno / agua | 360 / 2256 kJ/kg | libro de texto / `destilacion-a-fondo` |
| Antoine del tolueno y del agua | 6,95464; 1344,8; 219,482 / 8,07131; 1730,63; 233,426 | v1 / `destilacion-a-fondo` |
| Cinética y calor de reacción | 0,1 min⁻¹ a 70 °C, 90 kJ/mol, 250 kJ/kg | v1 |
| Composición de la solución | 288 kg de AX-21, 10,4 kg de HA, 2311,6 kg de tolueno | VE (apartado 1.1 del plan) |
| Masas molares | AX-21 100, B y AX-22 250, HX 100, HA 60 g/mol | VE; B 250 de v1 |
| Condensador | UA 1670 W/K | v1 (`destilacion-a-fondo`) |
| Vacío | 180 m³/h, 150 mbar abs | v1 |
| Venteo | 0,6 mol/s | v1 |
| Presiones de alarma, interlock, disco | 0,5; 1,5; 3,0 bar g | v1 (VE) |
| Fases | τ 5 min (reactor) y 3 min (bola); capa 15 L; K 0,05; gotas finas 0,01 kg/kg | VE |
| S-204 | 160 L hasta el rebose; agua al rebose con 60 L; purga 20 L/min | VE (LAH 40 L y 60 L del plan) |
| Espuma | 5 °C por encima de la ebullición y 200 kg/h; 2 % de arrastre | VE |
| Solubilidad del AX-22 | 20 × e^(T/19) g/L | VE (forma de la curva de `cristalizacion-a-fondo`) |
| Cristalización | metaestable 8 °C; k 0,015; 120 kJ/kg; costra con > 15 °C 10 min | VE |
| FN-210: filtración | 2 L/s por bar; la mitad con 200 kg de torta; 0,1 bar de columna | VE (Darcy simplificada de `filtros-a-fondo`) |
| FN-210: gas | N₂ a 1,0 bar g (τ 20 s); P-211 hasta 30 mbar abs (τ 120 s); PSV 2,0 bar g; I-13 1,5 bar g | VE |
| Torta | retenido saturado 0,40 kg/kg; soplado hacia 0,12 kg/kg (τ 900 s a 1 bar); lavado desplaza 0,9 (0,3 con grietas); grietas con 2 min de gas sin lavar | VE (`filtros-a-fondo`) |
| FN-210: secado | camisa 6 m², U 15 sin agitar y 35 W/(m²·K) agitando; acero 1,25 MJ/K; humedad crítica 0,20 y de equilibrio 0,0005 kg/kg; torta pastosa > 15 % de LOD; bolas 60 % | VE (periodos de `secado-a-fondo`) |
| FN-210: palas y descarga | 8 rpm; 1 %/s; 0,1 kg/s por XV-210D; talón 4 kg | VE |
| LOD del laboratorio | 20 min | VE |
| C-215 | 4,2 L/s a 1000 rpm vacía (∝ rpm²); la mitad con 300 kg; 0,10 kg/kg escurrida; 10 rpm/s; rasqueta 2 min, talón 3 kg; tela rota 5 % | VE (`centrifuga-a-fondo`) |
| Envasado | bidón de 50 kg (60 de capacidad), big-bag 600 kg; pesa patrón 20 kg; báscula descalibrada −4 % | VE |
| HT-214 | se rellena desde T-210 con P-210 (XV-210B); su camisa de glicol lo devuelve a 6 °C con τ 20 min | VE |
| Especificaciones de la hoja | las del apartado 6.1 del plan, con los rangos ajustados al lote bien hecho (10.6–10.7) | VE |

## Revisión del lote

La revisión (`hoja.ts`, `revisar`) compara cada dato anotado con lo que marcaba el sistema (exactitud), mira si se anotó
tarde (más de 30 min), busca datos fuera de la hoja sin explicación y pasos sin firmar, y evalúa el proceso con los
hallazgos del apartado 6.3 del plan: carga a chorro, pasarse o quedarse corto en una carga desde un HT (con lo que haría
Calidad), oxígeno al cargar, adición, reflujo, IPC, bicarbonato rápido, pH, reposos cortos, producto a T-207, bola sin
vaciar, rebose de S-204, secado corto, espuma, sobreconcentración, KF, aire con la masa caliente, siembra, rampa, costra,
mantenimiento, producto en el fondo, destino de descarga distinto del de la hoja, cesta de C-215, aclarado caliente,
rendimiento, balance de materia, interlocks, emisiones, relevo de turno y la respuesta a cada avería. Un lote bien hecho
sale conforme sin ningún hallazgo (prueba 16).

## Lo que el modelo simplifica

- Mezcla perfecta con agitación; sin agitar, la reacción y el U bajan, las fases reposan y los cristales sedimentan, pero
  no hay estratificación espacial más allá de las capas del fondo.
- Las fases decantan con una exponencial; la banda dispersa lleva tanta orgánica como acuosa; el reparto del HX está siempre
  en equilibrio.
- El secado azeotrópico interpola la presión de vapor del agua con w / (w + 5 kg) y la composición del vapor con
  0,20 × w / (w + 5); no hay un equilibrio líquido-vapor riguroso.
- El condensador es un único coeficiente; el condensado sale a 30 °C (VE).
- La torta es un único bloque con dos reservas de líquido (en los poros y libre encima); no hay perfil de humedad ni de
  temperatura dentro de la torta. La LOD del modelo cuenta tolueno y agua; no hay análisis de disolventes residuales por
  cromatografía (en planta, para el tolueno, clase 2 de ICH Q3C, es el análisis que manda).
- Por debajo de la temperatura de ebullición a la presión del equipo no se evapora nada (sin arrastre por el N₂).
- Densidad y cp no cambian con la temperatura.
