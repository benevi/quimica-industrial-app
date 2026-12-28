# Sistema de diseño del Aula

Objetivo: que un principiante sepa siempre **dónde está** y **qué hacer a continuación**, sin verlo todo a la vez.

Identidad (segundo rediseño, 29/11/2026: Victor eligió la dirección «B · Plataforma» entre tres maquetas): **una
plataforma de formación profesional, limpia y precisa**. Fondo gris muy claro, superficies blancas con borde fino,
esquinas suaves y una sombra muy ligera, tinta casi negra y **un único acento azul cobalto** para las acciones, lo actual
y lo hecho. El color lo ponen las **fotos de la planta** (portada de cada etapa y tarjeta de «tu siguiente paso»).
Sin verde (Victor lo rechazó). El ámbar queda solo dentro de los simuladores (casilla o paso que toca, alarmas de
prioridad media), como en planta. El rediseño anterior («mundo de planta»: papel de plano, barra lateral azul marino,
bloque amarillo, burbujas P&ID) se descartó porque no le gustó.

## Arquitectura

Barra lateral fija (`src/components/shell/Sidebar.tsx`, configuración en `src/components/shell/nav.ts`) con cuatro zonas:

- **Hoy** (`/`): una sola tarjeta con la siguiente lección, cómo vas y tres prácticas.
- **Aprender**: Ruta del operador, Temario completo (`/temario`), Mapa de planta, Glosario.
- **Practicar**: Simulador de planta (un solo lote del R-204, de principio a fin, sin pestañas de modos), Auditoría de hojas, Simulador ERP, Calculadoras, Tarjetas (+ repaso de fallos), Fichas de seguridad.
- **Certificarte**: Certificaciones (+ exámenes, simulacros, autoevaluación, examen ERP).
- Pie de la barra: Buscar (Ctrl K, también busca secciones) y Mi progreso.

## Tokens (src/app/globals.css)

| Uso | Clase Tailwind | Claro | Oscuro |
|---|---|---|---|
| Fondo de página | `bg-bg` | `#f6f7f9` | `#0e1118` |
| Superficie (tarjetas, barra lateral) | `bg-surface` + `border border-line` | `#ffffff` | `#161a23` |
| Relleno suave (cabeceras de tabla, vocabulario) | `bg-soft` | `#f2f4f7` | `#1d222d` |
| Texto / secundario | `text-ink` / `text-muted` | `#141a26` / `#586174` | `#e9ecf2` / `#a3abbb` |
| Acción, enlaces, «actual», hecho | `accent` (`bg-accent`, `text-accent`, `bg-accent-soft`); `ok` es el mismo azul | `#2447c9` | `#8fa7ff` |
| Solo simuladores: paso que toca, alarma media | `signal`, `signal-soft` | `#e0a100` | `#f2be35` |
| Error | `bad`, `bad-soft` | `#b42318` | `#f48a82` |
| Fondo de barras de progreso | `bg-track` | `#e1e5ec` | `#2c3342` |
| Radios | `--radius` 10 px (campos, tablas, elementos pequeños), `--radius-lg` 14 px (tarjetas), 9 px en botones, pastillas redondas | | |
| Sombras | `--shadow` (tarjetas), `--shadow-lift` (tarjeta de «tu siguiente paso», tarjeta que se pulsa al pasar el ratón) | | |

Los colores de bloque (`blockColor` en `src/content/blocks.ts`) solo se usan en marcas pequeñas, nunca como fondo.

**Tipografía** (`src/lib/fonts.ts`, la usan las dos ediciones):

- **Geist** para todo, títulos y texto, a 16 px. Títulos en seminegrita (600) con el espaciado algo cerrado.
- **Geist Mono** (`font-mono`, `.t-tag`) **solo** para códigos de equipo, lotes y valores de proceso (R-204, FX-101, 78,5 °C).
- Escala (razón 1,25): `.t-display`, `.t-h1` (título de página), `.t-h2` (sección), `.t-h3`, `.t-card` (títulos de
  tarjetas y de elementos de lista). Cifras tabulares (`tabular-nums`) en datos y tablas.

**Piezas propias** (en `globals.css`, capa `components`):

