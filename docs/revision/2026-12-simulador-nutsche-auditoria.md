# Revisión del Nutsche FD-401 y de la auditoría de hojas (diciembre de 2026)

Objetivo: que un operador nuevo, sin química, entienda qué hace y por qué en `/simulador/nutsche` (lote nuevo y
relevo de turno) y en `/simulador/auditoria` (revisar hojas como QA), y que cada error le enseñe algo.

Método: lote completo del Nutsche, relevo de turno y las tres hojas de auditoría (básica, media y avanzada) jugados con
Playwright como lo haría un principiante, con algunos fallos a propósito (transferir sin inertizar, filtrar sin abrir la
salida, lavar con la válvula cerrada, abrir la descarga a vacío, marcar líneas correctas en la auditoría). Capturas
`antes-*` y `despues-*` en `/tmp/claude-0/agente-nutsche/`.

Gravedad: **alta** (bloquea o enseña algo falso), **media** (el principiante se pierde o no aprende de su error),
**baja** (detalle).

## Hallazgos

### Nutsche FD-401

| # | Gravedad | Hallazgo |
|---|---|---|
| N1 | Alta | Los avisos que explican un error («la XV-403 está cerrada», «la descarga no se abre a vacío») solo salían en el registro de eventos, abajo a la derecha y lejos de los mandos. Un principiante pulsa, no pasa nada y no sabe por qué. |
| N2 | Alta | No había ninguna guía del siguiente paso: la hoja dice «XV-402 y XV-403 abiertas» pero no explica qué es cada cosa ni qué botón pulsar. Te quedas atascado, sobre todo en «romper el vacío con N₂ a 0 barg» (no se deduce que hay que bajar el regulador a 0 y abrir la XV-402). |
| N3 | Media | Ningún «por qué»: qué es la torta, las aguas madres, por qué no se deja secar la torta entre lavados, por qué se sopla, por qué vacío, qué es el LOD. Ni enlaces a las lecciones del nivel 12. |
| N4 | Media | Mensajes que no dicen cómo arreglarlo: «Sin presión de N₂…» aunque la XV-402 estuviera abierta con el regulador a 0; «PI-401 sin vacío: abre la XV-405» cuando el problema es que el N₂ sigue abierto; «Antes de secar hay que terminar los lavados…» sin decir cuántos faltan. |
| N5 | Media | La revisión de QA listaba observaciones sin decir cómo se hace bien ni qué lección repasar. |
| N6 | Media | Torta agrietada: la lección `filtros-a-fondo` enseña a **alisarla** con el agitador, pero el simulador no lo permitía: una vez agrietada, el lote quedaba con observación mayor sin remedio. |
| N7 | Media | Relevo: el turno de mañana terminaba a las 08:05 y entregaba a las 14:00 (seis horas sin hacer nada, con el N₂ soplando sobre la torta y sin agrietarla). Incoherente. |
| N8 | Media | Relevo: tras responder, «actúa según la hoja» y nada más. No se decía qué hacer ni se comprobaba si se hacía (cerrar N₂, avisar, segundo lavado). Tampoco se practicaba escribir una nota de relevo, que es lo que enseña a comunicar. |
| N9 | Baja | En las respuestas del relevo, correcta e incorrecta se distinguían por color (y tachado); faltaba texto. |
| N10 | Baja | Indicadores con solo el código (`PI-401`) y sin explicar la nomenclatura P/L/F/T. |
| N11 | Baja | Lavar con el N₂ abierto se aceptaba sin comentario. |
| N12 | Baja | La pantalla de inicio no explicaba ningún término. |

Coherencia numérica con las lecciones (nivel 12): presión de filtración 0,5–1,5 barg y ΔP < 1 bar con vacío
(`filtros`, `filtros-a-fondo`), meseta de temperatura del producto en el periodo de velocidad constante y LOD en base
húmeda (`secado-a-fondo`), no agitar torta pastosa: cuadran. Sin incoherencias en los números.

### Auditoría de hojas

| # | Gravedad | Hallazgo |
|---|---|---|
| A1 | Alta | Al marcar una línea el tipo salía ya elegido («Fuera de especificación»). Un principiante entregaba sin elegir y perdía puntos sin entender por qué. |
| A2 | Media | No había ninguna explicación de qué buscar (ALCOA+, correcciones, rangos, firmas). Las pistas de cada tipo existían en `AUDIT_CATEGORIES.hint` pero no se mostraban. |
| A3 | Media | La corrección explicaba cada error y la norma, pero no decía qué lección repasar; con medio acierto («otro tipo») no decía qué habías elegido. |
| A4 | Media | Referencias normativas sin apartado verificable: «Principio de los cuatro ojos (ALCOA: Atribuible)» para la pesada sin verificar y «Equipos de medida verificados antes de usar» para la báscula. |
| A5 | Baja | En cada línea, «OP1 · 18/11 08:40 · verificado: OP2» sin decir qué es cada cosa. |
| A6 | Baja | Tras entregar, en la hoja solo ponía «Se te pasó» sin decir cuál era el error en esa línea. |

