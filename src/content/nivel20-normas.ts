import type { Lesson } from "./types";

export const part11YAnexo11: Lesson = {
  slug: "part-11-y-anexo-11",
  level: 20,
  order: 2,
  title: "Las normas: 21 CFR Part 11, Anexo 11 y guías de integridad de datos",
  titleEn: "The rules: 21 CFR Part 11, EU GMP Annex 11 and data integrity guidance",
  minutes: 20,
  summary: "Qué exige cada norma a un sistema informatizado GMP, punto por punto, y qué está cambiando.",
  body: `
### El mapa normativo
| Norma | De quién | Qué regula |
|---|---|---|
| **21 CFR Part 11** (1997) | FDA (agencia del medicamento), EE. UU. | Registros y firmas electrónicas |
| **Anexo 11** de las GMP (normas de correcta fabricación) de la UE (2011) | Comisión Europea (EudraLex vol. 4) | Sistemas informatizados en GMP |
| **ICH Q7**, apartado 5.4 | ICH, Consejo Internacional de Armonización (aplicada en la UE como GMP Parte II) | Sistemas informatizados en la fabricación de API (principios activos) |
| **MHRA** (agencia del medicamento británica) *GxP Data Integrity Guidance* (2018) | Reino Unido | Integridad de datos |
| **PIC/S PI 041-1** (2021) | Cooperación de más de 50 autoridades de inspección | Integridad de datos en fabricación (GMP) y distribución (*Good Distribution Practice*, GDP) |
| **FDA** *Data Integrity and Compliance With Drug CGMP* (2018) | FDA | Preguntas y respuestas sobre integridad de datos |
| **GAMP 5** (2.ª ed., 2022; buenas prácticas de fabricación automatizada) | ISPE (guía de la industria, no ley) | Cómo validar con un enfoque basado en riesgos |

GxP agrupa todas las buenas prácticas reguladas: fabricación, laboratorio, clínica, distribución.

Una planta europea de API que exporta a EE. UU. sigue la parte II de las GMP europeas (ICH Q7, apartado 5.4), con el Anexo 11 como referencia, y Part 11 para los registros electrónicos que piden las normas de la FDA o que se le envían.

### 21 CFR Part 11 en una tabla
**Subparte B, registros electrónicos.** El apartado **11.10** pide, para sistemas cerrados:

| Letra | Exigencia |
|---|---|
| (a) | **Validación** del sistema: exactitud, fiabilidad y capacidad de detectar registros alterados o no válidos |
| (b) | Poder generar **copias exactas y completas**, legibles y en formato electrónico, para la inspección |
| (c) | **Proteger** los registros durante todo el periodo de conservación |
| (d) | **Limitar el acceso** a personas autorizadas |
| (e) | **Audit trail** seguro, generado por el sistema, con fecha y hora; los cambios no ocultan lo anterior |
| (f) | Comprobaciones que obliguen a seguir la **secuencia** correcta de pasos |
| (g) | Comprobaciones de **autoridad**: cada usuario solo hace lo que su perfil permite |
| (h) | Comprobaciones del **dispositivo** de origen de los datos, cuando proceda |
| (i) | Personas con **formación** y experiencia adecuadas |
| (j) | Procedimientos escritos que hagan a cada persona **responsable** de sus firmas |
| (k) | Control de la **documentación** del sistema |

Además: **11.50** (la firma muestra nombre, fecha y hora, y significado) y **11.70** (la firma queda unida al registro y no se puede copiar a otro).

**Subparte C, firmas electrónicas.** **11.100**: cada firma es única de una persona y no se reasigna. **11.200**: las firmas no biométricas usan al menos **dos componentes** (por ejemplo, usuario y contraseña); en una sesión continua, la primera firma usa ambos y las siguientes al menos uno. **11.300**: controles de usuarios y contraseñas: combinación única, revisión periódica (por ejemplo, caducidad), anulación si se pierden y salvaguardas que detecten y avisen de intentos de uso no autorizado.

### Anexo 11 en una tabla
**Principio**: sustituir una operación manual por un sistema informatizado **no debe reducir** la calidad del producto, el control del proceso ni la garantía de calidad. La infraestructura informática se **cualifica**.

| Apdo. | Tema | Idea clave |
|---|---|---|
| 1 | Gestión de riesgos | En todo el ciclo de vida, según la seguridad del paciente, la integridad de datos y la calidad |
| 2 | Personal | Colaboración entre dueño del proceso, dueño del sistema, Personas Cualificadas (*Qualified Persons*) e informática |
| 3 | Proveedores | Acuerdos formales; evaluar al proveedor según el riesgo |
| 4 | Validación | Ciclo de vida documentado, requisitos de usuario, pruebas |
| 5 | Datos | Comprobaciones en el intercambio electrónico de datos |
| 6 | Comprobaciones de exactitud | Para datos críticos introducidos a mano |
| 7 | Almacenamiento | Protección y **copias de seguridad** comprobadas |
| 8 | Impresiones | Copias impresas claras; indicar si un dato cambió |
| 9 | Audit trail | Según el riesgo, con motivo del cambio; **revisado periódicamente** |
| 10 | Cambios y configuración | Control de cambios definido |
| 11 | Evaluación periódica | Confirmar que sigue validado |
| 12 | Seguridad | Controles físicos y lógicos de acceso |
| 13 | Incidencias | Registrar, evaluar e investigar la causa |
| 14 | Firma electrónica | Mismo efecto que la manuscrita, unida al registro, con fecha y hora |
| 15 | Liberación de lotes | Solo la Persona Cualificada libera, y queda identificada |
| 16 | Continuidad de negocio | Alternativas si el sistema cae, probadas |
| 17 | Archivo | Datos accesibles y legibles durante todo el periodo de conservación |

### Qué está cambiando
En **julio de 2025** la Comisión Europea publicó un **borrador** de un Anexo 11 mucho más extenso (más detalle en gestión de identidades y accesos, revisión del audit trail, seguridad, servicios en la nube y proveedores), junto con la revisión del Capítulo 4 (documentación) y un **Anexo 22 nuevo sobre inteligencia artificial**. La consulta pública cerró en octubre de 2025. **Mientras no se publique la versión final, sigue en vigor el Anexo 11 de 2011.** (Comprobado en la página de EudraLex el 28 de diciembre de 2026: el Anexo 11 y el Capítulo 4 vigentes siguen siendo los de enero de 2011 y no aparece ningún Anexo 22.) Para un principio activo, la norma europea obligatoria es la parte II (apartado 5.4, que reproduce ICH Q7); el Anexo 11 sirve de referencia. Cuando los borradores de 2025 pasen a ser definitivos, esta lección se actualizará.

### Registros híbridos, estáticos y dinámicos
- **Registro híbrido**: parte en papel y parte electrónica (un cromatograma impreso y firmado). El dato electrónico **se conserva igualmente**: la impresión no lo sustituye.
- **Registro estático**: un dato fijo, como el peso de una báscula.
- **Registro dinámico**: un dato que se puede reprocesar, como un cromatograma de HPLC (cromatografía de líquidos de alta resolución). Se guarda en formato **electrónico y reprocesable**, no como PDF.

### Qué cambia para ti en el turno
Hoy: usuario propio, firma con significado, motivo real en cada corrección, avisar de cada incidencia y ningún dato GMP fuera del sistema. Si los borradores se aprueban tal cual, notarás comentarios al reconocer alarmas críticas, reautenticación en cada firma y más controles de acceso. Cómo se aplica todo esto en tu planta, y desde cuándo, lo fija el procedimiento vigente (SOP): en planta manda siempre el SOP.
`,
  plant: `
Una inspección revisa el sistema de cromatografía del laboratorio. Pide ver el audit trail de un lote: encuentra que un analista reintegró un pico tres veces antes de obtener un resultado conforme, sin motivo registrado. El audit trail ha cumplido su función (Part 11, 11.10(e), pide registrar los cambios sin ocultar lo anterior, pero no pide motivo). El hallazgo es del **Anexo 11, apartado 9**, que exige documentar el motivo de cada cambio GMP, y además una posible manipulación de resultados (*testing into compliance*). Por eso QA (garantía de calidad) revisa el audit trail antes de aprobar cada resultado.
`,
  batchRecord: `
- Las firmas electrónicas muestran **nombre, fecha y hora, y significado** (11.50).
- Cuando el lote se libera con un sistema, el registro identifica a la persona que lo libera.
- Los informes impresos indican el sistema, la versión y si algún dato se modificó.
`,
  terms: [
    { es: "Registro electrónico", en: "Electronic record", def: "Cualquier información en formato digital que se crea, modifica, guarda o transmite en un sistema." },
    { es: "Sistema cerrado", en: "Closed system", def: "Sistema cuyo acceso controlan las personas responsables de sus registros (Part 11)." },
    { es: "Registro híbrido", en: "Hybrid record", def: "Registro con una parte en papel y otra electrónica." },
    { es: "Registro dinámico", en: "Dynamic record", def: "Dato que permite interacción o reprocesado, como un cromatograma." },
    { es: "Persona Cualificada", en: "Qualified Person (QP)", def: "Responsable legal de certificar la liberación de lotes en la UE." },
    { es: "Normas predicado", en: "Predicate rules", def: "Requisitos GMP de base (por ejemplo, 21 CFR 211) que dicen qué registros hay que tener; Part 11 dice cómo hacerlo en electrónico." },
    { es: "Borrador", en: "Draft", def: "Versión publicada para comentarios; no es obligatoria hasta que se apruebe la versión final con su fecha de entrada en vigor." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿Qué apartado de Part 11 exige un audit trail seguro y con fecha y hora?",
      options: ["11.10(a)","11.10(e)","11.50","11.300"],
      answer: 1,
      explain: "11.10(e): audit trail generado por el sistema; los cambios no deben ocultar la información anterior.",
    },
    {
      kind: "choice",
      q: "Según 11.200, ¿cuántos componentes como mínimo tiene una firma electrónica no biométrica?",
      options: ["Uno","Dos","Tres","Depende del usuario"],
      answer: 1,
      explain: "Dos componentes distintos, como usuario y contraseña.",
    },
    {
      kind: "choice",
      q: "¿Qué Anexo 11 está en vigor mientras no se publique la revisión final?",
      options: ["Ninguno","El de 2011","El borrador de 2025","Solo GAMP 5"],
      answer: 1,
      explain: "Un borrador en consulta no es obligatorio; sigue aplicándose la versión de 2011.",
    },
    {
      kind: "choice",
      q: "Un cromatograma se guarda solo como PDF y se borran los datos crudos. ¿Qué problema hay?",
      options: ["Ninguno: el PDF es legible, está firmado y no se puede modificar","Se pierde el registro dinámico: no se puede reprocesar ni revisar el audit trail","Que el PDF ocupa más espacio y hay que comprimirlo antes de archivarlo","Solo es un problema en EE. UU."],
      answer: 1,
      explain: "El original es el dato electrónico completo con sus metadatos; un PDF es una copia estática incompleta.",
    },
  ],
};
