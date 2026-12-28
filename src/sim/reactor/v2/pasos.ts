// Reactor R-204 v2: guía «Qué hacer ahora» para los 29 pasos de la hoja (docs/plan/reactor-v2.md, 5 y 8.4).
// Para cada paso: qué conseguir, qué mandos tocar y con qué valor, qué lecturas vigilar (en vivo, con si cumplen),
// por qué se hace así, a qué velocidad ir y qué lección lo explica. No dice qué avería hay. Los números cuadran con el
// motor y con la hoja (hoja.ts). Material didáctico sobre un equipo ficticio: en planta manda el SOP vigente.

import { lecturas } from "./model";
import type { Hoja } from "./hoja";
import { PASOS } from "./hoja";
import type { PasoId, State } from "./tipos";

export type Lectura = { tag: string; texto: string; ok: boolean | null };

export type PasoGuia = {
  objetivo: string;
  hacer: string[];
  porque: string;
  tiempo?: string;
  mirar: (s: State) => Lectura[];
  leccion?: { slug: string; titulo: string };
};

const L = {
  reactor: { slug: "reactor-y-servicios", titulo: "El reactor y sus servicios" },
  inert: { slug: "carga-e-inertizacion", titulo: "Carga de materiales e inertización" },
  fluidos: { slug: "fluidos-a-fondo", titulo: "Fluidos a fondo" },
  agit: { slug: "agitacion-a-fondo", titulo: "Agitación a fondo" },
  lazos: { slug: "lazos-de-control", titulo: "Lazos de control y controladores PID" },
  termo: { slug: "calor-de-reaccion", titulo: "Calor de reacción y reacciones descontroladas" },
  dest: { slug: "destilacion", titulo: "Destilación y concentración" },
  calor: { slug: "frio-y-refrigeracion", titulo: "Intercambio de calor y frío" },
  extr: { slug: "extraccion-liquido-liquido", titulo: "Extracción líquido-líquido y separación de fases" },
  kf: { slug: "karl-fischer", titulo: "Valoración Karl Fischer: medir el agua" },
  crist: { slug: "cristalizacion", titulo: "Cristalización" },
  centr: { slug: "centrifuga", titulo: "La centrífuga" },
  limp: { slug: "limpieza-de-equipos", titulo: "Limpieza de equipos y validación de limpieza" },
  hoja: { slug: "buenas-practicas-documentacion", titulo: "Buenas prácticas de documentación" },
  filtros: { slug: "filtros", titulo: "Filtros: Nutsche y filtro-secador" },
  secado: { slug: "secaderos", titulo: "Secaderos" },
  envasado: { slug: "envasado-y-etiquetado", titulo: "Envasado y etiquetado del API" },
};

/** Lectura de un instrumento con su unidad y si cumple (`ok` null si no aplica). */
function lee(s: State, tag: string, ok?: (v: number) => boolean, nota = ""): Lectura {
  const l = lecturas(s)[tag];
  if (!l) return { tag, texto: "—", ok: null };
  const v = l.valor;
  const texto = typeof v === "number" ? `${String(v).replace(".", ",")} ${l.unidad}${nota ? ` (${nota})` : ""}`.trim() : String(v);
  return { tag: tag.split(".")[0], texto, ok: typeof v === "number" && ok ? ok(v) : null };
}
const entre = (lo: number, hi: number) => (v: number) => v >= lo && v <= hi;
const valv = (s: State, id: keyof State["valvulas"], quiero?: "abierta" | "cerrada"): Lectura =>
  ({ tag: id, texto: `${s.valvulas[id].estado}${s.valvulas[id].pos > 5 && s.valvulas[id].pos < 95 ? ` (${Math.round(s.valvulas[id].pos)} %)` : ""}`, ok: quiero ? s.valvulas[id].estado === quiero : null });
const crono = (s: State, id: string): Lectura => {
  const c = s.cronometros.find((x) => x.id === id);
  if (!c) return { tag: id, texto: "—", ok: null };
  return { tag: c.texto, texto: `${Math.floor(c.acumulado / 60)} de ${c.cumpleEn / 60} min`, ok: c.cumplido !== null };
};

