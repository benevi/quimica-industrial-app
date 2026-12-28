import type { Lesson } from "./types";

export const validacionDeSistemas: Lesson = {
  slug: "validacion-de-sistemas",
  level: 21,
  order: 1,
  title: "Sistemas informatizados validados",
  titleEn: "Validated computerised systems",
  minutes: 12,
  summary: "Cómo se demuestra que un programa GMP funciona bien y protege los datos.",
  body: `
Un sistema informatizado que afecta a la calidad (LIMS, MES o sistema de ejecución de fabricación, ERP o sistema de gestión de la empresa, control de planta, software de un equipo de laboratorio) debe estar **validado**: demostrado y documentado que hace lo que debe.

### GAMP 5
Guía de la industria (ISPE), cuyo nombre significa buenas prácticas de fabricación automatizada (*Good Automated Manufacturing Practice*), para validar sistemas con un enfoque **basado en riesgos**: más pruebas donde más riesgo hay. Según los resúmenes públicos (la guía es de pago y no se ha podido leer), GAMP 5 clasifica el software en estas categorías; ya no usa la 2 (firmware) de GAMP 4:

| Categoría | Tipo | Ejemplo | Esfuerzo de validación |
|---|---|---|---|
| 1 | Infraestructura | Sistema operativo, bases de datos | Bajo |
| 3 | Software estándar no configurado | Firmware de una balanza | Bajo-medio |
| 4 | Software configurado | LIMS o MES configurados para la planta | Medio-alto |
| 5 | Software a medida | Programa desarrollado para la empresa | Alto |

### Ciclo de vida
Por orden: requisitos del usuario (**URS**), especificaciones, configuración o desarrollo, pruebas (IQ, de instalación; OQ, de funcionamiento; PQ, de prestaciones), informe de validación, uso con **control de cambios**, copias de seguridad, gestión de accesos y revisiones periódicas, y retirada (conservando los datos).

### Qué significa para ti
- Solo se usan **sistemas validados** y la versión aprobada.
- Si un sistema hace algo raro (calcula mal, se cuelga, muestra datos extraños), **se comunica**: puede ser una desviación.
- No se instalan programas ni se usan hojas de cálculo propias para datos GMP (sujetos a las normas de correcta fabricación) sin validar.

### El modelo en V
Cada especificación de la izquierda se comprueba con una prueba de la derecha:

| Especificación | Se comprueba con |
|---|---|
| URS (qué necesita el usuario) | **PQ / UAT**: el sistema funciona en el proceso real, con usuarios reales |
| FS (qué funciones tiene) | **OQ**: cada función hace lo especificado, incluidos errores y límites |
| DS / CS (cómo está montado) | **IQ**: está instalado y configurado como se diseñó (versión, servidor, parámetros) |

### Cómo es una prueba
Un **guion de prueba** (*test script*) tiene pasos con **resultado esperado**, y el probador anota el **resultado obtenido**, marca si pasa o no, firma, fecha y guarda **evidencia** (captura de pantalla, informe):

| Paso | Acción | Resultado esperado | Obtenido | ¿Pasa? |
|---|---|---|---|---|
| 1 | Escanear un lote en **cuarentena** en el paso de carga | El MES (sistema de ejecución de fabricación) muestra "Material no liberado" y bloquea el paso | Igual | Sí |
| 2 | Escanear un lote **liberado** | El MES acepta y pide el peso | Igual | Sí |

Este guion prueba el requisito **URS-014: "El MES no permite consumir material que no esté liberado"**. En la matriz de trazabilidad, URS-014 apunta a esta prueba.

Si una prueba **falla**, se registra una **incidencia de prueba** (*test incident*): se analiza si el fallo es del sistema, del guion o del probador, se corrige y se repite. Nunca se cambia el resultado esperado para que "pase".

### Control de cambios (Anexo 11, apartado 10)
Cualquier cambio en un sistema GMP (versión nueva, parche, cambio de configuración, servidor nuevo) se gestiona por **control de cambios**:
1. Se **describe** el cambio y su motivo.
2. Se **evalúa el impacto y el riesgo**: ¿afecta a funciones GMP? ¿a datos ya guardados?
3. Se decide qué **pruebas** hacen falta (puede ser una revalidación parcial o solo una verificación).
4. Se prueba en el **entorno de pruebas**, nunca directamente en producción.
5. QA (garantía de calidad) **aprueba**, se implanta y se **cierra** con evidencia.

Los **parches de seguridad** del sistema operativo también pasan por aquí, a menudo con un procedimiento ágil preaprobado para no dejar el sistema vulnerable.

### Incidencias (apartado 13)
Si el sistema falla (se cuelga, calcula mal, pierde una conexión), la incidencia se **registra**, se evalúa si afecta a algún lote o dato, se investiga la **causa raíz** y, si procede, se abre una **desviación** y una **CAPA** (acción correctiva y preventiva).

### Tu papel: usuario clave, pruebas y fallos
El anexo 11 (apartado 2) pide colaboración entre dueño del proceso, dueño del sistema, Personas Cualificadas e informática. Tú entras como **usuario clave** (*key user*):

- **Requisitos.** Sabes cómo se trabaja de verdad: con guantes, con prisa, de noche. Eso se escribe como requisito.
- **Pruebas de aceptación.** Según la PI 011-3 (4.8), la PQ es la prueba de aceptación del usuario en su entorno, contra los requisitos de usuario. Ejecutas guiones, anotas lo que **de verdad** ves y firmas. Un fallo se anota como fallo: no se repite hasta que salga bien sin dejar rastro.
- **Formación.** La PI 011-3 (15.3) incluye entre los registros de validación los de formación de los operadores. Lo normal es no usar el sistema sin la formación registrada que pida tu procedimiento.
- **Fallos en el uso.** El anexo 11 (13) pide comunicar y evaluar **todas** las incidencias, no solo las caídas y los errores de datos. ICH Q7 (5.46) pide registrar e investigar las que puedan afectar a la calidad o a la fiabilidad de los registros. Un cálculo raro o una pantalla que no refresca se avisan aunque parezcan poco.

Qué pasa luego con ellos lo ves en Mantener un sistema validado: cambios, incidencias y revisión periódica.

En planta manda siempre el procedimiento vigente (SOP): la categoría de cada sistema, la escala de riesgo y qué pruebas te tocan los fija tu empresa en sus procedimientos.
`,
  plant: `
Un compañero ha hecho una hoja de Excel para calcular las cargas "porque es más rápido". Aunque los números estén bien, no es un sistema validado ni controlado: los cálculos oficiales son los del MES o la hoja aprobada.
`,
  batchRecord: `
- Identificación del sistema y versión en los informes impresos.
- Los cálculos que hace el sistema validado no se rehacen a mano salvo que lo pida el procedimiento.
`,
  terms: [
    { es: "Validación de sistemas informatizados", en: "Computerized System Validation (CSV)", def: "Demostración documentada de que un sistema informático funciona según lo previsto." },
    { es: "GAMP 5", en: "GAMP 5", def: "Guía de ISPE para validar sistemas informatizados con un enfoque basado en riesgos." },
    { es: "Especificación de requisitos de usuario", en: "User Requirements Specification (URS)", def: "Documento que define lo que el sistema debe hacer." },
    { es: "Copia de seguridad", en: "Backup", def: "Copia de los datos para poder recuperarlos." },
    { es: "Guion de prueba", en: "Test script", def: "Pasos de una prueba con su resultado esperado, obtenido y evidencia." },
    { es: "Incidencia de prueba", en: "Test incident", def: "Registro de una prueba que no dio el resultado esperado." },
    { es: "Usuario clave", en: "Key user", def: "Persona del proceso que aporta requisitos, ejecuta pruebas de aceptación y forma a sus compañeros." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿Qué categoría GAMP suele tener un LIMS configurado para la planta?",
      options: ["Categoría 1","Categoría 3","Categoría 4","No necesita validación"],
      answer: 2,
      explain: "Es software comercial configurado: categoría 4.",
    },
    {
      kind: "choice",
      q: "¿Se puede usar una hoja de cálculo personal para calcular cargas GMP?",
      options: ["Sí, si las fórmulas están bien hechas","No, salvo que esté validada y controlada","Sí, si la revisa el supervisor cada turno","Sí, en el turno de noche"],
      answer: 1,
      explain: "Las herramientas que generan datos GMP deben estar validadas y controladas.",
    },
    {
      kind: "choice",
      q: "¿Qué documento define al principio lo que un sistema informatizado debe hacer?",
      options: ["El informe de validación, que se escribe al empezar el proyecto","La especificación de requisitos de usuario (URS)","El contrato con el proveedor, con las funciones que se compran","La factura del proveedor"],
      answer: 1,
      explain: "La URS es el punto de partida del ciclo de vida: todo lo que se prueba después se compara con ella.",
    },
    {
      kind: "choice",
      q: "En el modelo en V, ¿con qué prueba se verifica la URS?",
      options: ["IQ","OQ","PQ / UAT","Con ninguna"],
      answer: 2,
      explain: "La URS dice qué necesita el usuario; la PQ/UAT demuestra que el sistema lo cumple en el proceso real.",
    },
    {
      kind: "choice",
      q: "Una prueba de OQ falla. ¿Qué es correcto?",
      options: ["Cambiar el resultado esperado del protocolo para que coincida con lo que hace el sistema","Registrar una incidencia, buscar la causa, corregir y repetir","Saltarse la prueba y justificarlo en el informe final","Borrar la evidencia"],
      answer: 1,
      explain: "Las incidencias de prueba se documentan e investigan; el informe final las resume.",
    },
    {
      kind: "choice",
      q: "Sale una versión nueva del LIMS. ¿Cómo se implanta?",
      options: ["El proveedor la instala en producción por la noche, porque ya la ha validado él antes de venderla","Por control de cambios: riesgo, pruebas en entorno de pruebas y aprobación de QA","La instala cada analista en su ordenador cuando le avisa informática","No se puede actualizar nunca"],
      answer: 1,
      explain: "Todo cambio en un sistema GMP pasa por control de cambios y se prueba fuera de producción.",
    },
    {
      kind: "choice",
      q: "Eres usuario clave en la prueba de aceptación de un sistema nuevo. Un paso del guion da un resultado distinto del esperado. ¿Qué haces?",
      options: ["Repito el paso hasta que salga bien y anoto solo el último resultado","Anoto lo que he visto de verdad, marco que no pasa y aviso al responsable","Cambio el resultado esperado del guion para que coincida con lo obtenido","Lo dejo sin anotar y se lo comento al proveedor en el próximo café"],
      answer: 1,
      explain: "En un guion se firma el resultado obtenido real con su evidencia. Un fallo se registra como incidencia de prueba, se analiza y se repite la prueba tras corregirlo.",
    },
  ],
};
