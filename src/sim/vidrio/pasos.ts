// Planta de vidrio (simulador v3): los pasos de la hoja con su guía corta «qué hacer y por qué».
// Lote de ácido acetilsalicílico (AAS), 18 pasos (docs/plan/simulador-aspirina.md), y lote de paracetamol, 16 pasos
// (docs/plan/simulador-paracetamol.md): química real y pública; cantidades, límites de la SOP y equipos, ficticios.
// No es un procedimiento de fabricación.

import { producto } from "./productos";
import type { PasoId, ProductoId, State } from "./tipos";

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
      "Cierra el venteo HV-532. Arranca P-531 y abre el vacío HV-531 hasta −0,90 bar g o menos en el manovacuómetro PI-501.",
      "Cierra HV-531 y rompe el vacío con N₂ (HV-501N) hasta la presión atmosférica (0 bar g).",
      "Repite hasta tres ciclos. Oxígeno final (AI-501) por debajo del 2 %.",
    ],
    porQue: "Cada ciclo diluye el aire. El manovacuómetro marca la presión respecto a la atmósfera: 0 bar g es la atmósfera (unos 1013 mbar absolutos) y −0,90 bar g deja unos 100 mbar absolutos dentro. Con tres ciclos el oxígeno baja a 21 % × (100/1013)³, unas centésimas. El ácido acético y el anhídrido acético son líquidos inflamables: por debajo del 2 % de oxígeno sus vapores no pueden arder dentro.",
    equipos: ["P-531", "HV-531", "HV-501N", "HV-532"], leccion: "carga-e-inertizacion",
  },
  {
    id: "cargaAcetico", n: 3, titulo: "Carga de ácido acético",
    queHacer: [
      "En la zona de materias primas, conecta la pinza de tierra al PPV de ácido acético glacial (contenedor de 1000 L con jaula; en otras plantas, IBC) y mete la lanza. Pon el contador FQ-503 a cero. EPI: gafas, pantalla y guantes: es corrosivo.",
      "Haz vacío en el reactor (unos −0,8 bar g) y abre HV-503 poco, a 30 L/min o menos, hasta cubrir el tubo buzo (200 L).",
      "Después abre más. Para a 650 L.",
      "Cierra HV-503 y rompe el vacío con N₂.",
    ],
    porQue: "El ácido acético es el disolvente del lote. Un líquido que cae en chorro sobre el vidrio se carga de electricidad estática; la pinza la lleva a tierra y el tubo buzo cubierto evita la caída libre. El vacío aspira sin bombas ni juntas que fallen.",
    equipos: ["HV-503", "HV-531", "P-531", "FQ-503"], leccion: "fluidos-a-fondo",
  },
  {
    id: "cargaSolido", n: 4, titulo: "Carga de sólido",
    queHacer: [
      "Con el reactor a presión atmosférica, abre el barrido de N₂ HV-501B y después la boca de carga.",
      "Agitador a 30 rpm o menos. Sube los 11 sacos de 20 kg de ácido salicílico (220 kg) del palé a la plataforma y vacíalos por la boca uno a uno; anota el lote.",
      "EPI contra el polvo: gafas cerradas, mascarilla y guantes. El ácido salicílico es nocivo si se ingiere, daña gravemente los ojos y se sospecha que daña al feto.",
      "Cierra la boca y el barrido. Reinertiza: tres ciclos de vacío a −0,8 bar g o menos y N₂ hasta O₂ < 2 %.",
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
      "Por encima de 50 °C baja el vapor a 1 bar g. A 60 °C cierra el vapor, abre el venteo de la camisa HV-505E y espera a que el ácido salicílico se disuelva (mirilla clara).",
    ],
    porQue: "Con la pared fría, el vapor muy caliente es un choque térmico para el vidrio: la gráfica del fabricante da el máximo y la SOP deja 30 K de margen. Por eso se sube la presión, y con ella la temperatura del vapor, por escalones.",
    equipos: ["M-501", "PCV-501", "HV-505S", "HV-505T", "HV-532", "HV-521"], leccion: "calor-vapor-intercambiadores",
  },
  {
    id: "prepararHV511", n: 6, titulo: "Preparar HV-511",
    queHacer: [
      "Conecta la pinza de tierra al bidón de anhídrido acético. Haz vacío en la esfera (HV-511P) y abre la aspiración HV-511A.",
      "Aspira todo el bidón (195 kg, unos 180 L); cierra HV-511A y HV-511P.",
      "Rompe el vacío con N₂ (HV-511N) y abre el venteo HV-511V a la cabeza del reactor. Lee la graduación.",
    ],
    porQue: "El anhídrido acético es inflamable, corrosivo y nocivo: va en circuito cerrado, sin trasvasar a cubos. La esfera de vidrio se llena con vacío porque no aguanta presión (la SOP la limita a 0,5 bar g). Con el venteo abierto a la cabeza del reactor, descarga solo por gravedad.",
    equipos: ["HV-511", "HV-511P", "HV-511A", "HV-511N", "HV-511V"],
  },
  {
    id: "adicion", n: 7, titulo: "Adición dosificada",
    queHacer: [
      "Pasa la camisa de vapor a agua: cierra el vapor, abre el venteo y el drenaje de la camisa, sopla con N₂ y ciérralo todo.",
      "Abre la ida y el retorno del agua (HV-505W, HV-505R) con el venteo de la camisa abierto; TV-501 en automático a 63 °C.",
      "Abre HV-511F y FV-511 en automático a 165 L/h: la adición dura 60 min o más. La masa, entre 60 y 65 °C.",
      "Si la temperatura sube de 65 °C, cierra FV-511: para la adición hasta que baje. Si baja de 60 °C, para también: en frío el anhídrido se acumula.",
      "Cuando HV-511 se vacíe, cierra HV-511F y mantén 15 min a 60–65 °C.",
    ],
    porQue: "El anhídrido acético acetila el ácido salicílico y da ácido acetilsalicílico (AAS) y ácido acético, con calor. Dosificando a 60–65 °C, reacciona según entra y la camisa quita ese calor. Si la masa está fría o el agitador parado, se acumula sin reaccionar y luego reacciona de golpe.",
    equipos: ["FV-511", "HV-511F", "TV-501", "HV-505W", "HV-505R", "HV-505D", "HV-505N", "HV-505E"], leccion: "calor-de-reaccion",
  },
  {
    id: "postreaccion", n: 8, titulo: "Postreacción a 80 °C",
    queHacer: [
      "Pasa de agua a vapor: cierra el agua, drena y sopla la camisa con N₂; abre el purgador.",
      "Vapor a 0,5 bar g hasta que la masa llegue a 79 °C; cierra el vapor y abre el venteo de la camisa.",
      "Mantén una hora a 78 °C o más con el agitador en marcha (la masa apenas se enfría). Si baja, un toque de vapor.",
    ],
    porQue: "Al final de la adición queda poco ácido salicílico y la reacción va lenta; en el modelo del simulador, a 80 °C va unas cinco veces más deprisa y termina en una hora (la velocidad real no se ha medido aquí: es un valor de ejemplo). La masa no hierve: el ácido acético hierve a unos 118 °C.",
    equipos: ["PCV-501", "HV-505S", "HV-505T", "HV-505E", "TI-501"], leccion: "velocidad-y-catalisis",
  },
  {
    id: "ipc", n: 9, titulo: "Control en proceso (IPC)",
    queHacer: [
      "Toma la muestra con el tomamuestras cerrado y el agitador en marcha.",
      "Espera al laboratorio (unos 30 min) con la masa caliente y agitada. Ácido salicílico ≤ 0,5 % (HPLC).",
    ],
    porQue: "Sin el resultado no se sabe si la reacción ha terminado. El ácido salicílico que no reacciona acaba como impureza en el producto. Seguir sin el resultado es trabajar a ciegas.",
    equipos: ["R-501"], leccion: "toma-de-muestras",
  },
  {
    id: "destilacion", n: 10, titulo: "Destilación a vacío",
    queHacer: [
      "Cierra HV-522 y abre HV-523: el condensado irá al receptor D-524 por SG-523. Agua del condensador HV-521 abierta.",
      "Cierra la manta de N₂ y el venteo HV-532. Arranca P-531 y abre HV-531: la cabeza baja a unos −0,86 bar g (PI-501).",
      "Vapor a 1 bar g. La masa hierve a unos 65–70 °C; mira SG-523 y la graduación de D-524.",
      "A 300 L destilados, cierra el vapor y HV-531 y para P-531. Rompe el vacío con N₂ y abre el venteo.",
      "Vacía D-524 a disolvente recuperado (HV-524F). Enfría con agua de torre a unos 55 °C y vacía la camisa.",
    ],
    porQue: "Se quita ácido acético para concentrar el producto antes de cristalizar y recuperar el disolvente. A presión atmosférica hervía a unos 118 °C; a −0,86 bar g en PI-501 (quedan unos 150 mbar absolutos) hierve a unos 65 °C, y el producto no pasa horas caliente. Lo que sale por SG-523 más lo que queda en el reactor tiene que cuadrar.",
    equipos: ["HV-523", "SG-523", "D-524", "HV-531", "P-531", "HV-524F", "PCV-501"], leccion: "destilacion",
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
    id: "antidisolvente", n: 12, titulo: "Primera agua y siembra",
    queHacer: [
      "Con la masa a unos 55 °C, el agitador a 60 rpm y la camisa vacía, abre HV-512F poco (unos 5 L/min).",
      "La primera agua destruye el anhídrido que sobra y desprende calor: la masa sube unos grados. No pases de 62 °C.",
      "Mira la mirilla: al ver la primera turbidez (unos 25 L), cierra HV-512F.",
      "Siembra 1,5 kg de AAS por la boca de carga con barrido de N₂. Madura 30 min.",
    ],
    porQue: "El agua convierte el anhídrido sobrante en ácido acético, con calor, y baja la solubilidad del AAS. Con agua y calor el AAS se hidroliza y vuelve a ácido salicílico, su impureza principal: por eso la masa no se calienta. Sembrando en el borde de la zona metaestable, el producto crece sobre la semilla en vez de salir de golpe como cristal fino.",
    equipos: ["HV-512F", "boca", "HV-501B", "TI-501"], leccion: "cristalizacion",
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
      "FN-551: dos ciclos de vacío (HV-551P) a −0,8 bar g o menos y N₂ (HV-551N); O₂ < 2 %; déjalo a presión atmosférica.",
      "C-552: en marcha a 800 rpm. El FN-551 se inertiza igual: allí se secará la torta.",
    ],
    porQue: "El filtro y la centrífuga reciben una suspensión con ácido acético, inflamable: se inertizan igual que el reactor.",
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
    porQue: "El lavado desplaza las aguas madres que mojan la torta (con el ácido acético y el ácido salicílico). El vacío hace hervir el agua a unos 33 °C, así que se seca sin calentar el producto: caliente y húmedo, el AAS se hidroliza.",
    equipos: ["HV-512L", "HV-551L", "HV-552L", "FN-551", "C-552", "HV-551P"], leccion: "secaderos",
  },
  {
    id: "envasado", n: 17, titulo: "Envasado",
    queHacer: [
      "FN-551 a presión atmosférica, palas girando. Abre HV-551D y llena bidones con doble bolsa de 50 kg.",
      "Pesa, cierra y etiqueta cada bidón. Calcula el rendimiento.",
    ],
    porQue: "El rendimiento compara lo envasado con lo que la estequiometría permite (287,0 kg de AAS con 220 kg de ácido salicílico): dice si se ha perdido producto en algún paso.",
    equipos: ["FN-551", "HV-551D"], leccion: "rendimiento-y-balance",
  },
  {
    id: "limpieza", n: 18, titulo: "Limpieza y cierre",
    queHacer: [
      "Carga 800 L de ácido acético (pinza, tubo buzo), calienta con vapor por escalones a reflujo (unos 118 °C) 30 min con el agitador en marcha, HV-522 abierta y SG-522 goteando.",
      "Cierra el vapor y quita la presión de la camisa; vacía el ácido acético a T-541 (HV-541).",
      "Inspecciona el vidrio por la mirilla; etiqueta «Limpio» (o «Fuera de servicio» si hay daño).",
      "Escribe las incidencias del lote y firma.",
    ],
    porQue: "El ácido acético caliente que hierve y vuelve del condensador lava la tapa y las paredes. La hoja se cierra con lo que pasó: lo que no está escrito no ha pasado.",
    equipos: ["HV-503", "PCV-501", "HV-541", "R-501"], leccion: "limpieza-de-equipos",
  },
];

