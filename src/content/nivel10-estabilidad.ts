import type { Lesson } from "./types";

export const estabilidad: Lesson = {
  slug: "estabilidad",
  level: 10,
  order: 4,
  title: "Estudios de estabilidad",
  titleEn: "Stability studies",
  minutes: 12,
  summary: "Cómo se decide cuánto tiempo puede guardarse un API y en qué condiciones.",
  body: `
### Para qué
Un API (principio activo farmacéutico, *Active Pharmaceutical Ingredient*) puede **degradarse** con el tiempo por el calor, la humedad, la luz o el oxígeno. Los estudios de **estabilidad** fijan:
- El **periodo de reanálisis** (*retest period*) o la **fecha de caducidad** (*expiry date*).
- Las **condiciones de almacenamiento** (por ejemplo, "no conservar por encima de 25 °C, proteger de la luz").

### Condiciones (ICH Q1A(R2) y el nuevo ICH Q1)
La guía de estabilidad de referencia ha sido durante años la ICH Q1A(R2). El 17 de noviembre de 2026 la ICH aprobó una guía **ICH Q1** nueva que reúne y sustituye a las Q1A a Q1F y a la Q5C; en la Unión Europea entra en vigor el 10 de junio de 2027 (documento EMA/CHMP/ICH/130561/2025). Mantiene las condiciones de la tabla.

Se guardan muestras en **cámaras climáticas** y se analizan a intervalos (0, 3, 6, 9, 12, 18, 24, 36 meses…):

| Estudio | Condiciones típicas |
|---|---|
| Largo plazo (*long-term*) | 25 °C / 60 % HR (humedad relativa) o 30 °C / 65 % HR (ICH Q1A(R2)); para climas cálidos y húmedos (zona IVb) la OMS (Organización Mundial de la Salud) y el nuevo ICH Q1 usan 30 °C / 75 % HR |
| Intermedio | 30 °C / 65 % HR |
| Acelerado | 40 °C / 75 % HR durante 6 meses |

HR = humedad relativa (*RH, relative humidity*).

### Estudios de estrés y fotoestabilidad
Se somete el producto a condiciones duras (calor, ácido, base, oxidante, luz) para conocer **cómo** se degrada y comprobar que el método analítico detecta esos productos de degradación.

### Retest frente a caducidad
- **Reanálisis**: típico de los API. Pasada la fecha, el API puede usarse si se vuelve a analizar y cumple.
- **Caducidad**: típica de los medicamentos. Pasada la fecha, no se usa.

### Qué tiene que ver todo esto contigo
- **Qué lotes van a estabilidad.** Los primeros lotes comerciales, al menos uno al año y los que salgan de un cambio o una desviación importante. Puede tocarle a tu lote: la hoja te dirá que llenes envases de estabilidad.
- **Envase igual que el comercial.** El estudio vale para la bolsa y el bidón estudiados. Q1A(R2) pone las bolsas de plástico como ejemplo de envase **semipermeable** (*semi-permeable*): deja pasar el agua poco a poco. Otra bolsa, más fina o de otro material, puede dejar pasar más humedad u oxígeno, y los datos ya no la cubren.
- **Por qué no puedes cambiar bolsas o bidones.** Aunque falten bolsas y haya otras «parecidas» en el almacén, cambiarlas es un cambio de envase: pasa por el control de cambios («Control de cambios y gestión de riesgos») y lo decide Calidad. Si ya ha ocurrido, se abre una desviación.
- **Protecciones de la hoja.** Según ICH Q1B, el estudio de fotoestabilidad señala las precauciones necesarias en la fabricación: un «proteger de la luz» en tu hoja puede venir de ahí. Cúmplelo aunque el paso parezca corto.

Los números de esta lección son de ejemplo para entender. En planta manda siempre el procedimiento vigente (SOP): los lotes, envases, condiciones y fechas son los que digan tu hoja y tu sistema de calidad.
`,
  plant: `
En la etiqueta del API envasado verás "Fecha de reanálisis: 11/2028. Conservar por debajo de 25 °C, protegido de la luz y la humedad". Esas condiciones salen del estudio de estabilidad.
`,
  batchRecord: `
Fecha de fabricación, fecha de reanálisis y condiciones de almacenamiento en la etiqueta y en el CoA (certificado de análisis, *Certificate of Analysis*).
`,
  terms: [
    { es: "Estabilidad", en: "Stability", def: "Capacidad de un producto de mantener su calidad con el tiempo." },
    { es: "Periodo de reanálisis", en: "Retest period", def: "Tiempo durante el que un API puede usarse sin volver a analizarlo." },
    { es: "Fecha de caducidad", en: "Expiry date", def: "Fecha a partir de la cual el producto no debe usarse." },
    { es: "Humedad relativa", en: "Relative humidity (RH)", def: "Cantidad de vapor de agua en el aire respecto al máximo posible a esa temperatura." },
    { es: "Fotoestabilidad", en: "Photostability", def: "Capacidad de un producto de no cambiar de forma inaceptable al exponerse a la luz." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿Cuáles son las condiciones típicas de un estudio acelerado?",
      options: ["25 °C / 60 % HR","40 °C / 75 % HR","5 °C","−20 °C"],
      answer: 1,
      explain: "40 °C / 75 % HR durante 6 meses según ICH Q1A(R2).",
    },
    {
      kind: "choice",
      q: "Un API supera su fecha de reanálisis. ¿Qué se hace?",
      options: ["Se destruye siempre, porque ha caducado y ya no se puede usar","Se reanaliza; si cumple, se usa según el procedimiento","Se usa igualmente durante un mes de margen","Se cambia la etiqueta"],
      answer: 1,
      explain: "Para los API, el periodo de reanálisis permite reanalizar y seguir usándolo si cumple.",
    },
    {
      kind: "number",
      q: "Un API se fabricó en mayo de 2026 y tiene un periodo de reanálisis de 36 meses. ¿En qué año toca reanalizarlo?",
      answer: 2029,
      tolerance: 0.0001,
      unit: "año",
      explain: "36 meses = 3 años: mayo de 2026 + 3 años = mayo de 2029.",
    },
    {
      kind: "choice",
      q: "Envasando un lote faltan bolsas del código aprobado y en el almacén hay otras de otro proveedor, «iguales pero más finas». ¿Qué haces?",
      options: ["Las usas, porque una bolsa es una bolsa si el material es el mismo","Paras y avisas: cambiar el envase va por control de cambios","Las usas y lo apuntas en la hoja al final del turno","Pones dos bolsas finas en vez de una gruesa"],
      answer: 1,
      explain: "Los datos de estabilidad cubren el envase estudiado; una bolsa de plástico deja pasar agua y otra más fina puede proteger menos. Lo decide Calidad mediante control de cambios.",
    },
  ],
};
