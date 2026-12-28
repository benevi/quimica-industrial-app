import type { Lesson } from "./types";

export const reactivosPatronesSoluciones: Lesson = {
  slug: "reactivos-patrones-soluciones",
  level: 4,
  order: 5,
  title: "Reactivos, patrones y soluciones",
  titleEn: "Reagents, standards and solutions",
  minutes: 15,
  summary: "Calidades de reactivos, patrones de referencia y cómo se preparan y etiquetan las soluciones.",
  body: `
### Calidades de reactivo (*reagent grade*)
- **Técnico** (*technical grade*): para usos generales.
- **Para análisis** (PA, *analytical reagent*; o *ACS*, si cumple las especificaciones de la Sociedad Química Estadounidense, *American Chemical Society*): pureza alta y certificada.
- **Para HPLC (cromatografía de líquidos de alta resolución, *high-performance liquid chromatography*) / GC** (cromatografía de gases, *gas chromatography*): disolventes con muy pocas impurezas que interfieran en el análisis.
- **Calidad farmacopea** (Farmacopea Europea, Ph. Eur., o de Estados Unidos, USP): cumple la monografía de la farmacopea.

### Patrones (*standards*)
- **Patrón de referencia primario** (*primary reference standard*): material de pureza muy alta y conocida, por ejemplo de la Farmacopea Europea (los distribuye la Dirección Europea de la Calidad del Medicamento y la Asistencia Sanitaria, EDQM) o de la USP.
- **Patrón secundario o de trabajo** (*working standard*): se calibra frente al primario y se usa en el día a día.

En HPLC, el resultado de la muestra se calcula comparándola con el patrón: si el patrón no es correcto, todos los resultados están mal.

### Soluciones valoradas (*standardized solutions*)
Una solución de NaOH "0,1 M" nunca es exactamente 0,1000 M. Se **valora** frente a un patrón primario y se calcula su **factor**:

> concentración real = concentración nominal × factor

Ejemplo: con factor 0,987, la concentración real es 0,1 × 0,987 = **0,0987 M**.

### Etiqueta de una solución preparada
Nombre y concentración · factor (si aplica) · fecha de preparación · **caducidad** · quién la preparó · referencia al registro de preparación.

### Caducidades
Reactivos, patrones y soluciones tienen fecha de caducidad o de **re-análisis** (*retest date*). Un reactivo caducado no se usa para análisis GMP (buenas prácticas de fabricación, *Good Manufacturing Practice*).

### Preparar disoluciones: tres cuentas
La idea: cuánta sustancia pura necesito y cuánto producto real la contiene. Son valores de ejemplo, salvo masas atómicas y fichas de la app.

**Cuenta 1. Desde un sólido puro: 500 mL de NaOH 0,1 mol/L.** Masa molar del NaOH con los valores de la tabla de la app: 22,990 + 15,999 + 1,008 = 39,997, unos 40,00 g/mol.

- Moles necesarios: 0,1 mol/L × 0,500 L = 0,0500 mol.
- Masa: 0,0500 × 40,00 = **2,000 g**.

Se disuelven y se enrasa a 500 mL en un matraz aforado. Sale «aproximadamente» 0,1 mol/L.

**Cuenta 2. Desde un sólido con pureza: disolución madre de un patrón.** Hay que preparar 250 mL de una disolución de 0,500 mg/mL del patrón de trabajo ficticio PT-KX9, cuya pureza en su certificado es 99,2 % (valor de ejemplo).

- Sustancia pura necesaria: 0,500 mg/mL × 250 mL = 125 mg.
- Como solo el 99,2 % es sustancia: 125 / 0,992 = **126,0 mg** de patrón.

Si se olvida la pureza, la disolución tiene un 0,8 % menos de lo que se cree, y el error pasa a todos los resultados.

**Cuenta 3. Desde un líquido concentrado: 1 L de HCl 1 mol/L desde ácido al 35 %.** La ficha CLORAC 35 de la app da una densidad de 1,17 kg/L. Masa molar del HCl: 1,008 + 35,45 = 36,46 g/mol.

- HCl puro necesario: 1 mol × 36,46 = 36,46 g.
- Ácido comercial que lo contiene: 36,46 / 0,35 = 104,17 g.
- En volumen: 104,17 / 1,17 = **89,0 mL** de ácido concentrado.

Primero agua en el matraz, después el ácido poco a poco y, ya frío, se enrasa a 1 L: siempre el ácido sobre el agua.

### Disoluciones valoradas y el factor
Una **disolución valorada** o **volumétrica** (*volumetric solution*, VS) es la de la bureta de una volumetría, como el NaOH 0,1 mol/L. El resultado del análisis sale directamente de su concentración.

La de la cuenta 1 no es exactamente 0,1000 mol/L: la pesada, la pureza real del sólido y el enrase tienen su error, y la sosa cambia con el tiempo (la ficha CAUSTIL 50 de la app recuerda que absorbe CO₂ del aire). No basta con la cuenta: hay que medirla.

**Valorar** o **normalizar** (*standardise*) es medir la concentración real haciendo reaccionar la disolución con una cantidad muy bien conocida de un **patrón primario volumétrico**. Para las bases, uno clásico es el **hidrogenoftalato de potasio** (*potassium hydrogen phthalate*, KHP), un sólido estable que se pesa con exactitud y que tiene un hidrógeno ácido: reacciona con el NaOH mol a mol.

El **factor** (*factor*) es el número que corrige la concentración nominal:

> factor = concentración real / concentración nominal

EudraLex 6.21 pide que en la etiqueta de una disolución volumétrica figuren la fecha de la última valoración y el último factor vigente. La OMS (10.6) pide nombre, molaridad, fecha de preparación, fecha de valoración, iniciales de quien hizo cada cosa y el factor, y recuerda que la disolución debe ser apta en el momento de usarla.

**Cuenta 4. Masa molar del hidrogenoftalato de potasio.** Su fórmula es KHC₈H₄O₄, es decir, C₈H₅KO₄. Con la tabla de la app:

| Elemento | Átomos | Masa atómica | Aporte |
|---|---|---|---|
| C | 8 | 12,011 | 96,088 |
| H | 5 | 1,008 | 5,040 |
| K | 1 | 39,098 | 39,098 |
| O | 4 | 15,999 | 63,996 |
| Total | | | **204,22 g/mol** |

Cuadra con un dato oficial: una norma federal de Estados Unidos (49 CFR 571.116) prepara un tampón 0,05 M disolviendo 10,21 g en 1 L, y 10,21 / 0,05 = 204,2 g/mol.

**Cuenta 5. El factor.** Se pesan 0,5106 g de KHP seco, se disuelven en agua y se valoran con el NaOH «0,1 mol/L». El gasto es 25,32 mL (valores de ejemplo).

- Moles de KHP: 0,5106 / 204,22 = 0,0025002 mol, es decir, 2,5002 mmol.
- Como la reacción es mol a mol, el NaOH gastado también son 2,5002 mmol.
- Concentración real: 2,5002 mmol / 25,32 mL = 0,09875 mol/L.
- Factor: 0,09875 / 0,1 = **0,9875**.

Se hacen varias valoraciones y se toma la media: con 0,9874, 0,9881 y 0,9869, la media es **0,9875**. Réplicas, diferencia admitida y frecuencia las fija el procedimiento. La masa se eligió para gastar unos 25 mL: 0,025 × 0,1 = 0,0025 mol de KHP, que son 0,0025 × 204,22 = 0,511 g.

**Cuenta 6. Usar el factor en un análisis.** El laboratorio valora la riqueza del intermedio ficticio AC-12 (masa molar 152,15 g/mol, reacción 1:1 con NaOH, valores de ejemplo). Muestra: 0,3020 g. Gasto: 19,65 mL de NaOH 0,1 mol/L con factor 0,9875.

- Moles de NaOH: 0,01965 L × 0,1 × 0,9875 = 0,0019404 mol.
- Masa de AC-12: 0,0019404 × 152,15 = 0,29524 g.
- Riqueza: 0,29524 / 0,3020 × 100 = **97,76 %**.

La técnica completa de la volumetría (indicador, blanco, punto final) está en «Volumetrías ácido-base», en el nivel 6.
`,
  plant: `
En el laboratorio de planta, la solución de HCl 1 M para ajustar pH en el control en proceso (IPC) tiene etiqueta con caducidad del 15/11/2026. Hoy es 18/11. No se usa: se prepara una nueva siguiendo el procedimiento.
`,
  batchRecord: `
- Lote y caducidad de reactivos y patrones en los registros analíticos.
- Factor de las soluciones valoradas usadas en los cálculos.
`,
  terms: [
    { es: "Reactivo para análisis", en: "Analytical reagent (AR, ACS)", def: "Reactivo de alta pureza certificada." },
    { es: "Patrón de referencia", en: "Reference standard", def: "Material de pureza conocida para comparar y calcular resultados." },
    { es: "Patrón de trabajo", en: "Working standard", def: "Patrón secundario calibrado frente a uno primario." },
    { es: "Factor", en: "Factor", def: "Relación entre la concentración real y la nominal de una solución valorada." },
    { es: "Fecha de re-análisis", en: "Retest date", def: "Fecha en la que un material debe volver a analizarse para seguir usándose." },
    { es: "Farmacopea", en: "Pharmacopoeia (Ph. Eur., USP)", def: "Libro oficial con especificaciones y métodos para sustancias farmacéuticas." },
    { es: "Patrón primario", en: "Primary reference standard", def: "Sustancia auténtica de alta pureza, demostrada con ensayos extensos o de una fuente oficial como una farmacopea." },
    { es: "Hidrogenoftalato de potasio", en: "Potassium hydrogen phthalate (KHP)", def: "Sólido estable usado como patrón primario para valorar bases; masa molar 204,22 g/mol." },
  ],
  quiz: [
    {
      kind: "number",
      q: "Una solución de NaOH nominal 0,5 M tiene factor 1,012. ¿Cuál es su concentración real?",
      answer: 0.506,
      tolerance: 0.001,
      unit: "M",
      explain: "0,5 × 1,012 = 0,506 M.",
    },
    {
      kind: "choice",
      q: "¿Qué es un patrón de referencia primario?",
      options: ["Cualquier reactivo de calidad para análisis con su certificado del proveedor","Un material de pureza muy alta y conocida, por ejemplo de una farmacopea","La primera muestra del primer lote validado, que se guarda como referencia","Un disolvente para HPLC"],
      answer: 1,
      explain: "Es la referencia con la que se compara todo lo demás.",
    },
    {
      kind: "choice",
      q: "¿Qué es un patrón de trabajo (secundario)?",
      options: ["Un patrón comprado a la farmacopea que se usa sin comprobarlo, tal como llega del proveedor","Un patrón caracterizado frente a uno primario, para el uso diario","El primer lote de producción","Un reactivo de calidad técnica que el laboratorio prepara y valora él mismo"],
      answer: 1,
      explain: "Ahorra patrón primario y mantiene la trazabilidad, porque se calibra frente a él.",
    },
    {
      kind: "number",
      q: "Valoras NaOH de concentración nominal 0,1 mol/L con 0,4084 g de hidrogenoftalato de potasio (204,22 g/mol, reacción 1:1). El gasto es 20,15 mL. ¿Cuál es el factor?",
      answer: 0.9925,
      tolerance: 0.002,
      unit: "",
      explain: "Moles de KHP: 0,4084 / 204,22 = 0,0019998 mol. Concentración real: 0,0019998 / 0,02015 = 0,09925 mol/L. Factor: 0,09925 / 0,1 = 0,9925.",
    },
    {
      kind: "number",
      q: "Quieres que la valoración de un NaOH 0,1 mol/L gaste unos 30 mL. ¿Cuántos gramos de hidrogenoftalato de potasio (204,22 g/mol, reacción 1:1) debes pesar?",
      answer: 0.6127,
      tolerance: 0.01,
      unit: "g",
      explain: "Moles: 0,030 L × 0,1 mol/L = 0,0030 mol. Masa: 0,0030 × 204,22 = 0,6127 g.",
    },
    {
      kind: "number",
      q: "Hay que preparar 250 mL de NaOH 0,5 mol/L a partir de NaOH sólido puro (40,00 g/mol). ¿Cuántos gramos se pesan?",
      answer: 5,
      tolerance: 0.01,
      unit: "g",
      explain: "Moles: 0,5 × 0,250 = 0,125 mol. Masa: 0,125 × 40,00 = 5 g.",
    },
    {
      kind: "number",
      q: "Necesitas 100 mL de una disolución de 0,200 mg/mL de un patrón cuya pureza en el certificado es 98,5 %. ¿Cuántos miligramos de patrón pesas?",
      answer: 20.3,
      tolerance: 0.01,
      unit: "mg",
      explain: "Sustancia pura: 0,200 × 100 = 20 mg. Con la pureza: 20 / 0,985 = 20,3 mg.",
    },
    {
      kind: "choice",
      q: "Vas a hacer un control en proceso con una disolución valorada. Su etiqueta da el factor, pero la fecha de la última valoración está vencida. ¿Qué haces?",
      options: ["La usas con el factor de la etiqueta, que sigue escrito","La usas con factor 1,000, que es lo más prudente","No la usas, avisas y lo anotas según el procedimiento","La mezclas con una disolución nueva para renovarla"],
      answer: 2,
      explain: "EudraLex 6.21 pide en la etiqueta la última fecha de valoración y el factor vigente; si está vencida, no es apta para usarse hasta que se valore de nuevo.",
    },
    {
      kind: "number",
      q: "Para 500 mL de HCl 0,5 mol/L partes de ácido clorhídrico al 35 % en masa, densidad 1,17 kg/L, masa molar 36,46 g/mol. ¿Cuántos mililitros de ácido concentrado necesitas?",
      answer: 22.26,
      tolerance: 0.01,
      unit: "mL",
      explain: "Moles: 0,5 × 0,5 = 0,25 mol; HCl puro 0,25 × 36,46 = 9,115 g; ácido comercial 9,115 / 0,35 = 26,04 g; volumen 26,04 / 1,17 = 22,26 mL.",
    },
  ],
};
