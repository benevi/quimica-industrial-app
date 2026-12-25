# Temario completo: formación desde cero

Objetivo: cubrir lo que enseña una formación profesional de grado superior, adaptado a un operador de planta de principios activos (API) que empieza sin conocimientos de química.

## Referencias oficiales

El temario se alinea con tres títulos de Formación Profesional de grado superior en España:

| Título | Norma | Módulos que usamos |
|---|---|---|
| Técnico Superior en **Laboratorio de Análisis y de Control de Calidad** | RD 1395/2007 | Muestreo y preparación de la muestra · Análisis químicos · Análisis instrumental · Ensayos físicos · Ensayos fisicoquímicos · Ensayos microbiológicos · Ensayos biotecnológicos · Calidad y seguridad en el laboratorio |
| Técnico Superior en **Química Industrial** | RD 175/2008 | Organización y gestión · Transporte de sólidos y fluidos · Generación y recuperación de energía · Operaciones básicas · Reactores químicos · Regulación y control de proceso · Mantenimiento electromecánico · Formulación y mezclas · Acondicionamiento y almacenamiento · Prevención de riesgos |
| Técnico Superior en **Fabricación de Productos Farmacéuticos, Biotecnológicos y Afines** | RD 832/2014 | Organización de la fabricación · Control de calidad · Operaciones básicas · Seguridad · Áreas y servicios auxiliares · Técnicas de producción farmacéutica · Regulación y control · Acondicionamiento y almacenamiento |

Quedan fuera los módulos que no son técnicos (Formación y orientación laboral, Empresa e iniciativa emprendedora, Proyecto, Formación en centros de trabajo). El inglés técnico se cubre con los términos en inglés de cada lección y el glosario.

Fuentes normativas y técnicas que se citan en las lecciones: ICH Q7, Q9, Q10, Q2(R2), Q3A/Q3C, Q6A; EU GMP (EudraLex vol. 4, Parte II y Anexos 1, 11, 15); 21 CFR Part 11; Farmacopea Europea y USP; guías de integridad de datos (MHRA 2018, PIC/S PI 041-1); GAMP 5 (2.ª ed.); FDA CSA (2025, revisada en febrero de 2026); ISA-95 / IEC 62264; IEC 62443; borradores 2025 del Anexo 11 y del Anexo 22; Reglamento CLP y fichas de datos de seguridad (REACH); Directivas ATEX.

## Bloques de la app

Cada bloque es un "nivel". Desde el 6/12/2026 (`docs/revision/auditoria-contenido-2026-12.md`) cada tema es una sola lección: arriba, lo esencial (10–20 minutos); debajo, tras la marca «A fondo», el tema con calma. Algunas lecciones solo tienen una parte: amplían un tema o sirven de apoyo. Todas siguen el mismo esquema: idea clave, ejemplo de planta o laboratorio, qué verías en la hoja o el registro, vocabulario ES-EN y test.

En total, 123 lecciones y unas 75 horas de estudio. La lista sale del contenido (`src/content`), que manda si no coinciden.

