# Experiencia de un usuario nuevo (diciembre de 2026)

Prueba de la edición completa como **principiante** (operador nuevo que no sabe química) y como **evaluador** (responsable de
formación que la mira en 10 minutos), en escritorio (1366 px) y en móvil (iPhone 13), con Playwright sobre `next dev`.
Recorrido: primera visita a la portada, primera lección con su test, vuelta a la portada, simulador desde la portada y desde
una lección, buscador, glosario, tarjetas, progreso, estados vacíos y con progreso, navegación entre lecciones y teclado.

## Hallazgos

### Graves

1. **La portada no decía qué es el aula ni para quién.** La primera visita se abría con «Empieza por aquí» y una lección.
   Un evaluador no sabía en 10 segundos qué tenía delante, cuánto contenido hay ni que existe un simulador.
2. **El simulador, lo más diferencial, quedaba escondido**: una tarjeta pequeña al final de la portada, igual que las calculadoras.
3. **«Mi progreso» no enseñaba el progreso.** La página era la de copia de seguridad y nube; en la web publicada (sin
   Supabase) además explica que «falta el archivo `.env.local`», un mensaje técnico para alguien que no es desarrollador.
   El pie de todas las páginas ofrecía «guardarlo en la nube», que en la web publicada no existe.
4. **Al terminar el test, el único paso era «Siguiente lección»**, sacaras 5 de 5 o 1 de 5. No proponía releer, ni repetir
   con intención, ni practicar en el simulador aunque la lección tuviera práctica en `practica.ts`.

### Medios

5. **La columna de la lección no se actualizaba al corregir el test** (seguía en 0/9 hasta recargar): cada componente leía el
   progreso solo al montarse. Lo mismo entre pestañas.
6. **No había «continúa donde lo dejaste»**: si abrías una lección larga «a fondo» y la dejabas a medias, la portada
   proponía otra.
7. **El botón «Corregir el test» aparecía desactivado sin decir por qué** (faltaban respuestas).
8. **En móvil no había índice de la lección** (la columna «En esta lección» solo sale desde 1280 px): para llegar al test
   había que recorrer toda la lección.
9. **Tablas de las lecciones en móvil**: se desplazan en horizontal pero no se podían alcanzar con el teclado
   (axe: `scrollable-region-focusable`, en `empieza-aqui`).

### Leves

10. «Las palabras con subrayado de puntos muestran su definición al pasar el ratón»: en móvil no hay ratón (sí funcionan al tocarlas).
11. En una lección abierta desde la ruta del operador, la barra lateral marca «Temario completo» (ver propuestas).
12. El indicador «N» de Next.js tapa «Mi progreso» en desarrollo; no sale en la web publicada.

Lo que ya funcionaba bien: buscador (Ctrl K, resultados claros), tarjetas (estado vacío que invita a empezar), ruta del
operador (etapa actual abierta, «te toca»), temario por bloques, migas y «volver» en móvil, salto al contenido y foco visible.

## Cambios hechos

- **Portada de bienvenida** (`src/app/page.tsx`) para la primera visita: qué es («Química desde cero para trabajar en una planta
  de principios activos»), para quién, cifras (252 lecciones, ruta de unas 8 horas, simulador con averías, vocabulario ES-EN) y
  tres caminos: ruta del operador (tarjeta principal con el único botón primario, «Empezar la primera lección»), simulador de
  planta y temario completo, con fotos. Debajo, «Cómo se aprende aquí» en tres pasos y acceso al buscador, glosario y certificaciones.
- **Portada con progreso**: «Continúa donde lo dejaste» si hay una lección abierta sin test corregido; si no, «Tu siguiente paso».
  «Cómo vas» enlaza a Mi progreso. El simulador pasa a una tarjeta ancha con foto, más tarjetas, problemas y calculadoras.
  Nueva clave `quimica-app:ultima-leccion:v1` (`src/components/course/lastLesson.ts`); no cambia ninguna clave existente.
