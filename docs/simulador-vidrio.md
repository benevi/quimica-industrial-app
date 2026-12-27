# Simulador de la planta de vidrio (R-501): modelo y origen de cada número

Especificación y decisiones: `docs/plan/reactor-vidrio.md` (manda el código si no coinciden; las diferencias están en el
apartado «Cambios respecto al plan» de este documento). Fuentes leídas, afirmación por afirmación:
`docs/fuentes/simulador-vidrio.fuentes.md` (equipos, camisa, vidrio), `docs/fuentes/simulador-aspirina.fuentes.md` (química
del lote de AAS, desde el 7/12/2026) y `docs/fuentes/simulador-paracetamol.fuentes.md` (lote de paracetamol, desde el
8/12/2026).

Código del motor (fase 1, sin pantalla): `src/sim/vidrio/`.

| Archivo | Qué contiene |
|---|---|
| `parametros.ts` | Parámetros, tabla de vapor, gráfica de choque térmico, Antoine, Arrhenius y solubilidad |
| `tipos.ts`, `nucleo.ts`, `materia.ts` | Estado, recipientes, masa por componentes, volumen, calor y Raoult |
| `gas.ts` | Gases de cabeza, N₂, vacío y venteos |
| `camisa.ts` | Camisa de servicios directos: vapor, agua, drenaje y soplado |
| `proceso.ts` | Trasvases, reacción, ebullición, condensador, destilación y cristalización |
| `aislamiento.ts` | FN-551, C-552, secado y envasado |
| `seguridad.ts` | Enclavamientos, permisivos, alarmas y choque térmico |
| `averias.ts` | Las 16 averías |
| `productos.ts` | Los dos lotes (AAS y paracetamol): claves de la masa, cantidades, límites y pasos |
| `hoja.ts`, `pasos.ts` | Hoja de 18 pasos (16 en el paracetamol), revisión de calidad y textos de guía |
| `motor.ts` | Paso de 1 s, acciones del operador, lecturas y alarmas |
| `operador.ts` | Operador automático (lote bueno por los dos caminos) y errores clásicos |
| `nota.ts` | Nota de la revisión final por áreas, lo que se hizo bien y tiempos frente al lote de referencia |
| `practicas.ts` | Prácticas cortas: el turno anterior lleva el lote hasta un paso y la práctica acaba al firmar otro |
| `guardado.ts` | Partida en `quimica-app:planta-vidrio:v2` (la v1, del producto ficticio, ya no se lee) |
| `index.ts` | API pública documentada |

Pruebas: `npm run check:sim-vidrio` (`scripts/check-sim-vidrio.mjs`).

Desde el 7/12/2026 el lote es de **ácido acetilsalicílico** (AAS, la aspirina), con decisión de Victor
(`docs/plan/simulador-aspirina.md`): ácido salicílico y anhídrido acético en ácido acético. La química y las sustancias
son reales, con datos públicos; las cantidades, los límites de la «SOP», los tiempos y los equipos (R-501, HV-511, HV-512,
D-524, FN-551, C-552, T-541…) son **ficticios**. La pantalla de inicio lo dice: «Proceso didáctico inspirado en la síntesis
publicada del ácido acetilsalicílico. No es un procedimiento de fabricación». El modelo es didáctico: sirve para practicar
causa y efecto con números coherentes, no para diseñar procesos. En planta manda el procedimiento vigente (SOP).

- **VE** = valor de ejemplo elegido para que todo cuadre.
- **Leído** = dato de fabricante o tabla oficial, con su fila en el archivo de fuentes.
- **Recalculado** = cuenta hecha con datos leídos.

## El lote (18 pasos, unas 22 a 24 h de planta)

Tiempos de un lote bien hecho con el operador automático (`check:sim-vidrio`, camino FN-551; entre paréntesis, el
camino por la centrífuga C-552 cuando cambia).

| # | Paso | Tiempo |
|---|---|---|
| 1 | Comprobaciones previas | 1 min |
| 2 | Inertización (3 ciclos de vacío y N₂) | 32 min |
| 3 | Carga de 650 L de ácido acético glacial por vacío desde PPV (contenedor de 1000 L con jaula; IBC en otras plantas) | 38 min |
| 4 | Carga de 220 kg de ácido salicílico (11 sacos de 20 kg) por la boca con barrido de N₂ | 42 min |
| 5 | Agitar y calentar a 60 °C con vapor por escalones, hasta disolver el ácido salicílico | 1,1 h |
| 6 | Preparar HV-511 (195 kg de anhídrido acético, unos 180 L) | 7 min |
| 7 | Adición dosificada (≥ 60 min, masa a 60–65 °C con agua de torre) | 1,4 h |
| 8 | Postreacción: 1 h a 78 °C o más | 1,3 h |
| 9 | IPC (ácido salicílico ≤ 0,5 %) | 31 min |
| 10 | Destilación a vacío de 300 L de ácido acético (unos 150 mbar, 65–70 °C) y enfriar a 55 °C | 57 min |
| 11 | Preparar HV-512 (190 L de agua) | 7 min |
| 12 | Primera agua (destruye el anhídrido que sobra) y siembra | 37 min |
| 13 | Cristalización: resto del agua, rampa a 30 °C y 1 h de mantenimiento | 4,1 h |
| 14 | Preparar el aislamiento | 5 min |
| 15 | Descarga y aclarado | 36 min (1,2 h) |
| 16 | Lavado y secado | 8,4 h (5,9 h) |
| 17 | Envasado | 30 min |
| 18 | Limpieza y cierre (reflujo de 800 L de ácido acético) | 2,5 h |

