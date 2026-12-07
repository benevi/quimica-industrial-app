# Simulador de la planta de vidrio (R-501): modelo y origen de cada número

Especificación y decisiones: `docs/plan/reactor-vidrio.md` (manda el código si no coinciden; las diferencias están en el
apartado «Cambios respecto al plan» de este documento). Fuentes leídas, afirmación por afirmación:
`docs/fuentes/simulador-vidrio.fuentes.md`.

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
| `averias.ts` | Las 12 averías |
| `hoja.ts`, `pasos.ts` | Hoja de 18 pasos, revisión de calidad y textos de guía |
| `motor.ts` | Paso de 1 s, acciones del operador, lecturas y alarmas |
| `operador.ts` | Operador automático (lote bueno por los dos caminos) y errores clásicos |
| `guardado.ts` | Partida en `quimica-app:planta-vidrio:v1` |
| `index.ts` | API pública documentada |

Pruebas: `npm run check:sim-vidrio` (`scripts/check-sim-vidrio.mjs`).

Proceso, producto (AX-31, B-32, AX-33), equipos (R-501, HV-511, HV-512, D-524, FN-551, C-552, T-541…) y límites de la
«SOP» del simulador son **ficticios**. El modelo es didáctico: sirve para practicar causa y efecto con números coherentes,
no para diseñar procesos. En planta manda el procedimiento vigente (SOP).

- **VE** = valor de ejemplo elegido para que todo cuadre.
- **Leído** = dato de fabricante o tabla oficial, con su fila en el archivo de fuentes.
- **Recalculado** = cuenta hecha con datos leídos.

## El lote (18 pasos, unas 26 a 28 h de planta)

Tiempos de un lote bien hecho con el operador automático (`check:sim-vidrio`, camino FN-551; entre paréntesis, el
camino por la centrífuga C-552 cuando cambia).

| # | Paso | Tiempo |
|---|---|---|
| 1 | Comprobaciones previas | 1 min |
| 2 | Inertización (3 ciclos de vacío y N₂) | 36 min |
| 3 | Carga de 2400 L de IPA por vacío desde PPV (contenedor de 1000 L con jaula; IBC en otras plantas) | 1,2 h |
| 4 | Carga de 300 kg de AX-31 por la boca con barrido de N₂ | 44 min |
| 5 | Agitar y calentar a 60 °C con vapor por escalones | 1,2 h |
| 6 | Preparar HV-511 (168 kg de solución de B-32) | 7 min |
| 7 | Adición dosificada (≥ 60 min) | 1,3 h |
| 8 | Reflujo 1 h | 1,5 h |
| 9 | IPC 1 | 31 min |
| 10 | Destilación a presión atmosférica | 1,6 h |
| 11 | Preparar HV-512 (190 L de agua) | 7 min |
| 12 | Antidisolvente y siembra | 1,2 h |
| 13 | Cristalización: resto del agua, rampa a 30 °C y 1 h de mantenimiento | 4,5 h |
| 14 | Preparar el aislamiento | 5 min |
| 15 | Descarga y aclarado | 56 min (1,7 h) |
| 16 | Lavado y secado | 10,3 h (7,4 h) |
| 17 | Envasado | 35 min |
| 18 | Limpieza y cierre | 1,9 h |

Resultados del lote bueno:

- **FN-551:** 28,3 h; 348,8 kg en 7 bidones; rendimiento 95,7 %; LOD 0,28 %; balance de materia 0,000 %.
- **C-552:** 26,1 h; 346,2 kg; rendimiento 95,0 %; balance de materia 0,000 %.

El rendimiento teórico (`TEORICO`, unos 364,6 kg) sale del reactivo limitante:

- B-32 = 168 kg × 0,70 = 117,6 kg, que son 1176 mol con 100 g/mol (VE).
- AX-31 = 300 kg, que son 1200 mol con 250 g/mol (VE).
- AX-33 = 1176 mol × 310 g/mol.

Se juega con aceleración (×1 a ×300) y con pausas en los momentos que hay que mirar (`tomarPausa`).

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

Todo es determinista y el estado es JSON puro. Coste medido: unos 65–70 µs por paso de 1 s, así que ×300 cuesta unos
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
- carga mínima de 600 L para cubrir la turbina, con la regla de no arrancar sin volumen de DDPS (leído);
- el tubo buzo de la carga de IPA queda cubierto a partir de 200 L;
- 2,0 MJ/K de acero que se calienta con la masa: la mitad de 8100 kg × 0,5 kJ/(kg·K), con el peso leído y el reparto VE.

