// Planta de vidrio (simulador v3): datos fijos de la planta para la pantalla (equipos, válvulas, alarmas, líneas).
// Todos los códigos son ficticios (docs/plan/reactor-vidrio.md, apartado 2).

import type { AlarmaId, Prioridad, RecipienteId, ReguladoraId, ValvulaId } from "./tipos";

export type TipoEquipo =
  | "reactor" | "esfera" | "condensador" | "tubo-vidrio" | "receptor" | "bomba" | "servicio" | "tanque" | "filtro-secador"
  | "centrifuga";

export type Equipo = { id: string; nombre: string; tipo: TipoEquipo; paraQue: string; capacidadL?: number };

export const EQUIPOS: readonly Equipo[] = [
  { id: "R-501", nombre: "Reactor vitrificado con camisa", tipo: "reactor", capacidadL: 7590, paraQue: "Recipiente de acero con vidrio por dentro donde se disuelve, reacciona, destila y cristaliza; se trabaja hasta unos 6300 L." },
  { id: "HV-511", nombre: "Depósito de adición de vidrio (anhídrido acético)", tipo: "esfera", capacidadL: 200, paraQue: "Esfera graduada de 200 L que se llena aspirando con vacío y dosifica el anhídrido acético por gravedad con la reguladora FV-511." },
  { id: "HV-512", nombre: "Depósito de adición de vidrio (agua)", tipo: "esfera", capacidadL: 200, paraQue: "Esfera graduada de 200 L para el agua del antidisolvente, los aclarados y los lavados de la torta." },
  { id: "E-521", nombre: "Condensador de vidrio", tipo: "condensador", paraQue: "Enfría con agua de torre los vapores que suben del reactor (ácido acético en el lote de AAS, agua en el de paracetamol) y los convierte otra vez en líquido." },
  { id: "SG-522", nombre: "Tubo de vidrio del retorno", tipo: "tubo-vidrio", paraQue: "Deja ver el condensado que vuelve al reactor (reflujo): nada, gotas o chorro." },
  { id: "SG-523", nombre: "Tubo de vidrio al receptor", tipo: "tubo-vidrio", paraQue: "Deja ver el destilado que va al receptor D-524." },
  { id: "D-524", nombre: "Receptor de destilado", tipo: "receptor", capacidadL: 1000, paraQue: "Recoge el ácido acético destilado (solo en el lote de AAS); se lee en su graduación y se vacía a disolvente recuperado." },
  { id: "P-531", nombre: "Bomba de vacío de anillo líquido", tipo: "bomba", paraQue: "Hace el vacío del reactor, de las esferas y del filtro-secador por el colector de vacío; en la destilación baja la presión para que el ácido acético hierva a unos 65 °C." },
  { id: "PCV-501", nombre: "Reductora de vapor", tipo: "servicio", paraQue: "Baja la presión del vapor de red a la que pide la hoja; la presión fija la temperatura del vapor en la camisa." },
  { id: "TV-501", nombre: "Reguladora de agua de torre", tipo: "servicio", paraQue: "Deja pasar más o menos agua de torre por la camisa para quitar calor a la masa." },
  { id: "T-541", nombre: "Tanque de aguas madres", tipo: "tanque", capacidadL: 5000, paraQue: "Recibe el líquido que sale del filtro o de la centrífuga y el disolvente de la limpieza." },
  { id: "FN-551", nombre: "Filtro-secador agitado (Nutsche)", tipo: "filtro-secador", capacidadL: 2500, paraQue: "Separa el cristal del líquido con presión de N₂, lava la torta y la seca a vacío con agua caliente en la camisa." },
  { id: "C-552", nombre: "Centrífuga de cesta", tipo: "centrifuga", paraQue: "Separa el cristal girando la cesta por cargas; la torta escurrida pasa al FN-551 para secarla." },
];

export type TipoValvula = "manual" | "reguladora";

export type InfoValvula = { id: ValvulaId | ReguladoraId; nombre: string; equipo: string; tipo: TipoValvula; paraQue: string };