Resultados del lote bueno:

- **FN-551:** 24,2 h; 267,4 kg en 6 bidones; rendimiento 93,2 %; LOD 0,23 %; ácido salicílico libre 0,018 %; balance de
  materia 0,000 %.
- **C-552:** 22,2 h; 261,2 kg; rendimiento 91,0 %; LOD 0,22 %; ácido salicílico libre 0,011 %; balance de materia 0,000 %.

En el FN-551 el líquido que moja la torta sigue reaccionando mientras se lava y se seca (la misma `quimicaEn` que en el
reactor): por eso secar a más temperatura de la cuenta sube el ácido salicílico libre (a 90 °C sale en torno al 0,05 % y
la revisión lo marca como hallazgo mayor).

El rendimiento teórico (`TEORICO`, 287,0 kg) sale del reactivo limitante, el ácido salicílico:

- 220 kg / 138,12 g/mol = 1593 mol (masas molares recalculadas con los pesos atómicos de la IUPAC);
- el anhídrido acético va en exceso: 195 kg / 102,09 g/mol = 1910 mol, 1,2 equivalentes (VE, como el exceso de alrededor
  del 20 % de una patente vista solo en el buscador, posiblemente US3373187A);
- AAS = 1593 mol × 180,16 g/mol = 287,0 kg.

Se juega con aceleración (×1 a ×300) y con pausas en los momentos que hay que mirar (`tomarPausa`).

## El lote de paracetamol (16 pasos, unas 20 a 22 h de planta)

Desde el 8/12/2026 (petición de Victor) se puede elegir al empezar un segundo lote: **paracetamol**, por acetilación del
4-aminofenol con anhídrido acético en agua (propuesta en `docs/plan/simulador-paracetamol.md`, fuentes en
`docs/fuentes/simulador-paracetamol.fuentes.md`). La pantalla de inicio dice: «Proceso didáctico inspirado en la síntesis
publicada del paracetamol. No es un procedimiento de fabricación». La empresa de Victor no fabrica paracetamol ni
4-aminofenol.

Cómo está hecho en el código:

- `productos.ts` describe los dos lotes (`PRODUCTOS`): materia prima, líquido de carga, limpieza, temperaturas de la
  adición y la postreacción, TAH y TAHH, IPC, límite de impureza, rendimiento mínimo y la lista de pasos. `claves(s)` dice
  qué componente de la masa es cada papel (`mpS`, `mp`, `pr`, `prS`, `liq`); el motor, la hoja y la pantalla usan siempre
  esas claves, nunca `aasS` a pelo.
- La masa tiene cuatro componentes nuevos: `aminofenolS`, `aminofenol`, `pcm` y `pcmS`. El estado guarda `producto`. Una
  partida guardada antes (sin `producto` ni esos componentes) se lee como lote de AAS (`migrar` en `guardado.ts`).
- Los pasos conservan sus ids: `cargaAcetico` es la carga de líquido (agua purificada en el paracetamol). `pasosDe(s)` da
  los 16 pasos del paracetamol, sin `destilacion` ni `antidisolvente`; `camposLote(s)` y `camposDe(paso, s)`, sus casillas.
- `averiasDe(producto)` quita la de SG-523 empañado, que solo sale destilando (quedan 11); `cuandoAveria` renumera el paso.
- Los errores clásicos que no tienen sentido sin ácido acético o sin antidisolvente llevan `productos: ["aas"]`.

| # | Paso | Tiempo (FN-551; entre paréntesis, C-552) |
|---|---|---|
| 1 | Comprobaciones previas | 1 min |
| 2 | Inertización | 32 min |
| 3 | Carga de 800 L de agua purificada por HV-503 (de la red: sin PPV ni pinza de tierra) | 40 min |
| 4 | Carga de 200 kg de 4-aminofenol (8 sacos de 25 kg) con barrido de N₂ y EPI contra el polvo (H341) | 36 min |
| 5 | Agitar y calentar a 50 °C: el 4-aminofenol queda en suspensión, no hace falta disolverlo | 21 min |
| 6 | Preparar HV-511 (206 kg de anhídrido acético, unos 190 L) | 7 min |
| 7 | Adición a 180 L/h con la camisa de agua a 55 °C, masa a 55–60 °C; el paracetamol cristaliza mientras se forma | 1,3 h |
| 8 | Mantenimiento de 1 h a 55 °C o más | 1,1 h |
| 9 | IPC (4-aminofenol ≤ 0,5 %) | 31 min |
| 10 | Preparar HV-512 (agua de lavado y aclarado) | 7 min |
| 11 | Cristalización: rampa a 30 °C y 1 h de mantenimiento | 4,5 h |
| 12 | Preparar el aislamiento | 5 min |
| 13 | Descarga y aclarado (100 L de agua) | 34 min (1,2 h) |
| 14 | Lavado y secado | 8,4 h (5,9 h) |
| 15 | Envasado | 30 min |
| 16 | Limpieza y cierre (reflujo de 800 L de agua purificada, unos 100 °C) | 2,4 h |