export const GUIA_PASOS: Record<PasoId, PasoGuia> = {
  previas: {
    objetivo: "Comprobar que el reactor, los tanques de cabeza, los receptores y los servicios están listos antes de tocar nada.",
    hacer: ["Lee cada dato en el sinóptico y anótalo en la hoja.", "XV-204F tiene que estar cerrada y D-204 vacío.", "Comprueba las etiquetas de los HT («Aprobado») en su faceplate.", "Si todo cuadra, firma el paso; si algo no cuadra, no firmes y avisa."],
    porque: "Un fallo escondido al empezar (disco con presión, receptor lleno, poca barrera) aparece a mitad del lote, cuando cuesta mucho más.",
    tiempo: "Pausa: lee con calma.",
    mirar: (s) => [lee(s, "PI-204D", (v) => v <= 0.02), lee(s, "LI-204S", entre(40, 80)), lee(s, "PI-N2", (v) => v >= 4), lee(s, "WI-211", entre(2640, 2660)), lee(s, "LI-204R.pct", (v) => v <= 0.5), lee(s, "FI-204J", (v) => v >= 6), valv(s, "XV-204F", "cerrada")],
    leccion: L.reactor,
  },
  inertizacion: {
    objetivo: "Dejar el reactor con nitrógeno y menos de un 2 % de oxígeno.",
    hacer: ["PIC-204: en servicio, modo vacío, consigna 200 mbar abs.", "Arranca P-206 hasta 200 mbar abs o menos; para P-206.", "Abre XV-204N hasta unos 1000 mbar abs y ciérrala. Tres veces.", "Al terminar, PIC-204 en modo presión a 0,05 bar g."],
    porque: "Cada ciclo de 200 a 1000 mbar divide el oxígeno entre cinco: 21 → 4,2 → 0,84 → 0,17 %.",
    tiempo: "×10.",
    mirar: (s) => [lee(s, "PI-204.abs"), lee(s, "AI-204", (v) => v < 2), { tag: "Ciclos", texto: String(s.registros.ciclos.length), ok: s.registros.ciclos.length >= 3 }],
    leccion: L.inert,
  },
  carga: {
    objetivo: "Cargar 2610 kg de solución de AX-21 desde HT-211 por gravedad, cortando tú al llegar.",
    hacer: ["Faceplate de HT-211: cantidad objetivo 2610 kg, preaviso 50 kg.", "HV-211 al 50 % (campo) y abre XV-211.", "Con más de 300 L en el reactor, HV-211 al 100 %.", "Con el aviso «faltan 50 kg», prepárate; manda cerrar XV-211 al ver unos 2605 kg y cierra HV-211."],
    porque: "El DCS solo avisa: la válvula la cierras tú. Hasta cubrir el tubo buzo, despacio (≤ 120 L/min) por la electricidad estática.",
    tiempo: "×10; los primeros 300 L a ×1 si quieres verlo.",
    mirar: (s) => [lee(s, "WQ-211", entre(2600, 2620)), lee(s, "FI-211"), lee(s, "WI-211"), lee(s, "LI-204"), lee(s, "AI-204", (v) => v < 2), valv(s, "XV-211")],
    leccion: L.fluidos,
  },
  agitacion: { objetivo: "Agitar a 90 rpm.", hacer: ["Arranca M-204 con consigna 90 rpm (necesita más de 500 L)."], porque: "Sin agitación ni el calor ni la reacción se reparten.", mirar: (s) => [lee(s, "SI-204", entre(85, 95)), lee(s, "JI-204")], leccion: L.agit },
  calentamiento: {
    objetivo: "Llevar la masa a 70 °C en cascada.",
    hacer: ["TIC-204J en CAS.", "TIC-204 en servicio, AUTO, consigna 70 °C (límite camisa-masa 50 °C)."],
    porque: "La cascada mueve la camisa para llevar la masa a su consigna sin pasar el límite del vitrificado. Tarda unos 72 min.",
    tiempo: "×60.",
    mirar: (s) => [lee(s, "TI-204", entre(68, 75)), lee(s, "TI-204J"), lee(s, "TDI-204", (v) => Math.abs(v) <= 50), lee(s, "QI-204")],
    leccion: L.lazos,
  },
  adicion: {
    objetivo: "Dosificar 600 kg de B en al menos 60 min con la masa entre 68 y 75 °C.",
    hacer: ["FQ-205: preselección 600 kg (esta sí para la bomba sola).", "FIC-205 a 600 kg/h.", "Abre XV-205 y arranca P-205; vigila la temperatura."],
    porque: "La reacción da calor: a más caudal, más calor del que la camisa quita (unos 12 kg/min como mucho con agua de torre). En frío, B se acumula.",
    tiempo: "×10 los primeros 10 min, luego ×60.",
    mirar: (s) => [lee(s, "TI-204", entre(68, 75)), lee(s, "FI-205", (v) => v <= 720), lee(s, "FQ-205"), lee(s, "WI-205")],
    leccion: L.termo,
  },
  reflujo: {
    objetivo: "Hervir a reflujo 2 h.",
    hacer: ["Comprueba XV-CC abierta; abre XV-204RF.", "TIC-204 a 120 °C: la masa hierve a unos 115 °C."],
    porque: "A reflujo la reacción termina a temperatura fija: lo que hierve vuelve condensado.",
    tiempo: "×60 y ×300.",
    mirar: (s) => [lee(s, "TI-204", entre(113, 117)), lee(s, "TI-204V"), lee(s, "FI-V", (v) => v <= 1), crono(s, "reflujo")],
    leccion: L.dest,
  },
  ipc: { objetivo: "Comprobar que la reacción ha terminado.", hacer: ["Toma la muestra con agitación (campo).", "Pasa el frío a glicol y TIC-204 a 55 °C mientras llega el resultado."], porque: "Sin IPC no se sabe si queda B.", mirar: (s) => [{ tag: "IPC", texto: s.samples.some((x) => x.que === "ipc" && x.ready <= s.t) ? "resultado listo" : "pendiente", ok: null }], leccion: L.reactor },
  enfriamiento: { objetivo: "Bajar la masa a 50–60 °C.", hacer: ["Medio de frío: glicol (el cambio tarda 3 min).", "TIC-204 a 55 °C."], porque: "Con agua de torre tardaría más de 2 h.", tiempo: "×300.", mirar: (s) => [lee(s, "TI-204", entre(50, 60)), lee(s, "TV-204G")], leccion: L.calor },
  lavado1: {
    objetivo: "Lavar con 800 kg de bicarbonato al 5 % sin que el CO₂ presurice el reactor.",
    hacer: ["PIC-204 en presión (ventea).", "Agitador a 80 rpm en marcha antes de cargar.", "Objetivo WQ-213 = 800 kg; HV-213 al 25 % (campo) y XV-213.", "Con el aviso, cierra XV-213 y HV-213; agita 15 min."],
    porque: "El bicarbonato hace gas al neutralizar el ácido: despacio y agitando, el CO₂ sale poco a poco.",
    mirar: (s) => [lee(s, "PI-204", (v) => v <= 0.3), lee(s, "WQ-213", entre(795, 805)), lee(s, "FI-213"), lee(s, "SG-204"), crono(s, "agitLavado1")],
    leccion: L.extr,
  },
  decantacion1: {
    objetivo: "Separar la fase acuosa a T-207 sin mandar orgánica.",
    hacer: ["Para el agitador y anota la hora; espera 30 min (cronómetro).", "Mide el pH de la acuosa (campo): ≥ 7,5.", "Abre XV-207 y XV-204F; cerca de los kilos esperados, HV-204F al 30 %.", "Cierra XV-204F al ver orgánica en SG-204F o con AAL-204C; cierra XV-207."],
    porque: "Lo primero que sale es lo de abajo: acuosa clara, capa intermedia, banda y orgánica. Saber cuánto esperas ayuda a cortar.",
    tiempo: "×60 en reposo; ×10 al decantar.",
    mirar: (s) => [crono(s, "reposo1"), lee(s, "SG-204F"), lee(s, "AI-204C"), lee(s, "LI-207.kg"), valv(s, "XV-204F")],
    leccion: L.extr,
  },
  lavado2: { objetivo: "Lavar con 600 kg de agua.", hacer: ["Llena HT-212 desde la red: objetivo WQ-212A 600 kg; cierra XV-212A al aviso.", "Objetivo WQ-212 = 600 kg; HV-212 y XV-212; agitador en marcha; cierra al aviso.", "Agita 15 min."], porque: "Dos lavados pequeños limpian más que uno grande.", mirar: (s) => [lee(s, "WQ-212A"), lee(s, "WQ-212", entre(595, 605)), crono(s, "agitLavado2")], leccion: L.extr },
  decantacion2: {
    objetivo: "Separar el agua del lavado 2 en la bola de fondo S-206.",
    hacer: ["Para el agitador; reposo ≥ 10 min.", "Abre XV-206 y XV-204F: pasa a la bola la acuosa y la banda hasta ver orgánica clara en SG-204F; cierra.", "Reposo ≥ 20 min en la bola (mírala).", "XV-206W y XV-206F: fase inferior a T-207; cierra al ver la interfase (AAL-206C).", "XV-206R, XV-206F y P-208: la orgánica vuelve al reactor hasta vaciar la bola."],
    porque: "La bola de vidrio deja ver toda la interfase: es el embudo de decantación de planta.",
    mirar: (s) => [crono(s, "reposoR2"), crono(s, "reposoBola"), lee(s, "LI-206"), lee(s, "LI-206I"), lee(s, "SG-206"), lee(s, "AI-206C")],
    leccion: L.extr,
  },
  secado: {
    objetivo: "Secar la masa por azeotropía hasta TI-204V ≥ 109 °C.",
    hacer: ["Agitador en marcha; abre XV-204SP y cierra XV-204RF.", "TIC-204 a 120 °C.", "Purga el agua de S-204 a T-207 con XV-204S (a 40 L, o al terminar)."],
    porque: "El agua sale con el tolueno como azeótropo a unos 85 °C; cuando ya no queda, el vapor sube a la temperatura del tolueno.",
    tiempo: "×60.",
    mirar: (s) => [lee(s, "TI-204V", (v) => v >= 109), lee(s, "LI-204I", (v) => v < 40), lee(s, "SG-204S")],
    leccion: L.dest,
  },
  concentracion: {
    objetivo: "Concentrar a vacío hasta 2200 L con la masa ≤ 75 °C.",
    hacer: ["TIC-204 a 70 °C; al llegar, cierra XV-204SP y abre XV-204D.", "PIC-204 en vacío a 400 mbar abs y arranca P-206.", "Baja 50 mbar cada 10 min hasta 200.", "A 2200 L, TIC-204 a 60 °C y cierra XV-204D."],
    porque: "Bajar el vacío de golpe hace hervir la masa de golpe: espuma y producto al destilado.",
    tiempo: "×60 (cada escalón, 10 s reales).",
    mirar: (s) => [lee(s, "PI-204.abs"), lee(s, "TI-204", (v) => v <= 75), lee(s, "LI-204", entre(2150, 2250)), lee(s, "LI-204R"), lee(s, "SG-204")],
    leccion: L.dest,
  },
  ipc2: { objetivo: "Comprobar el agua (KF ≤ 0,05 %) y romper el vacío con nitrógeno.", hacer: ["Muestra para Karl Fischer (campo, con agitación).", "Para P-206 y pasa PIC-204 a presión (0,05 bar g): entra nitrógeno."], porque: "El vacío se rompe con nitrógeno, nunca con aire.", mirar: (s) => [lee(s, "PI-204"), lee(s, "AI-204", (v) => v < 2)], leccion: L.kf },
  siembra: { objetivo: "Sembrar 3 kg a 51–53 °C.", hacer: ["Medio glicol; TIC-204 a 52 °C con límite camisa-masa de 15 °C.", "Con la masa estable, siembra 3 kg por la tolva SH-204 (campo) y anota el lote.", "Madura 30 min."], porque: "La semilla da dónde crecer dentro de la zona metaestable; por encima de la saturación se disuelve.", mirar: (s) => [lee(s, "TI-204", entre(51, 53)), lee(s, "SG-204"), crono(s, "maduracion")], leccion: L.crist },
  cristalizacion: { objetivo: "Enfriar a 3 °C en ≥ 180 min y mantener 60 min a 0–5 °C.", hacer: ["TIC-204: rampa a 3 °C a 16 °C/h (límite 15 °C).", "Al llegar, espera 60 min (cronómetro)."], porque: "Enfriar deprisa da finos; con mucha diferencia camisa-masa el producto se pega a la pared.", tiempo: "×60 y ×300.", mirar: (s) => [lee(s, "TI-204", entre(0, 5)), lee(s, "TDI-204", (v) => Math.abs(v) <= 15), crono(s, "mantenimiento")], leccion: L.crist },
  preparacionFN: {
    objetivo: "Dejar el FN-210 inerte y listo para recibir (y la centrífuga, si la hoja dice C-215).",
    hacer: ["Palas arriba (ZI-210 100 %) y XV-210D, XV-210S cerradas.", "Dos ciclos: XV-210P y P-211 hasta ≤ 200 mbar abs; para P-211, cierra XV-210P y abre XV-210N hasta ≥ 950 mbar abs.", "Con AI-210 ≤ 2 %, ventea a 0 bar g (XV-210V) y cierra.", "Si la hoja dice C-215: rellena HT-214 a 425 kg (XV-210B, HV-210, P-210) y arranca M-215 a 800 rpm."],
    porque: "El tolueno de la suspensión con aire dentro del filtro forma una atmósfera inflamable: se inertiza antes de que entre.",
    mirar: (s) => [lee(s, "AI-210", (v) => v <= 2), lee(s, "PI-210.abs"), lee(s, "ZI-210", (v) => v >= 90), lee(s, "XI-210"), lee(s, "XI-215"), lee(s, "WI-214")],
    leccion: L.inert,
  },
  descarga: { objetivo: "Llevar la suspensión al destino de la hoja, con agitación, y aclarar.", hacer: ["Comprueba el destino en la hoja (FN-210 por defecto) y que está listo.", "Abre XV-210F (o XV-210C), XV-210 y XV-204F; arranca P-207 con el agitador en marcha.", "Con C-215, por cargas: para P-207 a unos 280 L en la cesta y sigue con «Filtración».", "Cerca del final, aclara con 300 kg de HT-214 (objetivo WQ-214); para P-207 al vaciar.", "Vacía D-204 a T-209 con XV-204R y P-209."], porque: "Sin agitación los cristales se van al fondo y se compactan.", mirar: (s) => [lee(s, "LI-204"), lee(s, "LI-210F"), lee(s, "LI-215", (v) => v <= 300), lee(s, "LI-208.L"), lee(s, "WQ-214")], leccion: L.filtros },
  filtracion: {
    objetivo: "Separar las aguas madres del cristal sin dejar la torta seca.",
    hacer: ["FN-210: XV-210V cerrada; abre XV-210S y XV-210N (1,0 bar g).", "Mira LI-210F: cuando el líquido llegue a la torta (≤ 10 L), cierra XV-210N y XV-210S.", "C-215: llena a 800 rpm; con la cesta escurrida, lava (paso siguiente), escurre 5 min a 1000 rpm, baja a 60 rpm, abre XV-215D y rasquetea."],
    porque: "La filtración se frena a medida que crece la torta (Darcy). Si el gas atraviesa la torta antes de lavar, se seca, encoge y se agrieta.",
    tiempo: "×60.",
    mirar: (s) => [lee(s, "PI-210", (v) => v <= 1.3), lee(s, "LI-210F"), lee(s, "FI-210S"), lee(s, "WI-210F"), lee(s, "SI-215"), lee(s, "LI-215", (v) => v <= 300), lee(s, "SG-215")],
    leccion: L.filtros,
  },
  lavadoTorta: {
    objetivo: "Desplazar las aguas madres de la torta con tolueno frío.",
    hacer: ["FN-210: rellena HT-214 a 300 kg; ventea a 0 bar g; WQ-214 a cero, objetivo 150; HV-214 y XV-214F hasta el aviso.", "Presuriza (XV-210N, XV-210S) y filtra hasta la torta; repite con el segundo lavado.", "C-215: 30 kg por carga con XV-214C, la cesta a 800 rpm."],
    porque: "El lavado por desplazamiento empuja las aguas madres (con las impurezas) fuera de los poros; frío para no redisolver producto.",
    mirar: (s) => [lee(s, "WI-214"), lee(s, "WQ-214"), lee(s, "TI-214", (v) => v <= 10), lee(s, "LI-210F"), lee(s, "PI-210")],
    leccion: L.filtros,
  },
  soplado: {
    objetivo: "Quitar con N₂ todo el líquido que se pueda antes de secar.",
    hacer: ["Con el último lavado en la torta, XV-210N y XV-210S abiertas; 30 min (cronómetro).", "Cierra XV-210N y XV-210S al cumplir."],
    porque: "Soplar es casi gratis; lo que no se sopla hay que evaporarlo con calor y vacío.",
    tiempo: "×60.",
    mirar: (s) => [crono(s, "soplado"), lee(s, "PI-210"), lee(s, "FI-210S")],
    leccion: L.filtros,
  },
  secadoFN: {
    objetivo: "Secar a vacío con la camisa caliente hasta LOD ≤ 0,5 %.",
    hacer: ["Ventea a 0 bar g y cierra XV-210V; abre XV-210P y arranca P-211.", "TIC-210 a 50 °C.", "La primera hora y media con las palas arriba; después M-210 en marcha y palas a 10 %.", "Vigila II-210, PI-210 y TI-210."],
    porque: "A vacío el tolueno hierve a unos 20 °C: el calor de la camisa se va en evaporar. Cuando la torta ya casi no tiene líquido, el secado se frena y el producto se calienta hacia la camisa.",
    tiempo: "×300.",
    mirar: (s) => [lee(s, "PI-210.abs", (v) => v <= 100), lee(s, "TI-210", (v) => v <= 55), lee(s, "TI-210J"), lee(s, "ZI-210"), lee(s, "II-210", (v) => v <= 110), lee(s, "LI-210C")],
    leccion: L.secado,
  },
  lod: {
    objetivo: "Comprobar con el laboratorio que el producto está seco (LOD ≤ 0,5 %).",
    hacer: ["Para P-211, cierra XV-210P y rompe el vacío con N₂ (XV-210N) hasta 0 bar g.", "Palas arriba; muestra por el tomamuestras (campo).", "Si da > 0,5 %, vuelve a hacer vacío y sigue secando."],
    porque: "Se rompe con nitrógeno, nunca con aire: hay vapor de tolueno dentro.",
    mirar: (s) => [lee(s, "PI-210", (v) => Math.abs(v) <= 0.05), lee(s, "AI-210", (v) => v <= 2)],
    leccion: L.secado,
  },
  enfriadoFN: {
    objetivo: "Enfriar el producto a ≤ 30 °C antes de descargar.",
    hacer: ["TIC-210 a 15 °C; M-210 en marcha con las palas abajo para mover el producto.", "Espera a que TI-210 y TI-210B marquen ≤ 30 °C; si no coinciden, fíate de la que está dentro de la torta."],
    porque: "El producto caliente coge humedad al enfriarse en el envase y apelmaza.",
    tiempo: "×300.",
    mirar: (s) => [lee(s, "TI-210", (v) => v <= 30), lee(s, "TI-210B", (v) => v <= 30), lee(s, "TI-210J")],
    leccion: L.secado,
  },
  envasado: {
    objetivo: "Descargar el producto seco en bidones de 50 kg pesados y etiquetados.",
    hacer: ["Verifica WI-210E con la pesa de 20 kg (19,9–20,1).", "Bidón en la báscula; abre XV-210D con M-210 en marcha y baja las palas.", "Cierra XV-210D a 50 kg (WAH-210E); cierra y etiqueta el bidón; pon otro.", "Muestra para Calidad del primer bidón."],
    porque: "Cada etiqueta lleva el peso de una báscula verificada: de ahí sale el rendimiento y el inventario.",
    mirar: (s) => [lee(s, "WI-210E", entre(0, 50.5)), lee(s, "XI-210E"), lee(s, "WI-210F"), lee(s, "PI-210", (v) => Math.abs(v) <= 0.05), valv(s, "XV-210D")],
    leccion: L.envasado,
  },
  limpieza: { objetivo: "Lavar el reactor con 260 kg de tolueno a 60 °C durante 60 min.", hacer: ["WQ-211 a cero, objetivo 260; HV-210, XV-210A y P-210 hasta el aviso.", "WQ-211 a cero; HV-211 y XV-211 hasta 260 kg.", "TIC-204 a 60 °C (límite 50); 60 min.", "Descarga a T-209 (XV-209, XV-204F); etiqueta «Sucio»."], porque: "Es el lavado con disolvente; la limpieza completa la decide el SOP.", mirar: (s) => [lee(s, "TI-204", entre(55, 65)), crono(s, "limpieza")], leccion: L.limp },
  cierre: { objetivo: "Cerrar la hoja.", hacer: ["Escribe el parte de relevo y las incidencias.", "Reconoce las alarmas y firma."], porque: "Lo que no está escrito no ha pasado.", mirar: (s) => [{ tag: "Alarmas sin reconocer", texto: String(s.alarms.filter((a) => !a.acked).length), ok: s.alarms.every((a) => a.acked) }], leccion: L.hoja },
};

/** El paso que toca: el primero sin firmar. */
export function pasoActual(h: Hoja): PasoId {
  return PASOS.find((p) => h.firmas[p.id] === undefined)?.id ?? "cierre";
}