export const VALVULAS: readonly InfoValvula[] = [
  { id: "HV-501N", nombre: "N₂ a la cabeza del reactor", equipo: "R-501", tipo: "manual", paraQue: "Mete nitrógeno: romper el vacío de los ciclos de inertización y mantener la manta." },
  { id: "HV-501B", nombre: "Barrido de N₂ de la boca de carga", equipo: "R-501", tipo: "manual", paraQue: "Mientras la boca está abierta, el nitrógeno sale por ella y frena la entrada de aire." },
  { id: "HV-531", nombre: "Vacío de la cabeza del reactor", equipo: "R-501", tipo: "manual", paraQue: "Une la cabeza del reactor (pasando por el condensador) con la bomba de vacío P-531. Cuanto más abierta, más vacío y menos temperatura al destilar." },
  { id: "HV-532", nombre: "Venteo de la cabeza del reactor", equipo: "R-501", tipo: "manual", paraQue: "Abre la cabeza al lavador de gases: con el reactor a presión atmosférica, el vapor que no condensa sale por aquí." },
  { id: "HV-503", nombre: "Carga de líquido (lanza del PPV o agua purificada)", equipo: "R-501", tipo: "manual", paraQue: "Deja entrar el líquido que aspira el vacío del reactor: ácido acético desde el PPV en el lote de AAS, agua purificada de la red en el de paracetamol. Se abre poco hasta cubrir el tubo buzo." },
  { id: "HV-506", nombre: "Válvula de fondo del reactor", equipo: "R-501", tipo: "manual", paraQue: "Vacía el reactor hacia el filtro, la centrífuga o T-541. Enclavada mientras haya vapor en la camisa." },
  { id: "HV-511A", nombre: "Aspiración de HV-511", equipo: "HV-511", tipo: "manual", paraQue: "Une la esfera con el bidón de anhídrido acético para llenarla aspirando con vacío." },
  { id: "HV-511P", nombre: "Vacío de HV-511", equipo: "HV-511", tipo: "manual", paraQue: "Hace el vacío en la esfera para que aspire." },
  { id: "HV-511N", nombre: "N₂ de HV-511", equipo: "HV-511", tipo: "manual", paraQue: "Rompe el vacío y, si hace falta, empuja un poco el líquido (máximo 0,5 bar g en la SOP)." },
  { id: "HV-511V", nombre: "Venteo de HV-511", equipo: "HV-511", tipo: "manual", paraQue: "Iguala la esfera con la cabeza del reactor para que descargue por gravedad." },
  { id: "HV-511F", nombre: "Fondo de HV-511 (bloqueo)", equipo: "HV-511", tipo: "manual", paraQue: "Válvula de bloqueo antes de la reguladora FV-511: con ella se corta la dosificación a mano." },
  { id: "FV-511", nombre: "Reguladora de dosificación de anhídrido", equipo: "HV-511", tipo: "reguladora", paraQue: "Fija el caudal de anhídrido acético al reactor; en automático sigue la consigna en L/h." },
  { id: "HV-512A", nombre: "Aspiración de HV-512", equipo: "HV-512", tipo: "manual", paraQue: "Une la esfera con la red de agua purificada para llenarla aspirando con vacío." },
  { id: "HV-512P", nombre: "Vacío de HV-512", equipo: "HV-512", tipo: "manual", paraQue: "Hace el vacío en la esfera para que aspire." },
  { id: "HV-512N", nombre: "N₂ de HV-512", equipo: "HV-512", tipo: "manual", paraQue: "Rompe el vacío de la esfera." },
  { id: "HV-512V", nombre: "Venteo de HV-512", equipo: "HV-512", tipo: "manual", paraQue: "Iguala la esfera con la cabeza del reactor." },
  { id: "HV-512F", nombre: "Fondo de HV-512 al reactor", equipo: "HV-512", tipo: "manual", paraQue: "Deja caer el agua al reactor por una boca de la tapa; abriéndola poco se añade despacio." },
  { id: "HV-512L", nombre: "Línea de lavado desde HV-512", equipo: "HV-512", tipo: "manual", paraQue: "Manda el agua de la esfera al filtro-secador o a la cesta de la centrífuga para lavar la torta." },
  { id: "HV-521", nombre: "Agua de torre al condensador", equipo: "E-521", tipo: "manual", paraQue: "Sin agua en el condensador, el vapor no condensa y se escapa por el venteo." },
  { id: "HV-522", nombre: "Retorno del condensado (reflujo)", equipo: "SG-522", tipo: "manual", paraQue: "Devuelve el condensado al reactor: reflujo." },
  { id: "HV-523", nombre: "Condensado al receptor", equipo: "SG-523", tipo: "manual", paraQue: "Manda el condensado al receptor D-524: destilación." },
  { id: "HV-524F", nombre: "Vaciado de D-524", equipo: "D-524", tipo: "manual", paraQue: "Vacía el receptor a disolvente recuperado." },
  { id: "HV-505S", nombre: "Vapor a la camisa", equipo: "R-501", tipo: "manual", paraQue: "Válvula de aislamiento del vapor que llega de la reductora PCV-501." },
  { id: "HV-505Y", nombre: "Bypass de la reductora de vapor", equipo: "PCV-501", tipo: "manual", paraQue: "Solo para mantenimiento: deja pasar el vapor de red sin reducir (5,5 bar g, unos 162 °C)." },
  { id: "PCV-501", nombre: "Reductora de vapor", equipo: "PCV-501", tipo: "reguladora", paraQue: "En automático mantiene la presión de vapor de la consigna (bar g); en manual, la abertura que se le da." },
  { id: "HV-505W", nombre: "Agua de torre a la camisa (ida)", equipo: "R-501", tipo: "manual", paraQue: "Aislamiento de la entrada de agua de torre." },
  { id: "HV-505R", nombre: "Agua de la camisa (retorno)", equipo: "R-501", tipo: "manual", paraQue: "Salida del agua de la camisa a la torre; sin ella el agua no circula." },
  { id: "TV-501", nombre: "Reguladora de agua de torre", equipo: "TV-501", tipo: "reguladora", paraQue: "En automático abre el agua para llevar la masa a la consigna (°C), con rampa si se le pone." },
  { id: "HV-505T", nombre: "Purgador de la camisa", equipo: "R-501", tipo: "manual", paraQue: "Aislamiento del purgador: deja salir el condensado y no el vapor." },
  { id: "HV-505C", nombre: "Bypass del purgador", equipo: "R-501", tipo: "manual", paraQue: "Si el purgador se atasca, se abre poco para sacar el condensado." },
  { id: "HV-505D", nombre: "Drenaje de la camisa", equipo: "R-501", tipo: "manual", paraQue: "Vacía el agua o el condensado de la camisa antes de cambiar de servicio." },
  { id: "HV-505E", nombre: "Venteo de la camisa", equipo: "R-501", tipo: "manual", paraQue: "Deja salir el aire al llenar de agua y quita la presión del vapor al cambiar de servicio." },
  { id: "HV-505N", nombre: "N₂ de soplado de la camisa", equipo: "R-501", tipo: "manual", paraQue: "Empuja el agua que queda en el fondo de la camisa por el drenaje y deja la camisa sin vapor." },
  { id: "HV-551", nombre: "Fondo del reactor al FN-551", equipo: "FN-551", tipo: "manual", paraQue: "Línea de la suspensión al filtro-secador." },
  { id: "HV-552", nombre: "Fondo del reactor a C-552", equipo: "C-552", tipo: "manual", paraQue: "Línea de la suspensión a la centrífuga." },
  { id: "HV-541", nombre: "Fondo del reactor a T-541", equipo: "T-541", tipo: "manual", paraQue: "Línea directa a T-541 para el disolvente de limpieza." },
  { id: "HV-551N", nombre: "N₂ al FN-551", equipo: "FN-551", tipo: "manual", paraQue: "Inertiza, empuja el filtrado y sopla la torta." },
  { id: "HV-551V", nombre: "Venteo del FN-551", equipo: "FN-551", tipo: "manual", paraQue: "Deja el filtro a presión atmosférica." },
  { id: "HV-551P", nombre: "Vacío del FN-551", equipo: "FN-551", tipo: "manual", paraQue: "Une el filtro-secador con P-531 para inertizar y secar." },
  { id: "HV-551F", nombre: "Filtrado del FN-551 a T-541", equipo: "FN-551", tipo: "manual", paraQue: "Salida del líquido que atraviesa la tela." },
  { id: "HV-551L", nombre: "Lavado al FN-551", equipo: "FN-551", tipo: "manual", paraQue: "Entrada del agua de lavado que llega de HV-512." },
  { id: "HV-551D", nombre: "Descarga de producto del FN-551", equipo: "FN-551", tipo: "manual", paraQue: "Válvula lateral por la que las palas empujan el producto seco al bidón." },
  { id: "HV-552L", nombre: "Lavado a la cesta de C-552", equipo: "C-552", tipo: "manual", paraQue: "Entrada del agua de lavado que llega de HV-512." },
];