Química (detalle y estado de cada número en el archivo de fuentes):

- Acetilación con `kReaccionPcm` (50 s⁻¹ a 55 °C, Ea 50 kJ/mol, VE): reacciona primero el 4-aminofenol disuelto y luego el
  sólido, mucho más deprisa de lo que el agua hidroliza el anhídrido. Calor de reacción 72 kJ/mol (ley de Hess con NIST
  y un dato de buscador; valor intermedio VE).
- Solubilidad del paracetamol en agua `solubilidadPcm`: pasa por 14 g/L a 20 °C (ICSC 1330, leído) y 17,39 g/kg a 30 °C
  (buscador); por encima de 30 °C es extrapolación (VE). Del 4-aminofenol, unos 15 g/L a 20 °C (buscador).
- Nucleación espontánea: cuando la sobresaturación pasa de la turbidez, el paracetamol cae hasta la saturación y el motor
  avisa «Empieza a cristalizar el paracetamol: la masa se vuelve blanca». No hay siembra ni finos.
- El 4-aminofenol se oxida con el aire: con más de 1 kg sin reaccionar, la masa por encima de 40 °C y oxígeno por encima
  del límite en la cabeza más de 60 s, la revisión de calidad da un hallazgo mayor (producto coloreado).
- Límites de la «SOP» ficticia: IPC ≤ 0,5 % de 4-aminofenol; producto seco ≤ 50 ppm de 4-aminofenol libre (como la
  impureza K de la Ph. Eur. 0049, vista en el buscador; si se pasa, hallazgo crítico); rendimiento ≥ 85 %.

Resultados del lote bueno con el operador automático (`check:sim-vidrio`, apartado 10):

- **FN-551:** 21,8 h; 256,0 kg; rendimiento 92,4 %; LOD 0,25 %; 0 ppm de 4-aminofenol; balance de materia 0,00 %.
- **C-552:** 20,0 h; 258,3 kg; rendimiento 93,2 %; LOD 0,24 %.

El rendimiento teórico es 200 kg / 109,128 g/mol × 151,165 g/mol = 277,0 kg (`teorico(s)`).

## Qué calcula, segundo a segundo

`paso()` hace, en este orden:

1. válvulas y agitador;
2. reguladoras (PI);
3. gases;
4. trasvases;
5. camisa;
6. química;
7. energía;
8. aislamiento;
9. ambiente;
10. choque térmico;
11. estática;
12. seguridad;
13. averías;
14. registros.

Todo es determinista y el estado es JSON puro. Coste medido: unos 70–110 µs por paso de 1 s, así que ×300 cuesta unos
22–26 ms por segundo real; un lote entero con el operador automático tarda unos 6,5 s. Las medidas se tomaron con `jiti`,
que añade su propia sobrecarga: con el código compilado debería ir algo más rápido.

### Reactor y masa

Los datos del reactor son de un 3V Tech CE 6300 (de dos piezas, con la tapa embridada con abrazaderas, como en las
fotos de referencia de Victor; hasta el 7/12/2026 era un BE 6300, de una pieza), leídos:

- 7590 L de recipiente;
- camisa de 695 L y 16,6 m²;
- 2000 mm de diámetro y 8100 kg;
- turbina de 1100 mm;
- 107 rpm y 11 kW;
- diseño de la camisa de −1 a +6 bar.

Los repartos del modelo son VE:

- 750 L de fondo abombado con 4 m² de camisa;
- carga mínima de 600 L para cubrir la turbina, con la regla de no arrancar sin volumen de DDPS (leído); por eso se
  cargan 650 L de ácido acético: con los sacos, el lote pasa de 600 L antes de calentar;
- el tubo buzo de la carga de ácido acético queda cubierto a partir de 200 L;
- 2,0 MJ/K de acero que se calienta con la masa: la mitad de 8100 kg × 0,5 kJ/(kg·K), con el peso leído y el reparto VE.

La masa se guarda por componentes: ácido acético, agua, ácido salicílico sólido y disuelto, anhídrido acético y AAS
disuelto y cristal. No hay catalizador: la cinética es VE y ya da la velocidad que hace falta.

| Componente | Densidad (kg/L) | cp (kJ/(kg·K)) | Origen |
|---|---|---|---|
| Ácido acético | 1,049 | 2,05 | cp: 123,1 J/(mol·K) a 25 °C (NIST, Martin y Andon, 1982, leído) / 60,05 g/mol; densidad: fichas de proveedor (buscador) |
| Anhídrido acético | 1,082 | 1,65 | cp: 168,2 J/(mol·K) a 30 °C (NIST, Phillip, 1939, leído) / 102,09 g/mol; densidad: fichas (buscador) |
| Agua | 1,0 | 4,18 | NIST (leído) |
| Ácido salicílico y AAS sólidos | 1,44 y 1,4 | — | VE con el orden de magnitud de las fichas |
| Resto | — | — | VE |

