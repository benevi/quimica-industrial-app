# Revisión del simulador de lote completo FX-101 (`/simulador`)

Fecha: 2 de diciembre de 2026. Alcance: lote completo (modo guiado y lotes de práctica con incidencias), probado como lo
haría un operador nuevo que no sabe química. Proceso, producto y equipos siguen siendo ficticios.

## Cómo se probó

- Servidor de desarrollo en una copia del repositorio (puerto 3040), para no chocar con otros agentes.
- Recorrido automático con Playwright que **solo** hace lo que dice la tarjeta «Qué hacer ahora» y lee lo que hay en
  pantalla para rellenar la hoja: un lote guiado entero (unas 137 acciones, de 08:00 a 03:00 del día siguiente en el
  reloj de planta) y un lote de práctica con 4 incidencias (etiqueta, oxígeno, agitador y junta).
- Capturas antes y después en `/tmp/claude-0/agente-lote/shots/` (no se suben al repositorio).
- axe-core (wcag2a y wcag2aa) en claro y en oscuro: portada, reacción con pistas, reacción sin pistas, pesada guiada
  con el glosario de códigos abierto e informe de QA. **0 violaciones** después de los cambios.

## Hallazgos de la prueba

Gravedad: **alta** (bloquea o enseña algo equivocado), **media** (confunde o hace perder tiempo), **baja** (detalle).

| # | Gravedad | Hallazgo |
|---|---|---|
| 1 | Alta | **Agitador parado: no daba tiempo a reaccionar.** Con el reloj a 4 min/s, desde que salta la alarma XA-101 hasta que el anhídrido acumulado pasa de 12 L y se dispara el incidente «Acumulación» pasaban 1–2 segundos reales. Un principiante no llega a leer la alerta (que además está arriba, lejos de los mandos). Lo mismo con TAH-101 a 40 °C. |
| 2 | Alta | **El guiado enseñaba a no anotar en el momento.** La tarjeta pedía anotar la hora de inicio y fin de la adición al final de la etapa, horas después. QA no lo detectaba porque solo comprobaba que la hora coincidiera, no cuándo se escribió. Es justo lo contrario de la «C» de ALCOA+. |
| 3 | Alta | **Datos imposibles de leer en pantalla.** La hoja pide la temperatura máxima durante la adición, el ΔP máximo del filtro, la temperatura máxima de camisa y el peor vacío del secadero, y QA los compara con el valor real, pero ninguna pantalla los mostraba (solo el valor actual o una gráfica sin cifras). |
| 4 | Media | **Dos «te toca» a la vez.** La tarjeta decía «Verifica una báscula» mientras la hoja resaltaba «Estado del reactor R-101». Pasaba en casi todas las etapas: la hoja siempre resaltaba el primer dato vacío aunque tocara una operación. |
| 5 | Media | **No se sabía dónde pulsar.** La tarjeta está arriba a la derecha y los mandos 800–1000 px más abajo; los textos decían «pulsa X» sin decir dónde, y «Anota en la hoja» siempre decía lo mismo («escribe el valor que ves en el equipo») sin indicar qué instrumento mirar. |
| 6 | Media | **Los mensajes que enseñan no se veían.** El verificador que no firma una pesada, el sistema de control («la XV-101 está cerrada») o el supervisor respondían en la lista de «Comunicación e incidencias», al final de la página. Quien se equivoca no ve por qué. |
| 7 | Media | **La práctica no era práctica.** «Sin explicaciones» solo quitaba el recuadro del porqué: la tarjeta seguía dictando cada paso y, ante una incidencia, decía exactamente qué hacer. No había manera de practicar «solo con la hoja». |
| 8 | Media | **Sin progresión clara ni objetivo al entrar.** La portada no decía qué se consigue, cuánto dura ni el orden recomendado (guiado → normal → incidencias). El lote normal sin incidencias solo se podía empezar desmarcando las 4 casillas premarcadas. |
| 9 | Media | **Códigos sin explicar.** TI-101, TIC-101, FQ-101, AI-101, PDI-301, FV-103, TAH, TSHH… aparecen desde el paso 3 sin que nadie diga cómo se leen. |
| 10 | Media | **El informe de QA no reforzaba lo bien hecho ni decía qué hacer después.** Un lote con incidencias bien gestionadas salía «Pendiente de desviaciones» sin explicar que eso es lo correcto; no había resumen de lecciones ni «siguiente paso». |
| 11 | Baja | La tarjeta de lote cerrado decía «Abre "10. Cierre y revisión de QA"» con el informe ya debajo y con otro nombre de etapa. |
| 12 | Baja | Las válvulas decían «verde abierta · rojo cerrada»: el estado iba sobre todo por color (el símbolo sí cambia de forma). |
| 13 | Baja | «Avisar al supervisor» sin ejemplo de qué escribir. |
| 14 | Nota | En la lección `pid-y-simbologia`, XV es una válvula automática todo/nada; en el simulador las XV se abren a mano. No se cambian los códigos (las misiones y la hoja dependen de ellos), pero el glosario nuevo lo aclara. |