export type InfoAlarma = { id: AlarmaId; texto: string; prio: Prioridad; queHacer: string };

export const ALARMAS: readonly InfoAlarma[] = [
  { id: "TAH-501", texto: "Temperatura alta en la masa", prio: "media", queHacer: "Mira la camisa y la dosificación; si estás añadiendo anhídrido, para la adición." },
  { id: "TAHH-501", texto: "Temperatura muy alta en la masa", prio: "alta", queHacer: "Enclavamiento: se cierra FV-511 y se abre el agua. Avisa al jefe de turno." },
  { id: "PAH-501", texto: "Presión alta en la cabeza del reactor", prio: "media", queHacer: "Abre el venteo HV-532 o cierra el N₂; mira si el reactor está cerrado y calentando." },
  { id: "PAHH-501", texto: "Presión muy alta en la cabeza del reactor", prio: "alta", queHacer: "Corta el calor y ventea. Avisa al jefe de turno." },
  { id: "PAH-501J", texto: "Presión de vapor en la camisa por encima de la SOP", prio: "media", queHacer: "Baja la consigna de PCV-501 a 3 bar g o menos y cierra el bypass." },
  { id: "PSV-501J", texto: "Válvula de seguridad de la camisa abierta", prio: "alta", queHacer: "La camisa llegó a su presión de diseño: cierra el vapor." },
  { id: "TSA-501", texto: "Preaviso de choque térmico (fuera del margen de la SOP)", prio: "media", queHacer: "Lo que entra está demasiado lejos de la temperatura de la pared: sube o baja por escalones." },
  { id: "TSAHH-501", texto: "Choque térmico: fuera de la gráfica del vidrio", prio: "alta", queHacer: "Enclavamiento: se cierran PCV-501 y TV-501. El vidrio queda pendiente de inspección." },
  { id: "JHA-501", texto: "Golpe de ariete en la camisa", prio: "alta", queHacer: "Cierra el agua. Antes de cambiar de vapor a agua hay que cerrar, drenar y soplar." },
  { id: "OAH-501", texto: "Oxígeno alto en la cabeza", prio: "media", queHacer: "No cargues disolvente ni abras nada más; inertiza otra vez." },
  { id: "FAL-521", texto: "Falta de agua al condensador con vapor", prio: "alta", queHacer: "Abre HV-521: sin agua el vapor del reactor sale por el venteo o por la bomba de vacío." },
  { id: "TAH-521", texto: "Agua de salida del condensador caliente", prio: "media", queHacer: "El condensador va al límite: baja el vapor o sube el agua." },
  { id: "LAH-524", texto: "Nivel alto en el receptor D-524", prio: "media", queHacer: "Vacía D-524 a disolvente recuperado (HV-524F)." },
  { id: "LAHH-524", texto: "Nivel muy alto en el receptor D-524", prio: "alta", queHacer: "Para la destilación (cierra el vapor) y vacía el receptor." },
  { id: "LAH-541", texto: "Nivel alto en T-541", prio: "media", queHacer: "Avisa para vaciar T-541 antes de seguir." },
  { id: "PAH-511", texto: "Presión alta en HV-511", prio: "media", queHacer: "Cierra el N₂ de la esfera: el vidrio solo admite un poco de presión." },
  { id: "PSV-511", texto: "Válvula de seguridad de HV-511 abierta", prio: "alta", queHacer: "Cierra el N₂ y ventea la esfera. Avisa: el vidrio queda pendiente de revisión." },
  { id: "PAH-512", texto: "Presión alta en HV-512", prio: "media", queHacer: "Cierra el N₂ de la esfera." },
  { id: "PSV-512", texto: "Válvula de seguridad de HV-512 abierta", prio: "alta", queHacer: "Cierra el N₂ y ventea la esfera. Avisa." },
  { id: "ESD-501", texto: "Aviso de electricidad estática", prio: "media", queHacer: "Conecta la pinza de tierra, carga despacio hasta cubrir el tubo buzo y baja la agitación." },
  { id: "SAL-501", texto: "Agitador parado", prio: "alta", queHacer: "Para la adición y el vapor; avisa a mantenimiento." },
  { id: "TDA-501", texto: "Las dos sondas de la masa no coinciden", prio: "media", queHacer: "Compara TI-501A con TI-501B y pasa el control a la que esté bien." },
  { id: "PAL-531", texto: "La bomba de vacío no llega", prio: "baja", queHacer: "Avisa a mantenimiento (agua de servicio, junta o anillo líquido)." },
  { id: "PAL-N2", texto: "Presión baja de nitrógeno", prio: "media", queHacer: "No sigas con la inertización; avisa a mantenimiento." },
  { id: "PAL-VAP", texto: "Presión baja del vapor de red", prio: "media", queHacer: "Avisa al jefe de turno; el calentamiento irá lento." },
  { id: "CORTE", texto: "Corte de corriente", prio: "alta", queHacer: "Al volver la corriente, arranca otra vez el agitador y revisa las reguladoras." },
  { id: "TAH-551", texto: "Producto caliente en el FN-551", prio: "media", queHacer: "Baja la consigna de la camisa del FN-551: el producto no debe pasar de 55 °C." },
  { id: "LAH-551", texto: "Nivel alto en el FN-551", prio: "media", queHacer: "Para la descarga del reactor hasta que filtre." },
];