La masa se guarda por componentes: IPA, agua, AX-31 sólido y disuelto, B-32, AX-33 disuelto y cristal, y sal.

| Componente | Densidad (kg/L) | cp (kJ/(kg·K)) | Origen |
|---|---|---|---|
| IPA | 0,785 | 3,0 | Leído y recalculado (apartado 6 de las fuentes) |
| Agua | 1,0 | 4,18 | NIST (leído) |
| Resto | — | — | VE |

### Gases de cabeza

- P = n·R·T/V_gas + p_vapor, con Raoult ideal y Antoine.
  - IPA: Antoine de NIST, Biddiscombe 1963, válido de 57 a 89 °C (leído). Fuera de ese rango es extrapolación.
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

Por qué el escalón de 1 bar g funciona y el de golpe no: con la pared a 15 °C (la nave) la gráfica admite unos 160 °C
(interpolado entre 145 a 0 °C y 165 a 20 °C), y la SOP ficticia, unos 130 °C.

- 1 bar g son 120,4 °C: entra.
- 3 bar g son 143,7 °C: preaviso.
- Con el bypass, la red a 5,5 bar g son 162 °C: disparo.

### Reacción y dosificación (todo VE)

- AX-31 (s) + B-32 da AX-33 + sal; masas molares 250 + 100 = 310 + 40 g/mol.
- Cinética: seudoprimer orden en B-32, k = 1/300 s⁻¹ a 62 °C, Ea = 80 kJ/mol (Arrhenius).
- El sólido se disuelve con k = 1/600 s⁻¹ a 60 °C agitando.
- Calor de reacción ΔHr = 220 kJ/mol de B-32: 1176 mol × 220 kJ son unos 259 MJ.
  - La masa del lote más el acero que se calienta con ella es unos 8 MJ/K: subida adiabática de unos 32 K.
  - Dosificando en 60 min el calor sale por la camisa con agua.
  - Dosificando de golpe, la acumulación lleva la masa por encima de 75 °C (TAHH-501), que corta FV-511 y el vapor.
- Alarmas de temperatura durante la reacción: TAH 68 °C y TAHH 75 °C; fuera de ella, 90 y 95 °C (VE).

### Ebullición, condensador y destilación

- El calor por encima del punto de ebullición evapora disolvente.
- Con el venteo abierto se hierve a la presión atmosférica: el vapor barre el N₂ por el condensador.
- Calor latente del IPA: 663 kJ/kg (recalculado con NIST); del agua, 2256 kJ/kg (Engineering ToolBox).
- Condensador: 25 m² (VE del plan) con U = 400 W/(m²·K) (DDPS, leído) y 20 m³/h de agua (VE).
- En la escena 3D (7/12/2026, petición de Victor) el condensador es un haz tubular horizontal de vidrio: carcasa de
  0,56 m de diámetro y 3 m de largo (3,5 m con los cabezales), inclinado unos 3° hacia la salida de condensado. Los
  vapores entran por arriba en el extremo alto y condensan por fuera de los tubos, dentro de la carcasa de vidrio; el agua
  de torre va por dentro de los tubos y entra y sale por los cabezales (en contracorriente). De Dietrich QVF ofrece las
  dos disposiciones según el modelo (producto en la carcasa o en los tubos); no se ha leído la ficha de un modelo concreto.
  Las medidas son VE: 25 m² son unos 165 tubos de 16 mm de diámetro y 3 m de largo.
- El PPV de IPA y el palé de sacos esperan en el suelo, en la zona de materias primas, aparte de la planta. El IPA sube
  por una manguera y una tubería fija unos 5 m hasta la boca del reactor (como `zIPA`); los sacos se suben a la plataforma
  de carga junto a la boca.
  - TAH-521 salta a 45 °C (VE). Sin agua, el vapor sale por el venteo y se pierde.
- Tubos de vidrio SG-522 y SG-523: «nada» por debajo de 1 L/h, «gotas», y «chorro» desde 300 L/h (VE).
- Fin de la destilación: 120 s sin destilado después de 500 L.
  - Con 2400 L de IPA el modelo da unos 1180 L de destilado.
  - Especificación de la hoja: 1100–1300 L (VE).

