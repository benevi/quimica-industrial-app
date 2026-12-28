# CLAUDE.md

Contexto para Claude Code. Léelo antes de trabajar en este repositorio.

## Qué es este proyecto

**Aula de Química Industrial**: app web para aprender química desde cero (teórica, industrial y de laboratorio)
hasta el trabajo diario en una planta de principios activos farmacéuticos (API, *Active Pharmaceutical Ingredient*).
Tiene tres partes:

1. **Aula**: lecciones cortas con idea clave, ejemplo de planta, qué verías en la hoja de producción,
   vocabulario ES-EN y test. Temario alineado con los ciclos de FP de grado superior (Química Industrial,
   Laboratorio de Análisis y Control de Calidad, Fabricación de Productos Farmacéuticos).
2. **Simulador de planta**: un solo simulador de lote, de principio a fin: una planta de vidrio en 3D (rediseño pedido
   por Victor el 6/12/2026, `docs/plan/reactor-vidrio.md`) con el reactor vitrificado R-501, desde las comprobaciones
   previas hasta el producto seco en el filtro-secador FN-551, siguiendo la hoja de producción (*batch record*) de 18
   pasos, siempre a la vista, y registrando datos según GMP y ALCOA+, con alarmas, averías y revisión de calidad.
   Aparte, como ejercicio, la auditoría de hojas.
3. **Certificaciones**: preparación de certificaciones oficiales (exámenes, simulacros, autoevaluación de
   unidades de competencia, supuestos prácticos). El simulador de ERP tipo SAP se retiró el 6/12/2026 por petición de Victor (no se parecía al
   SAP real): de SAP solo queda la preparación teórica de C_TS422 y las rutas oficiales de SAP Learning.

## Para quién es (el usuario)

- Victor empieza como **operador de planta** en una empresa de principios activos farmacéuticos y **no sabe química**.
- Tiene un grado superior en **desarrollo web**: entiende código, repos y despliegues.
- Su planta tiene **reactores, centrífugas, secaderos y filtros**: prioriza esos equipos en lecciones y simulador.
- Usa la app en local desde el ordenador.

## Reglas del proyecto

- **Idioma**: todo en español, con el término técnico en inglés al lado la primera vez (p. ej. «hoja de producción (*batch record*)»).
- **Nivel**: formación completa y extensa, como un título oficial. Nada superficial. El contenido es siempre
  didáctico y parte de cero: se da por hecho que quien lee no sabe nada de química.