### Gases de cabeza

- P = n·R·T/V_gas + p_vapor, con Raoult ideal y Antoine.
  - Ácido acético: Antoine de NIST (McDonald, Shrader et al., 1959), log₁₀(P/bar) = 4,68206 − 1642,54/(T/K − 39,764),
    válido de 17 a 118 °C (leído). Da 117,9 °C a 1013 mbar, 64,9 °C a 150 mbar y 77,5 °C a 250 mbar.
  - El anhídrido acético se trata como no volátil (hierve a unos 139 °C; NIST da 412 ± 5 K, leído): solo hierven el
    ácido acético y el agua.
  - Agua: Antoine de `destilacion-a-fondo`.
- El gas de cabeza incluye el condensador y las líneas, 400 L (VE).
- Moles de N₂ y O₂ por recipiente.
- Inertización:
  - C = C₀·(P_baja/P_alta)ⁿ sale sola del modelo.
  - Bomba de anillo líquido P-531: 250 m³/h y 50 mbar abs (VE); con la avería, 300 mbar.
  - N₂ de red a 3 bar g (VE del plan).
- Boca abierta con barrido: el O₂ tiende al 4 % con τ = 300 s (VE). La SOP ficticia admite 8 % con la boca abierta y
  exige < 2 % al cerrar (plan).
- Alarmas de presión:
  - PAH-501 a 0,3 bar g y PAHH-501 a 0,5 bar g (VE);
  - esferas: PAH a 0,4 bar g y válvula de seguridad a 0,5 bar g (VE; ver «Lo que no se pudo verificar»).

### Camisa de servicios directos

La camisa lleva vapor, agua, aire o N₂, o condensado.

**Vapor.**

- La temperatura de la camisa es la de saturación a la presión que deja PCV-501, con la tabla de NIST de 0 a 6 bar g
  (leída).
- Calor latente: 2133 kJ/kg, el de 3 bar g, usado en todo el rango (recalculado con NIST).
- Q = U·A_mojada·(T_sat − T_masa), con U = 400 W/(m²·K) (DDPS, leído).
- Red de vapor a 5,5 bar g y consigna máxima de PCV-501 de 5 bar g (VE).
- Presiones de la camisa:
  - PAH-501J a 3,5 bar g, porque la SOP ficticia limita a 3 bar g (VE);
  - PSV a 6 bar g (diseño leído).
- La camisa llega a la presión de la reductora con τ = 5 s (VE). Así, abrir el bypass de golpe dispara el choque térmico.
- Purgador: 0,3 kg/s (VE). Con la avería, el condensado se acumula y la camisa calienta mal.

**Agua de torre.**

- Nudo bien mezclado: M·cp·dT/dt = F·cp·(T_torre − T) − Q.
- U = 350 W/(m²·K) (VE; Pfaudler da 416 con agua, pero en un reactor de 55 m³).
- 25 m³/h por TV-501 abierta, a 25 °C, y a 33 °C con la avería (VE).
- PI de TV-501 con Ti = 1200 s (VE).

**Sin agitar** U × 0,3; U nominal a partir de 40 rpm (VE).

**Cambio de servicio.** Hay que cerrar, drenar (5 L/s) y soplar con N₂ los 40 L que quedan (2 L/s).

- La camisa se llena sin abrir el venteo hasta 600 L (VE; DDPS: abrir el venteo antes de llenar).
- Si entra agua con el acero por encima de 105 °C o con vapor dentro, hay golpe de ariete: alarma y hallazgo (VE).

### Choque térmico

Tablas de la gráfica «Maximum Allowable Thermal Shock – 3009 Glass» de De Dietrich (leídas en °C, hasta 200 °C):

- lado A: lo que puede entrar en la camisa según la temperatura de la pared;
- lado B: lo que se puede cargar en el reactor según la temperatura de la camisa.

El simulador interpola las dos y aplica un margen de la SOP ficticia de 30 K (VE):

- dentro del margen: preaviso;
- fuera de la gráfica: disparo, incidente y vidrio pendiente de inspección, que es un hallazgo crítico.

La pared sigue a la masa con τ = 600 s con el reactor vacío (VE).

Por qué el escalón de 1 bar g funciona y el de golpe no: con la pared a 15 °C (la nave, reactor vacío) la gráfica admite unos 160 °C
(interpolado entre 145 a 0 °C y 165 a 20 °C), y la SOP ficticia, unos 130 °C.

- 1 bar g son 120,4 °C: entra.
- 3 bar g son 143,7 °C: preaviso.
- Con el bypass, la red a 5,5 bar g son 162 °C: disparo con el reactor vacío. El vapor toca toda la pared aunque no
  haya nada dentro, así que la comprobación se hace siempre que haya vapor en la camisa.
