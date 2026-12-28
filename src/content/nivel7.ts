import type { Lesson } from "./types";
import { espectroscopiaUvVis } from "./nivel7-espectroscopia";
import { cromatografiaPrincipios } from "./nivel7-cromatografia";
import { hplc } from "./nivel7-hplc";
import { cromatografiaDeGases } from "./nivel7-gc";
import { capaFinaAFondo } from "./nivel7-capafina";
import { potenciometriaConductimetria } from "./nivel7-potenciometria";

export const nivel7: Lesson[] = [
  espectroscopiaUvVis,
  cromatografiaPrincipios,
  hplc,
  cromatografiaDeGases,
  capaFinaAFondo,
  potenciometriaConductimetria,
  {
    slug: "otras-tecnicas",
    level: 7,
    order: 7,
    title: "Otras técnicas: DRX, RMN, masas, ICP",
    titleEn: "Other techniques: XRPD, NMR, MS, ICP",
    minutes: 10,
    summary: "Técnicas más especializadas que verás nombradas en especificaciones y certificados.",
    body: `
No tendrás que manejarlas, pero sí entender qué miden:

| Técnica | En inglés | Qué mide | Para qué se usa |
|---|---|---|---|
| Difracción de rayos X de polvo | *X-ray powder diffraction (XRPD)* | Cómo están ordenadas las moléculas en el cristal | Identificar el **polimorfo** |
| Resonancia magnética nuclear | *NMR* | Cómo están unidos los átomos | Confirmar la **estructura** de la molécula |
| Espectrometría de masas | *Mass spectrometry (MS)* | La masa de las moléculas y sus fragmentos | Identificar **impurezas** (a menudo acoplada a HPLC: LC-MS) |
| Plasma acoplado inductivamente | *ICP-MS / ICP-OES* | Metales a niveles de ppm o ppb | **Impurezas elementales** (ICH Q3D), restos de catalizador |
| Calorimetría diferencial de barrido | *DSC* | Calor absorbido o desprendido al calentar | Punto de fusión, polimorfos |
| Termogravimetría | *TGA* | Pérdida de peso al calentar | Disolventes y agua ligados al cristal |
| Difracción láser | *Laser diffraction* | Tamaño de partícula | Control de molienda (d10, d50, d90) |
| Rotación óptica / polarimetría | *Optical rotation* | Desvío de la luz polarizada | Pureza de un **enantiómero** |
| HPLC quiral | *Chiral HPLC* | Separa enantiómeros | Pureza **enantiomérica** |

### Metales: ICP y la guía ICH Q3D
Para medir metales, la muestra se digiere con ácido y la disolución se lleva a un **plasma de argón** muy caliente, donde se rompe en átomos. En el **ICP-OES** (*optical emission spectrometry*) se mide la luz que emite cada elemento; en el **ICP-MS** (*mass spectrometry*), los iones se cuentan por su masa, y llega a trazas mucho más bajas.

El caso típico de planta es el **paladio** que queda tras una reacción de acoplamiento (*coupling*) catalizada con paladio. La guía ICH Q3D de impurezas elementales lo pone en la **clase 2B** (se evalúa porque se añade a propósito) y le da una **exposición diaria permitida** (*permitted daily exposure*, PDE) por vía oral de **100 µg al día**. Para pasarla a una concentración, la opción 1 de la guía supone 10 g de medicamento al día: 100 / 10 = **10 µg/g**. La opción 2a divide la PDE entre la ingesta diaria máxima real del medicamento; con 2 g al día (valor de ejemplo), 100 / 2 = 50 µg/g.
`,
    plant: `
En el CoA del API (principio activo farmacéutico, *Active Pharmaceutical Ingredient*) lees "Forma cristalina por XRPD: conforme con la forma I". Significa que el producto ha cristalizado en la forma correcta. Por eso la cristalización tiene parámetros tan estrictos.
`,
    batchRecord: `
Ensayos especiales en el CoA final o en investigaciones de desviaciones.
`,
    terms: [
      { es: "Difracción de rayos X de polvo", en: "X-ray powder diffraction (XRPD)", def: "Técnica que identifica la forma cristalina." },
      { es: "Resonancia magnética nuclear", en: "Nuclear Magnetic Resonance (NMR)", def: "Técnica que determina la estructura de una molécula." },
      { es: "Espectrometría de masas", en: "Mass spectrometry (MS)", def: "Técnica que mide la masa de moléculas y fragmentos." },
      { es: "ICP-MS", en: "Inductively Coupled Plasma Mass Spectrometry", def: "Técnica para medir metales en muy baja concentración." },
      { es: "Polarimetría", en: "Polarimetry / optical rotation", def: "Medida del giro de la luz polarizada por sustancias quirales." },
    ],
    quiz: [
      {
        kind: "choice",
        q: "¿Qué técnica confirma la forma cristalina (polimorfo) del API?",
        options: ["Valoración de Karl Fischer","XRPD (difracción de rayos X)","Conductimetría de la disolución","pH"],
        answer: 1,
        explain: "La difracción de rayos X ve el orden de las moléculas en el cristal.",
      },
      {
        kind: "choice",
        q: "¿Qué técnica usarías para medir restos de paladio en el API?",
        options: ["Espectroscopia IR","ICP-MS","Cromatografía en capa fina","LOD"],
        answer: 1,
        explain: "ICP-MS mide metales a niveles muy bajos (ICH Q3D).",
      },
      {
        kind: "choice",
        q: "¿Qué técnica mide la pérdida de peso al calentar y sirve para ver disolvente o agua ligados al cristal?",
        options: ["TGA (termogravimetría)","Espectroscopia UV-Vis","Valoración ácido-base","Polarimetría a 20 °C"],
        answer: 0,
        explain: "La TGA registra cuánta masa se pierde a cada temperatura: típica para solvatos e hidratos.",
      },
    ],
  },
];
