# Revisión del simulador del reactor R-204 como principiante (diciembre de 2026)

Objetivo: que un operador nuevo, que no sabe química, entienda el simulador del reactor (`/simulador/reactor`) y aprenda
con él. Método: lotes completos con Playwright (sin averías, con la sonda congelada y con pérdida de agua de la camisa),
haciendo lo que haría un principiante (leer el panel, rellenar la hoja, pedir pistas, acelerar el tiempo), más cuentas
directas con el modelo (`src/sim/reactor/model.ts`) para comprobar tiempos y consignas.

Gravedad: **alta** (impide hacer el lote o da un dato incorrecto), **media** (el principiante se atasca o no entiende
qué pasa), **baja** (molestia o detalle).

## Hallazgos y cambios

| # | Gravedad | Hallazgo | Cambio |
|---|---|---|---|
| 1 | Alta | **Ciclos de inertización perdidos**: si se cerraba el nitrógeno y se abría el vacío sin que pasara un segundo de simulación entre medias (clic rápido, o en pausa), el ciclo terminado se descartaba. En la prueba, tres ciclos bien hechos dieron «ciclos hechos: 1» o «2». | `model.ts`: si al empezar un vacío el ciclo anterior ya había pasado de 900 mbar abs, se cuenta antes. Nueva prueba en `check:sim` (escenario 13). |
| 2 | Alta | La hoja pide la **presión de nitrógeno de red PI-N2**, pero no salía en ninguna pantalla: imposible anotarla sin inventarla. | PI-N2 en el sinóptico y en el mando PIC-204 (baja a 0,3 bar g con la avería de nitrógeno, como ya calculaba la revisión). |
| 3 | Alta | **No había guía del proceso**: la hoja dice «qué» (p. ej. «tres ciclos de vacío y nitrógeno») pero no qué mando tocar, con qué valor ni qué mirar. Un principiante no sabe por dónde empezar. | Nuevo panel «Qué hacer ahora» (`GuiaPanel.tsx`, contenido en `src/sim/reactor/pasos.ts`): para el paso de la hoja que toca, objetivo, acciones con los mandos enlazados, lecturas que vigilar con su valor en vivo y si ya cumplen, por qué (con la cuenta de la lección) y a qué velocidad ir. Se puede ocultar (preferencia en `quimica-app:reactor-r204-guia`). No dice qué avería hay. |
| 4 | Media | Las **etiquetas** (TI, PIC, FQ, XV, SI…) no se explicaban en ningún sitio. | «Cómo leer las etiquetas» bajo el sinóptico: letras ISA, equipos, consigna (*setpoint*), cascada, interlock (enclavamiento), reconocer una alarma, bar g y mbar abs. Cada mando lleva una línea de qué hace. |
| 5 | Media | Las **alarmas e interlocks** decían qué pasaba, pero no qué significaba ni qué hacer. No se explicaba que «reconocer» no arregla nada. | `src/sim/reactor/ayudas.ts`: cada alarma con «Qué significa y qué hago» (plegable) y cada interlock disparado con cómo se rearma. Estado de la alarma en texto («Activa sin reconocer», «Normalizada sin reconocer»). Prueba en `check:sim` de que no falta ninguna. |
| 6 | Media | **Válvulas con texto de motor**: XV-204N, XV-204V, XV-205, el agua del condensador y la válvula de fondo decían «En marcha / Parado». XV-205 «En marcha» significaba abierta. Los controladores, igual. | Interruptores con texto según el tipo: «Abierta / Cerrada», «En marcha / Parado», «Automático / Apagado». |
| 7 | Media | El **sinóptico** mostraba el estado de líneas y válvulas solo por color (naranja o gris). | Texto junto a cada línea (cargando, entra B, N₂ cerrado, venteo, vacío, XV-204F, agitador disparado) y leyenda de colores. |
| 8 | Media | La hoja pide la **temperatura mínima y máxima de la adición** «de la tendencia», pero la tendencia no tenía escala: no se podía leer. Tampoco había hora de inicio del reflujo en pantalla. | Escala de temperatura en la tendencia; el mando FIC-205 muestra la hora de inicio y fin de la adición y la mínima y máxima de la masa; E-204, la hora de inicio del reflujo. Cada dato de la hoja dice dónde se lee («Dónde lo lees»). |
| 9 | Media | **Carga pasada de kilos**: a ×60 la carga sube unos 90 kg por segundo real; en la prueba se cargaron 2627 kg (fuera de 2600–2620). Lo mismo con los 600 kg de B. | Preselección en los totalizadores, como en un sistema de control real: P-210 y la dosificadora paran solas al llegar a 2610 kg y 600 kg (editables; 0 = sin preselección). La de B cuenta con el caudalímetro, así que con la avería del caudalímetro descalibrado sigue haciendo falta mirar la báscula WI-205 (añadido a la guía de esa avería). |
| 10 | Media | **Consigna de reflujo ambigua**: la hoja decía «subir la consigna hasta la ebullición (unos 115 °C)». Con 110 °C la masa no llega a hervir nunca; con 115 °C hierve con poco calor sobrante (24 kW frente a 58 kW). | La hoja y la guía piden consigna 120 °C y explican que la masa se queda en unos 115 °C porque hierve. Documentado en `docs/simulador-reactor.md`. |
| 11 | Media | **Alarma molesta de la camisa** (JDV, «la camisa no sigue su consigna») en un lote bien hecho: al empezar a calentar y al enfriar con glicol, porque la unidad va al máximo y tarda. Enseña a ignorar alarmas. | Solo salta si la unidad no está ya al máximo o si lo que llega a la unidad no es lo que pide el controlador (válvula atascada, corte). Sigue saltando con la avería de la válvula atascada. |
| 12 | Media | Al firmar un paso, la hoja **no pasaba al siguiente**; al volver a la página se abría siempre el paso 1. Una firma a las 06:00 en punto (t = 0) no contaba como firma (se leía como «sin firmar» y la revisión decía «falta la firma»). | La hoja abre sola el paso siguiente sin firmar, también al recuperar la partida; las firmas se comprueban con `=== undefined`. Junto a «Firmar» dice cuántos datos faltan. |
| 13 | Media | La **revisión** decía qué estaba mal pero, salvo en las averías, no por qué importa ni qué repasar. | Cada hallazgo de proceso y de datos lleva «Por qué importa» y «Repasa» con enlace a la lección (reactor, inertización, calor de reacción, cinética, calor y frío, alarmas, integridad de datos, desviaciones). Explicación de crítico / mayor / menor. |
| 14 | Baja | «Pedir pista» sin averías respondía «no veo nada» sin más. | Si no hay avería, recuerda el objetivo del paso que toca y remite a «Qué hacer ahora». |
| 15 | Baja | Los indicadores grandes (masa, camisa − masa, presión, adición) marcaban el límite solo en rojo. | Indicador propio del reactor con texto «Fuera de límite» y el límite debajo de cada cifra («Adición: 68 a 75 °C», «Normal 0,05 · alarma 0,5»…). |
| 16 | Baja | No se sabía cuánto corre el tiempo ni que sigue corriendo al escribir. | Barra de tiempo: «1 s tuyo = 1 min de planta» o «en pausa». La guía recomienda velocidad por paso y pausar para anotar. En la revisión se ocultan los botones de velocidad (el tiempo está parado). |