- El ácido acético llega del almacén a 20 °C (`tPPV`, VE: el glacial se congela a unos 17 °C y se guarda templado). Con
  él cargado la pared sube a unos 19 °C y la gráfica admite unos 164 °C: el bypass ya no pasa de la gráfica, pero sí de
  la SOP (preaviso y hallazgo mayor por vapor a más de 3 bar g). Por eso el error clásico del bypass se prueba con el
  reactor vacío.

### Cómo se leen las presiones (desde el 8/12/2026)

En la pantalla, la guía, la hoja y los textos, las presiones del reactor (PI-501), del colector de vacío (PI-531) y
del FN-551 (PI-551) se leen como en un manovacuómetro de planta: relativas a la atmósfera, en bar g, con el vacío en
negativo (petición de Victor: «no se puede ver en bar abs sino como se vería en un manómetro»). El motor sigue
calculando en bar absolutos y resta la atmósfera (`pAtm`, 1,01325 bar) al mostrar. Equivalencias que se usan:

| Absoluta | En el manovacuómetro |
|---|---|
| 1013 mbar (la atmósfera) | 0,00 bar g |
| 300 mbar | −0,71 bar g |
| 250 mbar | −0,76 bar g |
| 200 mbar | −0,81 bar g (en los textos, «unos −0,8») |
| 150 mbar | −0,86 bar g |
| 100 mbar | −0,91 bar g (la hoja pide ≤ −0,90 en la inertización) |
| 50 mbar | −0,96 bar g |

Las casillas de la hoja: peor fondo de vacío de la inertización ≤ −0,90 bar g y vacío más bajo de la destilación
≤ −0,75 bar g. Lo que sigue en este documento se escribe en presión absoluta, que es como se calcula.

### Reacción y dosificación

Tres reacciones, cada una con Arrhenius (`quimicaEn` en `proceso.ts`):

1. **Acetilación**: ácido salicílico + anhídrido acético da AAS + ácido acético (C₇H₆O₃ + C₄H₆O₃ → C₉H₈O₄ + C₂H₄O₂).
   - Velocidad r = k·n_anhídrido·x, con x la fracción de ácido salicílico que queda por reaccionar y un factor por la
     agitación. k = 1/600 s⁻¹ a 62 °C y Ea = 88 kJ/mol (VE): a 80 °C va 5 veces más deprisa, y la postreacción termina en
     una hora.
   - Calor: 31,2 kJ/mol, recalculado con la ley de Hess con dos datos de NIST leídos: hidrólisis del anhídrido acético,
     −58,4 ± 0,4 kJ/mol a 30 °C (Conn, Kistiakowsky et al., 1942), e hidrólisis del AAS sólido, −27,2 ± 0,3 kJ/mol
     (Nelander, 1964). Es una estimación con los estados de esos dos datos, no una medida en el medio del lote.
   - 1593 mol × 31,2 kJ son unos 50 MJ. Con 3,7 a 4,0 MJ/K de masa más acero (al empezar y al acabar la adición), la subida adiabática es de 12 a 14 K. NIST da para el ácido acético un cp medio algo mayor entre 22 y 96 °C (139,7 J/(mol·K), Swietoslawski): con él la subida sería algo menor, así que el modelo se queda del lado seguro.
2. **Hidrólisis del anhídrido acético** con el agua: anhídrido + agua da 2 de ácido acético, con 58,4 kJ/mol (NIST,
   leído). k = 0,5 s⁻¹ a 60 °C por unidad de fracción de agua del disolvente (VE: un par de minutos) y Ea = 57,8 kJ/mol
   (valor publicado visto solo en el buscador). En el lote bueno, las unas 314 mol que sobran (32 kg; 317 por estequiometría) se destruyen con la
   primera agua y la masa sube de unos 55 a unos 59 °C.
3. **Hidrólisis del AAS** a ácido salicílico y ácido acético, proporcional a la fracción de agua: vida media de 153 h en
   agua a 22,5 °C (estudio visto en el buscador) y Ea = 70 kJ/mol (VE). Es lenta a 30 °C, pero con agua y calor sube el
   ácido salicílico libre del producto.

El ácido salicílico disuelto que no reacciona precipita con el AAS cuando pasa de su solubilidad (un 60 % de la del AAS en
la misma mezcla, VE).

**Alarmas de temperatura** (VE):

- En la fase de reacción (mientras se dosifica o mientras el potencial adiabático de lo acumulado pasa de 3 K): TAH-501 a
  67 °C y TAHH-501 a 71 °C, que corta FV-511 y el vapor.
- Fuera de ella: TAH 122 °C y TAHH 128 °C, por encima del reflujo de limpieza (unos 118 °C).
- El rearme solo se permite por debajo de 67 °C.
- Lote bueno: la masa va de 59,8 a 63,5 °C durante la adición.
- Error de libro: dosificar todo con la masa a 40 °C (en frío el anhídrido se acumula) y calentar después con vapor; al
  arrancar la reacción, la masa pasa de 71 °C y salta el TAHH.

