import type { Lesson } from "./types";

export const materialYSeguridadLaboratorio: Lesson = {
  slug: "material-y-seguridad-laboratorio",
  level: 4,
  order: 1,
  title: "Material y seguridad en el laboratorio",
  titleEn: "Lab equipment and lab safety",
  minutes: 15,
  summary: "El material básico de un laboratorio químico y las normas para trabajar en él sin riesgos.",
  body: `
### Material habitual
| Material | En inglés | Para qué sirve |
|---|---|---|
| Vaso de precipitados | *Beaker* | Mezclar y calentar; **no** mide volúmenes con precisión |
| Matraz Erlenmeyer | *Erlenmeyer flask* | Valoraciones y mezclas con agitación |
| Matraz aforado | *Volumetric flask* | Preparar un volumen **exacto** |
| Probeta | *Graduated cylinder* | Medir volúmenes de forma aproximada |
| Pipeta aforada / graduada | *Volumetric / graduated pipette* | Medir y transferir volúmenes exactos |
| Bureta | *Burette* | Añadir volumen gota a gota en valoraciones |
| Embudo y papel de filtro | *Funnel, filter paper* | Filtrar |
| Vidrio de reloj | *Watch glass* | Pesar sólidos, cubrir vasos |
| Desecador | *Desiccator* | Guardar muestras sin humedad |
| Estufa / mufla | *Oven / muffle furnace* | Secar / calcinar a alta temperatura |
| Campana extractora | *Fume hood* | Trabajar con vapores sin respirarlos |
| Vial | *Vial* | Contener muestras pequeñas |

### Normas de seguridad
- **EPI** (equipos de protección individual) siempre: bata, gafas de seguridad y guantes adecuados al producto.
- **Campana** para disolventes volátiles, ácidos concentrados y productos tóxicos. El cristal frontal, lo más bajo posible.
- **Nunca pipetear con la boca**: se usan peras o pipeteadores.
- **Ácido sobre agua**, nunca al revés.
- No comer, beber ni guardar alimentos en el laboratorio.
- Todo recipiente **etiquetado**: contenido, concentración, fecha, quién lo preparó y caducidad.
- Conocer dónde están la **ducha de seguridad**, el **lavaojos**, los extintores y la salida.
- Residuos en sus **contenedores** (disolventes halogenados, no halogenados, ácidos, bases…), nunca por el fregadero salvo que el procedimiento lo permita.

### La vitrina de gases a fondo
La **vitrina de gases** (*fume cupboard*; en muchos laboratorios la llaman campana extractora, *fume hood*) es un recinto ventilado: el aire del laboratorio entra por la abertura frontal, arrastra los vapores hacia el fondo y un ventilador los saca por un conducto. La **guillotina** (*sash*) es la pantalla móvil que cierra esa abertura. Es una protección colectiva, y el Real Decreto 374/2001 (artículo 5) pone las medidas colectivas por delante de los equipos de protección individual.

La NTP 677 dice que quien más la estropea es el propio usuario. Sus reglas:

- Nunca trabajar con la extracción parada: mirar el indicador de caudal y que no esté en alarma.
- No usarla como almacén: dentro, solo lo indispensable, sin tapar el deflector trasero, la ranura del fondo por la que sale el aire.
- Trabajar a 15 o 20 cm como mínimo del plano de la abertura (la NTP 672 dice que nunca a menos de 10 cm), lo más abajo posible.
- Abrir la guillotina lo mínimo, por debajo de la altura máxima de trabajo, sin meter la cabeza y sin abrir a la vez las hojas vertical y horizontal.
- Pocas fuentes de calor y movimientos lentos: el calor y los brazos crean remolinos.
- Si falla la aspiración: cerrar la guillotina, avisar y señalizarla como averiada. Al acabar: limpiarla, cerrarla y dejarla en marcha hasta que salga la contaminación.

**Qué se comprueba.** La NTP 677 aconseja revisar cada semana el indicador de caudal y su alarma, y cada año medir la velocidad del aire en el plano de la guillotina: vitrina vacía, a su altura de trabajo, anemómetro calibrado de 0,1 a 2,0 m/s, una rejilla de puntos y al menos 60 s en cada uno. Con la velocidad media sale el caudal:

> Caudal (m³/s) = velocidad media (m/s) × superficie de la abertura (m²)

La nota pide además que el aire entre parejo: la media global, por encima del 80 % del valor fijado, y cada punto, por encima del 85 % de esa media.

**Qué velocidad.** No hay una cifra única. La NTP 646, de 2004, pide al ventilador al menos 0,3 m/s en la boca con la pantalla del todo abierta y recoge recomendaciones de varias fuentes entre 0,3 y 0,75 m/s según la toxicidad. La NTP 672 añade que nunca debe pasar de 1 m/s, porque crea remolinos y apaga mecheros. La NTP 1200, de 2024, recoge que el aire de la sala no debe pasar de 0,2 m/s a 400 mm de la guillotina: las corrientes le restan contención, y por eso la vitrina va lejos de puertas y pasillos. La cifra que vale en tu laboratorio es la del ensayo de recepción, que figura en la placa de la vitrina.

**Lo que no hace.** La NTP 1188 advierte que la vitrina de gases está pensada para gases: el polvo de un principio activo potente pide otra contención («Exposición a productos y contención»). Y la NTP 672 desaconseja las vitrinas de recirculación con filtro para volátiles muy peligrosos: no hay filtro universal.

### Riesgos típicos y sus medidas
| Riesgo | De dónde viene | Medida (NTP) |
|---|---|---|
| Cortes | Vidrio roto o forzado | Revisar y desechar piezas dañadas; guantes gruesos para desatascar (433) |
| Quemadura térmica | Placas, baños, estufa, mufla | Termostato de seguridad; guantes de calor (433) |
| Quemadura química | Salpicadura al trasvasar | Gafas o pantalla; guantes impermeables al producto (464) |
| Inhalación | Vapores de disolventes y ácidos | Trabajar en la vitrina; tapar los frascos (433, 464) |
| Incendio | Vapores de disolvente y una chispa | Sin llamas; calentar con baño; extintor y manta cerca (433, 464) |
| Reacción inesperada | Mezclar productos o residuos | Saber qué hay en cada envase; añadir despacio (464, 480) |
| Implosión | Vidrio a vacío | Vidrio de pared gruesa, red o cinta, romper el vacío despacio (464) |
| Electricidad | Aparatos y cables | Diferencial y toma de tierra; sin ladrones ni alargaderas fijas (433) |

Dos detalles que se olvidan:

- **El refrigerante.** Si se corta el agua, escapan vapores. La NTP 433 pide un sistema que corte el calor si falta el agua y tubos bien sujetos.
- **El orden del vacío.** Al destilar a vacío, primero el vacío y luego el calor; al acabar, enfriar y después dejar entrar el aire, porque el aire en un balón caliente puede inflamar el residuo (NTP 464).
`,
  plant: `
Llevas una muestra de producto húmedo al laboratorio. Te piden dejarla en la campana porque contiene diclorometano. Aunque sea poca cantidad, el vapor es nocivo: la campana lo extrae.
`,
  batchRecord: `
En el laboratorio no se usa la hoja de producción, sino **cuadernos de laboratorio**, hojas de trabajo analíticas o el LIMS (sistema de gestión de la información del laboratorio, *Laboratory Information Management System*), con las mismas reglas ALCOA+ (atribuible, legible, contemporáneo, original y exacto, más completo, coherente, duradero y disponible).
`,
  terms: [
    { es: "Matraz aforado", en: "Volumetric flask", def: "Matraz con una marca que indica un volumen exacto." },
    { es: "Bureta", en: "Burette", def: "Tubo graduado con llave para añadir líquido de forma controlada." },
    { es: "Campana extractora", en: "Fume hood", def: "Cabina ventilada para trabajar con productos volátiles o tóxicos." },
    { es: "Lavaojos", en: "Eyewash station", def: "Fuente para lavar los ojos en caso de salpicadura." },
    { es: "Desecador", en: "Desiccator", def: "Recipiente cerrado con desecante para mantener muestras secas." },
    { es: "Mufla", en: "Muffle furnace", def: "Horno de alta temperatura para calcinar muestras." },
    { es: "Vitrina de gases", en: "Fume cupboard / fume hood", def: "Recinto ventilado con abertura frontal por el que el aire arrastra gases y vapores hacia un conducto de extracción." },
    { es: "Guillotina", en: "Sash", def: "Pantalla móvil de la vitrina que regula la abertura de trabajo y protege de salpicaduras." },
    { es: "Deflector", en: "Baffle", def: "Panel del fondo de la vitrina que reparte la aspiración; no se tapa." },
    { es: "Implosión", en: "Implosion", def: "Rotura hacia dentro de un recipiente a vacío, que proyecta trozos de vidrio." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "Para preparar exactamente 100,0 mL de una disolución, ¿qué usas?",
      options: ["Un vaso de precipitados de 100 mL","Una probeta graduada de 100 mL","Un matraz aforado de 100 mL","Un Erlenmeyer"],
      answer: 2,
      explain: "El matraz aforado está calibrado para contener un volumen exacto.",
    },
    {
      kind: "choice",
      q: "¿Dónde se trabaja con un disolvente volátil y nocivo?",
      options: ["En la mesa, con gafas y guantes","En la campana extractora","Junto a una ventana abierta","En la estufa"],
      answer: 1,
      explain: "La campana extrae los vapores para que no los respires.",
    },
    {
      kind: "choice",
      q: "¿Dónde van los restos de diclorometano en el laboratorio?",
      options: ["Al fregadero con mucha agua","Al contenedor de halogenados","Al contenedor de disolventes no halogenados","A la basura"],
      answer: 1,
      explain: "El diclorometano lleva cloro: es halogenado y se gestiona aparte.",
    },
    {
      kind: "choice",
      q: "Vas a dejar una muestra con disolvente en la vitrina y ves el indicador de caudal en alarma. ¿Qué haces?",
      options: ["Dejo la muestra al fondo, que ahí aspira algo, y aviso luego","Abro del todo la guillotina para que entre más aire en la vitrina","No la uso, cierro la guillotina, aviso y la señalizo como averiada","Enciendo un ventilador delante de la vitrina para ayudar a la extracción"],
      answer: 2,
      explain: "La NTP 677: ante una anomalía en la aspiración, cerrar la guillotina, avisar a quien corresponda y señalizar la vitrina como fuera de uso. Nunca se trabaja con la extracción fallando.",
    },
    {
      kind: "number",
      q: "En la revisión anual se mide una velocidad media de 0,45 m/s en una abertura de 1,5 m de ancho por 0,4 m de alto. ¿Cuál es el caudal de aspiración en m³/h?",
      answer: 972,
      tolerance: 0.01,
      unit: "m³/h",
      explain: "Superficie: 1,5 × 0,4 = 0,6 m². Caudal: 0,45 × 0,6 = 0,27 m³/s. Por 3600 s que tiene una hora: 972 m³/h.",
    },
    {
      kind: "choice",
      q: "Un compañero trabaja en la vitrina con el vaso a 5 cm del borde, la guillotina subida del todo y la vitrina llena de frascos. ¿Qué está haciendo mal?",
      options: ["Todo: lejos del borde, guillotina baja y solo lo indispensable dentro","Solo la guillotina: lo demás no influye en cómo aspira la vitrina","Nada: mientras el ventilador funcione la vitrina protege igual","Solo los frascos: la distancia al borde da igual si hay aspiración"],
      answer: 0,
      explain: "La NTP 677 pide trabajar a 15 o 20 cm del plano de la abertura, abrir la guillotina lo mínimo y no usar la vitrina como almacén. Los tres fallos dejan escapar vapores.",
    },
    {
      kind: "choice",
      q: "Se rompe en la mesa un frasco pequeño de un disolvente inflamable. ¿Qué es lo correcto?",
      options: ["Recogerlo con serrín, que es lo que más absorbe, y tirarlo a la papelera","Esperar a que se evapore con la ventana cerrada para no extender el olor","Apagar llamas y chispas, absorber con el absorbente de la FDS y llevarlo a residuos","Echar agua abundante para diluirlo y empujarlo hasta el desagüe del suelo"],
      answer: 2,
      explain: "La NTP 725 pide actuar rápido con absorbentes adecuados, descarta el serrín para inflamables y manda lo usado a un recipiente de residuos. Antes, se eliminan las fuentes de ignición.",
    },
  ],
};