- **Test** (`src/components/Quiz.tsx`): aviso de cuántas preguntas faltan; al corregir, el foco va al resultado y hay un
  veredicto según la nota (≥ 80 %, ≥ 50 %, < 50 %). Con nota baja el paso principal es «Volver a la idea clave» y repetir; con
  nota buena, la siguiente lección. Si la lección tiene práctica, «Practícalo antes de seguir» con el simulador o la incidencia.
  Al final de la ruta del operador, «volver a la ruta». `QuizCore` mantiene sus props (las nuevas son opcionales) y no importa
  `practica.ts`: la práctica la pasa `src/app/leccion/[slug]/page.tsx`, así la edición de operador no la carga.
- **Mi progreso** (`/progreso`, `src/components/course/ProgressOverview.tsx`): lecciones hechas, ruta del operador, acierto medio,
  «Para repasar» (tests por debajo del 60 % con «Repetir el test»), avance por bloques, últimas lecciones, práctica (tarjetas,
  simulacros, lote en curso) y «No lo pierdas». Estado vacío con «Empezar la primera lección». La copia y la nube pasan a
  `/progreso/copia` (mismo `BackupPanel`; solo cambian sus migas para volver a Mi progreso).
- **Pie** (`src/app/layout.tsx`): sin nube configurada dice «hacer una copia para no perderlo» y enlaza a `/progreso/copia`.
- **Progreso sincronizado** (`src/lib/progress.ts`): al guardar se avisa a todos los componentes de la página y a las demás pestañas.
- **Lección**: índice de pasos en móvil y portátil («Test de N preguntas» destacado), en una fila desplazable
  (`LessonJump`); se apunta la última lección abierta (`RememberLesson`); microtexto de los términos («al pasar el ratón, al
  tocarlas o con el tabulador»).
- **Tablas del texto** (`src/components/Markdown.tsx`): `tabIndex=0` para desplazarlas con el teclado.

Fuera de mi zona habitual he tocado tres líneas compartidas, todas compatibles con las dos ediciones: las migas de
`BackupPanel.tsx`, el aviso en `progress.ts` y el `tabIndex` de las tablas en `Markdown.tsx`.

## Comprobaciones

- axe-core (wcag2a, wcag2aa) en `/`, `/progreso`, `/progreso/copia`, dos lecciones (una con el test corregido), `/operador`,
  `/temario`, `/glosario`, `/tarjetas` y `/nivel/0`; claro y oscuro; escritorio y móvil; sin progreso y con progreso:
  **0 violaciones**.
- `npm run lint`, `npx tsc --noEmit`, `npm run check` y `npm run check:operador`: correctos. No se ha ejecutado `build`.

Capturas antes y después en `/tmp/claude-0/agente-ux/` (`antes-*.png`, `despues-*.png`).

## Propuestas (no hechas)

1. **Barra lateral según la ruta**: en una lección con `?ruta=operador`, encender «Ruta del operador» y no «Temario completo».
   Requiere leer la URL en `SidebarFrame` sin `useSearchParams` en el layout (rompería la exportación estática) o pasar la
   ruta por contexto.
2. **Mensaje de la nube en la web publicada** (`CloudPanel.tsx`): sin Supabase, ocultar la sección «Guardar en la nube» o
   decir solo «En esta versión el progreso se guarda en el navegador», sin hablar de `.env.local`.
3. **Pluralización** en `BackupPanel`: «1 lecciones completadas».
4. **Repaso de fallos de las lecciones**: hoy el repaso espaciado solo recoge preguntas de certificaciones; sumar las
   preguntas falladas en los tests de lecciones ayudaría a retener (necesita decidir ids estables por pregunta).
5. **Volver al punto exacto**: guardar también el paso de la lección (idea, planta, hoja…) para que «Seguir con la lección»
   lleve al apartado donde se dejó.
6. **Portada sin JavaScript**: la portada es de cliente y, hasta cargar el progreso, deja un espacio en blanco; se podría
   prerrenderizar la bienvenida y sustituirla si hay progreso (con cuidado de no dar un salto visual).
7. `FlashcardsBase.tsx` enlaza «copia de seguridad» a `/progreso`; mejor a `/progreso/copia`.