### Ebullición, condensador y destilación

- El calor por encima del punto de ebullición evapora disolvente.
- Con el venteo abierto se hierve a la presión atmosférica: el vapor barre el N₂ por el condensador.
- Calor latente del ácido acético: 395 kJ/kg, recalculado con 23,7 kJ/mol a 391 K (NIST, Majer y Svoboda, 1985, leído).
  NIST da también valores aparentes de unos 40 kJ/mol entre 300 y 360 K: el vapor del ácido acético tiene dímeros y el
  modelo no los trata (Raoult ideal). Del agua, 2256 kJ/kg (Engineering ToolBox).
- Condensador: 25 m² (VE del plan) con U = 400 W/(m²·K) (DDPS, leído) y 20 m³/h de agua (VE).
- En la escena 3D (7/12/2026, petición de Victor) el condensador es un haz tubular horizontal de vidrio: carcasa de
  0,56 m de diámetro y 3 m de largo (3,5 m con los cabezales), inclinado unos 3° hacia la salida de condensado. Los
  vapores entran por arriba en el extremo alto y condensan por fuera de los tubos, dentro de la carcasa de vidrio; el agua
  de torre va por dentro de los tubos y entra y sale por los cabezales (en contracorriente). De Dietrich QVF ofrece las
  dos disposiciones según el modelo (producto en la carcasa o en los tubos); no se ha leído la ficha de un modelo concreto.
  Las medidas son VE: 25 m² son unos 165 tubos de 16 mm de diámetro y 3 m de largo.
- El PPV de ácido acético y el palé de sacos esperan en el suelo, en la zona de materias primas, aparte de la planta. El
  ácido acético sube por una manguera y una tubería fija unos 5 m hasta la boca del reactor (`zAcetico`); los sacos se
  suben a la plataforma de carga junto a la boca.
  - TAH-521 salta a 45 °C (VE). Sin agua, el vapor sale por el venteo y se pierde.
- Tubos de vidrio SG-522 y SG-523: «nada» por debajo de 1 L/h, «gotas», y «chorro» desde 300 L/h (VE).
- **Destilación a vacío** (paso 10). Con la boca cerrada, el venteo HV-532 cerrado, HV-531 abierta y P-531 en marcha, la
  cabeza va hacia p = p_última de la bomba + 0,1 bar / apertura de HV-531 (VE: pérdida de carga de la línea y del
  condensador), con τ = 120 s. Con la bomba buena (50 mbar) y HV-531 abierta, unos 150 mbar: la masa hierve a unos
  65–70 °C. A vacío, lo que hierve está limitado por lo que puede condensar E-521: el vapor que no condensa iría a la bomba.
  - Con la avería de la bomba (300 mbar de última presión, unos 400 mbar en la cabeza) la masa hervería a unos 90 °C y la hoja lo recoge: la casilla pide ≤ −0,75 bar g (unos 263 mbar absolutos) y
    ≤ 75 °C pasados los primeros 10 min.
  - Fin: 120 s sin destilado después de 250 L. Especificación de la hoja: 290–310 L (VE); en el lote bueno, 295 L y el
    reactor queda en unos 685 L.
- **Reflujo de limpieza** (paso 18): 800 L de ácido acético a reflujo total, a unos 118 °C, con el vapor por escalones (1, 2
  y 3 bar g).

### Cristalización

- Solubilidad del AAS en kg por kg de disolvente (ácido acético más agua), con w la fracción de agua:
  S = exp((1 − w′)·ln S_acético + w′·ln S_agua), con w′ = w^0,6 (VE).
  - En agua: S_agua = 0,003·e^((T − 25)/9,97), ajustada a los dos puntos de la ficha de Sigma-Aldrich (3 g/L a 25 °C y
    10 g/L a 37 °C; vistos en el buscador).
  - En ácido acético: S_acético = 0,33·e^((T − 25)/40). **VE**: no se ha encontrado el dato; se eligió para que el AAS
    siga disuelto al final de la destilación y la nube salga con unos 25 L de agua y un rendimiento de alrededor del 90 %.
- Primera turbidez con sobresaturación relativa de 0,03 (lote bueno: a unos 27 L de agua y 59 °C).
- Nucleación espontánea a 0,2 sin cristales y secundaria (finos) a 0,35 con cristales.
- Crecimiento con k = 0,2; disolución de cristales con k = 0,01 s⁻¹.
- Semilla de 1,5 kg de AAS, sembrada entre 55 y 62 °C.
- No hay calor de cristalización: ver «Lo que no se pudo verificar».

### Aislamiento, secado y envasado (VE; métodos del motor v2)

**Filtración en FN-551 (Darcy).**

- 2 L/s por bar con la tela limpia.
- El caudal se reduce a la mitad con 200 kg de torta.
- Con cristal fino, × 0,35.

**Torta.**

- Retiene 0,45 kg/kg saturada y 0,15 kg/kg tras soplar (τ = 900 s).
- Un lavado igual al retenido desplaza el 90 % de las aguas madres.