- **Dos ediciones** (decisión de Victor, noviembre de 2026):
  1. **Edición completa** (esta, la que se está construyendo): solo para Victor, con mucho contenido, para estudiarlo
     todo en profundidad. Es la prioridad. La auditoría de noviembre de 2026 midió 27 horas de estudio frente a las
     610 del certificado QUIE0108 y las 2000 de un ciclo de FP: hay que ampliarla, empezando por reactores,
     centrífugas, filtros y secaderos.
  2. **Edición de operador** (empezada el 23/11/2026 con el ok de Victor; **retirada el 2/12/2026**: Victor presenta a la
     empresa la edición completa, publicada en https://aula-quimica-industrial.netlify.app): una versión aparte con solo lo imprescindible
     para trabajar como operador de planta, pensada para presentarla a la empresa de Victor y, si les gusta, que la
     usen las nuevas incorporaciones. Vive en `operador/` (ver `docs/edicion-operador.md`): 12 etapas del proceso,
     las lecciones del temario con ajustes de texto, sin simuladores, SAP, certificaciones ni
     simulaciones PhET (licencia no comercial), y sin nube. Los vídeos de YouTube solo se enlazan, no se insertan. Sigue valiendo la regla de confidencialidad: nada de datos,
     documentos ni procedimientos reales de la empresa salvo que la empresa los aporte y lo autorice por escrito.
     Tampoco sale el nombre de Victor.
- **Simulador de planta, lo más realista posible y que se entienda** (peticiones de Victor de noviembre y del
  6/12/2026): el objetivo es practicar lo más cerca posible de su planta, que es de **vidrio**: reactor vitrificado
  R-501 con camisa, esferas de vidrio graduadas HV-511 y HV-512 (se llenan con vacío, descargan por gravedad, no
  aguantan presión), condensador de vidrio E-521 con tubos de vidrio SG-522 y SG-523, receptor D-524, servicios
  directos en la camisa (vapor con reductora, agua de torre y nitrógeno; **sin glicol ni TCU**: el cambio de servicio
  se hace a mano, cerrando, drenando y soplando con N₂), válvulas de campo manuales y tres reguladoras (PCV-501,
  TV-501, FV-511), y descarga al filtro-secador FN-551 o a la centrífuga C-552 con aguas madres a T-541. Modelo
  físico creíble (Q = U·A·ΔT con tiempos reales, presión con temperatura, nitrógeno y vacío, acumulación de reactivo,
  choque térmico y estática en el vidrio), secuencia completa de 18 pasos con su hoja y averías realistas. Pantalla
  3D donde se pulsa sobre el equipo y cada paso dice qué tocar y por qué (Victor rechazó el sinóptico P&ID anterior:
  «no se entiende nada»). Los números tienen que cuadrar entre sí y con las lecciones (`docs/simulador-vidrio.md`).
  Desde el 7/12/2026 (decisión de Victor, `docs/plan/simulador-aspirina.md`) el lote es de **ácido acetilsalicílico**
  (AAS): ácido salicílico y anhídrido acético en ácido acético, con química y datos públicos reales; las cantidades, los
  límites de la «SOP», los tiempos y los códigos de equipo siguen siendo ficticios, y la pantalla de inicio dice
  «Proceso didáctico inspirado en la síntesis publicada del ácido acetilsalicílico. No es un procedimiento de
  fabricación». La empresa de Victor no fabrica AAS.
  Desde el 8/12/2026 (petición de Victor) se puede elegir al empezar un segundo lote, de **paracetamol**: 4-aminofenol y
  anhídrido acético en agua, con 16 pasos (sin destilación ni antidisolvente: el paracetamol cristaliza solo en el agua al
  formarse). Mismas reglas que el AAS: química real y pública, cantidades, límites, tiempos y equipos ficticios, y la
  pantalla de inicio dice «Proceso didáctico inspirado en la síntesis publicada del paracetamol. No es un procedimiento de
  fabricación». La empresa de Victor no fabrica paracetamol ni 4-aminofenol.
- **Exactitud**: Victor **no puede revisar el contenido técnico**, así que cada dato, norma y cálculo se verifica con
  fuentes fiables (ICH, EudraLex, Farmacopea, CLP/REACH, BOE para títulos de FP, fabricantes) antes de escribirlo.
  Si algo no se puede verificar, no se inventa: se dice.
- **Confidencialidad**: no uses documentos, procedimientos, hojas de producción, nombres de equipos ni datos reales de la
  empresa de Victor. Todo proceso, producto, receta y código de equipo es **ficticio** (p. ej. FX-101, FD-401), salvo
  la química y el producto de los lotes del simulador de planta (AAS y paracetamol, ver arriba), que son reales y públicos; sus cantidades,
  límites, tiempos y equipos siguen siendo ficticios.
  En planta manda siempre el procedimiento vigente (SOP).
- **Imágenes y vídeos**: solo material con licencia libre (Wikimedia Commons, UNECE para pictogramas GHS, ISO 7010)
  o vídeos de fuentes fiables, con créditos en `src/content/media.ts`.
- **Publicar** (Netlify u otro hosting) o cualquier paso irreversible: solo con el ok explícito de Victor.
  No inscribir ni pagar nada en su nombre.
- **Base de datos**: el progreso en la nube vive en un proyecto de Supabase compartido con otra app de Victor
  (proyecto `kultura-test`). Cambios de esquema **solo en tablas `aula_*`**; no toques las demás tablas.
  Al crear cuenta, un trigger de la otra app crea un perfil en `public.users`: es esperado.
- Nunca subas claves al repo. Van en `.env.local` (ignorado por git).

## Comandos

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # build de producción
npm run lint
npx tsc --noEmit       # tipos

# Comprobaciones de contenido (ejecuta la que toque según lo que cambies)
npm run gen:catalog    # regenera el catálogo ligero (se hace solo antes de dev y build)
npm run check          # catálogo al día y tests de lecciones: respuestas numéricas coherentes, slugs únicos
npm run check:certs    # bancos de preguntas, simulacros y supuestos de certificaciones
npm run check:repaso   # tarjetas de repaso y fichas FDS
npm run check:media    # imágenes y vídeos: archivo existe y tiene créditos
npm run check:cloud    # lógica de sincronización con la nube (src/lib/cloud.ts)
npm run check:sim      # auditoría de hojas, reactores anteriores, botones «Practicar» y misiones de planta (planta de vidrio y R-204)
npm run check:sim-vidrio # simulador de planta (planta de vidrio, R-501): lote bueno por los dos destinos, errores, averías, nota, prácticas cortas y balance (src/sim/vidrio)
npm run check:sim-v2   # reactor R-204 v2 (solo partidas antiguas): lote completo, errores, averías y misiones (src/sim/reactor/v2)
npm run check:problemas # banco de problemas: cada generador da cuentas coherentes (src/problemas)
npm run check:operador # edición de operador: índice, ajustes, textos, licencias y que no cargue simuladores ni SAP

# Edición de operador (carpeta operador/)
npm run dev:operador   # http://localhost:3001
npm run build:operador
npm run export:operador  # web estática en operador/out (ya no se publica)
npm run export:completa  # web estática de la edición completa en out/ (lo que se publica en Netlify)
npm run export:pages     # la misma web con el prefijo /quimica-industrial-app, para GitHub Pages (rama gh-pages)
```

Antes de dar un cambio por terminado: `npm run lint`, `npx tsc --noEmit`, los `check:*` afectados y `npm run build`
(y `npm run build:operador` si tocas lecciones de la edición de operador, componentes compartidos o `operador/`).
El CI de GitHub (`.github/workflows/ci.yml`) ejecuta todo eso en cada PR y en cada cambio de `main`: un PR en rojo no se fusiona.

Variables de entorno (opcionales, solo para la nube): copia `.env.example` a `.env.local` y rellena
`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clave *publishable*, nunca la *service_role*).
Sin ellas la app funciona igual y guarda el progreso en el navegador.

