# Planta de vidrio: modelos de Blender en glTF (próxima sesión)

Decisión de Victor (7/12/2026): mejorar el aspecto del simulador 3D con modelos hechos en **Blender** y exportados a
**glTF (.glb)**, en otra sesión. Unreal se descartó: ya no exporta a web (el soporte HTML5 se retiró en Unreal 4.24)
y Pixel Streaming exige un servidor con GPU, que no cabe en una web estática (GitHub Pages, Netlify).

## Qué no cambia

El motor (`src/sim/vidrio/`), la hoja fija, la guía, las fichas, la mirilla con luz y las etiquetas
(`src/components/sim/planta/`). Solo cambia **cómo se dibujan** las piezas de `src/components/sim/planta/escena/`.

## Orden propuesto

1. **Luz y materiales** (lo que más se nota y menos cuesta). **Hecho el 7/12/2026**:
   - entorno HDRI de nave (Empty Warehouse 01, reducido a 512×256) para los reflejos; mientras llega se usa la sala
     genérica de three.js. El fondo sigue siendo el degradado oscuro (no se pinta la nave detrás);
   - texturas PBR CC0 de Poly Haven en `public/planta/` (752 KB en total): suelo de hormigón pintado (color
     desaturado, relieve y rugosidad), relieve y rugosidad de acero pintado para estructura, camisas y motores, y
     rayado fino en la rugosidad del acero sin pintar. Las texturas solo añaden detalle: el color de cada pieza y su
     rugosidad media son los de antes;
   - sombra de contacto bajo los equipos (`ContactShadows`, se calculaba una vez; desde el punto 5, luz precalculada);
   - código en `src/components/sim/planta/escena/texturas.ts`; créditos en `texturas3d` de `src/content/media.ts`,
     en `/creditos`, y `npm run check:media` comprueba que cada archivo de `public/planta` tiene su ficha;
   - pendiente si se quiere: hormigón para paredes (la escena no tiene paredes) y chapa lagrimada para la entreplanta
     (hecha en el punto 5);
   - capturas de antes (izquierda) y después (derecha) en `docs/plan/capturas-vidrio/luz-materiales-*.jpg`.
2. **Reactor R-501 y esferas HV-511/HV-512** como .glb hechos en Blender con su script de Python. **Hecho el
   7/12/2026**, siguiendo las fotos de referencia que mandó Victor (reactores vitrificados azules con la tapa sujeta
   por una corona de abrazaderas, estructura de tubo de inoxidable pulido y bridas azules en el vidrio):
   - el R-501 pasa a ser un **CE 6300** (dos piezas, tapa embridada con abrazaderas; ficha 3V Tech releída): 7590 L,
     camisa 695 L, 16,6 m², 8100 kg, turbina de 1100 mm. Cambiados `src/sim/vidrio/parametros.ts`, `planta.ts`, la
     guía y la documentación; `check:sim-vidrio` sigue en verde (la inertización baja de 36 a 32 min);
   - `scripts/blender/datos.mjs` saca las medidas de `disposicion.ts` (incluidas las bocas, `BOCAS_TAPA`) y
     `scripts/blender/planta_vidrio.py` genera `public/planta/r501.glb` (307 KB: brida de la tapa con 24 abrazaderas
     en la parte que no está cortada, tubuladuras azules con brida, contrabrida y abrazaderas, y el motorreductor
     M-501 con su linterna) y `public/planta/esfera.glb` (84 KB: bridas azules del cuello y la salida, aro con
     almohadilla y soporte de tubo pulido con riostras). Para rehacerlos:
     `node scripts/blender/datos.mjs > /tmp/datos.json` y
     `blender -b -P scripts/blender/planta_vidrio.py -- /tmp/datos.json public/planta` (Blender 4.0 de Ubuntu, con
     `apt-get install -y blender python3-numpy`);
   - `src/components/sim/planta/escena/modelos.ts` los carga sin Draco ni meshopt (irían a una CDN) y cambia sus
     materiales por los de `comun.ts` (inox, azul, azul_ptfe, junta, negro). Los nodos se llaman `R-501`, `M-501` y
     `esfera`, y se pulsan como antes;
   - en código: tapa y parte alta del R-501 en azul, turbina de 1100 mm y pilares, barandillas y pórtico de
     inoxidable pulido;
   - la iluminación precalculada se hizo después (punto 5).