/** Lo que cambia en el lote de paracetamol (el resto de cada paso, igual que en el de AAS). */
const CAMBIOS_PCM: Partial<Record<PasoId, Partial<Paso>>> = {
  inertizacion: {
    porQue: "Cada ciclo diluye el aire. El manovacuómetro marca la presión respecto a la atmósfera: 0 bar g es la atmósfera (unos 1013 mbar absolutos) y −0,90 bar g deja unos 100 mbar absolutos dentro. Con tres ciclos el oxígeno baja a 21 % × (100/1013)³, unas centésimas. El 4-aminofenol se oxida con el aire y da productos de color rosa a violeta que tiñen el paracetamol; además, el anhídrido acético es un líquido inflamable.",
  },
  cargaAcetico: {
    titulo: "Carga de agua purificada",
    queHacer: [
      "Pon el contador FQ-503 a cero. El agua purificada llega por la línea de la red (HV-503): no hace falta PPV ni pinza de tierra.",
      "Haz vacío en el reactor (unos −0,8 bar g) y abre HV-503 poco hasta cubrir el tubo buzo (200 L); después abre más. Para a 800 L.",
      "Cierra HV-503 y rompe el vacío con N₂.",
    ],
    porQue: "En este lote el disolvente es agua: el paracetamol se forma en ella y, como apenas se disuelve en frío, cristaliza solo. El agua no arde ni se carga de estática como un disolvente orgánico, pero el reactor sigue inertizado por el 4-aminofenol.",
  },
  cargaSolido: {
    queHacer: [
      "Con el reactor a presión atmosférica, abre el barrido de N₂ HV-501B y después la boca de carga.",
      "Agitador a 30 rpm o menos. Sube los 8 sacos de 25 kg de 4-aminofenol (200 kg) del palé a la plataforma y vacíalos por la boca uno a uno; anota el lote.",
      "EPI contra el polvo: gafas cerradas, mascarilla y guantes. El 4-aminofenol es nocivo si se ingiere o se inhala, se sospecha que provoca defectos genéticos (H341) y es muy tóxico para los organismos acuáticos: nada al desagüe.",
      "Cierra la boca y el barrido. Reinertiza: tres ciclos de vacío a −0,8 bar g o menos y N₂ hasta O₂ < 2 %.",
    ],
    porQue: "Al abrir la boca entra aire; el barrido de N₂ lo frena, y el 4-aminofenol no debe estar caliente con aire. El polvo seco que cae y una agitación rápida cargan el vidrio de estática. Al cerrar hay que quitar el aire que entró.",
  },
  calentar: {
    queHacer: [
      "Agitador a 60 rpm. Abre el venteo HV-532 (manta de N₂ con HV-501N un poco abierta) y el agua del condensador HV-521.",
      "Abre el purgador HV-505T y el vapor HV-505S con PCV-501 en automático a 1 bar g.",
      "Sube por escalones: 2 bar g con la masa por encima de 25 °C y 3 bar g (máximo) por encima de 40 °C.",
      "A 50 °C cierra el vapor y abre el venteo de la camisa HV-505E. La masa es una suspensión: el 4-aminofenol apenas se disuelve en agua.",
    ],
    porQue: "Con la pared fría, el vapor muy caliente es un choque térmico para el vidrio: se sube por escalones. El 4-aminofenol se queda en suspensión (se disuelve unos 15 g por litro de agua en frío) y se va disolviendo a medida que reacciona.",
  },
  prepararHV511: {
    queHacer: [
      "Conecta la pinza de tierra al bidón de anhídrido acético. Haz vacío en la esfera (HV-511P) y abre la aspiración HV-511A.",
      "Aspira todo el bidón (206 kg, unos 190 L: 1,1 moles por mol de 4-aminofenol); cierra HV-511A y HV-511P.",
      "Rompe el vacío con N₂ (HV-511N) y abre el venteo HV-511V a la cabeza del reactor. Lee la graduación.",
    ],
  },
  adicion: {
    queHacer: [
      "Pasa la camisa de vapor a agua: cierra el vapor, abre el venteo y el drenaje de la camisa, sopla con N₂ y ciérralo todo.",
      "Abre la ida y el retorno del agua (HV-505W, HV-505R) con el venteo de la camisa abierto; TV-501 en automático a 55 °C.",
      "Abre HV-511F y FV-511 en automático a 190 L/h: la adición dura 60 min o más. La masa, entre 55 y 60 °C.",
      "Si la temperatura sube de 60 °C, cierra FV-511: para la adición hasta que baje.",
      "Mira por la mirilla: la suspensión se vuelve blanca y espesa al cristalizar el paracetamol. Cuando HV-511 se vacíe, cierra HV-511F.",
    ],
    porQue: "El anhídrido acético acetila el 4-aminofenol y da paracetamol y ácido acético, con calor (unos 70 kJ por mol). La amina reacciona mucho más deprisa que el agua con el anhídrido: por eso se puede hacer en agua. El paracetamol que se forma no cabe disuelto y cristaliza durante la adición. Dosificando despacio, la camisa quita el calor según sale.",
  },
  postreaccion: {
    titulo: "Mantenimiento a 55 °C",
    queHacer: [
      "Deja TV-501 en automático a unos 58 °C con el agitador en marcha.",
      "Mantén una hora a 55 °C o más. La masa casi no se enfría: si baja de 55 °C, cierra el agua de la camisa.",
    ],
    porQue: "El 4-aminofenol que queda en suspensión tiene que disolverse para terminar de reaccionar con el poco anhídrido que queda. El que no reacciona es la impureza que más se vigila en el paracetamol.",
  },
  ipc: {
    queHacer: [
      "Toma la muestra con el tomamuestras cerrado y el agitador en marcha.",
      "Espera al laboratorio (unos 30 min) con la masa caliente y agitada. 4-Aminofenol ≤ 0,5 % (HPLC).",
    ],
    porQue: "Sin el resultado no se sabe si la reacción ha terminado. El 4-aminofenol que no reacciona acaba como impureza en el producto, y en el paracetamol se mide en partes por millón. Seguir sin el resultado es trabajar a ciegas.",
  },
  prepararHV512: {
    queHacer: [
      "Vacío en HV-512 (HV-512P) y aspiración de agua purificada (HV-512A) hasta 190 L.",
      "Cierra, rompe el vacío con N₂ y abre el venteo HV-512V. Lee la graduación.",
    ],
    porQue: "En este lote el agua de HV-512 sirve para aclarar el reactor y lavar la torta. La misma esfera se recarga varias veces: cada carga se lee en la graduación y se apunta.",
  },
  cristalizacion: {
    queHacer: [
      "La camisa ya tiene agua de torre: pon TV-501 en automático a 30 °C con rampa de 8 °C/h (la hoja admite 10 como máximo).",
      "Mantén 1 h a 30 °C o menos con el agitador en marcha.",
    ],
    porQue: "Al enfriar cabe menos paracetamol disuelto y el que sobra crece sobre los cristales que ya hay. Enfriar deprisa da cristal fino. Con agua de torre a unos 25 °C la masa no baja mucho de 30 °C: lo que queda disuelto a esa temperatura se pierde en las aguas madres.",
  },
  prepararAislamiento: {
    porQue: "El filtro y la centrífuga se inertizan igual que el reactor: el producto húmedo y las aguas madres llevan 4-aminofenol, que se oxida con el aire.",
  },
  lavadoSecado: {
    porQue: "El lavado desplaza las aguas madres que mojan la torta, con el ácido acético y el 4-aminofenol que no reaccionó. El vacío hace hervir el agua a unos 33 °C, así que se seca sin calentar el producto (la SOP del simulador limita el producto a 55 °C).",
  },
  envasado: {
    porQue: "El rendimiento compara lo envasado con lo que la estequiometría permite (277,0 kg de paracetamol con 200 kg de 4-aminofenol): dice si se ha perdido producto en algún paso. Parte se queda disuelta en las aguas madres.",
  },
  limpieza: {
    queHacer: [
      "Carga 800 L de agua purificada por HV-503, calienta con vapor por escalones a reflujo (unos 100 °C) 30 min con el agitador en marcha, HV-522 abierta y SG-522 goteando.",
      "Cierra el vapor y quita la presión de la camisa; vacía el agua a T-541 (HV-541).",
      "Inspecciona el vidrio por la mirilla; etiqueta «Limpio» (o «Fuera de servicio» si hay daño).",
      "Escribe las incidencias del lote y firma.",
    ],
    porQue: "El paracetamol se disuelve mucho mejor en agua caliente que en fría: el agua que hierve y vuelve del condensador lava la tapa y las paredes. La hoja se cierra con lo que pasó: lo que no está escrito no ha pasado.",
  },
};