## Dónde está cada cosa

Stack: Next.js 15 (App Router) + React 19 + Tailwind 4 + TypeScript. Contenido como datos TS, sin backend propio.

- `src/app/`: páginas. Rutas principales: `/` (Hoy), `/operador`, `/temario`, `/nivel/[n]`, `/leccion/[slug]`, `/mapa`,
  `/glosario`, `/simulador` (la planta de vidrio; + `/simulador/auditoria`; `/simulador/r204` y `/simulador/reactor-v1` solo para partidas antiguas; `/simulador/reactor` y `/simulador/nutsche` solo redirigen a `/simulador`), `/sap` y `/sap/examen` (solo redirigen a Certificaciones), `/calculadoras`, `/tarjetas`,
  `/repaso`, `/problemas`, `/fds` (+ `/fds/[id]`), `/certificaciones` (+ `/certificaciones/[id]`), `/examen/[modulo]`, `/simulacro/[mock]`,
  `/supuesto/[caso]`, `/autoevaluacion/[uc]`, `/casos` (+ `/casos/[id]`, «¿Qué harías si…?»), `/progreso`, `/creditos`.
- `src/content/`: lecciones, en `nivelN.ts`; las largas van cada una en `nivelN-tema.ts`; 123 lecciones en 22 niveles, 0–21,
  unas 75 horas. Desde el 6/12/2026 (`docs/revision/auditoria-contenido-2026-12.md`) cada tema es una sola lección con lo
  esencial arriba y, tras la marca «**A fondo.**», el tema con calma; el campo `esencial` dice cuánto dura lo esencial, su
  resumen y cuántas preguntas del test son suyas (la edición de operador solo muestra esa parte). Las lecciones retiradas
  están en `retiradas.ts` (slug viejo, lección que lo recoge o null): `/leccion/<viejo>` redirige y `src/lib/progress.ts`
  pasa su progreso; no se borran entradas ni se reutiliza un slug retirado. Tipos en `types.ts`,
  bloques de la ruta en `blocks.ts`, índice en `index.ts`. Las páginas del navegador no importan `@/content` (pesa más de
  1 MB): usan `catalog.ts` (título, nivel, minutos, resumen) y `terms.ts`, generados en `*.generated.json` por
  `scripts/gen-catalog.mjs`. Las certificaciones usan `certs/summary.ts` para contar preguntas sin cargarlas. El contenido de `src/content` manda sobre `docs/temario.md`
  si no coinciden.
  - `operador.ts`: ruta corta del operador (34 lecciones en 7 etapas). Al añadir lecciones clave para el turno, valora sumarlas.
  - `tarjetas.ts`: tarjetas de repaso (ids estables, no renombrar; añadir con id nueva).
  - `casos-planta.ts`: casos «¿Qué harías si…?» de la planta de vidrio (decisiones seguidas con la explicación de cada
    opción; ids estables, progreso en `quimica-app:casos-planta:v1`; añadir al final). `check:sim` comprueba ids, lecciones
    enlazadas y que la buena no sea casi siempre la opción más larga ni la más corta.
  - `equipos-planta.ts`: los 14 equipos del mapa de planta (`/mapa`) con sus piezas numeradas; los dibujos SVG están en
    `src/components/mapa/dibujos.tsx` (ver `docs/diseno.md`); la centrífuga, el reactor y el filtro-secador tienen además un modelo 3D hecho con código (`base3d.tsx`, `ciclos.ts` y un archivo por equipo).
  - `fds.ts`: fichas de datos de seguridad ficticias; frases H/P con el texto oficial CLP.
  - `siglas.ts`: significado de las siglas, en el glosario y el buscador. Una sigla nueva en una lección se explica la
    primera vez que sale en esa lección y, si se va a repetir en otras, se añade aquí.
  - `media.ts`: imágenes (`public/media`), señales ISO 7010, vídeos por lección (`lessonMedia`), luz y texturas CC0 de la planta en 3D (`texturas3d`, archivos en `public/planta`).
