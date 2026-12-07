// Misiones de los simuladores de planta para preparar las certificaciones (plan del simulador, apartado 3.7).
// Aquí solo va lo que se muestra: el título, qué hay que hacer y dónde. Cómo se comprueba cada una está en
// `src/sim/misiones.ts`, para que las páginas de certificaciones no carguen los motores de los simuladores.
// Las ids son estables (se guardan en el estado de certificaciones): no renombrar; añadir con id nueva.

export type MisionPlanta = {
  id: string;
  titulo: string;
  /** Qué tienes que conseguir, en una frase. */
  reto: string;
  /** Para qué te prepara en el examen o en el puesto. */
  porque: string;
  href: string;
  simulador: "Simulador de planta" | "Auditoría de hojas";
  /** Certificaciones en las que cuenta (certId de `prep.ts`). */
  certs: string[];
};

const QUIE = "quie0108";
const GMP = "upv-gmp";

export const MISIONES_PLANTA: MisionPlanta[] = [
  // Desde diciembre de 2026 el simulador de planta es la planta de vidrio (reactor vitrificado R-501, 18 pasos de la
  // hoja): las misiones conservan su id (antes eran del «Lote completo» FX-101, del Nutsche FD-401 y del R-204) y se
  // cumplen con ese lote (`misionesLoteVidrio`). Las del R-204 v2 siguen contando con sus partidas antiguas.
  // Retirada: «pl-nutsche-relevo» (relevo de turno del Nutsche), sin equivalente en el lote nuevo; si ya estaba hecha,
  // sigue guardada pero no se muestra ni cuenta.
  {
    id: "pl-lote-guiado",
    titulo: "Primer lote de principio a fin",
    reto: "Termina un lote en la planta de vidrio, de las comprobaciones previas a la limpieza y cierre (los 18 pasos de la hoja), con la guía si la necesitas.",
    porque: "Recorres la secuencia completa de una fabricación por lotes: lo que en el examen se pregunta como orden de operaciones.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE],
  },
  {
    id: "pl-lote-liberable",
    titulo: "Un lote que calidad libera",
    reto: "Termina un lote en la planta de vidrio sin hallazgos críticos ni mayores en la revisión de calidad.",
    porque: "Demuestra que sigues la hoja de producción y registras cada dato como pide ALCOA+.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE, GMP],
  },
  {
    id: "pl-lote-incidencias",
    titulo: "Incidencias sin riesgos",
    reto: "Termina un lote en el que salgan dos o más averías (elígelas al empezar), avisa de todas las que lo piden y no dejes ningún hallazgo crítico.",
    porque: "Ante un fallo se para en seguro, se avisa y se documenta: es lo que se evalúa en los supuestos prácticos.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE, GMP],
  },
  {
    id: "pl-lote-turno-duro",
    titulo: "Turno complicado",
    reto: "Termina un lote en el que salgan cuatro o más averías, responde bien a todas y no dejes hallazgos críticos ni mayores.",
    porque: "Varias cosas a la vez, como en un turno real: priorizar la seguridad y no dejar nada sin registrar.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE],
  },
  {
    id: "pl-r204-conforme",
    titulo: "Reactor vitrificado sin sustos",
    reto: "Termina un lote del reactor vitrificado R-501 sin hallazgos críticos ni mayores y sin choque térmico, golpe de ariete ni electricidad estática.",
    porque: "Inertizar, cargar, subir el vapor por escalones, cambiar de servicio en la camisa y dosificar en control: el núcleo del trabajo con reactores de vidrio.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE],
  },
  {
    id: "pl-r204-turno",
    titulo: "Turno real en el reactor",
    reto: "Con dos o más averías (al azar o elegidas al empezar), responde bien a todas las que salgan y termina el lote sin hallazgos críticos.",
    porque: "Reconocer una avería por sus síntomas y actuar a tiempo es lo que más pesa en el puesto de operador.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE],
  },
  {
    id: "pl-nutsche",
    titulo: "Filtro-secador conforme",
    reto: "Termina un lote con el producto seco en el filtro-secador FN-551 (pérdida por secado de 0,5 % o menos) sin hallazgos críticos ni mayores.",
    porque: "Filtrar o centrifugar, lavar la torta, soplar y secar a vacío: operaciones de separación del temario.",
    href: "/simulador",
    simulador: "Simulador de planta",
    certs: [QUIE],
  },
  {
    id: "pl-auditoria-a1",
    titulo: "Auditoría de la hoja 1",
    reto: "Encuentra todos los errores de la hoja del lote 26-0151, con su tipo bien y sin marcar líneas correctas.",
    porque: "Revisar una hoja como lo hace calidad entrena el ojo para no cometer esos errores.",
    href: "/simulador/auditoria",
    simulador: "Auditoría de hojas",
    certs: [GMP],
  },
  {
    id: "pl-auditoria-a2",
    titulo: "Auditoría de la hoja 2",
    reto: "Encuentra todos los errores de la hoja del lote 26-0158, con su tipo bien y sin marcar líneas correctas.",
    porque: "Integridad de datos (ALCOA+) aplicada a una hoja de producción completa.",
    href: "/simulador/auditoria",
    simulador: "Auditoría de hojas",
    certs: [GMP],
  },
  {
    id: "pl-auditoria-a3",
    titulo: "Auditoría de la hoja 3",
    reto: "Encuentra todos los errores de la hoja del lote 26-0163, con su tipo bien y sin marcar líneas correctas.",
    porque: "La hoja más difícil: cálculos, horas y firmas que no cuadran.",
    href: "/simulador/auditoria",
    simulador: "Auditoría de hojas",
    certs: [GMP],
  },
];

export function misionesDe(certId: string) {
  return MISIONES_PLANTA.filter((m) => m.certs.includes(certId));
}