**Centrífuga C-552.**

- Cargas de 180 kg de cristal.
- Escurre 4 L/s a 800 rpm, que bajan a la mitad con 150 kg.
- Queda en 0,1 kg/kg a 1000 rpm.
- Rasqueta 120 s.

**Secado.**

- Periodo decreciente con humedad crítica 0,08 kg/kg y de equilibrio 0,001 kg/kg.
- Camisa del FN-551: 10 m², U = 50 W/(m²·K) agitando y 15 W/(m²·K) quieto.
- Producto ≤ 55 °C (SOP ficticia): caliente y húmedo, el AAS se hidroliza.
- LOD ≤ 0,5 % (VE del plan); el laboratorio tarda 20 min.

**IPC.** Ácido salicílico ≤ 0,5 % de (ácido salicílico + AAS) en moles, como el área de un HPLC (VE); el laboratorio
tarda 30 min, o 2 h con la avería. Lote bueno: 0,012 %.

**Producto.** Ácido salicílico libre ≤ 0,15 % (SOP ficticia, VE): el límite de la impureza C en la monografía vigente de
la Ph. Eur. (0309) no se ha leído, y las ediciones vistas en el buscador no coinciden. Si se pasa, es un hallazgo crítico.

**Envasado.** Bidones de 50 kg netos, 5 min por bidón.

## Enclavamientos, alarmas y averías

**Enclavamientos** (`ENCLAVAMIENTOS`, cada uno explica por qué):

- vapor sin agitación o con menos de 600 L;
- agitador con menos de 600 L;
- dosificación sin agitación: FV-511 se cierra mientras el detector de giro SI-501 no ve el agitador girando (más de
  5 rpm), y SAL-501 salta si el agitador está parado con la reacción en marcha (dosificando o con más de 3 K de
  subida adiabática por reaccionar). Desde el 26/12/2026; antes, parar el agitador a mano en la adición no daba ninguna
  alarma y se acumulaban unos 95 kg de anhídrido en 30 min. Parar el agitador en la adición es un hallazgo mayor;
- boca de carga con vacío o presión (|p − p_atm| > 0,02 bar);
- fondo con vapor en la camisa;
- disparo por temperatura en la reacción;
- disparo por choque térmico.

**Averías** (`AVERIAS`, 16, cada una en su momento del proceso; 15 en el lote de paracetamol, que no destila; la de la
tela solo sale con el FN-551 de destino y la de la centrífuga, con la C-552). Al aparecer, la pantalla solo da el síntoma (no el
nombre): el operador tiene que encontrar la causa; el nombre sale en la revisión final.

- falta de vapor;
- purgador atascado;
- agua de torre caliente;
- bomba de vacío que no llega;
- presión baja de N₂;
- sonda congelada;
- agitador parado;
- FV-511 pegada;
- SG-523 empañado;
- poro en el vitrificado;
- corte de corriente;
- laboratorio que tarda;
- válvula de fondo taponada (desde el 27/12/2026, como las tres siguientes): en la descarga, con HV-506 abierta no sale
  nada. Hay que cerrar HV-506 y avisar; mantenimiento solo la desatasca con la válvula cerrada (30 min, VE). Golpear la
  válvula o meter una varilla por el fondo de un reactor vitrificado rompe el vidrio: el simulador no lo deja hacer;
- tela del FN-551 colmatada: el caudal de filtrado cae al 8 % (`fTelaColmatada`, VE) hasta que mantenimiento la limpia
  a contracorriente (40 min, VE). Subir el FN-551 por encima de 1,5 bar g (`PMAX_FILTRAR_FN`, SOP ficticia) para
  forzarla no cuenta como respuesta;
- la centrífuga vibra (torta mal repartida en la cesta) en la segunda carga: hay que bajarla a 300 rpm o menos en 5 min
  y no volver a subirla hasta que la revisen (15 min, VE);
- entra aire en el FN-551 en el secado: aire por la junta de la tapa con `kFugaFN` = 1,5 mol/(s·bar) (VE), que deja
  el equipo en unos −0,6 bar g. A esa presión el agua hierve por encima de la temperatura de la camisa: deja de
  evaporarse, el producto se calienta como si estuviera seco y el oxígeno (AI-551) sube. Hay que avisar y no subir la
  camisa por encima de 60 °C para compensar; la temperatura que sube no dice que el producto esté seco, lo dice la LOD.

## Revisión final con nota (desde el 27/12/2026)

`nota.ts` reparte los hallazgos de `revisar` en cuatro áreas: seguridad, calidad del producto, hoja (ALCOA+) y averías
(esta solo si hubo alguna). Cada área parte de 10 y resta 5 por hallazgo crítico, 2 por mayor y 0,5 por menor (criterio
didáctico, VE); la nota es la media; con un hallazgo crítico no pasa de 4 y con uno mayor, de 8. La revisión dice también lo que se hizo
bien, qué lecciones repasar y los minutos de cada paso frente al lote de referencia (`REFERENCIA`: el operador
automático sin averías; `check:sim-vidrio` comprueba que esos números siguen cuadrando con el motor).