3. **Capturas de antes y después** para Victor (`docs/plan/capturas-vidrio/blender-*.jpg`).
4. **Resto de equipos en el mismo estilo** (pedido por Victor el 7/12/2026). **Hecho el 7/12/2026**: el mismo script
   genera `public/planta/equipos.glb` (533 KB; con todo, `public/planta` pesa unos 1,7 MB), con un nodo por equipo
   que se pulsa como antes:
   - `E-521`, en las coordenadas del condensador (el código lo inclina): bridas azules en los extremos del vidrio y en
     la unión central de los dos tramos, placas tubulares, cabezales abombados de inoxidable con sus tornillos y las
     tubuladuras del agua de torre, y bridas azules con contrabrida en las bocas de vapores, venteo y salida;
   - `E-521-bastidor`, en coordenadas de la escena: bastidor de tubo de inoxidable sobre la entreplanta con cruces de
     San Andrés, cunas y almohadillas azules bajo el vidrio;
   - `D-524`: bridas azules arriba y abajo del vidrio, fondo y tapa de inoxidable atornillados, bocas y soporte de tres
     patas de tubo pulido con topes azules;
   - `FN-551`: bridas de la placa filtrante y de la tapa (cortadas como el casco), patas, motorreductor azul de las
     palas, cilindros hidráulicos con su yugo, tubuladuras de la tapa, aro de la mirilla y boca de descarga; el casco
     pasa a inoxidable (sigue en color cobre con la camisa caliente);
   - `C-552`: bancada azul con amortiguadores, motor vertical azul con cubrecorreas, brida de la tapa, bisagra y bocas;
     el casco pasa a inoxidable;
   - `T-541`: casco de inoxidable, patas, refuerzos, boca de hombre con abrazaderas y tubuladuras;
   - `P-531`: bancada, cuerpo de inoxidable de la bomba de anillo líquido y motor azul con aletas; el ventilador que
     dice si está en marcha sigue en código, dentro de su tapa abierta;
   - en código: bridas azules en los tramos de vidrio SG-522, SG-523 y los goteos, y cuerpo de inoxidable en las
     válvulas (los volantes siguen siendo rojos o azules y giran como antes).
   Capturas de antes (izquierda) y después (derecha) en `docs/plan/capturas-vidrio/blender-equipos-*.jpg`.
5. **Luz precalculada y chapa de la entreplanta** (pedido por Victor el 7/12/2026). **Hecho el 7/12/2026**:
   - la entreplanta pasa de rejilla translúcida a **chapa lagrimada** opaca de 3 cm sobre vigas (perímetro, dos a lo
     largo y cuatro de través, dejando el hueco del reactor). Se pulsa como la entreplanta y tapa lo de debajo: las
     etiquetas de lo que queda tapado se esconden, y la cámara de cada equipo de abajo (`vistaDe`) se queda bajo la
     chapa para verlo. El botón «Ocultar la chapa» de la escena la esconde (deja las vigas) para ver la planta baja
     desde arriba; se guarda en las preferencias (`sinChapa`). El relieve de las lágrimas es una textura propia hecha por código
     (`scripts/blender/chapa.py` → `public/planta/chapa-normal.jpg`, 16 KB);
   - **luz precalculada** del suelo y de la chapa con Cycles a partir de la escena real: `npm run dev`,
     `node scripts/blender/exportar-escena.mjs /tmp/escena.glb` (abre `/simulador?hornear`, que deja exportar lo opaco
     de la escena a glTF) y `blender -b -P scripts/blender/hornear_luz.py -- /tmp/escena.glb public/planta`
     (minuto y medio). Las luces imitan las de `Escena.tsx` (dos soles y cielo). Sale `luz-suelo.jpg` y
     `luz-chapa.jpg` (en gris: 1 = como al aire libre), y `texturas.ts` multiplica por ellas la luz del suelo y de la
     chapa buscando cada punto por su x y su z (sin UV). Sustituye a la sombra de contacto. Si se mueven equipos, hay
     que volver a hornear;
   - el Blender de Ubuntu viene sin OpenImageDenoise: con el eliminador de ruido activo, Cycles devuelve negro (el
     script lo desactiva y suaviza la imagen él mismo);
   - capturas de antes (izquierda) y después (derecha) en `docs/plan/capturas-vidrio/luz-chapa-*.jpg`.

## Reglas

- Los nombres de las piezas dentro del .glb tienen que coincidir con los ids de `disposicion.ts` para seguir pulsando
  equipos y válvulas.
- Las partes que se animan (nivel de líquido, vórtice, agitador, gotas, volantes de válvula) siguen siendo geometría
  de código, o nodos con nombre que el código mueve.
- Peso total de los .glb por debajo de unos 5 MB, con compresión Draco o meshopt solo si three.js la carga sin CDN.
- Nada de rótulos, códigos ni detalles de la planta real de la empresa de Victor: todo es genérico y ficticio.
- En el entorno de la nube Blender se instala con el gestor de paquetes (`apt-get install -y blender`) y se usa sin
  ventana (`blender -b -P script.py`). Comprobar que la versión instalada exporta glTF.
- Comprobación: `npx tsc --noEmit`, `npm run lint`, `npm run check:sim-vidrio`, `npm run build` y capturas con
  Playwright a 1440×900.
