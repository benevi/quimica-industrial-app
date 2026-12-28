/**
 * Lecciones retiradas en la reorganización del temario del 6/12/2026 (docs/revision/auditoria-contenido-2026-12.md).
 * Cada slug antiguo apunta a la lección que recoge su contenido, o a null si se quitó sin sustituta
 * (entonces se lleva al nivel). Sirve para redirigir los enlaces viejos y para pasar el progreso guardado.
 * No se borran entradas: un enlace o una copia de seguridad antigua puede seguir usándolas.
 */
export type Retirada = { a: string | null; nivel: number; titulo: string };

export const retiradas: Record<string, Retirada> = {
  "matematicas-a-fondo": { a: "matematicas-utiles", nivel: 0, titulo: "Las cuentas de planta a fondo: porcentajes, proporciones, redondeos y gráficas" },
  "unidades-a-fondo": { a: "unidades-y-conversiones", nivel: 0, titulo: "Unidades de medida a fondo: el SI, las conversiones de planta y los errores que cuestan caro" },
  "densidad-a-fondo": { a: "densidad", nivel: 0, titulo: "Densidad a fondo: pasar de litros a kilos sin equivocarse" },
  "planta-a-fondo": { a: "planta-de-api", nivel: 0, titulo: "Una planta de principios activos a fondo: cómo se organiza y qué pasa en un turno" },
  "materia-a-fondo": { a: "la-materia", nivel: 1, titulo: "La materia a fondo: estados, cambios de estado y mezclas" },
  "atomos-a-fondo": { a: "atomos-y-tabla-periodica", nivel: 1, titulo: "Átomos y tabla periódica a fondo: de qué está hecho todo" },
  "enlaces-a-fondo": { a: "enlaces-y-polaridad", nivel: 1, titulo: "Enlaces y fuerzas entre moléculas a fondo: por qué unas cosas se disuelven y otras no" },
  "mol-a-fondo": { a: "el-mol", nivel: 1, titulo: "El mol a fondo: contar moléculas pesando, paso a paso" },
  "disoluciones-a-fondo": { a: "disoluciones", nivel: 1, titulo: "Disoluciones y solubilidad a fondo: la base de la cristalización" },
  "acidos-bases-a-fondo": { a: "acidos-bases-ph", nivel: 1, titulo: "Ácidos, bases y pH a fondo: medir, ajustar y neutralizar sin riesgos" },
  "estructura-electronica-a-fondo": { a: null, nivel: 1, titulo: "Electrones, orbitales y tabla periódica a fondo: por qué cada elemento reacciona como reacciona" },
  "geometria-molecular-a-fondo": { a: null, nivel: 1, titulo: "La forma de las moléculas a fondo: Lewis, RPECV e hibridación" },
  "reactivo-limitante": { a: "ecuaciones-y-estequiometria", nivel: 2, titulo: "Reactivo limitante y exceso" },
  "estequiometria-a-fondo": { a: "ecuaciones-y-estequiometria", nivel: 2, titulo: "Estequiometría a fondo: de la ecuación a los kilos que cargas" },
  "balance-a-fondo": { a: "rendimiento-y-balance", nivel: 2, titulo: "Rendimiento y balance de materia a fondo: que cuadren los kilos del lote" },
  "termoquimica-a-fondo": { a: "calor-de-reaccion", nivel: 2, titulo: "Calor de reacción a fondo: cuánto calienta una reacción y por qué puede desbocarse" },
  "cinetica-a-fondo": { a: "velocidad-y-catalisis", nivel: 2, titulo: "Velocidad de reacción a fondo: por qué unas reacciones tardan horas y otras segundos" },
  "ley-de-velocidad-a-fondo": { a: "velocidad-y-catalisis", nivel: 2, titulo: "Ley de velocidad y catalizadores a fondo" },
  "equilibrio-a-fondo": { a: "equilibrio-quimico", nivel: 2, titulo: "Equilibrio químico a fondo: empujar una reacción hacia donde interesa" },
  "termodinamica-a-fondo": { a: null, nivel: 2, titulo: "Por qué ocurren las reacciones a fondo: energía, entropía y Gibbs" },
  "acido-base-avanzado-a-fondo": { a: "acidos-bases-ph", nivel: 2, titulo: "Equilibrios ácido-base en profundidad" },
  "redox-a-fondo": { a: "oxidacion-reduccion", nivel: 2, titulo: "Oxidación y reducción a fondo: hidrogenaciones, oxidantes y corrosión" },
  "electroquimica-a-fondo": { a: null, nivel: 2, titulo: "Electroquímica a fondo: pilas, electrólisis y corrosión" },
  "organica-a-fondo": { a: "carbono-y-formulas", nivel: 3, titulo: "Química orgánica a fondo: leer una fórmula y entender su nombre" },
  "grupos-funcionales-a-fondo": { a: "grupos-funcionales", nivel: 3, titulo: "Grupos funcionales a fondo: cómo se comporta cada familia de compuestos en planta" },
  "reacciones-en-api-a-fondo": { a: "reacciones-en-api", nivel: 3, titulo: "Reacciones en la fabricación de API a fondo: tipos, etapas y seguridad de reacción" },
  "reactividad-organica-a-fondo": { a: "reacciones-en-api", nivel: 3, titulo: "Cómo reaccionan las moléculas orgánicas a fondo" },
  "disolventes-a-fondo": { a: "disolventes-organicos", nivel: 3, titulo: "Disolventes a fondo: elegir, usar, recuperar y no dejar restos en el producto" },
  "quiralidad-a-fondo": { a: "isomeros-y-quiralidad", nivel: 3, titulo: "Isómeros y quiralidad a fondo: moléculas gemelas que no hacen lo mismo" },
  "polimorfismo-a-fondo": { a: "polimorfismo-y-sales", nivel: 3, titulo: "Polimorfismo, sales y solvatos a fondo: el mismo producto en distintas formas sólidas" },
  "impurezas-a-fondo": { a: "impurezas-ich", nivel: 3, titulo: "Impurezas a fondo: de dónde vienen, cuánto se permite y cómo las evita el operador" },
  "laboratorio-seguridad-a-fondo": { a: "material-y-seguridad-laboratorio", nivel: 4, titulo: "El laboratorio a fondo: material, equipos y trabajo seguro" },
  "balanzas-a-fondo": { a: "balanzas-y-pesada", nivel: 4, titulo: "Balanzas y pesada a fondo: del gramo al kilo con un resultado en el que se pueda confiar" },
  "volumetrico-a-fondo": { a: "material-volumetrico", nivel: 4, titulo: "Material volumétrico a fondo: medir volúmenes con exactitud" },
  "metrologia-a-fondo": { a: "metrologia-calibracion", nivel: 4, titulo: "Metrología a fondo: error, incertidumbre, trazabilidad y calibración" },
  "reactivos-patrones-a-fondo": { a: "reactivos-patrones-soluciones", nivel: 4, titulo: "Reactivos, patrones y disoluciones a fondo: lo que el laboratorio usa para medir" },
  "buenas-practicas-laboratorio-a-fondo": { a: "buenas-practicas-laboratorio", nivel: 4, titulo: "El laboratorio de control de calidad a fondo: cuaderno, trazabilidad e integridad de los datos analíticos" },
  "plan-de-muestreo": { a: "toma-de-muestras", nivel: 5, titulo: "Por qué y cómo se muestrea" },
  "muestreo-a-fondo": { a: "toma-de-muestras", nivel: 5, titulo: "Muestreo en planta a fondo: tomar una muestra que diga la verdad del lote" },
  "custodia-a-fondo": { a: "conservacion-y-custodia", nivel: 5, titulo: "Conservación, custodia y trazabilidad de muestras a fondo: del punto de muestreo al resultado" },
  "preparacion-muestra-a-fondo": { a: "toma-de-muestras", nivel: 5, titulo: "Preparación de la muestra a fondo: de la muestra al vial que entra en el equipo" },
  "operaciones-laboratorio-a-fondo": { a: null, nivel: 5, titulo: "Separar y purificar en el banco del laboratorio a fondo" },
  "valoraciones-a-fondo": { a: "volumetrias-acido-base", nivel: 6, titulo: "Valoraciones ácido-base a fondo: curvas, indicadores y cálculo de la riqueza" },
  "volumetrias-especiales-a-fondo": { a: "volumetrias-redox-complexometria", nivel: 6, titulo: "Valoraciones redox, complexométricas y de precipitación a fondo" },
  "gravimetria-a-fondo": { a: "gravimetria", nivel: 6, titulo: "Gravimetría a fondo: medir pesando, cenizas y residuos" },
  "karl-fischer-a-fondo": { a: "karl-fischer", nivel: 6, titulo: "El agua en la muestra a fondo: Karl Fischer y pérdida por secado" },
  "calculo-de-resultados-a-fondo": { a: "calculo-y-expresion-de-resultados", nivel: 6, titulo: "Cálculo y expresión de resultados a fondo: cifras significativas, redondeo, base seca y comparación con la especificación" },
  "estadistica-laboratorio-a-fondo": { a: "calculo-y-expresion-de-resultados", nivel: 6, titulo: "Estadística del laboratorio a fondo: comparar, aceptar y rechazar resultados" },
  "espectroscopia-infrarrojo": { a: "espectroscopia-uv-vis", nivel: 7, titulo: "Infrarrojo (IR) y Raman: la huella dactilar de la molécula" },
  "espectroscopia-a-fondo": { a: "espectroscopia-uv-vis", nivel: 7, titulo: "Espectroscopia a fondo: lo que la luz cuenta de una molécula (UV-Vis e infrarrojo)" },
  "cromatografia-a-fondo": { a: "cromatografia-principios", nivel: 7, titulo: "Cromatografía a fondo: cómo se separan las sustancias y cómo se lee un cromatograma" },
  "hplc-a-fondo": { a: "hplc", nivel: 7, titulo: "HPLC a fondo: el equipo que da la riqueza y las impurezas de tu lote" },
  "gc-a-fondo": { a: "cromatografia-de-gases", nivel: 7, titulo: "Cromatografía de gases a fondo: medir los disolventes que quedan en el producto" },
  "potenciometria-a-fondo": { a: "potenciometria-conductimetria", nivel: 7, titulo: "pH y conductividad a fondo: electrodos, calibración y medida en planta y en el laboratorio" },
  "otras-tecnicas-a-fondo": { a: "otras-tecnicas", nivel: 7, titulo: "Otras técnicas a fondo: difracción de rayos X, RMN, espectrometría de masas e ICP" },
  "espectroscopia-atomica-a-fondo": { a: "otras-tecnicas", nivel: 7, titulo: "Espectroscopia atómica y fluorescencia a fondo" },
  "tecnicas-opticas-a-fondo": { a: "densidad-viscosidad", nivel: 7, titulo: "Refractometría, polarimetría y turbidez a fondo" },
  "analisis-termico-a-fondo": { a: "punto-de-fusion-dsc", nivel: 8, titulo: "Punto de fusión y análisis térmico a fondo" },
  "densidad-y-viscosidad-a-fondo": { a: "densidad-viscosidad", nivel: 8, titulo: "Densidad y viscosidad en el laboratorio a fondo" },
  "tamano-de-particula-a-fondo": { a: "tamano-de-particula", nivel: 8, titulo: "Tamaño de partícula a fondo" },
  "aspecto-y-solubilidad-a-fondo": { a: "aspecto-solubilidad", nivel: 8, titulo: "Aspecto, color, solubilidad y claridad a fondo" },
  "microbiologia-a-fondo": { a: "microorganismos-y-contaminacion", nivel: 9, titulo: "Microbiología para el operador a fondo" },
  "ensayos-microbiologicos-a-fondo": { a: "recuento-microbiano-endotoxinas", nivel: 9, titulo: "Ensayos microbiológicos y de endotoxinas a fondo" },
  "salas-limpias-a-fondo": { a: "salas-limpias", nivel: 9, titulo: "Salas limpias y zonas de producción a fondo" },
  "vestimenta-a-fondo": { a: "vestimenta-y-comportamiento", nivel: 9, titulo: "Vestimenta, higiene y comportamiento en zonas limpias a fondo" },
  "especificaciones-a-fondo": { a: "especificaciones-y-metodos", nivel: 10, titulo: "Especificaciones a fondo: qué tiene que cumplir un lote" },
  "validacion-de-metodos-a-fondo": { a: "validacion-de-metodos", nivel: 10, titulo: "Validación de métodos analíticos a fondo" },
  "oos-a-fondo": { a: "oos-y-oot", nivel: 10, titulo: "Resultados fuera de especificación (OOS) a fondo" },
  "estabilidad-a-fondo": { a: "estabilidad", nivel: 10, titulo: "Estudios de estabilidad a fondo" },
  "liberacion-de-lotes-a-fondo": { a: "certificado-de-analisis", nivel: 10, titulo: "El certificado de análisis y la liberación del lote a fondo" },
  "calidad-del-laboratorio-a-fondo": { a: null, nivel: 10, titulo: "Calidad del laboratorio a fondo: ISO 17025, acreditación e intercomparaciones" },
  "tuberias-y-valvulas-a-fondo": { a: "tuberias-y-valvulas", nivel: 11, titulo: "Tuberías y válvulas a fondo: materiales, uniones, tipos de válvula y alineación de líneas" },
  "bombas-a-fondo": { a: "bombas", nivel: 11, titulo: "Bombas a fondo: cómo elegir, arrancar y cuidar una bomba" },
  "vapor-y-calderas-a-fondo": { a: "calor-vapor-intercambiadores", nivel: 11, titulo: "Vapor y calderas a fondo: el servicio que calienta la planta" },
  "calor-y-frio-a-fondo": { a: "frio-y-refrigeracion", nivel: 11, titulo: "Intercambio de calor y frío a fondo: cómo se calienta y se enfría un proceso" },
  "solidos-a-fondo": { a: "solidos-y-balances", nivel: 11, titulo: "Manejo de sólidos a fondo: pesar, cargar, trasvasar y contener polvos" },
  "reactor-a-fondo": { a: "reactor-y-servicios", nivel: 12, titulo: "El reactor a fondo: agitación, intercambio de calor y protecciones" },
  "inertizacion-a-fondo": { a: "carga-e-inertizacion", nivel: 12, titulo: "Inertización a fondo: por qué, cuánto y cómo se calcula" },
  "extraccion-a-fondo": { a: "extraccion-liquido-liquido", nivel: 12, titulo: "Extracción líquido-líquido a fondo: fases, lavados y separación en el reactor" },
  "destilacion-a-fondo": { a: "destilacion", nivel: 12, titulo: "Destilación a fondo: reflujo, vacío y cambio de disolvente en el reactor" },
  "cristalizacion-a-fondo": { a: "cristalizacion", nivel: 12, titulo: "Cristalización a fondo: solubilidad, sobresaturación y siembra" },
  "centrifuga-a-fondo": { a: "centrifuga", nivel: 12, titulo: "La centrífuga a fondo: fuerza G, ciclo completo y qué hacer cuando vibra" },
  "filtros-a-fondo": { a: "filtros", nivel: 12, titulo: "Filtros a fondo: el filtro Nutsche y el filtro-secador agitado, paso a paso" },
  "secado-a-fondo": { a: "secaderos", nivel: 12, titulo: "El secado a fondo: la curva de secado y cuándo está seco" },
  "molienda-a-fondo": { a: "molienda-y-tamizado", nivel: 12, titulo: "Molienda y tamizado a fondo: tamaño de partícula, molinos y polvo combustible" },
  "limpieza-a-fondo": { a: "limpieza-de-equipos", nivel: 12, titulo: "Limpieza de equipos a fondo: procedimientos, validación y estados de limpieza" },
  "instrumentos-a-fondo": { a: "medidas-de-proceso", nivel: 13, titulo: "Instrumentos de medida a fondo: cómo miden los sensores de la planta y cuándo fiarse de ellos" },
  "pid-a-fondo": { a: "pid-y-simbologia", nivel: 13, titulo: "Leer un P&ID a fondo: seguir una línea, entender un lazo y preparar una maniobra" },
  "lazos-a-fondo": { a: "lazos-de-control", nivel: 13, titulo: "Lazos de control a fondo: consigna, PID, manual y automático" },
  "sistema-de-control-a-fondo": { a: "dcs-scada-recetas", nivel: 13, titulo: "El sistema de control a fondo: pantallas, recetas y registro electrónico" },
  "alarmas-y-seguridad-a-fondo": { a: "alarmas-y-enclavamientos", nivel: 13, titulo: "Alarmas, enclavamientos y sistemas de seguridad a fondo" },
  "agua-a-fondo": { a: "agua-farmaceutica", nivel: 14, titulo: "Agua farmacéutica a fondo: cómo se produce, se reparte y se vigila" },
  "gases-de-planta-a-fondo": { a: "aire-y-nitrogeno", nivel: 14, titulo: "Nitrógeno, aire comprimido y vacío a fondo: los gases que mueven la planta" },
  "hvac-y-salas-a-fondo": { a: "hvac-y-presiones", nivel: 14, titulo: "Aire, presiones y salas a fondo: cómo protege la ventilación al producto y a ti" },
  "mantenimiento-a-fondo": { a: "mantenimiento-gmp", nivel: 14, titulo: "Mantenimiento a fondo: entregar un equipo, recibirlo y dejarlo listo para fabricar" },
  "pictogramas-y-fds-a-fondo": { a: "pictogramas-y-fds", nivel: 15, titulo: "Etiquetas, pictogramas y fichas de seguridad a fondo: leer una FDS sección a sección" },
  "epi-a-fondo": { a: "epi", nivel: 15, titulo: "Los equipos de protección individual a fondo: elegir, ponerse, usar y quitarse" },
  "atex-a-fondo": { a: "incendio-y-atex", nivel: 15, titulo: "Atmósferas explosivas a fondo: por qué arde un disolvente y cómo se evita" },
  "exposicion-a-fondo": { a: "exposicion-y-contencion", nivel: 15, titulo: "Exposición a productos químicos a fondo: cómo entra un tóxico en el cuerpo y cómo se mide el riesgo" },
  "permisos-a-fondo": { a: "permisos-y-consignacion", nivel: 15, titulo: "Permisos de trabajo, consignación y espacios confinados a fondo" },
  "emergencias-y-residuos-a-fondo": { a: "emergencias-y-residuos", nivel: 15, titulo: "Almacenamiento, emergencias y residuos a fondo: del bidón que llega al residuo que sale" },
  "sistema-de-calidad-a-fondo": { a: "gmp-e-ich-q7", nivel: 16, titulo: "El sistema de calidad a fondo: quién decide qué en una planta de API" },
  "hoja-de-produccion-a-fondo": { a: "buenas-practicas-documentacion", nivel: 16, titulo: "La hoja de producción a fondo: de la instrucción maestra a la revisión del lote" },
  "capa-y-control-de-cambios": { a: "desviaciones", nivel: 16, titulo: "CAPA y control de cambios" },
  "desviaciones-y-capa-a-fondo": { a: "desviaciones", nivel: 16, titulo: "Desviaciones y CAPA a fondo: de «ha pasado algo» a «no vuelve a pasar»" },
  "validacion-a-fondo": { a: "cualificacion-y-validacion", nivel: 16, titulo: "Cualificación y validación a fondo: cómo se demuestra que un proceso funciona" },
  "cambios-y-riesgos-a-fondo": { a: "gestion-de-riesgos", nivel: 16, titulo: "Control de cambios y gestión de riesgos a fondo: cambiar sin romper nada" },
  "recepcion-a-fondo": { a: "recepcion-y-cuarentena", nivel: 17, titulo: "Recepción, muestreo y cuarentena a fondo: ningún material entra sin pasar el control" },
  "almacen-a-fondo": { a: "almacenamiento", nivel: 17, titulo: "Almacenamiento a fondo: guardar materiales y producto sin que pierdan calidad ni provoquen un accidente" },
  "envasado-a-fondo": { a: "envasado-y-etiquetado", nivel: 17, titulo: "Envasado y etiquetado a fondo: el último paso antes de que el lote salga" },
  "trazabilidad-a-fondo": { a: "trazabilidad-y-distribucion", nivel: 17, titulo: "Trazabilidad, devoluciones y retiradas a fondo: seguir cada kilo desde la materia prima hasta el cliente" },
  "mapa-de-sistemas-a-fondo": { a: "sistemas-isa-95", nivel: 18, titulo: "El mapa de sistemas de una planta a fondo" },
  "datos-maestros-e-integracion": { a: "sap-en-planta", nivel: 18, titulo: "Datos maestros, bases de datos e interfaces" },
  "datos-maestros-a-fondo": { a: "sap-en-planta", nivel: 18, titulo: "Datos maestros e integración a fondo" },
  "ciberseguridad-ot-a-fondo": { a: "ciberseguridad-ot", nivel: 18, titulo: "Redes industriales y ciberseguridad a fondo" },
  "lims-a-fondo": { a: "lims", nivel: 19, titulo: "LIMS a fondo: el laboratorio en un sistema" },
  "mes-y-ebr-a-fondo": { a: "mes-y-ebr", nivel: 19, titulo: "MES y hoja de producción electrónica a fondo" },
  "scada-e-historiador-a-fondo": { a: "scada-e-historiador", nivel: 19, titulo: "SCADA e historiador a fondo: pantallas, tendencias y datos de proceso" },
  "erp-y-sap-a-fondo": { a: "sap-en-planta", nivel: 19, titulo: "ERP y SAP en la planta a fondo" },
  "erp-y-trazabilidad": { a: "sap-en-planta", nivel: 19, titulo: "ERP y trazabilidad de materiales" },
  "alcoa-a-fondo": { a: "alcoa-plus", nivel: 20, titulo: "ALCOA+ a fondo: datos en los que se puede confiar" },
  "normas-integridad-a-fondo": { a: "part-11-y-anexo-11", nivel: 20, titulo: "Part 11, anexo 11 y sus borradores a fondo" },
  "audit-trail-a-fondo": { a: "audit-trail-y-firma-electronica", nivel: 20, titulo: "Audit trail y firma electrónica a fondo" },
  "accesos-y-archivo-a-fondo": { a: "accesos-copias-y-archivo", nivel: 20, titulo: "Usuarios, copias de seguridad y archivo a fondo" },
  "validacion-de-sistemas-a-fondo": { a: "validacion-de-sistemas", nivel: 21, titulo: "Validación de sistemas informatizados a fondo: el enfoque por riesgo" },
  "ciclo-de-vida-validacion": { a: "validacion-de-sistemas", nivel: 21, titulo: "Validar un sistema paso a paso: del URS al informe" },
  "ciclo-de-validacion-a-fondo": { a: "validacion-de-sistemas", nivel: 21, titulo: "Validar un sistema paso a paso a fondo" },
  "sistemas-en-operacion": { a: "validacion-de-sistemas", nivel: 21, titulo: "Mantener un sistema validado: cambios, incidencias y revisión periódica" },
  "sistemas-en-operacion-a-fondo": { a: "validacion-de-sistemas", nivel: 21, titulo: "Mantener un sistema validado a fondo" },
};

export type ProgresoLeccion = { done: boolean; score: number; total: number; date: string };

/**
 * Pasa el progreso de cada lección retirada a la lección que la sustituye, si esa aún no tiene progreso propio.
 * Las entradas antiguas se dejan (no estorban y así una exportación vieja sigue cuadrando).
 * Devuelve el mismo objeto si no hay nada que mover.
 */
export function migrarProgreso<T extends Record<string, ProgresoLeccion>>(p: T): T {
  let out: Record<string, ProgresoLeccion> | null = null;
  for (const [viejo, r] of Object.entries(retiradas)) {
    const prev = p[viejo];
    if (!prev || !r.a) continue;
    if (p[r.a]) continue; // la lección actual ya tiene su propio progreso
    // si varias retiradas van a la misma lección, gana la que esté hecha
    const movido = out?.[r.a];
    if (movido && (movido.done || !prev.done)) continue;
    out ??= { ...p };
    out[r.a] = { ...prev };
  }
  return (out ?? p) as T;
}