Los datos de las tres hojas se revisaron: rendimiento 117,9 ÷ 138,5 = 85,1 %, 90 h entre el 14/11 14:00 y el 18/11
08:00, conciliación 5 + 1 + 0 ≠ 7. Cuadran.

## Cambios

### Motor (`src/sim/nutsche.ts`)

- `N_STEPS` lleva ahora `why` (por qué, con el inglés en cursiva) y `lesson` por paso. Ids sin cambios.
- `NFinding` admite `fix` (cómo se hace bien) y `lesson`. Todas las observaciones los llevan.
- `nextHint(s)`: siguiente acción según la hoja, con texto y porqué, para lote nuevo y relevo. `applyHint` la ejecuta
  (para las pruebas). `RELEVO_AVISO` es el aviso modelo al supervisor.
- Alisado: con la torta agrietada antes de terminar los lavados, bajar el agitador y girarlo cierra las grietas
  (10 min) y la observación pasa de mayor a menor («se alisó antes de seguir lavando»), como en `filtros-a-fondo`.
- Relevo: lo hecho por el turno de mañana se desplaza para que su última operación sea a las 13:50 y entregue a las 14:00.
- Mensajes reescritos con el cómo: romper vacío (regulador a 0 barg y abrir XV-402), regulador a 0 con la XV-402 abierta,
  vacío con el N₂ abierto, lavados y soplados que faltan, agitador que solo gira abajo. Aviso nuevo al lavar con el N₂
  abierto (sin observación, solo enseña).
- `modelHandover(s)`: nota de relevo modelo con lote, paso, lavados, válvulas, presión, último LOD e incidencias.

### Pantalla (`NutscheSim.tsx`, `nutsche/page.tsx`)

- En «Mandos», arriba: **Aviso** (los mensajes del sistema o del supervisor tras tu última acción, `role="status"`) y
  **Qué hacer ahora** (pista con porqué, ámbar porque es el paso que toca; se puede ocultar).
- Hoja: el paso que toca muestra su porqué y «Repasar la lección». El último paso pide cerrar todas las válvulas.
- Inicio: «Cinco palabras antes de empezar» (suspensión, torta, aguas madres, inertizar, LOD, con su inglés) y enlaces a
  `filtros` y `secado-a-fondo`.
- Indicadores: `PI-401 presión` y una línea que explica P, L, F (FQ), T.
- Relevo: explica qué comparar (registro de eventos y panel); al responder, «(correcta)» y «(tu respuesta)» en texto, y
  una lista de tres pasos que se marca sola al hacerlos, con la lección `turno-y-factor-humano-a-fondo`.
- Revisión: cada observación con «Cómo se hace bien» y su lección; nota de qué mueve cada análisis; «Practica tu nota de
  relevo» (escribes la tuya y la comparas con la modelo; no se guarda ni se puntúa).
- «Lo importante de un Nutsche»: añadido el alisado y enlaces a las lecciones.

### Auditoría (`src/sim/audit.ts`, `AuditMode.tsx`)

- `AUDIT_LESSONS`, `lesson` opcional en cada `AuditError` (todas puestas) y `auditLesson(e)`, que si falta usa la de su
  tipo. `AUDIT_CATEGORIES` lleva `look` (qué mirar) y `lesson`. Ids de casos, líneas y errores sin cambios.
- Reglas con apartado comprobado en las lecciones del repo: pesada sin testigo, ICH Q7 8.12 (`nivel11-solidos`);
  báscula fuera de tolerancia, ICH Q7 5.34 y 5.35 (`nivel13-instrumentos`); peso fuera de rango, ICH Q7 8.15 (`nivel12-cristalizacion`).
- Al marcar, el tipo empieza sin elegir; «Entregar» espera a que todas las líneas marcadas tengan tipo y dice cuántas
  faltan. Bajo el selector, la pista del tipo elegido.
- «Qué mirar en cada línea»: ALCOA+ explicado y las seis preguntas con su lección (abierto en la hoja básica).
- Cada línea dice «anotó» y «verificó». Tras entregar, la línea dice qué error tenía.
- Corrección: «Norma que incumple» y «Repasar: lección»; con medio acierto, qué tipo elegiste; al final, «Qué repasar
  antes de volver a intentarlo».

