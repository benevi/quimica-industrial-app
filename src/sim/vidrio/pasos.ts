// Planta de vidrio (simulador v3): los 18 pasos de la hoja con su guía corta «qué hacer y por qué».
// docs/plan/reactor-vidrio.md, apartado 1.2. Proceso, producto y límites ficticios (SOP del simulador).

import type { PasoId, State } from "./tipos";

export type Paso = {
  id: PasoId;
  n: number;
  titulo: string;
  /** Qué hace el operador, en orden. */
  queHacer: string[];
  /** Por qué se hace así (2–3 frases). */
  porQue: string;
  /** Equipos y válvulas que hay que tocar (para resaltarlos en la pantalla). */
  equipos: string[];
  /** Lección del Aula que lo explica a fondo. */
  leccion?: string;
};

export const PASOS: readonly Paso[] = [
  {
    id: "previas", n: 1, titulo: "Comprobaciones previas",
    queHacer: [
      "Mira el reactor por la mirilla con la luz: limpio, seco y sin daños en el vidrio (inspecciona el vidrio).",
      "Etiqueta «Limpio»; válvula de fondo HV-506 cerrada; receptor D-524 vacío y hueco en T-541.",
      "Servicios: vapor de red (PI-VAP), agua de torre (TI-CW) y nitrógeno (PI-N2) disponibles.",
      "Anota lo que ves y firma.",
    ],
    porQue: "El vidrio no avisa: un golpe o un poro se ven solo mirando. Empezar con el fondo abierto o el receptor lleno es perder producto en el primer trasvase.",
    equipos: ["R-501", "HV-506", "D-524", "T-541"], leccion: "reactor-y-servicios",
  },
  {
    id: "inertizacion", n: 2, titulo: "Inertización",
    queHacer: [
      "Cierra el venteo HV-532. Arranca P-531 y abre el vacío HV-531 hasta 100 mbar abs o menos (PI-501).",
      "Cierra HV-531 y rompe el vacío con N₂ (HV-501N) hasta la presión atmosférica (unos 1013 mbar).",
      "Repite hasta tres ciclos. Oxígeno final (AI-501) por debajo del 2 %.",
    ],
    porQue: "Cada ciclo diluye el aire: con tres ciclos de 1013 a 100 mbar el oxígeno baja a 21 % × (100/1013)³, unas centésimas. Por debajo del 2 % los vapores de IPA no pueden arder dentro.",
    equipos: ["P-531", "HV-531", "HV-501N", "HV-532"], leccion: "carga-e-inertizacion",
  },
  {
    id: "cargaIPA", n: 3, titulo: "Carga de IPA",
    queHacer: [
      "En la zona de materias primas, conecta la pinza de tierra al PPV (contenedor de 1000 L con jaula; en otras plantas, IBC) y mete la lanza. Pon el contador FQ-503 a cero.",
      "Haz vacío en el reactor (unos 200 mbar) y abre HV-503 poco, a 30 L/min o menos, hasta cubrir el tubo buzo (200 L).",
      "Después abre más. Cambia de PPV cuando se vacíe (cierra antes HV-503). Para a 2400 L.",
      "Cierra HV-503 y rompe el vacío con N₂.",
    ],
    porQue: "El IPA que cae en chorro sobre el vidrio se carga de electricidad estática; la pinza la lleva a tierra y el tubo buzo cubierto evita la caída libre. El vacío aspira sin bombas ni juntas que fallen.",
    equipos: ["HV-503", "HV-531", "P-531", "FQ-503"], leccion: "fluidos-a-fondo",
  },
  {
    id: "cargaSolido", n: 4, titulo: "Carga de sólido",
    queHacer: [
      "Con el reactor a presión atmosférica, abre el barrido de N₂ HV-501B y después la boca de carga.",
      "Agitador a 30 rpm o menos. Sube los 12 sacos de 25 kg de AX-31 (300 kg) del palé a la plataforma de carga y vacíalos por la boca uno a uno, con EPI; anota el lote.",
      "Cierra la boca y el barrido. Reinertiza: tres ciclos de vacío a 200 mbar o menos y N₂ hasta O₂ < 2 %.",
    ],
    porQue: "Al abrir la boca entra aire; el barrido de N₂ lo frena. El polvo seco que cae y una agitación rápida cargan el vidrio de estática. Al cerrar hay que quitar el aire que entró.",
    equipos: ["HV-501B", "boca", "M-501", "HV-531", "HV-501N"], leccion: "incendio-y-atex",
  },
  {
    id: "calentar", n: 5, titulo: "Agitar y calentar",
    queHacer: [
      "Agitador a 60 rpm. Abre el venteo HV-532 (manta de N₂ con HV-501N un poco abierta) y el agua del condensador HV-521.",
      "Abre el purgador HV-505T y el vapor HV-505S con PCV-501 en automático a 1 bar g.",
      "Sube por escalones: 2 bar g con la masa por encima de 25 °C y 3 bar g (máximo) por encima de 40 °C.",
      "Por encima de 50 °C baja el vapor a 1 bar g. A 60 °C cierra el vapor, abre el venteo de la camisa HV-505E y espera a que el sólido se disuelva (mirilla clara).",
    ],
    porQue: "Con la pared fría, el vapor muy caliente es un choque térmico para el vidrio: la gráfica del fabricante da el máximo y la SOP deja 30 K de margen. Por eso se sube la presión, y con ella la temperatura del vapor, por escalones.",
    equipos: ["M-501", "PCV-501", "HV-505S", "HV-505T", "HV-532", "HV-521"], leccion: "calor-vapor-intercambiadores",
  },
  {
    id: "prepararHV511", n: 6, titulo: "Preparar HV-511",
    queHacer: [
      "Conecta la pinza de tierra al contenedor de B-32. Haz vacío en la esfera (HV-511P) y abre la aspiración HV-511A.",
      "Llénala con toda la disolución (unos 171 L); cierra HV-511A y HV-511P.",
      "Rompe el vacío con N₂ (HV-511N) y abre el venteo HV-511V a la cabeza del reactor. Lee la graduación.",
    ],
    porQue: "La esfera de vidrio se llena con vacío porque no aguanta presión: la SOP la limita a 0,5 bar g. Con el venteo abierto a la cabeza del reactor, descarga solo por gravedad.",
    equipos: ["HV-511", "HV-511P", "HV-511A", "HV-511N", "HV-511V"],
  },
  {
    id: "adicion", n: 7, titulo: "Adición dosificada",
    queHacer: [
      "Pasa la camisa de vapor a agua: cierra el vapor, abre el venteo y el drenaje de la camisa, sopla con N₂ y ciérralo todo.",
      "Abre la ida y el retorno del agua (HV-505W, HV-505R) con el venteo de la camisa abierto; TV-501 en automático a 62 °C.",
      "Abre HV-511F y FV-511 en automático a 170 L/h: la adición dura 60 min o más. La masa, entre 60 y 65 °C.",
      "Si la temperatura sube de 65 °C, cierra FV-511: para la adición hasta que baje.",
      "Cuando HV-511 se vacíe, cierra HV-511F y mantén 15 min a 60–65 °C para que reaccione lo que queda de B-32.",
    ],
    porQue: "La reacción da calor. Dosificando despacio, B-32 reacciona según entra y la camisa quita ese calor. Si la masa está fría o el agitador parado, B-32 se acumula sin reaccionar y luego reacciona de golpe.",
    equipos: ["FV-511", "HV-511F", "TV-501", "HV-505W", "HV-505R", "HV-505D", "HV-505N", "HV-505E"], leccion: "calor-de-reaccion",
  },
  {
    id: "reflujo", n: 8, titulo: "Reflujo",
    queHacer: [
      "Pasa de agua a vapor: cierra el agua, drena y sopla la camisa con N₂; abre el purgador.",
      "Vapor a 1 bar g y luego 0,5 bar g para un reflujo suave. HV-522 abierta y HV-523 cerrada.",
      "Mira SG-522: el condensado tiene que caer de forma continua. Una hora de reflujo.",
    ],
    porQue: "En reflujo la masa hierve y el condensador devuelve todo el disolvente: la temperatura queda fija en la de ebullición y la reacción termina sin perder IPA. El tubo de vidrio dice si de verdad hay reflujo.",
    equipos: ["PCV-501", "HV-505S", "HV-522", "SG-522", "E-521"], leccion: "destilacion",
  },
  {
    id: "ipc", n: 9, titulo: "Control en proceso (IPC)",
    queHacer: [
      "Toma la muestra con el tomamuestras cerrado y el agitador en marcha.",
      "Espera al laboratorio (unos 30 min) manteniendo el reflujo. B-32 ≤ 0,5 %.",
    ],
    porQue: "Sin el resultado no se sabe si la reacción ha terminado. Seguir sin él es trabajar a ciegas: si sale mal, ya no se puede volver atrás.",
    equipos: ["R-501"], leccion: "toma-de-muestras",
  },
  {
    id: "destilacion", n: 10, titulo: "Destilación",
    queHacer: [
      "Cierra HV-522 y abre HV-523: el condensado va al receptor D-524 por SG-523. Vapor a 3 bar g.",
      "Vacía D-524 a disolvente recuperado (HV-524F) antes de que llegue a 850 L.",
      "Para cuando el reactor marque 1500 L (LI-501): cierra el vapor y abre el venteo de la camisa (el vapor que queda sigue calentando).",
      "Vacía D-524. Pasa la camisa a agua (drenar y soplar antes) y enfría a unos 67 °C; luego vacía la camisa: la masa se queda caliente para el antidisolvente.",
    ],
    porQue: "Se quita IPA para concentrar el producto antes de cristalizar. Lo que sale por SG-523 más lo que queda en el reactor tiene que cuadrar con lo que había.",
    equipos: ["HV-523", "SG-523", "D-524", "HV-524F", "PCV-501", "TV-501"], leccion: "destilacion",
  },
  {
    id: "prepararHV512", n: 11, titulo: "Preparar HV-512",
    queHacer: [
      "Vacío en HV-512 (HV-512P) y aspiración de agua purificada (HV-512A) hasta 190 L.",
      "Cierra, rompe el vacío con N₂ y abre el venteo HV-512V. Lee la graduación.",
    ],
    porQue: "La misma esfera se recarga varias veces en el lote: cada carga se lee en la graduación y se apunta.",
    equipos: ["HV-512", "HV-512P", "HV-512A", "HV-512N", "HV-512V"],
  },
  {
    id: "antidisolvente", n: 12, titulo: "Antidisolvente y siembra",
    queHacer: [
      "Con la masa a 60–65 °C, el agitador a 60 rpm y la camisa vacía, abre HV-512F poco (unos 5 L/min). El agua fría baja la masa unos grados.",
      "Mira la mirilla del reactor: al ver la primera turbidez (unos 105 L), cierra HV-512F.",
      "Siembra 1,5 kg de AX-33 por la boca de carga con barrido de N₂. Madura 30 min.",
    ],
    porQue: "El agua baja la solubilidad del producto. Sembrando justo en el borde de la zona metaestable, el producto crece sobre la semilla en vez de salir de golpe como cristal fino que luego filtra mal.",
    equipos: ["HV-512F", "boca", "HV-501B", "TV-501"], leccion: "cristalizacion",
  },
  {
    id: "cristalizacion", n: 13, titulo: "Cristalización",
    queHacer: [
      "Recarga HV-512 y añade el resto del agua despacio, en 60 min o más.",
      "Mientras, llena la camisa de agua de torre poco a poco (venteo HV-505E abierto, TV-501 en manual al 3 %): un llenado de golpe enfría la masa de golpe.",
      "Con la camisa llena, TV-501 en automático a 30 °C con rampa de 8 °C/h (la hoja admite 10 como máximo). El frío solo es agua de torre: al final va lento.",
      "Mantén 1 h a 30 °C o menos.",
    ],
    porQue: "Enfriar deprisa da cristal fino. Con agua de torre a unos 25 °C la masa no baja mucho de 30 °C: cuanto menor es la diferencia, menos calor se quita (Q = U·A·ΔT).",
    equipos: ["HV-512F", "TV-501"], leccion: "cristalizacion",
  },
  {
    id: "prepararAislamiento", n: 14, titulo: "Preparar el aislamiento",
    queHacer: [
      "Mira en la hoja el destino: filtro-secador FN-551 o centrífuga C-552.",
      "FN-551: dos ciclos de vacío (HV-551P) a 200 mbar o menos y N₂ (HV-551N); O₂ < 2 %; déjalo a presión atmosférica.",
      "C-552: en marcha a 800 rpm. El FN-551 se inertiza igual: allí se secará la torta.",
    ],
    porQue: "El filtro y la centrífuga reciben una suspensión con IPA: se inertizan igual que el reactor.",
    equipos: ["FN-551", "C-552", "HV-551P", "HV-551N"], leccion: "filtros",
  },
  {
    id: "descarga", n: 15, titulo: "Descarga",
    queHacer: [
      "Agitador a 40 rpm. Cierra el venteo y presuriza el reactor con N₂ a unos 0,2 bar g.",
      "Abre HV-551 (o HV-552) y la válvula de fondo HV-506. Con el FN-551, abre el filtrado HV-551F: las aguas madres van a T-541.",
      "Con la centrífuga, carga hasta unos 180 kg de cristal y para entre cargas (ver el paso 16).",
      "Aclara el reactor con 100 L de agua de HV-512 y mándalos al mismo destino.",
    ],
    porQue: "Sin agitar, el cristal se va al fondo y se queda en el reactor. El aclarado arrastra lo que queda en las paredes y el fondo.",
    equipos: ["HV-506", "HV-551", "HV-552", "HV-551F", "HV-512F", "M-501"], leccion: "centrifuga",
  },
  {
    id: "lavadoSecado", n: 16, titulo: "Lavado y secado",
    queHacer: [
      "Lava la torta con agua de HV-512 por la línea HV-512L: 2 × 150 kg (en C-552, 150 kg por carga y escurrido a 1000 rpm).",
      "FN-551: sopla con N₂ 30 min. C-552: baja a 100 rpm y rasquetea cada carga al FN-551.",
      "Seca a vacío (HV-551P) con agua caliente a 60 °C en la camisa y las palas girando abajo. Producto ≤ 55 °C.",
      "Rompe el vacío con N₂, toma muestra de LOD: 0,5 % o menos.",
    ],
    porQue: "El lavado desplaza las aguas madres que mojan la torta (con la sal y las impurezas). El vacío hace hervir el agua a unos 33 °C, así que se seca sin calentar el producto.",
    equipos: ["HV-512L", "HV-551L", "HV-552L", "FN-551", "C-552", "HV-551P"], leccion: "secaderos",
  },
  {
    id: "envasado", n: 17, titulo: "Envasado",
    queHacer: [
      "FN-551 a presión atmosférica, palas girando. Abre HV-551D y llena bidones con doble bolsa de 50 kg.",
      "Pesa, cierra y etiqueta cada bidón. Calcula el rendimiento.",
    ],
    porQue: "El rendimiento compara lo envasado con lo que la estequiometría permite (364,6 kg de AX-33): dice si se ha perdido producto en algún paso.",
    equipos: ["FN-551", "HV-551D"], leccion: "rendimiento-y-balance",
  },
  {
    id: "limpieza", n: 18, titulo: "Limpieza y cierre",
    queHacer: [
      "Carga 800 L de IPA (pinza, tubo buzo), calienta con vapor a reflujo 30 min con el agitador en marcha.",
      "Cierra el vapor y quita la presión de la camisa; vacía el IPA a T-541 (HV-541).",
      "Inspecciona el vidrio por la mirilla; etiqueta «Limpio» (o «Fuera de servicio» si hay daño).",
      "Escribe las incidencias del lote y firma.",
    ],
    porQue: "El IPA caliente que hierve y vuelve del condensador lava la tapa y las paredes. La hoja se cierra con lo que pasó: lo que no está escrito no ha pasado.",
    equipos: ["HV-503", "PCV-501", "HV-541", "R-501"], leccion: "limpieza-de-equipos",
  },
];

export const PASO_IDS: readonly PasoId[] = PASOS.map((p) => p.id);

/** Paso en el que está el lote: el primero que no está firmado. */
export function pasoActual(s: State): PasoId | null {
  for (const id of PASO_IDS) if (s.hoja.firmas[id] === undefined) return id;
  return null;
}

export const infoPaso = (id: PasoId) => PASOS.find((p) => p.id === id) as Paso;
