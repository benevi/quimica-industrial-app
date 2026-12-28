# Revisión del simulador de planta con Victor (fase 4)

Fase 4 de `docs/plan/reactor-vidrio.md` (apartado 7): revisión con capturas y, con el ok de Victor, publicación.
Capturas del 7/12/2026, sacadas de la pantalla real (`/simulador`, build de producción, Chromium con WebGL por software)
con partidas del lote de AAS hechas por el operador automático (`loteBueno`) y guardadas en el navegador. Cada captura es
el principio del paso, con la guía paso a paso puesta.

| Captura | Qué se ve |
|---|---|
| `bocetos-simulador/vidrio-aas-00-inicio.jpg` | Inicio: destino, averías, guía y el aviso «Proceso didáctico inspirado en la síntesis publicada…» |
| `vidrio-aas-03-carga-acetico.jpg` | Paso 3: el PPV de ácido acético en el suelo, la pinza de tierra y el tubo buzo |
| `vidrio-aas-04-carga-solido.jpg` | Paso 4: el palé de 11 sacos de ácido salicílico y la boca de carga con barrido de N₂ |
| `vidrio-aas-05-calentar.jpg` | Paso 5: calentar por escalones de vapor (choque térmico del vidrio) |
| `vidrio-aas-07-adicion.jpg` | Paso 7: adición del anhídrido acético desde HV-511 con FV-511 y la camisa con agua de torre |
| `vidrio-aas-08-postreaccion.jpg` | Paso 8: una hora a 80 °C |
| `vidrio-aas-10-destilacion-vacio.jpg` | Paso 10: destilación a vacío con P-531, condensado por SG-523 a D-524 |
| `vidrio-aas-12-primera-agua-siembra.jpg` | Paso 12: primera agua desde HV-512 y siembra |
| `vidrio-aas-13-cristalizacion.jpg` | Paso 13: resto del agua y enfriamiento con agua de torre |
| `vidrio-aas-15-descarga-fn551.jpg` | Paso 15: descarga al filtro-secador FN-551 |
| `vidrio-aas-16-lavado-secado-fn551.jpg` | Paso 16: torta en el FN-551 (vista en corte), lavado y secado a vacío |
| `vidrio-aas-16-lavado-c552.jpg` | Paso 16 por el otro camino: la torta de la centrífuga C-552 pasada al FN-551 |
| `vidrio-aas-19-revision-calidad.jpg` | Revisión de calidad: lote conforme, 267,4 kg, 93,2 %, ácido salicílico libre 0,018 %, balance 0,00 % y misiones |

Comprobado al sacarlas: sin errores en la consola, la escena 3D carga en todos los pasos, la hoja, la guía, las
lecturas y la revisión final cuadran con `docs/simulador-vidrio.md`. Detalle menor visto: en algún paso la etiqueta
«Toca aquí» tapa parte de la ayuda de la esquina inferior izquierda (no impide pulsar).

## Lo que tiene que decir Victor

1. ¿Se entiende la pantalla y lo que toca en cada paso? (era el motivo del rediseño: «no se entiende nada»).
2. ¿Se parece lo bastante a su planta (vidrio, esferas, condensador, camisa con servicios directos, FN-551 y C-552)?
3. ¿Algo que cambiar antes de publicar?
4. Ok para publicar la edición completa con el simulador nuevo en Netlify (`npm run export:completa`) y en GitHub Pages
   (`npm run export:pages`, rama `gh-pages`). Sin ese ok no se publica nada.

Estado: Victor dio el ok el 7/12/2026 para publicar solo en GitHub Pages. Publicado ese día en
https://benevi.github.io/quimica-industrial-app/ (rama `gh-pages`, desde la rama de trabajo tras fusionar el PR #79).
Netlify no se ha tocado: sigue con la versión anterior.