- `src/sim/`: `audit.ts` (hojas del FX-101 con errores para auditar, `AUDIT_CASES`), `misiones.ts` (cómo se cumple cada
  misión de planta: `misionesLoteVidrio` para la planta de vidrio, `misionesLoteR204` para partidas antiguas) y el motor
  del simulador de planta en `vidrio/`. El «Lote completo» FX-101 (`engine.ts`) y el Nutsche FD-401 (`nutsche.ts`) se
  retiraron el 5/12/2026; sus claves viejas (`quimica-app:simulador:v1`, `quimica-app:nutsche:v1`) ya no se leen.
  `vidrio/`: planta de vidrio (simulador v3, diciembre de 2026; especificación en `docs/plan/reactor-vidrio.md`, modelo y
  origen de cada número en `docs/simulador-vidrio.md`). API pública en `index.ts` (`nuevoLote`, `avanzar`, `actuar`,
  `lecturas`, `PASOS`, `AVERIAS`, `revisar`…): reactor vitrificado R-501, esferas HV-511/HV-512, condensador E-521,
  receptor D-524, camisa con vapor, agua de torre y N₂ directos, FN-551 y C-552; 18 pasos, 16 averías, operador
  automático (`operador.ts`: `loteBueno` y errores de libro) para las pruebas. Lote de AAS desde el 7/12/2026 (fuentes de
  la química en `docs/fuentes/simulador-aspirina.fuentes.md`) y, desde el 8/12/2026, de paracetamol a elegir (16 pasos,
  15 averías; `productos.ts` describe los dos lotes, `claves(s)` da los componentes de la masa de cada uno, `pasosDe(s)`,
  `camposDe(paso, s)` y `averiasDe(producto)` sus pasos, casillas y averías; fuentes en
  `docs/fuentes/simulador-paracetamol.fuentes.md`). Guardado en `quimica-app:planta-vidrio:v2` (la v1, del
  producto ficticio anterior, ya no se lee; una partida sin `producto` se lee como lote de AAS)
  (preferencias de pantalla en `quimica-app:planta-vidrio-prefs`); pruebas en `npm run check:sim-vidrio`.
  Desde el 27/12/2026: nota de la revisión final por áreas con lo que se hizo bien y los tiempos frente al lote de
  referencia (`nota.ts`), prácticas cortas que empiezan en un paso (`practicas.ts`) y 4 averías de la segunda mitad
  (válvula de fondo, tela del FN-551, centrífuga y vacío del secado).
  `reactor/v2/`: reactor R-204 v2, ahora solo en `/simulador/r204` para partidas antiguas (rediseño anterior;
  especificación en `docs/plan/reactor-v2.md`, parámetros y coherencia con las lecciones en `docs/simulador-reactor.md`):
  tanques de cabeza HT que cargan por gravedad al abrir su válvula (la carga la corta el operador; solo avisa), camisa
  monofluido con TCU y cascada, reacción con acumulación, lavados con decantación en el reactor o en la bola de fondo
  S-206, secado azeotrópico con la bola de cabeza S-204, concentración a vacío a D-204, cristalización con siembra,
  descarga a centrífuga C-215 o filtro FN-210 con aguas madres a T-208 y limpieza; válvulas con carrera, enclavamientos,
  permisivos, 21 averías, hoja de 21 pasos, tiempos reales (unas 25 h de planta) con aceleración y pausas; el lote
  siempre empieza por el principio (los puntos de partida de `tramos.ts` solo son para pruebas). Guardado en `quimica-app:reactor-r204:v2`; pruebas en `npm run check:sim-v2`. El reactor anterior
  (`reactor/model.ts`, `hoja.ts`) queda en `/simulador/reactor-v1` solo para partidas antiguas.