### Pruebas (`scripts/check-sim.mjs`, escenario 8)

- El relevo entrega a las 14:00 y lo último del turno de mañana es a las 13:50.
- 8b: siguiendo solo las pistas, el lote nuevo y el relevo se cierran sin observaciones y con los tres análisis conformes.
- 8c: soplar la torta sin líquido con un lavado pendiente la agrieta (mayor), la pista manda cerrar el N₂ y el alisado la
  deja en menor.
- 8d: todas las lecciones que enlazan el Nutsche y la auditoría existen en el catálogo; cada paso tiene porqué y lección.

Comprobado: `npm run lint`, `npx tsc --noEmit`, `npm run check:sim` (19 escenarios OK), `npm run check:certs`.
axe-core (wcag2a, wcag2aa) en claro y oscuro: inicio, relevo, aviso, revisión, lista, hoja marcada y resultado,
0 violaciones. Todo se usa con teclado. No se ha ejecutado `npm run build` (por indicación).

## Pendiente y propuestas

- ~~Enfriar antes de descargar~~: hecho (ver «Enfriado del producto y válvulas sin verde», abajo).
- **Muestra de LOD a vacío** (baja). En la lección se para el giro y se rompe el vacío con N₂ para muestrear; aquí la
  muestra se toma sin tocar nada. Podría pedirlo la hoja.
- **Propuesta para `ui.tsx` (compartido, no tocado)**: `Btn` usa `transition-colors`; axe, justo después de un clic en
  oscuro, midió un contraste de 4,0:1 a mitad de la transición del hover. Al terminar la transición cumple. No es un
  fallo real, pero `motion-reduce:transition-none` evitaría falsas alarmas y respetaría `prefers-reduced-motion`.
- **Propuesta para `Sheet.tsx`/`Coach.tsx` (compartidos)**: el lote completo podría reutilizar la idea de aviso + «Qué
  hacer ahora» junto a los mandos; ahora cada simulador lo resuelve a su manera.
- Leyenda «Verde abierta · rojo cerrada» de las válvulas: sigue pendiente la decisión de Victor sobre el verde (CLAUDE.md).
  La lista ya dice «abierta»/«cerrada» en texto.
- La nota de relevo propia no se guarda ni se puntúa. Si se quiere puntuar, haría falta un campo en `NState` y una lista
  de comprobación (lote, paso, válvulas, valores, incidencias).
- Más hojas de auditoría del FX-202 (Nutsche) con errores propios del filtro-secador: torta agrietada sin anotar el
  alisado, LOD sin hora, soplados que no cuadran con el tiempo.

## Enfriado del producto y válvulas sin verde (2 de diciembre de 2026)

### Enfriado antes de descargar (Nutsche FD-401)

Fuentes en el repositorio (no se ha añadido ningún dato que no esté en ellas):

- `secado-a-fondo`: «Enfrías el producto por debajo de 30 °C, rompes el vacío con nitrógeno…» (ejemplo resuelto); «Romper
  el vacío con nitrógeno y enfriar antes de abrir… un producto frío desprende menos vapor y no quema»; la hoja anota
  «temperatura de producto al enfriar»; degradación por «demasiada temperatura o demasiado tiempo».
- `filtros-a-fondo`, secuencia del filtro-secador: «8. Enfriado. Se pasa fluido frío por la camisa. Por qué: no se descarga
  producto caliente, ni por las personas ni por el producto», antes de «9. Rotura del vacío con nitrógeno». En la hoja:
  «temperatura final del producto».
- `destilacion-a-fondo` (NTP 464): enfriar antes de romper el vacío.
- Agua de torre a 15 °C: el mismo valor de ejemplo del reactor R-204 (`docs/simulador-reactor.md`); la lección de
  servicios (`reactor-y-servicios`) dice que el agua de torre enfría «hasta algo por encima de la temperatura del agua».
- No verificado en las lecciones y por eso **no** se dice: que el producto caliente «absorba humedad». Las constantes de
  tiempo del enfriado (60 min con agitación, 180 min sin ella) son del modelo didáctico, no de un equipo real: con ellas
  se tarda una hora en bajar de unos 46 °C a 26 °C.

Cambios:

- Motor (`src/sim/nutsche.ts`): paso nuevo `enfriado` («7. Enfriar el producto», con porqué y lección); la descarga pasa
  a ser el 8. Ids anteriores sin cambios. `COOL_MAX_T` (30 °C) y `COOL_WATER_T` (15 °C). El TI-402 deja de saltar de golpe:
  al cambiar la camisa con el secado empezado, el producto la sigue con retraso (`Tprod`). Acciones `cool` («Enfriar 30
  min», exige camisa fría y explica que sin agitar va muy despacio) y `recordCoolT` (casilla de la hoja). Campos nuevos
  opcionales en `NState`: `Tprod`, `lastDryAt`, `coolMin`, `coolRec`; la clave `quimica-app:nutsche:v1` no cambia y
  `migrateN` acepta partidas antiguas.
- Observaciones: descargar con el producto por encima de 30 °C (**mayor**, con cómo y `secado-a-fondo`); descargar frío
  sin anotar la temperatura (menor); temperatura anotada distinta de la del TI-402 (menor, ALCOA+). Romper el vacío en
  caliente da un aviso del supervisor (sin observación: la observación va en la descarga). Anotar más de 30 °C no da el
  paso por hecho y el supervisor pide seguir enfriando.
- Pistas: tras el LOD conforme, camisa a agua de torre (sin cerrar el vacío), agitador abajo y girando, «Enfriar 30 min»
  hasta TI-402 ≤ 30 °C («mira el TI-402, no el TI-401»), anotar, y entonces cerrar el vacío y romperlo con N₂.
  Una muestra de LOD vale si es posterior a la última hora de secado (`dryDone`), no si es de los últimos 20 min.
- Pantalla (`NutscheSim.tsx`): botón «Agua de torre 15 °C» en la camisa, fila «Enfriado» con la lectura del TI-402,
  casilla del paso 7 con especificación (≤ 30 °C) y «dónde lo lees» (TI-402 producto, no la camisa TI-401), camisa en
  cian en el dibujo cuando está fría.
- Relevo: la nota del turno de mañana dice ahora «Falta soplar con N₂, secar y enfriar»; la nota modelo da la temperatura
  del producto y la anotada.
- `check:sim`, escenario 8e: el paso va entre secado y descarga; siguiendo las pistas, los dos modos enfrían con el vacío
  puesto, anotan un valor que cuadra con el TI-402, descargan a ≤ 30 °C y salen sin observaciones; descargar caliente da
  el aviso y la observación mayor y no cumple la misión; con la camisa caliente «Enfriar» no enfría; sin agitar enfría
  más despacio; anotar un valor falso es observación menor; anotar más de 30 °C no cierra el paso.

### Válvulas abiertas y gráficas sin verde

Decisión de Victor: nada de verde en la app. Cambiado en `Valves.tsx` (`ValveGlyph` con el azul del acento y el fondo de
la superficie, así se ve en claro y en oscuro), `Equipment.tsx` (válvula del dibujo y banda «rango» de `MiniTrend`),
`PlantView.tsx` (válvulas, etiqueta de válvula abierta en azul suave, círculo de etapa hecha, bomba de adición en marcha,
tarjeta «ok») y `Reactor.tsx` (banda de la tendencia). La banda de rango pasa a gris con la leyenda «■ rango 45–50
(franja gris)». El estado sigue sin depender del color: símbolo hueco o relleno y el texto «abierta»/«cerrada».

Líneas de servicio: «Agua» y «Agua cal.» eran el mismo verde. Ahora agua en violeta (`#7c3aed`) y agua caliente en naranja
oscuro (`#c2410c`), distintos del aire (azul), el nitrógeno (ocre), el vapor (rojo) y el glicol (cian); leyenda con
«Agua caliente», que faltaba. Leyenda del Nutsche: «Abierta: símbolo hueco · cerrada: símbolo relleno». Texto del guiado:
«queda hueca, con el borde azul».

Comprobado en una copia (puerto 3070) con Playwright: enfriar, anotar y pasar al paso 8; revisión de un lote descargado
caliente. axe-core (wcag2a, wcag2aa) en claro y oscuro en `/simulador` (portada y lote guiado) y `/simulador/nutsche`
(inicio, enfriado, anotado y revisión): 0 violaciones. `npm run lint`, `npx tsc --noEmit`, `npm run check:sim`,
`npm run check:certs`. Sin `build` ni commit.

Pendiente: la línea de CLAUDE.md «Decidir con Victor si el verde de las válvulas abiertas se queda como código de planta»
ya está resuelta (no se ha editado CLAUDE.md). Detalle viejo visto de paso: en el registro, la muestra de LOD se anota
20 min después de la hora que guarda la muestra (`lodSample`); no se ha tocado.