- `.bubble` — icono en baldosa: cuadrado redondeado con fondo `accent-soft` e icono o número en azul. Estados:
  `bubble-current` (anillo azul) y `bubble-done` (relleno azul con check).
- `.tag` — pastilla gris suave (palabras clave, «a fondo», tipo de examen).
- `.next-step` — tarjeta blanca elevada de «tu siguiente paso», con un filo azul a la izquierda y, en las portadas, una
  foto. Una por pantalla, como mucho. Dentro, un chip azul (`bg-accent-soft text-accent`, redondo) dice qué es.
- `.card-link` — tarjeta que se pulsa: al pasar el ratón se marca el borde y sube la sombra.

## Componentes comunes (src/components/ui/index.tsx)

- `PageHeader` — **toda** página empieza con él (el icono en baldosa a la izquierda del título, desde pantallas pequeñas): `crumbs` (migas, empezando en la zona: p. ej. `{href:"/certificaciones",label:"Certificaciones"}`),
  `title`, `en` (subtítulo en inglés), `lead` (una o dos frases: qué se hace aquí), `icon`, `actions` (como mucho un botón primario).
- `SectionTitle` — título de sección dentro de una página.
- `Card` — superficie base.
- `btn.primary` / `btn.secondary` / `btn.quiet` — clases de botón. Un solo `btn.primary` visible por pantalla.
- `Bar` — barra de progreso fina y redondeada. `Status` — pastilla de estado hecho / te toca / pendiente / error; el estado por defecto (sin empezar) no lleva etiqueta.
- `Disclosure` — plegable para detalles secundarios (cómo funciona, requisitos, fuentes, listas largas).

## Dibujos de equipos (Mapa de planta)

`/mapa` es una sección de la planta: una sala por etapa con su equipo dibujado y, al pulsarla, el equipo en corte con sus
piezas numeradas. Los dibujos son SVG hechos en código (`src/components/mapa/dibujos.tsx`, lienzo de 360 × 280 con el
suelo en y = 262) y los textos y posiciones de los números están en `src/content/equipos-planta.ts`; si se mueve una pieza
en el dibujo, hay que mover allí su punto. Colores `--dib-*` de `globals.css` (grises de acero, azul para líquidos, crudo
para sólidos, azul de acción para tela, malla, bolsas y flechas de caudal). Sin escala, sin ámbar y sin verde.

La centrífuga, el reactor y el filtro-secador tienen además un **modelo 3D** (pedido por Victor el 28/12/2026), hecho con
código (sólidos de revolución, sin modelos que descargar): se gira, se ve en corte, se separa en piezas y enseña el ciclo de
trabajo de su lección. Lo común está en `base3d.tsx` (materiales, corte, números, cámara, tuberías y válvulas); cada equipo, en
`Centrifuga3D.tsx`, `Reactor3D.tsx` y `FiltroSecador3D.tsx`; los pasos, en `ciclos.ts` (tener ciclo ahí es lo que da el botón
«Modelo 3D»), y los mandos, en `Visor3D.tsx`. three.js solo se carga al pulsar el botón. Los números son los mismos que los del
dibujo. En la camisa, el fluido caliente va en rojo suave y el agua en azul; el texto del paso dice siempre cuál es.

## Reglas

1. Una idea principal por pantalla. Lo secundario va plegado (`Disclosure`) o en otra página.
2. Nada de etiquetas en MAYÚSCULAS con letra espaciada encima de cada título. Frases en minúscula normal.
3. Nada de «→» pegado al texto de los enlaces; si hace falta, el icono `arrow` dentro de un botón.
4. Textos con verbo y en positivo: «Empezar el lote», no «Lote normal: empezar».
5. Términos técnicos en español con el inglés al lado (`en` del `PageHeader`, o `<span lang="en">`).
6. Ancho de lectura ≤ 70 caracteres (`max-w-[68ch]`) en párrafos largos.
7. Sin animaciones decorativas. Respeta `prefers-reduced-motion`.
8. Contraste AA en claro y oscuro; foco visible (global en `:focus-visible`).
9. No cambiar contenido, lógica, ids ni claves de `localStorage` (`quimica-app:*`): el progreso guardado debe seguir valiendo.