- `src/components/sim/`: pantalla del simulador de planta en `planta/` (inicio, juego con la hoja fija al lado, revisión
  final con las misiones; la escena 3D con react-three-fiber en `planta/escena/`), marco de las demás páginas del
  simulador (`SimModes.tsx`, `SimShell`), página que redirige en el cliente (`Redirige.tsx`, la web es estática),
  auditoría (`AuditMode.tsx`) y pantallas antiguas del R-204 en `reactor/v2/` y `reactor/`.
- `src/certs/`: certificaciones (`check:certs` falla si en un banco la correcta es la opción más larga en más del 50 % de las preguntas o mide más de 1,6 veces la siguiente). `misiones-planta.ts` (misiones de los simuladores, ids estables), `prep.ts` (temario oficial), `bancos/*` y `casos.ts` (**añadir solo al final**: el índice
  es el id del repaso), `data.ts`, `autoevaluacion.ts`, `useCertState.ts` (Leitner compartido con las tarjetas).
- `src/problemas/`: banco de problemas (`/problemas`). Cada tipo es un generador con semilla que da enunciado, respuesta y
  solución paso a paso; todos los datos van en el enunciado. Ids estables (se guardan en `quimica-app:problemas:v1`).
- `src/lib/`: `progress.ts` (progreso en localStorage), `backup.ts` (exportar/importar), `cloud.ts` (Supabase), `lectura.ts`
  (parte las lecciones de dos partes en «Lo esencial» y «A fondo» y saca el índice de apartados `###` del lateral).