Coherencia de números comprobada con el modelo: calentar de 20 a 70 °C, 69–72 min (lección: unos 74); adición de 600 kg
en 60 min con la masa entre 69,6 y 74,4 °C; ebullición a unos 115 °C con 0,05–0,08 bar g; enfriar de 115 a 25 °C con
glicol, unos 240 min (con agua de torre, unos 480); descarga hasta 500 L, unos 23 min. Inertización: 4,0 %, 0,78 % y
0,15 % con 195 mbar abs y rellenando a unos 1020 mbar abs (la lección da 4,2 %, 0,84 % y 0,17 % con 200 y 1000 exactos).

## Resultado de las pruebas

- Tres lotes completos por la interfaz (sin averías, sonda congelada, sin agua en la camisa), siguiendo la guía y las
  pistas: los tres «Lote conforme con observaciones menores» y misión «Reactor conforme» cumplida. Con la sonda, la alarma
  TI-204A/B y su ayuda llevan a pasar el control a TT-204B; con el agua, la alarma FI-CW lleva a pasar a glicol.
- Un lote mal hecho (adición a 55 °C y a 1000 kg/h, reflujo corto, sin IPC, datos inventados): la revisión da seis
  hallazgos mayores, cada uno con su porqué y su lección.
- axe-core (wcag2a, wcag2aa) en claro y oscuro: pantalla de inicio, panel con alarmas, interlock, ayudas, leyenda y pista
  abiertas, y revisión: 0 violaciones.
- `npm run lint`, `npx tsc --noEmit`, `npm run check:sim` (20 escenarios), `npm run check:certs`: sin errores.

Capturas en `/tmp/claude-0/agente-reactor/shots/` (no se guardan en el repo).

## Pendientes y propuestas

- **Componentes compartidos (no tocados)**: `Readout` de `src/components/sim/ui.tsx` marca el fuera de límite solo con
  color; propongo añadirle un texto como el indicador nuevo del reactor, para que el lote y el Nutsche lo hereden.
- **Modo tutorial guiado** con pasos bloqueados (no deja seguir hasta cumplir el paso), como `src/sim/guiado.ts` del
  lote completo. La guía actual orienta pero deja hacerlo mal, que también enseña.
- **Acumulación al calentar**: si se adiciona en frío y luego se calienta a reflujo, el B acumulado reacciona de golpe,
  pero la revisión solo lo señala como «temperatura baja en la adición». Se podría añadir un hallazgo con el pico de
  calor de reacción al calentar.
- **Tendencia con cursor** (leer el valor en un instante) y una escala propia para cada curva.
- La tendencia de 8 h no cubre el lote entero (unas 11 h); valorar una ventana de 12 h.
- Volver de un mando a la guía con un enlace «Volver a la guía» en móvil, donde el panel queda lejos.

Sustituido por la v2 (docs/plan/reactor-v2.md y docs/simulador-reactor.md).