| Nivel | Bloque | Lecciones | Número y horas | Referencia FP |
|---|---|---|---|---|
| 0 | Arranque | Qué es la química y cómo se estudia en esta aula · Matemáticas útiles para planta · Unidades y conversiones · Densidad: de litros a kilos · Cómo es una planta de API | 5 (3 h) | — |
| 1 | Fundamentos de química | La materia y sus estados · Energía, calor y temperatura: julios, kilovatios y calor específico · Átomos y tabla periódica · Enlaces, moléculas y polaridad · El mol: contar moléculas pesando · Disoluciones y concentración · Emulsiones, espumas y tensioactivos a fondo · Logaritmos y exponenciales: las cuentas del pH, la presión de vapor y la velocidad · Ácidos, bases y pH | 9 (5,6 h) | Base de todos |
| 2 | Reacciones químicas | Ecuaciones químicas y estequiometría · Rendimiento, pureza y balance de materia · Calor de reacción y reacciones descontroladas · Velocidad de reacción y catalizadores · Equilibrio químico · Los gases a fondo: presión, mezclas y gases licuados · Diagramas de fases a fondo: cuándo algo es sólido, líquido o gas · Oxidación y reducción · Nombrar y escribir compuestos inorgánicos a fondo: de la etiqueta a la fórmula | 9 (6 h) | Reactores químicos |
| 3 | Química orgánica | El carbono y las fórmulas orgánicas · Grupos funcionales · Tipos de reacción habituales en API · Polímeros a fondo: plásticos, gomas y juntas de planta · Disolventes orgánicos y disolventes residuales · Isómeros y quiralidad · Polimorfismo, sales y solvatos · Impurezas en el API | 8 (5,4 h) | Análisis químicos |
| 4 | El laboratorio | Material y seguridad en el laboratorio · Balanzas y cómo pesar bien · Material volumétrico y cómo medir volúmenes · Metrología: calibración, exactitud y precisión · Reactivos, patrones y soluciones · Buenas prácticas en el laboratorio de control de calidad | 6 (2,7 h) | Calidad y seguridad en el laboratorio |
| 5 | Muestreo y preparación de muestras | Toma de muestras de sólidos y líquidos · Conservación, transporte y cadena de custodia · Preparación de la muestra en el laboratorio | 3 (1,8 h) | Muestreo y preparación |
| 6 | Análisis químico clásico | Volumetrías ácido-base · Volumetrías redox y complexometría · Gravimetría: analizar pesando · Valoración Karl Fischer: medir el agua · Cálculo y expresión de resultados | 5 (2,4 h) | Análisis químicos |
| 7 | Análisis instrumental | La luz y el espectro: UV-Vis e infrarrojo · Cromatografía: cómo se separan las mezclas · HPLC: cromatografía líquida · Cromatografía de gases (GC) · Cromatografía en capa fina a fondo · Potenciometría y conductimetría · Otras técnicas: DRX, RMN, masas, ICP | 7 (3,2 h) | Análisis instrumental |
| 8 | Ensayos físicos y fisicoquímicos | Punto de fusión y DSC · Identificar sustancias por sus reacciones a fondo · Densidad, viscosidad e índice de refracción · Tamaño de partícula y tamizado · Aspecto, color y solubilidad | 5 (3,1 h) | Ensayos físicos y fisicoquímicos |
| 9 | Microbiología y áreas limpias | Microorganismos y contaminación · Ensayos microbiológicos: recuento y endotoxinas · Esterilizar en el laboratorio de microbiología · Salas limpias y su clasificación · Vestimenta y comportamiento en zonas limpias | 5 (2,7 h) | Ensayos microbiológicos · Áreas y servicios auxiliares |
| 10 | Calidad analítica | Especificaciones y métodos analíticos · Validación de métodos analíticos (ICH Q2) · Resultados OOS y OOT: cómo se investigan · Estudios de estabilidad · El certificado de análisis y la liberación del lote | 5 (2,7 h) | Control de calidad |
| 11 | Fluidos, sólidos y energía | Fluidos a fondo: presión, caudal y por qué un líquido se mueve por una tubería · Tuberías, válvulas y conexiones · Materiales de los equipos y corrosión a fondo: acero inoxidable, reactores vitrificados y aleaciones especiales · Bombas · Calor, vapor e intercambiadores · Intercambio de calor y frío · Manejo de sólidos y balance de materia | 7 (5,1 h) | Transporte de sólidos y fluidos · Generación de energía |
| 12 | Operaciones de planta | El reactor y sus servicios · Agitación a fondo: rodetes, potencia y mezcla en el reactor · Hidrogenación a fondo: hidrógeno, catalizadores y reactores a presión · Carga de materiales e inertización · Extracción líquido-líquido y separación de fases · Destilación y concentración · Cristalización · Adsorción, absorción y evaporación a fondo · La centrífuga · Filtros: Nutsche y filtro-secador · Secaderos · Molienda, micronización y tamizado · Limpieza de equipos y validación de limpieza | 13 (8,7 h) | Operaciones básicas · Reactores químicos |
| 13 | Instrumentación y control | Medidas de proceso: temperatura, presión, nivel y caudal · Diagramas P&ID y nomenclatura de instrumentos · Lazos de control y controladores PID · DCS, PLC, SCADA y recetas · Alarmas, enclavamientos y sistemas de seguridad | 5 (3,8 h) | Regulación y control de proceso |
| 14 | Mantenimiento y servicios auxiliares | Agua: potable, purificada y para inyectables · Aire comprimido, nitrógeno y vacío · HVAC: aire de las salas y cascada de presiones · Mantenimiento en entorno GMP | 4 (2,9 h) | Mantenimiento electromecánico · Áreas y servicios auxiliares |
| 15 | Seguridad y medio ambiente | Pictogramas, frases H y P y fichas de datos de seguridad · Equipos de protección individual · Incendio, explosión y zonas ATEX · Exposición a productos y contención · Permisos de trabajo y consignación · Emergencias, vertidos y residuos | 6 (4,6 h) | Prevención de riesgos |
| 16 | GMP y calidad | Qué son las GMP y la guía ICH Q7 · Buenas prácticas de documentación · El turno y el factor humano a fondo: relevo, comunicación y cómo se evitan los errores · Desviaciones, investigaciones y CAPA · Cualificación y validación · Control de cambios y gestión de riesgos | 6 (4,2 h) | Organización y gestión · Control de calidad |
| 17 | Acondicionamiento y almacén | Recepción de materiales y estados de calidad · Almacenamiento: condiciones, FEFO y fechas · Envasado y etiquetado del API · Trazabilidad, distribución, devoluciones y retiradas | 4 (3 h) | Acondicionamiento y almacenamiento |
| 18 | Arquitectura de sistemas | El mapa de sistemas: de los sensores al ERP · Redes industriales y ciberseguridad | 2 (0,5 h) | Regulación y control |
| 19 | LIMS, MES, SCADA y ERP | LIMS: el sistema del laboratorio · MES y hoja de producción electrónica · SCADA, historiador y datos de proceso · ERP y SAP en la planta | 4 (1,5 h) | Organización y gestión · Calidad y seguridad en el laboratorio |
| 20 | Integridad de datos y registros electrónicos | ALCOA+: datos en los que se puede confiar · Las normas: 21 CFR Part 11, Anexo 11 y guías de integridad de datos · Audit trail y firma electrónica · Usuarios, revisión del audit trail y archivo | 4 (2 h) | Organización y gestión · Control de calidad |
| 21 | Validación de sistemas informatizados | Sistemas informatizados validados | 1 (0,2 h) | Organización y gestión |

Los niveles 0–3 forman el bloque 1 (Las bases), 4–10 el bloque 2 (Laboratorio), 11–15 el bloque 3 (Planta), 16–17 el bloque 4 (Calidad y salida del producto) y 18–21 el bloque 5 (Sistemas informáticos).

## Cómo se garantiza la exactitud

1. Cada lección se contrasta con fuentes de referencia (normas ICH, EU GMP, farmacopeas, guías oficiales y textos técnicos) antes de añadirse.
2. Los cálculos de los tests se comprueban con un script.
3. Los ejemplos de planta son genéricos y ficticios; nunca reproducen procedimientos de una empresa concreta.
4. Cada lección indica que, en planta, manda el procedimiento vigente de la empresa.