- `src/components/shell/`: barra lateral y navegación. Una sección nueva se añade en `nav.ts` (también la encuentra el buscador).
- `src/components/ui/index.tsx`: piezas comunes (PageHeader, Card, btn.*, Bar, Status, Disclosure).
- `operador/`: edición de operador, una segunda app Next.js que usa `src/` (alias `@/`) y lo suyo (alias `@op/`).
  Índice en `operador/src/edicion.ts`, ajustes de texto de las lecciones en `operador/src/ajustes.ts`. Si cambias un
  componente compartido, comprueba las dos ediciones; lo que solo es de la completa (simuladores, nube, buscador, vídeos)
  va en un componente aparte (`Sidebar`/`SidebarFrame`, `Flashcards`/`FlashcardsBase`, `Quiz`/`QuizCore`,
  `LessonMedia`/`LessonImages`, `certs/pool`/`certs/fdsPool`). Si una lección de la edición deja de cuadrar con un
  ajuste, `check:operador` lo dice.
- `supabase/migrations/`: SQL de la tabla `aula_progreso` (con RLS).
- `scripts/`: los `check-*.mjs`. `scripts/blender/`: modelos 3D de la planta de vidrio (`.glb` en `public/planta`), hechos con Blender por código (cómo rehacerlos en `docs/plan/planta-vidrio-blender.md`).
- `docs/fuentes/`: tabla de fuentes de cada lección con parte «a fondo», afirmación por afirmación, con lo que se leyó en la
  página oficial, lo que solo se vio en el buscador y lo que se recalculó. Toda lección nueva lleva la suya. Las tablas
  de las lecciones retiradas el 6/12/2026 están en `docs/fuentes/archivo/`.

Convenciones:

- Claves de localStorage siempre con prefijo `quimica-app:` (así entran en la copia de seguridad).
- Accesibilidad: todo lo que se pulsa se usa también con teclado y muestra el foco; el estado nunca va solo por color
  (texto, forma o icono además); contraste AA en claro y oscuro (comprobado con axe-core en noviembre de 2026).
- Cabeceras de seguridad en `next.config.ts` (CSP): si se añade un servicio externo, hay que permitirlo allí.
- Toda página nueva empieza con `PageHeader` y sigue `docs/diseno.md`: plataforma de formación limpia y precisa (segundo
  rediseño, 29/11/2026, dirección «B · Plataforma» elegida por Victor): fondo gris muy claro, tarjetas blancas con borde
  fino, esquinas suaves y sombra ligera, un único acento azul cobalto, fotos de planta en portadas y etapas, Geist para
  todo y Geist Mono solo para códigos y valores. Ámbar solo dentro de los simuladores. Sin etiquetas en mayúsculas ni
  flechas «→» en los textos. Victor rechazó el verde y el rediseño anterior «mundo de planta» (no volver a él).
- Códigos de equipo y productos siempre inventados (salvo el AAS y el paracetamol del simulador de planta, con datos públicos).

## Documentos de referencia

- `docs/temario.md`: temario completo y su relación con los títulos de FP.
- `docs/diseno.md`: sistema de diseño de la interfaz.
- `docs/plan/plan-app-quimica-industrial.md`: plan original de la app (Aula + simulador).
- `docs/plan/reactor-vidrio.md`: especificación del simulador de planta actual (planta de vidrio) y `docs/simulador-vidrio.md`, su modelo.
- `docs/plan/simulador-lotes-gmp.md`: plan anterior de ampliación del simulador y bocetos en `docs/plan/bocetos-simulador/`.
- `docs/plan/certificaciones-y-sap.md`: ruta de certificaciones oficiales y SAP recomendada a Victor.

Los planes son de noviembre de 2026; parte ya está construida. Compara siempre con el código antes de suponer qué falta.