### Cristalización (todo VE)

- Solubilidad: S = 0,0828·e^(T/25,2)·e^(−w/0,10) kg por kg de disolvente, con w = fracción de agua.
- Primera turbidez con sobresaturación relativa de 0,03.
- Nucleación espontánea a 0,2 sin cristales y secundaria (finos) a 0,35 con cristales.
- Crecimiento con k = 0,2; disolución de cristales con k = 0,01 s⁻¹.
- Semilla de 1,5 kg.
- No hay calor de cristalización: ver «Simplificaciones».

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
- Producto ≤ 55 °C (SOP ficticia).
- LOD ≤ 0,5 % (VE del plan); el laboratorio tarda 20 min.

**IPC.** B-32 ≤ 0,5 % (VE del plan); el laboratorio tarda 30 min, o 2 h con la avería.

**Envasado.** Bidones de 50 kg netos, 5 min por bidón.

## Enclavamientos, alarmas y averías

**Enclavamientos** (`ENCLAVAMIENTOS`, cada uno explica por qué):

- vapor sin agitación o con menos de 600 L;
- agitador con menos de 600 L;
- boca de carga con vacío o presión (|p − p_atm| > 0,02 bar);
- fondo con vapor en la camisa;
- disparo por temperatura en la reacción;
- disparo por choque térmico.

**Averías** (`AVERIAS`, 12, cada una en su momento del proceso):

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
- laboratorio que tarda.

## Cambios respecto al plan

**Vapor de red a 5,5 bar g (el plan decía 3–4).** Con 3–4 bar g el «bypass de la reductora» no pasaba de la gráfica del
vidrio y el error clásico no enseñaba nada. 5,5 bar g es un valor normal de red de vapor de una planta (VE). La consigna
de la SOP ficticia sigue siendo ≤ 3 bar g.

**Calentamiento (paso 5).** El calentamiento va así:

1. primero a 1 bar g;
2. se baja a 1 bar g por encima de 50 °C;
3. se cierra a 60 °C y se ventea la camisa (HV-505E).

Así no se pasa de 65 °C con la inercia del acero.

**Después de la destilación (paso 10)** se enfría con agua hasta 67 °C y se vacía la camisa. Si el agua se queda quieta
en la camisa, la masa baja sola hasta unos 47 °C. El antidisolvente (paso 12) se añade con la camisa vacía.

**Cristalización (paso 13).**

- La camisa se llena despacio (TV-501 en manual al 3 %) mientras entra el resto del agua.
- Luego TV-501 pasa a automático, a 30 °C, con rampa de 8 °C/h.
- El límite de la hoja sigue en ≤ 10 °C/h, medido en ventanas de 15 min.
- Temperatura final especificada: 25–30,5 °C (VE). Con agua de torre a 25 °C no se llega a 30,0 exactos sin pasarse.

**ΔHr de 220 kJ/mol y τ de la camisa de 5 s** se eligieron para que los errores clásicos den su efecto:

- la dosificación rápida se embala;
- el bypass del vapor dispara el choque térmico.

**El tiempo mínimo de adición** solo cuenta mientras corre B-32, así que una parada por avería no lo falsea.

## Lo que no se pudo verificar o se simplificó

- **Presión admisible de las esferas de vidrio.** No se encontró en una fuente leída. PSV a 0,5 bar g y PAH a 0,4 bar g
  son de la SOP ficticia (VE).
- **Azeótropo IPA–agua.** No se modela: Raoult ideal. Sus datos no se han verificado en una fuente leída. En el lote
  pesa poco, porque la destilación va antes de añadir el agua.
- **Calor de cristalización.** No se modela.
- **Calor latente del vapor.** El de 3 bar g se usa a todas las presiones, aunque en realidad baja algo al subir la
  presión.
- **Química, solubilidad, filtración y secado.** Son todos VE, sin fuente: el producto es ficticio.
- **U con agua y U sin agitar.** Son VE, con Pfaudler y DDPS solo como orden de magnitud.
- **Antoine del IPA.** Es válido de 57 a 89 °C; por debajo es extrapolación, aunque ahí la presión de vapor solo pesa en
  el vacío y en el O₂.
- **Densidad del IPA.** Se toma constante a 0,785 kg/L (20 °C), sin dilatación con la temperatura.