/** Los 16 pasos del lote de paracetamol, numerados de nuevo. */
export const PASOS_PCM: readonly Paso[] = producto({ producto: "paracetamol" }).pasos.map((id, i) => ({ ...(PASOS.find((p) => p.id === id) as Paso), ...(CAMBIOS_PCM[id] ?? {}), n: i + 1 }));

/** Pasos de la hoja del lote. */
export const pasosDe = (x: ProductoId | Pick<State, "producto"> | null | undefined): readonly Paso[] =>
  (typeof x === "string" ? x : producto(x).id) === "paracetamol" ? PASOS_PCM : PASOS;

/** Ids de los 18 pasos del lote de AAS. */
export const PASO_IDS: readonly PasoId[] = PASOS.map((p) => p.id);

/** Paso en el que está el lote: el primero que no está firmado. */
export function pasoActual(s: State): PasoId | null {
  for (const p of pasosDe(s)) if (s.hoja.firmas[p.id] === undefined) return p.id;
  return null;
}

/** Paso con su número en el lote (del lote de AAS si no se dice el producto). */
export const infoPaso = (id: PasoId, x: ProductoId | Pick<State, "producto"> = "aas") => (pasosDe(x).find((p) => p.id === id) ?? PASOS.find((p) => p.id === id)) as Paso;