## Estado y pendientes (noviembre de 2026)

- Hecho: Aula con 123 lecciones y unas 75 horas (6/12/2026: se aplicó `docs/revision/auditoria-contenido-2026-12.md`, que
  unió cada lección corta con su «a fondo» y recortó o retiró lo que no servía a un operador; antes había 252 lecciones y
  unas 114 horas; temas que solo tienen parte larga: materiales y corrosión, hidrogenación, agitación, turno y factor humano, entre otros), ruta del operador,
  simulador de planta (la planta de vidrio en 3D, un solo lote del R-501 de principio a fin) y auditoría de hojas, certificaciones,
  tarjetas y FDS, imágenes y vídeos con licencia, rediseño de la interfaz, progreso en la nube con Supabase,
  accesibilidad AA y páginas ligeras. Auditoría de noviembre de 2026: fases 1 a 8 hechas (la 7, de contenido, se puede
  seguir ampliando).
- Simulador de planta (diciembre de 2026): es la planta de vidrio en `/simulador` (fases 1 a 3 de
  `docs/plan/reactor-vidrio.md`, apartado 7, hechas, y la 4: capturas del lote de AAS en `docs/plan/bocetos-simulador/vidrio-aas-*.jpg` y
  `docs/plan/revision-simulador-aas.md`; con el ok de Victor, publicado solo en GitHub Pages el 7/12/2026; Netlify sigue
  con la versión anterior). El R-204 v2 queda en `/simulador/r204` solo para
  partidas antiguas. Botones «Practicar» de las lecciones (`src/content/practica.ts`): todos llevan a `/simulador` y dicen
  en qué paso de los 18 se practica y, si toca, qué avería elegir al empezar (títulos exactos de `AVERIAS`; `check:sim`
  lo comprueba). Misiones de planta de QUIE0108 y GMP (lista en `src/certs/misiones-planta.ts`, comprobación en
  `src/sim/misiones.ts`): conservan sus ids y se cumplen con el lote de vidrio (`misionesLoteVidrio`, al abrir la revisión
  final); `pl-nutsche-relevo` quedó retirada. La preparación de certificaciones cuenta como práctica en planta un lote
  sin hallazgos críticos ni mayores (misiones `pl-r204-conforme` o `pl-lote-liberable`).
- Edición de operador: hecha la primera versión (12 etapas, 53 lecciones básicas (desde el 6/12/2026 solo con su parte esencial y sin lecciones de ampliación), glosario, tarjetas,
  fichas de seguridad y calculadoras). Ya no se publica (ver `docs/edicion-operador.md`); su dirección antigua redirige
  a la edición completa.
- Edición completa también en GitHub Pages (https://benevi.github.io/quimica-industrial-app/, 5/12/2026, ok de Victor,
  mientras Netlify no tenga créditos): `npm run export:pages` y subir `out/` a la rama `gh-pages`. Las imágenes de
  `public/` usan `pub()` de `src/lib/ruta.ts` para llevar el prefijo. Sin cabeceras CSP (Pages no las admite).
- Edición completa publicada en Netlify como web estática (proyecto `aula-quimica-industrial`, `npm run export:completa`,
  2/12/2026, ok de Victor), sin nube hasta que haya un proyecto de Supabase propio (el actual se comparte con otra app).
  Antes de presentarla: «Victor» ya no sale en los ejemplos (el operador es Raúl); PhET se mantiene por decisión de Victor
  aunque su licencia es no comercial. Revisión técnica de diciembre de 2026 en `docs/revision/`. Victor descartó la lección «Un lote de principio a fin».
- Pendiente además: biotecnología (módulos FP 1390/1393) queda fuera del
  temario; vigilar cuándo se publiquen como definitivos los borradores 2025 del Anexo 11, Capítulo 4 y Anexo 22 de EU GMP
  (a 28/12/2026 siguen siendo borradores en la página de EudraLex) y actualizar entonces `part-11-y-anexo-11`.