export const PRIO_ALARMA: Record<AlarmaId, Prioridad> = Object.fromEntries(ALARMAS.map((a) => [a.id, a.prio])) as Record<AlarmaId, Prioridad>;

/** Líneas que pueden llevar algo (claves de `flujos`). */
export const LINEAS = [
  "IBC-R501", "ANH-HV511", "AP-HV512", "HV511-R501", "HV512-R501", "HV512-LAVADO",
  "N2-R501", "R501-VENTEO", "R501-VACIO", "R501-E521", "E521-SG522", "E521-SG523", "SG522-R501", "SG523-D524",
  "D524-RECUPERADO", "AGUA-E521", "VAPOR-CAMISA", "BYPASS-VAPOR", "AGUA-CAMISA", "CAMISA-RETORNO", "CONDENSADO",
  "DRENAJE-CAMISA", "N2-CAMISA", "R501-FONDO", "FONDO-FN551", "FONDO-C552", "FONDO-T541", "FN551-T541", "C552-T541",
  "C552-FN551", "N2-FN551", "FN551-VACIO", "FN551-ENVASADO", "HV511-VACIO", "HV512-VACIO", "N2-HV511", "N2-HV512",
] as const;

export type LineaId = (typeof LINEAS)[number];

export const RECIPIENTES: readonly RecipienteId[] = ["R-501", "HV-511", "HV-512", "D-524", "T-541", "FN-551", "C-552"];