## Prácticas cortas (desde el 27/12/2026)

`practicas.ts`: el turno anterior (el operador automático) hace los pasos de antes y deja la hoja firmada; la práctica
empieza en su paso con la hora de planta parada y acaba al firmar su último paso, con la misma revisión y nota. Las
misiones de planta no cuentan en las prácticas. Las incidencias y el cierre de la hoja son del paso de limpieza: en una
práctica que no llega a él no se piden.

## Cambios respecto al plan

Respecto a `docs/plan/simulador-aspirina.md` (lote de AAS):

- **650 L de ácido acético** en vez de 600: con 600 L el agitador no arrancaba antes de los sacos (enclavamiento de 600 L).
- **Sin catalizador**: la cinética VE ya da la velocidad que hace falta, y así no se carga un ácido fuerte que no se ha
  verificado.
- **Postreacción a 80 °C sin reflujo** (paso 8): vapor a 0,5 bar g hasta 79 °C, se cierra y la masa aguanta la hora.
- **Destilación a vacío de 300 L** (paso 10) a unos 150 mbar; después, enfriar a 55 °C con agua de torre y vaciar la
  camisa.
- **Primera agua a ≤ 62 °C** (paso 12) con la masa a unos 55 °C, porque el anhídrido que sobra la calienta unos 4 K.
- **Alarmas** TAH 67 °C y TAHH 71 °C en la reacción (el plan decía 70 y 78): la reacción real desprende poco calor y con
  78 °C el error de la dosificación en frío no llegaba a la alarma.
- **Errores de libro nuevos** (`ERRORES` de `operador.ts`): «Adición rápida con la masa a 40 °C y calentar después con
  vapor», «Saltarse la hora a 80 °C y tomar el IPC enseguida» (el IPC sale fuera de especificación) y «Echar la primera agua
  con la masa a 80 °C y dejarla caliente» (sube el ácido salicílico libre). El agua de golpe no se añadió como error: con el modelo, la masa no llega a hervir.

Respecto a `docs/plan/reactor-vidrio.md` (de cuando el producto era ficticio):

**Vapor de red a 5,5 bar g (el plan decía 3–4).** Con 3–4 bar g el «bypass de la reductora» no pasaba de la gráfica del
vidrio y el error clásico no enseñaba nada. 5,5 bar g es un valor normal de red de vapor de una planta (VE). La consigna
de la SOP ficticia sigue siendo ≤ 3 bar g.

**Calentamiento (paso 5).** El calentamiento va así:

1. primero a 1 bar g;
2. se baja a 1 bar g por encima de 50 °C;
3. se cierra a 60 °C y se ventea la camisa (HV-505E).

Así no se pasa de 65 °C con la inercia del acero.

**Después de la destilación (paso 10)** se enfría con agua hasta 55 °C y se vacía la camisa. La primera agua (paso 12) se
añade con la camisa vacía.

**Cristalización (paso 13).**

- La camisa se llena despacio (TV-501 en manual al 3 %) mientras entra el resto del agua.
- Luego TV-501 pasa a automático, a 30 °C, con rampa de 8 °C/h.
- El límite de la hoja sigue en ≤ 10 °C/h, medido en ventanas de 15 min.
- Temperatura final especificada: 25–30,5 °C (VE). Con agua de torre a 25 °C no se llega a 30,0 exactos sin pasarse.

**τ de la camisa de 5 s** se eligió para que el bypass del vapor dispare el choque térmico.

**El tiempo mínimo de adición** solo cuenta mientras corre el anhídrido acético, así que una parada por avería no lo
falsea.

## Lo que no se pudo verificar o se simplificó

- **Presión admisible de las esferas de vidrio.** No se encontró en una fuente leída. PSV a 0,5 bar g y PAH a 0,4 bar g
  son de la SOP ficticia (VE).
- **Ácido acético ideal.** Raoult ideal entre ácido acético y agua, sin dímeros en el vapor ni la desviación de la mezcla.
  El anhídrido acético no se evapora en el modelo.
- **Calor de acetilación.** Recalculado con la ley de Hess; no se ha encontrado una medida por calorimetría.
- **Solubilidad del AAS en ácido acético y en sus mezclas con agua.** No se ha encontrado: es VE (ver «Cristalización»).
- **Degradación del AAS en ácido acético caliente.** No se ha encontrado a qué temperatura ni en cuánto tiempo; solo se
  modela la hidrólisis con agua.
- **Cinéticas.** Las constantes de la acetilación y de las dos hidrólisis son VE (la vida media en agua y la Ea de la
  hidrólisis del anhídrido, del buscador).
- **Calor de cristalización.** No se modela.
- **Calor latente del vapor.** El de 3 bar g se usa a todas las presiones, aunque en realidad baja algo al subir la
  presión.
- **Filtración y secado.** Son VE, con los métodos del motor v2.
- **U con agua y U sin agitar.** Son VE, con Pfaudler y DDPS solo como orden de magnitud.
- **Densidades.** Constantes a 20 °C, sin dilatación con la temperatura.