Lo que ya funcionaba bien: las tarjetas de incidente (qué pasó, por qué, consecuencias, qué se hace en planta) son muy
didácticas; el motor es coherente (inertización ×0,2 por ciclo, solubilidad de «Cristalización a fondo», LOD); los
hallazgos de QA ya enlazaban cada uno a su lección.

## Qué se cambió

**Pasos y pistas** (`src/sim/guiado.ts`, que ahora tiene la lógica de «Qué hacer ahora»; `Coach.tsx` la reexporta)

- Cada pista dice **qué, dónde y por qué**: el botón exacto («Pulsa «Hacer vacío»»), en qué recuadro está y la razón de
  planta, química o GMP. Se explican la primera vez IPC (*in-process control*), LOD (*loss on drying*), presión diferencial,
  aguas madre, suspensión y doble verificación.
- `FIELD_HINT`: una pista por cada una de las 38 casillas de la hoja con el instrumento o la pantalla de donde sale el
  dato (sin dar el valor) y la especificación. Rendimiento con la fórmula y un ejemplo; conciliación de etiquetas explicada.
- **Registro contemporáneo**: el estado del R-101 se anota antes de nada; la hora de inicio de la adición se pide en
  cuanto empieza, y la de fin y la temperatura máxima en cuanto termina («Anota ya en la hoja…»). Si el agitador está
  parado, primero se para la adición.
- La hoja resalta una casilla **solo** cuando el paso es anotar: un único «te toca» en pantalla.
- `CODIGOS`: glosario «Cómo leer los códigos de la pantalla», resumido de las lecciones `pid-y-simbologia` y
  `pid-a-fondo` (letras ISA 5.1 que ya están en el temario). Plegado dentro del recuadro del modo guiado.

**Tarjeta «Qué hacer ahora»** (`Coach.tsx`)

- Botón «Ir al mando / a la casilla / a la válvula / a la firma» que lleva la vista y el **foco del teclado** al botón
  que nombra la pista (si se está consultando otra etapa, vuelve antes a la actual). Respeta `prefers-reduced-motion`.
- Los **mensajes nuevos** (verificador, sistema de control, supervisor, laboratorio) salen junto a la tarjeta, con
  «Entendido» para darlos por leídos.
- En los lotes de práctica, **«Ocultar pistas»** (preferencia por usuario en `quimica-app:simulador:pistas`): la tarjeta
  queda en «Pistas ocultas · Ver la pista», la hoja y las válvulas dejan de marcar el «te toca», y ante una incidencia la
  alerta dice qué ha pasado pero no qué hacer («Decide tú: seguridad, aviso, registro»).
- Lote cerrado: texto corregido y botón «Ir al informe».

**Reloj del reactor** (`Simulator.tsx`, `Panels.tsx`)

- El reloj **se para solo** cuando salta una alarma, empieza o termina la adición, llega un resultado de IPC o un
  mensaje nuevo, y no se salta minutos dentro del mismo segundo. El motivo aparece arriba y **dentro del panel del
  reactor** («Reloj parado: ha saltado una alarma (XA-101…). Ahora toca: Para la adición de anhídrido»), que es donde se
  está mirando. Comprobado: con el agitador parado ya no se llega al incidente de acumulación si se sigue la pista.
