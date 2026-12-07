# Planta de vidrio: modelos de Blender en glTF (próxima sesión)

Decisión de Victor (7/12/2026): mejorar el aspecto del simulador 3D con modelos hechos en **Blender** y exportados a
**glTF (.glb)**, en otra sesión. Unreal se descartó: ya no exporta a web (el soporte HTML5 se retiró en Unreal 4.24)
y Pixel Streaming exige un servidor con GPU, que no cabe en una web estática (GitHub Pages, Netlify).

## Qué no cambia

El motor (`src/sim/vidrio/`), la hoja fija, la guía, las fichas, la mirilla con luz y las etiquetas
(`src/components/sim/planta/`). Solo cambia **cómo se dibujan** las piezas de `src/components/sim/planta/escena/`.

## Orden propuesto

1. **Luz y materiales** (lo que más se nota y menos cuesta):
   - entorno HDRI de nave industrial y texturas PBR CC0 de Poly Haven (acero galvanizado, acero pintado, suelo,
     hormigón), guardados en `public/` (la CSP solo admite 'self');
   - créditos en `src/content/media.ts` o en `/creditos`.
2. **Reactor R-501 y esferas HV-511/HV-512** como .glb hechos en Blender con su script de Python (para poder
   rehacerlos):
   - reactor BE 6300 con tapa y fondo abombados, bocas, bridas, motorreductor y camisa (medidas en
     `docs/fuentes/simulador-vidrio.fuentes.md`);
   - esferas de vidrio graduadas;
   - iluminación precalculada (*baked*) en una textura de oclusión.
3. **Capturas de antes y después** para Victor. Si le gusta, se hace el resto: condensador E-521, D-524, servicios,
   FN-551, C-552, válvulas y estructura.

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