- Nuevas lecturas de sistema de control para los datos que pide la hoja: «Máx. TI-101 en la adición», «ΔP máximo»,
  «Máx. camisa» y «Peor vacío» (con aviso rojo si están fuera de límite).

**Portada** (`Simulator.tsx`): objetivo del lote, progresión en tres pasos (el paso que toca se destaca: tras cerrar
un lote, `quimica-app:simulador:hecho`), botón directo «Empezar un lote normal», duración aproximada (unos 140 pasos,
alrededor de una hora la primera vez) y datos de la orden. El botón de incidencias no deja empezar sin marcar ninguna.

**Informe de QA** (`review.ts`, `QAReport.tsx`)

- Qué significa cada decisión («Pendiente de desviaciones» no es un suspenso: abrir desviación era lo correcto).
- «Lo que hiciste bien» (`Review.good`): cada incidencia avisada y documentada, registros a tiempo, válvulas, firmas.
- «Qué repasar»: las lecciones de los hallazgos, de los más graves a los menos, sin repetir (máximo 4).
- «Siguiente paso» según el modo (guiado → normal → incidencias → otras incidencias) con «Empezar otro lote».
- Nuevo hallazgo **menor**: hora de inicio o fin de la adición correcta pero escrita más de 30 min después.

**Otros**: ejemplo de qué escribir al avisar al supervisor; leyenda de válvulas por forma («hueco / relleno»);
`data-valve` en `ValveRow` y `id="sim-firma"` en la hoja (anclas para «Ir a…»); textos de «Cómo funciona» al día.

**Comprobaciones** (`scripts/check-sim.mjs`, escenario 20): cada casilla tiene pista; las lecciones del guiado existen;
un principiante que **solo** sigue `currentTask` cierra el lote guiado **Liberable y sin hallazgos**; al empezar la
adición la pista pide anotar la hora; anotarla 2 h tarde da el hallazgo menor; con el agitador parado la pista es parar
la adición.

Ejecutado: `npm run lint`, `npx tsc --noEmit`, `npm run check:sim` (20 escenarios OK), `npm run check:certs` (0 errores).
No se ha ejecutado `npm run build` (por indicación) ni se ha hecho commit. No se han cambiado ids de incidencias, de campos
ni las claves de localStorage existentes; el motor (`engine.ts`) no ha cambiado.

## Pendiente o propuesto

- **`SimModes.tsx` / `ui.tsx` (compartidos, no tocados)**: propuesta de un componente `Notice` común (aviso ámbar «reloj
  parado» + paso que toca) para que el reactor R-204 y el Nutsche usen el mismo patrón; y que `Readout` acepte un
  `hint` corto para decir de dónde sale el dato.
- **«Ir al mando» más preciso**: hoy busca el botón por el texto entre comillas de la pista; si se renombra un botón en
  `Panels.tsx`, la pista lo nombra mal y el foco cae en el primer mando. Mejor un `data-control` por mando.
- **Velocidad del reloj**: se queda en 4 min/s por defecto. Con la pausa automática ya no hay riesgo, pero en el guiado
  podría empezar a 1 min/s.
- **Pesada**: escribir los kilos a mano además de los botones (+10, +1…), como en una báscula real con tara.
- **Lote normal sin pistas**: valorar que, con las pistas ocultas, el informe de QA dé un sello o una misión aparte.
- **Decidir con Victor** el verde del símbolo de válvula abierta (ya pendiente en CLAUDE.md); la leyenda ya no depende del color.
- **Móvil**: no se ha revisado a fondo (la app se usa en ordenador); la tarjeta y los mandos se apilan, y «Ir a…» ayuda más todavía.
- La etiqueta «Partida: 100 kg de 4-aminofenol» y el resto de datos siguen siendo los del motor; ningún dato técnico
  nuevo se ha añadido fuera de lo que ya decían las lecciones del repositorio.
